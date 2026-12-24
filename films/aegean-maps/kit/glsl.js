// Shared shader code: sky and haze, sea surface, terrain light, cloud shadow.
export const COMMON=/* glsl */`
precision highp float; precision highp sampler2D;
uniform float uTime,uEx,uSide,uHaze,uNight,uCloud,uGlit,uGlitW,uShade; uniform vec3 uSun,uSunCol,uSky,uHor,uZen,uSea; uniform sampler2D uNoise,uWave,uCl; uniform vec3 uSpec,uCo; uniform vec4 uClo;
float sat(float x){return clamp(x,0.,1.);}
vec3 skyCol(vec3 d){ float h=max(d.y,0.); float s=max(dot(normalize(vec3(d.x,0.,d.z)),normalize(vec3(uSun.x,0.,uSun.z))),0.);
  vec3 c=mix(uHor,uZen,1.-exp(-h*6.5)); c+=uSunCol*.10*pow(s,5.)*exp(-h*5.); c+=uSunCol*.12*pow(max(dot(d,uSun),0.),60.); return c;}
vec3 haze(vec3 c,vec3 p,vec3 cam){ vec3 v=p-cam; float L=length(v); vec3 d=v/L; float hf=(1.-exp(-max(cam.y,.01)/26.))/(max(cam.y,.01)/26.); hf=mix(hf,1.,.15);
  float f=1.-exp(-pow(L*uHaze*hf,1.35)); return mix(c,skyCol(normalize(vec3(d.x,max(d.y,0.),d.z))),f);}
vec4 nz(vec2 u){ float k=textureLod(uNoise,u*.0713+.17,0.).r*9.; float i=floor(k),f=k-i; vec2 a=sin(vec2(3.,7.)*i),b=sin(vec2(3.,7.)*(i+1.)); vec2 dx=dFdx(u),dy=dFdy(u); vec4 A=textureGrad(uNoise,u+a*.37,dx,dy),B=textureGrad(uNoise,u+b*.37,dx,dy); return mix(A,B,smoothstep(.25,.75,f)); }
vec2 clUv(vec2 p){return (p+uTime*uClo.yz)/uClo.x+uCo.xy;}
float cloudSh(vec2 p){ vec2 q=clUv(p+uSun.xz/max(uSun.y,.12)*uClo.w*.6); float n=textureLod(uCl,q,1.5).r*.6+textureLod(uCl,q,3.5).r*.4; return 1.-uCloud*smoothstep(uCo.z*.6,uCo.z*.6+.26,n);}
float dec(float v){v=v*2.-1.;return sign(v)*v*v;}
`;
export const LAND_V=/* glsl */`
uniform float uEx; out vec3 vP; void main(){ vec3 p=position; p.y*=uEx; vP=p; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`;
export const LAND_F=COMMON+/* glsl */`
uniform sampler2D tG,tL,tA; uniform vec4 uRect,uHole; uniform float uSd,uFine; in vec3 vP; out vec4 o; uniform float uAsh,uEdge;
#ifdef EXTRA_HEAD
EXTRA_HEAD
#endif
void main(){ vec2 uv=(vP.xz-uRect.xy)/uRect.zw; if(uv.x<0.||uv.y<0.||uv.x>1.||uv.y>1.)discard;
 vec2 hq=(vP.xz-uHole.xy)/uHole.zw; if(hq.x>0.&&hq.y>0.&&hq.x<1.&&hq.y<1.)discard;
 vec3 L=texture(tL,uv).rgb; float sd=dec(L.b)*uSd; float px=fwidth(sd)+1e-5; float a=smoothstep(-.6*px,.6*px,sd); if(uEdge>0.){vec2 e=min(uv,1.-uv)*uRect.zw; a*=smoothstep(0.,uEdge,min(e.x,e.y)-uEdge*.1);} if(a<.01)discard;
 vec3 G=texture(tG,uv).rgb; vec2 g=vec2(dec(G.r),dec(G.g))*1.6;
 vec2 dn=(nz(vP.xz*uFine).ba-.5)+(nz(mat2(.8,.6,-.6,.8)*vP.xz*uFine*1.7+.3).ba-.5)*.6; float dst=length(cameraPosition-vP);
 vec4 d2=nz(mat2(.28,.96,-.96,.28)*vP.xz*uFine*2.9+.11); dn+=(d2.ba-.5)*1.3; g+=dn*.24*(.30+min(length(g),1.));
 vec3 n=normalize(vec3(-g.x*uEx,1.,-g.y*uEx));
 vec3 alb=texture(tA,uv).rgb; float fn=nz(mat2(.6,-.8,.8,.6)*vP.xz*uFine*.73).r; alb*=(.74+.52*fn)*(.80+.40*d2.r); alb=pow(alb,vec3(1.12))*1.08; alb=mix(vec3(dot(alb,vec3(.3,.55,.15))),alb,.80)*vec3(1.05,.98,.97);
 #ifdef EXTRA_ALB
 EXTRA_ALB
 #endif
 if(uAsh>0.){ float flat_=1.-smoothstep(.45,1.3,length(g)); alb=mix(alb,vec3(.40,.375,.33)*(.74+.5*fn),uAsh*(.35+.65*flat_)*smoothstep(.15,.55,fn*.6+d2.r*.4+.12)); }
 float ht=mix(L.r*L.r,L.g*L.g,uSide)*.8*uEx; float st=uSun.y/length(uSun.xz); float sh=smoothstep(ht-.10,ht+.05,st);
 float cs=cloudSh(vP.xz); float nl=max(dot(n,uSun),0.)*sh*cs; float ao=G.b*G.b; ao=mix(1.,ao,uShade);
 vec3 amb=uSky*(.55+.45*n.y)*ao*mix(.75,1.,cs)+uSunCol*.045*ao*max(dot(n,normalize(vec3(-uSun.x,.5,-uSun.z))),0.);
 vec3 c=alb*(uSunCol*nl+amb);
 #ifdef EXTRA_MAIN
 EXTRA_MAIN
 #endif
 c=haze(c,vP,cameraPosition); o=vec4(c,a);
}`;
export const SEA_V=/* glsl */`out vec3 vP; uniform float uLevel; void main(){ vP=vec3(position.x,uLevel,position.z); gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); gl_Position.z+=4e-5*gl_Position.w;}`;
export const SEA_LIB=/* glsl */`
uniform float uWaveK,uCoast,uFoam;
// sea colour at p; sd: signed coast distance in km (negative = water), shel: 0..1 lee of an island, sh: sunlight 0..1
vec3 sea(vec3 p,vec3 cam,float sd,float shel,float sh,float shallow){
 vec3 V=normalize(cam-p); float dist=length(cam-p); float k=uWaveK;
 float wl=nz(p.xz*k*.011+uTime*.0011).r, wl2=nz(p.xz*k*.047-uTime*.002).g;       // gusts
 float wind=mix(1.,.34,shel)*mix(.55,1.35,smoothstep(.3,.7,wl*.65+wl2*.35));
 vec2 s=vec2(0.); float T=uTime;
 s+=(texture(uWave,p.xz*k*.070+vec2(T*.0040,T*.0062)).rg-.5)*.70;
 s+=(texture(uWave,p.zx*k*.190+vec2(-T*.0090,T*.0075)).gr-.5)*.62;
 s+=(texture(uWave,p.xz*k*.530+vec2(T*.0200,-T*.0150)).rg-.5)*.55;
 s*=wind*.30; vec3 n=normalize(vec3(-s.x,1.,-s.y));
 float nv=max(dot(n,V),.02); float F=.02+.98*pow(1.-nv,5.); vec3 R=reflect(-V,n); R.y=abs(R.y);
 vec3 H=normalize(V+uSpec); vec2 hs=H.xz/H.y+s*1.0; float sg=uGlitW*mix(.45,1.15,sat(wind)); float g=exp(-dot(hs,hs)/(2.*sg))/(sg*6.283)*.045;
 float sp=texture(uWave,p.xz*k*1.9+vec2(T*.031,T*.022)).b*texture(uWave,p.zx*k*1.37-vec2(T*.027,-T*.024)).b; sp=smoothstep(.20,.62,sp);
 float glit=min(g,3.2)*(.22+2.4*sp);
 vec3 deep=uSea*(.86+.28*wl); vec3 c=deep*(.45+.55*sh)*(uSky*.9+uSunCol*.24*(uSun.y+.2));
 float t=exp(sd*shallow); c+=vec3(.005,.017,.018)*t*uCoast*(uSky*.8+uSunCol*.30*sh);
 c+=skyCol(R)*F*(.75+.25*sh)*.85; c+=uSunCol*glit*uGlit*sh;
 float foam=smoothstep(-.10/k,0.,sd)*texture(uNoise,p.xz*k*.9+uTime*.004).r; c+=foam*foam*.22*uFoam*(uSky+uSunCol*sh*.6);
 return c;}`;
export const SEA_F=COMMON+SEA_LIB+/* glsl */`
in vec3 vP; out vec4 o; uniform sampler2D l0,l1,l2,sh1; uniform vec4 r0,r1,r2; uniform float d0,d1,d2,uShallow;
#ifdef EXTRA_HEAD
EXTRA_HEAD
#endif
void main(){ vec3 L=vec3(0.); float sd=-60.,shel=0.; vec2 a=(vP.xz-r0.xy)/r0.zw,b=(vP.xz-r1.xy)/r1.zw,c2=(vP.xz-r2.xy)/r2.zw;
 vec4 q0=vec4(textureGrad(l0,clamp(a,0.,1.),dFdx(a),dFdy(a)).rgb,1.); vec3 q1=textureGrad(l1,clamp(b,0.,1.),dFdx(b),dFdy(b)).rgb; vec3 q2=textureGrad(l2,clamp(c2,0.,1.),dFdx(c2),dFdy(c2)).rgb;
 #define IN(u) (u.x>0.&&u.y>0.&&u.x<1.&&u.y<1.)
 float e1=smoothstep(0.,.03,min(min(b.x,b.y),min(1.-b.x,1.-b.y))); float s0=IN(a)?dec(q0.b)*d0:-60.; L=IN(a)?q0.rgb:vec3(0.); sd=s0;
 if(IN(b)){ float s1=dec(q1.b)*d1; if(s1<-7.8)s1=min(s0,s1); sd=mix(s0,s1,e1); L.rg=mix(L.rg,q1.rg,e1); shel=textureLod(sh1,b,0.).r*smoothstep(0.,.22,min(min(b.x,b.y),min(1.-b.x,1.-b.y))); }
 if(IN(c2)){ float s2=dec(q2.b)*d2; float e2=smoothstep(0.,.1,min(min(c2.x,c2.y),min(1.-c2.x,1.-c2.y))); sd=mix(sd,max(s2,sd),e2); L.rg=max(L.rg,q2.rg*e2);}
 float ht=mix(L.r*L.r,L.g*L.g,uSide)*.8*uEx; float st=uSun.y/length(uSun.xz); float sh=smoothstep(ht-.10,ht+.05,st)*cloudSh(vP.xz);
 vec3 c=sea(vP,cameraPosition,min(sd,0.),shel,sh,uShallow);
 #ifdef EXTRA_MAIN
 EXTRA_MAIN
 #endif
 c=haze(c,vP,cameraPosition); o=vec4(c,1.);}`;
export const SKY_V=/* glsl */`out vec3 vD; void main(){ vD=position; vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.); gl_Position=p.xyww;}`;
export const SKY_F=COMMON+/* glsl */`in vec3 vD; out vec4 o; void main(){ vec3 d=normalize(vD); vec3 c=skyCol(normalize(vec3(d.x,max(d.y,0.),d.z)));
 if(d.y>.0){ vec2 q=d.xz/(d.y+.12); float n=texture(uNoise,q*.11*vec2(1.,2.2)+uTime*.0004).r*.6+texture(uNoise,q*.31+uTime*.0006).g*.4; float a=smoothstep(.50,.78,n)*smoothstep(.0,.16,d.y)*.5; c=mix(c,uSunCol*.20+uSky*.75,a);} o=vec4(c,1.);}`;
export const CLOUD_V=`out vec3 vP; void main(){ vP=position; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`;
export const CLOUD_F=COMMON+`in vec3 vP; out vec4 o; uniform float uCa; uniform vec4 uKeep[2]; void main(){ vec3 t=texture(uCl,clUv(vP.xz)).rgb; float th=max(t.r-uCo.z,0.); float a=1.-exp(-th*6.5); a*=smoothstep(.0,.07,th)*uCa; float l=mix(t.g,t.b,uSide)*1.25; float D=length(cameraPosition-vP); a*=smoothstep(uClo.w*1.2,uClo.w*5.,D); for(int i=0;i<2;i++){vec2 k=(vP.xz-uKeep[i].xy)/uKeep[i].zw; a*=smoothstep(.75,1.25,length(k));} if(a<.004)discard;
 vec3 c=uSunCol*(.04+.21*l*l)+uSky*.52; c=haze(c,vP,cameraPosition); o=vec4(c,a);}`;
export const FS_V=/* glsl */`out vec2 uv0; void main(){ uv0=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.);}`;
export const DOF_F=/* glsl */`precision highp float; in vec2 uv0; out vec4 o; uniform sampler2D tC,tD; uniform float uN,uFar,uFocus,uDof,uAsp,uBand;
float dl(vec2 u){float d=texture(tD,u).r*2.-1.; return 2.*uN*uFar/(uFar+uN-d*(uFar-uN));}
float coc(float z){ float c=abs(uFocus/z-1.); return clamp(max(c-uBand,0.)*uDof,0.,1.);}
void main(){ float c=coc(dl(uv0)); vec3 s=min(texture(tC,uv0).rgb,vec3(6.)); float w=1.; float R=.020*max(c,.12); float ig=6.2832*fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
 for(int i=1;i<22;i++){ float r=sqrt(float(i)/22.)*R,a=float(i)*2.39996+ig; vec2 u=uv0+vec2(cos(a),sin(a)*uAsp)*r; float cc=coc(dl(u)); float k=mix(.15,1.,smoothstep(r-.002,r+.002,cc*.020+.0015)); s+=min(texture(tC,u).rgb,vec3(6.))*k; w+=k;}
 o=vec4(s/w,c);}`;
export const GRADE_F=/* glsl */`precision highp float; in vec2 uv0; out vec4 o; uniform sampler2D tC,tB,tL,tM; uniform vec2 uRes; uniform float uSeed,uExp,uGrain,uVig,uFade,uBloom,uCon; uniform vec3 uTint;
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float gr(vec2 p){return h(p+uSeed*17.3)+h(p*1.0+uSeed*31.7+91.)-1.;}
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
vec3 T(vec2 u){return min(textureLod(tC,u,0.).rgb,vec3(8.));} float lm(vec3 c){c=c/(1.+c);return dot(c,vec3(.3,.59,.11));}
vec3 fx(vec2 u){ vec2 r=1./uRes; vec3 m=T(u); float M=lm(m),a=lm(T(u+r*vec2(-.5,-.5)*1.4)),b=lm(T(u+r*vec2(.5,-.5)*1.4)),c=lm(T(u+r*vec2(-.5,.5)*1.4)),d=lm(T(u+r*vec2(.5,.5)*1.4)); float lo=min(M,min(min(a,b),min(c,d))),hi=max(M,max(max(a,b),max(c,d))); if(hi-lo<max(.02,hi*.10))return m;
 vec2 g=vec2(-((a+b)-(c+d)),(a+c)-(b+d)); g*=1./(min(abs(g.x),abs(g.y))+max((a+b+c+d)*.03,.004)); g=clamp(g,-6.,6.)*r; vec3 A=.5*(T(u+g*(-1./6.))+T(u+g*(1./6.))); vec3 B=A*.5+.25*(T(u-g*.5)+T(u+g*.5)); float lb=lm(B); return (lb<lo||lb>hi)?A:B;}
void main(){ vec4 b=texture(tB,uv0); vec3 c=mix(fx(uv0),b.rgb,smoothstep(.04,.35,b.a));
 vec3 bl=(textureLod(tB,uv0,3.).rgb+textureLod(tB,uv0,4.5).rgb+textureLod(tB,uv0,6.).rgb)/3.; c=mix(c,bl,uBloom); c+=texture(tM,uv0).rgb;
 c*=uExp*uTint; vec2 q=(uv0-.5)*vec2(1.,.86); c*=mix(1.,smoothstep(.86,.18,length(q)),uVig); c=aces(c); c=pow(c,vec3(1./2.2));
 c=mix(c,c*c*(3.-2.*c),uCon); float l=dot(c,vec3(.3,.59,.11)); c=mix(c,mix(vec3(.10,.13,.17),vec3(1.0,.95,.86),l),.10);
 vec4 t=texture(tL,vec2(uv0.x,1.-uv0.y)); c=c*(1.-t.a)+t.rgb;
 float g=(gr(gl_FragCoord.xy*1080./uRes.y)*.65+gr(floor(gl_FragCoord.xy*1080./uRes.y*.5))*.35); c+=g*uGrain*(1.-.55*l); o=vec4(c*uFade,1.);}`;
