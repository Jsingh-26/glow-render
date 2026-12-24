"""export.py W|L1|T : raw sheet -> web textures in ../assets (slope+AO, light horizons+coast distance, colour, heights)."""
import sys; from terrain import *
which=sys.argv[1]; OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','assets'); t0=time.time()
SW=(-.82,-.57); SE=(.86,.50)     # towards the sun, x east / y south: afternoon and morning light
def enc(v,m): v=np.clip(v/m,-1,1); return np.sign(v)*np.sqrt(np.abs(v))
def png(n,*c): Image.fromarray(np.dstack([np.clip(q*255+.5,0,255).astype(np.uint8) for q in c])).save(f'{OUT}/{n}.png',compress_level=6)
def mix(a,b,t): return a+(np.array(b,np.float32)/255-a)*t[...,None]
def light(name,H,sd,dx,reach,spread):
    N=lambda u:(u[0]/np.hypot(*u),u[1]/np.hypot(*u)); h,w=H.shape
    H=np.ascontiguousarray(H/1000,np.float32); s=np.ascontiguousarray(sd/dx,np.float32); a=np.empty_like(H); b=np.empty_like(H)
    L.horizon(H,s,w,h,dx,*N(SW),spread,reach/dx,a); L.horizon(H,s,w,h,dx,*N(SE),spread,reach/dx,b)
    png(name+'_l',np.sqrt(np.clip(a/.8,0,1)),np.sqrt(np.clip(b/.8,0,1)),enc(sd,{'W':60,'E':400}.get(which,8))*.5+.5)
def slopes(name,H,sd,dx,ex,reach,ret=False):
    gy,gx=np.gradient(H/1000,dx); h,w=H.shape
    if name=='E': b1y,b1x=np.gradient(blur(H,3,2)/1000,dx); b2y,b2x=np.gradient(blur(H,9,2)/1000,dx); fm=fbm(w,h,-1733.,-1467.,dx,38,6,.62,71)*blur(H,5,2); fy_,fx_=np.gradient(fm/1000*.55,dx); gx=gx*.22+b1x*.9+b2x*1.1+fx_; gy=gy*.22+b1y*.9+b2y*1.1+fy_
    ao=np.empty((h,w),np.float32)
    L.aoc(np.ascontiguousarray(H/1000,np.float32),np.ascontiguousarray(sd/dx,np.float32),w,h,dx,ex,reach/dx,14,ao)
    png(name+'_g',enc(gx,1.6)*.5+.5,enc(gy,1.6)*.5+.5,ao); return np.hypot(gx,gy).astype(np.float32),gx,gy,ao
def heights(name,H): np.clip(H*8,0,65535).astype('<u2').tofile(f'{OUT}/{name}_h.bin')
meta=json.load(open(OUT+'/sheets.json')) if os.path.exists(OUT+'/sheets.json') else {}
def reg(name,w,h,x0,y0,dx,hw=None,**k): meta[name]=dict(w=w,h=h,x0=float(x0),z0=float(y0),dx=float(dx),**k); json.dump(meta,open(OUT+'/sheets.json','w'),indent=1)
if which in('W','L1','E'):
    a=np.load(f'{GW}/raw/{which}.npz'); H=a['H']; A=a['A']; sd=a['sd']; x0,y0,dx=a['g']; h,w=H.shape; big=which=='L1'; far=which=='E'
    gy,gx=np.gradient(H/1000,dx) if 'c' in sys.argv[2:] else (0,0)
    if 'c' in sys.argv[2:]: S=np.hypot(gx,gy).astype(np.float32); ao=np.array(Image.open(f'{OUT}/{which}_g.png'))[...,2].astype(np.float32)/255
    else: S,gx,gy,ao=slopes(which,H,sd,dx,10 if far else 2.2,5 if big else 110 if far else 22); print('slopes',round(time.time()-t0),flush=True)
    if 'c' not in sys.argv[2:]: light(which,H,sd,dx,26 if big else 260 if far else 60,.10); print('light',round(time.time()-t0),flush=True)
    f=1 if big else 5
    n1=fbm(w,h,x0,y0,dx,18*f**.6,6,.55,41); n2=fbm(w,h,x0,y0,dx,2.6*f,6,.62,42); n3=fbm(w,h,x0,y0,dx,.55*f,3,.6,43)
    if not big: n2=n2*.5; n3=n3*.6
    wet=np.clip((np.log10(np.maximum(A,1e3))-(5.2 if big else 6.2))/2.6,0,1)
    S2=S*(1 if big else 1.6)
    c=np.empty((h,w,3),np.float32); c[:]=np.array([134,117,88],np.float32)/255                 # dry ground
    c=mix(c,(118,88,66),ss(-.05,.5,n1+n2*.6)*.6)                                             # red-brown earth
    c=mix(c,(90,89,62),ss(-.45,.3,n2+n1*.6-.05+wet*.35)*.85)                                  # olive scrub
    shade_=np.clip((gy)*2.2,-1,1)                                                           # north faces greener
    c=mix(c,(48,54,37),ss(.10,.62,n2*.9+wet*.6-shade_*.45+ss(100,700,H)*.4-ss(1300,1900,H)*.8+n3*.5-.05)*.88)
    rock=ss(.22,.62,S2+n3*.14)*ss(150,700,H)+(ss(2600,4200,H+n2*350) if far else .55*ss(1250,2200,H+n2*350))
    c=mix(c,(112,105,94),np.clip(rock,0,1)*.80); c=mix(c,(168,164,156),(ss(4300,5600,H+n2*300) if far else 0*H)*.75)
    c=mix(c,(176,158,124),ss(.72,1,wet)*ss(.12,.03,S)*.5)                                    # gravel valley floors
    if far: pass
    elif big: c=mix(c,(104,90,72),ss(.25,.02,sd)*ss(.25,.5,S)*.7)
    else:
        X=(x0+np.arange(w)*dx)[None,:]; Y=(y0+np.arange(h)*dx)[:,None]; la=LAT0-Y/KY; lo=LON0+X/KX
        dry=np.clip(ss(36.6,34.5,la-(lo-36)*.12)*ss(33.5,36.5,lo)+ss(33.4,32.6,la),0,1)+0*X; c=mix(c,(152,127,92),(dry*.85).astype(np.float32))
        green=ss(40.4,42.6,la+n1*.8)*ss(24.0,21.0,la*0+22); c=mix(c,(84,88,54),(np.broadcast_to(green,(h,w))*.6).astype(np.float32))
    if far:
        X=(x0+np.arange(w,dtype=np.float32)*dx)[None,:]; Y=(y0+np.arange(h,dtype=np.float32)*dx)[:,None]; la=LAT0-Y/KY+n1*2; lo=LON0+X/KX+n1*2
        bl=lambda L,A,a,b:np.exp(-(((lo-L)/a)**2+((la-A)/b)**2)**1.4).astype(np.float32)
        sand=np.clip(bl(18,24,26,8.5)+bl(47,23,13,9)+bl(56,33,13,5)*.8+bl(63,41,14,5)*.7+bl(70.5,27,4,3)+bl(47,8,5,5)*.7+bl(88,40,12,4),0,1); c=mix(c,(150,124,90),sand*.85)
        gr=np.clip(bl(26,1,15,8.5)+bl(38,9,5,5)*.7+bl(75.3,13,2.2,8)+bl(91,25,5,4)+bl(81,7.5,2,2)+bl(20,46,18,3.4)+bl(82,22,6,4)*.6,0,1); c=mix(c,(58,66,42),gr*.75)
        c=mix(c,(222,220,216),ss(4600,5600,H+n2*400)*.7)
    if not far:   # each island its own colour: greyer limestone, redder schist, greener slopes
        v1=fbm(w,h,x0,y0,dx,70,3,.5,61); v2=fbm(w,h,x0,y0,dx,46,3,.5,62)
        c=mix(c,(126,122,112),ss(.05,.55,v1)*(.55 if big else .16)); c=mix(c,(116,82,62),ss(.10,.6,v2)*.42); c=mix(c,(62,70,46),ss(.0,.55,-v1+n2*.35)*.50*ss(.9,.3,S))
    c*=(1+.20*n3+.10*n2)[...,None]; c*=(.80+.2*ao)[...,None]; print('colour',round(time.time()-t0),flush=True)
    if big: c[sd<-1.2]=np.array([.3,.28,.22])
    Image.fromarray((np.clip(c,0,1)*255).astype(np.uint8)).save(f'{OUT}/{which}_a.jpg',quality=90,subsampling=0)
    'c' in sys.argv[2:] or heights(which,H); reg(which,w,h,x0,y0,dx,sd={'W':60,'E':400}.get(which,8))
    if big and 'c' not in sys.argv[2:]:   # calm and ruffled water: the summer north wind leaves streaks behind islands
        s=8; ww,hh=w//s,h//s; sl=np.ascontiguousarray(rs(sd,ww,hh,Image.BOX)); wp=fbm(ww,hh,x0,y0,dx*s,60,4,.5,77); o=np.empty((hh,ww),np.float32)
        L.shelter(sl,wp,ww,hh,-.18,-.98,170/(dx*s),o); o=blur(o,2,2); png('L1_s',o,o,o)
else:
    a=np.load(GW+'/raw/T.npz'); x0,y0,dx=a['g']; A=a['A']; w=h=a['H1'].shape[0]; n1=fbm(w,h,x0,y0,dx,3,6,.55,51); n2=fbm(w,h,x0,y0,dx,.5,6,.62,52); n3=fbm(w,h,x0,y0,dx,.12,4,.6,53)
    X=(np.arange(w,dtype=np.float32)*dx-w*dx/2)[None,:].repeat(h,0); Y=(h*dx/2-np.arange(h,dtype=np.float32)*dx)[:,None].repeat(w,1)
    for k in (1,2,3):
        H=a[f'H{k}']; sd=a[f's{k}']; nm=f'T{k}'; S,gx,gy,ao=slopes(nm,H,sd,dx,1.5,1.6); light(nm,H,sd,dx,6,.10)
        wet=np.clip((np.log10(np.maximum(A,1e2))-3.6)/2.4,0,1)
        c=np.empty((h,w,3),np.float32); c[:]=np.array([108,99,82],np.float32)/255
        c=mix(c,(88,74,60),ss(-.1,.5,n1+n2*.4)*.6); c=mix(c,(74,76,56),ss(-.2,.5,n2+n1*.5+wet*.4)*.65); c=mix(c,(48,53,40),ss(.1,.7,n2*.8+wet*.5+n3*.3)*.55)
        lime=np.exp(-(((X-5.5)/3.0)**2+((Y+4.0)/2.2)**2)**1.5)*ss(120,330,H+n2*110); c=mix(c,(112,106,94),np.clip(lime,0,1)*.70); c=mix(c,(70,72,54),np.clip(lime,0,1)*ss(-.1,.45,n2+n1*.5)*.5)
        cl=ss(.42,.85,S+n3*.12); hb=H+n1*45+n2*14; q=(hb/46)%1; band=((hb/46).astype(int)*7919)%5
        b=np.empty_like(c); pal=np.array([[62,54,50],[86,64,51],[74,66,60],[118,96,74],[50,46,46]],np.float32)/255; b[:]=pal[band]*(.86+.28*q)[...,None]
        c=c+(b-c)*(cl*(1-np.clip(lime,0,1)*.8))[...,None]*.92
        if k!=2: dm=a['dome'] if k==1 else a['dome3']; e=blur(dm.astype(np.float32),3,2); c=mix(c,(44,41,41),ss(.2,.8,e)*.95)
        c*=(1+.34*n3+.16*n2)[...,None]; c*=(.78+.22*ao)[...,None]
        Image.fromarray((np.clip(c,0,1)*255).astype(np.uint8)).save(f'{OUT}/{nm}_a.jpg',quality=93,subsampling=0)
        
        if k<3: a[f'B{k}'].astype('<f4').tofile(f'{OUT}/{nm}_b.bin')
        heights(nm,H); reg(nm,w,h,x0,y0,dx,sd=8)
    png('T_c',enc(a['col'],8)*.5+.5,enc(a['lag'],8)*.5+.5,a['dome'].astype(np.float32))
print('done',round(time.time()-t0))
