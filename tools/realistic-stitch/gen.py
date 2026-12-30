import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as gf, map_coordinates as mc
def nrm(a): return a/np.linalg.norm(a,axis=-1,keepdims=True)
class Tex:  # fibre noise, long along x, periodic
    def __init__(s,seed,n=512):
        r=np.random.default_rng(seed); a=r.normal(size=(n,n)); s.f=gf(a,(1.1,26),mode='wrap'); s.f/=s.f.std(); s.c=gf(r.normal(size=(n,n)),(5,40),mode='wrap'); s.c/=s.c.std(); s.n=n
    def __call__(s,u,v,k='f'): return mc(getattr(s,k),[(v*s.n)%s.n,(u*s.n)%s.n],order=1,mode='wrap')
def yarn(u,v,tex,twist,rnd,ply=2,fib=.055,plyA=.16):
    """surface height (0..1) of a twisted yarn. u along (in yarn widths), v across -1..1"""
    c=np.sqrt(np.clip(1-v*v,0,1)); th=np.arcsin(np.clip(v,-1,1))/np.pi
    ph=(u*twist+th*1.0)*ply+rnd
    r=np.abs(np.sin(np.pi*ph))            # 0 in the groove between plies
    h=c*(1-plyA+plyA*np.sqrt(np.clip(r,0,1)))
    # fibres run along the ply, slightly less steep than the ply itself
    q=(u*twist+th)*.5
    h=h+c*fib*(tex(u*.045+rnd*.37,q+v*.12)+.6*tex(u*.02,q*.7+rnd,'c'))
    return h,r
def shade(H,scale,ao,sheen=0):
    gy,gx=np.gradient(H*scale); n=nrm(np.dstack([-gx,-gy,np.ones_like(H)]))
    L=nrm(np.array([-.42,-.62,.78])); L2=nrm(np.array([.6,.3,.7]))
    d=np.clip((n*L).sum(-1),0,1)*.86+np.clip((n*L2).sum(-1),0,1)*.2
    h=nrm(L+np.array([0,0,1])); sp=np.clip((n*h).sum(-1),0,1)**22
    return (d*ao+sheen*sp*ao)
def stitch(seed,arms,S=3,out=160,strands=2):
    P=.111; F=1+2*P; N=out*S; g=(np.arange(N)+.5)/N*F-P; X,Y=np.meshgrid(g,g); rg=np.random.default_rng(seed); tex=Tex(seed)
    H=np.full((N,N),-1.); R=np.ones((N,N)); A=np.zeros((N,N)); layer=np.zeros((N,N)); topm=None
    # arms bottom first. direction 0 = "/", 1 = "\"
    for li,(dr,) in enumerate(arms):
        a=np.array([0.015,.985]) if dr==0 else np.array([0.015,.015]); b=np.array([.985,.015]) if dr==0 else np.array([.985,.985])
        t=b-a; Ln=np.hypot(*t); t/=Ln; nn=np.array([-t[1],t[0]])
        U=((X-a[0])*t[0]+(Y-a[1])*t[1])/Ln; V=(X-a[0])*nn[0]+(Y-a[1])*nn[1]
        uc=np.clip(U,0,1); env=np.sin(np.pi*uc)**.42
        W=.235 # half width of the whole arm
        last=None
        for s in range(strands):
            off=(s-(strands-1)/2)*(2*W/strands)*.93
            wob=.006*np.sin(uc*7+rg.uniform(0,6))+.004*np.sin(uc*17+rg.uniform(0,6))
            cen=off*(.30+.70*env)+wob
            hw=(W/strands)*1.12*(.52+.48*env)*(1+.03*np.sin(uc*9+rg.uniform(0,6)))
            # round ends that go down into the hole
            hw=hw*(1-.45*np.clip((np.abs(U-.5)-.40)/.12,0,1)**2)
            v=(V-cen)/hw
            over=np.where(U<0,-U,np.where(U>1,U-1,0))*Ln/hw
            vv=np.sqrt(v*v+over*over); m=vv<1
            h,r=yarn(U*Ln/(2*W/strands),np.clip(v,-1,1),tex,.42,rg.uniform(0,1))
            h=h*np.sqrt(np.clip(1-over*over,0,1))
            bulge=.55*np.sin(np.pi*uc)**.6
            z=(h*.115 + bulge*.10 + li*.085*np.exp(-((uc-.5)/.23)**2)-.05*(1-env))
            take=m&(z>H); H=np.where(take,z,H); R=np.where(take,r,R); layer=np.where(take,li,layer)
            A=np.maximum(A,np.clip((1-vv)*hw*N/F/1.2+.5,0,1))
            if li==len(arms)-1: topm=np.maximum(topm if topm is not None else 0,m.astype(float))
    base=np.where(A>0,H,H[A>0].min())
    px=N/F; sm=gf(base,.0035*px)
    # contact shadow of the top arm on the lower one, darker in the holes and grooves
    ao=.70+.30*np.clip(R/.55,0,1)**.7
    wide=gf(base,.06*px); ao*=np.clip(1+(base-wide)*3.2,.55,1.06)
    if len(arms)>1:
        sh=gf(np.roll(topm,(int(.03*px),int(.022*px)),(0,1)),.022*px); ao*=np.where(layer<len(arms)-1,1-.55*np.clip(sh*1.25,0,1)*(1-topm),1)
    d=np.minimum(np.minimum(np.hypot(X,Y),np.hypot(1-X,Y)),np.minimum(np.hypot(X,1-Y),np.hypot(1-X,1-Y))); ao*=.52+.48*np.clip(d/.24,0,1)**.8
    I=shade(sm,px*.62,ao,.16); I=I/np.average(I,weights=A)
    # loose fibres on the edge
    A2=gf(A,.6)
    G=128*(1+(I-1)*.95)
    img=np.dstack([np.clip(G,8,250),np.clip(A2,0,1)*255])
    pm=np.dstack([img[...,0]*img[...,1]/255,img[...,1]]).reshape(out,S,out,S,2).mean((1,3))
    al=pm[...,1]; gr=np.where(al>0,pm[...,0]*255/np.maximum(al,1),128)
    return Image.fromarray(np.dstack([gr,al]).round().clip(0,255).astype('uint8'),'LA')
def aida(seed=5,B=6,cell=80,S=2,T=4):
    N=B*cell*S; g=(np.arange(N)+.5)/(cell*S); X,Y=np.meshgrid(g,g); rg=np.random.default_rng(seed); tex=Tex(seed+1)
    n=B*T; gap=.17; pitch=(1-gap)/T
    H=np.full((N,N),-.9); R=np.zeros((N,N))
    noise=lambda s,a: a*(lambda q:q/q.std())(gf(rg.normal(size=(N,N)),s*cell*S,mode='wrap'))
    for d in(0,1):   # 0 weft (runs along x), 1 warp
        U,V=(X,Y) if d==0 else (Y,X)
        for i in range(n):
            ce=i//T+gap/2+(i%T+.5)*pitch
            wv=.010*np.sin(2*np.pi*U/B*rg.integers(1,4)+rg.uniform(0,6))+.006*np.sin(2*np.pi*U/B*rg.integers(5,11)+rg.uniform(0,6))
            hw=pitch*.635*(1+rg.normal()*.05+.07*np.sin(2*np.pi*U/B*rg.integers(4,14)+rg.uniform(0,6)))
            D=(V-ce-wv+B/2)%B-B/2; v=D/hw; m=np.abs(v)<1
            if not m.any(): continue
            # position along, in crossings: over/under wave, stretched so the crossings sit on the other threads
            k=np.floor(U); f=U-k; cr=np.clip((f-gap/2)/pitch,-.35,T+.35)-.5
            ph=(k*T+cr+i+d); z=.5*np.cos(np.pi*ph)
            h,r=yarn(U/(2*pitch*.6),np.clip(v,-1,1),tex,(.5 if d else .36),rg.uniform(0,1),fib=.045,plyA=.16)
            zz=h*.62+z*.62; tk=m&(zz>H); H=np.where(tk,zz,H); R=np.where(tk,.35+.65*np.clip(r/.5,0,1)*np.clip(1.15-np.abs(v)**3,0,1),R)
    hole=H<-.85; base=np.where(hole,-.55,H); cx=np.abs(X-np.round(X)); cy=np.abs(Y-np.round(Y)); ck=np.clip((np.maximum(cx,cy)-.09)/.05,0,1); base=np.where(hole,-.55+.35*ck,H)
    px=cell*S; sm=gf(base,.006*px,mode='wrap')
    ao=np.clip(1+(base-gf(base,.055*px,mode='wrap'))*.62,.42,1.08)*(.72+.28*R); cx=np.abs(X-np.round(X)); cy=np.abs(Y-np.round(Y)); ck=np.clip((np.maximum(cx,cy)-.09)/.05,0,1); ao=np.where(hole,ao*(.40+.55*ck),ao)
    I=shade(sm,px*.105,ao,.05); I=gf(I,.7,mode='wrap')
    I*=1+noise(.35,.018)+noise(.02,.02)
    I=I/np.percentile(I,70)
    G=np.clip(143*I**1.05,20,205).reshape(B*cell,S,B*cell,S).mean((1,3))
    return Image.fromarray(G.round().astype('uint8'),'L')
if __name__=='__main__':
    import os,sys
    from concurrent.futures import ProcessPoolExecutor as E
    J={'n_x1':(stitch,3,[(0,),(1,)]),'n_x2':(stitch,11,[(0,),(1,)]),'n_arm':(stitch,7,[(0,)]),'n_fab':(aida,5)}
    with E(4) as e: R={k:e.submit(v[0],*v[1:]) for k,v in J.items()}
    for k,v in R.items(): v.result().save(k+'.png',optimize=True); print(k,os.path.getsize(k+'.png'))
    bg=lambda f:(lambda im:(lambda b:(b.alpha_composite(im),b)[1])(Image.new('RGBA',im.size,(40,120,60,255))))(Image.open(f).convert('RGBA')).convert('RGB').resize((400,400),1)
    o=Image.new('RGB',(1620,820)); o.paste(bg('n_x1.png'),(0,0)); o.paste(bg('n_arm.png'),(0,410)); o.paste(bg('n_x2.png'),(410,0)); o.paste(Image.open('n_fab.png').resize((800,800),1),(815,0)); o.save('n.png')
