const {chromium}=require('playwright'),fs=require('fs');const V=process.env.V;
(async()=>{const b=await chromium.launch();
const img=f=>'data:image/png;base64,'+fs.readFileSync('/home/claude/ed/mp/'+f).toString('base64');const im={c:img('c.png'),h:img('h.png'),p:img('p.png')};
for(const [n,w,h,dk,l,k] of [['dark',1440,900,1,'en',5],['light',1440,900,0,'de',3],['two',1280,800,1,'ru',2],['one',1440,900,0,'en',1],['none',1440,900,1,'en',0],['phone',390,844,0,'en',3],['phone0',390,844,1,'uk',0],['tab',820,1100,0,'fr',3]]){ if(process.argv[2]&&!process.argv[2].split(',').includes(n)) continue;
 const c=await b.newContext({viewport:{width:w,height:h},locale:'en-GB'});const p=await c.newPage();p.setDefaultTimeout(6000);let er=0;p.on('pageerror',e=>{er++;console.log(n,'ERR',e.message)});
 await p.route('**/*',r=>{const u=r.request().url();if(/127.0.0.1:8797\/index.html/.test(u))return r.fulfill({contentType:'text/html; charset=utf-8',body:fs.readFileSync(V)});return /127.0.0.1|fonts.g|^data|^blob/.test(u)?r.continue():r.abort()});
 await p.goto('http://127.0.0.1:8797/index.html?winter=0');await p.waitForTimeout(1500);
 await p.evaluate(async([im,k,dk,l])=>{ plSetLang(l); document.body.classList.toggle('dark',!!dk);
  await pjHydrate(); const P=PALETTES[currentBrand], defs=[['Hermit Crabs','c',208,258,17],['Peaches','p',150,150,72],['Canal Houses','h',96,138,1500],['Hermit Crabs small copy','c',80,100,2000],['Houses on the canal in the evening','h',60,86,3000]].slice(0,k), out=[];
  for(const [nm,f,co,ro,hr] of defs){ const i=new Image();i.src=im[f];await i.decode();const c=document.createElement('canvas');c.width=co;c.height=ro;const x=c.getContext('2d');x.drawImage(i,0,0,co,ro);const q=x.getImageData(0,0,co,ro).data,g=[],mem={};for(let r=0;r<ro;r++){const row=[];for(let cc=0;cc<co;cc++){const o=(r*co+cc)*4,key=(q[o]>>3)+','+(q[o+1]>>3)+','+(q[o+2]>>3);row.push(q[o+3]<40?null:(mem[key]??(mem[key]=closestPaletteIdxP(q[o],q[o+1],q[o+2]))))}g.push(row)}
   out.push({id:'pj_'+out.length+'x',name:nm,brand:currentBrand,cols:co,rows:ro,grid:g,lines:[],knots:[],workingPalette:[...new Set(g.flat())].filter(v=>v!=null),settings:{fabricCount:14},version:3,savedAt:Date.now()-hr*36e5}); }
  pjSaveAll(out); openApp(); },[im,k,dk,l]);
 await p.waitForTimeout(700); await p.screenshot({path:`/home/claude/ed/wl/${n}.png`,fullPage:w<1000});
 console.log(n,await p.evaluate(()=>{const q=document.querySelector('#pwl');return JSON.stringify({x:document.documentElement.scrollWidth-innerWidth,h:Math.round(q.getBoundingClientRect().bottom+scrollY),cut:[...q.querySelectorAll('button,span,h2,b')].filter(e=>e.scrollWidth>e.clientWidth+1&&e.clientWidth&&getComputedStyle(e).display!=='inline').map(e=>e.textContent.trim().slice(0,24)),st:document.querySelector('#projects-page').dataset.pwl})}));
 if(n==='dark'){
  await p.click('#pwl [data-g=all]');await p.waitForTimeout(700);await p.screenshot({path:'/home/claude/ed/wl/all.png'});console.log('all shown',await p.evaluate(()=>[...document.querySelectorAll('#pj-grid .pj-card')].filter(e=>e.offsetWidth).length+' new hidden '+!document.querySelector('.pj-new')?.offsetWidth));
  await p.click('#pj-select-btn');await p.click('#pj-grid .pj-card >> nth=0');console.log('select',await p.evaluate(()=>pjSelected.size));await p.click('#pwl [data-g=all]');console.log('hide ends select',await p.evaluate(()=>!pjSelectMode));
  await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(700);  await p.click('#pwl .o >> nth=0 >> [data-g=menu]');console.log('menu',await p.evaluate(()=>document.querySelector('#pj-card-menu').classList.contains('open')+' '+pjMenuId));
  await p.click('#pj-card-menu [data-act=duplicate]');await p.waitForTimeout(300);console.log('after duplicate first',await p.evaluate(()=>document.querySelector('#pwl h2').textContent+' '+pjLoadAll().length));
  await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(500);  await p.click('#pwl .ac [data-g=menu]');await p.click('#pj-card-menu [data-act=delete]');await p.waitForTimeout(300);await p.click('#pjm-overlay.show button:not([class*=cancel]):last-of-type').catch(e=>console.log('modal',e.message.slice(0,60)));await p.waitForTimeout(400);console.log('after delete',await p.evaluate(()=>document.querySelector('#pwl h2').textContent+' '+pjLoadAll().length));
  await p.click('#pwl .mk [data-g=bl]');console.log('blank asks name',await p.evaluate(()=>document.querySelector('#pjm-overlay').classList.contains('show')));await p.keyboard.press('Escape');
  const fc=p.waitForEvent('filechooser');await p.click('#pwl .mk [data-g=ph]');console.log('photo chooser',!!(await fc));
  const f2=p.waitForEvent('filechooser');await p.click('#pwl .mk [data-g=fi]');console.log('file chooser',!!(await f2));
  await p.evaluate(()=>{const t=new DataTransfer();t.items.add(new File(['x'],'a.zip'));document.querySelector('#pwl .tx').dispatchEvent(new DragEvent('drop',{dataTransfer:t,bubbles:true,cancelable:true}))});console.log('drop handled',await p.evaluate(()=>[...document.querySelectorAll('[id*=toast]')].map(e=>e.textContent).join('|').slice(0,80)));
  await p.click('#pwl .o >> nth=0 >> .im');await p.waitForTimeout(900);console.log('open',await p.evaluate(()=>document.body.classList.contains('app-mode')+' '+document.querySelector('#pattern-name').value+' '+COLS+'x'+ROWS));
  await p.evaluate(()=>openApp());await p.waitForTimeout(400);await p.click('#pwl [data-g=track]');await p.waitForTimeout(2500);console.log('track',await p.evaluate(()=>document.body.className.match(/\S+-mode/g)+' '+(typeof trackerProjectName!=='undefined'?trackerProjectName:'')+' '+trkIndex().length));await p.screenshot({path:'/home/claude/ed/wl/track.png'});
 }
 console.log(n,'errors',er);await c.close();}
await b.close()})()
