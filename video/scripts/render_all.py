import sys, subprocess, numpy as np, multiprocessing as mp
from PIL import Image
def vignette():
    yy,xx=np.mgrid[0:1920,0:1080]; d=np.hypot((xx-540)/540,(yy-960)/960)
    return (1-0.38*np.clip(d-0.55,0,1)**1.6)[...,None].astype(np.float32)
def work(args):
    k,a,b=args
    from overlay import render, overlay, FPS
    V=vignette(); rng=np.random.default_rng(k)
    p=subprocess.Popen(["ffmpeg","-y","-loglevel","error","-f","rawvideo","-pix_fmt","rgb24","-s","1080x1920","-r","30","-i","-",
        "-c:v","libx264","-crf","17","-preset","medium","-pix_fmt","yuv420p",f"out/seg_{k}.mp4"],stdin=subprocess.PIPE)
    for f in range(a,b):
        t=f/FPS; bg,cam=render(t)
        im=Image.fromarray((bg*V+rng.normal(0,3,(1920,1080,1))).clip(0,255).astype(np.uint8)).convert("RGBA")
        im.alpha_composite(overlay(t,cam)); p.stdin.write(im.convert("RGB").tobytes())
        if f%100==0: print(f"[med] image {f}",flush=True)
    p.stdin.close(); p.wait()
if __name__=="__main__":
    NF=1626; K=4; cut=np.linspace(0,NF,K+1).astype(int)
    with mp.Pool(K) as pool: pool.map(work,[(k,cut[k],cut[k+1]) for k in range(K)])
    open("out/list.txt","w").write("".join(f"file 'seg_{k}.mp4'\n" for k in range(K)))
    subprocess.run(["ffmpeg","-y","-loglevel","error","-f","concat","-safe","0","-i","out/list.txt","-i","data/sfx.wav",
        "-c:v","copy","-c:a","aac","-b:a","192k","-shortest","-movflags","+faststart","we-drained-the-mediterranean-v2.mp4"],check=True)
    print("[med] video ok")
