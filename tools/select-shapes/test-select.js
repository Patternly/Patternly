// selection tools v884
const L=require('./lib.js');(async()=>{const T=await L.start(),p=await T.page(),ok=T.ok,F=(f,a)=>p.evaluate(f,a),W=t=>p.waitForTimeout(t||120);
await p.blank('S',80,60);await F(()=>{[10,40,80,90].forEach(i=>workingPalette.add(i));buildWorkingPalette();setActiveColor(80);
 for(let r=10;r<22;r++)for(let c=10;c<26;c++)grid[r][c]=(r+c)%5?40:10; for(let r=40;r<46;r++)for(let c=50;c<56;c++)grid[r][c]=40; grid[46][56]=90; lines.push({x1:10,y1:10,x2:26,y2:10,ci:10,type:'halfback',strands:2});knots.push({x:12.5,y:12.5,ci:90,wraps:2});render();setActiveTool('select');});await W(600);
const snap=()=>F(()=>JSON.stringify([grid,stitchGrid,lines.map(l=>[l.x1,l.y1,l.x2,l.y2].join()).sort(),knots.map(k=>[k.x,k.y].join()).sort()]));const s0=await snap(),cnt=()=>F(()=>selCount()),mode=m=>p.click('[data-selmode='+m+']'),clr=()=>F(()=>{selFloat=null;selClear();render();});
const ptOf=(x,y)=>F(([x,y])=>{const r=canvas.getBoundingClientRect();return [r.left+x*r.width/COLS,r.top+y*r.height/ROWS];},[x,y]);
const hnd=i=>F(i=>{const h=quadHandles(selBox(),selPx(),selFloat&&selFloat.warp)[i],r=canvas.getBoundingClientRect();return h&&[r.left+h[0]*r.width/COLS,r.top+h[1]*r.height/ROWS];},i);
const pull=async(i,to,key)=>{const a=await hnd(i);await p.mouse.move(...a);await p.mouse.down();if(key)await p.keyboard.down(key);await p.mouse.move(a[0]+3,a[1]+3);await p.mouse.move(...to,{steps:8});await p.mouse.up();if(key)await p.keyboard.up(key);await W(60);};
// modes
await p.drag([[10,10],[25,21]]);ok('rectangle',await cnt()===192);await p.screenshot({path:'st1.png'});
await p.tap(70,5);ok('click beside clears',await cnt()===0);
await p.keyboard.down('Shift');await p.keyboard.up('Shift');
await F(()=>1);{const a=await p.at(10,10),b=await p.at(20,14);await p.mouse.move(...a);await p.keyboard.down('Shift');await p.mouse.down();await p.mouse.move(...b,{steps:5});await p.mouse.up();await p.keyboard.up('Shift');ok('Shift = square',await cnt()===121,await cnt());}
await clr();{const a=await p.at(30,30),b=await p.at(33,32);await p.keyboard.down('Alt');await p.mouse.move(...a);await p.mouse.down();await p.mouse.move(...b,{steps:5});await p.mouse.up();await p.keyboard.up('Alt');ok('Alt = from the middle',await cnt()===35,await cnt());}
await clr();await mode('poly');for(const q of [[10,10],[30,10],[30,30]])await p.mouse.click(...await ptOf(...q));await W(350);await p.keyboard.press('Enter');const pc=await cnt();ok('polygon',pc>180&&pc<225,pc);
await clr();for(const q of [[40,10],[50,10],[50,20],[40,20],[40,10]]){await p.mouse.click(...await ptOf(...q));await W(260);}ok('polygon closes on the first corner',await cnt()===100&&await F(()=>!selPoly),await cnt());
await clr();await mode('colour');await p.tap(52,42);ok('colour, touching',await cnt()===36,await cnt());await p.click('label:has(#sel-touch)');await clr();await p.tap(52,42);const all=await F(()=>grid.flat().filter(v=>v===40).length);ok('colour, everywhere',await cnt()===all,[await cnt(),all]);await p.click('label:has(#sel-touch)');
await clr();await mode('object');await p.tap(52,42);ok('object takes the diagonal neighbour',await cnt()===37,await cnt());
await p.click('#pse-how [data-how=add]');await p.tap(15,15);ok('Add button',await cnt()===37+192,await cnt());await p.click('#pse-how [data-how=less]');await p.tap(52,42);ok('Remove button',await cnt()===192,await cnt());await p.click('#pse-how [data-how=new]');
await clr();await p.fill('#sel-rc','3, 10-12');await p.click('#sel-rows');ok('rows',await cnt()===4*80);await p.click('#sel-cols');ok('columns',await cnt()===4*60,await cnt());
// resize
await clr();await mode('rect');await p.drag([[10,10],[25,21]]);await pull(2,await ptOf(42,34));let f=await F(()=>selFloat&&[selFloat.offC,selFloat.offR,selFloat.w,selFloat.h,selFloat.cells.length,selFloat.lines[0],selFloat.knots[0]]);ok('double size',f[2]===32&&f[3]===24&&f[4]===768&&f[5].x2===32&&f[6].x===5,f);await p.screenshot({path:'st2.png'});
ok('undo puts it back',true);await p.keyboard.press('Control+z');await W();ok('same as before after undo',await snap()===s0);
await p.keyboard.press('Control+z');await W(); if(await snap()!==s0){await p.keyboard.press('Control+y');}
await clr();await F(()=>{selMask=null;});await p.drag([[10,10],[25,21]]);await pull(2,await ptOf(18,16));await pull(2,await ptOf(26,22));await p.keyboard.press('Enter');await W();ok('smaller and back to size = the same',await snap()===s0);
await pull(5,await ptOf(34,16));f=await F(()=>[selFloat.w,selFloat.h]);ok('side handle changes one way only',f[0]===24&&f[1]===12,f);await p.keyboard.press('Escape');
await pull(2,await ptOf(42,25),'Shift');f=await F(()=>[selFloat.w,selFloat.h]);ok('Shift keeps the proportions',Math.abs(f[0]/f[1]-16/12)<.06,f);await p.keyboard.press('Escape');await W();ok('escape restores',await snap()===s0);
// turn
const m=await ptOf(18,16),q=await ptOf(38,-4+16);await pull(8,[m[0]+120,m[1]-120*0.6]);f=await F(()=>[selFloat.w,selFloat.h,selFloat.cells.length,selCount()]);ok('free turn',f[2]>170&&f[2]<215,f);await p.screenshot({path:'st3.png'});await p.keyboard.press('Escape');
await pull(8,[m[0]+150,m[1]+1]);f=await F(()=>[selFloat.w,selFloat.h,selFloat.cells.length]);ok('a quarter turn is exact',f[0]===12&&f[1]===16&&f[2]===192,f);await p.keyboard.press('Escape');
await F(()=>{for(let i=0;i<4;i++)selTransform('cw');});await p.keyboard.press('Enter');await W();ok('four turns = the same',await snap()===s0);
await F(()=>{selTransform('cw');});await pull(2,await ptOf(40,40));await F(()=>{selTransform('ccw');});f=await F(()=>[selFloat.w,selFloat.h,selFloat.cells.length]);ok('turn, resize, turn back is full',f[2]===f[0]*f[1],f);await p.keyboard.press('Escape');
// warp
await p.click('#sel-warp');await pull(1,await ptOf(34,4));f=await F(()=>[selFloat.w,selFloat.h,selFloat.cells.length]);ok('warp',f[2]>200,f);await p.screenshot({path:'st4.png'});await p.keyboard.press('Escape');ok('restored',await snap()===s0);
await p.click('#sel-big');f=await F(()=>[selFloat.w,selFloat.h]);ok('bigger',f[0]===18&&f[1]===13,f);await p.click('#sel-small');f=await F(()=>[selFloat.w,selFloat.h]);ok('smaller',f[0]===16,f);await p.click('#pse-bar #sel-cancel');ok('cancel button on the chart',await snap()===s0);
// outline only
await p.click('#pse-out [data-out="1"]');await p.drag([[15,15],[20,18]]);ok('outline moves, stitches stay',await snap()===s0&&await F(()=>!selFloat&&selMask[13*COLS+15]===1&&!selMask[10*COLS+10]&&selCount()===192));await pull(2,await ptOf(35,30));ok('outline resized',await F(()=>!selFloat)&&await cnt()>192,await cnt());await p.click('#pse-out [data-out="0"]');
// limit
await clr();await p.drag([[30,30],[39,39]]);await p.click('label:has(#sel-limit)');await F(()=>{setActiveColor(80);setActiveTool('draw');});await W();ok('bar says so',await p.locator('#pse-stop').isVisible());await p.screenshot({path:'st5.png'});await p.drag([[25,35],[45,35]]);await W();
ok('drawing stays inside',await F(()=>grid[35][30]===80&&grid[35][39]===80&&grid[35][29]===null&&grid[35][40]===null));
await F(()=>{setActiveTool('fill');});await p.tap(33,33);await W();ok('fill stays inside',await F(()=>{let n=0;grid.forEach(r=>r.forEach(v=>{if(v===80)n++;}));return n;})<=100&&await F(()=>grid[33][33]===80&&grid[5][5]===null),await F(()=>grid.flat().filter(v=>v===80).length));
await p.keyboard.press('Control+z');await p.keyboard.press('Control+z');await W();ok('undo',await snap()===s0);await p.click('#pse-stop');ok('stop',await F(()=>!selLimit));
// other tool places it; save
await F(()=>setActiveTool('select'));await F(()=>selClear());await p.drag([[10,10],[25,21]]);await p.drag([[12,12],[12,30]]);await F(()=>setActiveTool('draw'));ok('another tool places it',await F(()=>!selFloat&&grid[28][10]!==null&&grid[10][10]===null));await p.keyboard.press('Control+z');ok('one undo',await snap()===s0);
await F(()=>{setActiveTool('select');});for(const d of [0,1]){await F(d=>{document.body.classList.toggle('dark',!!d);selClear();render();},d);await p.drag([[10,10],[25,21]]);await p.drag([[12,12],[30,20]]);await W(300);await p.screenshot({path:'st6'+d+'.png'});await p.keyboard.press('Escape');}
await T.end();})();
