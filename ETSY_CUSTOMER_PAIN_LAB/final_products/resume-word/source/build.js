const fs=require('fs');const {Document,Packer,Paragraph,TextRun,AlignmentType,LevelFormat,BorderStyle,TabStopType,HeadingLevel,PageBreak}=require('docx');
const INK="222222",ACC="1F3A4D",MUT="555555",BODY="Calibri",HEAD="Cambria";
const SZ={Letter:{width:12240,height:15840},A4:{width:11906,height:16838}},M=1080;
const t=(s,o={})=>new TextRun({text:s,...o});
const make=(size,children)=>{const W=SZ[size].width-2*M;return new Document({creator:"",title:"Resume template",
 styles:{default:{document:{run:{font:BODY,size:22,color:INK}},
  title:{run:{font:HEAD,size:52,bold:true,color:ACC},paragraph:{alignment:AlignmentType.CENTER,spacing:{before:0,after:40},keepNext:true}},
  heading1:{run:{font:HEAD,size:25,bold:true,color:ACC,allCaps:true,characterSpacing:20},paragraph:{spacing:{before:280,after:110},keepNext:true,border:{bottom:{style:BorderStyle.SINGLE,size:6,color:ACC,space:2}}}}},
  paragraphStyles:[
  {id:"Headline",name:"Resume Headline",basedOn:"Normal",next:"Contact",quickFormat:true,run:{size:24,color:MUT},paragraph:{alignment:AlignmentType.CENTER,spacing:{before:0,after:50},keepNext:true}},
  {id:"Contact",name:"Resume Contact",basedOn:"Normal",next:"Normal",quickFormat:true,run:{size:21},paragraph:{alignment:AlignmentType.CENTER,spacing:{before:0,after:60}}},
  {id:"JobLine",name:"Resume Job Title",basedOn:"Normal",next:"CompanyLine",quickFormat:true,run:{bold:true,size:23},paragraph:{spacing:{before:150,after:10},keepNext:true,keepLines:true}},
  {id:"CompanyLine",name:"Resume Company",basedOn:"Normal",next:"ResumeBullet",quickFormat:true,run:{italics:true,color:MUT},paragraph:{spacing:{before:0,after:70},keepNext:true,keepLines:true}},
  {id:"ResumeBullet",name:"Resume Bullet",basedOn:"Normal",next:"ResumeBullet",quickFormat:true,paragraph:{spacing:{before:0,after:50,line:252},keepLines:true}},
  {id:"Text",name:"Resume Text",basedOn:"Normal",next:"Text",quickFormat:true,paragraph:{spacing:{before:0,after:60,line:259}}},
  {id:"Letter",name:"Letter Text",basedOn:"Normal",next:"Letter",quickFormat:true,paragraph:{spacing:{before:0,after:180,line:276}}}]},
 numbering:{config:[{reference:"b",levels:[{level:0,format:LevelFormat.BULLET,text:"•",alignment:AlignmentType.LEFT,style:{paragraph:{indent:{left:300,hanging:220}}}}]}]},
 sections:[{properties:{page:{size:SZ[size],margin:{top:900,bottom:900,left:M,right:M}}},children:children(W)}]})};
const P=(style,s)=>new Paragraph({style,children:[].concat(s).map(x=>typeof x==="string"?t(x):x)});
const H=s=>new Paragraph({heading:HeadingLevel.HEADING_1,children:[t(s)]});
const head=()=>[new Paragraph({heading:HeadingLevel.TITLE,children:[t("Amelia Hart")]}),P("Headline","Marketing Manager"),P("Contact","Chicago, IL  |  (555) 010-0142  |  amelia.hart@example.com  |  linkedin.com/in/your-name")];
const job=(W,a,d,c,bs)=>[new Paragraph({style:"JobLine",tabStops:[{type:TabStopType.RIGHT,position:W}],children:[t(a),t("\t"+d,{bold:false})]}),P("CompanyLine",c),...bs.map(b=>new Paragraph({style:"ResumeBullet",numbering:{reference:"b",level:0},children:[t(b)]}))];
const resume=W=>[...head(),
 H("Professional Summary"),P("Text","Marketing manager with 8 years of experience in retail and software. Plans and runs multi-channel campaigns, leads small teams, and turns customer research into clear messaging. Replace this paragraph with two to four lines about your own work."),
 H("Key Skills"),P("Text","Campaign planning, Content strategy, Email marketing, Market research, Budget management, Google Analytics, Team leadership, Copywriting"),
 H("Professional Experience"),
 ...job(W,"Marketing Manager","Mar 2022 – Present","Northfield Home Goods, Chicago, IL",["Lead a team of four across email, social media and in-store promotion.","Increased email revenue by 24% in one year by rebuilding the welcome series.","Manage an annual budget of $400,000 and report results to the leadership team.","Interview customers every quarter and share the findings with product and sales."]),
 ...job(W,"Marketing Specialist","Jun 2019 – Feb 2022","Brightpath Software, Chicago, IL",["Planned and launched 12 product campaigns with the sales and design teams.","Wrote case studies and web pages used by a sales team of 30 people.","Cut campaign reporting time in half with a shared weekly dashboard."]),
 ...job(W,"Marketing Assistant","Aug 2017 – May 2019","Lakeside Books, Evanston, IL",["Organized 20 author events and managed the store newsletter.","Updated the website and social media calendar every week."]),
 H("Education"),...job(W,"Bachelor of Arts in Communications","2017","Example State University, Springfield, IL",[]),
 H("Certifications"),P("Text","Google Analytics Certification, 2023"),H("Languages"),P("Text","English (native), Spanish (conversational)")];
const pack=W=>[...head(),P("Letter",""),P("Letter","January 15, 2027"),P("Text","Jordan Lee"),P("Text","Hiring Manager, Company Name"),P("Letter","City, State"),P("Letter","Dear Jordan Lee,"),
 P("Letter","I am writing to apply for the Marketing Manager position at Company Name. With eight years of experience planning campaigns in retail and software, I would bring a practical, customer-first approach to your team."),
 P("Letter","In my current role at Northfield Home Goods, I lead a team of four and manage our yearly marketing budget. Last year, we rebuilt our welcome emails and increased email revenue by 24%. Choose one result like this from your own work and explain how you achieved it."),
 P("Letter","I am interested in Company Name because of a specific project, product or value you admire. Say what it is, and how your experience would help the team reach its next goal."),
 P("Letter","Thank you for your time. I would welcome the chance to discuss the role."),P("Letter","Sincerely,"),P("Letter","Amelia Hart"),
 new Paragraph({heading:HeadingLevel.TITLE,pageBreakBefore:true,children:[t("Amelia Hart")]}),...head().slice(1),H("References"),
 ...[["Taylor Morgan","Marketing Director, Northfield Home Goods","Former manager, 2022 – 2025"],["Casey Nguyen","Head of Product, Brightpath Software","Colleague, 2019 – 2022"],["Riley Brooks","Store Manager, Lakeside Books","Former manager, 2017 – 2019"]].flatMap((r,i)=>[P("JobLine",r[0]),P("CompanyLine",r[1]),P("Text",r[2]),P("Text",`(555) 010-01${60+i}  |  name@example.com`)])];
(async()=>{for(const s of ["Letter","A4"])for(const [n,f] of [["Resume",resume],["Cover-Letter-and-References",pack]])
 fs.writeFileSync(`../customer_files/${n}_${s==="Letter"?"US-Letter":"A4"}.docx`,await Packer.toBuffer(make(s,f)));})();
