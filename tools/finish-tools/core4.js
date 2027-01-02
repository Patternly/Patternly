  // ---- v894: automatic backstitch. Finds the border of an object (and of its clear light and dark parts) and draws it as
  // smooth backstitch: straight runs stay straight, steps become diagonals, real corners stay corners. ----
  // g = chart, m = object, L = Lab of every thread, det = 0 (only around) or 1..10. Returns [x1,y1,x2,y2] in grid points.
  function backLines(g,m,W,H,L,det){
    var n=W*H, M=new Uint8Array(n), i, j, k, N4=function(i){ var x=i%W, o=[]; if(x) o.push(i-1); if(x<W-1) o.push(i+1); if(i>=W) o.push(i-W); if(i<n-W) o.push(i+W); return o; };
    for(i=0;i<n;i++) M[i]=m[i]?1:0;
    function parts(a,test,f){ var s=new Uint8Array(n); for(var i=0;i<n;i++){ if(s[i]||!test(i)) continue; var q=[i], v=a[i]; s[i]=1; for(var h=0;h<q.length;h++) N4(q[h]).forEach(function(j){ if(!s[j]&&test(j)&&a[j]===v){ s[j]=1; q.push(j); } }); f(q,v); } }
    parts(M,function(i){ return !M[i]; },function(q){ if(q.length<=9&&q.every(function(i){ return i>=W&&i<n-W&&i%W&&i%W<W-1; })) q.forEach(function(i){ M[i]=1; }); });   // tiny holes belong to the object
    parts(M,function(i){ return M[i]; },function(q){ if(q.length<6) q.forEach(function(i){ M[i]=0; }); });
    for(k=0;k<2;k++){ var c=M.slice(); for(i=0;i<n;i++){ var nb=N4(i), t=0; nb.forEach(function(j){ t+=c[j]; }); if(nb.length===4){ if(c[i]&&t<=1) M[i]=0; else if(!c[i]&&t===4) M[i]=1; } } }   // no single stitch sticking out
    var lab=new Int32Array(n), ids=[]; for(i=0;i<n;i++) if(M[i]){ lab[i]=1; ids.push(i); } if(!ids.length) return [];
    if(det>0&&ids.length>24){
      // soft picture of the object, sorted into a few groups of light and colour
      var A=new Float32Array(n*3), B, q; ids.forEach(function(i){ var p=g[i]>=0?L[g[i]]:[95,0,0]; A[i*3]=p[0]*1.25; A[i*3+1]=p[1]; A[i*3+2]=p[2]; });
      for(k=0;k<2;k++){ B=A.slice(); ids.forEach(function(i){ var x=i%W, s=[0,0,0], c=0; for(var dy=-W;dy<=W;dy+=W)for(var dx=-1;dx<=1;dx++){ var j=i+dy+dx; if(j<0||j>=n||x+dx<0||x+dx>=W||!M[j]) continue; c++; for(var q=0;q<3;q++) s[q]+=A[j*3+q]; } for(q=0;q<3;q++) B[i*3+q]=s[q]/c; }); A=B; }
      var K=2+Math.round(det/3), so=ids.slice().sort(function(a,b){ return A[a*3]-A[b*3]; }), C=[]; for(k=0;k<K;k++){ j=so[Math.floor((k+.5)/K*so.length)]; C.push([A[j*3],A[j*3+1],A[j*3+2]]); }
      for(var it=0;it<12;it++){ var S=C.map(function(){ return [0,0,0,0]; }); ids.forEach(function(i){ var b=0, bd=1e9; for(var k=0;k<K;k++){ var d=Math.pow(A[i*3]-C[k][0],2)+Math.pow(A[i*3+1]-C[k][1],2)+Math.pow(A[i*3+2]-C[k][2],2); if(d<bd){ bd=d; b=k; } } lab[i]=b+1; for(var q=0;q<3;q++) S[b][q]+=A[i*3+q]; S[b][3]++; }); S.forEach(function(s,k){ if(s[3]) C[k]=[s[0]/s[3],s[1]/s[3],s[2]/s[3]]; }); }
      for(k=0;k<3;k++){ var o=lab.slice(); ids.forEach(function(i){ var x=i%W, t={}, b=o[i], bn=0; for(var dy=-W;dy<=W;dy+=W)for(var dx=-1;dx<=1;dx++){ var j=i+dy+dx; if(j<0||j>=n||x+dx<0||x+dx>=W||!o[j]) continue; t[o[j]]=(t[o[j]]||0)+(j===i?1.5:1); } for(var z in t) if(t[z]>bn){ bn=t[z]; b=+z; } lab[i]=b; }); }
      // small parts and parts that hardly differ join the neighbour they touch most
      var min=Math.max(7,ids.length*(.05-.0042*det)), gap=19-det*1.1;
      for(it=0;it<60;it++){
        var R=new Int32Array(n), P=[null]; parts(lab,function(i){ return M[i]; },function(q,v){ var s=[0,0,0]; q.forEach(function(i){ R[i]=P.length; for(var z=0;z<3;z++) s[z]+=A[i*3+z]; }); P.push({q:q,c:s.map(function(v){ return v/q.length; }),t:{}}); });
        ids.forEach(function(i){ N4(i).forEach(function(j){ if(R[j]&&R[j]!==R[i]) P[R[i]].t[R[j]]=(P[R[i]].t[R[j]]||0)+1; }); });
        var best=null; for(k=1;k<P.length;k++){ var p=P[k], to=0, tb=-1, small=p.q.length<min; for(var z in p.t){ var d=Math.hypot(p.c[0]-P[z].c[0],p.c[1]-P[z].c[1],p.c[2]-P[z].c[2]), sc=small?p.t[z]/(6+d):d<gap?100-d:-1; if(sc>tb){ tb=sc; to=+z; } } if(to&&tb>0){ var w=small?p.q.length:1e6-tb; if(!best||w<best.w) best={w:w,k:k,to:to}; } }
        ids.forEach(function(i){ lab[i]=R[i]; }); if(!best) break; P[best.k].q.forEach(function(i){ lab[i]=best.to; });
      }
    }
    // the borders as a net of grid points; where more than two meet, a line starts or ends
    var V=W+1, net={}, add=function(a,b){ (net[a]=net[a]||[]).push(b); (net[b]=net[b]||[]).push(a); };
    for(i=0;i<n;i++){ var x=i%W, y=(i-x)/W; if(x<W-1&&lab[i]!==lab[i+1]) add(y*V+x+1,(y+1)*V+x+1); if(y<H-1&&lab[i]!==lab[i+W]) add((y+1)*V+x,(y+1)*V+x+1); }
    var seen={}, key=function(a,b){ return a<b?a+'_'+b:b+'_'+a; }, out=[], walk=function(a,b){ var c=[a,b]; seen[key(a,b)]=1; while(net[b].length===2&&b!==c[0]){ var t=net[b][0]===a&&!(net[b][0]===net[b][1])?net[b][1]:net[b][0]; if(seen[key(b,t)]) break; seen[key(b,t)]=1; a=b; b=t; c.push(b); } return c; };
    var all=Object.keys(net).map(Number); all.forEach(function(a){ if(net[a].length!==2) net[a].forEach(function(b){ if(!seen[key(a,b)]) line(walk(a,b)); }); });
    all.forEach(function(a){ net[a].forEach(function(b){ if(!seen[key(a,b)]){ // a closed line starts at its sharpest corner
      var c=walk(a,b); if(c[0]===c[c.length-1]&&c.length>9){ c.pop(); var z=0, zs=-1, l=c.length; for(var i=0;i<l;i++){ var p=c[i], u=c[(i+l-4)%l], v=c[(i+4)%l], s=Math.abs(((u%V)-(p%V))*(Math.floor(v/V)-Math.floor(p/V))-((v%V)-(p%V))*(Math.floor(u/V)-Math.floor(p/V))); if(s>zs){ zs=s; z=i; } } c=c.slice(z).concat(c.slice(0,z+1)); } line(c); } }); });
    function line(c){
      if(c.length<5||(c[0]===c[c.length-1]&&c.length<9)) return; var p=c.map(function(v){ return [v%V,Math.floor(v/V)]; }), T=[[{i:-1,c:0,a:null}]], e, j, i;
      for(j=1;j<p.length;j++){ T[j]=[]; for(i=Math.max(0,j-4);i<j;i++){
        var dx=p[j][0]-p[i][0], dy=p[j][1]-p[i][1], ax=Math.abs(dx), ay=Math.abs(dy); if(!(ax+ay)||ax>2||ay>2||(ax===2&&ay!==1)||(ay===2&&ax!==1)) continue;
        var l=Math.hypot(dx,dy), s=.5; for(e=i+1;e<j;e++){ var d=((p[e][0]-p[i][0])*dy-(p[e][1]-p[i][1])*dx)/l; s+=1.25*d*d; }
        var a=Math.atan2(dy,dx), bc=1e9, bf=0; T[i].forEach(function(t,f){ var q=0; if(t.a!==null){ q=Math.abs(a-t.a); if(q>Math.PI) q=2*Math.PI-q; } var v=t.c+q*.8; if(v<bc){ bc=v; bf=f; } }); if(bc<1e9) T[j].push({i:i,f:bf,c:bc+s,a:a}); } }
      j=p.length-1; var b=0; T[j].forEach(function(t,f){ if(t.c<T[j][b].c) b=f; }); while(j>0){ var t=T[j][b]; out.push([p[t.i][0],p[t.i][1],p[j][0],p[j][1]]); j=t.i; b=t.f; }
    }
    return out;
  }
  // the thread for the lines: the darkest shade the object really has
  function darkest(h,L){ var t=0, b=null, k; for(k in h) t+=h[k]; for(k in h) if(h[k]>=t*.02&&(b===null||L[k][0]<L[b][0])) b=+k; return b; }
