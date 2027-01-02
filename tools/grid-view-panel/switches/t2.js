const run=require('/home/claude/ed/tx/t1.js');const n=process.env.N,ph=n==='phone';(async()=>{await run({n,w:ph?390:1400,h:ph?844:900,t:ph,dk:n!=='light'},async p=>{
 await p.evaluate(()=>{initGrid(40,30);for(let r=10;r<20;r++)for(let c=10;c<25;c++)grid[r][c]=[3,8,20][(r>>2)%3];lines.push({x1:3,y1:3,x2:30,y2:5,ci:20});setActiveTool('pan',{noDrawer:true});setExtViewMode('realistic');if(window.pdrOpen&&innerWidth>820)pdrOpen('pattern')});
 await p.waitForTimeout(900);
 const sig=()=>p.evaluate(()=>{const h=c=>{if(!c||!c.width)return 0;const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let x=0;for(let i=0;i<d.length;i+=4)x=(x*31+d[i]*3+d[i+1]*5+d[i+2]*7)|0;return x};return [h(canvas),getComputedStyle(document.getElementById('canvas-area')).overflow,[...document.querySelectorAll('canvas[id*=ruler]')].map(c=>c.style.display+h(c)).join()].join('|')});
 const set=(id,v)=>p.evaluate(([id,v])=>{const e=document.getElementById(id);if(e.type==='checkbox')e.checked=v;else e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))},[id,v]);
 console.log(n,'picker',await p.evaluate(()=>document.getElementById('vd-fabric-color').value+' fabric '+fabricColorHex));
 const C=await p.evaluate(()=>[...document.querySelectorAll('input[id^=vd-],input[id^=gc-]')].map(e=>({id:e.id,t:e.type,v:e.type==='checkbox'?e.checked:e.value,mx:e.max,mn:e.min})));
 await p.screenshot({path:`fab/${n}-on.png`});
 for(const m of ['realistic','bw']){await p.evaluate(m=>setExtViewMode(m),m);await p.waitForTimeout(400);await set('gc-center',true);await p.waitForTimeout(150);
 const o=[];for(const c of C){const cur=c.id==='gc-center'?true:c.v,a=await sig();await set(c.id,c.t==='checkbox'?!cur:c.t==='color'?'#3366cc':(cur==c.mx?c.mn:c.mx));await p.waitForTimeout(200);const b=await sig();if(c.id==='vd-fab'&&m==='realistic')await p.screenshot({path:`fab/${n}-off.png`});await set(c.id,cur);await p.waitForTimeout(200);const z=await sig();o.push(c.id+(a===b?' NOTHING':' ok')+(a===z?'':' (not back)'))}
 console.log(n,m,o.join(', '));}
 console.log(n,'symbol row',await p.evaluate(()=>['realistic','symbols','bw','pattern'].map(m=>{setExtViewMode(m);return m+':'+document.querySelector('#vd-sym-seg .active').textContent}).join()+' | '+(setExtViewMode('bw'),'')));
 for(let i=0;i<4;i++)await p.evaluate(()=>zoomIn());await p.waitForTimeout(500);
 console.log(n,'zoomed in: red line left',await p.evaluate(async()=>{const q=async()=>{await new Promise(r=>setTimeout(r,700));let n=0;for(const c of [canvas,document.getElementById('ed-hi')]){if(!c||!c.width)continue;const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;for(let i=0;i<d.length;i+=4)if(d[i]>90&&d[i+1]<40&&d[i+2]<70&&d[i+3]>200)n++}return n};const e=document.getElementById('vd-bs'),f=v=>{e.checked=v;e.dispatchEvent(new Event('change'))};for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++)grid[r][c]=null;f(true);const a=await q();f(false);const b=await q();f(true);return a+' -> '+b}));
 if(!ph)await p.evaluate(()=>document.getElementById('vd-fab').scrollIntoView({block:'center'}));await p.screenshot({path:`fab/${n}-bw.png`});
 console.log(n,await p.evaluate(()=>{const o=[document.getElementById('vd-fab').disabled];setExtViewMode('realistic');o.push(document.getElementById('vd-fab').disabled);return o.join()}));
})})()
