// our weave alone at N px per stitch, fabric colour C
const {chromium}=require('playwright'),fs=require('fs');(async()=>{const b=await chromium.launch(),p=await b.newPage();
await p.setContent('<canvas id=c></canvas>');const js=fs.readFileSync('/home/claude/ed/wv/weave.js','utf8');
await p.addScriptTag({content:'var _fabTiles=new Map(),_FAB_MACRO_B64="";var ctx=document.getElementById("c").getContext("2d");'+js});
for(const [k,cell,c,o] of [['e',18,[255,255,255],'e18'],['m',18,[255,255,255],'m18'],['e',9,[255,255,255],'e9'],['m',9,[255,255,255],'m9'],['l',18,[255,255,255],'l18'],['e',36,[255,255,255],'e36'],['m',36,[255,255,255],'m36']]){
 const d=await p.evaluate(([k,cell,c])=>{const q=document.createElement('canvas');q.width=320;q.height=240;const x=q.getContext('2d'),t=_fabTileFor(k,c[0],c[1],c[2],cell);x.fillStyle=x.createPattern(t,'repeat');x.fillRect(0,0,320,240);return q.toDataURL()},[k,cell,c]);fs.writeFileSync(`/home/claude/ed/wv/c-${o}.png`,Buffer.from(d.split(',')[1],'base64'));}
await b.close()})()
