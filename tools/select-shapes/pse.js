  var S=%%TEXTS%%, $=function(i){ return document.getElementById(i); };
  function lang(){ var l='en'; try{ l=String(localStorage.getItem('pl_lang')||document.documentElement.lang||'en').slice(0,2); }catch(e){} return S[l]?l:'en'; }
  function tx(k,v){ var s=S[lang()][k]||S.en[k]||k; if(v) for(var i in v) s=s.replace('{'+i+'}',v[i]); return s; }
  window.pseT=tx;
  var mine='rect', fine=window.matchMedia&&matchMedia('(hover:hover) and (pointer:fine)').matches;
  function keep(){ try{ localStorage.setItem('ptly_sel',JSON.stringify({m:mine,o:!!window.selOnlyOutline,l:!!window.selLimit,n:window.selNear|0,t:!!window.selTouching})); }catch(e){} }
  function hint(){ var h=$('sel-hint'), t=tx('h_'+mine); if(fine&&(mine==='rect'||mine==='ellipse')) t+=' '+tx('keys'); if(h&&h.textContent!==t) h.textContent=t; }
  function sync(){
    document.querySelectorAll('.sel-mode-btn').forEach(function(b){ b.classList.toggle('active',b.dataset.selmode===mine); });
    document.querySelectorAll('#pse-how button').forEach(function(b){ b.classList.toggle('active',b.dataset.how===window.selHow); });
    document.querySelectorAll('#pse-out button').forEach(function(b){ b.classList.toggle('active',(b.dataset.out==='1')===!!window.selOnlyOutline); });
    $('sel-limit').checked=!!window.selLimit; $('sel-touch').checked=!!window.selTouching; $('sel-near').value=window.selNear; $('sel-near-v').textContent=window.selNear; $('pse-col').style.display=mine==='colour'?'':'none'; hint();
  }
  window.selSet=function(k,v){ if(k==='out') window.selOnlyOutline=v; else if(k==='limit') window.selLimit=v; else if(k==='how') window.selHow=v; keep(); sync(); render(); };
  window.pseOn=function(){ selMode=mine; };   // the Selection tool was picked: back to the way of selecting used last (Finish works with a box)
  function texts(){
    document.querySelectorAll('[data-pse]').forEach(function(e){ var t=tx(e.dataset.pse); if(e.firstElementChild){ var n=e.lastChild; if(n.nodeType===3) n.nodeValue=t; else e.appendChild(document.createTextNode(t)); } else e.textContent=t; });
    document.querySelectorAll('[data-pset]').forEach(function(e){ e.title=tx(e.dataset.pset); e.setAttribute('aria-label',e.title); });
    $('sel-near').setAttribute('aria-label',tx('near')); $('sel-rc').setAttribute('aria-label',tx('rows')+', '+tx('cols')); hint(); selStatus(); texts.l=lang(); barKey='';
  }
  window.selCountText=function(n){ return n?tx('count',{n:n.toLocaleString()}):tx('none'); };
  // the small bar on the chart
  var bar, barKey='';
  function place(){
    if(!bar||!bar.classList.contains('show')) return; var w=$('canvas-area').getBoundingClientRect(), b=bar.getBoundingClientRect(), x, y, dock=$('pdd-dock'), lo=w.bottom-10;
    if(barKey.charAt(0)==='f'){ var q=barQuad(); if(!q) return; var r=canvas.getBoundingClientRect(), s=r.width/COLS, xs=q.map(function(p){return p[0];}), ys=q.map(function(p){return p[1];}); x=r.left+(Math.min.apply(0,xs)+Math.max.apply(0,xs))/2*s-b.width/2; y=r.top+Math.max.apply(0,ys)*s+16; }
    else { x=w.left+(w.width-b.width)/2; y=w.top+34; }
    if(dock){ var d=dock.getBoundingClientRect(); if(d.width>d.height&&d.width&&d.top>w.top+w.height/2) lo=d.top-10; }
    bar.style.left=Math.round(Math.max(w.left+8,Math.min(w.right-b.width-8,x)))+'px'; bar.style.top=Math.round(Math.max(w.top+30,Math.min(lo-b.height,y)))+'px';
  }
  function barQuad(){ return selFloat&&!selFloat.ghost?selQuad():window.shapeQuad?shapeQuad():null; }
  window.pseBar=function(){
    if(!bar) return; var F=selFloat&&!selFloat.ghost, sh=!F&&window.shapeQuad&&shapeQuad(), lim=!F&&!sh&&window.selLimit&&selMask&&activeTool!=='select'&&activeTool!=='shape', q=sh||F&&selQuad();
    var z=q?Math.round(Math.hypot(q[1][0]-q[0][0],q[1][1]-q[0][1]))+' × '+Math.round(Math.hypot(q[3][0]-q[0][0],q[3][1]-q[0][1])):'', key=q?'f'+(sh?'s':'')+z:lim?'l':'';
    if(key!==barKey){ barKey=key; bar.classList.toggle('show',!!key); bar.classList.toggle('touch',!fine);
      if(key) bar.innerHTML=q?'<span>'+z+'</span><button id="sel-cancel">'+tx('cancel')+'</button><button class="go" id="sel-place">'+tx('place')+'</button>':'<span>'+tx('limn')+'</span><button id="pse-stop">'+tx('stop')+'</button>'; }
    place();
  };
  function init(){
    try{ var o=JSON.parse(localStorage.getItem('ptly_sel')||'{}'); if(/^(rect|ellipse|lasso|poly|colour|object)$/.test(o.m)) mine=o.m; window.selOnlyOutline=!!o.o; window.selLimit=!!o.l; window.selNear=Math.min(40,o.n|0); window.selTouching=o.t!==false; }catch(e){}
    bar=document.createElement('div'); bar.id='pse-bar'; document.body.appendChild(bar);
    ['mousedown','touchstart','pointerdown'].forEach(function(n){ bar.addEventListener(n,function(e){ e.stopPropagation(); }); });
    bar.addEventListener('click',function(e){ var b=e.target.closest('button'); if(!b) return; b.blur(); var sh=!selFloat&&window.shapeQuad&&shapeQuad();
      if(b.id==='sel-place'){ if(sh) commitShape(); else selFloatCommit(); } else if(b.id==='sel-cancel'){ if(sh) cancelShape(); else selFloatCancel(); } else selSet('limit',false); });
    addEventListener('mousedown',function(e){ if(e.target===canvas) bar.style.pointerEvents='none'; },true); addEventListener('mouseup',function(){ bar.style.pointerEvents=''; },true);   // a drag may pass over the bar
    addEventListener('scroll',place,true); addEventListener('resize',place);
    document.querySelectorAll('.sel-mode-btn').forEach(function(b){ b.addEventListener('click',function(){ selPoly=null; selMode=mine=b.dataset.selmode; keep(); sync(); render(); }); });
    $('pse-how').onclick=function(e){ var b=e.target.closest('button'); if(b) selSet('how',b.dataset.how); };
    $('pse-out').onclick=function(e){ var b=e.target.closest('button'); if(b){ if(selFloat) selFloatCommit(); selSet('out',b.dataset.out==='1'); } };
    $('sel-limit').onchange=function(){ selSet('limit',this.checked); };
    $('sel-touch').onchange=function(){ window.selTouching=this.checked; keep(); };
    $('sel-near').oninput=function(){ window.selNear=+this.value; $('sel-near-v').textContent=this.value; keep(); };
    $('sel-rows').onclick=function(){ if(!selRowsCols($('sel-rc').value,false)) toast(tx('rc_bad')); };
    $('sel-cols').onclick=function(){ if(!selRowsCols($('sel-rc').value,true)) toast(tx('rc_bad')); };
    $('sel-rc').onkeydown=function(e){ e.stopPropagation(); if(e.key==='Enter') $('sel-rows').click(); };
    $('sel-big').onclick=function(){ need(function(){ selScale(1.1); }); }; $('sel-small').onclick=function(){ need(function(){ selScale(1/1.1); }); };
    $('sel-warp').onclick=function(){ need(function(){ if(!selFloat&&!selLift()) return; selSrc(selFloat); selFloat.warp=!selFloat.warp; render(); }); };
    $('sel-all').onclick=function(){ if(selFloat) selFloatCommit(); selMask=new Uint8Array(ROWS*COLS).fill(1); selStatus(); render(); };
    texts(); sync(); sinit();
    if(typeof window.plApplyLang==='function'){ var al=window.plApplyLang; window.plApplyLang=function(){ var v=al.apply(this,arguments); if(texts.l!==lang()){ texts(); ssync(); } return v; }; }
    var ss=window.selStatus; window.selStatus=function(){ ss(); var w=$('sel-warp'); if(w) w.classList.toggle('active',!!(selFloat&&selFloat.warp)); };
  }
  // shapes panel
  var SO=window.shapeOpt;
  function skeep(){ try{ localStorage.setItem('ptly_shape',JSON.stringify({s:activeShape,o:shapeOutlineOnly,c:SO.corner,r:SO.ring,l:SO.line,p:SO.pts,d:SO.depth,k:SO.check})); }catch(e){} }
  function icon(n){ var z=SH_TAP[n]||[1,1], S=SHAPES[n](20*z[0],20*z[1],{corner:25,ring:n==='chevron'?6:4,pts:n==='zigzag'?2:n==='wave'?1:(SH_PTS[n]||[0,0,0])[2],depth:SH_DEPTH[n]}), d=function(L){ return (L||[]).map(function(P){ return 'M'+P.map(function(p){ return ((p[0]-.5)*20*z[0]+10).toFixed(1)+' '+((p[1]-.5)*20*z[1]+10).toFixed(1); }).join('L')+'z'; }); };
    return '<svg viewBox="0 0 20 20" width="21" height="21" aria-hidden="true">'+(S.b&&S.b.length?'<path d="'+d(S.a).concat(d(S.b)).join('')+'"/>':d(S.a).map(function(x){ return '<path d="'+x+'"/>'; }).join(''))+'</svg>'; }
  function row(id,show,v){ var e=$(id); e.style.display=show?'':'none'; if(show){ e.querySelector('input').value=v; e.querySelector('output').textContent=v; } }
  function ssync(){
    var n=activeShape, o=shapeOpts(n), r=SH_PTS[n]; if(r){ var i=$('sh-pts').querySelector('input'); i.min=r[0]; i.max=r[1]; $('sh-pts').firstElementChild.textContent=tx(n==='polygon'?'o_sides':n==='flower'?'o_petals':n==='star'?'o_points':'o_waves'); }
    row('sh-corner',n==='rounded',o.corner); row('sh-pts',!!r,o.pts); row('sh-depth',!!SH_DEPTH[n],o.depth); row('sh-ring',SH_RING.indexOf(n)>=0,o.ring); row('sh-line',shapeOutlineOnly,SO.line);
    $('shape-list').querySelectorAll('button').forEach(function(b){ b.classList.toggle('active',b.dataset.shape===n); b.title=tx('s_'+b.dataset.shape); b.setAttribute('aria-label',b.title); }); $('shape-name').textContent=tx('s_'+n);
    document.querySelectorAll('.shape-mode-btn').forEach(function(b){ b.classList.toggle('active',(b.dataset.mode==='outline')===shapeOutlineOnly); });
    document.querySelectorAll('#sh-pat button').forEach(function(b){ b.classList.toggle('active',(b.dataset.v==='1')===SO.check); });
    $('sh-second').style.display=SO.check?'':'none'; if(SO.check) chips();
  }
  function chips(){ var P=activePalette(), h='<button data-c="" title="'+tx('empty')+'" aria-label="'+tx('empty')+'"><i class="no"></i></button>'; Array.from(workingPalette).forEach(function(i){ var c=P[i]; if(c&&i!==activeColorIdx) h+='<button data-c="'+i+'" title="'+String(c.code||i).replace(/"/g,'')+'"><i style="background:rgb('+c.r+','+c.g+','+c.b+')"></i></button>'; }); var e=$('sh-chips'); e.innerHTML=h;
    if(SO.second!==null&&!workingPalette.has(SO.second)) SO.second=null; e.querySelectorAll('button').forEach(function(b){ b.classList.toggle('active',(b.dataset.c===''?null:+b.dataset.c)===SO.second); }); }
  function sset(){ skeep(); ssync(); if(shapeActive) render(); }
  window.pseShape=ssync;
  function sinit(){
    try{ var o=JSON.parse(localStorage.getItem('ptly_shape')||'{}'), lim=function(v,a,b,d){ v=+v; return v>=a&&v<=b?v:d; }; if(SHAPES[o.s]) activeShape=o.s; shapeOutlineOnly=!!o.o; SO.corner=lim(o.c,5,50,25); SO.ring=lim(o.r,1,20,2); SO.line=lim(o.l,1,10,1); SO.check=!!o.k; for(var k in SH_PTS) SO.pts[k]=lim((o.p||{})[k],SH_PTS[k][0],SH_PTS[k][1],SH_PTS[k][2]); for(k in SH_DEPTH) SO.depth[k]=lim((o.d||{})[k],15,90,SH_DEPTH[k]); }catch(e){}
    $('shape-list').innerHTML=Object.keys(SHAPES).map(function(n){ return '<button type="button" class="shape-opt" data-shape="'+n+'">'+icon(n)+'</button>'; }).join('');
    $('shape-list').onclick=function(e){ var b=e.target.closest('button'); if(b){ activeShape=b.dataset.shape; sset(); } };
    document.querySelectorAll('.shape-mode-btn').forEach(function(b){ b.onclick=function(){ shapeOutlineOnly=b.dataset.mode==='outline'; sset(); }; });
    $('sh-pat').onclick=function(e){ var b=e.target.closest('button'); if(b){ SO.check=b.dataset.v==='1'; sset(); } };
    $('sh-chips').onclick=function(e){ var b=e.target.closest('button'); if(b){ SO.second=b.dataset.c===''?null:+b.dataset.c; sset(); } };
    [['sh-corner',function(v){ SO.corner=v; }],['sh-pts',function(v){ SO.pts[activeShape]=v; }],['sh-depth',function(v){ SO.depth[activeShape]=v; }],['sh-ring',function(v){ SO.ring=v; }],['sh-line',function(v){ SO.line=v; }]].forEach(function(x){ $(x[0]).querySelector('input').oninput=function(){ x[1](+this.value); this.parentNode.querySelector('output').textContent=this.value; skeep(); if(shapeActive) render(); }; });
    document.querySelectorAll('.shape-sym-btn,.st-btn-shape').forEach(function(b){ b.addEventListener('click',function(){ setTimeout(function(){ if(shapeActive) render(); },0); }); });
    ssync();
  }
  function need(f){ if(!selFloat&&(!selMask||!selCount())){ toast(tx('none')); return; } f(); selStatus(); }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init); else init();
