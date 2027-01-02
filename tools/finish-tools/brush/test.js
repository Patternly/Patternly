const run=require('/home/claude/ed/tx/t1.js'),fs=require('fs');const G=JSON.parse(fs.readFileSync('/home/claude/ed/tb/his.json'));
(async()=>{await run({n:process.env.N||'a',w:1400,h:900,dk:1},async p=>{
 await p.evaluate(G=>{window.pjIsTeam=()=>true;initGrid(G[0].length,G.length);const P=activePalette(),m={};G.forEach((r,y)=>r.forEach((c,x)=>{const k=c.join();if(m[k]===undefined){let b=0,s=1e9;P.forEach((q,i)=>{const d=(q.r-c[0])**2+(q.g-c[1])**2+(q.b-c[2])**2;if(d<s){s=d;b=i}});m[k]=b}grid[y][x]=m[k];workingPalette.add(m[k])}));buildWorkingPalette();setActiveTool('pan',{noDrawer:true});render();pdrOpen('finish')},G);
 await p.waitForTimeout(900);
 const snap=()=>p.evaluate(()=>{window._s=grid.map(r=>r.slice());return selCount()});
 const diff=()=>p.evaluate(()=>{let n=0;grid.forEach((r,y)=>r.forEach((v,x)=>{if(v!==_s[y][x])n++}));return n});
 const at=async(r,c)=>p.evaluate(([r,c])=>{const b=canvas.getBoundingClientRect();return [b.left+(c+.5)*b.width/COLS,b.top+(r+.5)*b.height/ROWS]},[r,c]);
 const stroke=async(pts)=>{let q=await at(...pts[0]);await p.mouse.move(...q);await p.mouse.down();for(const t of pts.slice(1)){q=await at(...t);await p.mouse.move(...q,{steps:12})}await p.mouse.up();await p.waitForTimeout(250)};
 const brush=()=>p.click('#pfn [data-m=brush]');
 await p.screenshot({path:'tb/0.png'});
 await p.evaluate(()=>{const e=document.getElementById('pfn-bs');e.value=5;e.oninput()});
 const S={sand:[[115,5],[115,95],[122,95],[122,5]],claw:[[75,90],[100,95]],shell:[[55,45],[80,75]]};
 await brush();
 for(const k in S){await snap();await stroke(S[k]);console.log(process.env.N,'no object',k,await diff(),'undo',await p.evaluate(()=>{doUndo();let n=0;grid.forEach((r,y)=>r.forEach((v,x)=>{if(v!==_s[y][x])n++}));return n}));}
 await p.click('#pfn [data-m=pick]');const q=await at(60,50);await p.mouse.click(...q);await p.waitForTimeout(500);
 await brush();
 for(const k in S){const n=await snap();await stroke(S[k]);console.log(process.env.N,'object of',n,k,await diff(),await p.evaluate(()=>document.querySelector('#toast')?.textContent||''));}
 await p.screenshot({path:`tb/${process.env.N}.png`});
})})()
