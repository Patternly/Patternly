(function(){
  /* v9xx: groups the controls of the five side panels into cards on computers and puts them back for phones. */
  function $(i){ return document.getElementById(i); }
  function on(){ return document.body.classList.contains('pdd-on'); }
  function el(t,c,h){ var e=document.createElement(t); e.className='pnl-x '+(c||''); if(h) e.innerHTML=h; return e; }
  var made=null;
  // wrap nodes in a card; undo() puts them back where they were
  function wrap(nodes,cls){ nodes=nodes.filter(Boolean); var g=document.createElement('div'); g.className=cls; nodes[0].parentNode.insertBefore(g,nodes[0]); nodes.forEach(function(n){ var m=document.createComment('pnl'); n.parentNode.insertBefore(m,n); g.appendChild(n); made.m.push([m,n]); }); made.w.push(g); return g; }
  function cls(n,c){ if(n){ c.split(' ').forEach(function(k){ n.classList.add(k); }); made.c.push([n,c]); } return n; }
  function add(p,n,before){ p.insertBefore(n,before||null); made.a.push(n); return n; }
  function num(id,label,max){ var i=el('input','pnl-n'); i.type='number'; i.id=id; i.min=1; i.max=max; i.setAttribute('aria-label',label); i.addEventListener('keydown',function(e){ e.stopPropagation(); if(e.key==='Enter') i.blur(); }); i.addEventListener('focus',function(){ i.select(); }); return i; }
  function photo(){ try{ return uploadedImg&&uploadedImg.naturalWidth?uploadedImg:null; }catch(e){ return null; } }
  function set(i,v){ if(i&&document.activeElement!==i) i.value=v; }
  function sync(){
    if(!made) return;
    set($('pnl-w'),$('cols-val').textContent); set($('pnl-h'),$('rows-val').textContent); set($('pnl-k'),$('color-limit-val').textContent);
    var im=photo(), z=$('upload-zone'), ph=z.querySelector('.pnl-ph');
    ['height-minus','height-plus'].forEach(function(i){ $(i).classList.toggle('pnl-lock',!!im); });   // the height follows the photo
    z.classList.toggle('pnl-has',!!im); var u=im?'url("'+im.src+'")':''; if(ph&&ph._u!==u){ ph._u=u; ph.style.backgroundImage=u; }
  }
  function size(){
    var w=parseInt($('pnl-w').value)||0, h=parseInt($('pnl-h').value)||0, W=+$('cols-val').textContent, H=+$('rows-val').textContent, im=photo();
    w=Math.max(1,Math.min(1000,w||W)); h=Math.max(1,Math.min(1000,h||H));
    if(im&&h!==H&&w===W) w=Math.max(1,Math.min(1000,Math.round(h*W/H)));
    if(w!==W||h!==H){ $('cols-custom').value=w; $('rows-custom').value=h; $('apply-custom').click(); $('cols-custom').value=$('rows-custom').value=''; }
    sync();
  }
  function weave(){
    var c=document.querySelector('.pnl-fab canvas'); if(!c||!c.offsetWidth) return;
    var d=Math.min(3,window.devicePixelRatio||1), w=Math.round(c.offsetWidth*d), h=Math.round(c.offsetHeight*d); c.width=w; c.height=h;
    try{ var m=/^#?(..)(..)(..)$/.exec(fabricColorHex), x=c.getContext('2d'), keep=_fabTileKey;
      x.fillStyle=_fabricPattern(parseInt(m[1],16),parseInt(m[2],16),parseInt(m[3],16),24*d); x.fillRect(0,0,w,h); _fabTileKey=keep;
      if(fabricKind()==='a'&&!_fabMacroReady) setTimeout(weave,500); }catch(e){}
  }
  function threads(){
    var l=$('thread-list'); if(!l||!made) return; var hex={};
    try{ var s={}; lastRender.finalIndices.forEach(function(i){ if(i>=0) s[i]=1; }); var P=activePalette(); for(var k in s) hex[P[k].label]='rgb('+P[k].r+','+P[k].g+','+P[k].b+')'; }catch(e){}
    [].forEach.call(l.children,function(r){ if(r.firstElementChild) return; var t=r.textContent, i=t.lastIndexOf(' — '); if(i<0) return; var n=t.slice(0,i);
      r.textContent=''; var dot=document.createElement('i'), b=document.createElement('b'), q=document.createElement('span'); dot.style.background=hex[n]||'transparent'; b.textContent=n; q.textContent=t.slice(i+3); r.append(dot,b,q); });
  }
  // small pictures of the four views: the same heart drawn four ways
  var H=['.11.11.','1111111','1112111','.11211.','..121..','...1...'];
  function pic(k){
    var s=k==='bw'?'#fff':k==='realistic'?'#f3ede2':'#fff', o='<rect width="54" height="46" fill="'+s+'"/>', C={1:'#c2334a',2:'#7c1730'};
    for(var y=0;y<7;y++) for(var x=0;x<9;x++){ var X=x*6, Y=y*6+2, v=(H[y]||'')[x-1]; if(k!=='realistic') o+='<path d="M'+(X+6)+' '+Y+'v6h-6" fill="none" stroke="#d9d4d0" stroke-width=".5"/>'; if(!C[v]){ if(k==='realistic') o+='<circle cx="'+X+'" cy="'+Y+'" r=".7" fill="#cfc5b4"/>'; continue; }
      if(k==='realistic') o+='<path d="M'+(X+1.2)+' '+(Y+4.8)+'l3.600-3.600" stroke="'+(v==='1'?'#9c2337':'#5c0f22')+'" stroke-width="2" stroke-linecap="round"/><path d="M'+(X+1.2)+' '+(Y+1.2)+'l3.600 3.600" stroke="'+(v==='1'?'#dd5168':'#96203d')+'" stroke-width="2" stroke-linecap="round"/>';
      else { if(k!=='bw') o+='<rect x="'+(X+.25)+'" y="'+(Y+.25)+'" width="5.5" height="5.5" fill="'+C[v]+'"/>';
        if(k!=='pattern'){ var f=k==='bw'?'#1d1d1f':'#fff'; o+=v==='1'?'<circle cx="'+(X+3)+'" cy="'+(Y+3)+'" r="1.500" fill="'+f+'"/>':'<path d="M'+(X+1.4)+' '+(Y+1.4)+'l3.200 3.200m0-3.200l-3.200 3.200" stroke="'+f+'" stroke-width="1"/>'; } } }
    return '<svg class="pnl-x pnl-raw" viewBox="0 0 54 46" aria-hidden="true">'+o+'</svg>';
  }
  function build(){
    if(made||!$('cols-range')||!$('pgv')) return; made={w:[],c:[],a:[],m:[]};
    // Pattern
    var W=$('cols-range').parentNode, R=$('rows-range').parentNode, B=$('pb-n').parentNode, cu=$('cols-custom').parentNode;
    [W,R].forEach(function(r,i){ cls(r,'pnl-r'); cls(r.querySelector('input[type=range]'),'pnl-hide'); cls(r.lastElementChild,'pnl-hide'); add(r,num(i?'pnl-h':'pnl-w',i?'Height':'Width',1000),r.querySelector(i?'#height-plus':'#width-plus')).addEventListener('change',size); });
    cls(cu,'pnl-hide'); cls($('height-auto-note'),'pnl-hide'); cls(B,'pnl-r pnl-z'); cls(B.nextElementSibling,'pnl-p'); wrap([W,R,B],'pnl-g');
    ['realistic','pattern','symbols','bw'].forEach(function(k){ var i=document.querySelector('#view-option-'+k+' .view-option-icon'); if(i){ i.insertAdjacentHTML('beforeend',pic(k)); made.a.push(i.lastElementChild); } });
    // Photo
    var z=$('upload-zone'), ph=el('div','pnl-ph pnl-raw'); add(z,ph,z.firstChild);
    var o=$('img-overlay-section'), c=$('clear-image-section'), a=$('adjust-colors-btn').parentNode, b=$('outline-btn').parentNode;
    cls(a,'pnl-o1'); cls(o,'pnl-o3'); cls(c,'pnl-o4'); wrap([o,c,a,b],'pnl-g pnl-acts');
    var l=$('color-limit-val').parentNode, r=$('color-limit'), cc=$('color-limit-custom').parentNode, t=$('bg-toggle').closest('.toggle-row'), s=$('img-brand-select'), sl=s.previousElementSibling;
    var col=wrap([l,r],'pnl-r pnl-col'); cls(l,'pnl-t'); cls($('color-limit-val'),'pnl-hide'); cls(cc,'pnl-hide');
    var k=num('pnl-k','Colours',125); add(col,k,r); k.addEventListener('change',function(){ var v=parseInt(k.value); if(v&&v!==+$('color-limit-val').textContent){ $('color-limit-custom').value=v; $('apply-color-limit').click(); } sync(); });
    cls(t,'pnl-r'); cls(s,'pnl-s'); var br=wrap([sl,s],'pnl-r pnl-z'); wrap([col,cc,t,br],'pnl-g');
    // Fabric
    var fg=$('fabric-grid'), fs=fg.parentNode, f=el('div','pnl-fab','<canvas></canvas>'); add(fs,f,fs.firstChild);
    var cr=$('fabric-custom-color').parentNode; cls(cr,'pnl-r pnl-z'); wrap([cr],'pnl-g');
    // Finish: every group folds; the two that need an object stay folded until there is one
    [].forEach.call(document.querySelectorAll('#pfn>.pfn-s:not(#pfn-plus)'),function(g){ var h=g.querySelector('h3'); if(!h||h._pnl) return; h._pnl=1; h.tabIndex=0; h.setAttribute('role','button');
      function flip(){ if(!on()) return; g._own=1; g.classList.toggle('pnl-c'); aria(g); }
      h.addEventListener('click',flip); h.addEventListener('keydown',function(e){ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); flip(); } }); });
    fold(); sync(); threads(); weave();
  }
  function aria(g){ var h=g.querySelector('h3'); if(h) h.setAttribute('aria-expanded',!g.classList.contains('pnl-c')); }
  function fold(){
    if(!made) return;
    ['pfn-bri','pfn-bk'].forEach(function(i){ var n=$(i), g=n&&n.closest('.pfn-s'); if(!g) return; var w=!!(i==='pfn-bk'?$('pfn-bri')||n:n).disabled;
      if(g._w!==w){ g._w=w; g._own=0; } g.classList.toggle('pnl-wait',w); if(!g._own) g.classList.toggle('pnl-c',w); aria(g); });
  }
  function undo(){
    if(!made) return; var m=made; made=null;
    m.a.forEach(function(n){ n.remove(); }); m.m.reverse().forEach(function(x){ x[0].replaceWith(x[1]); }); m.w.forEach(function(g){ g.remove(); });
    [].forEach.call($('thread-list').children,function(r){ var b=r.querySelector('b'), q=r.querySelector('span'); if(b&&q) r.textContent=b.textContent+' — '+q.textContent; });
    m.c.forEach(function(x){ x[1].split(' ').forEach(function(k){ x[0].classList.remove(k); }); }); $('upload-zone').classList.remove('pnl-has');
    ['height-minus','height-plus'].forEach(function(i){ $(i).classList.remove('pnl-lock'); });
  }
  function init(){
    if(!$('pgv')&&on()){ return setTimeout(init,60); }
    function st(){ on()?build():undo(); } st();
    new MutationObserver(st).observe(document.body,{attributes:true,attributeFilter:['class']});
    var q=0; function soon(){ if(!q) q=requestAnimationFrame(function(){ q=0; sync(); }); }
    var o=new MutationObserver(soon); ['cols-val','rows-val','color-limit-val','upload-label'].forEach(function(i){ if($(i)) o.observe($(i),{childList:true,characterData:true,subtree:true}); });
    if($('clear-image-section')) o.observe($('clear-image-section'),{attributes:true});
    new MutationObserver(threads).observe($('thread-list'),{childList:true});
    new MutationObserver(weave).observe($('fabric-label'),{childList:true,characterData:true,subtree:true});
    $('aida-select').addEventListener('change',weave); $('fabric-custom-color').addEventListener('input',weave); if($('vd-fabric-color')) $('vd-fabric-color').addEventListener('input',weave);
    if($('pfn-bri')) new MutationObserver(fold).observe($('pfn-bri'),{attributes:true,attributeFilter:['disabled']});
    new MutationObserver(function(){ if(made){ sync(); weave(); fold(); threads(); } }).observe($('sidebar'),{attributes:true,attributeFilter:['data-pdr-g']});
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',function(){ setTimeout(init,30); }); else setTimeout(init,30);
})();
