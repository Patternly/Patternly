(function(){
  var $=function(i){ return document.getElementById(i); }, KEY='ptly_text_last', FAV='ptly_text_fav', PL='ptly_texts';
  try{ var I=window.PTX_I18N, T=window.PL_I18N; for(var l in I){ T[l]=T[l]||{}; for(var k in I[l]) T[l][k]=I[l][k]; } }catch(e){}
  function tx(k){ var s=window.plT?plT('ptx.'+k):null; return !s||s==='ptx.'+k?(window.PTX_I18N.en['ptx.'+k]||k):s; }
  function esc(s){ return String(s).replace(/[&<>"]/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
  function sv(p,w){ return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+(w||1.8)+'" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>'; }
  function css(ci){ var c=activePalette()[ci]||{r:139,g:26,b:43}; return 'rgb('+c.r+','+c.g+','+c.b+')'; }
  function phone(){ return !document.body.classList.contains('pdd-on'); }
  var BASE={t:'',f:'t:Playfair Display',h:14,th:0,b:0,i:0,u:0,ls:0,lh:0,al:'c',an:0,sh:'',sa:50,st:'full',sd:1,fx:{},au:1};
  var S=Object.assign({},BASE,{fx:{}}), fav=[], root, built=false, on=false, M=null, R=0, C=0, lift=null, page='', cat='all', open={}, pick='', seq=0, okFont='';
  try{ var s0=JSON.parse(localStorage.getItem(KEY)||'{}'); if(s0.f&&PTX.font(s0.f).id===s0.f) S.f=s0.f; if(s0.h) S.h=s0.h; }catch(e){}
  try{ fav=JSON.parse(localStorage.getItem(FAV)||'[]')||[]; }catch(e){ fav=[]; }
  function ci(){ if(typeof activeColorIdx!=='undefined'&&activeColorIdx!=null&&activePalette()[activeColorIdx]) return activeColorIdx; var a=used(); return a.length?a[0]:PTX.near({r:139,g:26,b:43}); }
  function used(){ try{ return getSortedPaletteItems(); }catch(e){ return Array.from(workingPalette); } }
  function full(o){ return Object.assign({},S,{ci:S.ci!=null?S.ci:ci()},o||{}); }
  // ---------- looks in one click
  var LOOKS=[['plain',{}],['ol',{ol:{n:1}}],['sh',{sh:{x:1,y:1}}],['gr',{gr:{n:4,d:'v'}}],['ex',{ex:{n:3}}],['lc',{lc:{}}],['hol',{ol:{n:1,o:1}}],['il',{il:{}}],['tx',{tx:{d:'cross'},ol:{n:1}}],['fr',{fr:{d:'double',p:3}}],['bg',{fr:{d:'round',p:3},bg:{p:3}}],['arc',{},'arc']];
  var BSOK={plain:1,lc:1,fr:1,bg:1,arc:1}, FX=['ol','sh','ex','gr','lc','tx','il','be','fr','bg'], BSFX={lc:1,fr:1,bg:1}, FD={ol:{n:1},sh:{x:1,y:1},ex:{n:3},gr:{n:4,d:'v'},lc:{},tx:{d:'stripe'},il:{},be:{},fr:{d:'line',p:2},bg:{p:2}};
  var SHP=['','arc','wave','bulge','rise','climb'], SIC={'':'M4 12h16',arc:'M4 16c3-9 13-9 16 0',wave:'M3 12c3-6 6-6 9 0s6 6 9 0',bulge:'M4 9c5-4 11-4 16 0M4 15c5 4 11 4 16 0',rise:'M4 11l16-6M4 14l16 5',climb:'M4 17L20 7'};
  // ---------- drawing a result into a canvas
  var spr={}, tints={};
  function tint(c,half,n){ // the same realistic stitch as in the pattern
    var key=c+(half||'')+n; if(tints[key]) return tints[key]; var im=half?_stArm:_stImg, ok=half?_stArmReady:_stReady; if(!im||!ok) return null;
    var z=document.createElement('canvas'), x=z.getContext('2d'), m=Math.round(n*1.222); z.width=z.height=m; x.imageSmoothingQuality='high'; if(half==='half_tl'){ x.translate(m,0); x.scale(-1,1); } x.drawImage(im,0,0,m,m);
    var d=x.getImageData(0,0,m,m), p=d.data, q=activePalette()[c]||{r:139,g:26,b:43}, lum=(.299*q.r+.587*q.g+.114*q.b)/255, low=Math.max(0,lum-.72)/.28*.11, hi=.6-.26*lum;
    for(var j=0;j<p.length;j+=4){ if(!p[j+3]) continue; var v=(p[j]-128)/128+.03-low, k; if(v<0){ k=1+v*.95; p[j]=q.r*k; p[j+1]=q.g*k; p[j+2]=q.b*k; } else { k=v*hi; p[j]=q.r+(255-q.r)*k; p[j+1]=q.g+(255-q.g)*k; p[j+2]=q.b+(255-q.b)*k; } }
    x.setTransform(1,0,0,1,0,0); x.putImageData(d,0,0); if(Object.keys(tints).length>160) tints={}; return tints[key]=z;
  }
  function paint(cv,m,z,o){ // z = device pixels per square
    o=o||{}; cv.width=Math.max(1,Math.ceil(m.w*z)); cv.height=Math.max(1,Math.ceil(m.h*z)); var x=cv.getContext('2d'), real=o.real&&z>=7, n=Math.round(z), i;
    for(i=0;i<m.g.length;i++){ var c=m.g[i]; if(c===-2) continue; var X=i%m.w*z, Y=((i/m.w)|0)*z, t;
      if(o.cut){ x.fillStyle='rgba(255,255,255,.92)'; x.fillRect(X,Y,z,z); continue; }
      if(real&&(t=tint(c,o.st&&o.st!=='full'?o.st:'',n))){ x.drawImage(t,X-z*.111,Y-z*.111,z*1.222,z*1.222); continue; }
      x.fillStyle=css(c); var gap=z>4&&!o.solid?Math.max(.5,z*.07):0;
      if(o.st&&o.st!=='full'&&z>3){ x.strokeStyle=css(c); x.lineWidth=z*.3; x.beginPath(); if(o.st==='half_tl'){ x.moveTo(X+gap,Y+gap); x.lineTo(X+z-gap,Y+z-gap); } else { x.moveTo(X+z-gap,Y+gap); x.lineTo(X+gap,Y+z-gap); } x.stroke(); }
      else x.fillRect(X,Y,z-gap+(gap?0:.3),z-gap+(gap?0:.3)); }
    x.lineCap='round'; m.lines.forEach(function(l){ x.strokeStyle=css(l[4]); x.lineWidth=Math.max(o.lw||1.2,z*.08)*(o.sd||1); x.beginPath(); x.moveTo(l[0]*z,l[1]*z); x.lineTo(l[2]*z,l[3]*z); x.stroke(); });
  }
  function fitInto(cv,m,w,h,max){ var d=Math.min(3,window.devicePixelRatio||1), z=Math.min(w/m.w,h/m.h,max||6)*d; paint(cv,m,z,{lw:1.1*d,solid:z<5}); cv.style.width=(cv.width/d)+'px'; cv.style.height=(cv.height/d)+'px'; }
  // ---------- size
  function autoH(){ if(!S.t.trim()) return; var f=PTX.font(S.f), a=PTX.source(full({h:f.k==='px'?PTX.steps(f):20})), h=(f.k==='px'?PTX.steps(f):20)*Math.min(COLS*.7/Math.max(1,a.W),ROWS*.5/Math.max(1,a.H)); S.h=PTX.snapH(f,Math.min(h,Math.max(12,COLS*.22),40)); if(f.k==='px'&&S.h*a.W/PTX.steps(f)>COLS&&S.h>PTX.steps(f)) S.h-=PTX.steps(f); }
  function setH(h,keep){ S.h=PTX.snapH(PTX.font(S.f),h); S.au=0; change(keep); }
  function bigger(d){ var f=PTX.font(S.f), s=f.k==='px'?PTX.steps(f):1; setH(S.h+d*s); }
  function fit(){ if(!M) return; var z=Math.min(COLS/M.w,ROWS/M.h)*.94; setH(Math.floor(S.h*z)); var n=0; while(M&&(M.w>COLS||M.h>ROWS)&&n++<12) { var h=S.h; bigger(-1); if(S.h===h) break; } if(on){ centre(); layout(); } }
  function centre(){ R=Math.round((ROWS-M.h)/2); C=Math.round((COLS-M.w)/2); }
  // ---------- state changes
  function change(keep){ var my=++seq, f=PTX.font(S.f); save();
    if(f.k!=='tf'||okFont===S.f+S.t) return work(keep);
    if(okFont.indexOf(S.f)===0) work(keep);   // already usable: show at once, then again when new letters arrived
    PTX.ensure(S.f,S.t).then(function(ok){ if(my!==seq) return; if(!ok){ toast(tx('nof')); S.f='pj'; okFont=''; change(keep); panel(); return; } okFont=S.f+S.t; work(keep); });
  }
  function save(){ try{ localStorage.setItem(KEY,JSON.stringify({f:S.f,h:S.h})); }catch(e){} }
  function work(keep){
    var o=M; if(S.au) autoH(); M=S.t.trim()?PTX.make(full()):null;
    if(M&&!on){ on=true; place0(); } else if(M&&o&&!keep){ R=Math.round(R+(o.h-M.h)/2); C=Math.round(C+(o.w-M.w)/2); }
    if(!M&&on&&!lift){ hide(); } info(); layout(); prev(); looks(); bar();
  }
  function place0(){ // in the middle of what is visible
    centre(); try{ var a=$('canvas-area').getBoundingClientRect(), q=canvas.getBoundingClientRect(), z=q.width/COLS, x0=Math.max(a.left,q.left), x1=Math.min(a.right,q.right), y0=Math.max(a.top,q.top), y1=Math.min(a.bottom,q.bottom);
      if(x1-x0>40&&y1-y0>40){ C=Math.round(((x0+x1)/2-q.left)/z-M.w/2); R=Math.round(((y0+y1)/2-q.top)/z-M.h/2); } }catch(e){}
    C=M.w<=COLS?Math.max(0,Math.min(COLS-M.w,C)):Math.round((COLS-M.w)/2); R=M.h<=ROWS?Math.max(0,Math.min(ROWS-M.h,R)):Math.round((ROWS-M.h)/2); }
  // ---------- the text on the pattern
  var box,cv,barEl,lastKey='',raf=0;
  function mkBox(){ if(box) return; box=document.createElement('div'); box.id='ptx-box'; box.innerHTML='<canvas></canvas><i data-h="nw"></i><i data-h="ne"></i><i data-h="sw"></i><i data-h="se"></i><i data-h="turn">'+sv('<path d="M20 12a8 8 0 1 1-2.500-5.800M18 2.500v4h-4"/>',2)+'</i>'; cv=box.firstChild; $('canvas-area').appendChild(box);
    barEl=document.createElement('div'); barEl.id='ptx-bar'; document.body.appendChild(barEl); barEl.addEventListener('click',function(e){ var b=e.target.closest('button'); if(!b) return; var a=b.getAttribute('data-a'); if(a==='-'||a==='+') bigger(a==='+'?1:-1); else if(a==='edit') setActiveTool('text'); else if(a==='ok') commit(); else if(a==='no') cancel(); else if(a==='del') remove(); });
    box.addEventListener('pointerdown',down); box.addEventListener('dblclick',function(){ if(phone()) setActiveTool('text'); else { var t=root.querySelector('textarea'); t.focus(); t.select(); } });
    ['mousedown','mousemove','touchstart','touchmove'].forEach(function(n){ box.addEventListener(n,function(e){ if(n.indexOf('touch')||e.touches.length<2) e.stopPropagation(); },{passive:true}); });
  }
  function cell(){ return canvas.getBoundingClientRect().width/canvas.width*CELL; }
  function layout(force){
    if(!on||!M){ if(box) box.style.display='none'; return; } mkBox(); var z=cell(), d=Math.min(2,window.devicePixelRatio||1), pz=Math.min(z*d,Math.sqrt(9e6/(M.w*M.h)),26); box.style.display='block';
    var bx=canvas.clientLeft||0, by=canvas.clientTop||0; box.style.left=(canvas.offsetLeft+bx+C*z)+'px'; box.style.top=(canvas.offsetTop+by+R*z)+'px'; box.style.width=M.w*z+'px'; box.style.height=M.h*z+'px'; box.classList.toggle('sm',Math.min(M.w,M.h)*z<46);
    var k=[z.toFixed(3),seq,viewMode,S.st,S.sd,ci(),_stReady].join(); if(force||k!==lastKey){ lastKey=k; paint(cv,M,pz,{real:viewMode==='realistic',st:S.st==='cut'?'':S.st,cut:S.st==='cut',lw:1.5*d,sd:S.sd}); }
    if(!raf) raf=requestAnimationFrame(tick);
  }
  var kz=''; function tick(){ raf=0; if(!on||!M) return; var z=[cell().toFixed(3),canvas.offsetLeft,canvas.offsetTop,viewMode,ci(),_stReady,shown(),window.innerWidth,canvas.parentNode.clientWidth].join(); if(z!==kz){ var c=kz.split(',')[4]; kz=z; bar(); document.body.classList.toggle('ptx-pg',phone()&&shown()); if(c&&c!==String(ci())&&S.ci==null) change(true); else layout(); } raf=requestAnimationFrame(tick); }
  var dr=null;
  function down(e){ if(e.button) return; e.preventDefault(); e.stopPropagation(); var a=document.activeElement; if(a&&a.blur&&a!==document.body) a.blur();
    var h=e.target.closest('i'); h=h?h.getAttribute('data-h'):'move'; dr={h:h,x:e.clientX,y:e.clientY,R:R,C:C,H:S.h,w:M.w,hh:M.h,an:S.an||0,id:e.pointerId}; try{ box.setPointerCapture(e.pointerId); }catch(_){}
    box.addEventListener('pointermove',move); box.addEventListener('pointerup',up); box.addEventListener('pointercancel',up); box.classList.add('drag'); }
  function move(e){ if(!dr||e.pointerId!==dr.id) return; var z=cell(), dx=(e.clientX-dr.x)/z, dy=(e.clientY-dr.y)/z;
    if(dr.h==='move'){ C=Math.round(dr.C+dx); R=Math.round(dr.R+dy); C=Math.max(2-M.w,Math.min(COLS-2,C)); R=Math.max(2-M.h,Math.min(ROWS-2,R)); layout(); return; }
    if(dr.h==='turn'){ var b=box.getBoundingClientRect(), cx=b.left+b.width/2, cy=b.top+b.height/2, a=Math.round((Math.atan2(e.clientY-cy,e.clientX-cx)*180/Math.PI+90)/15)*15; a=((a+540)%360)-180; if(a!==S.an){ S.an=a; change(); sync(); } return; }
    var sx=dr.h.indexOf('w')>=0?-1:1, sy=dr.h.charAt(0)==='n'?-1:1, k=Math.max((dr.w+sx*dx)/dr.w,(dr.hh+sy*dy)/dr.hh), h=PTX.snapH(PTX.font(S.f),dr.H*Math.max(.1,k)); if(h===S.h) return;
    S.h=h; S.au=0; change(true); R=sy<0?dr.R+dr.hh-M.h:dr.R; C=sx<0?dr.C+dr.w-M.w:dr.C; layout(); sync(); }
  function up(){ if(!dr) return; dr=null; box.removeEventListener('pointermove',move); box.removeEventListener('pointerup',up); box.removeEventListener('pointercancel',up); box.classList.remove('drag'); }
  function bar(){ if(!barEl) return; var v=on&&M; barEl.classList.toggle('on',!!v); if(!v) return; document.body.classList.add('ptx-on'); spot();
    barEl.innerHTML='<button data-a="-" aria-label="'+esc(tx('size'))+' −">'+sv('<path d="M6 12h12"/>',2)+'</button><button data-a="+" aria-label="'+esc(tx('size'))+' +">'+sv('<path d="M6 12h12M12 6v12"/>',2)+'</button><u></u>'+(!shown()?'<button data-a="edit">'+esc(tx('edit'))+'</button>':'')+(lift?'<button data-a="del">'+esc(tx('del'))+'</button>':'')+'<button data-a="no">'+esc(tx('cancel'))+'</button><button data-a="ok" class="go">'+esc(tx('done'))+'</button>'; }
  function shown(){ var d=$('tools-drawer'); return !!(d&&d.classList.contains('open')&&activeTool==='text'); }
  function spot(){ var k=document.querySelector('#pdd-dock'), a=$('canvas-area').getBoundingClientRect(), b=92, d=k&&k.offsetWidth?k.getBoundingClientRect():null; if(!phone()){ b=window.innerHeight-a.bottom+18; if(d&&d.width>d.height&&d.top>window.innerHeight/2) b=window.innerHeight-d.top+10; var zc=$('pdt-zoom'), q=zc&&zc.offsetWidth?zc.getBoundingClientRect():null; if(q&&a.left+a.width/2+barEl.offsetWidth/2>q.left-8&&window.innerHeight-b>q.top) b=Math.max(b,window.innerHeight-q.top+10); barEl.style.bottom=b+'px'; } else barEl.style.bottom=''; barEl.style.left=(a.left+a.width/2)+'px'; }
  function hide(){ document.body.classList.remove('ptx-on'); on=false; kz=''; if(box) box.style.display='none'; if(barEl) barEl.classList.remove('on'); }
  function reset(){ hide(); S.t=''; S.ci=null; S.an=0; S.au=1; M=null; lift=null; seq++; panel(); }
  // ---------- stamping, and lifting a placed text again
  function pid(){ return (typeof currentProjectId!=='undefined'&&currentProjectId)||'_'; }
  function allT(){ try{ return JSON.parse(localStorage.getItem(PL)||'{}')||{}; }catch(e){ return {}; } }
  function putT(o){ try{ var ks=Object.keys(o); while(ks.length>40) delete o[ks.shift()]; localStorage.setItem(PL,JSON.stringify(o)); }catch(e){ try{ localStorage.removeItem(PL); }catch(_){} } }
  function restoreLift(){ if(!lift) return; lift.cells.forEach(function(c){ if(grid[c[0]]&&c[1]<COLS){ grid[c[0]][c[1]]=c[2]; stitchGrid[c[0]][c[1]]=c[3]; } }); lift.lines.forEach(function(l){ lines.push(l); }); }
  function clearLift(){ lift.cells.forEach(function(c){ grid[c[0]][c[1]]=c[4]; stitchGrid[c[0]][c[1]]=c[5]; }); lines=lines.filter(function(l){ return lift.lines.indexOf(l)<0; }); }
  function commit(quiet){
    if(!on||!M) return; if(typeof lyBlockIfLocked==='function'&&lyBlockIfLocked()) return;
    var L=lift; if(L) restoreLift(); saveState(tx('title')); if(L) clearLift(); var under=[], n=0, main=full(), cut=S.st==='cut', st=cut||S.st==='full'?'full':S.st;
    for(var i=0;i<M.g.length;i++){ var k=M.g[i]; if(k===-2) continue; var c=C+i%M.w, r=R+((i/M.w)|0); if(r<0||c<0||r>=ROWS||c>=COLS) continue; if(grid[r][c]!=null&&under.length<4000) under.push([r,c,grid[r][c],stitchGrid[r][c]]); grid[r][c]=cut?null:k; stitchGrid[r][c]=[st]; if(!cut) workingPalette.add(k); n++; }
    M.lines.forEach(function(l){ var a=[l[0]+C,l[1]+R,l[2]+C,l[3]+R]; if(Math.min(a[0],a[2])<0||Math.min(a[1],a[3])<0||Math.max(a[0],a[2])>COLS||Math.max(a[1],a[3])>ROWS) return; lines.push({x1:a[0],y1:a[1],x2:a[2],y2:a[3],ci:l[4],type:'halfback',strands:S.sd||1}); workingPalette.add(l[4]); n++; });
    if(n&&!cut&&under.length<4000){ var o=allT(), q=o[pid()]||[]; var rec={k:Date.now(),s:Object.assign({},main,{fx:JSON.parse(JSON.stringify(S.fx))}),r:R,c:C,w:M.w,h:M.h,u:under}; q.push(rec); delete o[pid()]; o[pid()]=q.slice(-24); putT(o)   /* older ones stay: after Undo they fit again */; }
    lift=null; reset(); render(); buildWorkingPalette(); if(!quiet) toast(tx('added'));
  }
  function cancel(){ if(!on&&!lift) return; var L=lift; if(L){ restoreLift(); lift=null; } reset(); if(L) render(); }
  function remove(){ if(!lift) return cancel(); var L=lift; restoreLift(); saveState(tx('del')); clearLift(); lift=null; reset(); render(); buildWorkingPalette(); }
  function findAt(r,c,done){ var o=allT(), a=(o[pid()]||[]).concat(pid()!=='_'&&o._||[]).filter(function(t){ return r>=t.r&&c>=t.c&&r<t.r+t.h&&c<t.c+t.w; }).reverse(); if(!a.length) return done(null);
    (function next(){ var t=a.shift(); if(!t) return done(null); if(t.s.f.charAt(0)==='o'&&PTX.font(t.s.f).id!==t.s.f) return next(); PTX.ensure(t.s.f,t.s.t).then(function(ok){ if(!ok) return next(); var m=PTX.make(t.s); if(!m||m.w!==t.w||m.h!==t.h) return next(); var hit=0, all=0, cells=[], ls=[], un={}; t.u.forEach(function(u){ un[u[0]+','+u[1]]=u; });
      for(var i=0;i<m.g.length;i++){ if(m.g[i]===-2) continue; var y=t.r+((i/m.w)|0), x=t.c+i%m.w; if(y<0||x<0||y>=ROWS||x>=COLS) continue; all++; if(grid[y][x]===m.g[i]){ hit++; var u=un[y+','+x]; cells.push([y,x,grid[y][x],stitchGrid[y][x],u?u[2]:null,u?u[3]:['full']]); } }
      m.lines.forEach(function(l){ all++; var z=lines.find(function(q){ return q.type==='halfback'&&q.ci===l[4]&&q.x1===l[0]+t.c&&q.y1===l[1]+t.r&&q.x2===l[2]+t.c&&q.y2===l[3]+t.r; }); if(z){ hit++; ls.push(z); } });
      if(!all||hit<all*.8) return next(); done({t:t,cells:cells,lines:ls,k:t.k}); }); })(); }
  function pickUp(f){ var t=f.t; lift={cells:f.cells,lines:f.lines,k:f.k}; clearLift(); S=Object.assign({},BASE,t.s,{fx:JSON.parse(JSON.stringify(t.s.fx||{})),au:0}); okFont=S.f+S.t; on=true; R=t.r; C=t.c; seq++; M=PTX.make(full()); render(); panel(); layout(true); bar(); }
  // ---------- the panel
  function sw(ci,sel,a){ return '<button class="ptx-c'+(sel?' on':'')+'" data-c="'+ci+'"'+(a||'')+' style="--c:'+css(ci)+'" title="'+esc(typeof colourLabel==='function'?colourLabel(ci):'')+'" aria-pressed="'+!!sel+'"></button>'; }
  function colours(sel,key){ var a=used().slice(0,40); [].concat(sel==null?[]:sel).reverse().forEach(function(c){ if(a.indexOf(c)<0) a.unshift(c); }); return '<div class="ptx-cs" data-k="'+key+'">'+a.map(function(c){ return sw(c,Array.isArray(sel)?sel.indexOf(c)>=0:c===sel); }).join('')+'<label class="ptx-c any" title="'+esc(tx('any'))+'"><input type="color" value="#8b1a2b" aria-label="'+esc(tx('any'))+'"></label></div>'; }
  function seg(k,a,now){ return '<div class="ptx-sg" data-k="'+k+'">'+a.map(function(x){ return '<button data-v="'+x[0]+'" class="'+(String(now)===String(x[0])?'on':'')+'" aria-pressed="'+(String(now)===String(x[0]))+'"'+(x[2]?' title="'+esc(x[2])+'" aria-label="'+esc(x[2])+'"':'')+'>'+x[1]+'</button>'; }).join('')+'</div>'; }
  function sld(k,l,a,b,v,st,z){ return '<label class="ptx-sl"><span>'+esc(l)+'</span><output>'+v+(z||'')+'</output><input type="range" data-k="'+k+'" data-z="'+(z||'')+'" min="'+a+'" max="'+b+'" step="'+(st||1)+'" value="'+v+'"></label>'; }
  function row(l,h){ return '<div class="ptx-r"><span>'+esc(l)+'</span>'+h+'</div>'; }
  function panel(){
    if(!built) return; var f=PTX.font(S.f), bs=f.k==='bs', h='', d=document.activeElement, foc=d&&root.contains(d)&&d.tagName==='TEXTAREA', sel=foc?[d.selectionStart,d.selectionEnd]:null, sc=root.parentNode.scrollTop;
    root.setAttribute('data-page',page); if(page==='font'){ fontPage(); return; }
    h+='<div class="ptx-pv"><canvas></canvas></div><textarea rows="2" placeholder="'+esc(tx('ph'))+'" aria-label="'+esc(tx('ph'))+'" maxlength="400" spellcheck="false">'+esc(S.t)+'</textarea>';
    h+='<button class="ptx-f" data-go="font"><small>'+esc(tx('font'))+'</small><canvas></canvas><b>'+esc(f.n)+'</b>'+sv('<path d="m9 6 6 6-6 6"/>',2)+'</button>';
    h+='<div class="ptx-tb">'+(bs?'':'<button data-t="b" class="'+(S.b?'on':'')+'" title="'+esc(tx('bold'))+'" aria-label="'+esc(tx('bold'))+'"><b>B</b></button>')+'<button data-t="i" class="'+(S.i?'on':'')+'" title="'+esc(tx('ital'))+'" aria-label="'+esc(tx('ital'))+'"><em>I</em></button><button data-t="u" class="'+(S.u?'on':'')+'" title="'+esc(tx('und'))+'" aria-label="'+esc(tx('und'))+'"><u>U</u></button><i></i>'
      +[['l','al','M4 6h16M4 12h10M4 18h13'],['c','ac','M4 6h16M7 12h10M5.500 18h13'],['r','ar','M4 6h16M10 12h10M7 18h13']].map(function(a){ return '<button data-al="'+a[0]+'" class="'+(S.al===a[0]?'on':'')+'" title="'+esc(tx(a[1]))+'" aria-label="'+esc(tx(a[1]))+'">'+sv('<path d="'+a[2]+'"/>')+'</button>'; }).join('')+'</div>';
    h+='<h5>'+esc(tx('colour'))+'</h5>'+colours(full().ci,'main');
    h+='<div class="ptx-sz"><h5>'+esc(tx('size'))+'</h5><div><button data-sz="-1" aria-label="−">'+sv('<path d="M6 12h12"/>',2)+'</button><output></output><button data-sz="1" aria-label="+">'+sv('<path d="M6 12h12M12 6v12"/>',2)+'</button></div><input type="range" data-k="h" aria-label="'+esc(tx('size'))+'"><p></p></div>';
    h+='<h5>'+esc(tx('looks'))+'</h5><div class="ptx-lk">'+LOOKS.filter(function(l){ return !bs||BSOK[l[0]]; }).map(function(l){ return '<button data-l="'+l[0]+'"><canvas></canvas><span>'+esc(tx('l.'+l[0]))+'</span></button>'; }).join('')+'</div>';
    h+='<h5>'+esc(tx('shape'))+'</h5><div class="ptx-sh">'+SHP.map(function(s){ return '<button data-s="'+s+'" class="'+(S.sh===s?'on':'')+'" aria-pressed="'+(S.sh===s)+'">'+sv('<path d="'+SIC[s]+'"/>',2)+'<span>'+esc(tx('s.'+(s||'0')))+'</span></button>'; }).join('')+'</div>'+(S.sh?sld('sa',tx('amt'),-100,100,S.sa,5):'')+sld('an',tx('turn'),-180,180,S.an,15,'°');
    h+='<h5>'+esc(tx('fx'))+'</h5><div class="ptx-fx">'+FX.filter(function(k){ return !bs||BSFX[k]; }).map(function(k){ var e=S.fx[k]; return '<div class="e'+(e?' on':'')+'"><button data-e="'+k+'" role="switch" aria-checked="'+!!e+'"><span>'+esc(tx('e.'+k))+'</span><i></i></button>'+(e?'<div data-e="'+k+'">'+fxBody(k,e)+'</div>':'')+'</div>'; }).join('')+'</div>';
    h+='<h5>'+esc(tx('fine'))+'</h5>'+(f.k==='tf'?sld('th',tx('thick'),-40,60,S.th,5):'')+sld('ls',tx('ls'),f.k==='tf'?-2:-1,12,S.ls)+sld('lh',tx('lh'),-6,20,S.lh)+(bs?row(tx('strands'),seg('sd',[[1,1],[2,2],[3,3],[4,4]],S.sd)):row(tx('stitch'),seg('st',[['full',sv('<path d="M6 6l12 12M18 6 6 18"/>',2),tx('full')],['half_tr',sv('<path d="M18 6 6 18"/>',2),tx('half')],['half_tl',sv('<path d="M6 6l12 12"/>',2),tx('half')],['cut',esc(tx('cut'))]],S.st)));
    h+='<p class="ptx-hint">'+esc(tx('hint'))+'</p><div class="ptx-ft"><button data-a="no">'+esc(tx('cancel'))+'</button><button data-a="ok" class="go">'+esc(tx(phone()?'place':'done'))+'</button></div>';
    root.innerHTML=h; root.parentNode.scrollTop=sc; if(foc){ var t=root.querySelector('textarea'); t.focus(); try{ t.setSelectionRange(sel[0],sel[1]); }catch(e){} }
    info(); prev(); looks(true); fname();
  }
  function fxBody(k,e){ var c=function(){ return colours(PTX.col(full(),k),k); };
    return k==='ol'?c()+sld('fx.ol.n',tx('width'),1,4,e.n)+'<label class="ptx-ck"><input type="checkbox" data-k="fx.ol.o"'+(e.o?' checked':'')+'><span>'+esc(tx('only'))+'</span></label>'
      :k==='sh'?c()+sld('fx.sh.x',tx('side'),-8,8,e.x)+sld('fx.sh.y',tx('down'),-8,8,e.y):k==='ex'?c()+sld('fx.ex.n',tx('depth'),1,10,e.n)
      :k==='gr'?c()+sld('fx.gr.n',tx('shades'),2,8,e.n)+seg('fx.gr.d',[['v',sv('<path d="M12 4v16M7 15l5 5 5-5"/>')],['h',sv('<path d="M4 12h16M15 7l5 5-5 5"/>')],['d',sv('<path d="M6 18 18 6M10 6h8v8"/>')]],e.d)
      :k==='lc'?colours(PTX.letterCols(full()),'lc'):k==='tx'?c()+seg('fx.tx.d',['stripe','check','dots','cross'].map(function(d){ return [d,esc(tx('d.'+d))]; }),e.d)
      :k==='fr'?c()+seg('fx.fr.d',['line','double','dots','round'].map(function(d){ return [d,esc(tx('d.'+d))]; }),e.d)+sld('fx.fr.p',tx('room'),1,12,e.p):k==='bg'?c()+sld('fx.bg.p',tx('room'),0,12,e.p):c(); }
  function info(){ if(!built||page) return; var z=root.querySelector('.ptx-sz'); if(!z) return; var f=PTX.font(S.f), s=PTX.steps(f), r=z.querySelector('input'), mx=Math.max(60,s*6,S.h); r.min=f.k==='px'?s:f.k==='bs'?5:4; r.step=s; r.max=Math.ceil(mx/s)*s; r.value=S.h; z.querySelector('output').textContent=S.h;
    var p=z.querySelector('p'), cm=function(n){ return (n/(fabricCount||14)*2.54).toFixed(1); }, big=M&&(M.w>COLS||M.h>ROWS); p.className=big?'big':''; p.innerHTML=M?'<span>'+esc((big?tx('big')+' · ':'')+tx('sq').replace('{w}',M.w).replace('{h}',M.h))+(big?'':' · '+cm(M.w)+' × '+cm(M.h)+' cm')+'</span>'+(big?'<button data-fit="1">'+esc(tx('fit'))+'</button>':''):'';
    var g=root.querySelector('.ptx-ft .go'); if(g) g.disabled=!M; }
  function prev(){ if(!built||page||!phone()) return; var c=root.querySelector('.ptx-pv canvas'); if(!c) return; var b=c.parentNode; b.classList.toggle('on',!!M); if(M) fitInto(c,M,b.clientWidth-24,118,8); }
  var lkT=0; function looks(now){ if(!built||page) return; clearTimeout(lkT); lkT=setTimeout(function(){ var f=PTX.font(S.f); if(f.k==='tf'&&okFont.indexOf(S.f)) { PTX.ensure(S.f,'Abc').then(function(ok){ if(ok) draw(); }); } else draw(); },now===true&&(PTX.font(S.f).k!=='tf'||!okFont.indexOf(S.f))?(draw(),1e6):on?140:10);
    function draw(){ if(page) return; var w=Array.from((S.t.trim().split(/\s+/)[0]||'Abc')).slice(0,3).join(''), f=PTX.font(S.f); root.querySelectorAll('.ptx-lk button').forEach(function(b){ var l=LOOKS.find(function(x){ return x[0]===b.getAttribute('data-l'); }), m=PTX.make(Object.assign({},BASE,{t:w,f:S.f,h:PTX.snapH(f,f.k==='px'?10:14),ci:full().ci,fx:l[1],sh:l[2]||'',sa:36,ls:f.k==='tf'&&(l[0]==='ol'||l[0]==='tx'||l[0]==='hol')?1:0})); var c=b.querySelector('canvas'); if(m) fitInto(c,m,62,38,2.2); var same=JSON.stringify(strip(S.fx))===JSON.stringify(strip(l[1]))&&(S.sh||'')===(l[2]||''); b.classList.toggle('on',same); b.setAttribute('aria-pressed',same); }); } }
  function strip(o){ var r={}; Object.keys(o).sort().forEach(function(k){ var e=Object.assign({},o[k]); delete e.c; delete e.cs; if(!e.o) delete e.o; r[k]=e; }); return r; }
  function sample(c,f,text,w,h){ PTX.ensure(f.id,text).then(function(ok){ if(!ok||!c.isConnected) return; var st=PTX.steps(f), m=PTX.make(Object.assign({},BASE,{t:text,f:f.id,h:PTX.snapH(f,f.k==='px'?st:16),ci:-9,al:'l'})); if(!m) return; var d=Math.min(3,window.devicePixelRatio||1), z=Math.min(w/m.w,h/m.h,f.k==='px'?(st<9?2.4:1.7):1.7)*d, ink=getComputedStyle(c).color; var x; c.width=Math.ceil(m.w*z); c.height=Math.ceil(m.h*z); x=c.getContext('2d'); x.fillStyle=x.strokeStyle=ink; for(var i=0;i<m.g.length;i++) if(m.g[i]!==-2) x.fillRect(i%m.w*z,((i/m.w)|0)*z,z+.25,z+.25); x.lineWidth=1.3*d; x.lineCap='round'; m.lines.forEach(function(l){ x.beginPath(); x.moveTo(l[0]*z,l[1]*z); x.lineTo(l[2]*z,l[3]*z); x.stroke(); }); c.style.width=c.width/d+'px'; c.style.height=c.height/d+'px'; c.classList.add('ok'); }); }
  function fname(){ var c=root.querySelector('.ptx-f canvas'); if(c) sample(c,PTX.font(S.f),'Abc',74,26); }
  var io=null;
  function fontPage(){
    var cats=['all','fav','small','hand','serif','sans','fun','old','back'].concat(PTX.FONTS.some(function(f){ return f.cat==='own'; })?['own']:[]);
    root.innerHTML='<div class="ptx-hd"><button data-go="" aria-label="'+esc(tx('title'))+'">'+sv('<path d="m15 6-6 6 6 6"/>',2)+'</button><b>'+esc(tx('fonts'))+'</b><label class="ptx-up" title="'+esc(tx('add'))+'">'+sv('<path d="M6 12h12M12 6v12"/>',2)+'<input type="file" accept=".ttf,.otf,.woff,.woff2,font/*" aria-label="'+esc(tx('add'))+'"></label></div><input class="ptx-q" type="search" placeholder="'+esc(tx('find'))+'" aria-label="'+esc(tx('find'))+'"><div class="ptx-ct">'+cats.map(function(c){ return '<button data-ct="'+c+'" class="'+(c===cat?'on':'')+'">'+esc(tx('c.'+c))+'</button>'; }).join('')+'</div><div class="ptx-ls"></div>';
    list(''); }
  function list(q){ var t=S.t.trim().split('\n')[0], cyr=/[\u0400-\u04ff]/.test(t), ls=root.querySelector('.ptx-ls'); q=q.trim().toLowerCase();
    var a=PTX.FONTS.filter(function(f){ return (q?f.n.toLowerCase().indexOf(q)>=0:cat==='all'||(cat==='fav'?fav.indexOf(f.id)>=0:f.cat===cat)); }); if(cyr) a=a.filter(function(f){ return f.cyr; });
    ls.innerHTML=a.map(function(f){ var v=fav.indexOf(f.id)>=0; return '<div class="'+(f.id===S.f?'on':'')+'"><button data-f="'+esc(f.id)+'"><canvas></canvas><small>'+esc(f.n)+'</small></button><button data-fav="'+esc(f.id)+'" class="'+(v?'on':'')+'" aria-pressed="'+v+'" aria-label="'+esc(tx('c.fav')+': '+f.n)+'">'+sv('<path d="M12 19.500C7 16 4 13 4 9.400A4.100 4.100 0 0 1 12 8a4.100 4.100 0 0 1 8 1.400c0 3.600-3 6.600-8 10.100z"/>')+'</button></div>'; }).join('')||'<p class="ptx-hint">'+esc(tx('none'))+'</p>';
    if(io) io.disconnect(); io=new IntersectionObserver(function(es){ es.forEach(function(e){ if(!e.isIntersecting) return; io.unobserve(e.target); var f=PTX.font(e.target.getAttribute('data-f')); sample(e.target.querySelector('canvas'),f,t?Array.from(t).slice(0,14).join(''):'Rose & Ann',e.target.clientWidth-26,30); }); },{rootMargin:'120px'}); ls.querySelectorAll('[data-f]').forEach(function(b){ io.observe(b); });
  }
  function setK(k,v){ var p=k.split('.'); if(p.length>1){ S.fx[p[1]]=Object.assign({},S.fx[p[1]]); S.fx[p[1]][p[2]]=v; } else S[k]=v; }
  function sync(){ if(!built||page) return; root.querySelectorAll('.ptx-sl input').forEach(function(i){ var p=i.getAttribute('data-k').split('.'), v=p.length>1?(S.fx[p[1]]||{})[p[2]]:S[p[0]]; if(v!=null&&+i.value!==+v){ i.value=v; i.parentNode.querySelector('output').textContent=v+i.getAttribute('data-z'); } }); info(); }
  function chooseC(key,c){ if(key==='main'){ if(S.ci!=null) S.ci=c; setActiveColor(c); } else if(key==='lc'){ var a=PTX.letterCols(full()).slice(), i=a.indexOf(c); if(i>=0){ if(a.length>2) a.splice(i,1); } else a.push(c); S.fx.lc={cs:a.filter(function(x,n){ return a.indexOf(x)===n; })}; } else { S.fx[key]=Object.assign({},S.fx[key],{c:c}); } change(); panel(); }
  function click(e){ var b=e.target.closest('button'); if(!b||!root.contains(b)) return; var g=function(a){ return b.getAttribute('data-'+a); }, v;
    if(g('c')!=null) return chooseC(b.parentNode.getAttribute('data-k'),+g('c'));
    if(g('go')!=null){ page=g('go'); panel(); root.parentNode.scrollTop=0; return; }
    if(g('ct')){ cat=g('ct'); root.querySelectorAll('[data-ct]').forEach(function(x){ x.classList.toggle('on',x===b); }); root.querySelector('.ptx-q').value=''; list(''); return; }
    if(g('fav')){ v=g('fav'); var i=fav.indexOf(v); if(i>=0) fav.splice(i,1); else fav.push(v); try{ localStorage.setItem(FAV,JSON.stringify(fav)); }catch(_){} b.classList.toggle('on',i<0); b.setAttribute('aria-pressed',i<0); return; }
    if(g('f')){ var h=S.h; S.f=g('f'); S.h=PTX.snapH(PTX.font(S.f),h); if(PTX.font(S.f).k==='bs'){ S.b=0; if(S.st!=='full') S.st='full'; } page=''; change(); panel(); return; }
    if(g('t')){ S[g('t')]=S[g('t')]?0:1; change(); return panel(); }
    if(g('al')){ S.al=g('al'); change(); return panel(); }
    if(g('sz')) return bigger(+g('sz')); if(g('fit')) return fit();
    if(g('l')){ v=LOOKS.find(function(x){ return x[0]===g('l'); }); S.fx=JSON.parse(JSON.stringify(v[1])); S.sh=v[2]||''; if(v[2]) S.sa=40; change(); return panel(); }
    if(g('s')!=null){ S.sh=g('s'); if(S.sh==='climb') S.sa=25; else if(S.sh) S.sa=50; change(); return panel(); }
    if(g('e')){ v=g('e'); if(S.fx[v]) delete S.fx[v]; else S.fx[v]=Object.assign({},FD[v]); change(); return panel(); }
    if(g('v')!=null){ setK(b.parentNode.getAttribute('data-k'),b.parentNode.getAttribute('data-k')==='sd'?+g('v'):g('v')); change(); return panel(); }
    if(g('a')==='no'){ cancel(); if(phone()) shut(); return; } if(g('a')==='ok'){ if(phone()) shut(); else commit(); }
  }
  function shut(){ var d=$('tools-drawer'); if(typeof closeEditorPanels==='function') closeEditorPanels(null); if(d) d.classList.remove('open'); setTimeout(function(){ layout(true); bar(); show(); },260); }
  function show(){ if(!on||!box) return; try{ var a=$('canvas-area'), q=a.getBoundingClientRect(), b=box.getBoundingClientRect(); if(b.left<q.left||b.right>q.right||b.top<q.top||b.bottom>q.bottom) box.scrollIntoView({block:'center',inline:'center'}); }catch(e){} }
  function input(e){ var t=e.target, k=t.getAttribute('data-k');
    if(t.tagName==='TEXTAREA'){ S.t=t.value; change(); return; } if(t.classList.contains('ptx-q')) return list(t.value);
    if(t.type==='range'){ if(k==='h') return setH(+t.value); var v=+t.value; setK(k,v); t.parentNode.querySelector('output').textContent=v+t.getAttribute('data-z'); change(); return; }
    if(t.type==='checkbox'){ setK(k,t.checked?1:0); change(); } }
  function changed(e){ var t=e.target; if(t.type==='color'){ var n=parseInt(t.value.slice(1),16); chooseC(t.closest('[data-k]').getAttribute('data-k'),PTX.near({r:n>>16,g:n>>8&255,b:n&255})); }
    if(t.type==='file'&&t.files[0]){ var f=t.files[0], nm=f.name.replace(/\.\w+$/,'').slice(0,40); f.arrayBuffer().then(function(b){ return PTX.addOwn(nm,b).then(function(o){ keepOwn(nm,b); S.f=o.id; page=''; change(); panel(); }); }).catch(function(){ toast(tx('badf')); }); } }
  // your own fonts stay on this device
  function idb(fn){ try{ var q=indexedDB.open('ptly_fonts',1); q.onupgradeneeded=function(){ q.result.createObjectStore('f'); }; q.onsuccess=function(){ try{ fn(q.result.transaction('f','readwrite').objectStore('f')); }catch(e){} }; }catch(e){} }
  function keepOwn(n,b){ idb(function(s){ s.put(b,n); }); }
  function loadOwn(){ idb(function(s){ var q=s.openCursor(); q.onsuccess=function(){ var c=q.result; if(!c) return; PTX.addOwn(c.key,c.value).catch(function(){}); c.continue(); }; }); }
  // ---------- wiring
  function build(){ if(built) return; built=true; root=$('text-panel-inner'); root.className='ptx'; root.removeAttribute('style'); root.style.display='none'; root.addEventListener('click',click); root.addEventListener('input',input); root.addEventListener('change',changed); loadOwn(); }
  PTX.open=function(){ build(); mkBox(); root.style.display='block'; document.body.classList.toggle('ptx-pg',phone()); try{ _stEnsure(); }catch(e){} if(S.ci==null&&(activeColorIdx==null)) setActiveColor(ci()); panel(); if(on){ layout(true); bar(); } if(!phone()&&!on) setTimeout(function(){ var t=root.querySelector('textarea'); if(t&&activeTool==='text') t.focus({preventScroll:true}); },60); };
  PTX.leave=function(){ if(built) root.style.display='none'; document.body.classList.remove('ptx-pg'); if(on){ commit(); if(on) cancel(); } };
  PTX.active=function(){ return on; }; PTX.commit=commit; PTX.cancel=cancel; PTX.state=function(){ return {S:S,M:M,R:R,C:C,lift:lift}; };
  canvas.addEventListener('pointerdown',function(e){ if(activeTool!=='text'||e.button||!e.isPrimary) return; if(typeof lyBlockIfLocked==='function'&&lyBlockIfLocked()) return; var c=cellAt(e), x=e.clientX, y=e.clientY;
    var fin=function(u){ document.removeEventListener('pointerup',fin,true); if(Math.hypot(u.clientX-x,u.clientY-y)>8) return; if(on) return commit(); if(c) findAt(c.r,c.c,function(f){ if(f&&!on) return pickUp(f); if(phone()) setActiveTool('text'); else { var t=root.querySelector('textarea'); if(t) t.focus(); } }); }; document.addEventListener('pointerup',fin,true); },true);
  document.addEventListener('keydown',function(e){ if(!on||activeTool!=='text') return; var a=document.activeElement, typing=a&&/^(TEXTAREA|INPUT|SELECT)$/.test(a.tagName);
    if(e.key==='Escape'){ e.preventDefault(); e.stopImmediatePropagation(); commit(); return; } if(typing) return;
    var d={ArrowLeft:[0,-1],ArrowRight:[0,1],ArrowUp:[-1,0],ArrowDown:[1,0]}[e.key]; if(d){ e.preventDefault(); e.stopImmediatePropagation(); var n=e.shiftKey?10:1; R+=d[0]*n; C+=d[1]*n; layout(); }
    else if(e.key==='Enter'){ e.preventDefault(); e.stopImmediatePropagation(); commit(); } else if(e.key==='Delete'||e.key==='Backspace'){ e.preventDefault(); e.stopImmediatePropagation(); remove(); } },true);
  // anything that reads or replaces the pattern first gets the text stamped; Undo takes an unfinished text away
  document.addEventListener('click',function(e){ if(on&&e.target.closest&&e.target.closest('#topbar,#ptb,#pdt-menu,#pdt-more,#export-panel')&&!e.target.closest('#undo-btn,#redo-btn,#right-panel-btn,.zoom-btn')) commit(true); },true);
  window.addEventListener('pagehide',function(){ if(on) commit(true); },true);
  var u0=doUndo; doUndo=function(){ if(on){ cancel(); return true; } return u0.apply(this,arguments); };
  ['pjOpenProject','pjNewPattern'].forEach(function(n){ var f=window[n]; if(typeof f!=='function') return; window[n]=function(){ if(on) commit(true); return f.apply(this,arguments); }; for(var k in f) window[n][k]=f[k]; });
  if(typeof window.plApplyLang==='function'){ var al=window.plApplyLang; var w=function(){ var r=al.apply(this,arguments); try{ panel(); bar(); }catch(e){} return r; }; for(var z in al) w[z]=al[z]; window.plApplyLang=w; }
})();
