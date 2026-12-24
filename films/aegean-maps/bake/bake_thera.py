"""bake_thera.py: the ring island before the eruption (T1) and the broken ring after the collapse (T2).
Honest sketch: outline follows today's Thera + Therasia + Aspronisi; lagoon in the northern half only; one low dark island."""
from terrain import *
CX,CY=km(25.40,36.40); S=26.0; w=h=2600; dx=S/w; x0,y0=CX-S/2,CY-S/2; t0=time.time()
out=[(-3.2,8.4),(-1.2,8.7),(0.6,8.9),(2.2,8.2),(3.7,6.6),(5.0,4.9),(6.0,3.2),(6.9,1.6),(7.3,0.2),(7.2,-1.6),(7.7,-2.8),(8.0,-4.3),(7.2,-5.1),(6.8,-6.2),(5.9,-7.4),(4.6,-7.5),(2.9,-7.1),(1.4,-6.3),(0.6,-5.75),(0.1,-5.5),(-.5,-5.75),(-1.0,-6.1),(-2.4,-5.7),(-3.9,-5.4),(-5.0,-4.3),(-6.3,-3.4),(-7.6,-1.9),(-7.7,-.4),(-7.3,1.3),(-7.0,3.0),(-6.4,4.7),(-5.5,6.2),(-4.6,7.3)]
def spline(p,n=24):
    p=np.array(p,float); q=[]
    for i in range(len(p)):
        a,b,c,d=p[i-1],p[i],p[(i+1)%len(p)],p[(i+2)%len(p)]
        for t in np.linspace(0,1,n,endpoint=False): q.append(.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t**3))
    return np.array(q)
def poly(p):
    im=Image.new('L',(w,h),0); q=spline(p); ImageDraw.Draw(im).polygon([((a+S/2)/dx,(S/2-b)/dx) for a,b in q],fill=255); return np.array(im)>127
X=(np.arange(w,dtype=np.float32)*dx-S/2)[None,:].repeat(h,0); Y=(S/2-np.arange(h,dtype=np.float32)*dx)[:,None].repeat(w,1)
n1=fbm(w,h,x0,y0,dx,3.2,8,.55,7); n2=fbm(w,h,x0,y0,dx,1.1,7,.55,8); n3=fbm(w,h,x0,y0,dx,.35,6,.55,9); r1=fbm(w,h,x0,y0,dx,2.2,7,.5,10,1)
def g(x,y,H,r,ry=None,b=0,p=1.7):
    c,s=np.cos(np.radians(b)),np.sin(np.radians(b)); u=((X-x)*c+(Y-y)*s)/r; v=(-(X-x)*s+(Y-y)*c)/(ry or r); return H*np.exp(-(np.sqrt(u*u+v*v)**p))
do=sdf(poly(out))*dx+n1*.75+n2*.38+n3*.09
# old lagoon: northern half
lag=1-np.sqrt(((X+1.0)/3.9)**2+((Y-3.3)/3.25)**2); dl=lag*3.4+n1*1.0+n2*.5+n3*.1
gap=.40-np.abs((X+3.55)*.80+(Y-7.2)*.60+n1*.7)+n2*.4+n3*.1+.35*np.clip(np.abs(Y-X*.75-9.8)/2,0,1); gap=np.where((Y>4.8)&(X<-1.5),gap,-9)   # narrow strait, north-west
dom=1.25-np.hypot(X+1.0,Y-3.0)+n2*.3+n3*.08
def island(ring_water):   # ring_water: signed km, >0 = sea inside
    di=-ring_water; m=(do>0)&(di>0)
    rim=250+90*np.exp(-((X-3.6)**2+(Y-1.2)**2)/9)+60*n1-90*np.exp(-((X+6.2)**2+(Y+2.6)**2)/6)-70*np.exp(-((X+5.0)**2+(Y-6.4)**2)/4)
    d=np.clip(do,0,99)/(np.clip(do,0,99)+np.clip(di,0,99)*.92+.02)
    base=rim*d**1.12
    M=np.maximum.reduce([g(5.3,-3.8,560,2.75,1.75,-35,1.9),g(4.2,-3.2,330,2.3,1.6,-20,1.9),g(6.9,-4.6,340,1.5,.95,-30,1.8),g(1.1,7.2,330,1.0,.8,0,1.8),g(2.9,5.7,314,1.05,.9,20,1.8),g(4.3,2.3,340,1.0,1.4,0,2)])
    return m,di,np.maximum(base,0),M
def build(water,seed,extra=None):
    m,di,base,M=island(water); T=(base**4+M**4)**.25*(1+.22*n2+.25*(r1-.5))
    H=np.ascontiguousarray(np.maximum(T,1)*m,np.float32); H+=np.abs(fbm(w,h,x0,y0,dx,.12,3,.6,seed))*8*m; H=np.ascontiguousarray(H,np.float32); A=np.zeros((h,w),np.float32); mm=np.ascontiguousarray(m,np.uint8)
    U=np.ascontiguousarray(T*1e-9,np.float32)
    L.evolve(H,U,mm,w,h,dx*1000,6.0e-5,1.2e3,14,1.5e3,.95,A); L.diffuse(H,mm,w,h,.6,3)
    H=np.maximum(H,.30*T*m)     # young volcano: gullied, not dissected
    H=H*.82+.18*T*m
    # the limestone mountain: worn, lumpy, few broad gullies
    pk=np.clip(np.exp(-(((X-5.6)*.82+(Y+3.9)*-.57)/3.4)**2-(((X-5.6)*.57+(Y+3.9)*.82)/2.3)**2)*1.7,0,1); pk=pk*pk*(3-2*pk)
    LM=T*(1+.16*n1+.20*n2+.06*n3)+26*(r1-.5)*2; Hb=blur(H,14,2)
    H=np.ascontiguousarray((H*(1-pk)+pk*(.72*LM+.28*Hb))*m,np.float32)
    return m,di,H,T,A
m,di,H,T,A=build(dl,1); print('T1',H.max(),round(time.time()-t0))
def cliffs(H,m,di,do):    # steep inner wall with ledges, lower outer sea cliff
    e=ss(0,.30,di+n3*.05); st=.5*e+.5*ss(0,.10,di+n3*.05); 
    q=st*4+n2*.5; fr=q-np.floor(q); st=np.clip(st*.55+.45*(np.floor(q)+ss(.2,.9,fr)-n2*.5)/4,0,1)
    o=ss(0,.10,do+n3*.03)*.6+.4*ss(0,.9,do); o=np.maximum(o,np.minimum(1,14/np.maximum(H,1)))
    return np.where(m,np.maximum(H*np.where(di<.5,st,1)*o,1.5),0)
H=cliffs(H,m,di,do)
# strait cut and central island
H=np.where(gap>0,0,H*ss(0,.55,-gap+.02)); 
D=np.where(dom>0,(200*ss(0,1.15,dom)**.8+r1*45+n2*30+n3*16)*ss(0,.16,dom),0); dome=(dom>0)&(dl>0.05); H=np.where(dome,np.maximum(D,2),H)
H1=np.ascontiguousarray(np.maximum(H,0),np.float32); land1=H1>0
# after the collapse: larger, deeper bay; openings north-west and south-west. Today's outline of the inner cliff.
inn=[(-2.6,7.0),(-1.0,7.2),(0.8,6.2),(2.2,4.6),(2.55,2.6),(3.2,0.6),(3.0,-1.6),(1.6,-3.2),(-.4,-3.9),(-2.6,-3.9),(-4.4,-3.2),(-5.4,-2.0),(-6.1,-0.4),(-5.7,1.2),(-5.35,3.0),(-5.0,4.6),(-4.1,6.0)]
d2=sdf(poly(inn))*dx+n1*.5+n2*.45+n3*.1
d2=np.maximum(d2,np.where(X>-3.2,dl*1.0+.32+n2*.15,-9))
gapNW=1.05-np.abs((X+3.55)*.80+(Y-7.2)*.60+n1*.5)+n2*.5+n3*.1; gapNW=np.where((Y>4.4)&(X<-1.2),gapNW,-9)
gapSW=1.35-np.abs((X+6.2)*.62-(Y+2.3)*.78)*1.0+n1*.5+n2*.5+n3*.1; gapSW=np.where((X<-3.4)&(Y<.4)&(Y>-5.4),gapSW,-9)
wat=np.maximum.reduce([d2,gapNW,gapSW]); 
di2=-wat; H2=np.where(di2>0,H1,0); wall=ss(0,.42,di2+n3*.06)*.62+.38*ss(0,.12,di2+n3*.05); q=wall*5+n2*.7; q2=np.clip(wall*.55+.45*(np.floor(q)+ss(.2,.9,q-np.floor(q))-n2*.7)/5,0,1)
H2=np.where((di2>0)&land1,np.maximum(H2*q2,1.5),0).astype(np.float32); H2=np.ascontiguousarray(H2)
# sea floor (m, negative): shelf outside, shallow lagoon, deep basin after
s1=sdf(land1)*dx; s2=sdf(H2>0)*dx
fl=-(18*np.clip(-s1,0,3)+30*ss(.5,6,-s1)*np.clip(-s1,0,20)+6*n2); inside=dl>-.3; fl=np.where(inside,-(4+26*ss(0,1.6,dl)+5*n2),fl)
B1=np.where(land1,H1,np.minimum(fl,-1)).astype(np.float32)
bas=-(385*ss(-.1,1.25,d2+n2*.25)*(1+.05*n1)+20*n2); B2=np.where(d2>-.1,np.minimum(bas,-1),np.where(land1&(H2<=0),-30+8*n2,B1)); B2=np.where(H2>0,H2,B2).astype(np.float32)
# today: the dark low islands in the middle of the bay (G9 only)
def bump(x,y,H,r,ry,b): 
    c,sn=np.cos(np.radians(b)),np.sin(np.radians(b)); u=((X-x)*c+(Y-y)*sn)/r; v=(-(X-x)*sn+(Y-y)*c)/ry; q=1-np.sqrt(u*u+v*v)+n2*.35+n3*.12; return np.where(q>0,(H*ss(0,1.0,q)**.8+18*r1+8*n3)*ss(0,.10,q),0)
KA=np.maximum(bump(-.35,.45,122,1.05,.85,35),bump(-1.95,.10,66,.62,.30,60)); H3=np.where((H2<=0)&(KA>1),np.maximum(KA,2),H2).astype(np.float32); H3=np.ascontiguousarray(H3); s3=sdf(H3>0)*dx; dome3=(H3>0)&(H2<=0)
np.savez(GW+'/raw/T.npz',H3=H3,s3=s3,dome3=dome3,H1=H1,H2=H2,s1=s1,s2=s2,A=A,B1=np.ascontiguousarray(B1),B2=np.ascontiguousarray(B2),col=np.ascontiguousarray(d2,np.float32),lag=np.ascontiguousarray(dl,np.float32),dome=dome,g=np.array([x0,y0,dx])); print('max',H1.max(),H2.max(),round(time.time()-t0))
def sh(H): 
    gy,gx=np.gradient(H/1000*1.6,dx); return np.where(H>0,np.clip((gx*.62+gy*.5+.6)/np.sqrt(gx*gx+gy*gy+1),0,1)*200+40,25).astype(np.uint8)
Image.fromarray(np.hstack([sh(H1),sh(H2)])[400:2200]).resize((1900,658)).save('/tmp/t.png')
