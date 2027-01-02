// knitting pictures: size and position in light and dark, screenshot with a test picture
const run=require('/home/claude/ed/tx/t1.js'),fs=require('fs');const P=process.env.P;(async()=>{await Promise.all([['dark',1382,900,0,1],['light',1382,900,0,0],['phone',390,844,1,1]].map(([n,w,h,t,dk])=>run({n,w,h,t,dk},async p=>{
 await p.evaluate(()=>{const f=window.fetch;window.fetch=(u,o)=>/knit\/list/.test(u)?Promise.resolve(new Response(JSON.stringify({signedIn:true,plus:false,patterns:Array.from({length:7},(_,i)=>({g:'g'+i,title:'Test socks '+i,craft:'knitting',image:'https://img.test/x.png',skus:[],files:[{id:'a',lang:'en',size:1}],open:false}))}))):f(u,o)});
 await p.route('**/img.test/**',r=>r.fulfill({contentType:'image/png',body:fs.readFileSync(__dirname+'/t.png')}));
 await p.evaluate(()=>kncOpen());await p.waitForTimeout(1500);
 console.log(n,await p.evaluate(()=>{const e=document.querySelectorAll('#knc .kn-card .im'),s=e.length&&getComputedStyle(e[0]);return e.length+' '+(s?[s.backgroundSize,s.backgroundPosition,s.backgroundRepeat,s.backgroundColor].join(' | '):document.querySelector('#knc').innerText.slice(0,200))}));
 await p.screenshot({path:`/tmp/kn-${P}-${n}.png`})})))})()
