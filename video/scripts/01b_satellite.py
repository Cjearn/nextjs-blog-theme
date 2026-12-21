import json, os, io, concurrent.futures as cf, numpy as np, requests
from PIL import Image
I=json.load(open("data/info.json")); X0,Y0=I["X0"],I["Y0"]; W,H=I["W"],I["H"]
nx,ny=W//256*2,H//256*2
URL="https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/BlueMarble_NextGeneration/default/GoogleMapsCompatible_Level8/8/{y}/{x}.jpeg"
def get(xy):
    x,y=xy; p=f"sat/{x}_{y}.jpg"
    if not os.path.exists(p):
        for k in range(4):
            try: r=requests.get(URL.format(x=x,y=y),timeout=60); r.raise_for_status(); open(p,"wb").write(r.content); break
            except Exception as e: err=e
        else: raise err
    return xy,np.asarray(Image.open(p).convert("RGB"))
img=np.zeros((ny*256,nx*256,3),np.uint8)
jobs=[(2*X0+i,2*Y0+j) for i in range(nx) for j in range(ny)]
print(f"[med] {len(jobs)} tuiles satellite")
with cf.ThreadPoolExecutor(12) as ex:
    for (x,y),a in ex.map(get,jobs): i,j=x-2*X0,y-2*Y0; img[j*256:(j+1)*256,i*256:(i+1)*256]=a
Image.fromarray(img).save("data/sat.png"); print("[med] sat",img.shape)
open("data/credits.txt","a").write("Satellite imagery: NASA Earth Observatory, Blue Marble Next Generation (via NASA GIBS)\n")
