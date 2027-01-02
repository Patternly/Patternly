  // Specks: patches of one colour, corner to corner counts as touching so checker shading is left alone, up to `max` squares take the closest colour next to them. keep: small spots that
  // stand out strongly (eyes, highlights) stay. Only squares inside mask m (null = all) change. Returns squares changed.
  function tidy(g,W,H,L,m,max,keep){
    var n=W*H, total=0, i;
    for(var pass=0;pass<4;pass++){
      var seen=new Uint8Array(n), ch=0;
      for(var s=0;s<n;s++){
        if(seen[s]||g[s]<0||(m&&!m[s])) continue;
        var c=g[s], st=[s], cells=[], nb={}, whole=true; seen[s]=1;
        while(st.length){ i=st.pop(); cells.push(i); if(m&&!m[i]) whole=false; var x=i%W, lf=x>0, rt=x<W-1, up=i>=W, dn=i<n-W, q=[lf?i-1:-1,rt?i+1:-1,up?i-W:-1,dn?i+W:-1,lf&&up?i-W-1:-1,rt&&up?i-W+1:-1,lf&&dn?i+W-1:-1,rt&&dn?i+W+1:-1];
          for(var k=0;k<8;k++){ var j=q[k]; if(j<0||g[j]<0) continue; if(g[j]===c){ if(!seen[j]){ seen[j]=1; st.push(j); } } else nb[g[j]]=(nb[g[j]]||0)+1; } }
        if(cells.length>max||!whole) continue;
        var best=-1, bs=1e9, near=1e9;
        for(var a in nb){ var d=dist(L[c],L[a]); if(d<near) near=d; var v=d/Math.sqrt(nb[a]); if(v<bs){ bs=v; best=+a; } }
        if(best<0||(keep&&near>26)) continue;
        for(k=0;k<cells.length;k++) g[cells[k]]=best; ch+=cells.length;
      }
      total+=ch; if(!ch) break;
    }
    return total;
  }
  function counts(g,m){ var h={}; for(var i=0;i<g.length;i++) if(g[i]>=0&&(!m||m[i])) h[g[i]]=(h[g[i]]||0)+1; return h; }
  // the two shades whose merge is noticed least: [from, to, difference]
  function closest(h,L){
    var K=Object.keys(h).map(Number), best=null, bs=1e18;
    for(var a=0;a<K.length;a++)for(var b=a+1;b<K.length;b++){ var d=dist(L[K[a]],L[K[b]]), v=d*d*Math.min(h[K[a]],h[K[b]]); if(v<bs){ bs=v; best=h[K[a]]<h[K[b]]?[K[a],K[b],d]:[K[b],K[a],d]; } }
    return best;
  }
  /* New thread for every shade of the object. kind: 'to' (colour t, light and shade kept), 'light', 'dark', 'more'.
     cand: threads allowed; inChart: those already used cost nothing extra, a new thread has to be clearly better. */
  function remap(h,L,kind,t,cand,inChart,step){
    step=step||1;
    var K=Object.keys(h).map(Number), s=0, l=0, c=0;
    K.forEach(function(k){ s+=h[k]; l+=L[k][0]*h[k]; c+=Math.hypot(L[k][1],L[k][2])*h[k]; }); l/=s; c/=s;
    var o={}, T=t!=null?L[t]:null, tc=T?Math.hypot(T[1],T[2]):0, taken={};
    K.sort(function(a,b){ return h[b]-h[a]; }).forEach(function(k){
      var p=L[k], w;
      if(kind==='to'){
        var y=Math.max(4,Math.min(97,T[0]+(p[0]-l)*(p[0]>l?Math.min(1,(97-T[0])/Math.max(8,97-l)*1.15):Math.min(1.1,T[0]/Math.max(8,l)*1.15))));
        var f=c>3?Math.max(0.55,Math.min(1.25,Math.hypot(p[1],p[2])/c)):1; if(y>86) f*=Math.max(0.25,(100-y)/14); if(y<18) f*=Math.max(0.3,y/18);
        w=[y,T[1]*f,T[2]*f];
      } else { var ny=kind==='light'?p[0]+(100-p[0])*0.1*step:kind==='dark'?p[0]*(1-0.09*step):l+(p[0]-l)*(1+0.18*step); ny=Math.max(3,Math.min(98,ny)); w=[ny,p[1],p[2]]; }
      var b=k, bs=1e9; cand.forEach(function(x){ var d=dist(w,L[x])+(inChart[x]?0:4)+(taken[x]?1.2:0); if(d<bs){ bs=d; b=x; } });
      o[k]=b; taken[b]=1;
    });
    // at most 6 threads are added to the chart; the least noticeable ones join their neighbour
    for(;;){
      var q={}; K.forEach(function(k){ q[o[k]]=(q[o[k]]||0)+h[k]; }); var E=Object.keys(q).map(Number), N=E.filter(function(x){ return !inChart[x]; }); if(N.length<=6) break;
      var A=-1,B=-1,v=1e18; N.forEach(function(x){ E.forEach(function(y){ if(x===y) return; var d=dist(L[x],L[y]), z=d*d*q[x]; if(z<v){ v=z; A=x; B=y; } }); });
      K.forEach(function(k){ if(o[k]===A) o[k]=B; });
    }
    return o;
  }
