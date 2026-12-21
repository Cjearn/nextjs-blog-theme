import numpy as np, math, functools
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from scene import *
FD="/usr/share/fonts/truetype/"
@functools.lru_cache(None)
def F(kind,size):
    p={"serif":"liberation/LiberationSerif-Bold.ttf","mono":"liberation/LiberationMono-Bold.ttf",
       "monor":"liberation/LiberationMono-Regular.ttf","sans":"dejavu/DejaVuSans-Bold.ttf"}[kind]
    return ImageFont.truetype(FD+p,size)
INK=(62,42,28,255); RED=(178,34,30,235); PAPER=(232,219,188)
SW,SH=960,800
def paper(w,h,seed):
    r=np.random.default_rng(seed)
    n=ndi.gaussian_filter(r.random((h,w)),2)*0.5+ndi.gaussian_filter(r.random((h,w)),18)*0.5
    yy,xx=np.mgrid[0:h,0:w]; e=np.minimum.reduce([xx,w-1-xx,yy,h-1-yy])/min(60,h/4)
    k=0.86+0.22*(n-0.5)*2*0.5 - 0.14*np.clip(1-e,0,1)
    a=np.array(PAPER,np.float32)[None,None]*k[...,None]
    a[...,2]-=12*np.clip(1-e,0,1)
    im=Image.fromarray(np.clip(a,0,255).astype(np.uint8)).convert("RGBA")
    d=ImageDraw.Draw(im)
    if h>200: d.rectangle([18,18,w-19,h-19],outline=INK,width=3); d.rectangle([28,28,w-29,h-29],outline=INK,width=1)
    else: d.rectangle([4,4,w-5,h-5],outline=INK,width=2)
    return im
def ctext(d,xy,txt,f,fill=INK,anchor="mm"): d.text(xy,txt,font=f,fill=fill,anchor=anchor)
def stamp(txt,size,col=RED,ang=-12,pad=18,font="serif"):
    f=F(font,size); b=f.getbbox(txt); w=b[2]-b[0]+2*pad; h=b[3]-b[1]+2*pad
    im=Image.new("RGBA",(w+10,h+10),(0,0,0,0)); d=ImageDraw.Draw(im)
    d.rectangle([5,5,w+4,h+4],outline=col,width=6); d.text((5+pad-b[0],5+pad-b[1]),txt,font=f,fill=col)
    # usure
    a=np.array(im); r=np.random.default_rng(len(txt)); m=r.random(a.shape[:2])>0.18; a[...,3]=a[...,3]*m
    return Image.fromarray(a).rotate(ang,expand=True,resample=Image.BICUBIC)
def paste_c(base,im,cx,cy,scale=1.0,alpha=1.0):
    if scale!=1.0: im=im.resize((max(1,int(im.width*scale)),max(1,int(im.height*scale))),Image.BICUBIC)
    if alpha<1: a=np.array(im); a[...,3]=(a[...,3]*alpha).astype(np.uint8); im=Image.fromarray(a)
    base.alpha_composite(im,(int(cx-im.width/2),int(cy-im.height/2))) if 0<=int(cx-im.width/2) and 0<=int(cy-im.height/2) else base.paste(im,(int(cx-im.width/2),int(cy-im.height/2)),im)
def pop(t,t0,d=0.25):
    if t<t0: return None
    x=min((t-t0)/d,1); return 1.6-0.6*(1-(1-x)**3)
# ---------- carte Atlantropa (masque MED reduit) ----------
def medmap(w,h):
    from geo import ll2px
    x0,y0=ll2px(-6.5,46.2); x1,y1=ll2px(37,30.0)
    sea=(DEM[int(y0):int(y1),int(x0):int(x1)]<0).astype(np.float32)
    s=min(w/sea.shape[1],h/sea.shape[0]); ww,hh=int(sea.shape[1]*s),int(sea.shape[0]*s)
    m=np.array(Image.fromarray((sea*255).astype(np.uint8)).resize((ww,hh),Image.BILINEAR))/255.0
    edge=np.clip(np.hypot(*np.gradient(ndi.gaussian_filter(m,0.8)))*5,0,1)
    a=np.zeros((hh,ww,4),np.uint8); a[...,:3]=np.array([150,165,165]); a[...,3]=(m*110).astype(np.uint8)
    hatch=((np.add.outer(np.arange(hh),np.arange(ww))%9)<2)&(m>0.5); a[hatch,3]=170
    a[...,:3]=np.where(edge[...,None]>0.15,np.array(INK[:3]),a[...,:3]); a[...,3]=np.maximum(a[...,3],(edge*255).astype(np.uint8))
    im=Image.fromarray(a); d=ImageDraw.Draw(im)
    gx,gy=ll2px(-5.6,36.0); gx=(gx-x0)*s; gy=(gy-y0)*s
    d.line([gx,gy-14,gx,gy+14],fill=RED,width=6); ctext(d,(gx+10,gy+36),"DAM",F("mono",22),RED,"lm")
    return im
# ---------- profil du detroit ----------
def _prof():
    from geo import ll2px
    best=(-1e9,None)
    for lo in np.linspace(-5.74,-5.35,30):
        x,_=ll2px(lo,36); _,ya=ll2px(lo,36.12); _,yb=ll2px(lo,35.75)
        v=DEM[int(ya):int(yb),int(x)].min()
        if v>best[0]: best=(v,lo)
    lo=best[1]; x,_=ll2px(lo,36); _,ya=ll2px(lo,36.22); _,yb=ll2px(lo,35.70)
    return ndi.gaussian_filter1d(DEM[int(ya):int(yb),int(x)].astype(np.float32),1.2)
PROF=_prof()
SHEETS={}
def base_sheet(k,seed):
    if k not in SHEETS: SHEETS[k]=paper(SW,SH,seed)
    return SHEETS[k].copy()
def sheet1(t):
    im=base_sheet(1,11); d=ImageDraw.Draw(im)
    ctext(d,(SW/2,90),"PROJECT ATLANTROPA",F("serif",68)); ctext(d,(SW/2,150),"H. SÖRGEL  ·  MUNICH  ·  1928",F("mono",28))
    d.line([80,185,SW-80,185],fill=INK,width=2)
    if "map" not in SHEETS: SHEETS["map"]=medmap(820,420)
    m=SHEETS["map"]; im.alpha_composite(m,(int(SW/2-m.width/2),210))
    ctext(d,(SW/2,690),"PLAN: DAM GIBRALTAR.",F("mono",30)); ctext(d,(SW/2,735),"LOWER THE SEA BY 200 METRES.",F("mono",30))
    s=pop(t,1.6)
    if s:
        if "st1" not in SHEETS: SHEETS["st1"]=stamp("−200 m",86)
        paste_c(im,SHEETS["st1"],SW*0.70,430,s)
        if t>3.6:
            k=min((t-3.6)/0.5,1); cx,cy=SW*0.70,430
            d.line([cx-150,cy-80,cx-150+300*k,cy-80+160*k],fill=RED,width=14)
            if t>3.85:
                k2=min((t-3.85)/0.5,1); d.line([cx+150,cy-80,cx+150-300*k2,cy-80+160*k2],fill=RED,width=14)
    if t>4.6:
        k=ease((t-4.6)/0.45)
        b=Image.new("RGBA",(SW+200,170),(25,20,18,240)); bd=ImageDraw.Draw(b)
        ctext(bd,(b.width/2,85),"ALL OF IT.",F("serif",118),(240,228,200,255))
        b=b.rotate(5,expand=True,resample=Image.BICUBIC)
        im.alpha_composite(b,(int(-b.width+(b.width-100)*k+(SW/2-b.width/2+100)*k*0),0)) if False else paste_c(im,b,-b.width/2+(SW/2+b.width/2)*k,470)
    return im
def sheet2(t):
    im=base_sheet(2,22); d=ImageDraw.Draw(im)
    ctext(d,(SW/2,85),"STRAIT OF GIBRALTAR",F("serif",64)); ctext(d,(SW/2,140),"CROSS-SECTION · NORTH → SOUTH",F("mono",26))
    X0,X1,Y0,Y1=90,SW-90,200,560; zmin,zmax=-650,700
    n=len(PROF); xs=np.linspace(X0,X1,n)
    def Y(z): return Y0+(zmax-z)/(zmax-zmin)*(Y1-Y0)
    L=min(level(t),0); wl=Y(L)
    # eau
    poly=[]
    for x,z in zip(xs,PROF):
        if z<L: poly.append((x,Y(z)))
        else:
            if len(poly)>1: d.polygon([(poly[0][0],wl)]+poly+[(poly[-1][0],wl)],fill=(120,150,170,255))
            poly=[]
    if len(poly)>1: d.polygon([(poly[0][0],wl)]+poly+[(poly[-1][0],wl)],fill=(120,150,170,255))
    # roche
    pts=[(x,Y(z)) for x,z in zip(xs,PROF)]
    d.polygon(pts+[(X1,Y1+40),(X0,Y1+40)],fill=(170,140,100,255))
    for i in range(0,int(X1-X0),14): d.line([X0+i,Y1+40,X0+i+60,Y1-20],fill=(140,110,75,255),width=2)
    d.polygon(pts+[(X1,Y1+40),(X0,Y1+40)],outline=INK); d.line(pts,fill=INK,width=4)
    d.rectangle([X0-10,Y1+40,X1+10,Y1+400],fill=None)
    im2=base_sheet(2,22).crop((0,Y1+41,SW,SH)); im.paste(im2,(0,Y1+41)); d=ImageDraw.Draw(im)
    d=ImageDraw.Draw(im)
    d.line([X0,Y(0),X1,Y(0)],fill=INK,width=1); ctext(d,(X0-8,Y(0)),"0 m",F("mono",20),INK,"rm")
    ctext(d,(X0+40,Y(600)),"SPAIN",F("serif",40),INK,"lm"); ctext(d,(X1-40,Y(600)),"MOROCCO",F("serif",40),INK,"rm")
    ctext(d,(SW/2,Y1+105),f"WATER LEVEL  {L:+.0f} m".replace("-","−"),F("mono",34))
    ctext(d,(SW/2,Y1+150),f"SILL: {TOUCH:.0f} m".replace("-","−"),F("mono",26))
    if t>10.7:
        if "st2" not in SHEETS: SHEETS["st2"]=stamp("THEY TOUCH",72,ang=8)
        paste_c(im,SHEETS["st2"],SW/2,Y(TOUCH)-90,pop(t,10.7))
    return im
def sheet3(t):
    im=base_sheet(3,33); d=ImageDraw.Draw(im)
    ctext(d,(SW/2,85),"THE DEEPEST POINT",F("serif",66)); ctext(d,(SW/2,140),"CALYPSO DEEP · IONIAN SEA · 36.6°N 21.1°E",F("mono",24))
    k=ease((t-14.5)/2.5)
    # barres
    top=230; scale=470/5267
    for x,z,name in [(260,-430,"DEAD SEA\nSHORE"),(640,-5267,"CALYPSO\nDEEP")]:
        h=-z*scale*k
        d.rectangle([x-70,top,x+70,top+h],fill=(120,150,170,255) if z<-1000 else (190,160,110,255),outline=INK,width=3)
        for i in range(int(h)//18): d.line([x-70,top+i*18,x+70,top+i*18],fill=(100,125,145,255) if z<-1000 else (160,130,90,255),width=1)
        ctext(d,(x,top+h+38),f"{z:,} m".replace(","," ").replace("-","−") if k>0.98 else f"{int(z*k):,} m".replace(","," ").replace("-","−"),F("mono",34))
        ctext(d,(x+95,top+20),name,F("mono",22),INK,"la") if False else d.multiline_text((x+90,top+10),name,font=F("mono",22),fill=INK)
    d.line([120,top,SW-120,top],fill=INK,width=3); ctext(d,(125,top-18),"SEA LEVEL TODAY",F("mono",20),INK,"lm")
    if t>18.0:
        if "st3" not in SHEETS: SHEETS["st3"]=stamp("12× DEEPER",64,ang=-9)
        paste_c(im,SHEETS["st3"],300,560,pop(t,18.0))
    return im
def sheet4(t):
    im=base_sheet(4,44); d=ImageDraw.Draw(im)
    ctext(d,(SW/2,85),"FORECAST: THE BOTTOM",F("serif",64)); ctext(d,(SW/2,140),"5 KM BELOW TODAY'S SEA LEVEL",F("mono",26))
    # thermometre
    cx=200; t0,t1=210,620; d.rounded_rectangle([cx-26,t0,cx+26,t1],radius=26,outline=INK,width=4,fill=(245,238,220,255))
    d.ellipse([cx-55,t1-20,cx+55,t1+90],outline=INK,width=4,fill=(190,40,30,255))
    T=25+55*ease((t-23)/10)
    def Ty(v): return t1-(v/90)*(t1-t0-20)
    d.rectangle([cx-14,Ty(T),cx+14,t1+10],fill=(190,40,30,255))
    for v in range(0,91,10):
        d.line([cx+30,Ty(v),cx+52,Ty(v)],fill=INK,width=3); ctext(d,(cx+60,Ty(v)),f"{v}°",F("mono",22),INK,"lm")
    ctext(d,(610,280),f"{T:.0f} °C",F("serif",130))
    for i,l in enumerate(["AIR SQUEEZED BY 5 KM","MORE ATMOSPHERE HEATS UP:","≈ +10 °C PER KM DOWN","","PRESSURE ≈ 1.9 ATM","FLOOR: A SALT DESERT"]):
        ctext(d,(610,410+i*42),l,F("mono",26))
    if t>30.5:
        if "st4" not in SHEETS: SHEETS["st4"]=stamp("HOTTER THAN DEATH VALLEY",40,ang=-6,font="mono")
        paste_c(im,SHEETS["st4"],600,700,pop(t,30.5))
    return im
def sheet5(t):
    im=base_sheet(5,55); d=ImageDraw.Draw(im)
    ctext(d,(SW/2,140),"5.96 MILLION YEARS AGO · MESSINIAN SALINITY CRISIS",F("mono",22))
    X0,X1=90,SW-90; layers=[("SEA WATER",(150,175,190),70),("MUD & SAND",(200,175,130),90),("SALT  >  1 KM",(245,243,236),190),("OLDER ROCK",(130,110,95),110)]
    y=200; k=ease((t-35.6)/2.4); ymax=200+460*k
    for name,c,h in layers:
        y2=min(y+h,ymax)
        if y2>y:
            d.rectangle([X0,y,X1,y2],fill=c+(255,),outline=INK,width=2)
            if name.startswith("SALT"):
                r=np.random.default_rng(5)
                for _ in range(90):
                    px=r.uniform(X0+10,X1-10); py=r.uniform(y+10,y+h-10)
                    if py<y2-6: d.rectangle([px,py,px+9,py+9],outline=(170,165,155,255),width=1)
            if name.startswith("MUD"):
                for i in range(0,X1-X0,22): d.line([X0+i,y+20,X0+i+12,y+20],fill=(150,125,90,255),width=2); d.line([X0+i+8,y+55,X0+i+18,y+55],fill=(150,125,90,255),width=2)
            if y2>=y+h*0.6: ctext(d,(X0+24,y+h/2),name,F("mono",30) if not name.startswith("SALT") else F("serif",48),INK,"lm")
        y+=h
    if k>0.7:
        sy0,sy1=360,550; d.line([X1-60,sy0,X1-60,sy1],fill=RED,width=4)
        for yy in (sy0,sy1): d.line([X1-80,yy,X1-40,yy],fill=RED,width=4)
        ctext(d,(X1-75,(sy0+sy1)/2),"1–2 km",F("mono",28),RED,"rm")
    ctext(d,(SW/2,715),"STILL BURIED UNDER THE SEAFLOOR TODAY",F("mono",28))
    if "st5" not in SHEETS: SHEETS["st5"]=stamp("IT ALREADY HAPPENED",64,ang=-3)
    if t>=35.2: paste_c(im,SHEETS["st5"],SW/2,80,pop(t,35.2))
    return im
def sheet6(t):
    im=base_sheet(6,66); d=ImageDraw.Draw(im)
    ctext(d,(SW/2,85),"THE ZANCLEAN FLOOD",F("serif",66)); ctext(d,(SW/2,140),"5.33 MILLION YEARS AGO",F("mono",26))
    days=int(700*ease((t-44)/4.6)); ctext(d,(SW/2,250),"REFILL TIME",F("mono",32))
    # compteur papier
    s=f"DAY {days:03d}"
    x=SW/2-len(s)*38
    for i,ch in enumerate(s):
        if ch!=" ": d.rectangle([x+i*76-32,300,x+i*76+32,400],fill=(40,32,28,255)); ctext(d,(x+i*76,350),ch,F("mono",72),(240,228,200,255))
    ctext(d,(SW/2,470),"WATER RISING UP TO 10 M A DAY",F("mono",28)); ctext(d,(SW/2,515),"THROUGH A 200 KM CANYON AT GIBRALTAR",F("mono",24))
    if t>46.6:
        if "st6" not in SHEETS: SHEETS["st6"]=stamp("< 2 YEARS",110,ang=-7)
        paste_c(im,SHEETS["st6"],SW/2,650,pop(t,46.6))
    return im
def sheet7(t):
    im=base_sheet(7,77); d=ImageDraw.Draw(im)
    ctext(d,(SW/2,120),"ONE LAST QUESTION",F("mono",32))
    ctext(d,(SW/2,330),"WOULD",F("serif",190)); ctext(d,(SW/2,520),"YOU?",F("serif",190))
    if t>51: ctext(d,(SW/2,690),"WALK TO AFRICA, 5 KM DOWN?",F("mono",32),RED)
    return im
SCHED=[(0.2,6.9,sheet1,-2.0),(7.2,12.9,sheet2,1.5),(13.2,21.9,sheet3,-1.2),(22.3,34.5,sheet4,1.8),(34.8,43.0,sheet5,-1.5),(43.6,49.0,sheet6,1.2),(49.2,99,sheet7,-0.8)]
SUBS=[(0.3,3.6,"In 1928, an architect wanted to lower the Mediterranean by 200 metres."),
 (3.6,6.9,"We're draining all of it."),
 (7.2,10.4,"First, the Strait of Gibraltar runs dry…"),
 (10.4,12.9,"…and Spain touches Morocco. You can walk to Africa."),
 (13.2,17.6,"Keep draining. The sea breaks into salty lakes."),
 (17.6,21.9,"The bottom: Calypso Deep. 12 times deeper than the Dead Sea."),
 (22.3,28.0,"Down there, the air gets squeezed and heats up."),
 (28.0,34.5,"Up to 80 °C. The seafloor becomes a white desert of salt."),
 (34.8,38.6,"And this is not fiction."),
 (38.6,43.0,"6 million years ago, it really happened. The salt is still down there."),
 (43.4,46.3,"Then the Atlantic broke through Gibraltar."),
 (46.3,49.0,"The biggest waterfall ever refilled it in under 2 years."),
 (49.3,54.3,"So… would you walk to Africa?")]
def shadow_of(im):
    a=im.split()[3].filter(ImageFilter.GaussianBlur(18)); s=Image.new("RGBA",im.size,(0,0,0,0)); s.putalpha(a.point(lambda v:int(v*0.55))); return s
def wrap(txt,f,w):
    out=[];line=""
    for word in txt.split():
        tl=(line+" "+word).strip()
        if f.getlength(tl)>w and line: out.append(line); line=word
        else: line=tl
    return out+[line]
def tag(base,x,y,txt,cam=None):
    f=F("mono",30); w=int(f.getlength(txt))+30; p=paper(w,56,len(txt)); d=ImageDraw.Draw(p); ctext(d,(w/2,28),txt,f)
    return p
def overlay(t,cam):
    ov=Image.new("RGBA",(OW,OH),(0,0,0,0)); d=ImageDraw.Draw(ov)
    from geo import ll2px
    # etiquettes 3D
    labels=[]
    if 7.6<t<12.9: labels+= [("SPAIN",-5.62,36.12),("MOROCCO",-5.45,35.83)]
    if 15.8<t<22.2: labels+= [("CALYPSO DEEP",21.08,36.56)]
    if 23.5<t<34: labels+= [("SICILY",14.2,37.5),("SALT FLATS",18.5,34.6)]
    if 44<t<48.6: labels+= [("GIBRALTAR",-5.6,36.05)]
    for txt,lo,la in labels:
        x,y=ll2px(lo,la); z=float(DEM[int(y),int(x)])
        L=level(t); z=max(z,L if MED[int(y),int(x)]>0 else 0)
        p=cam.project(x,y,max(z,0))
        if p is None: continue
        px,py=p
        if not(0<px<OW and 0<py<OH): continue
        tg=tag(ov,0,0,txt); ty=max(py-110,330)
        d.line([px,py,px,ty],fill=(20,15,12,255),width=3); d.ellipse([px-8,py-8,px+8,py+8],fill=RED,outline=(20,15,12,255),width=2)
        ov.alpha_composite(shadow_of(tg),(int(px-tg.width/2+6),int(ty-tg.height+8)))
        ov.alpha_composite(tg,(int(px-tg.width/2),int(ty-tg.height)))
    # chemin jaune + marcheur
    if 10.6<t<12.9:
        path=[(-5.60,36.02),(-5.58,35.99),(-5.55,35.96),(-5.52,35.93),(-5.48,35.91),(-5.44,35.89)]
        pts=[cam.project(*ll2px(lo,la),0) for lo,la in path]; pts=[p for p in pts if p]
        k=ease((t-10.6)/0.8)
        if len(pts)>1:
            for a,b in zip(pts,pts[1:]):
                for s in np.arange(0,1,0.18):
                    x0=a[0]+(b[0]-a[0])*s; y0=a[1]+(b[1]-a[1])*s; x1=a[0]+(b[0]-a[0])*min(s+0.1,1); y1=a[1]+(b[1]-a[1])*min(s+0.1,1)
                    d.line([x0,y0,x1,y1],fill=(255,210,40,int(255*k)),width=7)
            w=ease((t-11.0)/1.9)*(len(pts)-1); i=min(int(w),len(pts)-2); f=w-i
            wx=pts[i][0]+(pts[i+1][0]-pts[i][0])*f; wy=pts[i][1]+(pts[i+1][1]-pts[i][1])*f-6*abs(math.sin(t*14))
            d.ellipse([wx-15,wy-15,wx+15,wy+15],fill=(255,230,60,255),outline=(30,20,10,255),width=4)
    # regle de profondeur
    a=seg(t,7.4,8.2)*(1-seg(t,49,49.6))
    if a>0:
        rx,ry0,ry1=OW-118,330,900; zr=-5500
        r=paper(96,ry1-ry0+60,3); rd=ImageDraw.Draw(r)
        for v in range(0,-5501,500):
            yy=30+(v/zr)*(ry1-ry0); rd.line([60,yy,90,yy],fill=INK,width=3); rd.text((8,yy),f"{-v//1000}" if v%1000==0 else "",font=F("mono",22),fill=INK,anchor="lm")
            if v%1000: rd.line([72,yy,90,yy],fill=INK,width=2)
        rd.text((8,14),"KM",font=F("mono",18),fill=INK,anchor="lm")
        L=level(t); yy=30+(L/zr)*(ry1-ry0)
        rd.polygon([(92,yy),(70,yy-12),(70,yy+12)],fill=RED); rd.line([10,yy,92,yy],fill=RED,width=3)
        if a<1: aa=np.array(r); aa[...,3]=(aa[...,3]*a).astype(np.uint8); r=Image.fromarray(aa)
        ov.alpha_composite(shadow_of(r),(rx+5,ry0-22)); ov.alpha_composite(r,(rx,ry0-30))
        lab=f"{L:,.0f} m".replace(","," ").replace("-","−")
        f=F("mono",30); tw=f.getlength(lab)
        d.rectangle([OW-140-tw,ry0+(L/zr)*(ry1-ry0)-22,OW-124,ry0+(L/zr)*(ry1-ry0)+22],fill=(25,20,18,int(220*a)))
        d.text((OW-132,ry0+(L/zr)*(ry1-ry0)),lab,font=f,fill=(240,228,200,int(255*a)),anchor="rm")
    # feuilles
    for t0,t1,fn,rot in SCHED:
        if t0<=t<=t1+0.6:
            sh=fn(t)
            kin=1-(1-min((t-t0)/0.75,1))**3; back=math.sin(min((t-t0)/0.75,1)*math.pi)*0.04
            yfin=OH-SH-70; y=OH+40+(yfin-OH-40)*(kin+back)
            if t>t1: y+= (OH-yfin+40)*ease((t-t1)/0.55)
            r=rot*(1-kin)*3+rot
            shr=sh.rotate(r,expand=True,resample=Image.BICUBIC)
            cx=OW/2; cy=y+SH/2
            ov.alpha_composite(shadow_of(shr),(int(cx-shr.width/2+10),int(cy-shr.height/2+16))) if cy-shr.height/2+16>=0 else None
            ov.alpha_composite(shr,(int(cx-shr.width/2),int(cy-shr.height/2)))
    # sous-titres
    for t0,t1,txt in SUBS:
        if t0<=t<t1:
            f=F("sans",56); lines=wrap(txt,f,940); al=min(1,(t-t0)/0.15,(t1-t)/0.15)
            for i,l in enumerate(lines):
                d.text((OW/2,150+i*70),l,font=f,fill=(255,255,255,int(255*al)),anchor="mm",stroke_width=7,stroke_fill=(0,0,0,int(255*al)))
    return ov
