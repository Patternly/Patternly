const run=require('/home/claude/ed/tx/t1.js');(async()=>{await run({n:process.env.N,w:1200,h:900,dk:1},async p=>{
 await p.evaluate(()=>{setActiveTool('pan',{noDrawer:true});for(let r=0;r<90;r++)for(let c=0;c<110;c++)grid[r][c]=[3,8,20,33,60][(r>>2)+(c>>3)*3&3];lines.push({x1:5,y1:5,x2:30,y2:20,ci:3});setExtViewMode('bw')});
 const g=()=>p.evaluate(()=>{const x=canvas.getContext('2d');const y=Math.round(CELL*40.5-CELL*.42);let d=0;for(let c=1;c<100;c++){const q=x.getImageData(Math.round(c*CELL)-1,y,3,1).data;if(Math.min(q[0],q[4],q[8])<235)d++}return d+' of 99 lines'});
 await p.waitForTimeout(300);console.log('fit',await g());await p.screenshot({path:`bw/${process.env.N}1.png`});
 for(let i=0;i<4;i++){await p.evaluate(()=>zoomIn())}await p.waitForTimeout(400);console.log('zoomed',await g());await p.screenshot({path:`bw/${process.env.N}2.png`});
 await p.evaluate(()=>{window._vdHideGrid=true;render()});console.log('grid off',await g());await p.evaluate(()=>{window._vdHideGrid=false;});
 for(const m of ['pattern','symbols','realistic']){await p.evaluate(m=>setExtViewMode(m),m);console.log(m,await p.evaluate(()=>{const q=document.createElement('canvas');const d=canvas.toDataURL();let h=0;for(let i=0;i<d.length;i+=7)h=(h*31+d.charCodeAt(i))|0;return h}))}
})})()
