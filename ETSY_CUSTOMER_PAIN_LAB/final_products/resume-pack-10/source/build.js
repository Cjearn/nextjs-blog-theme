const fs=require('fs');const {Document,Packer,Paragraph,TextRun,AlignmentType:A,LevelFormat,BorderStyle:B,TabStopType,HeadingLevel,ShadingType}=require('docx');
const people=JSON.parse(fs.readFileSync(__dirname+'/people.json'));
const SZ={"US Letter":{width:12240,height:15840},"A4":{width:11906,height:16838}};
const C="Calibri",M="Cambria",R="Arial",T="Times New Roman";
// f police texte, hf police titres, a accent, al alignement, ns taille nom, h style de titre, m marge
const D=[{f:C,hf:M,a:"1F3A4D",al:"c",ns:54,h:"line",m:1080},
{f:T,hf:T,a:"5B1A2B",al:"c",ns:52,caps:1,h:"double",m:1150,rule:"double",bs:23},
{f:R,hf:R,a:"0B6E6E",al:"l",ns:58,h:"bar",m:1080,bs:21},
{f:C,hf:C,a:"1E2A38",al:"l",ns:60,h:"tint",tint:"E3E8EE",m:1000,band:"1E2A38",bt:"FFFFFF"},
{f:R,hf:R,a:"3C3C3C",al:"l",ns:50,light:1,sp:60,h:"plain",m:1250,bs:21},
{f:C,hf:C,a:"1F4E8C",al:"l",ns:54,h:"tint",tint:"DCE7F5",m:1080,rule:"thick"},
{f:M,hf:M,a:"6B3A5B",al:"c",ns:58,light:1,sp:30,h:"frame",m:1200,bs:21},
{f:R,hf:R,a:"B8402A",al:"l",ns:72,h:"short",m:1080,bs:21,band:"FBEAE4",bt:"B8402A"},
{f:C,hf:C,a:"2F6B3F",al:"c",ns:54,h:"line",m:1080,band:"E6F1E8",bt:"24552F"},
{f:R,hf:R,a:"2A4BA0",al:"l",ns:52,h:"top",m:1080,bs:21,bul:"–"}];
const bd=(s,z,c,sp)=>({style:s,size:z,color:c,space:sp});
function make(d,size,kids){const W=SZ[size].width-2*d.m,bs=d.bs||22,al=d.al==="c"?A.CENTER:A.LEFT,ink="222222";
 const pad=d.band?{shading:{type:ShadingType.CLEAR,color:"auto",fill:d.band},indent:{left:140,right:140},border:Object.fromEntries(["top","bottom","left","right"].map(k=>[k,bd(B.SINGLE,24,d.band,7)]))}:{};
 const H={line:{border:{bottom:bd(B.SINGLE,6,d.a,2)}},double:{border:{bottom:bd(B.DOUBLE,6,d.a,2)},alignment:A.CENTER},bar:{border:{left:bd(B.SINGLE,36,d.a,6)},indent:{left:150}},
  plain:{},tint:{shading:{type:ShadingType.CLEAR,color:"auto",fill:d.tint||"FFFFFF"},indent:{left:100,right:100},border:Object.fromEntries(["top","bottom","left","right"].map(k=>[k,bd(B.SINGLE,12,d.tint||"FFFFFF",3)]))},
  frame:{alignment:A.CENTER,border:{top:bd(B.SINGLE,4,d.a,3),bottom:bd(B.SINGLE,4,d.a,3)}},short:{border:{bottom:bd(B.SINGLE,18,d.a,2)},indent:{right:Math.round(W*.6)}},top:{border:{top:bd(B.SINGLE,12,d.a,4)}}}[d.h];
 const cr=d.rule&&!d.band?{border:{bottom:d.rule==="double"?bd(B.DOUBLE,6,d.a,6):bd(B.SINGLE,24,d.a,6)}}:{};
 return new Document({creator:"",title:"Resume template",styles:{default:{document:{run:{font:d.f,size:bs,color:ink}},
  title:{run:{font:d.hf,size:d.ns,bold:!d.light,color:d.bt||d.a,allCaps:!!d.caps,characterSpacing:d.sp||0},paragraph:{alignment:al,spacing:{before:0,after:d.band?0:40},keepNext:true,...pad}},
  heading1:{run:{font:d.hf,size:bs+2,bold:true,color:d.a,allCaps:true,characterSpacing:20},paragraph:{spacing:{before:320,after:130},keepNext:true,...H}}},
 paragraphStyles:[
  {id:"Headline",name:"Resume Headline",basedOn:"Normal",next:"Contact",quickFormat:true,run:{size:bs+3,color:d.band?(d.bt==="FFFFFF"?"E3E8EE":ink):"555555",italics:d.h==="frame"},paragraph:{alignment:al,spacing:{before:0,after:d.band?0:50},keepNext:true,...pad}},
  {id:"Contact",name:"Resume Contact",basedOn:"Normal",next:"Normal",quickFormat:true,run:{size:Math.min(bs,21),color:d.bt==="FFFFFF"?"FFFFFF":ink},paragraph:{alignment:al,spacing:{before:0,after:80},...(d.band?pad:cr)}},
  {id:"JobLine",name:"Resume Job Title",basedOn:"Normal",next:"CompanyLine",quickFormat:true,run:{bold:true,size:bs+1},paragraph:{spacing:{before:180,after:20},keepNext:true,keepLines:true}},
  {id:"CompanyLine",name:"Resume Company",basedOn:"Normal",next:"ResumeBullet",quickFormat:true,run:{color:d.a==="1E2A38"?"555555":d.a,italics:d.f===T||d.f===M},paragraph:{spacing:{before:0,after:60},keepNext:true,keepLines:true}},
  {id:"ResumeBullet",name:"Resume Bullet",basedOn:"Normal",next:"ResumeBullet",quickFormat:true,paragraph:{spacing:{before:0,after:60,line:264},keepLines:true}},
  {id:"Text",name:"Resume Text",basedOn:"Normal",next:"Text",quickFormat:true,paragraph:{spacing:{before:0,after:60,line:269}}},
  {id:"Letter",name:"Letter Text",basedOn:"Normal",next:"Letter",quickFormat:true,paragraph:{spacing:{before:0,after:180,line:276}}}]},
 numbering:{config:[{reference:"b",levels:[{level:0,format:LevelFormat.BULLET,text:d.bul||"•",alignment:A.LEFT,style:{paragraph:{indent:{left:300,hanging:220}}}}]}]},
 sections:[{properties:{page:{size:SZ[size],margin:{top:d.band?960:860,bottom:800,left:d.m,right:d.m}}},children:kids(W)}]})}
const P=(s,x)=>new Paragraph({style:s,children:[new TextRun(x)]}),H=x=>new Paragraph({heading:HeadingLevel.HEADING_1,children:[new TextRun(x)]});
const head=(p,brk)=>{const[u,v]=p.n.toLowerCase().split(" ");return[new Paragraph({heading:HeadingLevel.TITLE,pageBreakBefore:!!brk,children:[new TextRun(p.n)]}),P("Headline",p.r),P("Contact",`${p.city}  |  (555) 010-0142  |  ${u}.${v}@example.com  |  linkedin.com/in/your-name`)]};
const line=(W,a,b)=>new Paragraph({style:"JobLine",tabStops:[{type:TabStopType.RIGHT,position:W}],children:[new TextRun(a),new TextRun({text:"\t"+b,bold:false})]});
const resume=p=>W=>{const S={sum:[H("Professional Summary"),P("Text",p.sum)],sk:[H("Skills"),...p.sk.map(x=>P("Text",x))],
 jobs:[H("Work Experience"),...p.jobs.flatMap(j=>[line(W,j[0],j[1]),P("CompanyLine",j[2]),...j[3].map(b=>new Paragraph({style:"ResumeBullet",numbering:{reference:"b",level:0},children:[new TextRun(b)]}))])],
 edu:[H("Education"),...p.edu.flatMap(e=>[line(W,e[0],e[1]),P("CompanyLine",e[2])])]};
 const o=p.first==="edu"?["sum","edu","sk","jobs"]:["sum","sk","jobs","edu"];return[...head(p),...o.flatMap(k=>S[k]),...p.ex.flatMap(e=>[H(e[0]),P("Text",e[1])])]};
const pack=p=>()=>[...head(p),P("Letter",""),P("Letter","[Date]"),P("Text","[Hiring manager’s name]"),P("Text","[Company name]"),P("Letter","[City, State]"),P("Letter","Dear [Hiring manager’s name],"),
 P("Letter","I am writing to apply for the [job title] position at [Company name]. "+p.sum.split(". ")[0].replace(/^/,"I am a ").replace("I am a O","I am an o").replace("I am a E","I am an e").replace("I am a I","I am an i").replace(/^I am a ([A-Z])/,(m,c)=>"I am a "+c.toLowerCase())+"."),
 P("Letter",`In my recent work, I ${p.win}. Replace this with one result of your own that matches the job description, and explain in two sentences how you achieved it.`),
 P("Letter","I am interested in [Company name] because of [a project, product or value you admire]. My experience would help your team [a goal from the job description]."),
 P("Letter","Thank you for your time. I would welcome the chance to discuss the role."),P("Letter","Sincerely,"),P("Letter",p.n),
 ...head(p,true),H("References"),...p.jobs.slice(0,3).flatMap((j,i)=>[P("JobLine",["Taylor Morgan","Casey Nguyen","Riley Parker"][i]),P("CompanyLine","Manager, "+j[2]),P("Text",`(555) 010-01${60+i}  |  name@example.com`)])];
(async()=>{for(const s in SZ)for(let i=0;i<10;i++){const p=people[i],dir=`${process.argv[2]}/${s}/${p.k}`;fs.mkdirSync(dir,{recursive:true});
 fs.writeFileSync(`${dir}/Resume.docx`,await Packer.toBuffer(make(D[i],s,resume(p))));fs.writeFileSync(`${dir}/Cover Letter and References.docx`,await Packer.toBuffer(make(D[i],s,pack(p))));}})();
