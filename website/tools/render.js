// node tools/render.js  -> scene.jpg
const {chromium}=require('playwright'),{execFileSync}=require('child_process'),path=require('path');
(async()=>{const svg=execFileSync('python3',[path.join(__dirname,'scene.py')],{maxBuffer:5e7}).toString();
const b=await chromium.launch(),p=await b.newPage({viewport:{width:2400,height:1500}});
await p.setContent('<body style="margin:0">'+svg);await p.screenshot({path:path.join(__dirname,'../scene.jpg'),type:'jpeg',quality:84});await b.close()})();
