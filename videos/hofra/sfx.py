import numpy as np, wave
SR=48000; DUR=58.0
out=np.zeros(int(SR*DUR))
rng=np.random.default_rng(3)
def add(sig,t,g=1.0):
    i=int(t*SR); j=min(len(out),i+len(sig)); out[i:j]+=sig[:j-i]*g
def env(n,a=0.005,r=0.2):
    t=np.arange(n)/SR; e=np.minimum(1,t/a)*np.exp(-t/r); return e
def lp(x,k):  # simple one-pole lowpass
    y=np.zeros_like(x); a=k; acc=0
    for i in range(len(x)): acc+=a*(x[i]-acc); y[i]=acc
    return y
def noise(d): return rng.standard_normal(int(SR*d))
def whoosh(d=0.5):
    n=noise(d); t=np.linspace(0,1,len(n)); e=np.sin(np.pi*t)**2
    return lp(n,0.08)*e*0.6
def thud(f=60,d=0.5):
    t=np.arange(int(SR*d))/SR; return np.sin(2*np.pi*f*t*(1-0.4*t))*env(len(t),0.002,0.15)
def crack(d=0.35):
    n=noise(d); e=env(len(n),0.001,0.05); return (n*e*0.8)+np.concatenate([n[:len(n)//3]*env(len(n)//3,0.001,0.02)*0.6,np.zeros(len(n)-len(n)//3)])
def ding(f=1320,d=0.6):
    t=np.arange(int(SR*d))/SR; return (np.sin(2*np.pi*f*t)+0.4*np.sin(2*np.pi*f*2*t))*env(len(t),0.002,0.18)*0.35
def rain(d):
    n=noise(d); e=np.ones(len(n)); f=int(0.3*SR); e[:f]=np.linspace(0,1,f); e[-f:]=np.linspace(1,0,f)
    return (n-lp(n,0.3))*e*0.12
def rumble(d=1.2):
    n=lp(noise(d),0.01); t=np.linspace(0,1,len(n)); return n*np.sin(np.pi*t)**2*3.0
def drip():
    t=np.arange(int(SR*0.12))/SR; f=900+1500*t*8; return np.sin(2*np.pi*np.cumsum(f)/SR)*env(len(t),0.001,0.03)*0.4
# hook
add(thud(90,0.3),0.35,0.7); add(crack(),2.8,0.9); add(thud(45,0.8),3.72,1.0); add(whoosh(0.4),3.55,0.6)
for t in (5.2,6.9,9.1): add(whoosh(0.5),t-0.15,0.7)
add(crack(0.25),10.3,0.6)
add(rain(3.1),11.3,1.0)
for k in range(6): add(drip(),11.7+k*0.45,0.8)
k=0
while 14.8+k*2.4<22.3:
    add(rumble(1.4),14.8+k*2.4+0.2,0.9); k+=1
add(crack(0.5),23.7,1.0); add(crack(0.4),24.2,1.0); add(thud(40,1.0),24.5,1.2)
add(thud(70,0.5),27.7,0.9); add(whoosh(0.3),29.7,0.5)
for k in range(5): add(drip(),31.1+k*0.4,0.8)
t=np.arange(int(SR*0.45))/SR; add(np.sign(np.sin(2*np.pi*140*t))*env(len(t),0.005,0.3)*0.25,33.9)
for t0 in (36.24,38.76,40.4,43.32,45.44): add(ding(),t0,1.0)
for k in range(10): add(thud(110,0.12),41.7+k*0.15,0.5)
add(ding(1568,0.9),46.0,1.0); add(ding(2093,0.9),46.12,0.8)
add(rain(5.4),46.9,0.9); add(thud(50,0.8),49.9,0.9)
add(whoosh(0.5),52.6,0.7); add(ding(990,0.4),55.3,0.9)
out=np.clip(out/np.max(np.abs(out))*0.8,-1,1)
w=wave.open('sfx.wav','w'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out*32767).astype(np.int16).tobytes()); w.close()
print('ok')
