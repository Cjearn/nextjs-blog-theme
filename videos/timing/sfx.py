import numpy as np, wave
SR=48000; DUR=112.0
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
def scratch(d=0.5):  # marker strike-through
    n=noise(d); t=np.linspace(0,1,len(n)); return (n-lp(n,0.35))*(0.6+0.4*np.sin(2*np.pi*9*t))*np.sin(np.pi*t)*0.35
def marker(d=0.9):   # circle drawing
    n=noise(d); t=np.linspace(0,1,len(n)); return (n-lp(n,0.25))*(0.5+0.5*np.sin(2*np.pi*3*t))*np.sin(np.pi*t)*0.22
def tick():
    t=np.arange(int(SR*0.04))/SR; return np.sin(2*np.pi*2400*t)*env(len(t),0.0005,0.008)*0.5
# hook: clock ticking while hands spin
for k in range(16): add(tick(),0.15+k*0.25,0.5)
for t in (0.3,2.07,2.65,3.64): add(pop_(),t,0.7)
add(riser(1.0),5.1,0.4); add(whoosh(0.5),5.9,0.8); add(ding(1568,0.5),6.07,0.7)
# section starts
for S in (6.9,23.7,36.2,60.5,76.4): add(whoosh(0.5),S-0.25,0.8); add(thud(70,0.4),S+0.05,0.8); add(coin(),S+0.15,0.35)
# panel switches
for t in (15.0,46.0,87.5): add(whoosh(0.4),t-0.15,0.6); add(pop_(),t+0.2,0.6)
# items popping
for t in (8.58,10.1,13.03,16.9,24.4,27.66,31.46,38.1,41.1,49.1,56.76,62.06,62.93,63.36,72.5,78.04,79.1,83.72,89.98,92.2):
    add(pop_(),t,0.7)
# circles
for t in (22.4,34.4,44.88,69.22,80.9): add(marker(1.0),t,0.9); add(ding(1320,0.5),t+1.0,0.6)
# crossed myth
add(scratch(0.6),39.7,1.0); add(buzz(),40.15,0.6)
# chart draw / bars
add(riser(2.4),25.46,0.45); add(ding(1760,0.4),27.66,0.55)
add(riser(1.2),79.2,0.4); add(ding(1568,0.4),80.4,0.5)
add(thud(90,0.3),8.58,0.4)
# verdict, poll, logo
add(riser(1.0),95.3,0.5); add(whoosh(0.5),96.05,0.8); add(coin(),96.5,0.7)
add(whoosh(0.4),100.5,0.6)
for t in (102.46,103.52,104.6): add(pop_(),t,0.9)
add(ding(990,0.4),105.18,0.8)
add(riser(1.0),107.3,0.6); add(thud(45,0.8),108.3,1.0); add(coin(),108.45,0.7)
out=np.clip(out/np.max(np.abs(out))*0.8,-1,1)
w=wave.open('sfx.wav','w'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out*32767).astype(np.int16).tobytes()); w.close()
print('ok')
