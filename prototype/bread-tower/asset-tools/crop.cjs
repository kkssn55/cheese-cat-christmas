const fs=require('fs');const path=require('path');const sharp=require('sharp');
// 본편(저장소 맨 위 index.html)에 들어 있는 그림에서 빵 탑이 쓰는 조각만 잘라 낸다.
//   sketch(크레용 UI 시트)의 말풍선 → assets/ui/bubble.webp · star(금빛 별) → assets/props/star.webp
// 이미 있는 그림에서 만드는 두 장도 여기서 만든다(새로 그리지 않고 원본을 가공).
//   금빛 별을 흐리게 번지게 한 빛 → assets/props/glow.webp (전구·꼭대기 별의 빛)
//   트리 집 그림의 꼭대기 별만 잿빛으로 바꾼 것 → assets/scene/tree-star-off.webp (전구가 다 켜지기 전)
// 쓰는 법: 이 폴더에서 npm i sharp → node crop.cjs   (main 가지에서만: gh-pages의 맨 위 index.html은 빵 탑이다)
const root=fs.readFileSync(path.resolve(__dirname,'../../../index.html'),'utf8');
const art=name=>{const m=root.match(new RegExp('data-name="'+name+'" src="data:image/webp;base64,([^"]+)"'));
  if(!m)throw new Error('본편 index.html에 '+name+' 그림이 없어요');return Buffer.from(m[1],'base64');};
const O=path.resolve(__dirname,'../assets')+'/';
(async()=>{
  // 말풍선: 시트의 (834,676)–(1283,975). 꼬리와 호랑가시 잎까지 한 장.
  const b=await sharp(art('sketch')).extract({left:834,top:676,width:449,height:299}).webp({quality:92,alphaQuality:100,effort:6}).toBuffer();
  fs.writeFileSync(O+'ui/bubble.webp',b);
  const s=await sharp(art('star')).trim({threshold:1}).resize({width:128}).webp({quality:92,alphaQuality:100,effort:6}).toBuffer();
  fs.writeFileSync(O+'props/star.webp',s);
  // 빛: 별 그림의 윤곽(알파)을 넓은 판 한가운데 두고 흐리게 번지게 한 뒤 따뜻한 흰색을 입힌다.
  const G=192,sm=await sharp(s).resize({width:96}).ensureAlpha().toBuffer(),sh=(await sharp(sm).metadata()).height;
  const top=Math.floor((G-sh)/2),left=(G-96)/2;
  const halo=await sharp(sm).extend({top,bottom:G-sh-top,left,right:left,background:{r:0,g:0,b:0,alpha:0}}).extractChannel('alpha').blur(15).linear(1.5,0).toColourspace('b-w').raw().toBuffer();
  const glow=await sharp({create:{width:G,height:G,channels:3,background:'#fff1a8'}}).joinChannel(halo,{raw:{width:G,height:G,channels:1}}).webp({quality:90,alphaQuality:100,effort:6}).toBuffer();
  fs.writeFileSync(O+'props/glow.webp',glow);
  // 꺼진 꼭대기 별: 트리 집 그림에서 별 자리(TREE_STAR: 왼쪽 92, 위 0, 폭 74, 높이 52)만 잘라, 별의 노란 픽셀만 남기고
  // 밝기는 그대로 둔 채 잿빛으로 바꾼다. 화면은 이 조각을 트리 집 그림의 같은 자리에 겹쳐 그린다.
  const R={left:92,top:0,width:74,height:52};
  const t=await sharp(O+'scene/tree.webp').extract(R).ensureAlpha().raw().toBuffer();
  for(let i=0;i<t.length;i+=4){const [r,g,b,a]=[t[i],t[i+1],t[i+2],t[i+3]],m=Math.max(0,Math.min(1,(r-g+30)/30)),l=(.3*r+.59*g+.11*b)/170;
    t[i]=Math.min(255,143*l);t[i+1]=Math.min(255,136*l);t[i+2]=Math.min(255,154*l);t[i+3]=Math.round(a*m);}
  fs.writeFileSync(O+'scene/tree-star-off.webp',await sharp(t,{raw:{width:R.width,height:R.height,channels:4}}).webp({quality:92,alphaQuality:100,effort:6}).toBuffer());
  for(const f of ['ui/bubble.webp','props/star.webp','props/glow.webp','scene/tree-star-off.webp']){const m=await sharp(O+f).metadata();console.log(f,m.width+'x'+m.height,fs.statSync(O+f).size+'B');}
})();
