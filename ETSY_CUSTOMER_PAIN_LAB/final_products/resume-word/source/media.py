"""Guide PDF et images de l'annonce, à partir des vrais fichiers clients."""
import copy,docx,pathlib,subprocess,sys,json
S=pathlib.Path(__file__).parent; R=S.parent; T=pathlib.Path(sys.argv[1])
# exemple réaliste sur deux pages
d=docx.Document(R/"customer_files/Resume_US-Letter.docx"); ps=d.paragraphs; st=[p.style.name for p in ps]
j=[i for i,s in enumerate(st) if s=="Resume Job Title"]; blk=ps[j[1]:j[2]]; anchor=ps[j[3]-2]._p
new=[("Store Supervisor","Jan 2016 – Jul 2017","Lakeside Books, Evanston, IL",["Supervised a team of six during evening and weekend shifts.","Trained new staff on customer service and the checkout system.","Designed seasonal window displays with local artists."]),
("Customer Service Associate","Jun 2014 – Dec 2015","Harbor Street Market, Evanston, IL",["Answered customer questions in person, by phone and by email.","Kept product information accurate across 300 items.","Helped plan two community events each year."]),
("Communications Volunteer","Sep 2013 – May 2014","Example Food Bank, Springfield, IL",["Wrote the monthly volunteer newsletter.","Created flyers and social media posts for food drives.","Coordinated sign-up lists for 40 volunteers."])]
from docx.text.paragraph import Paragraph
for a,b,c,bs in reversed(new):
    els=[copy.deepcopy(p._p) for p in blk]
    for e in reversed(els): anchor.addnext(e)
    q=[Paragraph(e,None) for e in els]; q[0].runs[0].text=a; q[0].runs[1].text="\t"+b; q[1].runs[0].text=c
    for k,x in enumerate(bs): q[2+k].runs[0].text=x
d.save(T/"two.docx"); subprocess.run(["soffice","--headless","--convert-to","pdf","--outdir",str(T),str(T/"two.docx")],capture_output=True)
subprocess.run(["pdftoppm","-png","-r","200",str(T/"two.pdf"),str(T/"two")]); print(sorted(p.name for p in T.glob("two-*.png")))
css="""*{box-sizing:border-box;margin:0}body{font-family:Carlito;color:#222;background:#fff}h1,h2{font-family:Caladea;color:#1F3A4D;line-height:1.12}
.s{width:1200px;height:900px;background:#EDF1F3;padding:64px;display:flex;gap:56px;align-items:center;overflow:hidden;position:relative}.s h1{font-size:62px}.s p,.s li{font-size:31px;line-height:1.35}.s p{margin-top:22px}
.pg{background:#fff;box-shadow:0 8px 30px #1f3a4d40;display:block}ul{padding-left:30px;margin-top:24px}li{margin-bottom:14px}.col{flex-direction:column;align-items:stretch;justify-content:flex-start;gap:34px}.dark{background:#1F3A4D}.dark h1,.dark p,.dark li{color:#fff}"""
I=lambda n:f"file://{T}/{n}.png"
RS,C,F=I("Resume_US-Letter-1"),I("Cover-Letter-and-References_US-Letter-1"),I("Cover-Letter-and-References_US-Letter-2")
slides=[
f'<div class="s dark"><div style="flex:1"><h1 style="font-size:78px">Resume template for Word</h1><p style="font-size:42px">No text boxes.<br>No tables.<br>Just type.</p></div><img class="pg" src="{RS}" width="590"></div>',
f'<div class="s col"><h1>Add more jobs. The layout follows.</h1><p style="margin:0">Your text flows onto page two by itself, like any normal Word document.</p><div style="display:flex;gap:40px;justify-content:center"><img class="pg" src="{I("two-1")}" width="500"><img class="pg" src="{I("two-2")}" width="500"></div></div>',
f'<div class="s col" style="height:900px"><h1>Easy to read, from top to bottom</h1><div style="height:612px;overflow:hidden;box-shadow:0 8px 30px #1f3a4d40"><img src="{RS}" width="1072" style="margin-top:-60px;display:block"></div></div>',
f'<div class="s col"><h1>What you get</h1><div style="display:flex;gap:26px;justify-content:center"><div><img class="pg" src="{RS}" width="338"><p>Resume</p></div><div><img class="pg" src="{C}" width="338"><p>Cover letter</p></div><div><img class="pg" src="{F}" width="338"><p>References</p></div></div><p style="margin:0">In US Letter and A4, plus a short PDF guide.</p></div>',
'<div class="s dark"><div style="flex:1"><h1 style="font-size:70px">A simple structure</h1><ul><li>One column, read from top to bottom</li><li>Real Word headings and bullet lists</li><li>No text boxes, tables, icons or photos</li><li>Calibri and Cambria, two common Word fonts</li><li>Contact details in the main text, not in the header</li></ul><p style="font-size:26px">Every employer’s software is different, so no template can guarantee a result.</p></div></div>',
'<div class="s"><div style="flex:1"><h1 style="font-size:70px">Three steps</h1><ul style="list-style:decimal;padding-left:44px"><li><b>Open</b> the file in Microsoft Word on your computer.</li><li><b>Type</b> over the sample text. To add a job, copy one and paste it below.</li><li><b>Save</b> as a PDF or Word file and send it.</li></ul></div></div>',
'<div class="s"><div style="flex:1"><h1 style="font-size:70px">Before you buy</h1><ul><li>This is a digital download. Nothing is shipped.</li><li>You need Microsoft Word for desktop.</li><li>Other apps, such as Google Docs or Pages, may change the layout.</li><li>Download from a browser, not from the Etsy app.</li><li>For your personal use only.</li></ul></div></div>']
guide="""<style>@page{size:Letter;margin:22mm 20mm}body{font-size:12.5pt;line-height:1.42}h1{font-size:27pt;margin-bottom:8pt}h2{font-size:15pt;margin:15pt 0 4pt}p,li{margin-bottom:4pt}ol,ul{padding-left:20pt}</style>
<h1>Start here</h1><p>Thank you for your purchase. Open the files in Microsoft Word on a computer.</p>
<h2>Choose your files</h2><ul><li><b>US Letter</b> for the United States and Canada.</li><li><b>A4</b> for most other countries.</li></ul>
<h2>Fill in your resume</h2><ol><li>If Word shows a yellow bar, click <b>Enable Editing</b>.</li><li>Use <b>File &gt; Save As</b> to keep a clean copy of the original.</li><li>Select any sample text and type over it. All names and results are examples, so replace every one.</li></ol>
<h2>Add a job</h2><ol><li>Select a whole job, from its title to its last bullet.</li><li>Copy it, click at the start of the next job title, and paste.</li><li>Type your new details. The text moves to page two by itself.</li></ol>
<h2>Delete a section</h2><p>Select the heading and the text below it, then press Delete.</p>
<h2>Change the colors or fonts</h2><p>On the <b>Home</b> tab, find <b>Styles</b>. Right-click <b>Heading 1</b>, choose <b>Modify</b>, and pick a color or font. Every section heading changes at once. Do the same with <b>Title</b> for your name.</p>
<h2>If pasted text looks different</h2><p>Paste with <b>Keep Text Only</b>, then choose the matching style, such as <b>Resume Bullet</b>.</p>
<h2>Save and send</h2><p>Use <b>File &gt; Save As &gt; PDF</b>. If the employer asks for a Word file, send the .docx instead.</p>
<h2>Need help?</h2><p>Send me a message on Etsy with a screenshot and your version of Word.</p><p style="margin-top:10pt;color:#555;font-size:10.5pt">For personal use. Please do not resell or share the files.</p>"""
W=lambda b:f'<!doctype html><html lang="en"><meta charset="utf-8"><title>Start here</title><style>{css}</style><body>{b}'
(T/"g.html").write_text(W(guide))
for i,s in enumerate(slides,1): (T/f"s{i}.html").write_text(W(s))
js=f"""const{{chromium}}=require('playwright');(async()=>{{const b=await chromium.launch();const p=await b.newPage({{viewport:{{width:1200,height:900}},deviceScaleFactor:2}});
for(let i=1;i<={len(slides)};i++){{await p.goto('file://{T}/s'+i+'.html');await p.waitForLoadState('load');await p.screenshot({{path:'{R}/listing/images/0'+i+'.jpg',type:'jpeg',quality:90}})}}
await p.goto('file://{T}/g.html');await p.pdf({{path:'{R}/customer_files/START-HERE_Guide.pdf',preferCSSPageSize:true}});await b.close()}})()"""
subprocess.run(["node","-e",js],check=True)
