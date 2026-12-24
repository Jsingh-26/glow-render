"""tileable noise and wave-slope textures, from random spectra"""
import numpy as np, os; from PIL import Image
O=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','assets'); N=1024; r=np.random.default_rng(4)
k=np.fft.fftfreq(N)*N; KX,KY=np.meshgrid(k,k); K=np.hypot(KX,KY); K[0,0]=1
def f(sp): z=np.fft.fft2(r.normal(size=(N,N)))*sp; z[0,0]=0; return z
def norm(a,s=.17): a=(a-a.mean())/a.std(); return np.clip(.5+a*s,0,1)
def flat(a): q=np.argsort(np.argsort(a.ravel())).reshape(a.shape)/a.size; return q
fb=lambda p,c0,c1:np.fft.ifft2(f((K>=c0)*(K<c1)*K**-p)).real
R=norm(fb(1.75,2,300)); G=norm(fb(1.6,3,400)); hh=f((K>=6)*(K<300)*K**-1.9); B=norm(np.fft.ifft2(hh*1j*KX).real,.15); A=norm(np.fft.ifft2(hh*1j*KY).real,.15)
Image.fromarray((np.dstack([R,G,B,A])*255).astype(np.uint8)).save(O+'/noise.png')
th=np.arctan2(KY,KX)-.6; ph=np.exp(-(9./K)**2)*K**-2.0*(np.abs(np.cos(th))**1.2+.12)*(K<300); h=f(ph)
sx=norm(np.fft.ifft2(h*1j*KX).real,.15); sy=norm(np.fft.ifft2(h*1j*KY).real,.15); sp=flat(fb(.6,20,160))
Image.fromarray((np.dstack([sx,sy,sp])*255).astype(np.uint8)).save(O+'/wave.png')
