  /* v900: Pattern Assistant in the Editor's "Convert photo to pattern" window (Cristian 2 Jan 2027: "added here in Patternly because
     thats where we will work", "also can be a Plus Feature", style / detail / shading "by area or whole design").
     Sources: tools/photo-assistant/. The engine is copied from assistant.html by build.py (one source for both). */
  var S=%%TEXTS%%;
  function lang(){ var l='en'; try{ l=String(localStorage.getItem('pl_lang')||document.documentElement.lang||'en').slice(0,2); }catch(e){} return S[l]?l:'en'; }
  function tx(k,v){ var s=S[lang()][k]||S.en[k]||k; if(v) for(var i in v) s=s.split('{'+i+'}').join(v[i]); return s; }
  function $(i){ return document.getElementById(i); }
  function paid(){ return window.pfnPaid?pfnPaid():true; }
  function pg(k,d){ var v=window.plT?plT('pg.'+k):''; return v&&v!=='pg.'+k?v:d; }

  // ---- what is chosen ----
  var auto=false, on=false, whole=null, hand=false, areas=[], cur=-1, byArea=false, box=null, res=null, photo=false, KEY='ptly_pa';
  function clean(q){ q=q||{}; return {clean:[1,2,3].indexOf(+q.clean)<0?2:+q.clean,fresh:+q.fresh?1:0,dither:q.dither===undefined?2:[0,1,2].indexOf(+q.dither)<0?2:+q.dither}; }
  // v900: every area has its own filters as well. [key, text, from, to, neutral]
  var ROWS_=[['br','a_br',-100,100,0],['ct','a_ct',-100,100,0],['sa','a_sa',-100,100,0],['wa','a_wa',-100,100,0],['hue','a_hue',-180,180,0],['bw','a_bw',0,100,0],['sh','a_sh',0,100,0],['share','a_share',-100,100,0],['tidy','a_tidy',0,100,0],['soft','a_soft',0,10,2]], BOTH=['sh','tidy'];
  function full(q){ var o=clean(q); ROWS_.forEach(function(k){ var v=+(q||{})[k[0]]; o[k[0]]=q&&isFinite(v)&&q[k[0]]!==undefined?Math.min(k[3],Math.max(k[2],v)):k[4]; }); return o; }
  function engineSet(q){ return {clean:q.clean,fresh:q.fresh,dither:q.dither,tidy:(q.tidy||0)/100,share:Math.pow(4,(q.share||0)/100)}; }
  function inside(a,x,y){ // x, y from 0 to 1
    if(x<a.x0||x>a.x1||y<a.y0||y>a.y1) return false; if(!a.p) return true; var c=false; for(var i=0,j=a.p.length-1;i<a.p.length;j=i++){ var p=a.p[i], q=a.p[j]; if((p[1]>y)!==(q[1]>y)&&x<(q[0]-p[0])*(y-p[1])/(q[1]-p[1])+p[0]) c=!c; } return c;
  }
  function maskOf(a,W,H){ var m=new Float32Array(W*H); for(var y=0;y<H;y++)for(var x=0;x<W;x++) if(inside(a,(x+.5)/W,(y+.5)/H)) m[y*W+x]=1; return m; }
  function blur(m,W,H,r){ var t=new Float32Array(W*H), o=new Float32Array(W*H), x, y, q, n=2*r+1;
    for(y=0;y<H;y++){ q=0; for(x=-r;x<=r;x++) q+=m[y*W+Math.min(W-1,Math.max(0,x))]; for(x=0;x<W;x++){ t[y*W+x]=q/n; q+=m[y*W+Math.min(W-1,x+r+1)]-m[y*W+Math.max(0,x-r)]; } }
    for(x=0;x<W;x++){ q=0; for(y=-r;y<=r;y++) q+=t[Math.min(H-1,Math.max(0,y))*W+x]; for(y=0;y<H;y++){ o[y*W+x]=q/n; q+=t[Math.min(H-1,y+r+1)*W+x]-t[Math.max(0,y-r)*W+x]; } } return o; }
  function sharpen(d,w,h,v,m){ var k=v/100*2.2, c, i, n=w*h; for(c=0;c<3;c++){ var a=new Float32Array(n); for(i=0;i<n;i++) a[i]=d[i*4+c]; var b=blur(a,w,h,2); for(i=0;i<n;i++){ var z=m?m[(((i/w)|0)/3|0)*(w/3)+((i%w)/3|0)]:1; if(z) d[i*4+c]=a[i]+k*z*(a[i]-b[i]); } } }   // d is a clamped array
  function filters(d,W,H,a){ // the area's own filters, with a soft edge so no hard line shows; d is the picture at 3 x the stitches
    var q=a.set, any=q.br||q.ct||q.sa||q.wa||q.hue||q.bw; if(!any&&!q.sh) return; var m=maskOf(a,W,H); if(q.soft) m=blur(m,W,H,q.soft); if(q.sh) sharpen(d,W*3,H*3,q.sh,m); if(!any) return;
    var e=new Uint8ClampedArray(d), was=cvAdj; cvAdj={br:q.br,ct:q.ct,sa:q.sa,wa:q.wa,hue:q.hue,bw:q.bw,style:'balanced'}; try{ cvApplyAdjust(e); }finally{ cvAdj=was; }
    for(var y=0;y<H*3;y++)for(var x=0;x<W*3;x++){ var w=m[(y/3|0)*W+(x/3|0)]; if(w<=0) continue; var i=(y*W*3+x)*4; for(var c=0;c<3;c++) d[i+c]+=(e[i+c]-d[i+c])*w; }
  }
  function saved(){ try{ return JSON.parse(localStorage.getItem(KEY)||'null'); }catch(e){ return null; } }
  function keep(){ try{ localStorage.setItem(KEY,JSON.stringify({set:whole})); }catch(e){} }

  // ---- the engine, one picture at a time; only the newest wish counts ----
  var worker=null, running=null, next=null;
  function engine(job,cb){ next={job:job,cb:cb}; pump(); }
  function pump(){
    if(running||!next) return; running=next; next=null;
    try{
      if(!worker){ worker=new Worker(URL.createObjectURL(new Blob([$('pla-engine').textContent],{type:'text/javascript'})));
        worker.onmessage=function(e){ var r=running; running=null; if(!next) r.cb(e.data.ok?e.data.r:null,e.data.error); pump(); };
        worker.onerror=function(e){ var r=running; running=null; worker=null; if(r&&!next) r.cb(null,e.message||'error'); pump(); }; }
      var j=running.job(); worker.postMessage(j,[j.big.buffer]);
    }catch(err){ var r=running; running=null; r.cb(null,err.message); }
  }
  // a plain border around the picture (white paper, one colour) stays out of the chart
  function trim(img){
    var nw=img.naturalWidth||img.width, nh=img.naturalHeight||img.height, k=Math.max(4,Math.ceil(Math.max(nw,nh)/400)), w=Math.max(1,Math.floor(nw/k)), h=Math.max(1,Math.floor(nh/k)), full={x:0,y:0,w:nw,h:nh};
    if(w<16||h<16) return full;
    var c=document.createElement('canvas'); c.width=w; c.height=h; var g=c.getContext('2d'); g.fillStyle='#fff'; g.fillRect(0,0,w,h); g.imageSmoothingQuality='high'; g.drawImage(img,0,0,w,h);
    var d=g.getImageData(0,0,w,h).data, x, y, m=[0,1,2].map(function(ch){ var v=[]; for(x=0;x<w;x++) v.push(d[x*4+ch],d[((h-1)*w+x)*4+ch]); for(y=0;y<h;y++) v.push(d[y*w*4+ch],d[(y*w+w-1)*4+ch]); v.sort(function(a,b){ return a-b; }); return v[v.length>>1]; });
    function plain(x,y){ var i=(y*w+x)*4; return Math.abs(d[i]-m[0])<12&&Math.abs(d[i+1]-m[1])<12&&Math.abs(d[i+2]-m[2])<12; }
    function row(y){ var n=0; for(var x=0;x<w;x++) if(plain(x,y)) n++; return n/w>0.97; } function col(x){ var n=0; for(var y=0;y<h;y++) if(plain(x,y)) n++; return n/h>0.97; }
    var t=0,b=0,l=0,r=0; while(t<h/4&&row(t)) t++; while(b<h/4&&row(h-1-b)) b++; while(l<w/4&&col(l)) l++; while(r<w/4&&col(w-1-r)) r++;
    if(Math.max(t,b,l,r)<2) return full; function e(n){ return n?(n+1)*k:0; } return {x:e(l),y:e(t),w:nw-e(l)-e(r),h:nh-e(t)-e(b)};
  }
  function small(img,b,w,h,adjust){ // clean area average; see-through parts become white and are left empty later
    var c=document.createElement('canvas'), sw=b.w, sh=b.h, src=c, t, q; c.width=b.w; c.height=b.h; q=c.getContext('2d'); q.drawImage(img,b.x,b.y,b.w,b.h,0,0,b.w,b.h);
    while(sw/2>w*1.5){ t=document.createElement('canvas'); t.width=Math.round(sw/2); t.height=Math.round(sh/2); q=t.getContext('2d'); q.imageSmoothingQuality='high'; q.drawImage(src,0,0,t.width,t.height); src=t; sw=t.width; sh=t.height; }
    t=document.createElement('canvas'); t.width=w; t.height=h; q=t.getContext('2d'); q.imageSmoothingQuality='high'; q.drawImage(src,0,0,w,h);
    var d=q.getImageData(0,0,w,h).data; if(adjust) cvApplyAdjust(d);
    for(var i=0;i<d.length;i+=4){ var a=d[i+3]; if(a<255) for(var k=0;k<3;k++) d[i+k]=d[i+k]*a/255+255-a; } return d;
  }
  function threads(brand){ var ids=[], rgb=[]; PALETTES[brand].colours.forEach(function(c,i){ if(!c.blend){ ids.push(i); rgb.push([c.r,c.g,c.b]); } }); return {ids:ids,rgb:rgb}; }
  // q = {img,box,W,H,K,brand,set,areas,adjust,fixed (palette numbers),area+sets}. cb gets {W,H,g: palette number per stitch or -1, pic, n, need, asked, stray}
  function make(q,cb){
    var T=threads(q.brand), W=q.W, H=q.H, hole=null;
    engine(function(){
      var big=small(q.img,q.box,W*3,H*3,q.adjust), j, i, x, y;
      for(y=0;y<H;y++)for(x=0;x<W;x++){ i=((y*3+1)*W*3+x*3+1)*4; if(big[i+3]<128){ hole=hole||new Uint8Array(W*H); hole[y*W+x]=1; } }
      if(q.set.sh) sharpen(big,W*3,H*3,q.set.sh); (q.areas||[]).forEach(function(a){ filters(big,W,H,a); });
      j={big:big,W:W,H:H,K:Math.min(q.K,T.ids.length,MAX_COLOURS),threads:T.rgb,sets:[engineSet(q.set)].concat((q.areas||[]).map(function(a){ return engineSet(a.set); }))};
      if(q.areas&&q.areas.length){ j.area=new Uint8Array(W*H); q.areas.forEach(function(a,k){ maskOf(a,W,H).forEach(function(v,i){ if(v) j.area[i]=k+1; }); }); }
      if(q.fixed){ j.fixed=q.fixed.map(function(p){ return T.ids.indexOf(p); }).filter(function(p){ return p>=0; }); if(!j.fixed.length) throw new Error('no threads'); }
      return j;
    },function(r,err){ if(!r){ cb(null,err); return; } var g=new Int16Array(W*H), u={}; for(var i=0;i<g.length;i++){ g[i]=hole&&hole[i]?-1:T.ids[r.threadIdx[r.idx[i]]]; if(g[i]>=0) u[g[i]]=1; }
      cb({W:W,H:H,g:g,pic:r.pic,n:Object.keys(u).length,need:r.need,asked:r.asked,stray:r.stray/(W*H)}); });
  }

  // ---- the photo window ----
  function sizeNow(){ var W=Math.max(40,cvW); return {W:W,H:Math.max(10,Math.round(W*box.h/box.w))}; }
  function wish(){ var z=sizeNow(); return {img:uploadedImg,box:box,W:z.W,H:z.H,K:cvColors,brand:cvBrand,set:full(whole),areas:areas.map(function(a){ return {x0:a.x0,y0:a.y0,x1:a.x1,y1:a.y1,p:a.p,set:full(a.set)}; }),adjust:true}; }
  function key(q){ return JSON.stringify([q.W,q.H,q.K,q.brand,q.set,q.areas,cvAdj]); }
  var wanted='', waiters=[];
  function request(){ // starts the engine when the picture shown is not what is asked for
    var q=wish(), k=key(q); if(res&&res.key===k&&res.img===uploadedImg){ busy(false); return true; }
    if(wanted!==k){ wanted=k; busy(true); var im=uploadedImg; make(q,function(r,err){ wanted=''; busy(false); if(im!==uploadedImg) return;
      if(!r){ toast('⚠ '+tx('err')); console.error('Pattern Assistant:',err); waiters.splice(0).forEach(function(f){ f(false); }); return; } r.key=k; r.img=im; r.brand=q.brand; r.q=q; res=r; if(auto&&r.need){ auto=false; var n=Math.min(120,MAX_COLOURS,r.need); if(Math.abs(n-cvColors)>=2){ cvColors=n; $('cv-col-range').value=n; $('cv-col-val').textContent=n; cvQueue(); return; } } draw(); waiters.splice(0).forEach(function(f){ f(true); }); }); }
    return false;
  }
  function busy(b){ $('pla-busy').classList.toggle('on',!!b); }
  function render(){ // called by cvRender; true = this window is ours
    frame(); if(!on||!uploadedImg) return false; if(!box) box=trim(uploadedImg); request(); draw(); return true;
  }
  function draw(){
    if(!on) return; var cv=$('cv-canvas'), z=sizeNow(), b=cvBorder|0, TW=z.W+2*b, TH=z.H+2*b, x=cv.getContext('2d'), t=document.createElement('canvas');
    cv.width=TW; cv.height=TH; if(b){ x.fillStyle='#f2ebe2'; x.fillRect(0,0,TW,TH); }
    if(photo||!res||res.img!==uploadedImg){ var s=Math.max(1,Math.min(4,Math.floor(900/TW))); cv.width=TW*s; cv.height=TH*s; x.fillStyle='#f2ebe2'; if(b) x.fillRect(0,0,TW*s,TH*s); x.drawImage(uploadedImg,box.x,box.y,box.w,box.h,b*s,b*s,z.W*s,z.H*s); }
    else { var P=PALETTES[res.brand].colours, im, d, i; t.width=res.W; t.height=res.H; im=t.getContext('2d').createImageData(res.W,res.H); d=im.data; for(i=0;i<res.g.length;i++){ var c=P[res.g[i]]; if(c){ d[i*4]=c.r; d[i*4+1]=c.g; d[i*4+2]=c.b; d[i*4+3]=255; } }
      t.getContext('2d').putImageData(im,0,0); x.imageSmoothingEnabled=false; x.drawImage(t,b,b,z.W,z.H); }
    var st=cv.parentElement, sc=Math.min((st.clientWidth-16)/TW,(st.clientHeight-16)/TH); cv.style.width=Math.round(TW*sc)+'px'; cv.style.height=Math.round(TH*sc)+'px';
    $('cv-info').textContent=TW+' × '+TH+' '+tx('st')+' · ~'+(TW/5.5).toFixed(0)+' × '+(TH/5.5).toFixed(0)+' cm / 14ct'+(res?' · '+res.n+' '+PALETTES[res.brand].name+' '+tx('co')+' · '+tx('stray')+' '+(res.stray*100).toFixed(1)+'%':'');
    need(); marks();
  }
  // suggested number of colours: one tap uses it
  function need(){
    var e=$('pla-need'), d=res&&res.need?res.need-res.asked:0; e.style.display=on&&res&&res.need?'':'none'; if(!on||!res) return;
    var n=Math.min(120,res.need), go=d>=3||d<=-5; e.disabled=!go; e.textContent=go?tx(d>0?'need':'enough',{n:n}):tx('fits'); e.onclick=function(){ cvColors=n; $('cv-col-range').value=n; $('cv-col-val').textContent=n; cvQueue(); };
  }

  // ---- areas: a box on the preview with its own style, detail and shading ----
  var drag=null;
  function spot(e){ var r=$('cv-canvas').getBoundingClientRect(), z=sizeNow(), b=cvBorder|0, k=r.width/(z.W+2*b); var f=function(v){ return Math.min(1,Math.max(0,v)); }; return [f(((e.clientX-r.left)/k-b)/z.W),f(((e.clientY-r.top)/k-b)/z.H)]; }
  function around(d){ var P=d.p||[d.a,d.b||d.a], X=P.map(function(q){ return q[0]; }), Y=P.map(function(q){ return q[1]; }), o={x0:Math.min.apply(0,X),x1:Math.max.apply(0,X),y0:Math.min.apply(0,Y),y1:Math.max.apply(0,Y)}; if(d.p) o.p=d.p; return o; }
  function marks(){
    var o=$('pla-ov'); o.style.display=on&&byArea?'':'none'; if(!on||!byArea) return; var cv=$('cv-canvas'), z=sizeNow(), b=cvBorder|0, k=cv.offsetWidth/(z.W+2*b), L=areas.slice(); if(drag&&drag.b) L=L.concat(around(drag));
    var X=function(v){ return (cv.offsetLeft+(b+v*z.W)*k).toFixed(1); }, Y=function(v){ return (cv.offsetTop+(b+v*z.H)*k).toFixed(1); }, h='', t='';
    L.forEach(function(a,i){ var P=a.p||[[a.x0,a.y0],[a.x1,a.y0],[a.x1,a.y1],[a.x0,a.y1]], pts=P.map(function(q){ return X(q[0])+','+Y(q[1]); }).join(' '), on=i===cur&&!drag||i>=areas.length; h+='<polygon class="o'+(on?' on':'')+'" points="'+pts+'"/><polygon class="i" points="'+pts+'"/>'; if(i<areas.length) t+='<b style="left:'+(+X(a.p?P[0][0]:a.x0)+4)+'px;top:'+(+Y(a.p?P[0][1]:a.y0)+4)+'px">'+(i+1)+'</b>'; });
    o.innerHTML='<svg aria-hidden="true">'+h+'</svg>'+t;
  }
  function press(e){ if(!on||!byArea||!paid()||e.button>0) return; e.preventDefault(); drag={a:spot(e),id:e.pointerId}; if(hand) drag.p=[drag.a]; try{ $('cv-stage').setPointerCapture(e.pointerId); }catch(x){} }
  function move(e){ if(!drag||e.pointerId!==drag.id) return; drag.b=spot(e); if(drag.p){ var l=drag.p[drag.p.length-1]; if(Math.hypot(l[0]-drag.b[0],l[1]-drag.b[1])>0.006) drag.p.push(drag.b.map(function(v){ return Math.round(v*1000)/1000; })); } marks(); }
  function lift(e){
    if(!drag||e.pointerId!==drag.id) return; var d=drag, z=sizeNow(), o=around(d), q=d.b||d.a; drag=null;
    if((o.x1-o.x0)*z.W<4||(o.y1-o.y0)*z.H<4){ for(var i=areas.length-1;i>=0;i--) if(inside(areas[i],q[0],q[1])){ cur=i; break; } }
    else if(areas.length<12){ o.set=full(clean(whole)); areas.push(o); cur=areas.length-1; }
    fill(); marks();
  }

  // ---- the controls ----
  function sel(id,k,opts,v,dis){ return '<label for="'+id+'"><span>'+tx(k)+'</span><select id="'+id+'"'+(dis?' disabled':'')+'>'+opts.map(function(o){ return '<option value="'+o[0]+'"'+(o[0]===v?' selected':'')+'>'+tx(o[1])+'</option>'; }).join('')+'</select></label>'; }
  function three(p,s,dis){ return sel(p+'-fresh','style',[[0,'s0'],[1,'s1']],s.fresh,dis)+sel(p+'-clean','detail',[[1,'d1'],[2,'d2'],[3,'d3']],s.clean,dis)+sel(p+'-dither','shading',[[2,'h2'],[0,'h0'],[1,'h1']],s.dither,dis); }
  function seg(a,v,l,x){ return '<button type="button" data-'+a+'="'+v+'"'+(x?' class="active"':'')+' aria-pressed="'+!!x+'">'+l+'</button>'; }
  function num(k,s){ var v=s[k[0]]; return (k[2]<0&&v>0?'+':'')+v+(k[0]==='hue'?'°':''); }
  function fill(){
    var p=$('pla'), free=!paid(), s=byArea?(areas[cur]?areas[cur].set:null):whole, h='';
    if(on&&free){ var a=lucasAuth()||{}; h+='<div id="pla-lock"><p>'+tx('p_s')+'</p>'+(a.trialUsed?'':'<button type="button" id="pla-try">'+pg('trial','Start your 2-week free trial')+'</button>')+'<button type="button" id="pla-plans">'+pg('plans','See plans')+'</button></div>'; }
    else if(on) h+='<div class="cv-tabs">'+seg('by',0,tx('whole'),!byArea)+seg('by',1,tx('area'),byArea)+'</div>'+
      (byArea?'<div class="cv-tabs">'+seg('sh',0,tx('box'),!hand)+seg('sh',1,tx('hand'),hand)+'</div><p class="cv-hint">'+tx(hand?'hint2':'hint')+'</p>'+(areas.length?'<div id="pla-chips">'+areas.map(function(_,i){ return '<span class="'+(i===cur?'on':'')+'"><button type="button" data-ar="'+i+'">'+tx('an',{n:i+1})+'</button><button type="button" data-rm="'+i+'" aria-label="'+tx('rm')+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7 7 17"/></svg></button></span>'; }).join('')+'</div>':''):'')+
      (byArea&&!s?'':'<div id="pla-set">'+three('pla',s||whole)+'</div><div id="pla-rows">'+ROWS_.filter(function(k){ return byArea||BOTH.indexOf(k[0])>=0; }).map(function(k){ return '<label><span>'+tx(k[1])+'</span><output>'+num(k,s)+'</output><input type="range" data-r="'+k[0]+'" min="'+k[2]+'" max="'+k[3]+'" value="'+s[k[0]]+'"></label>'; }).join('')+(byArea?'<button type="button" id="pla-zero">'+tx('zero')+'</button>':'')+'</div>');
    p.innerHTML=h;
    p.querySelectorAll('[data-by]').forEach(function(b){ b.onclick=function(){ byArea=b.dataset.by==='1'; if(byArea&&!areas[cur]) cur=areas.length-1; fill(); marks(); }; });
    p.querySelectorAll('[data-ar]').forEach(function(b){ b.onclick=function(){ cur=+b.dataset.ar; fill(); marks(); }; });
    p.querySelectorAll('[data-rm]').forEach(function(b){ b.onclick=function(){ areas.splice(+b.dataset.rm,1); cur=areas.length-1; fill(); cvQueue(); }; });
    ['fresh','clean','dither'].forEach(function(k){ var e=$('pla-'+k); if(e) e.onchange=function(){ s[k]=+e.value; if(s===whole) keep(); cvQueue(); }; });
    p.querySelectorAll('[data-sh]').forEach(function(b){ b.onclick=function(){ hand=b.dataset.sh==='1'; fill(); }; });
    p.querySelectorAll('[data-r]').forEach(function(e){ var k=ROWS_.filter(function(q){ return q[0]===e.dataset.r; })[0]; e.oninput=function(){ s[k[0]]=+e.value; e.parentNode.querySelector('output').textContent=num(k,s); if(s===whole) keep(); cvQueue(); }; });
    if($('pla-zero')) $('pla-zero').onclick=function(){ areas[cur].set=full(clean(whole)); fill(); cvQueue(); };
    if($('pla-try')) $('pla-try').onclick=function(){ prStartTrial(); }; if($('pla-plans')) $('pla-plans').onclick=function(){ openPricing(); };
    $('cv-stage').classList.toggle('pla-draw',on&&byArea&&!free);
  }
  function frame(){ // things around our controls that depend on the method
    var c=$('cv-tabs').querySelector('[data-t=confetti]'); c.style.display=on?'none':''; $('pla-photo').style.display=on?'':'none'; $('pla-photo').textContent=tx(photo?'chart':'photo');
    $('cv-rec-hint').style.display=on?'none':'';
    if(!on){ $('pla-need').style.display='none'; busy(false); $('pla-ov').style.display='none'; }
  }
  function limits(){ var w=$('cv-w-range'), c=$('cv-col-range'); w.max=on?600:400; w.min=on?40:20; c.max=on?120:60; cvW=Math.min(+w.max,Math.max(+w.min,cvW)); cvColors=Math.min(+c.max,cvColors); w.value=cvW; c.value=cvColors; $('cv-w-val').textContent=cvW; $('cv-col-val').textContent=cvColors; }
  var waiting=0, go=false, hd0='', before=null, used_=false;
  window.plaOpen=function(){ // a new photo
    res=null; box=null; areas=[]; cur=-1; byArea=false; hand=false; photo=false; wanted=''; waiters=[]; var s=saved(); whole=full(s&&s.set); on=go; go=false; if(on&&cvCcOn){ var cc=$('cv-cc-on'); cc.checked=false; cc.dispatchEvent(new Event('change')); }
    var hd=document.querySelector('#cv-head b'); hd0=hd0||hd.textContent; hd.textContent=on?tx('assist'):hd0;
    if(on){ var w=uploadedImg.naturalWidth||uploadedImg.width; cvW=Math.round(Math.min(250,Math.max(80,w/3))/5)*5; cvColors=60; auto=true; }   // the number of colours starts at what the design needs; people take it down from there
    limits(); fill(); frame();
    clearInterval(waiting); waiting=setInterval(function(){ if(!$('cv-modal').classList.contains('open')){ clearInterval(waiting); if(before&&!used_){ uploadedImg=before.im; } before=null; return; } if($('pla-lock')&&paid()){ fill(); cvQueue(); } },400);   // Plus just started
  };
  window.plaRender=render;
  window.plaIsOn=function(){ return on; };

  // ---- onto the canvas ----
  function put(r,brand,b,full){ // full = a new pattern of this size; otherwise the canvas is already the right size
    var W=r.W+2*b, H=r.H+2*b, P=PALETTES[brand].colours, u=new Set(), cnt={}, x, y, k;
    if(full){ [['cols',W],['rows',H]].forEach(function(q){ var e=$(q[0]+'-range'); if(q[1]>+e.max) e.max=q[1]; e.value=q[1]; if($(q[0]+'-val')) $(q[0]+'-val').textContent=q[1]; }); initGrid(W,H,false); }
    saveState('Pattern Assistant');
    var back=null; if(backgroundRGB){ var c=document.createElement('canvas'); c.width=r.W; c.height=r.H; c=c.getContext('2d'); c.drawImage(uploadedImg,0,0,r.W,r.H); back=c.getImageData(0,0,r.W,r.H).data; }
    grid=Array.from({length:H},function(){ return Array(W).fill(null); });
    for(y=0;y<r.H;y++)for(x=0;x<r.W;x++){ k=r.g[y*r.W+x]; if(k<0) continue; if(back){ var i=(y*r.W+x)*4; if(colorDist({r:back[i],g:back[i+1],b:back[i+2]},backgroundRGB)<625) continue; } grid[y+b][x+b]=k; cnt[k]=(cnt[k]||0)+1; }
    knots=[]; lines=[]; var top=Object.keys(cnt).map(Number).sort(function(a,c){ return cnt[c]-cnt[a]; }); workingPalette=new Set(top); if(top.length) setActiveColor(top[0]); buildWorkingPalette(); buildPalette();
    var flat=[]; grid.forEach(function(q){ q.forEach(function(v){ flat.push(v===null?-1:v); }); }); lastRender={w:W,h:H,finalIndices:flat,reducedPalette:top.map(function(i){ return Object.assign({},P[i],{idx:i}); }),topColorIndices:top};
    render_(); updateCartPreview(); if(typeof updateColourCount==='function') updateColourCount();
    if(window.pfnPicSave){ var a=new Uint8Array(W*H).fill(255), s=''; for(y=0;y<r.H;y++)for(x=0;x<r.W;x++) a[(y+b)*W+x+b]=r.pic[y*r.W+x]; for(y=0;y<a.length;y+=8192) s+=String.fromCharCode.apply(null,a.subarray(y,y+8192)); try{ pfnPicSave(W,H,btoa(s)); }catch(e){} }
    toast(tx('done',{n:top.length,b:PALETTES[brand].name}));
  }
  function render_(){ window.render(); }
  function setBrand(k){ if(k===currentBrand) return; currentBrand=k; var e=$('brand-select'); if(e) e.value=k; e=$('img-brand-select'); if(e) e.value=k; $('brand-label').textContent=PALETTES[k].name; workingPalette.clear(); libSelection.clear(); updateLibAddBar(); }
  // the photo is kept cut and adjusted exactly as it was charted, so "Show photo over pattern" lines up
  function bake(){
    var full=box.x===0&&box.y===0&&box.w===uploadedImg.naturalWidth&&box.h===uploadedImg.naturalHeight, adj=cvAdj.br||cvAdj.ct||cvAdj.sa||cvAdj.wa||cvAdj.hue||cvAdj.bw||cvAdj.style!=='balanced'; if(full&&!adj) return Promise.resolve();
    var k=Math.min(1,2400/Math.max(box.w,box.h)), c=document.createElement('canvas'), g; c.width=Math.round(box.w*k); c.height=Math.round(box.h*k); g=c.getContext('2d'); g.imageSmoothingQuality='high'; g.drawImage(uploadedImg,box.x,box.y,box.w,box.h,0,0,c.width,c.height);
    if(adj){ var d=g.getImageData(0,0,c.width,c.height); cvApplyAdjust(d.data); g.putImageData(d,0,0); }
    return new Promise(function(ok){ var im=new Image(); im.onload=function(){ uploadedImg=im; ok(); }; im.src=c.toDataURL('image/png'); });
  }
  window.plaApply=async function(){ // Convert: false = not done, the window stays open
    if(!paid()){ openPricing(); return false; }
    if(!request()){ var good=await new Promise(function(f){ waiters.push(f); }); if(!good) return false; }
    used_=true; var r=res, q=r.q; await bake(); setBrand(q.brand); cvAdj={br:0,ct:0,sa:0,wa:0,hue:0,bw:0,style:'balanced'};
    colorLimitEl.value=Math.min(60,cvColors); if(cvColors>60) colorLimitEl.dataset.customValue=cvColors; else delete colorLimitEl.dataset.customValue; $('color-limit-val').textContent=cvColors;
    window.cvBorderStitches=cvBorder|0; window._plaOn={set:q.set,areas:q.areas}; $('upload-label').textContent='✅ '+cvFileName; backgroundRGB=null; if($('bg-toggle').checked) detectBackground(uploadedImg);
    put(r,q.brand,cvBorder|0,true); if(typeof fitZoomToView==='function') fitZoomToView(); statsBump('photos'); updateHeightLock(); return true;
  };
  // size, number of colours or threads changed afterwards: made again the same way, not with the quick converter
  var later=0;
  window.plaAgain=function(){
    if(!window._plaOn||!uploadedImg) return false; clearTimeout(later);
    later=setTimeout(function(){ var o=window._plaOn, im=uploadedImg, C=COLS, R=ROWS, br=currentBrand, b=Math.max(0,Math.min(Math.floor((Math.min(C,R)-1)/2),window.cvBorderStitches|0)); if(!o||!im||C-2*b<10||R-2*b<10) return;
      make({img:im,box:{x:0,y:0,w:im.naturalWidth,h:im.naturalHeight},W:C-2*b,H:R-2*b,K:parseInt(colorLimitEl.dataset.customValue||colorLimitEl.value)||40,brand:br,set:full(o.set),areas:o.areas},function(r){ if(r&&im===uploadedImg&&C===COLS&&R===ROWS&&br===currentBrand) put(r,br,b,false); });
    },250); return true;
  };
  // Finish: an object, or the whole design, once more from the photo with the threads the design already has. cb(stitches) or cb(null)
  window.plaFromPhoto=function(set,used,cb){
    var b=window.cvBorderStitches|0, W=COLS-2*b, H=ROWS-2*b, im=uploadedImg, C=COLS, R=ROWS; if(!im||W<10||H<10){ cb(null); return; }
    make({img:im,box:{x:0,y:0,w:im.naturalWidth,h:im.naturalHeight},W:W,H:H,K:Math.max(8,used.length),brand:currentBrand,set:full(set),fixed:used},function(r){ if(!r||C!==COLS||R!==ROWS||im!==uploadedImg){ cb(null); return; } var g=new Int16Array(C*R).fill(-1); for(var y=0;y<H;y++)for(var x=0;x<W;x++) g[(y+b)*C+x+b]=r.g[y*W+x]; cb(g); });
  };
  window.plaThree=three;

  // ---- its own button in the left menu (Cristian 2 Jan: "should be added as separate Plus option, where we will upload photo from there") ----
  function start(img,name){ before={im:uploadedImg}; used_=false; uploadedImg=img; go=true; cvOpen(name); }
  function take(file){
    if(!file||!/^image\//.test(file.type)){ if(file) toast(tx('badpic')); return; }
    var im=new Image(), rd=new FileReader(), nm=file.name.replace(/\.[^.]+$/,'').slice(0,40)||'My Pattern'; im.onerror=function(){ toast(tx('badpic')); };
    im.onload=function(){ var some=grid.some(function(r){ return r.some(function(v){ return v!==null&&v!==undefined; }); }); if(some) pjGuardedLeave(function(){ pjNewPattern(nm); start(im,file.name); }); else { $('pattern-name').value=nm; $('pattern-name').dispatchEvent(new Event('input',{bubbles:true})); start(im,file.name); } };
    rd.onload=function(){ im.src=rd.result; }; rd.readAsDataURL(file);
  }
  function panel(){
    var p=$('pas'); if(!p) return; var free=!paid(), a=lucasAuth()||{}, ok='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.500 4.500 4.500L19 7.500"/></svg>', li='<ul>'+['l1','l2','l3'].map(function(k){ return '<li>'+ok+'<span>'+tx(k)+'</span></li>'; }).join('')+'</ul>';
    p._k=lang()+free+!!uploadedImg;
    p.innerHTML='<div class="pas-s"><h3>'+tx('assist')+(free?' <small>Plus</small>':'')+'</h3><p>'+tx('p_t')+'</p>'+li+(free?
      (a.trialUsed?'':'<button type="button" id="pas-try" class="pas-go">'+pg('trial','Start your 2-week free trial')+'</button>')+'<button type="button" id="pas-plans">'+pg('plans','See plans')+'</button>':
      '<button type="button" id="pas-up"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 16V5M7.500 9.500 12 5l4.500 4.500M5 19h14"/></svg><b>'+tx('up')+'</b><span>'+tx('drop')+'</span></button><input type="file" id="pas-file" accept="image/*" hidden>'+(uploadedImg?'<button type="button" id="pas-same">'+tx('same')+'</button><p>'+tx('same2')+'</p>':''))+'</div>';
    if(free){ if($('pas-try')) $('pas-try').onclick=function(){ prStartTrial(); }; $('pas-plans').onclick=function(){ openPricing(); }; return; }
    var u=$('pas-up'), f=$('pas-file'); u.onclick=function(){ f.click(); }; f.onchange=function(){ var x=f.files[0]; f.value=''; take(x); };
    ['dragenter','dragover'].forEach(function(t){ u.addEventListener(t,function(e){ e.preventDefault(); u.classList.add('over'); }); }); ['dragleave','drop'].forEach(function(t){ u.addEventListener(t,function(e){ e.preventDefault(); u.classList.remove('over'); }); }); u.addEventListener('drop',function(e){ take(e.dataTransfer.files[0]); });
    if($('pas-same')) $('pas-same').onclick=function(){ start(uploadedImg,$('pattern-name').value||'photo'); };
  }
  function shown(){ var s=$('sidebar'); return s&&s.getAttribute('data-pdr-g')==='assist'&&document.body.classList.contains('pdr-open'); }
  var was=false; function watch(){ var s=shown(); if(s&&(!was||$('pas')._k!==lang()+!paid()+!!uploadedImg)){ panel(); if(!was&&!paid()&&window.pfnAsk) pfnAsk(); } was=s; }
  try{ var T0=window.PL_I18N; if(T0) for(var l0 in S){ T0[l0]=T0[l0]||{}; T0[l0]['pdr.assist']=S[l0].rail; } }catch(e){}
  function init(){
    var sb=$('sidebar'); if(sb){ var pn=document.createElement('div'); pn.id='pas'; pn.setAttribute('data-pdr','assist'); sb.appendChild(pn); new MutationObserver(watch).observe(document.body,{attributes:true,attributeFilter:['class']}); new MutationObserver(watch).observe(sb,{attributes:true,attributeFilter:['data-pdr-g']}); setInterval(watch,1200); }
    var st=$('cv-stage'); if(!st) return; ['cv-col-range','cv-col-minus','cv-col-plus'].forEach(function(i){ ['input','click'].forEach(function(e){ $(i).addEventListener(e,function(){ auto=false; }); }); }); st.addEventListener('pointerdown',press); st.addEventListener('pointermove',move); st.addEventListener('pointerup',lift); st.addEventListener('pointercancel',function(){ drag=null; marks(); });
    $('pla-photo').onpointerdown=function(e){ e.stopPropagation(); }; $('pla-photo').onclick=function(){ photo=!photo; frame(); draw(); }; $('pla-busy').textContent=tx('busy'); window.addEventListener('resize',function(){ if(on&&$('cv-modal').classList.contains('open')) draw(); });
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init); else init();
