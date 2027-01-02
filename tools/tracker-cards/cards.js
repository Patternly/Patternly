// tracker start cards: gaps, overflow, icon colour
const run=require('/home/claude/ed/tx/t1.js');const P=process.env.P||'b';(async()=>{for(const [n,w,h,t,dk,d,l] of JSON.parse(process.env.S)){await run({n,w,h,t,dk,d,l},async p=>{
 await p.evaluate(()=>{openTracker()});await p.waitForTimeout(700);
 for(const st of ['home','choose']){
 if(st=='choose')await p.evaluate(()=>trkNewPatChoices(true));await p.waitForTimeout(500);
 const r=await p.evaluate(()=>{const g=[...document.querySelectorAll('.trk-cards')].filter(e=>e.offsetWidth);return g.map(s=>{const R=s.getBoundingClientRect(),c=[...s.children].filter(e=>e.offsetWidth).map(e=>{const r=e.getBoundingClientRect(),i=e.querySelector('svg');return [r.left,r.top,r.right,r.bottom].map(Math.round).concat(getComputedStyle(e).boxSizing,i?getComputedStyle(i).stroke:'')});let ov=0,mg=999;c.forEach((a,i)=>c.forEach((b,j)=>{if(j>i){const gx=Math.max(a[0],b[0])-Math.min(a[2],b[2]),gy=Math.max(a[1],b[1])-Math.min(a[3],b[3]);if(gx<0&&gy<0)ov++;mg=Math.min(mg,Math.max(gx,gy))}}));return {id:s.id,box:[R.left,R.right].map(Math.round),ov,mg,c,cols:getComputedStyle(s).gridTemplateColumns,page:document.documentElement.scrollWidth-innerWidth}})});
 console.log(n,st,JSON.stringify(r));await p.evaluate(()=>{const e=document.getElementById('trk-source-back');if(e.offsetWidth){e.scrollIntoView();}});await p.waitForTimeout(400);await p.screenshot({path:`/tmp/tc-${P}-${n}-${st}.png`});}
})}})()
