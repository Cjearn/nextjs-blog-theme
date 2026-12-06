import numpy as np, wave
SR=48000; DUR=52.0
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

def pop_(): 
    t=np.arange(int(SR*0.12))/SR; f=500+900*np.exp(-t*30); return np.sin(2*np.pi*np.cumsum(f)/SR)*env(len(t),0.001,0.04)*0.6
def buzz():
    t=np.arange(int(SR*0.45))/SR; return np.sign(np.sin(2*np.pi*140*t))*env(len(t),0.005,0.3)*0.25
def riser(d):
    n=noise(d); t=np.linspace(0,1,len(n)); return (n-lp(n,0.2))*t**2*0.25
def coin():
    return ding(1976,0.35)+np.concatenate([np.zeros(int(SR*0.08)),ding(2637,0.27)])[:int(SR*0.35)]
# hook
for t in (0.0,0.8,1.76): add(whoosh(0.4),max(0,t-0.1),0.7); add(pop_(),t+0.15,0.9)
add(pop_(),2.2,0.8); add(thud(55,0.6),3.6,1.0); add(coin(),3.75,0.7)
# sections
for S in (5.2,20.5,32.7,40.8): add(whoosh(0.5),S-0.2,0.8); add(thud(70,0.4),S+0.1,0.7)
add(riser(1.0),7.2,0.8); add(pop_(),8.4,0.8); add(ding(1320,0.5),9.76,0.9); add(ding(1568,0.5),12.4,0.9); add(pop_(),13.4,0.6)
add(pop_(),14.6,0.7); add(whoosh(0.3),15.9,0.6)
for t in (16.8,17.39,17.87,18.24): add(pop_(),t,0.9)
add(ding(1760,0.5),19.1,0.8)
add(riser(1.0),22.36,0.8); add(ding(1320,0.4),24.4,0.8); add(ding(1568,0.4),25.04,0.8); add(thud(80,0.3),27.12,0.8)
for k in range(30): add(ding(2093+k*20,0.08)*0.5,29.3+k*1.0/30,0.6)
add(ding(1568,0.6),30.4,0.9)
add(pop_(),34.48,0.8); add(riser(1.2),37.4,0.6); add(buzz(),38.88,1.0); add(thud(50,0.5),38.88,0.9)
for t in (41.68,43.92,45.0): add(thud(90,0.35),t,0.8); add(ding(1320 if t<45 else 880,0.4),t+0.1,0.7)
add(whoosh(0.6),46.1,0.8); add(buzz(),46.12,0.8); add(thud(45,0.8),46.7,0.9)
add(pop_(),47.28,0.8); add(ding(990,0.4),49.32,0.9)
out=np.clip(out/np.max(np.abs(out))*0.8,-1,1)
w=wave.open('sfx.wav','w'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out*32767).astype(np.int16).tobytes()); w.close()
print('ok')
