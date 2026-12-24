"""tileable fair-weather cloud sheet: R thickness, G lit from the west light, B lit from the east light"""
import numpy as np, os; from PIL import Image
O=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','assets'); N=2048; r=np.random.default_rng(12)
k=np.fft.fftfreq(N)*N; KX,KY=np.meshgrid(k,k); K=np.hypot(KX,KY); K[0,0]=1
def band(c0,c1,p):
    z=np.fft.fft2(r.normal(size=(N,N)))*K**-p*np.exp(-(c0/K)**4)*np.exp(-(K/c1)**2); z[0,0]=0; a=np.fft.ifft2(z).real; return a/a.std()
low=band(2,9,1.2); mid=band(7,40,1.4); H=np.zeros((N,N)); amp=1
b=np.zeros((N,N)); 
for c in (14,28,56,112,224,448): b+=amp*(1-np.abs(band(c*.6,c*1.5,.4))*.9); amp*=.56
b=(b-b.mean())/b.std()
t=low*.75+mid*.45+b*.42-1.55; th=np.clip(t,0,3); th=th/(1+.35*th)
def light(ux,uy):    # march towards the light through the thickness as a height field
    s=np.zeros((N,N))
    for d in (2,4,7,11,17,26): s=np.maximum(s,(np.roll(th,(-int(round(uy*d)),-int(round(ux*d))),(0,1))-th)*18/d)
    g=(np.roll(th,(-int(round(uy*3)),-int(round(ux*3))),(0,1))-np.roll(th,(int(round(uy*3)),int(round(ux*3))),(0,1)))
    return np.clip(.80-g*1.1,.0,1.25)/(1+s*.9)
W=light(-.82,-.57); E=light(.86,.5)
Image.fromarray((np.clip(np.dstack([th/1.6,W/1.25,E/1.25]),0,1)*255).astype(np.uint8)).save(O+'/cloud.png'); print((th>0.05).mean())
