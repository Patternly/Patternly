const run=require('/home/claude/ed/tx/t1.js');const n=process.env.N;(async()=>{await run({n,w:1000,h:760,dk:1,d:+process.env.D||1},async p=>{
 await p.evaluate(()=>{initGrid(60,50);for(let r=12;r<24;r++)for(let c=14;c<30;c++)grid[r][c]=[3,8,20][(r>>2)%3];setActiveTool('pan',{noDrawer:true});setExtViewMode('realistic')});
 for(const k of process.env.K.split(',')){console.log(k,'ms',await p.evaluate(k=>{const e=document.getElementById('aida-select');e.value=k;const t=performance.now();e.dispatchEvent(new Event('change'));return (performance.now()-t)|0},k));
  for(const z of [0,3]){await p.evaluate(z=>{fitZoomToView&&fitZoomToView();for(let i=0;i<z;i++)zoomIn()},z);await p.waitForTimeout(700);await p.screenshot({path:`wv/${k}-${z}.png`,clip:{x:400,y:110,width:380,height:500}})}}
})})()
