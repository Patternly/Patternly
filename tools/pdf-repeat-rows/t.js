// Chart pages with and without repeated rows; JS = path of jspdf.umd.min.js
const run=require('/home/claude/ed/tx/t1.js'),fs=require('fs');const n=process.env.N,ph=n==='phone';
(async()=>{await run({n,w:ph?390:1400,h:ph?844:900,t:ph,dk:n!=='light'},async p=>{
 const E=f=>p.evaluate(f);
 await E(()=>{for(let r=0;r<90;r++)for(let c=0;c<120;c++)grid[r][c]=[3,8,20,33,60][((r>>2)+(c>>3)*3)%5];for(let i=0;i<8;i++)lines.push({x1:i*15,y1:3,x2:i*15+14,y2:88,ci:3});});
 await p.addScriptTag({content:fs.readFileSync(process.env.JS,'utf8')});
 const st=async()=>E(()=>({o:EXP.overlap,act:document.querySelector('#xp-overlap .active').textContent,L:(({o,tileC,tileR,tilesX,tilesY})=>({o,tileC,tileR,tilesX,tilesY}))(expLayout())}));
 console.log(n,'start',JSON.stringify(await st()));
 const pdf=async f=>{const d=await E(async()=>{await PL_VENDOR.need('jspdf').catch(()=>{});return expBuildPdf().pdf.output('datauristring')});fs.writeFileSync(f,Buffer.from(d.split(',')[1],'base64'))};
 await pdf(`/tmp/ov-${n}-off.pdf`);
 await E(()=>document.querySelector('#xp-overlap [data-v="3"]').click());console.log(n,'on',JSON.stringify(await st()));await pdf(`/tmp/ov-${n}-on.pdf`);
 // choice kept; old saved default cleared once; 5 kept
 for(const [k,v] of [['own 3',null],['old saved 3','{"overlap":"3","cells":"20"}'],['old saved 5','{"overlap":"5"}']]){
  if(v)await p.evaluate(v=>localStorage.setItem('patternly_export',v),v);await p.reload();await p.waitForTimeout(1800);console.log(n,k,await E(()=>EXP.overlap+' cells '+EXP.cells));}
 await E(()=>{localStorage.removeItem('patternly_export')});
})})()
