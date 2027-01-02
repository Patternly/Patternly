# hermit crabs picture -> round chart for the home animation
import numpy as np, io, base64, json
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter
N=140; NC=30; BG=(251,248,243)
im=Image.open('src.jpg').convert('RGB'); W,H=im.size
s=W/928; a=np.array(im); pad=int(120*s); a=np.pad(a,((0,0),(pad,pad),(0,0)),mode='reflect')
cx=482*s+pad; cy=560*s; r=532*s
sq=Image.fromarray(a).crop((int(cx-r),int(cy-r),int(cx+r),int(cy+r)))
t=sq.resize((N*2,N*2),Image.LANCZOS).filter(ImageFilter.UnsharpMask(2,70,0)).resize((N,N),Image.BOX)
t=ImageEnhance.Color(t).enhance(1.08); p=np.array(t).astype(float)
poly=[(262,150),(340,110),(430,125),(490,78),(560,120),(620,190),(655,260),(645,400),(600,470),(620,540),(650,600),(640,690),(665,770),(740,860),(745,985),(560,1012),(380,1040),(255,995),(200,870),(145,765),(300,670),(300,600),(375,550),(205,265),(320,310)]
m=Image.new('L',(N,N),0); f=lambda q:((q[0]*s+pad-(cx-r))*N/(2*r),(q[1]*s-(cy-r))*N/(2*r)); ImageDraw.Draw(m).polygon([f(q) for q in poly],fill=1); m=np.array(m)>0
yy,xx=np.mgrid[:N,:N]; c=(N-1)/2; circ=(xx-c)**2+(yy-c)**2<=(N/2-.3)**2
def lab(rgb):
    v=np.asarray(rgb,float)/255; v=np.where(v>.04045,((v+.055)/1.055)**2.4,v/12.92)
    M=np.array([[.4124,.3576,.1805],[.2126,.7152,.0722],[.0193,.1192,.9505]]); x=v@M.T/np.array([.9505,1,1.089]); x=np.where(x>.008856,np.cbrt(x),7.787*x+16/116)
    return np.stack([116*x[...,1]-16,500*(x[...,0]-x[...,1]),200*(x[...,1]-x[...,2])],-1)
L=lab(p); pts=L[circ]; w=np.where(m[circ],2.2,1.0); rng=np.random.default_rng(3)
C=[pts[rng.integers(len(pts))]]
while len(C)<NC: d=np.min([((pts-q)**2).sum(1) for q in C],0)*w; C.append(pts[rng.choice(len(pts),p=d/d.sum())])
C=np.array(C)
for _ in range(60):
    g=((pts[:,None]-C[None])**2).sum(2).argmin(1)
    for k in range(NC):
        if (g==k).any(): C[k]=np.average(pts[g==k],0,weights=w[g==k])
G=((L[:,:,None]-C[None,None])**2).sum(3).argmin(2)
for _ in range(2):   # lonely stitches join their nearest-coloured neighbour when the difference is small
    O=G.copy()
    for y in range(1,N-1):
        for x in range(1,N-1):
            nb=O[y-1:y+2,x-1:x+2].ravel(); 
            if (nb==O[y,x]).sum()==1:
                u=np.unique(np.delete(nb,4)); d=((C[u]-C[O[y,x]])**2).sum(1); j=d.argmin()
                if d[j]<(150 if m[y,x] else 500): G[y,x]=u[j]
pr=np.array([p[circ&(G==k)].mean(0).round() for k in range(NC)]).astype(int)
inm=np.array([(m&(G==k)).sum()/max(1,(circ&(G==k)).sum()) for k in range(NC)]); cnt=np.array([(circ&(G==k)).sum() for k in range(NC)])
import colorsys
def key(k):
    h,sa,v=colorsys.rgb_to_hsv(*pr[k]/255); hd=h*360
    if inm[k]>.75: grp=0 if (hd<32 or hd>325) else 1 if hd>=255 else 2 if hd<90 else 3
    else: grp=4 if 90<hd<250 else 5
    return (grp,-cnt[k])
order=sorted(range(NC),key=key)
out=pr[G].astype('uint8'); out[~circ]=BG
img=Image.fromarray(out); q=img.quantize(NC+1,dither=0,method=Image.Quantize.FASTOCTREE)
pal=[BG]+[tuple(pr[k]) for k in order]; idx=np.zeros((N,N),'uint8')
for i,k in enumerate(order): idx[circ&(G==k)]=i+1
P=Image.fromarray(idx,'P'); P.putpalette([int(v) for c0 in pal for v in c0]); b=io.BytesIO(); P.save(b,'PNG',optimize=True)
assert (np.array(P.convert('RGB'))==out).all()
json.dump({'n':N,'img':base64.b64encode(b.getvalue()).decode(),'rk':''.join('%02x%02x%02x'%tuple(pr[k]) for k in order)},open('crab.json','w'))
print(len(b.getvalue()),circ.sum(),len(set(map(tuple,pr))),[(int(cnt[k]),round(float(inm[k]),2)) for k in order])
big=P.convert('RGB').resize((840,840),0); s2=Image.new('RGB',(840,40)); [s2.paste(tuple(int(v) for v in pr[k]),(i*26,0,i*26+26,40)) for i,k in enumerate(order)]
z=Image.new('RGB',(840,880)); z.paste(big,(0,0)); z.paste(s2,(0,840)); z.save('/tmp/cr.png')
