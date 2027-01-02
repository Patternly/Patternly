  var S=%%TEXTS%%;
  function lang(){ var l='en'; try{ l=String(localStorage.getItem('pl_lang')||document.documentElement.lang||'en').slice(0,2); }catch(e){} return S[l]?l:'en'; }
  try{ var T0=window.PL_I18N; if(T0) for(var l0 in S){ T0[l0]=T0[l0]||{}; T0[l0]['pdr.finish']=S[l0].name; } }catch(e){}
  function tx(k,v){ var s=S[lang()][k]||S.en[k]||k; if(v) for(var i in v) s=s.replace('{'+i+'}',v[i]); return s; }
  function $(i){ return document.getElementById(i); }
  function say(s){ if(typeof toast==='function') toast(s); }

  var LABS={}, mine=new Set(), on=false, mode='pick', base=null, last=null, down=null, brush=null, own=0;
  function labs(){ var k=currentBrand; if(!LABS[k]||LABS[k].length!==activePalette().length) LABS[k]=activePalette().map(function(c){ return lab(c.r,c.g,c.b); }); return LABS[k]; }
  function flat(){ var g=new Int16Array(ROWS*COLS), i=0; for(var r=0;r<ROWS;r++)for(var c=0;c<COLS;c++){ var v=grid[r][c]; g[i++]=(v===null||v===undefined)?-1:v; } return g; }
  function mask(){ return selMask&&selMask.length===ROWS*COLS&&selCount()?selMask:null; }
  function locked(){ if(typeof lyLockedNow==='function'&&lyLockedNow()){ say(tx('locked')); return true; } return false; }
  function usedAll(){ var u=new Set(); (typeof layers!=='undefined'&&layers.length?layers.map(function(l,i){ return i===activeLayerIdx?grid:l.grid; }):[grid]).forEach(function(G){ if(G) G.forEach(function(r){ r.forEach(function(v){ if(v!==null&&v!==undefined) u.add(v); }); }); }); return u; }
  // write the new colours back; stitch types stay as they are. The palette loses shades that are gone and gains the new ones.
  function write(g,before){
    var i=0; for(var r=0;r<ROWS;r++)for(var c=0;c<COLS;c++){ var v=g[i++]; if(v>=0) grid[r][c]=v; }
    var now=usedAll(), w=new Set(); workingPalette.forEach(function(k){ if(now.has(k)||!before.has(k)) w.add(k); }); now.forEach(function(k){ w.add(k); });
    now.forEach(function(k){ if(!before.has(k)) mine.add(k); }); workingPalette=w; render(); buildWorkingPalette(); if(typeof updateColourCount==='function') updateColourCount(); status();
    var add=[]; now.forEach(function(k){ if(!before.has(k)) add.push(k); }); if(add.length) show(add);
  }
  // new threads land at the end of the palette on the right: bring them into view and mark them for a moment
  function show(add){
    var it=getSortedPaletteItems(), el=document.querySelectorAll('#rp-pane-palette :is(.wp-swatch,.wp-list-item,.wp-compact-item)'), first=null;
    it.forEach(function(k,i){ if(add.indexOf(k)<0||!el[i]) return; el[i].classList.add('pfn-new'); first=first||el[i]; });
    if(first&&first.offsetParent){ first.scrollIntoView({block:'center'}); }
    setTimeout(function(){ document.querySelectorAll('.pfn-new').forEach(function(e){ e.classList.remove('pfn-new'); }); },3500);
  }

  // after an undo the threads these tools had added leave the palette again
  function prune(){ var now=usedAll(), c=0; mine.forEach(function(k){ if(!now.has(k)&&workingPalette.has(k)&&k!==activeColor){ workingPalette.delete(k); c++; } }); now.forEach(function(k){ if(!workingPalette.has(k)){ workingPalette.add(k); c++; } }); if(c){ buildWorkingPalette(); if(typeof updateColourCount==='function') updateColourCount(); } }
  // ---- v871: Finish is part of Plus (Cristian 2 Jan 2027). The Luca-S design team (Studio users with the Pattern Assistant) keeps it. ----
  var lock=false, asked=0, open_=false;
  function paid(){ if(open_||pjIsTeam()) return true; var a=lucasAuth()||{}; return !!(a.plus||window.__PL_STORE_PLUS__); }
  function badge(){ document.body.classList.toggle('pfn-free',!paid()); }
  function lockSet(){ lock=!paid(); badge(); $('pfn').classList.toggle('pfn-lock',lock); if(lock) lockFill(); return lock; }
  function pg(k){ var v=window.plT?plT('pg.'+k):''; return v&&v!=='pg.'+k?v:{trial:'Start your 2-week free trial',plans:'See plans',plansOnly:'See plans'}[k]||''; }
  function lockFill(){
    var a=lucasAuth()||{}, ok='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.500 4.500 4.500L19 7.500"/></svg>';
    $('pfn-plus').innerHTML='<h3>'+tx('p_t')+'</h3><p>'+tx('p_s')+'</p><ul>'+['p_1','p_2','p_3'].map(function(k){ return '<li>'+ok+'<span>'+tx(k)+'</span></li>'; }).join('')+'</ul>'+
      (a.trialUsed?'':'<button type="button" id="pfn-try">'+pg('trial')+'</button><p class="pfn-n">'+pg('note')+'</p>')+'<button type="button" id="pfn-plans">'+pg(a.trialUsed?'plansOnly':'plans')+'</button>'+(a.loggedIn?'':'<button type="button" id="pfn-in">'+tx('p_in')+'</button>');
    if($('pfn-try')) $('pfn-try').onclick=function(){ prStartTrial(); }; $('pfn-plans').onclick=function(){ openPricing(); }; if($('pfn-in')) $('pfn-in').onclick=function(){ acctOpenLogin(); };
  }
  // the page may not know yet that this person has Plus: ask the server before believing "no"; if it cannot be reached, do not block a payer
  function ask(){
    if(Date.now()-asked<4000) return; asked=Date.now();
    fetch(TRK_KITS_BASE.replace(/\/patterns$/,'')+'/whoami'+plSessQS(),{credentials:'include',cache:'no-store'}).then(function(r){ return r.ok?r.json():null; }).then(function(a){ if(a) window.__LUCAS_AUTH__=a; },function(){ open_=true; }).then(unlock);
  }
  function unlock(){ badge(); if(!shown()||!lock) return false; if(lockSet()) return false; enter(); return true; }
  function enter(){ mode='pick'; picLoad(COLS,ROWS); start(); adjEnd(); }
  window.pfnOn=function(){ return on; };
  window.pfnPaid=paid; window.pfnAsk=ask;   // v900: the photo window asks the same question
  window.pfnPlusNow=unlock;   // called when a subscription has just started (plusCheckNow)
  // true colours: every square filled, so shading can be judged from far away
  var oc=null;
  function solidOn(){ try{ return localStorage.getItem('ptly_solid')==='1'; }catch(e){ return false; } }   // v891: off until someone switches it on, Finish keeps the chosen stitch style
  function solid(){
    if(lock||!shown()||!$('pfn-solid').checked) return;
    var P=activePalette(); oc=oc||document.createElement('canvas'); oc.width=COLS; oc.height=ROWS; var x=oc.getContext('2d'), im=x.createImageData(COLS,ROWS), d=im.data, i=0;
    for(var r=0;r<ROWS;r++)for(var c=0;c<COLS;c++,i+=4){ var k=lyCellAt(r,c)[0], p=k===null||k===undefined?null:P[k]; if(p){ d[i]=p.r; d[i+1]=p.g; d[i+2]=p.b; d[i+3]=255; } }
    x.putImageData(im,0,0); ctx.save(); ctx.imageSmoothingEnabled=false; ctx.drawImage(oc,0,0,COLS*CELL,ROWS*CELL);
    var px=canvas.getBoundingClientRect().width/COLS;
    if(px>=7&&!window._vdHideGrid){ ctx.strokeStyle='rgba(0,0,0,.22)'; ctx.lineWidth=CELL/px; ctx.beginPath(); for(c=0;c<=COLS;c++){ ctx.moveTo(c*CELL,0); ctx.lineTo(c*CELL,ROWS*CELL); } for(r=0;r<=ROWS;r++){ ctx.moveTo(0,r*CELL); ctx.lineTo(COLS*CELL,r*CELL); } ctx.stroke(); }
    ctx.restore(); drawBackstitches(ctx,CELL); drawKnots(ctx,CELL);
  }

  // ---- choosing an object ----
  function apply(m,how){
    var b=base, o=new Uint8Array(ROWS*COLS), i;
    for(i=0;i<o.length;i++) o[i]=how==='add'?((b&&b[i])||m[i]?1:0):how==='less'?(b&&b[i]&&!m[i]?1:0):m[i];
    selMask=o; if(!selCount()) selMask=null; adjEnd(); render(); status();
  }
  // ---- v899: draw around the object by hand (Cristian 2 Jan: "i want option here to draw around the object"); exactly what is inside the line is selected ----
  var hand=false; try{ hand=localStorage.getItem('ptly_hand')==='1'; }catch(e){}
  function handPaint(){ document.querySelectorAll('#pfn [data-h]').forEach(function(b){ var o=(b.getAttribute('data-h')==='1')===hand; b.classList.toggle('active',o); b.setAttribute('aria-pressed',o); }); }
  function cellF(e){ var t=(e.touches&&e.touches[0])||(e.changedTouches&&e.changedTouches[0])||e, b=canvas.getBoundingClientRect(); return [(t.clientX-b.left)/b.width*COLS,(t.clientY-b.top)/b.height*ROWS]; }
  function loopMask(P){ // squares whose middle lies inside the closed line
    var m=new Uint8Array(ROWS*COLS), n=P.length; for(var r=0;r<ROWS;r++){ var y=r+.5, X=[]; for(var i=0,j=n-1;i<n;j=i++){ var a=P[i], b=P[j]; if((a[1]>y)!==(b[1]>y)) X.push((b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0]); } X.sort(function(a,b){ return a-b; });
      for(i=0;i+1<X.length;i+=2) for(var c=Math.max(0,Math.ceil(X[i]-.5));c<=Math.min(COLS-1,Math.floor(X[i+1]-.5));c++) m[r*COLS+c]=1; } return m;
  }
  function grow(m,v){ for(var k=Math.abs(v);k>0;k--){ var o=m.slice(); for(var i=0;i<m.length;i++){ var x=i%COLS, t=v>0?1:0; if(!!m[i]===!!t) continue; if((x&&!!m[i-1]===!!t)||(x<COLS-1&&!!m[i+1]===!!t)||(i>=COLS&&!!m[i-COLS]===!!t)||(i<m.length-COLS&&!!m[i+COLS]===!!t)) o[i]=t; } m=o; } return m; }
  function loopLine(){ // the line while it is being drawn
    var P=down&&down.loop; if(!P||P.length<2) return; var px=canvas.getBoundingClientRect().width/(COLS*CELL); ctx.save(); ctx.lineJoin=ctx.lineCap='round'; [['rgba(255,255,255,.95)',4.5],['#8B1A2B',2.2]].forEach(function(q){ ctx.strokeStyle=q[0]; ctx.lineWidth=q[1]/px; ctx.beginPath(); P.forEach(function(a,i){ ctx[i?'lineTo':'moveTo'](a[0]*CELL,a[1]*CELL); }); ctx.stroke(); }); ctx.restore();
  }
  function run(){
    if(!last) return; var v=+$('pfn-size').value;
    if(last.loop){ apply(grow(last.loop,v),last.how); return; }
    if(last.box) apply(boxObject(last.g,COLS,ROWS,labs(),last.box[0],last.box[1],last.box[2],last.box[3],v*0.45),last.how);
    else apply(tapMask(last.t,COLS,ROWS,last.lim*Math.pow(1.16,v)),last.how);
  }
  function choose(a,b){
    var how=mode==='pick'?'new':mode, g=flat(), L=labs();
    base=mask()?selMask.slice():null; if(how==='less'&&!base){ say(tx('none')); return; }
    $('pfn-size').value=0;
    var x0=Math.min(a.c,b.c),x1=Math.max(a.c,b.c),y0=Math.min(a.r,b.r),y1=Math.max(a.r,b.r);
    if(x1-x0>=3&&y1-y0>=3) last={g:g,box:[x0,y0,x1,y1],how:how};
    else { if(g[a.r*COLS+a.c]<0){ last=null; if(how==='new'){ selMask=null; render(); status(); } return; }
      var t=tapOrder(g,COLS,ROWS,L,a.c,a.r), lim=tapLimit(t,COLS,ROWS); if(how!=='new') lim=Math.min(lim,9); last={t:t,lim:lim,how:how}; }
    run();
  }

  // ---- colour and detail sliders: everything is worked out from the object as it was, so they can go back and forth; one undo ----
  var adj=null, due=0, ADJ=['bri','rich','con','warm','det'];
  function adjVals(){ // the number (or the colour) at the end of every row
    ADJ.forEach(function(k){ var v=+$('pfn-'+k).value; $('pfn-'+k+'-v').textContent=(v>0?'+':'')+v; }); $('pfn-hue-v').style.background=mask()?cusp()[Math.floor($('pfn-hue').value/3)%120][2]:'transparent';
  }
  function adjEnd(){ adj=null; bk=null; if($('pfn-hue')) adjSet(); }
  function adjSet(){ // sliders back to where the object is now
    var m=mask(), h=m?mainHue(counts(flat(),m),labs()):{h:0}; $('pfn-hue').value=Math.round(h.h); ADJ.forEach(function(k){ $('pfn-'+k).value=0; }); adjVals(); $('pfn-hue').dataset.at=$('pfn-hue').value; $('pfn-reset').disabled=true;
  }
  function adjRun(done){
    var m=mask(); if(!m) return; if(!adj&&locked()){ adjSet(); return; }
    var hv=+$('pfn-hue').value, set={hue:Math.abs(hv-$('pfn-hue').dataset.at)<4?null:hv,det:0}; ADJ.forEach(function(k){ set[k]=$('pfn-'+k).value/20; }); adjVals();
    if(!adj){ bk=null; var g0=flat(); adj={g:g0,u:usedAll(),m:m.slice(),pic:picFor(g0,COLS,ROWS,labs())}; saveState('Adjust object'); }
    var inC={}; adj.u.forEach(function(k){ inC[k]=1; });
    var g=adjust(adj.g,adj.m,COLS,ROWS,labs(),inC,set,adj.pic), i=0; for(var r=0;r<ROWS;r++)for(var c=0;c<COLS;c++){ var v=g[i++]; if(v>=0) grid[r][c]=v; }
    $('pfn-reset').disabled=false;
    if(done){ var a=adj; write(g,a.u); prune(); adj=a; } else render();
  }
  function adjust_(done){ cancelAnimationFrame(due); if(done) adjRun(true); else due=requestAnimationFrame(function(){ adjRun(false); }); }

  // ---- v894: automatic backstitch (Cristian 2 Jan: "choose area and add backstitch automatically") ----
  // the lines stay adjustable while the same object is selected: detail, thread and strands redraw them, all one undo step
  var bk=null, BO={d:false,n:4,c:'auto',s:1}, bdue=0; try{ var b0=JSON.parse(localStorage.getItem('ptly_bk')||'{}'); BO={d:!!b0.d,n:Math.min(10,Math.max(1,b0.n|0||4)),c:b0.c==='own'?'own':'auto',s:b0.s===2?2:1}; }catch(e){}
  function bkRun(){
    var m=mask(), L=labs(), g=flat(); if(!m){ say(tx('first')); return; }
    if(!bk){ if(locked()) return; }
    var ci=BO.c==='own'?activeColor:darkest(counts(g,m),L); if(ci===null||ci===undefined){ say(tx(BO.c==='own'?'pick':'empty')); return; }
    var N=backLines(g,m,COLS,ROWS,L,BO.d?BO.n:0), base=bk?bk.base:lines.slice(), k=function(l){ return [Math.min(l.x1,l.x2),Math.min(l.y1,l.y2),Math.max(l.x1,l.x2),Math.max(l.y1,l.y2),(l.x2-l.x1)*(l.y2-l.y1)<0].join(); }, had={};
    base.forEach(function(l){ if(l.type==='halfback') had[k(l)]=1; }); N=N.map(function(q){ return {x1:q[0],y1:q[1],x2:q[2],y2:q[3],ci:ci,type:'halfback',strands:BO.s}; }).filter(function(l){ return !had[k(l)]; });
    if(!bk){ if(!N.length){ say(tx('b_same')); return; } saveState('Backstitch'); bk={base:base}; }
    lines.splice.apply(lines,[0,lines.length].concat(base)); N.forEach(function(l){ lines.push(l); });
    if(!workingPalette.has(ci)){ workingPalette.add(ci); buildWorkingPalette(); } render(); status();
  }
  function bkLive(){ bkPaint(); try{ localStorage.setItem('ptly_bk',JSON.stringify(BO)); }catch(e){} if(bk){ cancelAnimationFrame(bdue); bdue=requestAnimationFrame(bkRun); } }
  function bkMine(m){ var t=function(x,y){ for(var r=Math.ceil(y)-1;r<=Math.floor(y);r++)for(var c=Math.ceil(x)-1;c<=Math.floor(x);c++) if(r>=0&&c>=0&&r<ROWS&&c<COLS&&m[r*COLS+c]) return true; return false; }; return lines.filter(function(l){ return l.type==='halfback'&&t(l.x1,l.y1)&&t(l.x2,l.y2); }); }
  function bkOff(){
    var m=mask(); if(!m){ say(tx('first')); return; } if(locked()) return; var s=new Set(bkMine(m)); if(!s.size){ say(tx('b_none')); return; }
    bk=null; saveState('Remove backstitch'); var k=lines.filter(function(l){ return !s.has(l); }); lines.length=0; k.forEach(function(l){ lines.push(l); }); render(); status();
  }
  function bkPaint(){
    document.querySelectorAll('#pfn [data-b]').forEach(function(b){ var v=b.getAttribute('data-b'), o=v==='d0'?!BO.d:v==='d1'?BO.d:v==='auto'||v==='own'?BO.c===v:BO.s===+v.slice(1); b.classList.toggle('active',o); b.setAttribute('aria-pressed',o); });
    $('pfn-bn').value=BO.n; $('pfn-bnv').textContent=BO.n; $('pfn-bnr').style.display=BO.d?'':'none';
  }

  // ---- actions ----
  function doTidy(m,max,quiet){
    var g=flat(), u=usedAll(), n=tidy(g,COLS,ROWS,labs(),m,max,$('pfn-keep').checked);
    if(!n){ if(!quiet) say(tx('clean')); return 0; }
    if(!quiet) saveState('Tidy'); write(g,u); adjEnd(); if(!quiet) say(tx('tidied',{n:n.toLocaleString()})); return n;
  }
  function doMap(kind){
    var m=mask(); if(!m){ say(tx('first')); return; } if(locked()) return;
    var L=labs(), g=flat(), h=counts(g,m); if(!Object.keys(h).length){ say(tx('empty')); return; }
    if(kind==='to'&&(activeColor===null||activeColor===undefined)){ say(tx('pick')); return; }
    var u=usedAll(), inC={}; u.forEach(function(k){ inC[k]=1; });
    var all=L.map(function(_,i){ return i; }), K=Object.keys(h), tot=0, n=0, o, k, f;
    K.forEach(function(q){ tot+=h[q]; });
    // one click has to be seen: a bigger step when too few stitches would change
    for(k=1;k<=4;k++){ o=remap(h,L,kind,kind==='to'?activeColor:null,all,inC,k); f=0; K.forEach(function(q){ if(o[q]!==+q) f+=h[q]; }); if(kind==='to'||f>=tot*0.25) break; }
    for(var i=0;i<g.length;i++) if(m[i]&&g[i]>=0&&o[g[i]]!==g[i]){ g[i]=o[g[i]]; n++; }
    if(!n){ say(tx('same')); return; }
    saveState('Recolour object'); write(g,u); adjEnd();
  }
  function doMerge(){
    if(locked()) return; var m=mask(), g=flat(), L=labs(), p=closest(counts(g,m),L); if(!p){ say(tx('one')); return; }
    var u=usedAll(); saveState('Merge shades'); for(var i=0;i<g.length;i++) if((!m||m[i])&&g[i]===p[0]) g[i]=p[1]; write(g,u); adjEnd();
    say(tx('merged',{a:colourShortCode(p[0]),b:colourShortCode(p[1])}));
  }

  // ---- pointer: only while the Finish panel is open ----
  function live(){ return on&&!lock&&activeTool==='select'&&document.body.classList.contains('pdd-on'); }
  function dab(cell){
    var R=+$('pfn-bs').value, m=new Uint8Array(ROWS*COLS);   // v886 (Cristian 2 Jan: "this does not do anything"): it cleans where you paint, a selected object no longer limits it
    for(var y=Math.max(0,cell.r-R);y<=Math.min(ROWS-1,cell.r+R);y++)for(var x=Math.max(0,cell.c-R);x<=Math.min(COLS-1,cell.c+R);x++){ var i=y*COLS+x; if((x-cell.c)*(x-cell.c)+(y-cell.r)*(y-cell.r)<=(R+.5)*(R+.5)) m[i]=1; }
    if(!brush.saved){ saveState('Tidy brush'); brush.saved=true; }
    brush.n+=doTidy(m,+$('pfn-max').value,true);
  }
  function stop(e){ e.preventDefault(); e.stopImmediatePropagation(); }
  function pt(e){ return selCellAt(e); }
  function press(e){
    if(e.target!==canvas||!live()||selFloat) return;
    if(e.touches?e.touches.length>1:e.button!==0){ return; }
    stop(e); var c=pt(e);
    if(mode==='brush'){ if(locked()) return; brush={saved:false,n:0}; down={brush:1}; dab(c); return; }
    if(hand){ down={a:c,loop:[cellF(e)]}; return; }
    down={a:c}; selMode='rect'; selDrag={a:c,b:c}; render();
  }
  function move(e){
    ring(e); if(!down||!live()) return; stop(e); if(down.loop){ var q=cellF(e), l=down.loop[down.loop.length-1]; if(Math.abs(q[0]-l[0])+Math.abs(q[1]-l[1])>.4){ down.loop.push(q); cancelAnimationFrame(down.f); down.f=requestAnimationFrame(render); } return; }
    var c=pt(e);
    if(down.brush){ if(down.k!==c.r+'_'+c.c){ down.k=c.r+'_'+c.c; dab(c); } return; }
    if(selDrag&&(selDrag.b.r!==c.r||selDrag.b.c!==c.c)){ selDrag.b=c; render(); }
  }
  function lift(e){
    if(!down) return; var d=down; down=null; stop(e);
    if(d.brush){ if(brush.saved&&!brush.n){ undoStack.pop(); say(tx('clean')); } brush=null; return; }
    if(d.loop){ cancelAnimationFrame(d.f); var M=loopMask(d.loop), n=0; M.forEach(function(v){ n+=v; }); if(n<6){ choose(d.a,d.a); return; }   // hardly moved: a tap
      var how=mode==='pick'?'new':mode; base=mask()?selMask.slice():null; if(how==='less'&&!base){ render(); say(tx('none')); return; } $('pfn-size').value=0; last={loop:M,how:how}; run(); return; }
    var q=selDrag; selDrag=null; if(q) choose(q.a,q.b);
  }
  function ring(e){
    var r=$('pfn-ring'); if(!r) return; if(!live()||mode!=='brush'||e.target!==canvas||e.touches){ r.style.display='none'; return; }
    var b=canvas.getBoundingClientRect(), d=(2*$('pfn-bs').value+1)*b.width/COLS; r.style.cssText='display:block;width:'+d+'px;height:'+d+'px;left:'+e.clientX+'px;top:'+e.clientY+'px';
  }

  // ---- panel ----
  function status(){
    if(!$('pfn-info')) return; var m=mask(), g=m?flat():null, k=Object.keys(counts(g||flat(),m)).length;
    $('pfn-info').textContent=m?tx('info',{n:selCount().toLocaleString(),k:k}):tx((hand&&mode!=='brush'?'hand_':'hint_')+mode);
    $('pfn-shades').textContent=tx(m?'shades':'shadesall',{k:k}); $('pfn-tidyb').textContent=tx(m?'tidyin':'tidyall');
    $('pfn-bk').disabled=!m; $('pfn-bkx').disabled=!m; $('pfn-bkn').textContent=tx(!m?'first':bk?'b_live':'b_note');
    phPaint(); $('pfn-size').disabled=!last||!m; $('pfn-clear').disabled=!m; $('pfn-move').disabled=!m;
    ['pfn-to','pfn-hue'].concat(ADJ.map(function(k){ return 'pfn-'+k; })).forEach(function(i){ $(i).disabled=!m; }); $('pfn-adjn').textContent=tx(m?'a_note':'first');
    var c=activeColor!=null?activePalette()[activeColor]:null; $('pfn-swatch').style.background=c?colourHex(activeColor):'transparent'; $('pfn-code').textContent=c?colourLabel(activeColor):tx('pick');
    document.querySelectorAll('#pfn [data-m]').forEach(function(b){ b.classList.toggle('active',b.getAttribute('data-m')===mode); b.setAttribute('aria-pressed',b.getAttribute('data-m')===mode); });
  }
  function set(m){ mode=m; if(!live()) start(); status(); }
  function start(){ on=true; own=1; setActiveTool('select',{noDrawer:true}); own=0; ['tools-drawer','adjust-drawer','view-drawer'].forEach(function(i){ var e=$(i); if(e) e.classList.remove('open'); }); canvas.style.cursor='crosshair'; status(); render(); }
  function quit(){ if(!on) return; on=false; mode='pick'; down=null; last=null; adj=null; var r=$('pfn-ring'); if(r) r.style.display='none'; if(activeTool==='select'){ selClear(); setActiveTool('draw',{noDrawer:true}); render(); } }
  var AIC={hue:'<path d="M12 3a9 9 0 1 0 0 18c1.400 0 2-.9 2-1.900 0-1.300-1-1.600-1-2.700 0-.8.700-1.400 1.600-1.400H17a4 4 0 0 0 4-4c0-4.500-4-8-9-8z"/><path d="M7.500 12h.01M9.500 7.800h.01M14.500 7.500h.01"/>',bri:'<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600 7 7M17 17l1.400 1.400M18.400 5.600 17 7M7 17l-1.400 1.400"/>',
    rich:'<path d="M12 3.500s6 6.200 6 10.500a6 6 0 0 1-12 0c0-4.300 6-10.500 6-10.500z"/>',con:'<circle cx="12" cy="12" r="8.500"/><path d="M12 3.500v17a8.500 8.500 0 0 0 0-17z" fill="currentColor"/>',warm:'<path d="M14 14.500V5a2 2 0 1 0-4 0v9.500a4 4 0 1 0 4 0z"/><path d="M12 9v8"/>',det:'<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M4 9.300h16M4 14.700h16M9.300 4v16M14.700 4v16"/>'};
  function html(){
    var b=function(i,k){ return '<button type="button" id="'+i+'">'+tx(k)+'</button>'; }, bs=function(v,k){ return '<button type="button" data-b="'+v+'">'+tx(k)+'</button>'; }, seg=function(k){ return '<button type="button" data-m="'+k+'">'+tx('m_'+k)+'</button>'; };
    return '<div class="pfn-s" id="pfn-plus"></div><div class="pfn-s"><h3>'+tx('t1')+'</h3><div class="pax-seg">'+seg('pick')+seg('add')+seg('less')+'</div><div class="pax-seg pfn-g"><button type="button" data-h="0">'+tx('h_box')+'</button><button type="button" data-h="1">'+tx('h_draw')+'</button></div><p id="pfn-info" aria-live="polite"></p>'+
      '<label class="pfn-r"><span>'+tx('smaller')+'</span><input type="range" id="pfn-size" min="-5" max="5" step="1" value="0" aria-label="'+tx('size')+'"><span>'+tx('larger')+'</span></label><div class="pfn-2">'+b('pfn-clear','clear')+b('pfn-move','movec')+'</div><label class="pfn-k pfn-l"><span>'+tx('solid')+'</span><span class="switch"><input type="checkbox" id="pfn-solid"'+(solidOn()?' checked':'')+'><span class="slider"></span></span></label></div>'+
      '<div class="pfn-s"><h3>'+tx('t4')+'</h3><p id="pfn-adjn"></p>'+['hue'].concat(ADJ).map(function(k){
        return '<div class="pfn-a"><label for="pfn-'+k+'"><svg viewBox="0 0 24 24" aria-hidden="true">'+AIC[k]+'</svg>'+tx('a_'+k)+'</label>'+(k==='hue'?'<i id="pfn-hue-v"></i>':'<output id="pfn-'+k+'-v">0</output>')+'<input type="range" id="pfn-'+k+'" '+(k==='hue'?'min="0" max="359"':'min="-100" max="100"')+' step="1" value="0"></div>'; }).join('')+b('pfn-reset','a_reset')+'</div>'+
      '<div class="pfn-s" id="pfn-ph"><h3>'+tx('t6')+'</h3><p id="pfn-phn"></p><div id="pfn-phs"></div><button type="button" id="pfn-phb" class="pfn-w"></button></div>'+
      '<div class="pfn-s"><h3>'+tx('t2')+'</h3><div class="pfn-c"><i id="pfn-swatch"></i><span id="pfn-code"></span>'+b('pfn-to','recolour')+'</div><p>'+tx('recn')+'</p>'+
      '<div class="pfn-c pfn-g"><span id="pfn-shades"></span>'+b('pfn-merge','merge')+'</div></div>'+
      '<div class="pfn-s"><h3>'+tx('t5')+'</h3><p id="pfn-bkn"></p><div class="pax-seg">'+bs('d0','b_out')+bs('d1','b_det')+'</div><label class="pfn-r" id="pfn-bnr"><span>'+tx('a_det')+'</span><input type="range" id="pfn-bn" min="1" max="10"><output id="pfn-bnv"></output></label>'+
      '<div class="pax-seg pfn-g">'+bs('auto','b_auto')+bs('own','b_own')+'</div><div class="pax-seg pfn-g">'+bs('s1','b_s1')+bs('s2','b_s2')+'</div><div class="pfn-2 pfn-g">'+b('pfn-bk','b_add')+b('pfn-bkx','b_rem')+'</div></div>'+
      '<div class="pfn-s"><h3>'+tx('t3')+'</h3><label class="pfn-r"><span>'+tx('upto')+'</span><input type="range" id="pfn-max" min="1" max="8" value="2"><output id="pfn-maxv">2</output></label>'+
      '<label class="pfn-k"><span>'+tx('keep')+'</span><span class="switch"><input type="checkbox" id="pfn-keep" checked><span class="slider"></span></span></label><button type="button" id="pfn-tidyb" class="pfn-w"></button>'+
      '<div class="pfn-c pfn-g"><button type="button" data-m="brush" class="pfn-w">'+tx('m_brush')+'</button></div><label class="pfn-r"><span>'+tx('bsize')+'</span><input type="range" id="pfn-bs" min="1" max="10" value="3"><output id="pfn-bsv">3</output></label></div>';
  }
  // ---- v901: an object, or the whole design, once more from the photo with its own style, detail and shading (Cristian 2 Jan: "by area or whole design") ----
  var ph={clean:1,fresh:0,dither:2}, phb=0;
  function phPaint(){
    var has=!!(uploadedImg&&window.plaFromPhoto), b=$('pfn-phb'); if(!b) return; $('pfn-phn').textContent=tx(has?'f_n':'f_nop'); $('pfn-phs').style.display=b.style.display=has?'':'none'; b.textContent=phb?tx('f_busy'):tx(mask()?'f_obj':'f_all'); b.disabled=!!phb;
  }
  function phFill(){ if(!window.plaThree) return; $('pfn-phs').innerHTML=plaThree('pfn-ph',ph); ['fresh','clean','dither'].forEach(function(k){ $('pfn-ph-'+k).onchange=function(){ ph[k]=+this.value; }; }); $('pfn-phb').onclick=phRun; }
  function phRun(){
    if(phb||locked()) return; var m=mask()?selMask.slice():null, g0=flat(), u=usedAll(), P=activePalette(), used=[]; u.forEach(function(k){ if(P[k]&&!P[k].blend) used.push(k); }); if(!used.length) return;
    phb=1; phPaint();
    plaFromPhoto(ph,used,function(g){ phb=0; phPaint(); var i, n=0, now=flat(); if(!g||now.length!==g0.length){ say(tx('f_err')); return; } for(i=0;i<now.length;i++) if(now[i]!==g0[i]){ say(tx('f_err')); return; }   // the chart was changed meanwhile
      for(i=0;i<g.length;i++){ if(g[i]<0||(m?!m[i]:g0[i]<0)) g[i]=g0[i]; if(g[i]!==g0[i]) n++; } if(!n){ say(tx('same')); return; } saveState('From the photo'); write(g,u); adjEnd(); say(tx('f_done',{n:n.toLocaleString()})); });
  }
  function fill(){
    var p=$('pfn'); if(!p) return; var keep={}; ['pfn-max','pfn-bs'].forEach(function(i){ if($(i)) keep[i]=$(i).value; }); p.innerHTML=html(); for(var i in keep){ $(i).value=keep[i]; $(i+'v').textContent=keep[i]; } p._l=lang();
    p.querySelectorAll('[data-m]').forEach(function(b){ b.onclick=function(){ var k=b.getAttribute('data-m'); set(k==='brush'&&mode==='brush'?'pick':k); }; });
    p.querySelectorAll('[data-h]').forEach(function(b){ b.onclick=function(){ hand=b.getAttribute('data-h')==='1'; try{ localStorage.setItem('ptly_hand',hand?'1':''); }catch(e){} if(mode==='brush') set('pick'); handPaint(); status(); }; }); handPaint();
    $('pfn-size').oninput=run; $('pfn-solid').onchange=function(){ try{ localStorage.setItem('ptly_solid',this.checked?'1':''); }catch(e){} render(); }; $('pfn-clear').onclick=function(){ last=null; base=null; selMask=null; adjEnd(); render(); status(); };
    $('pfn-move').onclick=function(){ var m=selMask; on=false; if(window.pdrOpen) pdrOpen(''); setActiveTool('select'); selMask=m; selStatus(); render(); };
    $('pfn-bk').onclick=bkRun; $('pfn-bkx').onclick=bkOff; $('pfn-bn').oninput=function(){ BO.n=+this.value; bkLive(); };
    p.querySelectorAll('[data-b]').forEach(function(b){ b.onclick=function(){ var v=b.getAttribute('data-b'); if(v==='d0'||v==='d1') BO.d=v==='d1'; else if(v==='auto'||v==='own') BO.c=v; else BO.s=+v.slice(1); bkLive(); }; }); bkPaint();
    $('pfn-to').onclick=function(){ doMap('to'); };
    ['hue'].concat(ADJ).forEach(function(k){ var e=$('pfn-'+k); e.oninput=function(){ adjust_(false); }; e.onchange=function(){ adjust_(true); };
      e.onkeydown=function(v){ var z=(v.key||'').toLowerCase(); if((v.ctrlKey||v.metaKey)&&(z==='z'||z==='y')){ v.preventDefault(); v.stopPropagation(); (z==='y'||v.shiftKey?doRedo:doUndo)(); } }; });
    $('pfn-reset').onclick=function(){ $('pfn-hue').value=$('pfn-hue').dataset.at; ADJ.forEach(function(k){ $('pfn-'+k).value=0; }); adjVals(); if(adj) adjust_(true); this.disabled=true; };
    $('pfn-hue').style.setProperty('--hues','linear-gradient(90deg,'+cusp().filter(function(_,i){ return i%5===0; }).concat([cusp()[0]]).map(function(c){ return c[2]; }).join(',')+')'); adjSet();
    phFill(); $('pfn-merge').onclick=doMerge; $('pfn-tidyb').onclick=function(){ if(!locked()) doTidy(mask(),+$('pfn-max').value); };
    ['pfn-max','pfn-bs'].forEach(function(i){ $(i).oninput=function(){ $(i+'v').textContent=this.value; }; });
    status(); lockSet();
  }
  function shown(){ var sb=$('sidebar'); return document.body.classList.contains('pdd-on')&&document.body.classList.contains('pdr-open')&&sb&&sb.getAttribute('data-pdr-g')==='finish'; }
  var was=false;
  function watch(){ var s=shown(); if(s===was) return; was=s; if(s){ if($('pfn')._l!==lang()) fill(); if(lockSet()) ask(); else enter(); } else { quit(); render(); } }
  function init(){
    var sb=$('sidebar'); if(!sb) return;
    var p=document.createElement('div'); p.id='pfn'; p.setAttribute('data-pdr','finish'); sb.appendChild(p); fill();
    var r=document.createElement('div'); r.id='pfn-ring'; document.body.appendChild(r);
    window.addEventListener('focus',function(){ if(lock&&shown()) ask(); }); setInterval(unlock,1500);
    var o=new MutationObserver(watch); o.observe(document.body,{attributes:true,attributeFilter:['class']}); o.observe(sb,{attributes:true,attributeFilter:['data-pdr-g']});
    [['mousedown',press],['touchstart',press],['mousemove',move],['touchmove',move],['mouseup',lift],['touchend',lift]].forEach(function(x){ document.addEventListener(x[0],x[1],{capture:true,passive:false}); });
    var dr=window.drawSelectionOverlay; window.drawSelectionOverlay=function(){ try{ solid(); }catch(e){} if(down&&down.loop&&on){ var z=dr.apply(this,arguments); loopLine(); return z; } if(bk&&on&&!selDrag) return; /* new backstitch: the blue line would hide it */ return dr.apply(this,arguments); };
    var st=window.setActiveTool; window.setActiveTool=function(t,o){ if(on&&!own&&t!=='pan'){ on=false; down=null; $('pfn-ring').style.display='none'; if(shown()&&window.pdrOpen) pdrOpen(''); } return st.apply(this,arguments); };
    var ac=window.setActiveColor; window.setActiveColor=function(){ var v=ac.apply(this,arguments); if(on){ status(); if(bk&&BO.c==='own') bkLive(); } return v; };
    ['doUndo','doRedo','pjLoadIntoEditor'].forEach(function(n){ var f=window[n]; if(typeof f==='function') window[n]=function(){ var v=f.apply(this,arguments); if(n==='pjLoadIntoEditor'){ last=null; base=null; } if((n==='doUndo'||n==='doRedo')&&mine.size) setTimeout(prune,0); if(on) setTimeout(function(){ adjEnd(); status(); },0); return v; }; });
    if(typeof window.plApplyLang==='function'){ var al=window.plApplyLang; window.plApplyLang=function(){ var v=al.apply(this,arguments); if($('pfn')._l!==lang()) fill(); return v; }; }
  }
  window.pfnCore={tidy:tidy,counts:counts,closest:closest,remap:remap,adjust:adjust,mainHue:mainHue};
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',function(){ setTimeout(init,0); }); else setTimeout(init,0);
