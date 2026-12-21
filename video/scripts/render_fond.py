# Rend uniquement le fond 3D (sans textes) + positions des etiquettes 3D pour Remotion
import subprocess, json, math, numpy as np, multiprocessing as mp
def work(args):
    k,a,b=args
    from scene import render, FPS, DEM, MED, level
    from geo import ll2px
    V=None
    p=subprocess.Popen(["ffmpeg","-y","-loglevel","error","-f","rawvideo","-pix_fmt","rgb24","-s","1080x1920","-r","30","-i","-",
        "-c:v","libx264","-crf","16","-preset","medium","-pix_fmt","yuv420p",f"out/fond_{k}.mp4"],stdin=subprocess.PIPE)
    pts={}
    LBL={"SPAIN":(-5.62,36.12),"MOROCCO":(-5.45,35.83),"CALYPSO DEEP":(21.08,36.56),"SICILY":(14.2,37.5),
         "SALT FLATS":(18.5,34.6),"GIBRALTAR":(-5.6,36.05),"ATLANTIC":(-8.5,36.0) }
    PATH=[(-5.60,36.02),(-5.58,35.99),(-5.55,35.96),(-5.52,35.93),(-5.48,35.91),(-5.44,35.89)]
    for f in range(a,b):
        t=f/FPS; bg,cam=render(t); p.stdin.write(bg.tobytes())
        d={}
        for n,(lo,la) in LBL.items():
            x,y=ll2px(lo,la); xi,yi=int(min(max(x,0),DEM.shape[1]-1)),int(min(max(y,0),DEM.shape[0]-1))
            z=float(DEM[yi,xi]); z=max(z,level(t) if MED[yi,xi]>0 else 0,0)
            q=cam.project(x,y,z); d[n]=None if q is None else [round(q[0],1),round(q[1],1)]
        pp=[cam.project(*ll2px(lo,la),0) for lo,la in PATH]
        d["path"]=[None if q is None else [round(q[0],1),round(q[1],1)] for q in pp]
        d["level"]=round(level(t),1)
        pts[f]=d
        if f%100==0: print(f"[med] fond {f}",flush=True)
    p.stdin.close(); p.wait(); return pts
if __name__=="__main__":
    NF=1626; K=4; cut=np.linspace(0,NF,K+1).astype(int); allp={}
    with mp.Pool(K) as pool:
        for r in pool.map(work,[(k,cut[k],cut[k+1]) for k in range(K)]): allp.update(r)
    open("out/fond_list.txt","w").write("".join(f"file 'fond_{k}.mp4'\n" for k in range(K)))
    subprocess.run(["ffmpeg","-y","-loglevel","error","-f","concat","-safe","0","-i","out/fond_list.txt","-c","copy","out/fond.mp4"],check=True)
    json.dump([allp[f] for f in range(NF)],open("out/tracking.json","w"))
    from scene import TOUCH, DEEP
    import overlay
    json.dump({"touch":TOUCH,"deep":DEEP["z"],"profile":[round(float(v),1) for v in overlay.PROF]},open("out/meta.json","w"))
    print("[med] fond ok")
