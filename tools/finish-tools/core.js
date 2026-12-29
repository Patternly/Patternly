  // ---- pure helpers (no page access): colours are Lab triples, g = Int16Array of colour numbers (-1 = empty) ----
  function lab(r,g,b){
    function f(u){ u/=255; return u<=0.04045?u/12.92:Math.pow((u+0.055)/1.055,2.4); }
    function h(t){ return t>0.008856?Math.cbrt(t):7.787*t+16/116; }
    r=f(r); g=f(g); b=f(b);
    var x=h((0.4124*r+0.3576*g+0.1805*b)/0.95047), y=h(0.2126*r+0.7152*g+0.0722*b), z=h((0.0193*r+0.1192*g+0.9505*b)/1.08883);
    return [116*y-16,500*(x-y),200*(y-z)];
  }
  function dist(p,q){ var a=p[0]-q[0], b=p[1]-q[1], c=p[2]-q[2]; return Math.sqrt(a*a+b*b+c*c); }
  // smoothed picture of the chart: 3 numbers per square, twice a 3x3 mean, empty squares left out
  function smooth(g,W,H,L,times){
    var n=W*H, a=new Float32Array(n*3), w=new Float32Array(n), i,k;
    for(i=0;i<n;i++) if(g[i]>=0){ var c=L[g[i]]; a[i*3]=c[0]; a[i*3+1]=c[1]; a[i*3+2]=c[2]; w[i]=1; }
    for(k=0;k<times;k++){
      var b=new Float32Array(n*3);
      for(var y=0;y<H;y++)for(var x=0;x<W;x++){
        i=y*W+x; if(!w[i]) continue; var s=0,p0=0,p1=0,p2=0;
        for(var dy=-1;dy<=1;dy++){ var yy=y+dy; if(yy<0||yy>=H) continue; for(var dx=-1;dx<=1;dx++){ var xx=x+dx; if(xx<0||xx>=W) continue; var j=yy*W+xx; if(!w[j]) continue; s++; p0+=a[j*3]; p1+=a[j*3+1]; p2+=a[j*3+2]; } }
        b[i*3]=p0/s; b[i*3+1]=p1/s; b[i*3+2]=p2/s;
      }
      a=b;
    }
    return a;
  }
  function d3(a,i,j){ var p=a[i*3]-a[j*3], q=a[i*3+1]-a[j*3+1], r=a[i*3+2]-a[j*3+2]; return Math.sqrt(p*p+q*q+r*r); }
  // holes inside the object are filled, crumbs thrown away
  function tidyMask(m,W,H,keepAll){
    var n=W*H, seen=new Uint8Array(n), st=[], i;
    function push(j){ if(!seen[j]&&!m[j]){ seen[j]=1; st.push(j); } }
    for(i=0;i<W;i++){ push(i); push((H-1)*W+i); } for(i=0;i<H;i++){ push(i*W); push(i*W+W-1); }
    while(st.length){ i=st.pop(); var x=i%W; if(x) push(i-1); if(x<W-1) push(i+1); if(i>=W) push(i-W); if(i<n-W) push(i+W); }
    var o=new Uint8Array(n); for(i=0;i<n;i++) o[i]=(m[i]||!seen[i])?1:0;
    var lb=new Int32Array(n), sz=[0], c=0;
    for(var s=0;s<n;s++) if(o[s]&&!lb[s]){ c++; sz[c]=0; lb[s]=c; st.push(s); while(st.length){ i=st.pop(); sz[c]++; var q=i%W; [q?i-1:-1,q<W-1?i+1:-1,i>=W?i-W:-1,i<n-W?i+W:-1].forEach(function(j){ if(j>=0&&o[j]&&!lb[j]){ lb[j]=c; st.push(j); } }); } }
    var mx=Math.max.apply(null,sz); for(i=0;i<n;i++) if(o[i]&&sz[lb[i]]<mx*(keepAll?0.02:0.2)) o[i]=0;
    return o;
  }
  /* The object inside a box: colours outside the box describe the surroundings, colours inside describe the object;
     squares are then given to one or the other, with edges in the picture as the natural border. bias: more (+) or less (-). */
  function boxObject(g,W,H,L,x0,y0,x1,y1,bias){
    var n=W*H, K=L.length, S=smooth(g,W,H,L,1), bw=x1-x0+1, bh=y1-y0+1, pad=Math.max(4,Math.round(Math.max(bw,bh)*0.35));
    var X0=Math.max(0,x0-pad), X1=Math.min(W-1,x1+pad), Y0=Math.max(0,y0-pad), Y1=Math.min(H-1,y1+pad), x,y,i,k,j;
    function inside(x,y){ return x>=x0&&x<=x1&&y>=y0&&y<=y1; }
    var ro=new Float64Array(K), rs=0, used=[], at=new Int16Array(K).fill(-1);
    for(y=Y0;y<=Y1;y++)for(x=X0;x<=X1;x++){ k=g[y*W+x]; if(k>=0&&at[k]<0){ at[k]=used.length; used.push(k); } if(k>=0&&!inside(x,y)){ ro[k]++; rs++; } }
    var U=used.length; if(!U) return new Uint8Array(n);
    var ker=used.map(function(a){ return used.map(function(b){ var d=dist(L[a],L[b]); return Math.exp(-d*d/72); }); });
    var q=new Float32Array(n);
    var pr=used.map(function(a,k){ var p=0; for(var j=0;j<U;j++) p+=ker[k][j]*ro[used[j]]; return p/(rs+1); });
    for(y=y0;y<=y1;y++)for(x=x0;x<=x1;x++){ // start: the middle of the box is the object
      var u=(x-(x0+x1)/2)/(bw/2+0.5), v=(y-(y0+y1)/2)/(bh/2+0.5); q[y*W+x]=(g[y*W+x]>=0&&u*u+v*v<0.72)?1:0; }
    for(var round=0;round<5;round++){
      var hf=new Float64Array(U), hb=new Float64Array(U), sf=0, sb=0;
      for(y=Y0;y<=Y1;y++)for(x=X0;x<=X1;x++){ i=y*W+x; if(g[i]<0) continue; k=at[g[i]]; hf[k]+=q[i]; sf+=q[i]; hb[k]+=1-q[i]; sb+=1-q[i]; }
      var un=new Float32Array(U);
      for(k=0;k<U;k++){ var pf=0,pb=0; for(j=0;j<U;j++){ pf+=ker[k][j]*hf[j]; pb+=ker[k][j]*hb[j]; } un[k]=Math.max(-3,Math.min(3,Math.log((pf/(sf+1)+1e-4)/(Math.max(pb/(sb+1),pr[k])+1e-4)))); }
      for(var it=0;it<14;it++) for(y=y0;y<=y1;y++)for(x=x0;x<=x1;x++){
        i=y*W+x; if(g[i]<0){ q[i]=0; continue; }
        var e=0.9*un[at[g[i]]]+(bias||0);
        for(var dy=-1;dy<=1;dy++)for(var dx=-1;dx<=1;dx++){ if(!dx&&!dy) continue; var xx=x+dx, yy=y+dy; if(xx<0||yy<0||xx>=W||yy>=H) continue; j=yy*W+xx; if(g[j]<0) continue; var d=d3(S,i,j); e+=1.1*Math.exp(-d*d/60)*(2*q[j]-1)*(dx&&dy?0.7:1); }
        q[i]=1/(1+Math.exp(-e));
      }
    }
    var m=new Uint8Array(n); for(y=y0;y<=y1;y++)for(x=x0;x<=x1;x++){ i=y*W+x; if(q[i]>0.5) m[i]=1; }
    return tidyMask(m,W,H);
  }
  /* The object under a tap: spreads from the square until it meets an edge. The order in which squares are reached is kept,
     so "more / less" only moves the limit; the first limit is where the shape stops growing for longest. */
  function tapOrder(g,W,H,L,sx,sy){
    var n=W*H, S=smooth(g,W,H,L,2), s=sy*W+sx, D=new Float32Array(n).fill(1e9), i,j,k;
    var N=512, step=0.1, B=[], cur=0; function put(i,d){ var b=Math.floor(d/step); (B[b]||(B[b]=[])).push(i); }
    var c=[S[s*3],S[s*3+1],S[s*3+2]]; D[s]=0; put(s,0); var order=[];
    var done=new Uint8Array(n);
    for(cur=0;cur<B.length;cur++){ var l=B[cur]; if(!l) continue; for(k=0;k<l.length;k++){ i=l[k]; if(done[i]) continue; done[i]=1; order.push(i); var x=i%W,y=(i-x)/W;
      for(var q=0;q<4;q++){ var xx=x+(q===0)-(q===1), yy=y+(q===2)-(q===3); if(xx<0||yy<0||xx>=W||yy>=H) continue; j=yy*W+xx; if(done[j]||g[j]<0) continue;
        var e=d3(S,i,j), far=Math.sqrt(Math.pow((S[j*3]-c[0])*0.6,2)+Math.pow(S[j*3+1]-c[1],2)+Math.pow(S[j*3+2]-c[2],2));
        var nd=Math.max(D[i]+0.03*e, e*2.2, far*0.62); if(nd<D[j]){ D[j]=nd; put(j,nd); } } } }
    return {D:D,order:order};
  }
  function tapLimit(t,W,H){
    var o=t.order, D=t.D, n=W*H, best=0, lim=6, T;
    function area(T){ var a=0,b=o.length; while(a<b){ var m=(a+b)>>1; if(D[o[m]]<=T) a=m+1; else b=m; } return a; }
    for(T=3;T<=24;T+=0.5){ var a=area(T), b=area(T*1.25); if(a<12||a>n*0.35) continue; var v=Math.pow(a,0.18)*a/b; if(v>best){ best=v; lim=T; } }
    return lim;
  }
  function tapMask(t,W,H,T){ var m=new Uint8Array(W*H), o=t.order; for(var k=0;k<o.length&&t.D[o[k]]<=T;k++) m[o[k]]=1; return tidyMask(m,W,H); }
