import numpy as np, json
from scipy import ndimage as ndi
from geo import *
dem=np.load("data/relief.npy"); H,W=dem.shape
sea=dem<0
def bar(lon0,lat0,lon1,lat1):
    x0,y0=ll2px(lon0,lat0); x1,y1=ll2px(lon1,lat1)
    for s in np.linspace(0,1,2000):
        x=int(x0+(x1-x0)*s); y=int(y0+(y1-y0)*s); sea[y-2:y+3,x-2:x+3]=False
bar(-5.75,36.4,-5.75,35.6)      # Gibraltar (cote Atlantique du seuil)
bar(26.2,40.6,26.6,39.9)        # Dardanelles
lab,_=ndi.label(sea); sx,sy=ll2px(18,34); med=lab==lab[int(sy),int(sx)]
print("[med] pixels bassin:",med.sum())
md=np.where(med,dem,0); iy,ix=np.unravel_index(np.argmin(md),md.shape)
lon,lat=px2ll(ix,iy); print(f"[med] plus profond Med {dem[iy,ix]:.0f} m a {lon:.2f}E {lat:.2f}N")
# seuil de Gibraltar : niveau ou Espagne et Maroc se touchent
best=None
for lo in np.linspace(-6.0,-5.35,40):
    x,_=ll2px(lo,36); _,ya=ll2px(lo,36.12); _,yb=ll2px(lo,35.75)
    col=dem[int(ya):int(yb),int(x)]; d=col.min()
    if best is None or d>best[0]: best=(d,lo)
print(f"[med] seuil de Gibraltar {best[0]:.0f} m a {best[1]:.2f}E")
# hillshade
z=ndi.gaussian_filter(dem,0.7)*0.06    # exageration verticale (pixel ~1 km)
gy,gx=np.gradient(z); az,alt=np.radians(315),np.radians(40)
sl=np.arctan(np.hypot(gx,gy)); asp=np.arctan2(-gx,gy)
sh=np.sin(alt)*np.cos(sl)+np.cos(alt)*np.sin(sl)*np.cos(az-asp)
sh=np.clip(sh,0,1).astype(np.float32)
# couleur terre (facon satellite)
lat=np.array([px2ll(0,y)[1] for y in range(H)],np.float32)[:,None]*np.ones((1,W),np.float32)
lon=np.array([px2ll(x,0)[0] for x in range(W)],np.float32)[None,:]*np.ones((H,1),np.float32)
e=np.clip(dem,0,None)
def lerp(a,b,t): t=np.clip(t,0,1)[...,None]; return np.array(a,np.float32)*(1-t)+np.array(b,np.float32)*t
c=lerp((84,100,52),(128,118,74),e/600); c=lerp(c,(120,98,72),(e-600)/1200); c=lerp(c,(150,140,130),(e-1800)/1200)
c=lerp(c,(240,240,245),(e-3000)/800)
desert=np.clip((34.5-lat)/2.5,0,1)*np.clip(1-(e-1500)/1500,0,1)
desert=np.maximum(desert,np.clip((33.5-lat)/2,0,1)*((lon>34)))
c=lerp(c,(205,170,115),desert*0.95)
# fond marin (sediments)
sb=lerp((112,98,80),(84,74,64),-dem/4000)
np.savez("data/scene.npz",dem=dem,med=med,shade=sh,land=c.astype(np.float32),seabed=sb.astype(np.float32))
I=json.load(open("data/info.json")); I["meddeep"]=dict(px=int(ix),py=int(iy),z=float(dem[iy,ix]),lon=lon,lat=lat) if False else dict(px=int(ix),py=int(iy),z=float(dem[iy,ix]))
I["sill"]=dict(z=float(best[0]),lon=float(best[1])); json.dump(I,open("data/info.json","w"),indent=1)
