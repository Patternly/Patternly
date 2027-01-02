// ── v890: a weave of its own for every fabric type (Cristian 2 Jan: "I want different fabrics to look respectively") ──
// Aida keeps its photo. The others are worked out as a height map of threads going over and under each other and lit from
// the top left; nothing is loaded. One tile = _FAB_SPEC.B stitches, n = threads per stitch (evenweave and linen are worked
// over two threads, tapestry canvas over one), holes always sit at the corners of a stitch.
// wv, wh = half thickness of the upright and the lying threads; up = how much higher the lying ones sit; tv = tone of the
// upright ones; ao = how dark the deep parts get; ply = groove between the two strands of a thread; join = glued crossings; cast = shadow strength
const _FAB_SPEC={ e:{B:6,n:2,px:96,wv:.34,wh:.255,lv:.10,lh:.05,up:.12,tv:.80,gap:.40,ao:.06,lx:.08,ly:.34,vary:.03,slub:.09,fib:.06,ply:0,join:.05,gain:1.16,soft:3,cast:.22,wave:.03},
                  l:{B:12,n:2,px:60,wv:.35,wh:.36,lv:.17,lh:.17,up:.02,tv:.98,gap:.40,ao:.30,lx:.40,ly:.50,vary:.07,slub:.26,fib:.09,ply:0,join:.04,gain:1.19,cast:1},
                  m:{B:6,n:1,px:96,wv:.145,wh:.135,lv:.04,lh:.04,up:0,tv:1,gap:0,ao:.30,lx:.30,ly:.45,vary:.03,slub:.07,fib:.09,ply:.55,join:.10,gain:1.10,cast:1} };
function fabricKind(){ const e=document.getElementById('aida-select'), k=e&&e.value?e.value[0]:'a'; return _FAB_SPEC[k]?k:'a'; }
const _fabGrains={};
function _fabGrain(kind){
  if(_fabGrains[kind]) return _fabGrains[kind];
  const S=_FAB_SPEC[kind], N=S.B*S.n, p=S.px/S.n, W=S.B*S.px, TAU=Math.PI*2;
  let seed=kind.charCodeAt(0)*7919; const rnd=()=>{ seed=(seed*16807)%2147483647; return seed/2147483647; };
  // every thread: thickness and position wander along it (whole waves only, so the tile repeats without a seam)
  const mk=w0=>Array.from({length:N},()=>{ const a=[0,1,2,3].map(i=>[1+Math.floor(rnd()*(i<2?3:N/2)),rnd()*TAU,(rnd()-.5)*2]), t=(rnd()-.5)*2, tone=1+(rnd()-.5)*2*S.vary;
    const wd=new Float32Array(W), sh=new Float32Array(W); for(let s=0;s<W;s++){ const u=s/W*TAU; wd[s]=(w0+S.join*Math.pow(Math.abs(Math.cos(Math.PI*((s+.5)/p-.5))),6)*.5)*(1+S.slub*(t*.5+a[0][2]*Math.sin(a[0][0]*u+a[0][1])+a[2][2]*.7*Math.sin(a[2][0]*u+a[2][1]))); sh[s]=S.slub*.35*(a[1][2]*Math.sin(a[1][0]*u+a[1][1])+a[3][2]*.5*Math.sin(a[3][0]*u+a[3][1])); } return {wd,sh,tone}; });
  const V=mk(S.wv), H=mk(S.wh), z=new Float32Array(W*W), who=new Int16Array(W*W), fl=new Float32Array(W*W);
  const cosT=new Float32Array(W); for(let s=0;s<W;s++) cosT[s]=Math.cos(Math.PI*((s+.5)/p-.5));
  for(let y=0;y<W;y++) for(let x=0;x<W;x++){
    const i=Math.floor(x/p), j=Math.floor(y/p), q=y*W+x; let best=-1, id=0, fb=0;
    const u=(x+.5)/p-i-.5-V[i].sh[y], a=Math.abs(u)/V[i].wd[y];
    if(a<1){ best=.5+S.wv*.55*Math.sqrt(1-a*a)+S.lv*cosT[y]*(i&1?-1:1); id=i+1; fb=Math.sin(TAU*(u*1.1/S.wv+y/p*1.5))*(1-S.ply)-S.ply*4*Math.exp(-Math.pow(u/(S.wv*.2),2)); }
    const v=(y+.5)/p-j-.5-H[j].sh[x]+(S.wave||0)*cosT[x]*(j&1?-1:1), b=Math.abs(v)/H[j].wd[x];
    if(b<1){ const h=.5+S.up+S.wh*.55*Math.sqrt(1-b*b)-S.lh*cosT[x]*(j&1?-1:1); if(h>best){ best=h; id=-(j+1); fb=Math.sin(TAU*(v*1.1/S.wh+x/p*1.5))*(1-S.ply)-S.ply*4*Math.exp(-Math.pow(v/(S.wh*.2),2)); } }
    z[q]=best<0?0:best; who[q]=id; fl[q]=fb;
  }
  const cv=document.createElement('canvas'); cv.width=cv.height=W; const t=cv.getContext('2d'), im=t.createImageData(W,W), d=im.data;
  const at=(x,y)=>z[((y+W)%W)*W+(x+W)%W], k=p*.5, top=.5+S.up+S.wh*.55+S.lh, r=Math.max(1,Math.round(p*.09));
  for(let y=0;y<W;y++) for(let x=0;x<W;x++){
    const q=y*W+x, id=who[q]; let m;
    if(!id) m=S.gap;
    else {
      const nx=(at(x-1,y)-at(x+1,y))*k, ny=(at(x,y-1)-at(x,y+1))*k, l=1/Math.sqrt(nx*nx+ny*ny+1), lit=(-nx*S.lx-ny*S.ly+.95)*l*.84;
      // a thread lying higher just up and left of here throws a soft shadow
      const sd=Math.max(0,at(x-r,y-r)-z[q]-.04)+Math.max(0,at(x-2*r,y-2*r)-z[q]-.08)*.7;
      m=(.60+.42*Math.max(0,lit))*(1-S.ao*Math.min(1,(top-z[q])/(top-.5)))*(1-Math.min(.45,sd*1.5)*S.cast)*(1+S.fib*fl[q])*(id>0?V[id-1].tone*(S.tv+(1-S.tv)*Math.pow(Math.max(0,cosT[y]*((id-1)&1?-1:1)),1.5)):H[-id-1].tone);
      m=Math.max(S.gap,m*S.gain);
    }
    const g=Math.max(0,Math.min(255,m*220)); d[q*4]=d[q*4+1]=d[q*4+2]=g; d[q*4+3]=255;
  }
  if(S.soft){ const g=new Float32Array(W*W), b=S.soft; for(let q=0;q<W*W;q++) g[q]=d[q*4];
    for(let y=0;y<W;y++) for(let x=0;x<W;x++){ let a=0; for(let k=-2;k<=2;k++) a+=g[((y+k*b+W)%W)*W+x]+g[y*W+(x+k*b+W)%W]; const o=(y*W+x)*4; d[o]=d[o+1]=d[o+2]=a/10; } }
  t.putImageData(im,0,0); return _fabGrains[kind]=cv;
}
// one repeat of the weave in a fabric colour, `cell` pixels per stitch
function _fabTileFor(kind,fr,fg,fb,cell){
  const S=_FAB_SPEC[kind], px=Math.max(2,Math.round(cell*S.B)), tile=document.createElement('canvas'); tile.width=tile.height=px;
  const t=tile.getContext('2d'); t.imageSmoothingEnabled=true; try{ t.imageSmoothingQuality='high'; }catch(e){}
  let src=_fabGrain(kind), sw=src.width;
  while(sw/2>=px*1.5){ const h=document.createElement('canvas'), n=Math.round(sw/2); h.width=h.height=n; const c=h.getContext('2d'); c.imageSmoothingEnabled=true; try{ c.imageSmoothingQuality='high'; }catch(e){} c.drawImage(src,0,0,sw,sw,0,0,n,n); src=h; sw=n; }
  t.drawImage(src,0,0,sw,sw,0,0,px,px);
  const id=t.getImageData(0,0,px,px), d=id.data, lum=.299*fr+.587*fg+.114*fb, add=Math.max(0,(150-lum)/150)*55;   // dark cloth shows its threads by their highlights
  for(let i=0;i<d.length;i+=4){ const m=Math.min(1.05,d[i]/220), a=add*Math.max(0,m-.6); d[i]=Math.min(255,fr*m+a); d[i+1]=Math.min(255,fg*m+a); d[i+2]=Math.min(255,fb*m+a); }
  t.putImageData(id,0,0); return tile;
}
function _fabWeave(kind,fr,fg,fb,cell){
  const key=kind+fr+','+fg+','+fb+','+Math.round(cell*10); if(_fabTiles.has(key)) return _fabTiles.get(key);
  const tile=_fabTileFor(kind,fr,fg,fb,cell), pat=ctx.createPattern(tile,'repeat'), k=cell*_FAB_SPEC[kind].B/tile.width;
  if(Math.abs(k-1)>1e-4) try{ pat.setTransform(new DOMMatrix([k,0,0,k,0,0])); }catch(e){}   // holes stay on the corners of the stitches
  if(_fabTiles.size>=4) _fabTiles.delete(_fabTiles.keys().next().value); _fabTiles.set(key,pat); return pat;
}
// small picture of a fabric for the list
function fabricSwatch(kind){
  const c=document.createElement('canvas'), n=72, cell=kind==='a'?24:24; c.width=c.height=n; const x=c.getContext('2d');
  if(kind==='a'){ x.fillStyle='#fff'; x.fillRect(0,0,n,n); const im=new Image(); im.onload=()=>{ x.globalCompositeOperation='multiply'; x.filter='brightness(1.75) contrast(.8)'; x.drawImage(im,0,0,im.width/2,im.height/2,0,0,n,n); }; im.src=_FAB_MACRO_B64; }
  else x.drawImage(_fabTileFor(kind,255,255,255,cell),0,0);
  return c;
}

