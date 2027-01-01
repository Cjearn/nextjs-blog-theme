import pathlib,subprocess,sys,re
R=pathlib.Path(__file__).parent.parent; T=pathlib.Path(sys.argv[1]); I=lambda n:f"file://{T}/r/{n}.png"
old=(R.parent/"resume-word/source/media.py").read_text(); css=re.search(r'css="""(.*?)"""',old,re.S)[1]; guide=re.search(r'guide="""(.*?)"""',old,re.S)[1]
pg=lambda n,w:f'<img class="pg" src="{I(n)}" width="{w}">'
N=["Classic","Executive","Modern","Bold","Minimal","Corporate","Elegant","Creative","Graduate","Technical"]
slides=[
f'<div class="s dark" style="display:block;padding:52px 64px"><h1 style="font-size:88px;text-align:center">10 resume templates</h1><p style="font-size:42px;text-align:center;margin-top:14px">For Word. ATS-friendly. No text boxes.</p>{"".join(f"""<img class="pg" src="{I(n)}" width="{w}" style="position:absolute;left:{x}px;top:{y}px">""" for n,w,x,y in (("r07",310,24,330),("r08",310,866,330),("r03",340,200,300),("r09",340,660,300),("r04",400,400,270)))}</div>',
'<div class="s" style="display:block;padding:40px 30px"><h1 style="font-size:50px">Ten different styles</h1><div style="display:grid;grid-template-columns:repeat(5,1fr);gap:26px 10px;margin-top:30px">'+"".join(f'<div>{pg(f"r{i:02}",216)}<p style="font-size:25px;margin-top:6px">{n}</p></div>' for i,n in enumerate(N,1))+'</div></div>',
f'<div class="s col"><h1>Add more jobs. The layout follows.</h1><p style="margin:0">Your text flows onto page two by itself, like any normal Word document.</p><div style="display:flex;gap:40px;justify-content:center">{pg("two-1",500)}{pg("two-2",500)}</div></div>',
f'<div class="s dark"><div style="flex:1"><h1 style="font-size:60px">Built to be ATS&#8209;friendly</h1><ul><li>One column, in reading order</li><li>Real text and Word headings</li><li>Standard section names</li><li>No text boxes, tables, icons or photos</li><li>Contact details in the main text</li></ul><p style="font-size:25px">Employers use different software, so no template can guarantee a result.</p></div>{pg("r03",470)}</div>',
f'<div class="s col"><h1>Each style includes</h1><div style="display:flex;gap:26px;justify-content:center"><div>{pg("r03",338)}<p>Resume</p></div><div>{pg("L3-1",338)}<p>Cover letter</p></div><div>{pg("L3-2",338)}<p>References</p></div></div><p style="margin:0">In US Letter and A4, plus a short PDF guide.</p></div>',
'<div class="s"><div style="flex:1"><h1 style="font-size:70px">Before you buy</h1><ul><li>This is a digital download. Nothing is shipped.</li><li>You receive two ZIP folders and a PDF guide.</li><li>You need Microsoft Word on a computer.</li><li>Other apps, such as Google Docs or Pages, may change the layout.</li><li>Download from a browser, not from the Etsy app.</li><li>For your personal use only.</li></ul></div></div>']
# exemple réaliste de deux pages : modèle Creative + deux emplois
import docx,copy
from docx.text.paragraph import Paragraph
d=docx.Document(T/"b/US Letter/08 Creative/Resume.docx"); ps=d.paragraphs; e=next(i for i,p in enumerate(ps) if p.text=="Education"); j=[i for i,p in enumerate(ps[:e]) if p.style.name=="Resume Job Title"]; blk=ps[j[0]:j[1]]; at=ps[e]._p
for a,b,c,bs in(("Print Shop Assistant","Aug 2015 – Dec 2017","Harbor Print Shop, Long Beach, CA",["Helped customers choose paper, colors and formats.","Prepared 30 print orders a day.","Kept machines clean and supplies in stock."]),("Freelance Designer","May 2014 – Jul 2015","Self-Employed, Long Beach, CA",["Designed logos and menus for eight local businesses.","Managed quotes, schedules and client feedback.","Delivered every project in print and web formats."])):
    q=[copy.deepcopy(p._p) for p in blk]; [at.addprevious(x) for x in q]; q=[Paragraph(x,None) for x in q]
    q[0].runs[0].text=a; q[0].runs[1].text="\t"+b; q[1].runs[0].text=c
    for k,x in enumerate(bs): q[2+k].runs[0].text=x
d.save(T/"two.docx"); subprocess.run(["soffice","--headless","--convert-to","pdf","--outdir",str(T),str(T/"two.docx")],capture_output=True); subprocess.run(["pdftoppm","-png","-r","200",str(T/"two.pdf"),str(T/"r/two")])
guide=guide.replace("<h2>Choose your files</h2>","<h2>Open the folders</h2><p>On Windows, right-click the ZIP file and choose <b>Extract All</b>. On a Mac, double-click it. Extract the files before you edit them.</p><h2>Choose your files</h2>").replace("for most other countries.</li></ul>","for most other countries.</li></ul><p>Each of the 10 style folders has a resume, and a cover letter with a references page.</p>").replace("Do the same with <b>Title</b> for your name.","Do the same with <b>Title</b> for your name.").replace("12.5pt","11.5pt").replace("size:Letter;margin:22mm 20mm","size:Letter;margin:17mm 20mm").replace("ol,ul{","ol,ul{margin-top:2pt;").replace("margin:15pt 0 4pt","margin:11pt 0 3pt")
W=lambda b:f'<!doctype html><html lang="en"><meta charset="utf-8"><title>Start here</title><style>{css}</style><body>{b}'
(T/"g.html").write_text(W(guide)); [(T/f"s{i}.html").write_text(W(s)) for i,s in enumerate(slides,1)]
js=f"""const{{chromium}}=require('playwright');(async()=>{{const b=await chromium.launch();const p=await b.newPage({{viewport:{{width:1200,height:900}},deviceScaleFactor:2}});
for(let i=1;i<={len(slides)};i++){{await p.goto('file://{T}/s'+i+'.html');await p.waitForLoadState('load');await p.screenshot({{path:'{R}/listing/images/0'+i+'.jpg',type:'jpeg',quality:90}})}}
await p.goto('file://{T}/g.html');await p.pdf({{path:'{R}/customer_files/START-HERE_Guide.pdf',preferCSSPageSize:true}});await b.close()}})()"""
subprocess.run(["node","-e",js],check=True)
