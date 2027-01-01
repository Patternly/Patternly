"""Cross stitch sprites: two strands of twisted cotton floss per arm, lit like real mercerised thread.
   Output is grey + alpha (128 = the thread colour itself); the editor tints it. Run: python gen2.py"""
import numpy as np, sys
from PIL import Image
from scipy.ndimage import gaussian_filter as gf, map_coordinates as mc
PAD=.111
def nrm(a): return a/np.maximum(np.linalg.norm(a,axis=-1,keepdims=True),1e-9)
class Tex:
    def __init__(s,seed,n=512):
        r=np.random.default_rng(seed); s.n=n
        def t(a,b): q=gf(r.normal(size=(n,n)),(a,b),mode='wrap'); return q/q.std()
        s.f=t(1.0,34); s.m=t(2.6,22); s.c=t(9,46)
    def __call__(s,u,v,k): return mc(getattr(s,k),[(v*s.n)%s.n,(u*s.n)%s.n],order=1,mode='wrap')
def stitch(seed,dirs,out=176,S=4,W0=.285,PLY=.40,GR=.10,FIB=.032):
    F=1+2*PAD; N=out*S; g=(np.arange(N)+.5)/N*F-PAD; X,Y=np.meshgrid(g,g); rg=np.random.default_rng(seed); tex=Tex(seed)
    H=np.full((N,N),-1.); A=np.zeros((N,N)); G=np.ones((N,N)); lay=np.full((N,N),-1); tx=np.zeros((N,N)); ty=np.zeros((N,N)); fb=np.zeros((N,N)); env2=np.ones((N,N)); tops=[]
    px=N/F
    for li,d in enumerate(dirs):
        W=W0*rg.uniform(.95,1.04); a=np.array([.0,1.]) if d==0 else np.array([.0,.0]); b=np.array([1.,.0]) if d==0 else np.array([1.,1.]); bow=rg.uniform(-.018,.018)
        t=b-a; L=np.hypot(*t); t/=L; nn=np.array([-t[1],t[0]]); U=((X-a[0])*t[0]+(Y-a[1])*t[1])/L; V=(X-a[0])*nn[0]+(Y-a[1])*nn[1]; uc=np.clip(U,0,1)
        env=np.clip(np.sin(np.pi*uc),0,1)**.5            # narrow in the holes, full in the middle
        order=[0,1] if rg.random()<.5 else [1,0]; top=np.zeros((N,N))
        for s in order:
            sg=s*2-1; cross=.05*np.sin(np.pi*(uc-.5)*1.0+rg.uniform(-.4,.4))   # the strands lean on each other a little
            cen=sg*W*.5*(.16+.84*env)*rg.uniform(.93,1.05)+.007*np.sin(uc*6+rg.uniform(0,6))+cross*.25+bow*env
            hw=W*.56*(.40+.60*env)*(1+.022*np.sin(uc*8+rg.uniform(0,6)))
            over=np.where(U<.012,.012-U,np.where(U>.988,U-.988,0))*L/hw
            v=(V-cen)/hw; rr=np.sqrt(v*v+over*over); m=rr<1; vc=np.clip(v,-1,1)
            th=np.arcsin(vc)/np.pi; c=np.sqrt(np.clip(1-vc*vc,0,1)); u=U*L/(2*W*.56)
            ph=(u*PLY+th*.95)*2+rg.uniform(0,1); groove=np.abs(np.sin(np.pi*ph)); gp=1-np.exp(-groove/.16)   # thin soft lines between the plies
            q=u*PLY*.5+th*.55+rg.uniform(0,1); f=tex(u*.035+rg.uniform(0,1),q,'f'); md=tex(u*.05,q,'m'); co=tex(u*.05+rg.uniform(0,1),q*.5,'c')
            r=c*(1-GR+GR*gp)+c*FIB*(.55*f+.5*md)
            r=r*np.sqrt(np.clip(1-over*over,0,1))
            z=r*hw+.10*np.sin(np.pi*uc)**.7+li*.105*np.exp(-((uc-.5)/.25)**2)-.085*(1-env)+(.004 if s==order[1] else 0)
            k=m&(z>H)
            H=np.where(k,z,H); lay=np.where(k,li,lay); G=np.where(k,gp*.75+.25,G); fb=np.where(k,.6*f+.8*md+.7*co,fb); env2=np.where(k,env,env2)
            ang=.34*c   # fibres run across the strand at the twist angle
            tx=np.where(k,t[0]*np.cos(ang)+nn[0]*np.sin(ang),tx); ty=np.where(k,t[1]*np.cos(ang)+nn[1]*np.sin(ang),ty)
            A=np.maximum(A,np.clip((1-rr)*hw*px/1.1+.5,0,1)); top=np.maximum(top,m)
        tops.append(top)
    base=np.where(A>0,np.maximum(H,-.12),-.12); sm=gf(base,.0028*px); gy,gx=np.gradient(sm*px); n=nrm(np.dstack([-gx,-gy,np.ones_like(H)*1.0]))
    Lk=nrm(np.array([-.45,-.62,.80])); Lf=nrm(np.array([.65,.35,.65])); Vw=np.array([0,0,1.])
    dif=.80*np.clip(((n*Lk).sum(-1)+.18)/1.18,0,1)+.16*np.clip((n*Lf).sum(-1),0,1)+.13
    # mercerised cotton: the shine lies across the fibres
    T=np.dstack([tx,ty,np.zeros_like(tx)]); T=nrm(T-(T*n).sum(-1)[...,None]*n); hv=nrm(Lk+Vw); sp=np.sqrt(np.clip(1-(T*hv).sum(-1)**2,0,1))**26*np.clip((n*hv).sum(-1),0,1)**5
    ao=.66+.34*G; ao*=np.clip(1+(base-gf(base,.05*px))*4.2,.5,1.05); ao*=.50+.50*np.clip(env2,0,1)**1.1
    if len(dirs)>1:
        sh=gf(np.roll(tops[-1],(int(.035*px),int(.018*px)),(0,1)),.024*px); ao*=np.where(lay==0,1-.60*np.clip(sh*1.2,0,1),1)
    I=dif*ao*(1+.030*fb); I/=np.average(I,weights=A*(env2>.5)); I=I*.97+.22*sp*ao
    Gv=np.clip(128*(1+(I-1)*1.0),6,252); al=np.clip(gf(A,.5),0,1)
    pm=np.dstack([Gv*al,al*255]).reshape(out,S,out,S,2).mean((1,3)); al=pm[...,1]; gr=np.where(al>0,pm[...,0]*255/np.maximum(al,1e-6),128)
    return Image.fromarray(np.dstack([gr,al]).round().clip(0,255).astype('uint8'),'LA')
if __name__=='__main__':
    import os
    from concurrent.futures import ProcessPoolExecutor as E
    J={'m_x1':(3,(0,1)),'m_x2':(11,(0,1)),'m_x3':(23,(0,1)),'m_arm':(7,(0,))}
    with E(4) as e: R={k:e.submit(stitch,*v) for k,v in J.items()}
    for k,v in R.items(): v.result().save(k+'.png',optimize=True); print(k,os.path.getsize(k+'.png'))
