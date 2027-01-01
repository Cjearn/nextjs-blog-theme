const fs=require('fs'),p=require('path');const src=fs.readFileSync(p.join(__dirname,'../build.js'),'utf8');
let D=src.match(/const D=(\[[\s\S]*?\}\]);/)[1].slice(0,-1)+`,
{f:C,hf:C,a:"24505A",al:"l",ns:60,h:"line",m:560,bs:21,side:"24505A"},
{f:C,hf:M,a:"7A4A1E",al:"c",ns:56,h:"line",m:1080,photo:1}]`;
const dist=p.dirname(require.resolve('docx')),lib=fs.readFileSync(p.join(dist,'index.iife.js'),'utf8').replace(/<\/script/gi,'<\\/script').replace(/\/\/# sourceMappingURL.*/g,'');
const lic=fs.readFileSync(p.join(dist,'../LICENSE'),'utf8').replace(/--/g,'- -');
fs.writeFileSync(process.argv[2],fs.readFileSync(p.join(__dirname,'app.html'),'utf8').replace('/*STYLES*/',()=>D).replace('<!--LIB-->',()=>`<!-- docx library, MIT License\n${lic}\n-->\n<script>${lib}</script>`));
