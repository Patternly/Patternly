  // ---- v866: colour and detail sliders for the chosen object ----
  // strongest colour of every hue (Lab hue in steps of 3 degrees): [chroma, lightness, css colour]
  var CUSP=null;
  function cusp(){
    if(CUSP) return CUSP; var o=[], i, v, e=[[255,0,0],[255,255,0],[0,255,0],[0,255,255],[0,0,255],[255,0,255]];
    for(i=0;i<1536;i++){ var a=e[Math.floor(i/256)], b=e[(Math.floor(i/256)+1)%6], t=(i%256)/256, c=[0,1,2].map(function(k){ return Math.round(a[k]+(b[k]-a[k])*t); }), p=lab(c[0],c[1],c[2]), h=Math.floor(hue(p)/3)%120; v=Math.hypot(p[1],p[2]); if(!o[h]||v>o[h][0]) o[h]=[v,p[0],'rgb('+c+')']; }
    for(i=0;i<240;i++) if(!o[i%120]) o[i%120]=o[(i+119)%120];
    return CUSP=o;
  }
  function hue(p){ return (Math.atan2(p[2],p[1])*180/Math.PI+360)%360; }
  // the object's own colour: hue of its shades, strong and frequent ones count most; c = average strength
  function mainHue(h,L){ var x=0,y=0,c=0,s=0; for(var k in h){ x+=L[k][1]*h[k]; y+=L[k][2]*h[k]; c+=Math.hypot(L[k][1],L[k][2])*h[k]; s+=h[k]; } return {h:hue([0,x,y]),c:c/(s||1)}; }
  // the same shade in another colour: red to yellow also gets lighter, as real yellow things are; highlights stay white
  function turn(p,from,to,rich,grey){
    var C=cusp(), c=Math.hypot(p[1],p[2]), h=hue(p), d=((to-from+540)%360)-180, l=p[0], n=h+d;
    if(d&&!grey){ var w=((h-from+540)%360)-180; if(Math.abs(w)<100||c<18) n=to+(c<18?0:w*0.6); }   // near white or near black has no colour of its own to keep
    if(grey&&d){ n=to; c=Math.max(c,0); }
    n=(n+360)%360; var a=C[Math.floor(h/3)%120], b=C[Math.floor(n/3)%120];
    if(d){
      var s=grey?0.55:Math.min(1,c/(a[0]*0.55)), m=l<a[1]?Math.pow(l/a[1],b[1]>a[1]?0.72:1)*b[1]:b[1]+(l-a[1])/(100-a[1])*(100-b[1]);
      if(!grey) l=l+(m-l)*s*Math.min(1,Math.abs(d)/40);
      c=grey?b[0]*0.5*Math.min(1,l/b[1]*1.1,(100-l)/Math.max(6,100-b[1])*1.1):c*Math.min(1.5,Math.max(1.08,b[0]/a[0]));
      if(n>60&&n<112&&l<b[1]*0.8) n-=Math.min(28,(b[1]*0.8-l)*0.6);   // shadows on yellow lean to gold, not to olive
    }
    c*=rich<0?1+rich*0.19:1+rich*0.14; n*=Math.PI/180;
    return [l,c*Math.cos(n),c*Math.sin(n)];
  }
  // v874: brightness, contrast (around the object's own middle tone) and warmth, all -5..5; white and black keep their place
  function tone(p,mid,set){
    var l=p[0], b=set.bri||0, c=set.con||0, w=set.warm||0, r;
    if(c) l=Math.max(0,Math.min(100,mid+(l-mid)*(c>0?1+c*0.14:1+c*0.13)));
    if(b) l=b>0?l+(100-l)*b*0.1:l*(1+b*0.1);
    r=Math.min(1,l/25,(104-l)/25); return [l,p[1]+w*1.6*r,p[2]+w*4.4*r];
  }
  // g = chart, m = object, set = {hue:null|0..360, rich, bri, con, warm, det: -5..5}, pic = light and dark of the picture (or null). Returns a new chart.
  function adjust(g,m,W,H,L,inChart,set,pic){
    var n=W*H, o=g.slice(), h=counts(g,m), K=Object.keys(h).map(Number), mh=mainHue(h,L), i, k, x, y, T=L.length, ids=[]; if(!K.length) return o;
    for(i=0;i<n;i++) if(m[i]&&g[i]>=0) ids.push(i);
    var want={}, turned=set.hue!=null||set.rich||set.bri||set.con||set.warm, mid=0; K.forEach(function(k){ mid+=L[k][0]*h[k]/ids.length; }); K.forEach(function(k){ want[k]=turned?tone(turn(L[k],mh.h,set.hue==null?mh.h:set.hue,set.rich||0,mh.c<11),mid,set):L[k]; });
    if(!turned&&!set.det) return o;
    if(turned){
      var to={}, hit={}; K.sort(function(a,b){ return h[b]-h[a]; }).forEach(function(k){ var b=k,bs=1e9; for(var t=0;t<T;t++){ var d=dist(want[k],L[t])+(inChart[t]?0:1.5)+(hit[t]?3:0); if(d<bs){ bs=d; b=t; } } to[k]=b; hit[b]=1; });
      ids.forEach(function(i){ o[i]=to[g[i]]; });
      fewer(o,ids,L,inChart,10);
    }
    if(!set.det) return o;
    var up=set.det>0, f=Math.abs(set.det), v=new Float32Array(n), A=new Float32Array(n*3);
    ids.forEach(function(i){ v[i]=pic?pic[i]/2.55:L[o[i]][0]; });
    function mean(a,i,r,s,q){ var x=i%W,y=(i-x)/W,t=0,c=0; for(var dy=-r;dy<=r;dy++)for(var dx=-r;dx<=r;dx++){ var xx=x+dx,yy=y+dy; if(xx<0||yy<0||xx>=W||yy>=H) continue; var j=yy*W+xx; if(!m[j]||o[j]<0) continue; t+=s?L[o[j]][q]:a[j]; c++; } return t/c; }
    ids.forEach(function(i){ var w=up?0.5:0.35*Math.min(1,f/3), p=L[o[i]], z=up?(v[i]-mean(v,i,2))*(pic?0.25+0.28*f:0.3*f):0;
      for(var q=0;q<3;q++) A[i*3+q]=p[q]*(1-w)+mean(null,i,1,true,q)*w; if(up){ var b=mean(null,i,2,true,0); A[i*3]=Math.max(2,Math.min(98,b+(pic?(1-Math.min(1,f/3))*(p[0]-b):(p[0]-b)*0.8)+z)); } });
    var lam=up?1.1:2.2+1.7*f, used={}; ids.forEach(function(i){ used[o[i]]=1; });
    function e(i,t){ var a=A[i*3]-L[t][0],b=A[i*3+1]-L[t][1],c=A[i*3+2]-L[t][2]; return Math.sqrt(a*a+2*(b*b+c*c)); }
    if(up){ ids.forEach(function(i){ var b=o[i],bs=1e9; for(var t=0;t<T;t++){ var d=e(i,t)+(used[t]?0:inChart[t]?1.5:4); if(d<bs){ bs=d; b=t; } } o[i]=b; }); fewer(o,ids,L,Object.assign({},inChart,used),6); }
    for(var pass=0;pass<6;pass++){ var ch=0; ids.forEach(function(i){
      x=i%W; y=(i-x)/W; var nb=[], me=o[i]; for(var dy=-1;dy<=1;dy++)for(var dx=-1;dx<=1;dx++){ if(!dx&&!dy) continue; var xx=x+dx,yy=y+dy; if(xx<0||yy<0||xx>=W||yy>=H) continue; var j=yy*W+xx; if(m[j]&&o[j]>=0) nb.push(o[j],dx&&dy?0.5:1); }
      function cost(t){ var s=0; for(var q=0;q<nb.length;q+=2) if(nb[q]!==t) s+=nb[q+1]*(0.35+0.65*Math.min(1,dist(L[t],L[nb[q]])/30)); return e(i,t)+lam*s; }
      var b=me,bs=cost(me); for(var q=0;q<nb.length;q+=2) if(nb[q]!==me){ var c=cost(nb[q]); if(c<bs-1e-4){ bs=c; b=nb[q]; } } if(b!==me){ o[i]=b; ch++; } });
      if(!ch) break; }
    return o;
  }
  // at most `max` threads that are not in the chart yet; the least noticeable ones join their neighbour
  function fewer(o,ids,L,have,max){
    for(;;){ var q={}; ids.forEach(function(i){ q[o[i]]=(q[o[i]]||0)+1; }); var E=Object.keys(q).map(Number), N=E.filter(function(t){ return !have[t]; }); if(N.length<=max) return;
      var A=-1,B=-1,v=1e18; N.forEach(function(a){ E.forEach(function(b){ if(a===b) return; var d=dist(L[a],L[b]), z=d*d*q[a]; if(z<v){ v=z; A=a; B=b; } }); });
      ids.forEach(function(i){ if(o[i]===A) o[i]=B; }); }
  }
  /* Light and dark of the picture behind a draft, kept in this browser only (last 30), so "more detail" can bring back what the
     chart lost. Found again by size and by looking alike, so nothing is added to the saved design or to the account. */
  function picDb(fn){ try{ var q=indexedDB.open('patternly_pics',1); q.onupgradeneeded=function(){ q.result.createObjectStore('p',{autoIncrement:true}); }; q.onsuccess=function(){ try{ fn(q.result.transaction('p','readwrite').objectStore('p')); }catch(e){} }; }catch(e){} }
  var PICS=[];
  function picSave(W,H,b64){ var b=atob(b64), a=new Uint8Array(b.length), i; if(b.length!==W*H) return; for(i=0;i<a.length;i++) a[i]=b.charCodeAt(i); var r={W:W,H:H,a:a}; PICS.push(r);
    picDb(function(s){ s.add(r); var k=s.getAllKeys(); k.onsuccess=function(){ k.result.slice(0,-30).forEach(function(x){ s.delete(x); }); }; }); }
  function picLoad(W,H){ picDb(function(s){ var q=s.getAll(); q.onsuccess=function(){ PICS=q.result.filter(function(r){ return r.W===W&&r.H===H; }); }; }); }
  function picFor(g,W,H,L){ var best=null, bs=0.8; PICS.forEach(function(r){ if(r.W!==W||r.H!==H) return; var n=0,a=0,b=0,aa=0,bb=0,ab=0; for(var i=0;i<g.length;i+=3) if(g[i]>=0){ var x=L[g[i]][0],y=r.a[i]/2.55; n++; a+=x; b+=y; aa+=x*x; bb+=y*y; ab+=x*y; }
    var c=(ab-a*b/n)/Math.sqrt((aa-a*a/n)*(bb-b*b/n)+1e-9); if(c>bs){ bs=c; best=r.a; } }); return best; }
  window.pfnPicSave=picSave;
