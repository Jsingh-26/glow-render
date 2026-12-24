"""bake_cone.py: the tall pointed mountain people imagine (never existed), with the same erosion as the rest, for G5 b. Writes sheet T0."""
import sys; sys.argv=["x","none"]
src=open(__file__.replace('bake_cone','bake_thera')).read(); i=src.index('def island('); exec(src[:i])
R=np.hypot((X+.3)/7.6,(Y-.9)/7.9); m=(do>0)
prof=np.clip(1-R,0,1)**1.42*.93+np.clip(1-R,0,1)*.07
T=(4250*prof*(1+.10*n1+.05*n2)+60+90*(r1-.5)).astype(np.float32); T=np.where(R<.045,np.minimum(T,4250*(1-.045)**1.42*.96),T)
H=np.ascontiguousarray(np.maximum(T,1)*m,np.float32); H+=np.abs(fbm(w,h,x0,y0,dx,.12,3,.6,1))*20*m; H=np.ascontiguousarray(H,np.float32); A=np.zeros((h,w),np.float32); mm=np.ascontiguousarray(m,np.uint8)
L.evolve(H,np.ascontiguousarray(T*1e-9,np.float32),mm,w,h,dx*1000,3.4e-5,1.2e3,14,2.2e3,1.15,A); L.diffuse(H,mm,w,h,.6,3)
H=np.maximum(H,.55*T*m); H=np.ascontiguousarray((H*.46+.54*T*(1+.05*n2+.03*n3))*m*ss(0,.25,do),np.float32); print('cone',H.max(),round(time.time()-t0))
import json as _j
s1=sdf(H>0)*dx
ex=open(__file__.replace('bake_cone','export')).read(); k=ex.index("if which in('W'"); __w='T'; sys.argv=['x','T']; exec(ex[:k].replace("from terrain import *","")); 
n1=fbm(w,h,x0,y0,dx,3,6,.55,51); n2=fbm(w,h,x0,y0,dx,.5,6,.62,52); n3=fbm(w,h,x0,y0,dx,.12,4,.6,53)
S,gx,gy,ao=slopes('T0',H,s1,dx,1.5,1.6); light('T0',H,s1,dx,9,.10)
c=np.empty((h,w,3),np.float32); c[:]=np.array([104,95,82],np.float32)/255
c=mix(c,(82,70,60),ss(-.1,.5,n1+n2*.4)*.6); c=mix(c,(70,72,54),ss(-.2,.5,n2+n1*.5)*ss(1700,500,H+n2*300)*.7); c=mix(c,(80,74,66),ss(1500,3000,H+n2*300)*.8); b=((H/170+n1*.6).astype(int)*7919)%4; pal=np.array([[66,58,54],[88,74,60],[86,81,73],[64,59,54]],np.float32)/255; e=ss(.55,1.0,S+n3*.1); c=c+(pal[b]-c)*e[...,None]*.6
c*=(1+.30*n3+.16*n2)[...,None]; c*=(.75+.25*ao)[...,None]; Image.fromarray((np.clip(c,0,1)*255).astype(np.uint8)).save(f'{OUT}/T0_a.jpg',quality=92,subsampling=0)
heights('T0',H); reg('T0',w,h,x0,y0,dx,sd=8); print('done',round(time.time()-t0))
Image.fromarray((np.clip((gx*.62+gy*.5+.6)/np.sqrt(gx*gx+gy*gy+1),0,1)*255).astype(np.uint8)).resize((800,800)).save('/tmp/cone.png')
