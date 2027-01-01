// node test-builder.js Resume-Builder.html dossier [donnees.json photo.jpg]
const {chromium}=require('playwright'),fs=require('fs');const [,,page0,out,data,photo]=process.argv;
(async()=>{const b=await chromium.launch(),c=await b.newContext({viewport:{width:1360,height:900},acceptDownloads:true}),p=await c.newPage(),err=[],net=[];
p.on('pageerror',e=>err.push(e.message));p.on('console',m=>m.type()==='error'&&err.push(m.text()));p.on('request',r=>/^(http|ws)/.test(r.url())&&net.push(r.url()));p.on('dialog',d=>d.accept());
await p.goto('file://'+page0);await p.screenshot({path:out+'/ui1.png'});
if(data){await p.setInputFiles('#load',data);await p.waitForSelector('text=Your data is open.')}
if(photo){await p.click('nav >> text=About you');await p.setInputFiles('#step input[type=file]',photo);await p.waitForSelector('#crop');await p.waitForTimeout(150);await p.screenshot({path:out+'/ui2.png'})}
const names=['Classic','Executive','Modern','Bold','Minimal','Corporate','Elegant','Creative','Graduate','Technical','Photo Column','Photo Top'];
for(const n of names){await p.click('nav >> text=Style');await p.click(`.st:text-is("${n}")`);await p.click('nav >> text=Download');const[d]=await Promise.all([p.waitForEvent('download'),p.click('text=Download Word file')]);const k=n.replace(' ','');await d.saveAs(`${out}/${k}_word.docx`);await p.pdf({path:`${out}/${k}_pdf.pdf`,preferCSSPageSize:true,printBackground:true});console.log(n,await p.textContent('#info'))}
await p.click('nav >> text=Download');await p.screenshot({path:out+'/ui3.png'});const[s]=await Promise.all([p.waitForEvent('download'),p.click('#save')]);await s.saveAs(out+'/saved.json');
console.log('erreurs',err,'requêtes réseau',net.length);await b.close();process.exit(err.length||net.length?1:0)})();
