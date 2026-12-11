import numpy as np, wave, json
K=json.load(open('../remotion/public/keys.json'))
from scipy import signal
SR=48000; T=54.3; n=int(SR*T); t=np.arange(n)/SR; r=np.random.default_rng(1)
def bp(x,lo,hi,o=2): b,a=signal.butter(o,[lo/(SR/2),hi/(SR/2)],"band"); return signal.lfilter(b,a,x)
def lp(x,f,o=2): b,a=signal.butter(o,f/(SR/2)); return signal.lfilter(b,a,x)
def env(a,b,fi=0.5,fo=0.5): return np.clip(np.minimum((t-a)/fi,(b-t)/fo),0,1)
out=np.zeros(n)
# nappe grave (drone) + accord lent
for f,g in [(55,0.10),(82.4,0.05),(110,0.04),(164.8,0.02)]:
    out+=g*np.sin(2*np.pi*f*t+0.3*np.sin(2*np.pi*0.07*t))*(0.7+0.3*np.sin(2*np.pi*0.05*t+f))
out*=env(0,54.3,2,2.5)
out+=0.08*lp(r.standard_normal(n),180)*env(0,54.3,2,2)
# vidange : grondement + gargouillis 7.5-34
g=bp(r.standard_normal(n),60,400)*(0.6+0.4*np.sin(2*np.pi*3.1*t)*np.sin(2*np.pi*0.7*t))
out+=0.35*g*env(7.5,34,1.5,3)
# chaleur : souffle aigu 22-34
out+=0.06*bp(r.standard_normal(n),2500,7000)*env(22.5,34.5,3,2)
def burst(at,dur,lo,hi,g):
    i0=int(at*SR); m=int(dur*SR); x=bp(r.standard_normal(m),lo,hi); e=np.sin(np.linspace(0,np.pi,m))**2
    out[i0:i0+m]+=g*x*e[:len(out[i0:i0+m])]
def thump(at,g=0.9,f=70):
    i0=int(at*SR); m=int(0.6*SR); tt=np.arange(m)/SR
    x=np.sin(2*np.pi*f*tt*np.exp(-tt*3))*np.exp(-tt*9)+0.5*bp(r.standard_normal(m),800,4000)*np.exp(-tt*60)
    out[i0:i0+m]+=g*x[:len(out[i0:i0+m])]
# feuilles qui glissent
for a in [0.2,7.95,14.6,23.0,34.8,43.4,49.5]: burst(a,0.7,1200,6000,0.35)
for a in [7.75,14.4,22.8,34.6,43.0,49.45]: burst(a,0.5,900,5000,0.25)
for a in [K['calypso'],K['eighty'],K['six'],K['under']]: burst(a-0.05,0.5,300,3000,0.45)
# tampons
for a in [K['k200'],K['touch'],K['twelve'],30.5,K['notf'],K['under'],K['would'],K['would']+0.45]: thump(a+0.08)
for a in [K['k200']+0.9,K['k200']+1.15]: burst(a,0.35,2000,8000,0.4)   # trait de crayon
thump(K['kall']+0.1,0.7,55)
# rupture du barrage + cascade
thump(43.25,1.4,40); burst(43.25,1.2,30,300,1.2)
roar=bp(r.standard_normal(n),40,2500,1)*env(43.3,49.5,0.4,1.5)
out+=0.55*roar+0.3*lp(r.standard_normal(n),120)*env(43.3,49.5,0.3,1.5)
# compteur : tic-tac
for a in np.arange(44.0,48.6,0.12): burst(a,0.02,3000,8000,0.12)
# fin
for f in [110,164.8,220]: out+=0.05*np.sin(2*np.pi*f*t)*env(49.5,54.3,1.5,2.5)
out=out/np.max(np.abs(out))*0.89
st=np.stack([out,np.roll(out,240)],-1)
w=wave.open("../remotion/public/sfx.wav","wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((st*32767).astype(np.int16).tobytes()); w.close(); print("[med] sfx ok")
