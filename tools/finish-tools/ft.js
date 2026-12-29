const {chromium}=require('playwright'),fs=require('fs'); const R='/home/user/patternly',{kits}=require('./view.js');
(async()=>{ const b=await chromium.launch(); const ctx=await b.newContext({viewport:{width:1440,height:900}});
 await ctx.route('**/*',r=>{ const u=new URL(r.request().url()); if(/^(blob|data):/.test(u.protocol)) return r.continue(); if(u.host!=='pa.test') return r.abort(); if(u.pathname==='/') return r.fulfill({status:200,contentType:'text/html',body:fs.readFileSync(R+'/index.html')}); return r.fulfill({status:404,body:''}); });
 const p=await ctx.newPage(); p.setDefaultTimeout(6000); p.on('pageerror',e=>console.log('ERR',e.message)); let bad=0; const ok=(n,c,x)=>{ if(!c) bad++; console.log(c?'ok  ':'FAIL',n,x===undefined?'':JSON.stringify(x)); };
 const k='BU5113',[W,H]=kits[k],raw=fs.readFileSync(__dirname+'/../xsp/'+k+'_new.rgb'); const M=new Map(),pal=[],idx=Buffer.alloc(W*H);
 for(let i=0;i<W*H;i++){ const key=raw.readUIntBE(i*3,3); if(!M.has(key)){ M.set(key,pal.length); pal.push([key>>16,key>>8&255,key&255]); } idx[i]=M.get(key); }
 await p.goto('http://pa.test/'); await p.waitForTimeout(800); await p.evaluate(d=>localStorage.setItem('pa_draft',d),JSON.stringify({v:1,name:'Cat',brand:'lucas',W,H,pal,idx:idx.toString('base64')}));
 await p.goto('http://pa.test/?padraft=1'); await p.waitForTimeout(2500);
 const st=()=>p.evaluate(()=>({tool:activeTool,sel:selCount(),pal:workingPalette.size,used:new Set(grid.flat().filter(v=>v!==null)).size,undo:undoStack.length,open:document.body.classList.contains('pdr-open'),info:document.getElementById('pfn-info').textContent,sh:document.getElementById('pfn-shades').textContent,sum:grid.flat().reduce((a,v,i)=>(a*31+(v||0))%1000003,7)}));
 const at=(x,y)=>p.evaluate(([x,y])=>{ const r=canvas.getBoundingClientRect(); return [r.left+(x+.5)*r.width/COLS,r.top+(y+.5)*r.height/ROWS]; },[x,y]);
 const box=async(a,b,c,d)=>{ const s=await at(a,b),e=await at(c,d); await p.mouse.move(...s); await p.mouse.down(); await p.mouse.move((s[0]+e[0])/2,(s[1]+e[1])/2); await p.mouse.move(...e); await p.mouse.up(); await p.waitForTimeout(250); };
 const s0=await st(); await p.click('#pdr-rail [data-g=finish]'); await p.waitForTimeout(300); let s=await st(); ok('panel opens, nothing changed',s.open&&s.tool==='select'&&s.sum===s0.sum&&s.undo===s0.undo,s);
 await p.screenshot({path:'f0.png'});
 await box(108,128,146,172); s=await st(); ok('pear selected',s.sel>600&&s.sel<1100&&s.sum===s0.sum,s.info);
 await p.locator('#pfn-size').fill('3'); s=await st(); const big=s.sel; await p.locator('#pfn-size').fill('-3'); s=await st(); ok('size slider',big>s.sel,[big,s.sel]); await p.locator('#pfn-size').fill('0');
 const n0=(await st()).sel; await p.click('#pfn [data-m=add]'); await box(138,128,178,170); s=await st(); ok('add white pumpkin',s.sel>n0+400,[n0,s.sel]); await p.click('#pfn [data-m=less]'); await box(138,128,178,170); s=await st(); ok('take it away again',s.sel<=n0,[s.sel]);
 await p.click('#pfn [data-m=pick]'); await box(108,128,146,172);
 // recolour to green picked in the colours panel
 const g=await p.evaluate(()=>{ let b=0,bs=1e9; activePalette().forEach((c,i)=>{ const d=(c.r-120)**2+(c.g-150)**2+(c.b-40)**2; if(d<bs){bs=d;b=i;} }); setActiveColor(b); return b; });
 const out=()=>p.evaluate(()=>{ let h=7; for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++) if(!selMask[r*COLS+c]) h=(h*31+(grid[r][c]||0))%1000003; return h; }); const o1=await out();
 const u1=(await st()).undo; await p.click('#pfn-to'); await p.waitForTimeout(200); s=await st(); ok('recoloured, one undo, outside untouched',s.undo===u1+1&&s.sum!==s0.sum&&await out()===o1,s); await p.screenshot({path:'f1.png'}); await p.evaluate(()=>{ window._zz=zoomIdx; });
 await p.keyboard.press('Control+z'); await p.waitForTimeout(150); s=await st(); ok('undo gives chart and palette back',s.sum===s0.sum&&s.pal<=s0.pal+1,[s.used,s.pal]);
 await p.click('#pfn-more'); const m1=await st(); ok('contrast changes object',m1.sum!==s0.sum); await p.keyboard.press('Control+z');
 const k0=(await st()).sh; await p.click('#pfn-merge'); await p.waitForTimeout(100); ok('merge closest',(await st()).sh!==k0,[k0,(await st()).sh]); await p.keyboard.press('Control+z');
 // dark while selected
 await p.evaluate(()=>toggleTheme()); await p.waitForTimeout(500); await p.screenshot({path:'f2.png'}); await p.evaluate(()=>toggleTheme());
 await p.click('#pfn-clear'); const singles=()=>p.evaluate(()=>{ let n=0; for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){ const v=grid[r][c]; if([grid[r-1]?.[c],grid[r+1]?.[c],grid[r][c-1],grid[r][c+1]].every(x=>x!==v)) n++; } return n; });
 const z0=await singles(); const t=Date.now(); await p.click('#pfn-tidyb'); await p.waitForTimeout(100); ok('tidy whole',await singles()<z0,[z0,await singles(),Date.now()-t+'ms']); await p.keyboard.press('Control+z'); await p.waitForTimeout(100); ok('undo tidy',(await st()).sum===s0.sum);
 await p.click('#pfn [data-m=brush]'); const u2=(await st()).undo; for(const y of [20,24,28,32]){ const a=await at(20,y),e=await at(240,y); await p.mouse.move(...a); await p.mouse.down(); await p.mouse.move(...e,{steps:40}); await p.mouse.up(); } s=await st(); ok('brush cleans, one undo a stroke at most',await singles()<z0&&s.undo<=u2+4&&s.undo>u2,[await singles(),s.undo-u2]);
 // pan keeps the panel; draw closes it; phone hides it
 await p.evaluate(()=>setActiveTool('pan')); s=await st(); ok('pan keeps the panel',s.open); await p.click('#pfn [data-m=pick]'); ok('back to selecting',(await st()).tool==='select');
 await p.evaluate(()=>setActiveTool('draw')); await p.waitForTimeout(150); s=await st(); ok('draw closes the panel',!s.open&&s.tool==='draw',s.tool); const bf=(await st()).sum; const c=await at(100,60); await p.mouse.click(...c); ok('drawing works after',(await st()).undo>s.undo);
 await p.click('#pdr-rail [data-g=finish]'); await p.waitForTimeout(150); await box(108,128,146,172); await p.click('#pfn-move'); await p.waitForTimeout(200); s=await st(); ok('move: selection kept in the Select tool',s.sel>500&&s.tool==='select'&&!s.open); await box(125,150,135,150); ok('drag moves it',await p.evaluate(()=>!!selFloat)); await p.evaluate(()=>selFloatCancel());
 await p.click('#pdr-rail [data-g=finish]'); await p.waitForTimeout(150); await p.click('#pdr-rail [data-g=finish]'); await p.waitForTimeout(150); s=await st(); ok('closing goes back to Draw',!s.open&&s.tool==='draw'&&s.sel===0);
 await p.setViewportSize({width:390,height:800}); await p.waitForTimeout(300); ok('not on phones',await p.evaluate(()=>getComputedStyle(document.getElementById('pfn')).display==='none'));
 await p.setViewportSize({width:1440,height:900}); await p.evaluate(()=>{ localStorage.setItem('pl_lang','de'); plApplyLang('de'); }); await p.click('#pdr-rail [data-g=finish]'); await p.waitForTimeout(300); await box(108,128,146,172); await p.screenshot({path:'f3.png'});
 for(const l of ['ru','fr','es','it','nl','uk']){ await p.evaluate(l=>{ localStorage.setItem('pl_lang',l); plApplyLang(l); },l); await p.waitForTimeout(120); const o=await p.evaluate(()=>[...document.querySelectorAll('#pfn button,#pfn-shades,#pfn-tidyb,#pdr-rail span')].filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>e.textContent)); if(o.length) console.log('cut off',l,o); }
 console.log(bad?bad+' FAILED':'all passed'); await b.close(); })();
