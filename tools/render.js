// node tools/render.js  -> scene.jpg, cam-village.png, cam-runway.png (the cam ones are then saved as .webp)
const {chromium}=require('playwright'),{execFileSync}=require('child_process'),path=require('path');
(async()=>{const b=await chromium.launch();
await Promise.all([['full','scene.jpg',2400],['village','cam-village.png',1440],['runway','cam-runway.png',1440]].map(async([mode,file,w])=>{
const svg=execFileSync('python3',[path.join(__dirname,'scene.py'),mode],{maxBuffer:5e7}).toString();
const p=await b.newPage({viewport:{width:w,height:w*.625}});
await p.setContent('<style>body{margin:0}svg{display:block;width:100%;height:auto}</style>'+svg);
await p.screenshot({path:path.join(__dirname,'..',file),...(file.endsWith('jpg')?{type:'jpeg',quality:84}:{omitBackground:true})})}));await b.close()})();
