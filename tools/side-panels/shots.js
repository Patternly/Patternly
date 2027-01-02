// before / after pictures: V page, P prefix, DK
const run=require('/home/claude/ed/tx/t1.js');const P=process.env.P,dk=+process.env.DK;(async()=>{await run({n:P,w:1500,h:+process.env.H||1000,dk,d:2},async p=>{const E=(f,a)=>p.evaluate(f,a),w=t=>p.waitForTimeout(t);
 await E(()=>{pdrOpen('');pdrOpen('photo')});await p.setInputFiles('#file-input','/tmp/crab.png');await w(2500);await p.locator('#cv-foot button:visible').last().click();await w(2500);
 const sh=async g=>{await E(g=>{pdrOpen('');pdrOpen(g)},g);await w(600);const b=await E(()=>{const r=document.getElementById('sidebar').getBoundingClientRect();return [r.left,r.top,r.width,r.height]});await p.screenshot({path:`/tmp/sh-${P}-${dk}-${g}.png`,clip:{x:b[0],y:b[1],width:b[2],height:b[3]}})};
 for(const g of ['pattern','photo','fabric','threads'])await sh(g);await E(()=>{pdrOpen('');pdrOpen('finish')});await w(300);
 const c=await E(()=>{const r=canvas.getBoundingClientRect();return [r.left,r.top,r.width,r.height]});await p.mouse.click(c[0]+c[2]*.3,c[1]+c[3]*.75);await w(1200);const b=await E(()=>{const r=document.getElementById('sidebar').getBoundingClientRect();return [r.left,r.top,r.width,r.height]});await p.screenshot({path:`/tmp/sh-${P}-${dk}-finish.png`,clip:{x:b[0],y:b[1],width:b[2],height:b[3]}});
 await sh('fabric');await p.screenshot({path:`/tmp/full-${P}-${dk}.png`});
})})()
