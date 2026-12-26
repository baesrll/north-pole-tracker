// node website/tools/render.js  -> scene.jpg and build/icon.png
const {chromium}=require('playwright'),{execFileSync}=require('child_process'),path=require('path'),fs=require('fs');
(async()=>{const b=await chromium.launch(),w=path.join(__dirname,'..');
const shot=async(svg,W,H,o)=>{const p=await b.newPage({viewport:{width:W,height:H}});await p.setContent('<style>body{margin:0}svg{display:block;width:100%;height:auto}</style>'+svg);await p.screenshot(o)};
await shot(execFileSync('python3',[path.join(__dirname,'scene.py')],{maxBuffer:5e7}).toString(),2400,1500,{path:path.join(w,'scene.jpg'),type:'jpeg',quality:84});
await shot(fs.readFileSync(path.join(w,'logo.svg'),'utf8'),1024,1024,{path:path.join(w,'../build/icon.png'),omitBackground:true});await b.close()})();
