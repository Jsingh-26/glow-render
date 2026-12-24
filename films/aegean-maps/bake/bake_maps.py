"""bake_maps.py W|L1 : builds one map sheet (heights, normals+AO, light, colour)."""
import sys; from terrain import *
which=sys.argv[1]; polys=json.load(open(GW+'/geo/land.json')); t0=time.time()
if which=='W': box=(19.0,43.0,32.0,47.4); dx=.45; lev=[(4,60),(2,14),(1,7)]; skip=[(25.42,36.41,6)]; rough=1.6
elif which=='E': use_world(); box=(6.0,97.0,-9.0,49.0); dx=2.2; lev=[(4,50),(2,14),(1,8)]; skip=[(25.42,36.41,6)]; rough=5.0
else: box=(22.7,28.5,34.3,37.9); dx=.0665; lev=[(8,60),(4,16),(2,10),(1,5)]; skip=[(25.42,36.41,16)]; rough=1.0
x0,y0=km(box[0],box[3]); x1,y1=km(box[1],box[2]); w=int((x1-x0)/dx)//16*16; h=int((y1-y0)/dx)//16*16; print(which,w,h,flush=True)
m=raster(polys,w,h,x0,y0,dx,skip); sd=sdf(m)*dx
if which=='E': m[:,:]=m
sd+=(fbm(w,h,x0,y0,dx,6*rough,8,.56,31)*1.05*rough)*np.clip(np.abs(sd)/.5+.35,0,1)*ss(-6,-1.5,sd)   # fractal coast
m=sd>0; sd=sdf(m)*dx
Tg=rs(target(w//4,h//4,x0,y0,dx*4),w,h); Tg*=ss(0,7,sd)*.75+.25
Tg=np.maximum(Tg,20)
H,A=simulate(m,Tg,x0,y0,dx,lev)
if which=='L1':   # agree with the wide sheet along the border
    W=np.load(GW+'/raw/W.npz'); wx,wy,wd=W['g']; 
    X=((x0+np.arange(w)*dx-wx)/wd).astype(np.float32); Y=((y0+np.arange(h)*dx-wy)/wd).astype(np.float32)
    xi=np.clip(X.astype(int),0,W['H'].shape[1]-2); yi=np.clip(Y.astype(int),0,W['H'].shape[0]-2); fx=(X-xi)[None,:]; fy=(Y-yi)[:,None]; q=W['H']
    q=(q[np.ix_(yi,xi)]*(1-fx)+q[np.ix_(yi,xi+1)]*fx)*(1-fy)+(q[np.ix_(yi+1,xi)]*(1-fx)+q[np.ix_(yi+1,xi+1)]*fx)*fy
    e=np.minimum(np.minimum(np.arange(w),w-1-np.arange(w))[None,:],np.minimum(np.arange(h),h-1-np.arange(h))[:,None])*dx
    H=(H*ss(2,22,e)+q*(1-ss(2,22,e))).astype(np.float32); 
H*=ss(0,.35*rough,sd)*.9+.1; H=np.where(m,np.maximum(H,2),0).astype(np.float32); H=np.ascontiguousarray(H)
print('H max',H.max(),round(time.time()-t0),flush=True)
np.savez(GW+'/raw/'+which+'.npz',H=H,A=A,sd=sd,g=np.array([x0,y0,dx])); print('done sim',round(time.time()-t0))
