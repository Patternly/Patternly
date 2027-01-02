const run=require('/home/claude/ed/tx/t1.js');(async()=>{
const L=(process.argv[2]||'en,de').split(',');
for(const [n,dk,l] of L.map((l,i)=>[l,i%2==0,l])) await run({n,w:1500,h:1100,dk,l:l==='en'?'':l},async p=>{
 await p.evaluate(()=>setActiveTool('pan',{noDrawer:true})); await p.click('#pdr-rail [data-g=pattern]'); await p.waitForTimeout(300);
 await p.screenshot({path:'/home/claude/ed/gv/'+n+'.png',clip:{x:0,y:50,width:600,height:1050}});
 const o=await p.evaluate(()=>[...document.querySelectorAll('#pgv *')].filter(e=>e.offsetWidth&&e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).overflow!=='visible').map(e=>e.id||e.className+':'+e.textContent.trim().slice(0,20)));
 console.log(n,'cut',JSON.stringify(o),'sb overflow x',await p.evaluate(()=>{const s=document.querySelector('#sidebar');return s.scrollWidth-s.clientWidth}));
 if(n!=='en') return;
 for(const m of ['pattern','symbols','bw','realistic']){ await p.click('#view-option-'+m); console.log(m,await p.evaluate(()=>extViewMode+' '+document.querySelector('.view-option.active').dataset.viewmode)); }
 for(const id of ['vd-bs','vd-grid','vd-fab','vd-rulers','vd-scrollbars']){ const a=await p.evaluate(i=>document.getElementById(i).checked,id); await p.click('#'+id+'+.vd-slider'); const b=await p.evaluate(i=>document.getElementById(i).checked,id); await p.click('#'+id+'+.vd-slider'); console.log(id,a!==b); }
 await p.click('#vd-grid-customise-row'); await p.click('[data-block="20"]'); console.log('block',await p.evaluate(()=>[...document.querySelectorAll('.gc-block-btn')].map(b=>b.dataset.block+(b.classList.contains('active')?'*':'')).join(' '))); await p.screenshot({path:'/home/claude/ed/gv/open.png',clip:{x:0,y:50,width:600,height:1050}});
 await p.click('#pdr-head button'); await p.evaluate(()=>document.querySelector('#view-btn').click()); console.log('old button opens panel',await p.evaluate(()=>document.body.classList.contains('pdr-open')+' drawer '+document.querySelector('#view-drawer').classList.contains('open')));
 await p.setViewportSize({width:390,height:844}); await p.waitForTimeout(500); console.log('narrow: back in sheet',await p.evaluate(()=>!!document.querySelector('#view-drawer #view-drawer-scroll')&&[...document.querySelector('#view-drawer').children].map(e=>e.id||e.className).join(' ')));
 await p.evaluate(()=>document.querySelector('#view-btn').click()); await p.waitForTimeout(500); console.log('sheet opens',await p.evaluate(()=>document.querySelector('#view-drawer').classList.contains('open')&&document.querySelector('#vd-grid').closest('.vd-toggle').offsetWidth));
 await p.setViewportSize({width:1500,height:1100}); await p.waitForTimeout(500); console.log('wide again',await p.evaluate(()=>!!document.querySelector('#pgv #view-drawer-scroll')));
});
})()
