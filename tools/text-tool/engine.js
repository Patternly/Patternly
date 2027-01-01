/* v865: new Text tool (Cristian 1 Jan 2027). Text becomes real stitches straight away: small alphabets drawn stitch by stitch,
   regular typefaces turned into stitches, and alphabets in backstitch. Shapes (arch, wave ...), effects, and text that can be
   opened again after it was placed. ptx-data holds the small and backstitch alphabets (made by tools/text-tool/data.py from
   SIL Open Font License fonts and the Hershey fonts); typefaces load from Google Fonts, in the apps from vendor/tfonts. */
(function(){
  var D=window.PTX_DATA, TF=window.PTX_FONTS, A64='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  var FONTS=[]; for(var k in D) FONTS.push({id:k,n:D[k].n,k:k.charAt(0)==='p'?'px':'bs',cat:k.charAt(0)==='p'?'small':'back',cyr:!!D[k].g['ж']});
  TF.forEach(function(f){ FONTS.push({id:'t:'+f[0],n:f[0],k:'tf',cat:f[2],cyr:!!f[3],w:f[1],fam:f[0]}); });
  function font(id){ for(var i=0;i<FONTS.length;i++) if(FONTS[i].id===id) return FONTS[i]; return FONTS[0]; }
  // ---- letters that an alphabet does not have: same letter without its accent, or the nearest spelling
  var SUB={'ß':'ss','ł':'l','Ł':'L','ø':'o','Ø':'O','đ':'d','Đ':'D','ı':'i','æ':'ae','Æ':'AE','œ':'oe','Œ':'OE','“':'"','”':'"','„':'"','«':'"','»':'"','’':"'",'‘':"'",'‚':',','–':'-','—':'-','…':'...'};
  function glyphs(d,line){ var o=[]; Array.from(line).forEach(function(c){ if(d.g[c]){ o.push(d.g[c]); return; } var b=SUB[c]||c.normalize('NFD').charAt(0); Array.from(b).forEach(function(x){ o.push(d.g[x]||d.g[x.toUpperCase()]||d.g['?']||[3]); }); }); return o; }
  function bitsOf(g){ if(!g.b){ var n=g[3]*Math.ceil(g[4].length*6/g[3]), b=[]; for(var i=0;i<g[4].length;i++){ var v=A64.indexOf(g[4].charAt(i)); for(var j=5;j>=0;j--) b.push(v>>j&1); } g.b=b; } return g.b; }
  // ---- typefaces
  var cssDone=false, mine={};
  function css(){
    if(cssDone) return; cssDone=true; var app=window.PL_VENDOR&&PL_VENDOR.app, l=document.createElement('link'); l.rel='stylesheet';
    var web='https://fonts.googleapis.com/css2?'+TF.map(function(f){ return 'family='+f[0].replace(/ /g,'+')+':wght@'+f[1]; }).join('&')+'&display=swap';
    l.href=app?'vendor/tfonts/tfonts.css':web; if(app) l.onerror=function(){ l.onerror=null; l.href=web; }; l.onload=function(){ PTX.cssReady=true; }; document.head.appendChild(l);
  }
  function fstr(f,px){ return (f.w||400)+' '+px+'px "'+f.fam+'"'; }
  function ensure(id,text){
    var f=font(id); if(f.k!=='tf') return Promise.resolve(true); css();
    var go=function(){ return document.fonts.load(fstr(f,40),(text||'')+'HAa').then(function(r){ return r.length>0; }).catch(function(){ return false; }); };
    return f.own?go():new Promise(function(res){ var n=0; (function t(){ if(PTX.cssReady||n++>120) go().then(res); else setTimeout(t,50); })(); });
  }
  var mc=document.createElement('canvas').getContext('2d'), caps={};
  function capOf(f){ var k=f.id; if(caps[k]) return caps[k]; mc.font=fstr(f,1000); var v=mc.measureText('H').actualBoundingBoxAscent||700; return caps[k]=v/1000; }
  // ---- the plain text, before any shape. Sizes in squares; x from the left, y down from the top of the capitals of line 1.
  function source(S){
    var f=font(S.f), L=(S.t||'').replace(/\t/g,' ').split('\n'), h=S.h, T={f:f,lt:[],base:[],k:1}, rows=[];
    if(f.k==='px'){
      var d=D[f.id], u=T.k=Math.max(1,Math.round(h/d.c)), lh=(d.c+Math.max(3,Math.round(d.c*.45))+S.lh), W=0;
      L.forEach(function(s){ var x=0, r=[]; glyphs(d,s).forEach(function(g){ r.push([g,x]); x+=g[0]+(S.b&&g.length>1?1:0)+S.ls; }); rows.push([r,Math.max(0,x-S.ls-1)]); W=Math.max(W,x-S.ls-1); });
      var H=d.c+(L.length-1)*lh, M=Math.ceil(d.c*.7)+2, w=W+2*M+8, hh=H+2*M, B=new Uint8Array(w*hh);
      var put=function(x,y){ x+=M; y+=M; if(x>=0&&y>=0&&x<w&&y<hh) B[y*w+x]=1; };
      rows.forEach(function(q,i){
        var ox=S.al==='r'?W-q[1]:S.al==='c'?Math.round((W-q[1])/2):0, by=d.c+i*lh;
        q[0].forEach(function(z){ var g=z[0], x=ox+z[1]; T.lt.push([(x-.5)*u,(x+g[0])*u,(by-d.c-1)*u,(by+d.c*.5)*u]); if(g.length<2) return;
          bitsOf(g).forEach(function(b,n){ if(!b) return; var row=(n/g[3])|0; if(row>60) return; var yy=by-g[2]+row, xx=x+g[1]+n%g[3]+(S.i?Math.round((by-yy)*.28):0); put(xx,yy); if(S.b) put(xx+1,yy); }); });
        if(S.u) for(var x=0;x<q[1];x++){ put(ox+x,by+2); if(d.c>9) put(ox+x,by+3); }
      });
      T.W=W*u; T.H=H*u; T.m=M*u; T.at=function(x,y){ x=Math.floor(x/u)+M; y=Math.floor(y/u)+M; return x>=0&&y>=0&&x<w&&y<hh&&B[y*w+x]?1:0; };
    } else if(f.k==='tf'){
      var size=h/capOf(f), lh2=h*1.55+S.lh; mc.font=fstr(f,200); var q=size/200, W2=0;
      L.forEach(function(s){ var c=Array.from(s), a=[], n=0; c.forEach(function(ch,i){ a.push(mc.measureText(c.slice(0,i).join('')).width*q+i*S.ls); }); n=mc.measureText(s).width*q+Math.max(0,c.length-1)*S.ls; rows.push([s,c,a,n]); W2=Math.max(W2,n); });
      var H2=h+(L.length-1)*lh2, mg=h*.95+3, SS=Math.max(2,Math.min(8,Math.floor(Math.sqrt(5e6/((W2+2*mg)*(H2+2*mg)))))), cv=document.createElement('canvas'), x2=cv.getContext('2d',{willReadFrequently:true});
      cv.width=Math.ceil((W2+2*mg)*SS); cv.height=Math.ceil((H2+2*mg)*SS); x2.font=fstr(f,size*SS); x2.lineJoin=x2.lineCap='round'; var sw=(S.th/100*.26+(S.b?.11:0))*h*SS;
      rows.forEach(function(q,i){
        var ox=(S.al==='r'?W2-q[3]:S.al==='c'?(W2-q[3])/2:0), by=h+i*lh2, draw=function(how){ var go=function(t,x){ x2[how](t,x,0); };
          x2.save(); x2.translate((ox+mg)*SS,(by+mg)*SS); if(S.i) x2.transform(1,0,-.24,1,0,0); if(!S.ls) go(q[0],0); else q[1].forEach(function(c,n){ go(c,q[2][n]*SS); }); x2.restore(); };
        q[1].forEach(function(c,n){ T.lt.push([ox+q[2][n],ox+(n+1<q[2].length?q[2][n+1]:q[3]),by-h*1.3,by+h*.6]); });
        x2.globalCompositeOperation='source-over'; draw('fillText'); if(sw>0){ x2.lineWidth=sw; draw('strokeText'); } else if(sw<0){ x2.globalCompositeOperation='destination-out'; x2.lineWidth=-sw; draw('strokeText'); x2.globalCompositeOperation='source-over'; }
        if(S.u) x2.fillRect((ox+mg)*SS,(by+mg+h*.22)*SS,q[3]*SS,Math.max(1,h*.09)*SS);
      });
      var w3=cv.width, h3=cv.height, px=x2.getImageData(0,0,w3,h3).data;
      T.W=W2; T.H=H2; T.m=mg; T.SS=SS; T.at=function(x,y){ x=((x+mg)*SS)|0; y=((y+mg)*SS)|0; return x>=0&&y>=0&&x<w3&&y<h3?px[(y*w3+x)*4+3]/255:0; };
    } else {
      var d3=D[f.id], z=h/100, W4=0, lh4=h*1.6+S.lh, P=T.poly=[];
      L.forEach(function(s){ var x=0,r=[]; glyphs(d3,s).forEach(function(g){ r.push([g,x]); x+=g[0]*z+S.ls*.5; }); rows.push([r,x]); W4=Math.max(W4,x); });
      rows.forEach(function(q,i){ var ox=S.al==='r'?W4-q[1]:S.al==='c'?(W4-q[1])/2:0, by=h+i*lh4;
        q[0].forEach(function(a){ var g=a[0], n=T.lt.length; T.lt.push([ox+a[1],ox+a[1]+g[0]*z,by-h*1.3,by+h*.6]); if(!g[1]||typeof g[1]!=='string') return;
          g[1].split(';').forEach(function(p){ var pts=p.split(' ').map(function(c){ c=c.split(','); return [ox+a[1]+c[0]*z+(S.i?c[1]*z*.24:0),by-c[1]*z]; }); P.push([pts,n]); }); });
        if(S.u) P.push([[[ox,by+h*.25],[ox+q[1],by+h*.25]],-1]); });
      T.W=W4; T.H=h+(L.length-1)*lh4; T.m=h*.6+2;
    }
    return T;
  }
  // ---- shapes: where a point of the plain text goes (fwd) and where a square of the result comes from (inv)
  function shape(S,T){
    var W=Math.max(1,T.W), H=Math.max(1,T.H), m=H/2, a=(S.sa==null?50:S.sa)/100, k=S.sh, f, g, sg=a<0?-1:1;
    if(k==='arc'&&a){ var th=Math.abs(a)*5.9, R=Math.max(W/th,H*.62), cx=W/2;
      f=function(x,y){ var p=(x-cx)/R, r=R-sg*(y-m); return [cx+r*Math.sin(p), m+sg*R-sg*r*Math.cos(p)]; };
      g=function(X,Y){ var dx=X-cx, dy=sg*(m+sg*R-Y), r=Math.sqrt(dx*dx+dy*dy), p=Math.atan2(dx,dy); return [cx+p*R, m+sg*(R-r)]; };
    } else if(k==='wave'&&a){ var A=a*H*.55, l=Math.max(H*2.6,W/2); f=function(x,y){ return [x,y-A*Math.sin(2*Math.PI*x/l)]; }; g=function(x,y){ return [x,y+A*Math.sin(2*Math.PI*x/l)]; };
    } else if((k==='bulge'||k==='rise')&&a){ var s=k==='bulge'?function(x){ var c=Math.cos(Math.PI*(Math.max(0,Math.min(1,x/W))-.5)); return a>0?1+a*1.1*c:1+a*.7*c; }:function(x){ return 1+a*1.3*(Math.max(0,Math.min(1,a>0?x/W:x/W-1))); }, o=k==='bulge'?m:H;
      f=function(x,y){ return [x,o+(y-o)*s(x)]; }; g=function(x,y){ return [x,o+(y-o)/s(x)]; };
    } else if(k==='climb'&&a){ f=function(x,y){ return [x,y-a*.9*(x-W/2)]; }; g=function(x,y){ return [x,y+a*.9*(x-W/2)]; }; }
    var q=(S.an||0)*Math.PI/180;
    if(q){ var c=Math.cos(q), n=Math.sin(q), f0=f, g0=g, x0=W/2; if(Math.abs(c)<1e-9) c=0;
      f=function(x,y){ var p=f0?f0(x,y):[x,y], X=p[0]-x0, Y=p[1]-m; return [x0+X*c-Y*n,m+X*n+Y*c]; }; g=function(x,y){ var X=x-x0,Y=y-m,p=[x0+X*c+Y*n,m-X*n+Y*c]; return g0?g0(p[0],p[1]):p; }; }
    return {f:f,g:g};
  }
  function bounds(T,f){
    var M=T.m, x0=-M, x1=T.W+M, y0=-M, y1=T.H+M; if(!f) return [Math.floor(x0),Math.floor(y0),Math.ceil(x1),Math.ceil(y1)];
    var B=[1e9,1e9,-1e9,-1e9], n=80, my=Math.min(M,T.H*.9); for(var i=0;i<=n;i++) for(var j=0;j<=4;j++){ var p=f(-M*.4+(T.W+M*.8)*i/n,-my+(T.H+2*my)*j/4); B[0]=Math.min(B[0],p[0]); B[1]=Math.min(B[1],p[1]); B[2]=Math.max(B[2],p[0]); B[3]=Math.max(B[3],p[1]); }
    return [Math.floor(B[0])-1,Math.floor(B[1])-1,Math.ceil(B[2])+1,Math.ceil(B[3])+1];
  }
  // ---- colours
  function pal(){ return activePalette(); }
  function near(c){ return closestPaletteIdxP(c.r,c.g,c.b); }
  function mixc(a,b,k){ return {r:Math.round(a.r+(b.r-a.r)*k),g:Math.round(a.g+(b.g-a.g)*k),b:Math.round(a.b+(b.b-a.b)*k)}; }
  function lum(c){ return (.299*c.r+.587*c.g+.114*c.b)/255; }
  var BK={r:25,g:18,b:20}, WH={r:255,g:255,b:255};
  function auto(k,ci){ var c=pal()[ci]||BK, l=lum(c); return near(k==='ol'||k==='ex'||k==='be'?(l>.32?mixc(c,BK,.62):mixc(c,WH,.55)):k==='sh'?mixc(c,{r:150,g:145,b:150},.72):k==='gr'?(l>.45?mixc(c,BK,.5):mixc(c,WH,.6)):k==='tx'||k==='il'?mixc(c,WH,l>.7?1:.62):k==='bg'?(l>.6?mixc(c,BK,.7):mixc(c,WH,.9)):l>.32?mixc(c,BK,.5):c); }
  function col(S,k){ var e=S.fx[k]; return e&&e.c!=null&&pal()[e.c]?e.c:auto(k,S.ci); }
  function letterCols(S){ var a=(S.fx.lc&&S.fx.lc.cs||[]).filter(function(i){ return pal()[i]; }); if(a.length>1) return a; var c=pal()[S.ci]||BK; return [S.ci].concat([[200,60,70],[226,165,50],[70,130,110],[60,100,160]].map(function(v){ return near({r:v[0],g:v[1],b:v[2]}); })); }
  // ---- everything together: {w,h,g:Int32Array (-2 nothing, else the colour),lines,n}
  function make(S){
    var T=source(S), sp=shape(S,T), f=sp.f, inv=sp.g, B=bounds(T,f), fx=S.fx||{}, pad=3, e;
    if(e=fx.ol) pad+=+e.n||1; if(e=fx.ex) pad+=+e.n||2; if(e=fx.sh) pad+=Math.max(Math.abs(e.x),Math.abs(e.y)); if(fx.fr||fx.bg) pad+=8+Math.max(+(fx.fr&&fx.fr.p)||2,+(fx.bg&&fx.bg.p)||2);
    var X0=B[0]-pad, Y0=B[1]-pad, w=B[2]-B[0]+2*pad, h=B[3]-B[1]+2*pad, lines=[], i,x,y,p; if(w*h>1.6e6||w<1||h<1) return null;
    var g=new Int32Array(w*h).fill(-2), C=S.ci, at=T.at;
    if(at){
      if(T.f.k==='px'&&!inv){ for(y=0;y<h;y++) for(x=0;x<w;x++) if(at(x+X0+.5,y+Y0+.5)) g[y*w+x]=C; }
      else {
        var n=T.f.k==='px'?4:Math.max(3,Math.min(6,T.SS)), cov=new Float32Array(w*h), th=.47;
        for(y=0;y<h;y++) for(x=0;x<w;x++){ var s=0; for(var b=0;b<n;b++) for(var a=0;a<n;a++){ var u=x+X0+(a+.5)/n, v=y+Y0+(b+.5)/n; if(inv){ p=inv(u,v); u=p[0]; v=p[1]; } s+=at(u,v); } cov[y*w+x]=s/(n*n); }
        for(i=0;i<w*h;i++) if(cov[i]>=th) g[i]=C;
        // thin strokes that fall between two squares would break up: keep the stronger of the two
        for(y=1;y<h-1;y++) for(x=1;x<w-1;x++){ i=y*w+x; var c=cov[i]; if(c<.24||c>=th) continue;
          if((c>=cov[i-1]&&c>cov[i+1]&&cov[i-1]<th&&cov[i+1]<th)||(c>=cov[i-w]&&c>cov[i+w]&&cov[i-w]<th&&cov[i+w]<th)) g[i]=C; }
      }
    }
    var letter=function(x,y){ var q=inv?inv(x+X0+.5,y+Y0+.5):[x+X0+.5,y+Y0+.5], b=0, bd=1e9; for(var i=0;i<T.lt.length;i++){ var l=T.lt[i], d=Math.max(l[0]-q[0],q[0]-l[1],0)+Math.max(l[2]-q[1],q[1]-l[3],0)*2; if(d<bd){ bd=d; b=i; } } return b; };
    var lid=[], ln=0; (S.t||'').split('\n').forEach(function(s){ Array.from(s).forEach(function(c){ lid.push(c.trim()?ln++:ln); }); });
    var LC=fx.lc&&letterCols(S), lcol=function(n){ return LC[(lid[n]||0)%LC.length]; };
    // backstitch letters, on whole and half squares
    if(T.poly){ var seen={}; T.poly.forEach(function(q){ var l=null, c=LC&&q[1]>=0?lcol(q[1]):C; var pts=[]; q[0].forEach(function(z,i){ if(i&&f){ var o=q[0][i-1], n=Math.ceil(Math.hypot(z[0]-o[0],z[1]-o[1])/2); for(var j=1;j<n;j++) pts.push([o[0]+(z[0]-o[0])*j/n,o[1]+(z[1]-o[1])*j/n]); } pts.push(z); });
        var r=pts.map(function(z){ z=f?f(z[0],z[1]):z; return [Math.round((z[0]-X0)*2)/2,Math.round((z[1]-Y0)*2)/2]; }), o=[r[0]];
        for(var i=1;i<r.length;i++){ l=o[o.length-1]; if(r[i][0]===l[0]&&r[i][1]===l[1]) continue; if(o.length>1){ var m=o[o.length-2], ax=l[0]-m[0], ay=l[1]-m[1], bx=r[i][0]-l[0], by=r[i][1]-l[1]; if(ax*by===ay*bx&&ax*bx+ay*by>0){ o[o.length-1]=r[i]; continue; } } o.push(r[i]); }
        if(o.length===1&&q[0].length>1) o.push([o[0][0]+.5,o[0][1]]);
        for(i=1;i<o.length;i++){ var k=[o[i-1],o[i]].map(String).sort().join(); if(seen[k]) continue; seen[k]=1; lines.push([o[i-1][0],o[i-1][1],o[i][0],o[i][1],c]); } }); }
    var L=[], x0=1e9,x1=-1,y0=1e9,y1=-1; for(y=0;y<h;y++) for(x=0;x<w;x++) if(g[y*w+x]!==-2){ L.push(y*w+x); if(x<x0)x0=x; if(x>x1)x1=x; if(y<y0)y0=y; if(y>y1)y1=y; }
    lines.forEach(function(l){ x0=Math.min(x0,Math.floor(Math.min(l[0],l[2]))); x1=Math.max(x1,Math.ceil(Math.max(l[0],l[2]))-1); y0=Math.min(y0,Math.floor(Math.min(l[1],l[3]))); y1=Math.max(y1,Math.ceil(Math.max(l[1],l[3]))-1); });
    if(x1<x0||y1<y0) return null; var bw=x1-x0+1, bh=y1-y0+1, on=function(x,y){ return x>=0&&y>=0&&x<w&&y<h&&g[y*w+x]!==-2; };
    if(L.length){
      if(LC) L.forEach(function(i){ g[i]=lcol(letter(i%w,(i/w)|0)); });
      if(e=fx.gr){ var c1=pal()[C]||BK, c2=pal()[col(S,'gr')]||WH, N=Math.max(2,+e.n||4), P=[]; for(i=0;i<N;i++) P.push(i?i===N-1?col(S,'gr'):near(mixc(c1,c2,i/(N-1))):C);
        L.forEach(function(i){ var u=(i%w-x0)/Math.max(1,bw-1), v=(((i/w)|0)-y0)/Math.max(1,bh-1), k=e.d==='h'?u:e.d==='d'?(u+1-v)/2:v; g[i]=P[Math.min(N-1,Math.floor(k*N))]; }); }
      if(e=fx.tx){ var tc=col(S,'tx'); L.forEach(function(i){ var c=i%w-x0, r=((i/w)|0)-y0; if(e.d==='dots'?(r%3===1&&c%3===1):e.d==='check'?(r+c)%2===0:e.d==='cross'?((r+c)%4===0||(r-c+4096)%4===0):(r+c)%4<2) g[i]=tc; }); }
      if(fx.il){ var ic=col(S,'il'); L.filter(function(i){ var x=i%w,y=(i/w)|0; return !on(x-1,y)||!on(x,y-1); }).forEach(function(i){ g[i]=ic; }); }
      if(fx.be){ var bc=col(S,'be'), run=function(h1){ for(var a=0;a<(h1?h:w)+1;a++){ var s=-1; for(var b=0;b<=(h1?w:h);b++){ var t=h1?on(b,a)!==on(b,a-1):on(a,b)!==on(a-1,b); if(t&&s<0) s=b; if(!t&&s>=0){ lines.push(h1?[s,a,b,a,bc]:[a,s,a,b,bc]); s=-1; } } } }; run(1); run(0); }
      var grow=function(list,ci,ds){ var o=[]; list.forEach(function(i){ ds.forEach(function(d){ var j=i+d; if(j>=0&&j<g.length&&g[j]===-2){ g[j]=ci; o.push(j); } }); }); return o; }, all=L.slice();
      if(e=fx.ol){ var oc=col(S,'ol'), fr=L, N8=[-w-1,-w,-w+1,-1,1,w-1,w,w+1]; for(i=0;i<(+e.n||1);i++){ fr=grow(fr,oc,N8); all=all.concat(fr); } if(e.o) L.forEach(function(i){ g[i]=-2; }); }
      if(e=fx.ex){ var ec=col(S,'ex'), q=all, hol=fx.ol&&fx.ol.o; for(i=0;i<(+e.n||2);i++){ q=grow(q,ec,[w+1]).concat(q.map(function(j){ return j+w+1; })); q=Array.from(new Set(q)); } all=all.concat(q); if(hol) L.forEach(function(i){ if(g[i]===ec) g[i]=-2; }); }
      if(e=fx.sh){ var sc=col(S,'sh'); grow(all,sc,[(+e.y||0)*w+(+e.x||0)]); if(fx.ol&&fx.ol.o) L.forEach(function(i){ if(g[i]===sc) g[i]=-2; }); }
    }
    for(y=0;y<h;y++) for(x=0;x<w;x++) if(g[y*w+x]!==-2){ if(x<x0)x0=x; if(x>x1)x1=x; if(y<y0)y0=y; if(y>y1)y1=y; }
    if(fx.fr||fx.bg){ var fe=fx.fr, ge=fx.bg, po=+(fe||ge).p||2, fw=fe?(fe.d==='double'?3:1):0, a0=x0-po-fw, a1=x1+po+fw, b0=y0-po-fw, b1=y1+po+fw, rd=(fe||ge).d==='round'||(ge&&ge.d==='round'), fc=fe&&col(S,'fr'), gc=ge&&col(S,'bg');
      var cut=function(x,y){ if(!rd) return false; var dx=Math.min(x-a0,a1-x), dy=Math.min(y-b0,b1-y); return dx+dy<3; };
      for(y=b0;y<=b1;y++) for(x=a0;x<=a1;x++){ if(cut(x,y)) continue; i=y*w+x; var dd=Math.min(x-a0,a1-x,y-b0,b1-y), ed=dd===0||(rd&&(cut(x-1,y)||cut(x+1,y)||cut(x,y-1)||cut(x,y+1))), s2=(dd===0?(y===b0||y===b1?x-a0:y-b0):0);
        if(fe&&(fe.d==='double'?(dd===0||dd===2):fe.d==='dots'?(dd===0&&s2%2===0):ed)) g[i]=fc; else if(ge&&g[i]===-2&&!(fe&&fe.d==='dots'&&dd===0)) g[i]=gc; }
      x0=a0;x1=a1;y0=b0;y1=b1; }
    bw=x1-x0+1; bh=y1-y0+1; var out=new Int32Array(bw*bh), cnt=0; for(y=0;y<bh;y++) for(x=0;x<bw;x++){ i=g[(y+y0)*w+x+x0]; out[y*bw+x]=i; if(i!==-2) cnt++; }
    return {w:bw,h:bh,g:out,n:cnt,lines:lines.map(function(l){ return [l[0]-x0,l[1]-y0,l[2]-x0,l[3]-y0,l[4]]; })};
  }
  function steps(f){ return f.k==='px'?D[f.id].c:1; }
  function snapH(f,h){ var s=steps(f); return Math.max(f.k==='px'?s:f.k==='bs'?5:4,Math.min(200,Math.round(h/s)*s)); }
  window.PTX={FONTS:FONTS,font:font,make:make,source:source,ensure:ensure,css:css,snapH:snapH,steps:steps,col:col,auto:auto,letterCols:letterCols,near:near,
    addOwn:function(name,buf){ var fam='Own '+name, ff=new FontFace(fam,buf); return ff.load().then(function(x){ document.fonts.add(x); var f={id:'o:'+name,n:name,k:'tf',cat:'own',cyr:true,w:400,fam:fam,own:1}; var i=FONTS.findIndex(function(z){ return z.id===f.id; }); if(i>=0) FONTS[i]=f; else FONTS.push(f); return f; }); }};
})();
