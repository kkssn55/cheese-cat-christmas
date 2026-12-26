const {chromium}=require('playwright');const fs=require('fs');const sharp=require('sharp');
// 쓰는 법: 이 폴더에서 npm i three@0.170 sharp (playwright는 설치돼 있어야 함) → python3 -m http.server 8010 → node build.cjs
const path=require('path');const O=path.resolve(__dirname,'../assets')+'/';fs.mkdirSync(O+'models',{recursive:true});
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage();
 const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));
 await p.goto('http://localhost:8010/build.html');await p.waitForFunction(()=>window.ready);
 const ks=['milk','cheese','berry','honey','apple'];
 for(const k of ks){const r=await p.evaluate(([k])=>make(k,30),[k]);
  fs.writeFileSync(O+'models/bread-'+k+'-lowpoly.glb',Buffer.from(r.glb,'base64'));
  const out=await sharp(Buffer.from(r.png.split(',')[1],'base64')).trim({threshold:1}).resize({width:256}).png({compressionLevel:9}).toBuffer();
  fs.writeFileSync(O+'bread-'+k+'.png',out);const m=await sharp(out).metadata();console.log(k,r.tris+' tris',m.width+'x'+m.height,out.length+'B glb',fs.statSync(O+'models/bread-'+k+'-lowpoly.glb').size+'B');}
 const comp=ks.map((k,i)=>({input:O+'bread-'+k+'.png',left:i*200+4,top:20}));
 await sharp({create:{width:1000,height:220,channels:4,background:'#22306b'}}).composite(comp).png().toFile(path.resolve(__dirname,'sheet.png'));
 console.log('errs',JSON.stringify(errs));await b.close();})();
