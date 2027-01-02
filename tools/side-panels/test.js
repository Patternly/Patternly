// every control of the redesigned panels, with a photo loaded; N = dark|light; prints OK / WRONG lines
const run=require('/home/claude/ed/tx/t1.js');const N=process.env.N||'dark',IMG=process.env.IMG;let bad=0;const ok=(n,c,x)=>{if(!c)bad++;console.log(N,c?'ok':'WRONG',n,x===undefined?'':JSON.stringify(x))};
(async()=>{await run({n:N,w:1500,h:1250,dk:N=='dark'?1:0,l:process.env.L},async p=>{
 const E=(f,a)=>p.evaluate(f,a),w=t=>p.waitForTimeout(t||350),open=async g=>{await E(g=>{pdrOpen('');pdrOpen(g)},g);await w(500)};
 const shot=async g=>{const b=await E(()=>{const r=document.getElementById('sidebar').getBoundingClientRect();return [r.left,r.top,r.width,r.height]});await p.screenshot({path:`/tmp/pn-t${process.env.L||''}-${N=='dark'?1:0}-${g}.png`,clip:{x:b[0],y:b[1],width:b[2],height:b[3]}})};
 await open('pattern');
 await p.fill('#pnl-w','90');await p.press('#pnl-w','Enter');await w();ok('type width',await E(()=>COLS)==90,await E(()=>[COLS,ROWS]));
 await p.fill('#pnl-h','70');await p.press('#pnl-h','Enter');await w();ok('type height',await E(()=>ROWS)==70&&await E(()=>COLS)==90);
 await p.click('#width-plus');await w();ok('plus',await E(()=>COLS==100&&+document.getElementById('pnl-w').value==100));
 await p.click('#height-minus');await w();ok('minus',await E(()=>ROWS==60&&+document.getElementById('pnl-h').value==60));
 await p.click('#pb-add');await w();ok('border add',await E(()=>COLS==110&&+document.getElementById('pnl-w').value==110),await E(()=>[COLS,pnlw=document.getElementById('pnl-w').value]));
 for(const k of ['pattern','symbols','bw','realistic']){await p.click('#view-option-'+k);await w(200);ok('view '+k,await E(k=>document.getElementById('view-option-'+k).classList.contains('active'),k),await E(()=>viewMode))}
 const tog=await E(()=>[...document.querySelectorAll('#pgv .vd-toggle')].map((l,i)=>{const c=l.querySelector('input'),a=c.checked;l.click();const b=c.checked;l.click();return a!==b&&c.checked===a}));ok('switches',tog.every(Boolean),tog.length);
 await p.click('#vd-grid-customise-row');await w();ok('customise opens',await E(()=>document.getElementById('vd-grid-customise').offsetHeight>40));await shot('custom');await p.click('#vd-grid-customise-row');
 await open('photo');await p.setInputFiles('#file-input',IMG);await w(3000);const fin=p.locator('#cv-foot button:visible').last();await fin.click();await w(3000);ok('import closed',await E(()=>!document.getElementById('cv-modal').classList.contains('open')));await open('photo');
 ok('photo shown',await E(()=>document.querySelector('.pnl-ph').offsetHeight>100&&/url/.test(document.querySelector('.pnl-ph').style.backgroundImage)));
 await p.fill('#pnl-k','38');await p.press('#pnl-k','Enter');await w(2500);ok('type colours',await E(()=>document.getElementById('color-limit-val').textContent=='38'&&document.getElementById('color-limit').value=='38'));
 await E(()=>{const r=document.getElementById('color-limit');r.value=30;r.dispatchEvent(new Event('input'))});await w(2000);ok('slider to number',await E(()=>document.getElementById('pnl-k').value=='30'));
 await shot('photo');await p.click('#img-overlay-btn');await w();ok('photo over',await E(()=>document.getElementById('img-overlay-opts').offsetHeight>20));await p.click('#img-overlay-btn');
 const t0=await E(()=>document.getElementById('bg-toggle').checked);await p.click('.toggle-row:has(#bg-toggle) .switch');await w(1500);ok('background',await E(()=>document.getElementById('bg-toggle').checked)!=t0);await p.click('.toggle-row:has(#bg-toggle) .switch');
 await p.click('#adjust-colors-btn');await w();ok('adjust colours',await E(()=>document.getElementById('adjust-drawer').classList.contains('open')));
 await open('pattern');await p.fill('#pnl-h','100');await p.press('#pnl-h','Enter');await w(2500);ok('height follows photo',await E(()=>Math.abs(ROWS-100)<3),await E(()=>[COLS,ROWS]));ok('height buttons rest',await E(()=>document.getElementById('height-plus').classList.contains('pnl-lock')));await shot('pattern');
 await open('fabric');const px=()=>E(()=>{const c=document.querySelector('.pnl-fab canvas'),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let r=0,g=0,b=0;for(let i=0;i<d.length;i+=4){r+=d[i];g+=d[i+1];b+=d[i+2]}return [r,g,b].map(v=>Math.round(v/(d.length/4)))});
 const a=await px();await p.click('#fabric-grid .swatch:nth-child(6)');await w();const b=await px();ok('swatch recolours preview',b[2]-b[0]>a[2]-a[0]+5,[a,b]);
 await p.click('#fabric-trigger');await w();ok('fabric list opens',await E(()=>document.getElementById('fabric-pop').offsetHeight>100));await shot('list');
 await p.click('#fabric-pop .fabric-item[data-v=e28]');await w();ok('evenweave preview',JSON.stringify(await px())!=JSON.stringify(b)&&await E(()=>fabricKind()=='e'));await shot('fabric');
 await open('threads');ok('thread rows',await E(()=>{const r=[...document.querySelectorAll('#thread-list>div')];return r.length>5&&r.every(x=>x.children.length==3&&x.firstChild.style.background!='transparent')}),await E(()=>document.querySelectorAll('#thread-list>div').length));await shot('threads');
 await open('finish');ok('folded until object',await E(()=>document.querySelectorAll('#pfn>.pnl-c').length==2));await shot('finish0');
 const c=await E(()=>{const r=canvas.getBoundingClientRect();return [r.left,r.top,r.width,r.height]});await p.mouse.click(c[0]+c[2]*.5,c[1]+c[3]*.3);await w(1500);
 ok('opens with object',await E(()=>document.querySelectorAll('#pfn>.pnl-c').length==0),await E(()=>document.getElementById('pfn-info').textContent));await shot('finish');
 await p.click('#pfn>.pfn-s:has(#pfn-bri)>h3');await w();ok('folds by hand',await E(()=>document.querySelectorAll('#pfn>.pnl-c').length==1));
 const sig=()=>E(()=>[...document.querySelectorAll('#sidebar>.sidebar-section[data-pdr] *')].filter(e=>e.id&&!e.closest('.pnl-x')).map(e=>e.id).join());
 await p.setViewportSize({width:700,height:900});await w(900);ok('phone: put back',await E(()=>!document.body.classList.contains('pdd-on')&&!document.querySelector('.pnl-g,.pnl-x,.pnl-r,.pnl-hide')));
 ok('phone: old order',(await sig()).includes('upload-label,file-input,img-overlay-section')&&(await sig()).includes('clear-image-btn,adjust-colors-btn,outline-btn,color-limit-val,color-limit,color-limit-custom,apply-color-limit,bg-toggle,img-brand-select')&&(await sig()).includes('cols-custom,rows-custom,apply-custom,pb-n'),await sig());
 await p.setViewportSize({width:1500,height:1250});await w(900);ok('computer again',await E(()=>document.querySelectorAll('.pnl-g').length==4&&!!document.getElementById('pnl-w')),await E(()=>document.querySelectorAll('.pnl-g').length));
});console.log(N,'WRONG:',bad)})()
