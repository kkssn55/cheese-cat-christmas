const {chromium}=require('playwright');const fs=require('fs');const sharp=require('sharp');
// 소품(쟁반·화살표·발·물방울·눈·얼음·전나무·눈금판·바늘·고리) 그림을 만든다. 빵은 build.cjs가 만든다.
// 쓰는 법: 이 폴더에서 npm i three@0.170 sharp (playwright는 설치돼 있어야 함) → python3 -m http.server 8010 → node props.cjs
// [이름, 올려다보는 각도, 도는 각도, 그림 폭(px)] · 눈금판과 바늘은 정면(0°, 0)이라 회전축 자리를 계산해 알려 준다.
const LIST=[['tray',24,0,256],['arrow',12,-.3,192],['paw',8,0,160],['drop',6,0,72],['snow',20,0,72],['mound',18,0,256],
  ['ice',30,0,320],['pine',10,.3,192],['dial',0,0,320],['needle',0,0,64],['ring',0,0,256]];
const path=require('path');const O=path.resolve(__dirname,'../assets/props')+'/';fs.mkdirSync(O,{recursive:true});
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage();
 const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));
 await p.goto('http://localhost:8010/build.html');await p.waitForFunction(()=>window.ready,null,{timeout:60000});
 const only=process.argv.slice(2),pivots={};
 for(const [k,elev,yaw,width] of LIST){if(only.length&&!only.includes(k))continue;
  const r=await p.evaluate(([k,e,y])=>make(k,e,y),[k,elev,yaw]);
  const t=await sharp(Buffer.from(r.png.split(',')[1],'base64')).trim({threshold:1}).toBuffer({resolveWithObject:true});
  const out=await sharp(t.data).resize({width}).png({compressionLevel:9}).toBuffer();
  fs.writeFileSync(O+k+'.png',out);const m=await sharp(out).metadata();
  // where the model's origin lands in the trimmed picture, as fractions of its width and height (front views only)
  const f=r.frame,h=f.size/2,px=h+(0-f.cx)/f.r*h,py=h-(0-f.cy)/f.r*h;
  pivots[k]=[+((px+t.info.trimOffsetLeft)/t.info.width).toFixed(4),+((py+t.info.trimOffsetTop)/t.info.height).toFixed(4)];
  console.log(k,r.tris+' tris',m.width+'x'+m.height,out.length+'B',elev===0&&yaw===0?'origin at '+pivots[k].join(', '):'');}
 const metas=[],files=fs.readdirSync(O).filter(f=>f.endsWith('.png')).sort();
 for(const f of files)metas.push(await sharp(O+f).metadata());
 let x=10;const comp=files.map((f,i)=>{const c={input:O+f,left:x,top:20};x+=metas[i].width+16;return c;});
 await sharp({create:{width:x+10,height:Math.max(...metas.map(m=>m.height))+40,channels:4,background:'#3c5596'}}).composite(comp).png().toFile(path.resolve(__dirname,'props-sheet.png'));
 console.log('errs',JSON.stringify(errs));await b.close();})();
