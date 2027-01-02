  var K={sx:96,sy:138}, D=null, SLOW=8;
  function analyse(im){
    var c=document.createElement('canvas'); c.width=K.sx; c.height=K.sy; var x=c.getContext('2d',{willReadFrequently:true}); x.drawImage(im,0,0);
    var px=x.getImageData(0,0,K.sx,K.sy).data, N=K.sx*K.sy, grid=new Uint8Array(N), bgm=new Uint8Array(N), cen=[], cnt=[], at={}, i;
    for(i=0;i<N;i++){ var r=px[i*4],g=px[i*4+1],b=px[i*4+2], k=r<<16|g<<8|b;
      if(Math.abs(r-BG[0])+Math.abs(g-BG[1])+Math.abs(b-BG[2])<4){ bgm[i]=1; continue; }
      if(at[k]===undefined){ at[k]=cen.length; cen.push([r,g,b]); cnt.push(0); } grid[i]=at[k]; cnt[at[k]]++; }
    // colours the way a stitcher might take them: reds, oranges, browns, blues, then the greys; the big areas first
    var pal=[]; cen.forEach(function(c,q){ var h=hue(c); pal.push({q:q,c:c,n:cnt[q],h:h,g:h[1]<.16?9:Math.floor(((h[0]+25)%360)/45)}); });
    pal.sort(function(a,b){ return a.g-b.g || b.n-a.n; });
    var rank=[], ord=[]; pal.forEach(function(p,r){ rank[p.q]=r; });
    // inside a colour: patch by patch, each time the nearest one, in rows there and back
    var seen=new Uint8Array(N), patches=pal.map(function(){ return []; });
    for(i=0;i<N;i++){ if(bgm[i]||seen[i]) continue; var q=grid[i], st=[i], ce=[]; seen[i]=1;
      while(st.length){ var v=st.pop(); ce.push(v); var vx=v%K.sx, vy=(v-vx)/K.sx;
        for(var dy=-1;dy<2;dy++) for(var dx=-1;dx<2;dx++){ var X=vx+dx,Y=vy+dy,w=Y*K.sx+X; if(X<0||Y<0||X>=K.sx||Y>=K.sy||seen[w]||bgm[w]||grid[w]!==q) continue; seen[w]=1; st.push(w); } }
      ce.sort(function(a,b){ var ra=Math.floor(a/K.sx), rb=Math.floor(b/K.sx); return ra-rb || (ra%2?b-a:a-b); });
      patches[rank[q]].push(ce); }
    patches.forEach(function(L,r){ var cx=0,cy=0; if(!r){ L.sort(function(a,b){ return b.length-a.length; }); var s=L[0]; cx=s[0]%K.sx; cy=Math.floor(s[0]/K.sx); }
      else if(ord.length){ var l=ord[ord.length-1]; cx=l%K.sx; cy=Math.floor(l/K.sx); }
      while(L.length){ var bi=0,bd=1e9; for(var j=0;j<L.length;j++){ var f=L[j][0], d=Math.abs(f%K.sx-cx)+Math.abs(Math.floor(f/K.sx)-cy)*1.5; if(d<bd){ bd=d; bi=j; } }
        var p=L.splice(bi,1)[0]; for(j=0;j<p.length;j++) ord.push(p[j]); var e=p[p.length-1]; cx=e%K.sx; cy=Math.floor(e/K.sx); } });
    var pos=new Uint16Array(N); pos.fill(65535); ord.forEach(function(v,j){ pos[v]=j; });
    // the chart seen from far away, one pixel per stitch: pale until a stitch is made
    var lv=document.createElement('canvas'); lv.width=K.sx; lv.height=K.sy;
    return {gc:c,lv:lv,lx:lv.getContext('2d'),ln:-1,grid:grid,cen:cen,bgm:bgm,pal:pal,rank:rank,ord:ord,pos:pos,total:ord.length};
  }
  function live(n){ var x=D.lx,i,v;
    if(D.ln<0||n<D.ln){ x.fillStyle='#fbf8f3'; x.fillRect(0,0,K.sx,K.sy); for(i=0;i<D.total;i++){ v=D.ord[i]; x.fillStyle=rgb(mix(D.cen[D.grid[v]],[255,255,255],.62)); x.fillRect(v%K.sx,Math.floor(v/K.sx),1,1); } D.ln=0; }
    for(i=D.ln;i<n;i++){ v=D.ord[i]; x.fillStyle=rgb(D.cen[D.grid[v]]); x.fillRect(v%K.sx,Math.floor(v/K.sx),1,1); } D.ln=n; }

  var pc,px2,hc,hx,PW=0,PH=0,PD=1,HW=0,HD=1,ndl,nx=0,ny=0,nq=-1,non=false,hdrawn=-1,steps,dots,els={},lastStep=-1,lastPct=-1,lastCol=-1,tapXY=null,thrOn=false;
  function isDark(){ return document.body.classList.contains('dark'); }
  function psize(){ var d=Math.min(2.5,window.devicePixelRatio||1); PW=pc.clientWidth; PH=pc.clientHeight; if(!PW) return; PD=Math.max(1.5,d); pc.width=Math.round(PW*PD); pc.height=Math.round(PH*PD);
    HW=hc.clientWidth; HD=Math.max(2,Math.min(3,window.devicePixelRatio||1)); hc.width=hc.height=Math.round(HW*HD); hdrawn=-1; tiles={}; ptiles={};
    try{ drawRing(); drawCloth(); }catch(e){} }
  function rr(x,X,Y,w,h,r){ x.beginPath(); if(x.roundRect) x.roundRect(X,Y,w,h,r); else x.rect(X,Y,w,h); }
  var F='"DM Sans",system-ui,sans-serif';
  function rnd(s){ return function(){ s=(s*16807)%2147483647; return s/2147483647; }; }

  // the hoop: two beech rings and a brass screw, drawn once
  function drawRing(){
    var cv=document.getElementById('pwh-rc'), d=HD, S=Math.round(cv.clientWidth*d), R=S/2/1.16, x, r=rnd(77), i; if(!S) return;
    cv.width=cv.height=S; x=cv.getContext('2d'); x.translate(S/2,S/2);
    function ring(a,b,light){ // radii a>b
      var g=x.createRadialGradient(0,0,b,0,0,a), L=light;
      g.addColorStop(0,L?'#9a7144':'#8b6338'); g.addColorStop(.16,L?'#cfa371':'#b98a57'); g.addColorStop(.45,L?'#ecca9b':'#d9b07c'); g.addColorStop(.75,L?'#d9af7b':'#c6996390'.slice(0,7)); g.addColorStop(1,L?'#94693c':'#845c33');
      x.save(); x.beginPath(); x.arc(0,0,a,0,6.2832); x.closePath(); x.moveTo(b,0); x.arc(0,0,b,0,6.2832,true); x.fillStyle=g; x.fill(); x.clip();
      // grain runs along the bent wood
      for(i=0;i<170;i++){ var q=b+(a-b)*r(), s=r()*6.2832, w=.15+r()*.9; x.beginPath(); x.arc((r()-.5)*(a-b)*.25,(r()-.5)*(a-b)*.25,q,s,s+w); x.strokeStyle=r()<.6?'rgba(96,58,24,'+(.05+r()*.13)+')':'rgba(255,236,204,'+(.05+r()*.14)+')'; x.lineWidth=(.5+r()*1.1)*d; x.stroke(); }
      // light from the top left
      var l=x.createLinearGradient(-a*.7,-a*.7,a*.7,a*.7); l.addColorStop(0,'rgba(255,246,226,.34)'); l.addColorStop(.45,'rgba(255,246,226,0)'); l.addColorStop(1,'rgba(60,30,8,.30)'); x.fillStyle=l; x.fillRect(-a,-a,2*a,2*a); x.restore(); }
    ring(R,R*.945,false); x.beginPath(); x.arc(0,0,R*.944,0,6.2832); x.strokeStyle='rgba(50,26,8,.6)'; x.lineWidth=1.4*d; x.stroke(); ring(R*.942,R*.884,true);
    // the clasp: the outer ring is cut at the top and pulled together by a screw
    var u=R/190; x.translate(0,-R*.975);
    function brass(X,Y,w,h,rad,v){ var g=v?x.createLinearGradient(0,Y,0,Y+h):x.createLinearGradient(X,0,X+w,0); g.addColorStop(0,'#8d6a2e'); g.addColorStop(.28,'#f3dc9d'); g.addColorStop(.5,'#d9b55f'); g.addColorStop(.8,'#a67d38'); g.addColorStop(1,'#6f5222');
      x.save(); x.shadowColor='rgba(40,20,5,.35)'; x.shadowBlur=3*d; x.shadowOffsetY=1.2*d; x.fillStyle=g; rr(x,X,Y,w,h,rad); x.fill(); x.restore(); x.strokeStyle='rgba(70,48,16,.45)'; x.lineWidth=.6*d; rr(x,X,Y,w,h,rad); x.stroke(); }
    x.fillStyle='rgba(40,20,6,.75)'; x.fillRect(-1.6*u,-7*u,3.2*u,15*u);
    brass(-24*u,-12.5*u,44*u,5*u,2*u,true);
    for(i=-22;i<18;i+=2.2){ x.fillStyle='rgba(80,54,16,.35)'; x.fillRect(i*u,-12.5*u,.8*u,5*u); }
    brass(-13*u,-18*u,8*u,24*u,2.4*u); brass(5*u,-18*u,8*u,24*u,2.4*u); brass(18*u,-16.500*u,12*u,13*u,2.6*u,true);
    for(i=20;i<29;i+=2.2){ x.fillStyle='rgba(70,46,14,.4)'; x.fillRect(i*u,-15.5*u,.9*u,11*u); }
  }
  // Aida under the stitches: its holes sit exactly where the stitches meet
  function hgeo(){ var S=hc.width, cell=Math.max(1,Math.floor(S*.86/K.sy)); return {S:S,cell:cell,ox:Math.round((S-cell*K.sx)/2),oy:Math.round((S-cell*K.sy)/2)}; }
  function drawCloth(){
    var cv=document.getElementById('pwh-cc'), g=hgeo(), n=g.cell, S=g.S, x, p, k=8, t; cv.width=cv.height=S; x=cv.getContext('2d');
    var b=document.createElement('canvas'); b.width=b.height=n*k; t=b.getContext('2d'); var m=n*k;
    t.fillStyle='#f1e9da'; t.fillRect(0,0,m,m);
    for(var i=0;i<4;i++){ t.fillStyle='rgba(120,95,60,.13)'; t.fillRect(0,(i+.86)*m/4,m,m*.035); t.fillRect((i+.86)*m/4,0,m*.035,m); t.fillStyle='rgba(255,255,255,.35)'; t.fillRect(0,(i+.3)*m/4,m,m*.05); }
    t.fillStyle='rgba(92,70,42,.5)'; [[0,0],[1,0],[0,1],[1,1]].forEach(function(q){ t.beginPath(); t.arc(q[0]*m,q[1]*m,m*.17,0,6.2832); t.fill(); });
    var s=document.createElement('canvas'); s.width=s.height=n; var y=s.getContext('2d'); y.imageSmoothingQuality='high'; y.drawImage(b,0,0,n,n);
    x.translate(g.ox%n,g.oy%n); x.fillStyle=x.createPattern(s,'repeat'); x.fillRect(-n,-n,S+2*n,S+2*n); x.setTransform(1,0,0,1,0,0);
    // slow unevenness of real cloth
    var r=rnd(9); for(i=0;i<26;i++){ var X=r()*S,Y=r()*S,R=S*(.08+r()*.16),h=x.createRadialGradient(X,Y,0,X,Y,R),w=r()<.5; h.addColorStop(0,w?'rgba(255,255,255,.07)':'rgba(120,90,50,.022)'); h.addColorStop(1,'rgba(255,255,255,0)'); x.fillStyle=h; x.fillRect(X-R,Y-R,2*R,2*R); }
  }
  // one stitch: two crossed plump threads, the top one catching the light. Three shades, so a big area looks sewn
  var tiles={};
  function tile(q,n,v){ var k=q+'|'+v; if(tiles[k]) return tiles[k]; var z=8, m=n*z, b=document.createElement('canvas'), x=b.getContext('2d'), col=mix(D.cen[q],v?[255,255,255]:[0,0,0],v===1?.13:v?.07:.0), B=[0,0,0], W=[255,255,255]; b.width=b.height=m;
    x.fillStyle=rgb(mix(col,B,.3)); x.fillRect(0,0,m,m); x.lineCap='round';
    function arm(a,b0,c,d,lit){ var ox=(d-b0)/m, oy=(c-a)/m; 
      [[.40,mix(col,B,lit?.2:.26),0],[.33,mix(col,B,lit?0:.1),0],[.13,mix(col,W,lit?.3:.14),-.075],[.045,mix(col,B,lit?.1:.18),.04]].forEach(function(s){ x.strokeStyle=rgb(s[1]); x.lineWidth=m*s[0]; x.beginPath(); x.moveTo(a+s[2]*m*-ox*-1,b0+s[2]*m*Math.abs(oy)); x.lineTo(c+s[2]*m*-ox*-1,d+s[2]*m*Math.abs(oy)); x.stroke(); }); }
    arm(m*.04,m*.96,m*.96,m*.04,false); arm(m*.04,m*.04,m*.96,m*.96,true);
    var c=document.createElement('canvas'); c.width=c.height=n; var y=c.getContext('2d'); y.imageSmoothingQuality='high'; var hf=b; while(hf.width>n*2){ var e=document.createElement('canvas'); e.width=e.height=hf.width/2; e.getContext('2d').drawImage(hf,0,0,e.width,e.width); hf=e; } y.drawImage(hf,0,0,n,n);
    return tiles[k]=c; }
  function drawHoop(n,t,dt){
    if(!HW) return; var g=hgeo();
    if(n<hdrawn||hdrawn<0){ hx.clearRect(0,0,g.S,g.S); hdrawn=0; }
    for(var i=hdrawn;i<n;i++){ var u=D.ord[i], c=u%K.sx, r=(u-c)/K.sx; hx.drawImage(tile(D.grid[u],g.cell,(u*7919>>3)%3),g.ox+c*g.cell,g.oy+r*g.cell); }
    hdrawn=n; needle(t,dt);
  }
  // the needle follows the newest stitch, threaded in its colour
  function needle(t,dt){
    if(!HW||hdrawn<0) return; var n=hdrawn, g=hgeo(), on=t>=T_MARK-.5&&n<D.total&&t<T_OUT;
    if(on){ var v=D.ord[Math.min(D.total-1,n)], tx0=(g.ox+(v%K.sx+.5)*g.cell)/g.S, ty0=(g.oy+(Math.floor(v/K.sx)+.5)*g.cell)/g.S, a=non&&dt?Math.min(1,dt*(t<T_FAST?9:5)):1, q=D.grid[v];
      nx+=(tx0-nx)*a; ny+=(ty0-ny)*a; var dip=(t<T_FAST?Math.sin(Math.PI*((Math.max(0,t-T_MARK)/TAP)%1)):Math.abs(Math.sin(t*7)))*HW*.03;
      ndl.style.transform='translate3d('+(nx*HW+dip).toFixed(1)+'px,'+(ny*HW-dip).toFixed(1)+'px,0)'; if(q!==nq){ nq=q; ndl.style.color=els.thr.style.color=rgb(D.cen[q]); } }
    if(on!==non){ non=on; ndl.style.opacity=on?1:0; }
    // at first a thread runs from the tapped stitch on the phone to the same stitch in the hoop
    var th=on&&t>=T_MARK&&t<T_FAST+.5&&tapXY;
    if(th){ var sw=els.stage.clientWidth, hl=hc.parentNode.parentNode, hxo=hl.offsetLeft+hc.parentNode.offsetLeft, hyo=hl.offsetTop+hc.parentNode.offsetTop, x1=hxo+nx*HW+dip+HW*.21*.7, y1=hyo+ny*HW-dip-HW*.21*.69, ph=pc.parentNode, x2=ph.offsetLeft+pc.offsetLeft+tapXY[0], y2=ph.offsetTop+pc.offsetTop+tapXY[1], sag=sw*(.07+.012*Math.sin(t*2.1));
      els.thp.setAttribute('d','M'+x1.toFixed(1)+' '+y1.toFixed(1)+'C'+(x1+sw*.10).toFixed(1)+' '+(y1-sag*.6).toFixed(1)+' '+(x2-sw*.16).toFixed(1)+' '+(y2+sag*1.5).toFixed(1)+' '+x2.toFixed(1)+' '+y2.toFixed(1)); }
    if(!!th!==thrOn){ thrOn=!!th; els.thr.style.opacity=thrOn?1:0; }
  }

  // the story, in seconds
  var TAP=.34,T_TAP=1.1,T_OPEN=1.35,T_ZOOM=1.95,T_MARK=3.1,T_FAST=T_MARK+TAP*SLOW,T_OUT=13.2,T_DONE=14.4,T_BACK=17,T_LISTED=17.7,T_FADE=17.9,T_END=19;
  function nAt(t){ if(t<T_MARK||t>=T_FADE) return 0; if(t<T_FAST) return Math.min(SLOW,Math.floor((t-T_MARK)/TAP+.45)); var p=seg(t,T_FAST,T_OUT); return Math.min(D.total,Math.round(SLOW+(D.total-SLOW)*p*p*(1.55-.55*p))); }
  var ptiles={};
  function ptile(q,n,done){ var k=q+'|'+n+(done?'d':'t'); if(ptiles[k]) return ptiles[k]; var c=document.createElement('canvas'), x=c.getContext('2d'), col=D.cen[q]; c.width=c.height=n;
    x.fillStyle=rgb(mix(col,[255,255,255],done?.06:.62)); x.fillRect(0,0,n,n);
    if(done){ var e=n*.24; x.lineCap='round'; x.lineWidth=n*.17; x.strokeStyle=lum(col)<85?rgb(mix(col,[255,255,255],.38)):rgb(mix(col,[0,0,0],.30)); x.beginPath(); x.moveTo(e,e); x.lineTo(n-e,n-e); x.moveTo(n-e,e); x.lineTo(e,n-e); x.stroke(); }
    else{ x.textAlign='center'; x.textBaseline='middle'; x.font='600 '+(n*.58)+'px '+F; x.fillStyle='rgba(40,34,36,.88)'; x.fillText(SYM[D.rank[q]%SYM.length],n/2,n/2+n*.04); }
    return ptiles[k]=c; }
  function icon(x,d,X,Y,s,col,w){ x.save(); x.translate(X-s/2,Y-s/2); x.scale(s/24,s/24); x.strokeStyle=col; x.lineWidth=w||1.8; x.lineCap=x.lineJoin='round'; x.stroke(new Path2D(d)); x.restore(); }
  var IP={pan:'M12 3v18M3 12h18M9.5 5.500 12 3l2.500 2.500M9.500 18.500 12 21l2.500-2.500M5.500 9.500 3 12l2.500 2.500M18.500 9.500 21 12l-2.500 2.500',mark:'m4 20 1.200-4.500L16.500 4.200a1.700 1.700 0 0 1 2.400 0l.9.9a1.700 1.700 0 0 1 0 2.400L8.500 18.800zM14.500 6.500l3 3',erase:'M8.500 19.500 3.800 14.800a1.700 1.700 0 0 1 0-2.400l8-8a1.700 1.700 0 0 1 2.400 0l5 5a1.700 1.700 0 0 1 0 2.400l-7.700 7.700zM8 8.200l7.500 7.500M8.500 19.500H20',back:'M14.500 5.500 8 12l6.500 6.500'};
  var bare=null,bx=null;
  function smooth(t){ return t*t*(3-2*t); }
  function drawPhone(t,n){
    var x=px2,W=PW,H=PH,u=W/300,dk=isDark(), i;
    x.setTransform(PD,0,0,PD,0,0);
    var C=dk?{bar:'rgba(30,30,30,.94)',ink:'#f3f2f1',mut:'#a1a1a1',line:'#333333',acc:'#e0637a',as:'#4b2830',ac:'#f08c9b',page:'#111111',card:'#202020'}:{bar:'rgba(255,255,255,.95)',ink:'#1d1d1f',mut:'#7c6f68',line:'#ebe3d8',acc:'#8B1A2B',as:'#f6e1e5',ac:'#8b1a2b',page:'#fbf8f3',card:'#ffffff'};
    var tp=100*u, bo=H-92*u, midY=(tp+bo)/2;
    // camera: whole chart, the first stitches, then slowly across both houses, and out again
    var small=W<190, cA=W/(small?7.5:9), cB=W/(small?13:17), c0=Math.min((W-22*u)/K.sx,(bo-tp)/K.sy);
    var zi=ease(seg(t,T_ZOOM,T_MARK-.1)), w=smooth(seg(t,T_FAST-.2,T_FAST+2)), zo=ease(seg(t,T_OUT-.35,T_DONE)), dr=smooth(seg(t,T_FAST+1.5,T_OUT-.4)), k=zi*(1-zo);
    var s0=D.ord[0], s1=D.ord[Math.min(SLOW,D.total-1)], ax=(s0%K.sx+s1%K.sx)/2+.5, ay=(Math.floor(s0/K.sx)+Math.floor(s1/K.sx))/2+.5;
    var bx0=lerp(ax,lerp(24,70,dr),w), by0=lerp(ay,lerp(52,62,dr)+Math.sin(dr*Math.PI)*22,w), zc=cA*Math.pow(cB/cA,w), cell=c0*Math.pow(zc/c0,k), f=Math.min(1,(1/c0-1/cell)/(1/c0-1/zc)||0);
    var gx=lerp(K.sx/2,bx0,f), gy=lerp(K.sy/2,by0,f);
    var op=ease(seg(t,T_OPEN,T_ZOOM+.1)), cl2=ease(seg(t,T_BACK,T_LISTED)), o=op*(1-cl2);    // 0 = in the list, 1 = open
    var th={x:24*u,y:128*u,w:50*u,h:72*u};
    if(o<1){ cell=lerp(th.h/K.sy,cell,o); }
    var ox=lerp(th.x+(th.w-K.sx*cell)/2,W/2-gx*cell,o), oy=lerp(th.y,midY-gy*cell,o);
    function chart(){
      x.fillStyle='#fbf8f3'; x.fillRect(0,0,W,H);
      var near=seg(cell/cB,.66,.92), R=function(v){ return Math.round(v*PD)/PD; };
      if(near<1){ x.imageSmoothingEnabled=cell*PD<3; x.drawImage(D.lv,ox,oy,K.sx*cell,K.sy*cell); if(o<1&&t<T_MARK){ x.globalAlpha=1-o; x.drawImage(D.gc,ox,oy,K.sx*cell,K.sy*cell); x.globalAlpha=1; } }
      if(near>0){ x.globalAlpha=near; x.imageSmoothingEnabled=true;
        var a0=Math.max(0,Math.floor(-ox/cell)), a1=Math.min(K.sx,Math.ceil((W-ox)/cell)), b0=Math.max(0,Math.floor(-oy/cell)), b1=Math.min(K.sy,Math.ceil((H-oy)/cell)), pn=Math.max(6,Math.round((cell>cB*1.25?cA:cB)*PD)), c, r;
        for(r=b0;r<b1;r++){ var Y=R(oy+r*cell), h=R(oy+(r+1)*cell)-Y; for(c=a0;c<a1;c++){ var v=r*K.sx+c; if(D.bgm[v]) continue; var X=R(ox+c*cell); x.drawImage(ptile(D.grid[v],pn,D.pos[v]<n),X,Y,R(ox+(c+1)*cell)-X,h); } }
        function lines(st,lw,step){ x.strokeStyle=st; x.lineWidth=lw; x.beginPath(); for(c=Math.ceil(a0/step)*step;c<=a1;c+=step){ x.moveTo(ox+c*cell,oy+b0*cell); x.lineTo(ox+c*cell,oy+b1*cell); } for(r=Math.ceil(b0/step)*step;r<=b1;r+=step){ x.moveTo(ox+a0*cell,oy+r*cell); x.lineTo(ox+a1*cell,oy+r*cell); } x.stroke(); }
        lines('rgba(60,50,45,.18)',.6,1); lines('rgba(60,50,45,.55)',1.2,10); x.globalAlpha=1; }
    }
    chart();
    if(appVis){ if(!bare){ bare=document.createElement('canvas'); bx=bare.getContext('2d'); } if(bare.width!==pc.width||bare.height!==pc.height){ bare.width=pc.width; bare.height=pc.height; } bx.drawImage(pc,0,0); }
    // the finger: taps the first stitches one by one
    var fa=seg(t,T_MARK-.45,T_MARK-.1)*(1-seg(t,T_FAST-.02,T_FAST+.35)); tapXY=null;
    if(t>=T_MARK-.5&&t<T_FAST+.6){
      var q0=Math.max(0,(t-T_MARK)/TAP), j=Math.min(SLOW-1,Math.floor(q0)), pf=t<T_FAST?q0-j:1, v0=D.ord[j], v1=D.ord[Math.min(SLOW-1,j+1)], mv=smooth(seg(pf,.62,1));
      var fx=ox+(lerp(v0%K.sx,v1%K.sx,mv)+.5)*cell, fy=oy+(lerp(Math.floor(v0/K.sx),Math.floor(v1/K.sx),mv)+.5)*cell, dn=t<T_MARK?0:Math.sin(Math.PI*cl(seg(pf,.15,.75)));
      tapXY=[fx,fy];
      if(t>=T_MARK&&pf>.45&&pf<1&&t<T_FAST){ var rp=seg(pf,.45,1); x.strokeStyle='rgba(200,36,60,'+(.7*(1-rp))+')'; x.lineWidth=2.4*u; x.beginPath(); x.arc(ox+(v0%K.sx+.5)*cell,oy+(Math.floor(v0/K.sx)+.5)*cell,cell*(.5+rp*.75),0,6.2832); x.stroke(); }
      if(fa>0){ x.globalAlpha=fa; var fr=Math.max(cell*.62,13*u)*(1.12-.2*dn); x.save(); x.shadowColor='rgba(30,10,15,.35)'; x.shadowBlur=10*u*PD; x.shadowOffsetY=3*u*PD; x.fillStyle='rgba(255,255,255,'+(.34+.2*dn)+')'; x.beginPath(); x.arc(fx,fy,fr,0,6.2832); x.fill(); x.restore(); x.strokeStyle='rgba(60,30,40,.38)'; x.lineWidth=1.2; x.beginPath(); x.arc(fx,fy,fr,0,6.2832); x.stroke(); x.globalAlpha=1; }
    }
    // the app around the chart: title card and the slim tool bar
    var ui=o*seg(op,.55,1); if(cl2>0) ui=1-seg(cl2,0,.4);
    // soft shadows are costly to draw: each panel is made once and then copied
    function panel(X,Y,w,h,r){ var m=Math.ceil(24*u), k='p|'+w+'|'+h+'|'+dk, c=ptiles[k]; if(!c){ c=ptiles[k]=document.createElement('canvas'); c.width=Math.ceil((w+2*m)*PD); c.height=Math.ceil((h+2*m)*PD); var y=c.getContext('2d'); y.scale(PD,PD); y.shadowColor='rgba(20,10,12,'+(dk?.5:.2)+')'; y.shadowBlur=14*u*PD; y.shadowOffsetY=4*u*PD; y.fillStyle=C.bar; rr(y,m,m,w,h,r); y.fill(); }
      x.drawImage(c,X-m,Y-m,c.width/PD,c.height/PD); }
    function ringAt(X,Y,r,p,lw){ x.lineWidth=lw; x.strokeStyle=C.line; x.beginPath(); x.arc(X,Y,r,0,6.2832); x.stroke(); if(p>0){ x.strokeStyle=C.ac; x.lineCap='round'; x.beginPath(); x.arc(X,Y,r,-1.5708,-1.5708+6.2832*p); x.stroke(); } }
    x.textBaseline='middle';
    if(ui>0){ x.save(); x.globalAlpha=ui; x.translate(0,(1-ui)*-16*u);
      panel(10*u,40*u,W-20*u,52*u,18*u); icon(x,IP.back,31*u,66*u,21*u,C.ink,2);
      x.textAlign='left'; x.fillStyle=C.ink; x.font='700 '+(15*u)+'px '+F; x.fillText(tx('nh.kit'),48*u,58.5*u,170*u);
      x.fillStyle=C.mut; x.font='500 '+(12*u)+'px '+F; x.fillText(n.toLocaleString()+' / '+D.total.toLocaleString(),48*u,76*u);
      ringAt(W-37*u,66*u,15*u,n/D.total,3.6*u); x.fillStyle=C.ink; x.textAlign='center'; x.font='700 '+(10.5*u)+'px '+F;
      if(n>=D.total) icon(x,'M6.500 12.500l3.700 3.700 7.500-8',W-37*u,66*u,19*u,C.ac,2.6); else x.fillText(Math.floor(n/D.total*100),W-37*u,66.5*u);
      x.translate(0,(1-ui)*32*u);
      var by=H-74*u, cj=curColour(n), cc=D.cen[cj]; panel(12*u,by,W-24*u,56*u,28*u);
      icon(x,IP.pan,40*u,by+28*u,22*u,C.ink); x.fillStyle=C.as; rr(x,64*u,by+7*u,98*u,42*u,21*u); x.fill(); icon(x,IP.mark,84*u,by+28*u,21*u,C.ac);
      x.textAlign='left'; x.fillStyle=C.ac; x.font='600 '+(15*u)+'px '+F; var ml=window.plT?plT('trk.mark'):''; x.fillText(!ml||ml==='trk.mark'?'Mark':ml,99*u,by+28.5*u,56*u);
      icon(x,IP.erase,189*u,by+28*u,22*u,C.ink); x.fillStyle=C.line; x.fillRect(217*u,by+15*u,1,26*u);
      x.fillStyle=rgb(cc); x.beginPath(); x.arc(W-45*u,by+28*u,21*u,0,6.2832); x.fill(); x.strokeStyle=dk?'rgba(255,255,255,.22)':'rgba(0,0,0,.14)'; x.lineWidth=1; x.stroke(); x.textAlign='center'; x.fillStyle=lum(cc)<110?'#fff':'#1a1520'; x.font='600 '+(18*u)+'px '+F; x.fillText(SYM[D.rank[cj]%SYM.length],W-45*u,by+29*u);
      x.restore(); }
    // "My patterns": the tapped picture itself grows into the chart, and goes back at the end
    if(o<1){ var la=1-seg(o,0,.45), fin=t>T_BACK, p0=fin?1-ease(seg(t,T_FADE,T_END-.1)):0, press=seg(t,T_TAP,T_TAP+.14)*(1-seg(t,T_TAP+.14,T_TAP+.3)), ins=press*3*u;
      x.save();
      // everything except the picture's own frame is page
      var q=o, L=lerp(th.x,0,q), T=lerp(th.y,0,q), R1=lerp(th.x+th.w,W,q), B=lerp(th.y+th.h,H,q);
      x.beginPath(); x.rect(0,0,W,H); if(x.roundRect) x.roundRect(L,T,R1-L,B-T,lerp(9*u,30*u,q)); else x.rect(L,T,R1-L,B-T); x.clip('evenodd');
      x.fillStyle=C.page; x.fillRect(0,0,W,H);
      x.globalAlpha=la; x.strokeStyle=C.acc; x.lineWidth=4*u; x.lineCap='round'; x.beginPath(); x.moveTo(17*u,48*u); x.lineTo(27*u,58*u); x.moveTo(27*u,48*u); x.lineTo(17*u,58*u); x.stroke();
      x.fillStyle=C.ink; x.textAlign='left'; x.font='700 '+(15*u)+'px '+F; x.fillText('Patternly',36*u,53.5*u); x.font='700 '+(22*u)+'px '+F; x.fillText(tx('nh.mine'),16*u,92*u,W-32*u);
      for(i=0;i<5;i++){ var cy=118*u+i*104*u, a=i===0?ins:0, pr=i===0?p0:[0,.62,.18,.35,.8][i];
        x.fillStyle=C.card; rr(x,14*u+a,cy+a,W-28*u-a*2,92*u-a*2,16*u); x.fill(); x.strokeStyle=C.line; x.lineWidth=1; x.stroke();
        if(i===0){ x.fillStyle=C.ink; x.font='700 '+(14.5*u)+'px '+F; x.fillText(tx('nh.kit'),86*u,cy+27*u,W-112*u); x.fillStyle=C.mut; x.font='500 '+(11.5*u)+'px '+F; x.fillText(fin&&p0>.5?tx('nh.finished')+' · '+D.total.toLocaleString()+' '+tx('nh.stitches'):K.sx+' × '+K.sy+' · '+D.pal.length+' '+tx('nh.colours'),86*u,cy+46*u,W-112*u); }
        else{ x.save(); rr(x,24*u,cy+10*u,50*u,72*u,9*u); x.clip(); mini(x,i,24*u,cy+10*u,50*u,72*u); x.restore(); x.fillStyle=C.line; rr(x,86*u,cy+22*u,[0,120,92,106,80][i]*u,11*u,5*u); x.fill(); rr(x,86*u,cy+42*u,[0,74,100,64,110][i]*u,9*u,4*u); x.fill(); }
        x.fillStyle=C.line; rr(x,86*u,cy+66*u,W-28*u-86*u,6*u,3*u); x.fill(); if(pr>.02){ x.fillStyle=C.acc; rr(x,86*u,cy+66*u,(W-114*u)*pr,6*u,3*u); x.fill(); } }
      x.restore();
      var tr=seg(t,T_TAP-.35,T_TAP+.35); if(tr>0&&tr<1){ var X2=W*.58,Y2=164*u,al=Math.min(1,tr*4)*(1-seg(tr,.6,1)); x.globalAlpha=al; x.save(); x.shadowColor='rgba(30,10,15,.35)'; x.shadowBlur=10*u*PD; x.fillStyle=dk?'rgba(255,255,255,.3)':'rgba(120,90,100,.22)'; x.beginPath(); x.arc(X2,Y2,(19-press*4)*u,0,6.2832); x.fill(); x.restore(); x.strokeStyle=dk?'rgba(255,255,255,.5)':'rgba(60,30,40,.35)'; x.lineWidth=1.2; x.beginPath(); x.arc(X2,Y2,(19-press*4)*u,0,6.2832); x.stroke(); x.globalAlpha=1; }
    }
  }
  // three little samplers for the other patterns in the list: a heart, a tree, a tulip
  var MINI=[null,['..11.11..','.1111111.','.1112111.','.1111111.','..11111..','...111...','....1....'],['....2....','....1....','...111...','..11211..','...111...','..11111..','.1121111.','....3....','....3....'],['..1...1..','..11.11..','..11111..','..12121..','...111...','....3....','.3..3..3.','..33333..','....3....'],['....1....','...121...','..12121..','.1212121.','121232121','.1212121.','..12121..','...121...','....1....']], MC=[null,['#f3e9e4','#b3364c','#e58a98'],['#e7eef0','#4f7d5e','#d9a441','#7a5638'],['#f6efdf','#d9788a','#f0b95a','#6d9168'],['#efeae2','#5f83a6','#a9c0d3','#d9a441']];
  function mini(x,i,X,Y,w,h){ var m=MINI[i], c=w/11, oy=Y+(h-m.length*c)/2; x.fillStyle=MC[i][0]; x.fillRect(X,Y,w,h); m.forEach(function(r,a){ for(var b=0;b<9;b++) if(r[b]!=='.'){ x.fillStyle=MC[i][+r[b]]; x.fillRect(X+(b+1)*c+.25,oy+a*c+.25,c-.5,c-.5); } }); }
  function curColour(n){ return D.grid[D.ord[Math.min(D.total-1,n)]]; }
