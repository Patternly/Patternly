// evenweave variants: 18, 40, 64 px per stitch
const {chromium}=require('playwright'),fs=require('fs');const V=[
{},
{soft:0,fib:.10},
{soft:0,fib:.14,gain:1.10,wh:.28,ly:.42,ao:.12,cast:.35},
{soft:0,fib:.16,gain:1.06,wh:.29,wv:.35,ly:.5,lx:.2,ao:.2,cast:.5,tv:.86,slub:.11}];
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1330,height:V.length*330}});
await p.setContent('<body style="margin:0"><canvas id=c></canvas>');
await p.addScriptTag({content:'var _fabTiles=new Map(),_FAB_MACRO_B64="";var ctx=document.createElement("canvas").getContext("2d");'+fs.readFileSync(__dirname+'/weave.js','utf8')});
console.log(await p.evaluate(V=>{const q=document.getElementById('c');q.width=1330;q.height=V.length*330;const x=q.getContext('2d'),b={..._FAB_SPEC.e},o=[];V.forEach((v,i)=>{_FAB_SPEC.e={...b,...v};delete _fabGrains.e;[18,40,64].forEach((c,j)=>{x.save();x.translate(j*445,i*330);x.fillStyle=x.createPattern(_fabTileFor('e',255,255,255,c),'repeat');x.fillRect(0,0,435,320);x.restore();if(!j){const d=x.getImageData(0,i*330,432,320).data;let s=0,t=0,n=0;for(let k=0;k<d.length;k+=4){s+=d[k];t+=d[k]**2;n++}o.push([s/n|0,Math.sqrt(t/n-(s/n)**2)|0])}})});return o},V));
await p.screenshot({path:'/tmp/try.png'});await b.close()})()
