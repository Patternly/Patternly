const run=require('/home/claude/ed/tx/t1.js');(async()=>{const fs=require('fs');
const big=process.argv[2]!=='s';
await run({n:big?'big':'small',w:big?1500:1180,h:big?900:700,dk:big,l:big?'':'de'},async p=>{
 const info=()=>p.evaluate(()=>{const q=s=>{const e=document.querySelector(s);if(!e||!e.offsetWidth)return null;const r=e.getBoundingClientRect();return [r.left,r.top,r.right,r.bottom].map(Math.round)};const A=document.querySelector('#canvas-area').getBoundingClientRect();return {area:[A.left,A.top,A.right,A.bottom].map(Math.round),dock:q('#pdd-dock'),cls:document.querySelector('#pdd-dock').className,opts:q('#pdd-opts'),pop:q('#pdb-pop'),pick:q('#pdd-pick'),zoom:q('#pdt-zoom'),cv:q('#grid-canvas')}});
 const hit=(a,b)=>a&&b&&a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3];
 for(const tool of ['pan','draw','brush','select']){
  await p.evaluate(t=>setActiveTool(t,{noDrawer:true}),tool);
  for(const o of ['t','l','r','b']){
   if(!await p.evaluate(()=>document.querySelector('#pdb-pop').classList.contains('open'))) await p.click('#pdd-dock [data-a=look]');
   await p.click('#pdb-pop [data-o='+o+']'); await p.waitForTimeout(350);
   let i=await info(),bad=[];for(const [a,b] of [['dock','opts'],['dock','pop'],['dock','zoom'],['opts','pop'],['opts','zoom'],['dock','cv'],['opts','cv']]) if(hit(i[a],i[b])) bad.push(a+'x'+b);
   for(const k of ['dock','opts']) if(i[k]&&(i[k][0]<i.area[0]||i[k][1]<i.area[1]||i[k][2]>i.area[2]||i[k][3]>i.area[3])) bad.push(k+' out');
   if(!i.pop) bad.push('pop closed');
   console.log(tool,o,bad.join(',')||'ok',i.cls,JSON.stringify(i.dock),JSON.stringify(i.opts));
   if(tool==='pan'||tool==='draw') await p.screenshot({path:`/home/claude/ed/pos/${big?'b':'s'}-${tool}-${o}.png`});
   if(tool==='draw'){ await p.keyboard.press('Escape'); await p.click('#pdd-dock [data-a=add]'); await p.waitForTimeout(150); i=await info(); console.log('  pick',JSON.stringify(i.pick),hit(i.pick,i.dock)?'OVER DOCK':'ok',i.pick&&i.pick[1]>=0&&i.pick[3]<=(big?900:700)?'in':'OUT'); await p.click('#pdd-dock [data-a=add]'); }
  }}
 // styles
 await p.evaluate(()=>setActiveTool('pan',{noDrawer:true})); if(!await p.evaluate(()=>document.querySelector('#pdb-pop').classList.contains('open'))) await p.click('#pdd-dock [data-a=look]');
 const seen=new Set();for(let z=0;z<=10;z++){await p.click('#pdb-pop [data-z="'+z+'"]');await p.waitForTimeout(120);seen.add(await p.evaluate(()=>document.querySelector('#pdd-dock').innerHTML.replace(/class="[^"]*"/g,'')))}
 console.log('different looks',seen.size);
 await p.click('#pdb-pop [data-o=r]');await p.click('#pdb-pop [data-z="4"]');await p.click('#pdd-dock [data-a=look]');console.log('toggle closes',!(await info()).pop, await p.evaluate(()=>localStorage.ptly_bar_pos));
 await p.screenshot({path:`/home/claude/ed/pos/${big?'b':'s'}-end.png`});
})})()
