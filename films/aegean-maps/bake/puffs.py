"""atlas of 16 volumetric cloud puffs, ray-integrated: R lit from the left, G lit from above, B alpha"""
import numpy as np, os; from PIL import Image
O=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','assets'); N=112; r=np.random.default_rng(21); Z=N
k=np.fft.fftfreq(N)*N; K=np.sqrt(k[:,None,None]**2+k[None,:,None]**2+k[None,None,:]**2); K[0,0,0]=1
g=np.linspace(-1,1,N); zz,yy,xx=np.meshgrid(g,g,g,indexing='ij'); out=np.zeros((4*256,4*256,3))
for i in range(16):
    def band(p,a,b): f=np.fft.fftn(r.normal(size=(N,)*3))*K**-p*np.exp(-(a/K)**4)*np.exp(-(K/b)**2); f[0,0,0]=0; v=np.fft.ifftn(f).real; return v/v.std()
    s=np.zeros_like(xx)-9
    for _ in range(9):     # cluster of overlapping balls gives the cauliflower outline
        c=r.normal(size=3)*np.array([.20,.20,.22]); R=r.uniform(.24,.42); s=np.maximum(s,R-np.sqrt((zz-c[0])**2+(yy-c[1])**2+(xx-c[2])**2))
    bil=1-np.abs(band(1.2,3,12)); bil2=1-np.abs(band(1.0,8,40))
    d=np.clip((s+.10*bil+.055*bil2-.02)*9,0,1)*np.clip((.93-np.sqrt(xx**2+yy**2+zz**2))*8,0,1)
    dl=2.0/N*16
    lx=np.exp(-(np.cumsum(d,2)-d*.5)*dl*.85); ly=np.exp(-(np.cumsum(d,1)-d*.5)*dl*.85); amb=.16
    a=1-np.exp(-d*dl*1.5); T=np.cumprod(np.concatenate([np.ones((1,N,N)),1-a[:-1]],0),0); w=T*a; A=w.sum(0); L=((lx*(1-amb)+amb)*w).sum(0)/np.maximum(A,1e-3); U=((ly*(1-amb)+amb)*w).sum(0)/np.maximum(A,1e-3)
    im=Image.fromarray((np.clip(np.dstack([L,U,A]),0,1)*255).astype(np.uint8)).resize((256,256),Image.BICUBIC); y,x=divmod(i,4); out[y*256:y*256+256,x*256:x*256+256]=np.array(im)
Image.fromarray(out.astype(np.uint8)).save(O+'/puffs.png')
