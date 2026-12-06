# Align script words to voice using silence gaps (DP grouping phrases <-> speech regions)
import re,subprocess,json,math,sys
audio=sys.argv[1]
dur=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',audio]))
out=subprocess.run(['ffmpeg','-i',audio,'-af','silencedetect=noise=-35dB:d=0.18','-f','null','-'],capture_output=True,text=True).stderr
ss=[float(x) for x in re.findall(r'silence_start: ([\d.]+)',out)]; se=[float(x) for x in re.findall(r'silence_end: ([\d.]+)',out)]
ev=sorted([(t,'s') for t in ss]+[(t,'e') for t in se])
speech=[];cur=0.0;insil=False
for t,k in ev:
    if k=='s':
        if t>cur+0.05: speech.append((cur,t))
        insil=True
    else: cur=t; insil=False
if not insil and dur>cur+0.05: speech.append((cur,dur))
R=speech
txt=open('script_elevenlabs.txt').read()
lines=[l for l in txt.splitlines() if l.strip() and not l.startswith('#') and not re.match(r'^\[\d',l)]
body=re.sub(r'\[[a-z]+\] ?','',' '.join(lines))
words=body.split()
P=[];c=[]
for w in words:
    c.append(w)
    if re.search(r'[.،؟:!…]$',w): P.append(c);c=[]
if c:P.append(c)
L=lambda w: len(re.sub(r'[ّ.،؟:!…]','',w))+1.0
pc=[sum(L(w) for w in p) for p in P]
rd=[b-a for a,b in R]
rate=sum(rd)/sum(pc)
N,M=len(P),len(R)
INF=1e18
dp=[[INF]*(M+1) for _ in range(N+1)]; bk=[[None]*(M+1) for _ in range(N+1)]
dp[0][0]=0
for i in range(1,N+1):
    for j in range(1,M+1):
        best=INF;arg=None
        for a in range(1,min(4,i)+1):
            ch=sum(pc[i-a:i])*rate
            for b in range(1,min(7,j)+1):
                if dp[i-a][j-b]>=INF: continue
                t=sum(rd[j-b:j])
                cost=dp[i-a][j-b]+math.log(t/ch)**2*ch+0.3
                if cost<best: best=cost;arg=(a,b)
        dp[i][j]=best;bk[i][j]=arg
i,j=N,M;groups=[]
while i>0:
    a,b=bk[i][j]; groups.append((i-a,i,j-b,j)); i-=a;j-=b
groups.reverse()
W=[]
for p0,p1,r0,r1 in groups:
    ws=[w for p in P[p0:p1] for w in p]; regs=R[r0:r1]
    tot=sum(b-a for a,b in regs); lens=[L(w) for w in ws]; T=sum(lens)
    def warp(x):
        for a,b in regs:
            if x<=b-a+1e-9: return a+x
            x-=b-a
        return regs[-1][1]
    acc=0
    for w,l in zip(ws,lens):
        s=warp(acc/T*tot+0.001); acc+=l; e=warp(acc/T*tot-0.001)
        W.append({"t":w,"s":round(s,3),"e":round(e,3)})
G=[];c=[]
for i,w in enumerate(W):
    c.append(i)
    if re.search(r'[.،؟:!…]$',w['t']) or len(c)==3: G.append(c);c=[]
if c:G.append(c)
json.dump(W,open('remotion/src/words.json','w'),ensure_ascii=False); json.dump(G,open('remotion/src/groups.json','w'))
mono=all(W[k]['s']<=W[k+1]['s'] for k in range(len(W)-1))
print('regions',M,'phrases',N,'monotonic',mono,'dur',dur)
print(' | '.join(f"{w['t']} {w['s']}" for w in W))
