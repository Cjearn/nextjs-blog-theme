import numpy as np, wave
SR=48000; DUR=106.0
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
for k in range(16): add(tick(),0.15+k*0.25,0.8)
add(pop_(),0.6,0.8); add(pop_(),1.6,0.8); add(pop_(),2.3,0.8); add(pop_(),3.0,0.8)
add(riser(1.0),3.6,0.5); add(whoosh(0.5),4.5,0.9); add(ding(1568,0.5),4.65,0.8)
# section starts
for S in (6,24,40,58,74,92): add(whoosh(0.5),S-0.25,0.8); add(thud(70,0.4),S+0.05,0.8); add(coin(),S+0.15,0.35)
# panel switches
for t in (16.0,50.0,84.0): add(whoosh(0.4),t-0.15,0.6); add(pop_(),t+0.2,0.6)
# items popping
for t in (8,10.5,13,18.4,25.4,28.2,31,41.5,44.5,53,55.6,60,60.8,63,69.6,75.5,77,81,85.6,88):
    add(pop_(),t,0.75)
# circles
for t in (21.0,34.8,46.7,66.6,79.4): add(marker(1.0),t,1.0); add(ding(1320,0.5),t+1.0,0.7)
# crossed myth
add(scratch(0.6),43.2,1.0); add(buzz(),43.65,0.6)
# chart draw / bars
add(riser(2.4),25.6,0.5); add(ding(1760,0.4),28.2,0.6)
add(riser(1.4),77.2,0.4); add(ding(1568,0.4),79.0,0.5)
add(thud(90,0.3),8,0.4)
# verdict, poll, logo
add(riser(1.0),91.0,0.5); add(coin(),92.3,0.7)
for i in range(3): add(pop_(),96.5+i*0.35,0.9)
add(ding(990,0.4),97.8,0.8)
add(riser(1.0),100.0,0.6); add(thud(45,0.8),101.0,1.0); add(coin(),101.15,0.7)
out=np.clip(out/np.max(np.abs(out))*0.8,-1,1)
w=wave.open('sfx.wav','w'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out*32767).astype(np.int16).tobytes()); w.close()
print('ok')
