import re,sys,json
s=open(sys.argv[1],encoding='utf-8').read(); D=json.load(open('/home/claude/ed/cr/crab.json')); N=D['n']
def sub(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:110]); s=s.replace(a,b)
i=s.index("  var IMG='data:image/png;base64,"); j=s.index("\n",i); assert "'" in s[i+40:j]
tail=s[i:j]; e=tail.index("'",15); s=s[:i]+"  var IMG='data:image/png;base64,"+D['img']+tail[e:]+s[j:]
NM={'en':'Hermit Crabs','fr':'Bernard-l’ermite','de':'Einsiedlerkrebse','nl':'Heremietkreeften','ru':'Раки-отшельники','uk':'Раки-самітники','es':'Cangrejos ermitaños','it':'Paguri'}
L=list(NM); k=[0]
def nm(m):
    at=s.rfind('":{"nh.eyebrow',0,m.start()); l=s[at-2:at]; assert l in NM,l; k[0]+=1; return '"nh.kit":"'+NM[l]+'"'
s=re.sub(r'"nh\.kit":"[^"]*"',nm,s); assert k[0]==8,k
sub("var K={sx:96,sy:138}","// v870: Cristian's hermit crabs picture (2 Jan) as a round chart; rk = the colours in stitching order: crabs, shells, sea, then sky and sand\n  var K={sx:%d,sy:%d,rk:'%s'}"%(N,N,D['rk']))
sub("pal.sort(function(a,b){ return a.g-b.g || b.n-a.n; });","pal.forEach(function(p){ p.r=K.rk.indexOf(((1<<24)|(p.c[0]<<16|p.c[1]<<8|p.c[2])).toString(16).slice(1)); }); pal.sort(function(a,b){ return a.r-b.r; });")
sub("hc.width=hc.height=Math.round(HW*HD);","hc.width=hc.height=Math.round(Math.max(3,Math.ceil(HW*HD*HF/K.sy))*K.sy/HF);")
sub("cell=Math.max(1,Math.floor(S*.86/K.sy))","cell=Math.max(1,Math.round(S*HF/K.sy))")
sub("D=null, SLOW=8;","D=null, SLOW=8, HF=.95;")
sub("lerp(24,70,dr),w)","lerp(50,88,dr),w)"); sub("lerp(52,62,dr)+Math.sin(dr*Math.PI)*22,w)","lerp(108,42,dr),w)")
sub("across both houses","up the pile of crabs")
sub("var mc,mx,lc,lx,appVis=false;","var mc,mx,lc,lx,appVis=false,whole=1;")
sub("    var gx=lerp(K.sx/2,bx0,f)","    whole=1-f; var gx=lerp(K.sx/2,bx0,f)")
sub("sc=Math.max(cw/pc.width,ch/gh), sw","sc=lerp(Math.max(cw/pc.width,ch/gh),Math.min(cw,ch)/(pc.width*1.03),whole), sw")
s=re.sub(r"PATTERNLY_BUILD='v\d+'","PATTERNLY_BUILD='%s'"%sys.argv[3],s); open(sys.argv[2],'w',encoding='utf-8').write(s)
