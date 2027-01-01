"""Pour chaque fichier : structure ATS, extraction du texte, nombre de pages, ajout de texte. Rendu LibreOffice."""
import sys,zipfile,re,copy,subprocess,pathlib,json,docx
B=pathlib.Path(sys.argv[1]); T=pathlib.Path(sys.argv[2]); T.mkdir(parents=True,exist_ok=True)
P={p["k"]:p for p in json.load(open(pathlib.Path(__file__).parent/"people.json"))}; job=[]; err=[]
norm=lambda s:re.sub(r"\s+"," ",s).lower()
for f in sorted(B.rglob("*.docx")):
    size,k=f.parts[-3],f.parts[-2]; kind="R" if f.name=="Resume.docx" else "L"; tag=f"{size.replace(' ','')}_{k[:2]}_{kind}"
    z=zipfile.ZipFile(f); x=z.read("word/document.xml").decode()
    bad=[q for q in("<w:tbl>","txbx","<w:drawing","<w:pict","framePr","headerReference","footerReference") if q in x]
    if re.search(r'<w:cols[^>]*w:num="[2-9]',x): bad.append("colonnes")
    if bad: err.append((tag,bad))
    (T/f"{tag}.docx").write_bytes(f.read_bytes()); job.append((tag,k,kind))
    if kind=="R":
        d=docx.Document(f); ps=d.paragraphs; st=[p.style.name for p in ps]; w=next(i for i,p in enumerate(ps) if p.text=="Work Experience")
        j=[i for i in range(w,len(ps)) if st[i]=="Resume Job Title"]; blk=[ps[i]._p for i in range(j[0],j[1])]
        for _ in range(5):
            for e in blk: ps[j[0]]._p.addprevious(copy.deepcopy(e))
        d.save(T/f"{tag}_S.docx"); job.append((tag+"_S",k,"S"))
subprocess.run(["soffice","--headless","--convert-to","pdf","--outdir",str(T)]+[str(T/f"{t}.docx") for t,_,_ in job],capture_output=True)
for t,k,kind in job:
    q=subprocess.run(["pdftotext","-layout",str(T/f"{t}.pdf"),"-"],capture_output=True,text=True).stdout.rstrip("\f").split("\f"); a=norm("\n".join(q)); p=P[k]; n=len(q)
    if n!={"R":1,"L":2,"S":2}[kind]: err.append((t,"pages",n))
    if kind!="L":
        heads=["professional summary"]+(["education","skills","work experience"] if p.get("first")=="edu" else ["skills","work experience","education"])+[e[0].lower() for e in p["ex"]]
        pos=[]; c=0
        for h in [p["n"].lower(),p["r"].lower(),"@example.com"]+heads:
            c=a.find(h,c); pos.append(c)
            if c<0: err.append((t,"absent ou désordre",h)); break
        for j in p["jobs"]:
            for s in [j[0],j[1]]+j[3]:
                if norm(s) not in a: err.append((t,"texte perdu",s))
        if a.count(norm(p["jobs"][0][3][0]))!=(6 if kind=="S" else 1): err.append((t,"emplois ajoutés"))
        last=[[l for l in g.splitlines() if l.strip()][-1].strip() for g in q[:-1]]
        for l in last:
            if norm(l) in heads or re.search(r"(Present|20\d\d)$",l): err.append((t,"titre isolé",l))
    elif " a o" in a[:900] and "i am a o" in a: err.append((t,"article"))
print(len(job),"rendus contrôlés ;",len(err),"erreurs"); [print(e) for e in err[:25]]; sys.exit(bool(err))
