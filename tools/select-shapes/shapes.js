// ── v877 shapes: 30 outlines in a 0..1 box; turned, resized and mirrored like a selection (same handles) ──
let shQ=null, _shD=null;
window.shapeOpt=Object.assign({corner:25,ring:2,line:1,pts:{},depth:{},check:false,second:null});
const SH_PTS={polygon:[3,12,6],star:[3,12,5],flower:[3,12,5],zigzag:[1,12,3],wave:[1,12,2]}, SH_DEPTH={star:42,flower:50}, SH_TAP={half:[1,.5],arch:[1,.55],zigzag:[1,.5],wave:[1,.5],cloud:[1,.65],drop:[.72,1],slant:[1,.65],trapezoid:[1,.65],arrow:[1,.75]}, SH_RING=['frame','ring','arch','chevron','zigzag','wave','cross'];
const SHAPES=(function(){
  const P=Math.PI, arc=(cx,cy,rx,ry,a,b,n)=>{ const o=[]; n=n||48; for(let i=0;i<=n;i++){ const t=a+(b-a)*i/n; o.push([cx+rx*Math.cos(t),cy+ry*Math.sin(t)]); } return o; }, el=(cx,cy,rx,ry)=>arc(cx,cy,rx,ry,0,2*P,72);
  const fit=p=>{ const x=p.map(a=>a[0]), y=p.map(a=>a[1]), x0=Math.min(...x), y0=Math.min(...y), w=Math.max(...x)-x0, h=Math.max(...y)-y0; return p.map(a=>[(a[0]-x0)/w,(a[1]-y0)/h]); };
  const polar=(f,n)=>fit(Array.from({length:n},(_,i)=>{ const t=2*P*i/n-P/2, r=f(t,i); return [r*Math.cos(t),r*Math.sin(t)]; })), box=(a,b,c,d)=>[[a,b],[c,b],[c,d],[a,d]], one=p=>({a:[p]});
  const seg=(x,y,X,Y,t)=>{ const l=Math.hypot(X-x,Y-y)||1, a=(Y-y)/l*t/2, b=(X-x)/l*t/2; return [[x+a,y-b],[X+a,Y-b],[X-a,Y+b],[x-a,y+b]]; };
  const band=(up,t)=>one(up.concat(up.slice().reverse().map(p=>[p[0],p[1]+t])));
  return {   // w, h = size in stitches; o = options of this shape
    rectangle:()=>one(box(0,0,1,1)),
    rounded:(w,h,o)=>{ const r=Math.min(w,h)*o.corner/100, x=r/w, y=r/h; return one([].concat(arc(1-x,y,x,y,-P/2,0,10),arc(1-x,1-y,x,y,0,P/2,10),arc(x,1-y,x,y,P/2,P,10),arc(x,y,x,y,P,1.5*P,10))); },
    frame:(w,h,o)=>({a:[box(0,0,1,1)],b:w>2*o.ring&&h>2*o.ring?[box(o.ring/w,o.ring/h,1-o.ring/w,1-o.ring/h)]:[]}),
    ellipse:()=>one(el(.5,.5,.5,.5)),
    ring:(w,h,o)=>({a:[el(.5,.5,.5,.5)],b:w>2*o.ring&&h>2*o.ring?[el(.5,.5,.5-o.ring/w,.5-o.ring/h)]:[]}),
    half:()=>one(arc(.5,1,.5,1,P,2*P)),
    quarter:()=>one(arc(0,1,1,1,-P/2,0).concat([[0,1]])),
    arch:(w,h,o)=>({a:[arc(.5,1,.5,1,P,2*P)],b:w>2*o.ring&&h>o.ring?[arc(.5,1.0001,.5-o.ring/w,1-o.ring/h,P,2*P)]:[]}),
    crescent:()=>{ const a=arc(.5,.5,.5,.5,-P*.28,-P*1.72,60), e=a[0], x=.74, y=Math.abs(e[1]-.5), r=Math.hypot(e[0]-x,y), q=Math.atan2(y,e[0]-x); return one(fit(a.concat(arc(x,.5,r,r,q,2*P-q,50)))); },
    triangle:()=>one([[.5,0],[1,1],[0,1]]),
    right:()=>one([[0,0],[1,1],[0,1]]),
    diamond:()=>one([[.5,0],[1,.5],[.5,1],[0,.5]]),
    slant:()=>one([[.28,0],[1,0],[.72,1],[0,1]]),
    trapezoid:()=>one([[.24,0],[.76,0],[1,1],[0,1]]),
    polygon:(w,h,o)=>one(polar(()=>1,o.pts)),
    star:(w,h,o)=>one(polar((t,i)=>i%2?o.depth/100:1,o.pts*2)),
    sparkle:()=>one(Array.from({length:80},(_,i)=>{ const t=2*P*i/80, f=v=>Math.sign(v)*Math.pow(Math.abs(v),2.4)/2+.5; return [f(Math.cos(t)),f(Math.sin(t))]; })),
    cross:(w,h,o)=>{ const x=Math.min(.5,Math.max(o.ring,1)/w/2), y=Math.min(.5,Math.max(o.ring,1)/h/2); return {a:[box(.5-x,0,.5+x,1),box(0,.5-y,1,.5+y)]}; },
    arrow:()=>one([[0,.3],[.55,.3],[.55,0],[1,.5],[.55,1],[.55,.7],[0,.7]]),
    chevron:(w,h,o)=>{ const t=Math.min(.8,o.ring*1.5/w); return one([[0,0],[t,0],[1,.5],[t,1],[0,1],[1-t,.5]]); },
    zigzag:(w,h,o)=>{ const t=Math.min(.7,o.ring*1.4/h), u=[]; for(let i=0;i<=o.pts*2;i++) u.push([i/(o.pts*2),i%2?0:1-t]); return band(u,t); },
    wave:(w,h,o)=>{ const t=Math.min(.7,o.ring*1.3/h), u=[]; for(let i=0;i<=o.pts*24;i++) u.push([i/(o.pts*24),(1-t)*(.5+.5*Math.cos(i/24*2*P))]); return band(u,t); },
    heart:()=>one(fit(Array.from({length:90},(_,i)=>{ const t=2*P*i/90; return [16*Math.pow(Math.sin(t),3),-(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))]; }))),
    flower:(w,h,o)=>one(polar(t=>{ const d=o.depth/100*.8, c=Math.abs(Math.cos(o.pts*(t+P/2)/2)); return 1-d+d*Math.pow(c,.55); },360)),
    leaf:()=>one(arc(0,0,1,1,0,P/2,40).concat(arc(1,1,1,1,P,1.5*P,40)).map(p=>[p[0],p[1]])),
    drop:()=>one(fit(Array.from({length:90},(_,i)=>{ const t=2*P*i/90; return [Math.sin(t)*Math.pow(Math.sin(t/2),1.6),-Math.cos(t)]; }))),
    snow:(w,h)=>{ const t=Math.max(.055,1.1/Math.min(w,h)), a=[], k=.866; for(let i=0;i<6;i++){ const q=i*P/3-P/2, pt=(r,s)=>[.5+Math.cos(q)*r-Math.sin(q)*s,.5+Math.sin(q)*r+Math.cos(q)*s], S=(r,s,R,Z)=>{ const A=pt(r,s), B=pt(R,Z); a.push(seg(...A,...B,t)); }; S(0,0,.5,0); S(.27,0,.4,.13); S(.27,0,.4,-.13); } return {a:a.map(p=>p.map(c=>[(c[0]-.5)/k*.95+.5,c[1]]))}; },
    cloud:()=>({a:[el(.24,.68,.24,.32),el(.5,.42,.29,.42),el(.78,.7,.22,.3),box(.24,.6,.78,1)]}),
    tree:()=>({a:[[[.5,0],[.8,.36],[.2,.36]],[[.5,.2],[.92,.63],[.08,.63]],[[.5,.42],[1,.88],[0,.88]],box(.42,.86,.58,1)]}),
    paw:()=>({a:[el(.5,.75,.26,.25),el(.12,.46,.12,.16),el(.36,.17,.115,.17),el(.64,.17,.115,.17),el(.88,.46,.12,.16)]})
  };
})();
function shapeOpts(n){ const o=window.shapeOpt, r=SH_PTS[n]; return {corner:o.corner,ring:o.ring,pts:r?o.pts[n]||r[2]:0,depth:o.depth[n]||SH_DEPTH[n]||0}; }
function shapeMask(Q,name,o){ // which squares the shape covers: {x,y,w,h,m}
  const M=quadMap(Q); if(!M||!SHAPES[name]) return null; const len=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]), S=SHAPES[name](len(Q[0],Q[1]),len(Q[0],Q[3]),o), xs=Q.map(p=>p[0]), ys=Q.map(p=>p[1]);
  const x0=Math.floor(Math.min(...xs)+1e-6), y0=Math.floor(Math.min(...ys)+1e-6), w=Math.max(1,Math.ceil(Math.max(...xs)-1e-6)-x0), h=Math.max(1,Math.ceil(Math.max(...ys)-1e-6)-y0); if(w*h>4e6) return null;
  const go=L=>(L||[]).map(P=>P.map(p=>M.to(.5+(p[0]-.5)*1.0002,.5+(p[1]-.5)*1.0002))), A=go(S.a), B=go(S.b), m=new Uint8Array(w*h);
  // row by row: between the 1st and 2nd crossing, 3rd and 4th … of one outline is inside
  const fill=(P,v)=>{ for(let y=0;y<h;y++){ const Y=y0+y+.5, c=[]; for(let i=0,j=P.length-1;i<P.length;j=i++){ const a=P[j], b=P[i]; if((a[1]>Y)!==(b[1]>Y)) c.push(a[0]+(Y-a[1])*(b[0]-a[0])/(b[1]-a[1])); } c.sort((a,b)=>a-b); for(let i=0;i+1<c.length;i+=2) for(let x=Math.max(0,Math.ceil(c[i]-x0-.5-1e-6));x<w&&x0+x+.5<=c[i+1]+1e-6;x++) m[y*w+x]=v; } };
  A.forEach(P=>fill(P,1)); B.forEach(P=>fill(P,0)); return {x:x0,y:y0,w,h,m};
}
function shapeEdge(K,n){ // keeps only an outline of n stitches
  let cur=K.m; const {w,h}=K; for(let k=0;k<n;k++){ const nx=new Uint8Array(w*h); for(let y=1;y<h-1;y++) for(let x=1;x<w-1;x++){ const i=y*w+x; if(cur[i]&&cur[i-1]&&cur[i+1]&&cur[i-w]&&cur[i+w]) nx[i]=1; } cur=nx; } const m=new Uint8Array(w*h); for(let i=0;i<m.length;i++) m[i]=K.m[i]&&!cur[i]?1:0; return {...K,m};
}
function shapeCells(){ // [row, column, colour] of everything that will be stitched
  const o=window.shapeOpt; let K=shQ&&shapeMask(shQ,activeShape,shapeOpts(activeShape)); if(!K) return []; if(shapeOutlineOnly) K=shapeEdge(K,o.line);
  const out=new Map(), lim=window.selLimit&&selMask&&selMask.length===ROWS*COLS?selMask:null, sy=symmetryMode, two=o.check, sec=two&&o.second!==null&&activePalette()[o.second]?o.second:null; symmetryMode=shapeSymMode;
  try{ for(let y=0;y<K.h;y++) for(let x=0;x<K.w;x++) if(K.m[y*K.w+x]){ const r=K.y+y, c=K.x+x, odd=two&&((x+y)&1); if(odd&&sec===null) continue; const col=odd?sec:activeColorIdx;
    for(const [a,b] of (shapeSymMode==='none'?[[r,c]]:symmetryCells(r,c))) if(a>=0&&b>=0&&a<ROWS&&b<COLS&&(!lim||lim[a*COLS+b])) out.set(a*COLS+b,[a,b,col]); } } finally { symmetryMode=sy; }
  return [...out.values()];
}
window.shapeQuad=function(){ return shapeActive?shQ:null; };
function drawShapeOverlay(){
  if(!shapeActive||!shQ) return; const P=activePalette(), g=CELL>6?1:0; ctx.save();
  shapeCells().forEach(([r,c,i])=>{ const k=P[i]; if(!k) return; ctx.fillStyle=`rgb(${k.r},${k.g},${k.b})`; ctx.fillRect(c*CELL+g/2,r*CELL+g/2,CELL-g,CELL-g); });
  const k=window._edSharpK||1; ctx.beginPath(); shQ.forEach((p,i)=>ctx[i?'lineTo':'moveTo'](p[0]*CELL,p[1]*CELL)); ctx.closePath(); ctx.lineWidth=2.6*k; ctx.strokeStyle='rgba(255,255,255,.95)'; ctx.stroke(); ctx.lineWidth=1.4*k; ctx.strokeStyle='#c83c1e'; ctx.setLineDash([5*k,4*k]); ctx.stroke(); ctx.restore();
  quadDraw(shQ,false,'#c83c1e');
}
function commitShape(){
  if(!shapeActive) return; const C=shapeCells(); shapeActive=false; _shD=null;
  if(C.length&&!(typeof lyBlockIfLocked==='function'&&lyBlockIfLocked())){ saveState(); C.forEach(([r,c,i])=>{ grid[r][c]=i; stitchGrid[r][c]=[shapeStitchType||stitchType]; workingPalette.add(i); }); }
  shQ=null; render(); buildWorkingPalette();
}
function cancelShape(){ shapeActive=false; shQ=null; _shD=null; render(); }
function shapeInside(p){ const M=quadMap(shQ); if(!M) return false; const q=M.from(p[0],p[1]); return q[0]>=0&&q[0]<=1&&q[1]>=0&&q[1]<=1; }
function shapeDown(e){
  if(activeTool!=='shape'||e.button>0||selOneTouch(e)) return; e.stopPropagation(); e.preventDefault();
  if(typeof lyBlockIfLocked==='function'&&lyBlockIfLocked()) return; if(activeColor===null){ toast(window.pseT?pseT('pick'):'Pick a colour first'); return; }
  const p=selFree(e);
  if(shapeActive){ const h=quadHit(shQ,e); if(h>=0) _shD={i:h,q:shQ.map(t=>t.slice()),p}; else if(shapeInside(p)) _shD={move:1,q:shQ.map(t=>t.slice()),p}; else commitShape(); return; }
  const c=selCellAt(e); _shD={o:[c.c,c.r]}; shQ=boxQuad(c.c,c.r,1,1); shapeActive=true; render();
}
function shapeMove(e){
  if(activeTool!=='shape') return;
  if(!_shD){ if(!e.touches&&shapeActive){ const h=quadHit(shQ,e); canvas.style.cursor=h===8?'grab':h>=0?quadCursor(shQ,h):shapeInside(selFree(e))?'move':'crosshair'; } return; }
  e.preventDefault(); const p=selFree(e), D=_shD;
  if(D.o){ let x=Math.floor(p[0])-D.o[0], y=Math.floor(p[1])-D.o[1]; if(!x&&!y&&!D.mv) return; D.mv=1; if(e.shiftKey){ const n=Math.max(Math.abs(x),Math.abs(y)); x=x<0?-n:n; y=y<0?-n:n; }
    const ax=e.altKey?-Math.abs(x):Math.min(0,x), ay=e.altKey?-Math.abs(y):Math.min(0,y); shQ=boxQuad(D.o[0]+ax,D.o[1]+ay,(e.altKey?2*Math.abs(x):Math.abs(x))+1,(e.altKey?2*Math.abs(y):Math.abs(y))+1); }
  else if(D.move){ let x=Math.round(p[0]-D.p[0]), y=Math.round(p[1]-D.p[1]); if(e.shiftKey){ if(Math.abs(x)>Math.abs(y)) y=0; else x=0; } shQ=D.q.map(t=>[t[0]+x,t[1]+y]); }
  else { const q=quadDrag(D,e); if(q) shQ=q; }
  render();
}
function shapeUp(){ if(!_shD) return; const D=_shD; _shD=null; if(D.o&&!D.mv){ const n=Math.max(5,Math.min(21,Math.round(Math.min(COLS,ROWS)/4)|1)), z=SH_TAP[activeShape]||[1,1], w=Math.min(COLS,Math.round(n*z[0])), h=Math.min(ROWS,Math.round(n*z[1])), x=Math.max(0,Math.min(COLS-w,D.o[0]-(w>>1))), y=Math.max(0,Math.min(ROWS-h,D.o[1]-(h>>1))); shQ=boxQuad(x,y,w,h); } render(); }   // a tap without dragging: a shape of a good size
canvas.addEventListener('mousedown',shapeDown,true); canvas.addEventListener('mousemove',shapeMove,true); document.addEventListener('mouseup',shapeUp,true);
canvas.addEventListener('touchstart',shapeDown,{capture:true,passive:false}); canvas.addEventListener('touchmove',shapeMove,{capture:true,passive:false}); document.addEventListener('touchend',shapeUp,true);
canvas.addEventListener('dblclick',()=>{ if(activeTool==='shape'&&shapeActive) commitShape(); },true);
document.addEventListener('keydown',e=>{
  if(!shapeActive||e.target.closest&&e.target.closest('input,textarea,select,[contenteditable]')) return;
  if(e.key==='Enter'){ e.preventDefault(); commitShape(); return; } if(e.key==='Escape'||e.key==='Delete'||e.key==='Backspace'){ e.preventDefault(); cancelShape(); return; }
  const a={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key]; if(a&&activeTool==='shape'){ e.preventDefault(); e.stopPropagation(); const n=e.shiftKey?10:1; shQ=shQ.map(t=>[t[0]+a[0]*n,t[1]+a[1]*n]); render(); }
},true);

