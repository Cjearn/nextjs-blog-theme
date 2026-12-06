# Map script words to ASR word timings via char-level alignment (difflib)
import re,json,difflib
norm=lambda s: re.sub(r'[^ء-ي]','',re.sub(r'[ً-ْ]','',s)).replace('أ','ا').replace('إ','ا').replace('آ','ا').replace('ة','ه').replace('ى','ي')
A=json.load(open('asr_words.json'))
txt=open('script_elevenlabs.txt').read()
lines=[l for l in txt.splitlines() if l.strip() and not l.startswith('#') and not re.match(r'^\[\d',l)]
words=re.sub(r'\[[a-z]+\] ?','',' '.join(lines)).split()
ac=[];at=[]
for w in A:
    n=norm(w['t']); 
    for k,ch in enumerate(n):
        ac.append(ch); at.append(w['s']+(w['e']-w['s'])*k/max(1,len(n)))
    if n: ac.append(' '); at.append(w['e'])
sc=[];owner=[]
for i,w in enumerate(words):
    n=norm(w) or '_'
    for ch in n: sc.append(ch); owner.append(i)
    sc.append(' '); owner.append(-1)
sm=difflib.SequenceMatcher(None,''.join(sc),''.join(ac),autojunk=False)
t_of=[None]*len(sc)
for a,b,size in sm.get_matching_blocks():
    for k in range(size): t_of[a+k]=at[b+k]
starts=[None]*len(words); ends=[None]*len(words)
for idx,(o,t) in enumerate(zip(owner,t_of)):
    if o<0 or t is None: continue
    if starts[o] is None: starts[o]=t
    ends[o]=t
# interpolate missing
n=len(words)
known=[i for i in range(n) if starts[i] is not None]
for i in range(n):
    if starts[i] is None:
        prev=max([k for k in known if k<i],default=None); nxt=min([k for k in known if k>i],default=None)
        if prev is None: starts[i]=0.0
        elif nxt is None: starts[i]=ends[prev]+0.2
        else: starts[i]=ends[prev]+(starts[nxt]-ends[prev])*(i-prev)/(nxt-prev)
        ends[i]=starts[i]+0.25
for i in range(n-1):  # monotonic fix
    if starts[i+1]<starts[i]: starts[i+1]=starts[i]+0.05
W=[{"t":w,"s":round(starts[i],3),"e":round(max(ends[i],starts[i]+0.12),3)} for i,w in enumerate(words)]
G=[];c=[]
for i,w in enumerate(W):
    c.append(i)
    if re.search(r'[.،؟:!…]$',w['t']) or len(c)==3: G.append(c);c=[]
if c:G.append(c)
json.dump(W,open('remotion/src/words.json','w'),ensure_ascii=False); json.dump(G,open('remotion/src/groups.json','w'))
print('matched',len(known),'/',n, 'ratio',round(sm.ratio(),3))
print(' | '.join(f"{w['t']} {w['s']}" for w in W))
