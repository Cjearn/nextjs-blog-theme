"""Contrôle : structure sans zone de texte ni tableau ; ajout de texte sans rupture (LibreOffice)."""
import zipfile,re,copy,subprocess,pathlib,sys,glob
import docx
T=pathlib.Path(sys.argv[1]); T.mkdir(exist_ok=True,parents=True); C=pathlib.Path(__file__).parent.parent/"customer_files"; ok=True
def pdf(p): subprocess.run(["soffice","--headless","--convert-to","pdf","--outdir",str(T),str(p)],capture_output=True); return T/(p.stem+".pdf")
def pages(p): return subprocess.run(["pdftotext","-layout",str(p),"-"],capture_output=True,text=True).stdout.rstrip("\f").split("\f")
for f in sorted(C.glob("*.docx")):
    x=zipfile.ZipFile(f).read("word/document.xml").decode(); bad=[k for k in("w:tbl>","txbx","w:drawing","w:pict","w:cols ","w:framePr") if k in x and not(k=="w:cols " and 'w:num="' not in x)]
    ok&=not bad; print(f.name,"structure",bad or "OK","| pages",len(pages(pdf(f))))
for s in("US-Letter","A4"):
    d=docx.Document(C/f"Resume_{s}.docx"); ps=d.paragraphs; st=[p.style.name for p in ps]
    a=st.index("Resume Job Title"); b=next(i for i in range(a+1,len(ps)) if st[i]=="Resume Job Title"); blk=[ps[i]._p for i in range(a,b)]
    for k in range(5):
        for e in blk: ps[a]._p.addprevious(copy.deepcopy(e))
    ps[b+2].runs[0].text="A very long bullet. "*25
    n=T/f"stress_{s}.docx"; d.save(n); pg=pages(pdf(n)); heads="PROFESSIONAL|KEY|EDUCATION|CERT|LANG"
    last=[[l for l in q.splitlines() if l.strip()][-1].strip() for q in pg]
    orph=[l for l in last if re.match(heads,l) or re.search(r"(Present|20\d\d)$",l) and "Cert" not in l]
    order=[("\n".join(pg)).find(h) for h in("PROFESSIONAL SUMMARY","KEY SKILLS","PROFESSIONAL EXPERIENCE","EDUCATION","CERTIFICATIONS","LANGUAGES")]
    good=not orph and order==sorted(order) and -1 not in order and "\n".join(pg).count("Northfield Home Goods")==6
    ok&=good; print("stress",s,"pages",len(pg),"titres isolés",orph,"ordre et contenu","OK" if good else "ÉCHEC")
print("TOUT OK" if ok else "ÉCHEC"); sys.exit(not ok)
