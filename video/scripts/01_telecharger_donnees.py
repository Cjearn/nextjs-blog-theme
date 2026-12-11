import math, os, io, json, sys, concurrent.futures as cf
import numpy as np, requests
from PIL import Image
Z=7; LON0,LON1,LAT0,LAT1=-7.0,37.5,29.5,46.5
def tx(lon): return int((lon+180)/360*2**Z)
def ty(lat):
    r=math.radians(lat); return int((1-math.log(math.tan(r)+1/math.cos(r))/math.pi)/2*2**Z)
X0,X1,Y0,Y1=tx(LON0),tx(LON1),ty(LAT1),ty(LAT0)
D=os.path.dirname(os.path.abspath(__file__))
for _d in ("data","tiles","sat","out"): os.makedirs(f"{D}/{_d}",exist_ok=True)
def get(xy):
    x,y=xy; p=f"{D}/tiles/{Z}_{x}_{y}.png"
    if not os.path.exists(p):
        r=requests.get(f"https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{Z}/{x}/{y}.png",timeout=60); r.raise_for_status()
        open(p,"wb").write(r.content)
    a=np.asarray(Image.open(p).convert("RGB"),dtype=np.float32)
    return xy, a[...,0]*256+a[...,1]+a[...,2]/256-32768
jobs=[(x,y) for x in range(X0,X1+1) for y in range(Y0,Y1+1)]
print(f"[med] {len(jobs)} tuiles de relief")
H=(Y1-Y0+1)*256; W=(X1-X0+1)*256; dem=np.zeros((H,W),np.float32)
with cf.ThreadPoolExecutor(16) as ex:
    for (x,y),a in ex.map(get,jobs): dem[(y-Y0)*256:(y-Y0+1)*256,(x-X0)*256:(x-X0+1)*256]=a
np.save(f"{D}/data/relief.npy",dem)
def px2ll(px,py):
    n=2**Z; lon=(X0+px/256)/n*360-180
    lat=math.degrees(math.atan(math.sinh(math.pi*(1-2*(Y0+py/256)/n)))); return lon,lat
info=dict(Z=Z,X0=X0,Y0=Y0,W=W,H=H)
# deepest point in the eastern Med box
sub=dem.copy(); 
iy,ix=np.unravel_index(np.argmin(dem),dem.shape); lon,lat=px2ll(ix,iy)
info.update(deep=dict(px=int(ix),py=int(iy),z=float(dem[iy,ix]),lon=lon,lat=lat))
json.dump(info,open(f"{D}/data/info.json","w"),indent=1)
open(f"{D}/data/credits.txt","w").write("Elevation data: Mapzen / AWS Terrain Tiles (SRTM, ETOPO1, GEBCO)\n")
print(f"[med] relief {W}x{H}, point le plus profond {dem[iy,ix]:.0f} m a {lon:.2f}E {lat:.2f}N")
