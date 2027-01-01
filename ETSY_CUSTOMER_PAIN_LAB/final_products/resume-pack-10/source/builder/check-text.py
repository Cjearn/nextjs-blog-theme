import json,subprocess,sys,re,glob
d=json.load(open(sys.argv[1])); n=lambda s:re.sub(r"[\s\u00ad]+"," ",s).lower(); err=0
for f in sorted(glob.glob(sys.argv[2]+"/*_pdf.pdf")+glob.glob(sys.argv[2]+"/*_word.pdf")):
    src=subprocess.run(["pdftotext",f,"-"],capture_output=True,text=True).stdout; L=[n(l).strip() for l in src.replace("\f","\n").splitlines()]; raw=n(src.replace("\f","\n").replace("•"," ").replace("\n– ","\n "))
    want=[d["name"],d["email"],d["phone"]]+[x for j in d["jobs"]+d["edu"] for x in [j["title"],j["date"],j["place"]]+j["text"].split("\n") if x]+d["skills"].split("\n")
    miss=[w for w in want if n(w) not in raw]
    pos=[L.index(n(d["titles"][k])) if n(d["titles"][k]) in L else -1 for k in("summary","skills","jobs","edu")]
    ok=-1 not in pos and pos==sorted(pos) or "Photo" in f
    if miss or not ok: err+=1; print(f.split("/")[-1],miss[:4],ok)
print("textes :",err,"fichiers avec écart")
