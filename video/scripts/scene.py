import numpy as np, json, math
from scipy import ndimage as ndi
from geo import ll2px, px2ll
from PIL import Image as _I
_I.MAX_IMAGE_PIXELS=None
_sat=np.asarray(_I.open("data/sat.png").convert("RGB"))
SAT=[np.ascontiguousarray(_sat[...,i]) for i in range(3)]; del _sat
S=np.load("data/scene.npz"); DEM=S["dem"]; MED=S["med"].astype(np.float32); SH=S["shade"]
LAND=S["land"]; SEAB=S["seabed"]; H,W=DEM.shape
I=json.load(open("data/info.json"))
OW,OH=1080,1920; FPS=30; NF=1626
DEEP=I["meddeep"]
# niveau ou l'Espagne touche le Maroc (a l'est de la barriere)
def _touch():
    best=-1e9
    for lo in np.linspace(-5.74,-5.35,30):
        x,_=ll2px(lo,36); _,ya=ll2px(lo,36.12); _,yb=ll2px(lo,35.75)
        best=max(best,DEM[int(ya):int(yb),int(x)].min())
    return float(best)
TOUCH=_touch()
def ease(x): x=min(max(x,0),1); return x*x*(3-2*x)
def seg(t,a,b): return ease((t-a)/(b-a))
def level(t):
    if t<7.5: return 0.0
    if t<11.5: return TOUCH*1.5*seg(t,7.5,11.5)
    if t<43.3:
        L=TOUCH*1.5 + (-2600-TOUCH*1.5)*seg(t,12.5,21.5)
        return L + (DEEP["z"]-60+2600)*seg(t,22.5,33.5)
    return (DEEP["z"]-60)*(1-seg(t,44.0,48.6))
def heat(t): return seg(t,22.5,30)*(1-seg(t,33,36))
def salt(t): return seg(t,25,34)*(1-seg(t,44,47.5))
# camera : (t, lon, lat, distance_px, pitch_deg, yaw_deg)
KEYS=[(0,16.5,37.2,3000,66,0),(6.5,15.0,37.4,2500,60,0),
      (8.0,-5.5,36.0,330,50,90),(12.8,-5.55,35.98,240,42,80),
      (14.5,15.5,37.0,2000,52,40),(17.5,20.0,36.8,1300,46,30),(21.8,21.1,36.6,700,40,20),
      (23.0,17.0,37.0,2300,58,0),(34.0,15.0,37.0,2500,62,-8),
      (36.0,10.0,38.0,1800,42,-20),(42.5,5.0,38.0,1700,40,-30),
      (43.4,-5.3,36.0,380,36,95),(47.0,-4.6,36.05,800,40,95),
      (49.5,15.0,37.4,2400,62,0),(54.2,16.5,37.2,3000,66,0)]
def lerpcam(t):
    for a,b in zip(KEYS,KEYS[1:]):
        if t<=b[0]:
            s=ease((t-a[0])/(b[0]-a[0]))
            xa,ya=ll2px(a[1],a[2]); xb,yb=ll2px(b[1],b[2])
            return (xa+(xb-xa)*s,ya+(yb-ya)*s,math.exp(math.log(a[3])*(1-s)+math.log(b[3])*s),a[4]+(b[4]-a[4])*s,a[5]+(b[5]-a[5])*s)
    k=KEYS[-1]; x,y=ll2px(k[1],k[2]); return (x,y,k[3],k[4],k[5])
class Cam:
    def __init__(s,t,w=OW,h=OH):
        tx,ty,d,p,yw=lerpcam(t); p=math.radians(p); yw=math.radians(yw)
        s.w,s.h=w,h; s.fwd=np.array([math.sin(yw)*math.cos(p),-math.cos(yw)*math.cos(p),-math.sin(p)])
        s.right=np.array([math.cos(yw),math.sin(yw),0.0]); s.up=np.cross(s.fwd,s.right)
        s.C=np.array([tx,ty,0.0])-d*s.fwd; s.tv=math.tan(math.radians(25)); s.th=s.tv*w/h
    def rays(s):
        u=(np.arange(s.w)+.5)/s.w*2-1; v=1-(np.arange(s.h)+.5)/s.h*2
        U,V=np.meshgrid(u*s.th,(v-0.36)*s.tv)
        R=s.fwd[None,None,:]+U[...,None]*s.right+V[...,None]*s.up
        return R
    def project(s,x,y,z=0.0):
        P=np.array([x,y,z*0.06])-s.C; zc=P@s.fwd
        if zc<=1: return None
        return ((P@s.right)/zc/s.th*0.5+0.5)*s.w,(0.5-((P@s.up)/zc/s.tv+0.36)*0.5)*s.h
DAM=[ll2px(-5.74,36.06),ll2px(-5.74,35.84)]
def render(t,w=OW,h=OH):
    cam=Cam(t,w,h); R=cam.rays(); rz=R[...,2]
    ok=rz<-1e-4; tt=np.where(ok,-cam.C[2]/np.where(ok,rz,-1),0)
    gx=cam.C[0]+tt*R[...,0]; gy=cam.C[1]+tt*R[...,1]
    # relief : decale le point d'impact selon l'altitude (parallaxe approx.)
    co=[gy,gx]
    z=ndi.map_coordinates(DEM,co,order=1,mode="nearest")
    hfac=0.06*np.clip(-R[...,2],0.05,1)
    co2=[gy+R[...,1]/np.maximum(-rz,0.05)*np.clip(z,0,None)*0.06,gx+R[...,0]/np.maximum(-rz,0.05)*np.clip(z,0,None)*0.06]
    z=ndi.map_coordinates(DEM,co2,order=1,mode="nearest")
    sh=ndi.map_coordinates(SH,co2,order=1,mode="nearest")
    med=ndi.map_coordinates(MED,co2,order=1,mode="nearest")
    L=level(t); lev=med*L
    cs=[co2[0]*2+0.5,co2[1]*2+0.5]
    land=np.stack([ndi.map_coordinates(SAT[i],cs,order=1,mode="nearest").astype(np.float32) for i in range(3)],-1)
    hyp=np.stack([ndi.map_coordinates(LAND[...,i],co2,order=1,mode="nearest") for i in range(3)],-1)
    dark=np.clip((60-land.mean(-1))/40,0,1)[...,None]   # pixels de mer sur l'image satellite pres des cotes
    land=land*1.15*(1-dark)+hyp*0.8*dark
    sb=np.stack([ndi.map_coordinates(SEAB[...,i],co2,order=1,mode="nearest") for i in range(3)],-1)
    # sel sur le fond expose
    sa=salt(t)*np.clip((-z-300)/1500,0,1)*med
    sb=sb*(1-sa[...,None])+np.array([238,234,222],np.float32)*sa[...,None]
    base=np.where((z<0)[...,None],sb,land)
    shl=(0.55+0.7*sh)[...,None]; shs=(0.35+0.95*sh)[...,None]
    col=np.where((z<0)[...,None],base*shs,base*shl)
    # eau
    depth=lev-z; wet=depth>0
    dn=np.clip(depth/2500,0,1)[...,None]
    wc=np.array([40,120,150],np.float32)*(1-dn)+np.array([8,30,70],np.float32)*dn
    wc=wc*(0.85+0.25*sh[...,None])
    edge=np.clip(1-depth/25,0,1)*wet
    wc=wc+edge[...,None]*np.array([90,90,80],np.float32)
    col=np.where(wet[...,None],wc,col)
    # barrage puis cascade
    if t<43.5:
        (x0,y0),(x1,y1)=DAM; dist=np.abs(gx-x0)  # barrage vertical (nord-sud)
        dam=(dist<1.6)&(gy>y0)&(gy<y1)
        col[dam]=np.array([150,148,140])*(1 if t<43.2 else 1-(t-43.2)/0.3)
    if 43.3<t<49.5:
        x0,y0=DAM[0]; _,y1=DAM[1]
        reach=10+260*seg(t,43.3,46.5)
        yc=(y0+y1)/2; dx=np.clip(gx-x0,0,None); hw=(y1-y0)/2+3+dx*0.45
        prof=np.clip(1-((gy-yc)/hw)**2,0,1)**0.5*np.clip(1-dx/reach,0,1)**0.7*(gx>x0-3)
        fall=prof*np.clip(-z/40,0,1)
        rng=np.random.default_rng(int(t*30))
        n=rng.random(gx.shape)
        streak=0.5+0.5*np.sin((gx-x0)*0.6-t*40+np.sin(gy*0.3)*3)
        foam=np.clip(fall*1.8,0,1)*(0.55+0.45*streak*n)*(1-seg(t,47.5,49.5))
        fc=np.array([235,242,244],np.float32)*(0.75+0.3*sh[...,None])
        col=col*(1-foam[...,None])+fc*foam[...,None]
    # chaleur : virage orange
    hh=heat(t)
    if hh>0: col=col*(1-0.35*hh)+np.array([255,140,40],np.float32)*0.35*hh*(col.mean(-1,keepdims=True)/150)
    # brume atmospherique + ciel
    dist=tt/ max(1.0,np.linalg.norm(cam.C))
    fog=np.clip((dist-1.2)/2.5,0,0.85)[...,None]
    sky=np.array([186,206,222],np.float32)*(1-0.5*hh)+np.array([230,170,110],np.float32)*0.5*hh
    col=col*(1-fog)+sky*fog
    m=60.0
    inb=np.clip(np.minimum.reduce([co[1]/m,(W-1-co[1])/m,co[0]/m,(H-1-co[0])/m]),0,1)[...,None]
    col=col*inb+np.array([28,30,34],np.float32)*(1-inb)
    col=np.where(ok[...,None],col,sky)
    return np.clip(col,0,255).astype(np.uint8),cam
