const run=require('/home/claude/ed/tx/t1.js');const n=process.env.N,ph=n==='phone';(async()=>{await run({n,w:ph?390:1400,h:ph?844:900,t:ph,dk:n!=='light',d:1},async p=>{
 const E=(f,a)=>p.evaluate(f,a);
 await E(()=>{initGrid(60,50);for(let r=12;r<24;r++)for(let c=14;c<30;c++)grid[r][c]=[3,8,20][(r>>2)%3];setActiveTool('pan',{noDrawer:true});setExtViewMode('realistic');if(innerWidth>820)pdrOpen('fabric')});await p.waitForTimeout(700);
 const hash=()=>E(()=>{const d=canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data;let h=0;for(let i=0;i<d.length;i+=4)h=(h*31+d[i])|0;return h});
 if(!ph){await p.click('#fabric-trigger');await p.waitForTimeout(500);await p.screenshot({path:`wv/${n}-list.png`});
  await E(()=>document.querySelector('.fabric-item[data-v=m14]').scrollIntoView({block:'end'}));await p.waitForTimeout(200);await p.screenshot({path:`wv/${n}-list2.png`});
  const h=[await hash()];for(const k of ['e28','l36','m14']){if(!await p.isVisible('#fabric-pop'))await p.click('#fabric-trigger');await p.click(`.fabric-item[data-v=${k}]`);await p.waitForTimeout(400);h.push(await hash())}console.log(n,'4 looks',new Set(h).size,await E(()=>fabricLabel+' / '+fabricCount+' / '+document.getElementById('fabric-trigger-text').textContent));}
 else await E(()=>{const e=document.getElementById('aida-select');e.value='m14';e.dispatchEvent(new Event('change'))});
 await p.waitForTimeout(400);await p.screenshot({path:`wv/${n}-m.png`});
 for(const [k,c] of [['m14','#1f4d3e'],['e28','#1c2a4a'],['l36','#d9c9a8']]){await E(([k,c])=>{fabricColorHex=c;const e=document.getElementById('aida-select');e.value=k;e.dispatchEvent(new Event('change'))},[k,c]);for(let i=0;i<2;i++)await E(()=>zoomIn());await p.waitForTimeout(600);await p.screenshot({path:`wv/${n}-${k}-c.png`});await E(()=>{zoomOut();zoomOut()})}
 // saved with the design and back again
 console.log(n,'saved',await E(()=>{const e=document.getElementById('aida-select');e.value='m13';e.dispatchEvent(new Event('change'));const s=pjCollectSettings();e.value='a14';e.dispatchEvent(new Event('change'));pjApplySettings(s);return [s.fabricKey,e.value,fabricLabel,fabricKind()].join()}).catch(e=>String(e).slice(0,120)));
 // switch off: plain cloth
 console.log(n,'texture off',await E(()=>{const e=document.getElementById('vd-fab');e.checked=false;e.dispatchEvent(new Event('change'));const d=canvas.getContext('2d').getImageData(Math.round(CELL*.3),Math.round(CELL*.3),Math.max(1,CELL*.4|0),Math.max(1,CELL*.4|0)).data,s=new Set();for(let i=0;i<d.length;i+=4)s.add(d[i]+','+d[i+1]);return s.size+' colour'}));
})})()
