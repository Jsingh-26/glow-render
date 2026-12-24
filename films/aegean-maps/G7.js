import {THREE,opt,scene,cam,U,look,sun,km,lerp,smooth,clamp,drift,ease,setCam,glint,cloudMesh,cloudShade,pathOf,drawLabels,run,ALL,EX_MAP} from './kit/core.js';
import {COMMON} from './kit/glsl.js'; import {world} from './kit/aegean.js'; import {lamp} from './kit/marks.js';
const V=(lo,la,y=0)=>km(lo,la,y), col=(u,a)=>u.value.setRGB(...a), T=V(25.40,36.40);
const v2=(lo,la)=>{const p=V(lo,la);return `vec2(${p.x.toFixed(1)},${p.z.toFixed(1)})`;};
// ash on the ground: main fall east over south-west Turkey, a thinner tongue north-east to the Black Sea, a light dusting on eastern Crete. Nothing over western Crete or Egypt.
const HEAD=`uniform float uP,uRing,uMk; vec2 seg(vec2 p,vec2 a,vec2 b){vec2 d=b-a;float t=clamp(dot(p-a,d)/dot(d,d),0.,1.);return vec2(length(p-a-d*t),t);}
 float ashD(vec2 p){ float n=textureLod(uNoise,p/980.,3.).r-.5,n2=textureLod(uNoise,p/430.+.3,3.).g-.5,n3=textureLod(uNoise,p/310.+.6+uTime*vec2(-.0016,.0004),1.).r-.5; vec2 q=p+vec2(n,n2)*95.; vec2 A=${v2(25.4,36.4)},B=${v2(27.3,36.75)},C=${v2(29.3,37.15)},D=${v2(31.6,37.7)},E=${v2(30.3,39.2)},F=${v2(32.0,41.4)},G=${v2(33.6,43.3)}; float o=0.; vec2 s; float w,k;
  s=seg(q,A,B);w=mix(16.,52.,s.y);k=s.y*.22;o=max(o,exp(-pow(s.x/w,2.))*smoothstep(k,k+.10,uP)); s=seg(q,B,C);w=mix(52.,88.,s.y);k=.22+s.y*.22;o=max(o,exp(-pow(s.x/w,2.))*smoothstep(k,k+.12,uP)*mix(1.,.86,s.y)); s=seg(q,C,D);w=mix(88.,120.,s.y);k=.44+s.y*.24;o=max(o,exp(-pow(s.x/w,2.))*smoothstep(k,k+.14,uP)*mix(.86,.30,s.y));
  s=seg(q,C,E);w=mix(80.,66.,s.y);k=.40+s.y*.2;o=max(o,exp(-pow(s.x/w,2.))*smoothstep(k,k+.14,uP)*mix(.80,.52,s.y)); s=seg(q,E,F);w=66.;k=.58+s.y*.18;o=max(o,exp(-pow(s.x/w,2.))*smoothstep(k,k+.14,uP)*mix(.52,.38,s.y)); s=seg(q,F,G);w=mix(66.,90.,s.y);k=.74+s.y*.14;o=max(o,exp(-pow(s.x/w,2.))*smoothstep(k,k+.14,uP)*mix(.38,.20,s.y));
  float ec=length((p+vec2(n2,n3)*22.-${v2(26.02,35.2)})/vec2(52.,34.)); o=max(o,.46*exp(-ec*ec)*smoothstep(.30,.50,uP)); return sat(o*(1.+n3*.55+n2*.5)); }`.replace(/\n/g,' ');
const LANDX='float as=smoothstep(.0,.90,ashD(vP.xz)); vec3 ac=vec3(.36,.32,.265)*(.80+.40*fn)*(uSunCol*(nl*.62+.10*sh)*.80+amb*.95); c=mix(c,ac,as*.60); c+=mix(alb*3.2,vec3(.5),.35)*vec3(1.,.56,.24)*MK;';
const SEAX=`float as=smoothstep(.0,.90,ashD(vP.xz)); vec3 ac=vec3(.200,.180,.150)*(uSunCol*.42*sh+uSky*.85); c=mix(c,ac,as*.52); c+=vec3(.42,.24,.11)*.45*MK;
 if(uRing>0.){ vec2 Q0=${v2(25.4,36.4)}; vec2 rv=vP.xz-Q0; float r=length(rv); if(r>9.){ float op=1.; float jt=fract(sin(dot(vP.xz,vec2(12.9,78.2)))*437.5)*.5; for(int i=0;i<16;i++){ vec2 p=Q0+rv*((float(i)+.5+jt*.6)/16.); if(length(p-Q0)<12.)continue; vec2 u=(p-r1.xy)/r1.zw; vec2 v_=(p-r0.xy)/r0.zw; float s=(u.x>0.&&u.y>0.&&u.x<1.&&u.y<1.)?dec(textureLod(l1,u,3.).b)*d1:dec(textureLod(l0,v_,2.).b)*d0; op*=1.-.55*smoothstep(-1.5,1.5,s); }
  float an=atan(rv.y,rv.x); float w1_=textureLod(uNoise,vP.xz/900.,5.).r-.5,w2_=textureLod(uNoise,vP.xz/520.+.4,4.5).g-.5; float g=0.; for(int i=0;i<2;i++){ float tt=uTime-.5-float(i)*1.5; if(tt<=0.)continue; float R=9.+tt*56.; float w=1.6+tt*.55; float x=(r+w1_*52.+w2_*16.-R+float(i)*4.*sin(an*3.))/w; float pt=.10+.90*smoothstep(.42,.66,textureLod(uNoise,vP.xz/420.+float(i)*.37+.2,4.).r); g+=(x*exp(-x*x*.8)*1.1+.22*exp(-pow(x+3.6,2.)*.5))*pt*exp(-tt*.30)*(1.-smoothstep(4.6,7.4,tt)); }
  float ga=g*op*uRing*smoothstep(-.5,-4.,sd); c+=(uSunCol*.027+uSky*.032)*max(ga,0.); c*=1.+.34*min(ga,0.); } }`;
const MK=`uMk*(exp(-pow(length((vP.xz-${v2(26.95,38.0)})*vec2(1.25,.8))/40.,2.))+.35*exp(-pow(length(vP.xz-${v2(26.95,38.0)})/80.,2.)))`; const LX=LANDX.replace('MK',MK),SX=SEAX.replace('MK',MK).replace(/\n/g,' ');
const base=()=>{col(U.uSunCol,[3.0,2.55,2.0]);col(U.uSky,[.29,.36,.46]);col(U.uHor,[.55,.50,.44]);col(U.uZen,[.10,.18,.30]);col(U.uSea,[.018,.038,.056]);sun(-55,23);glint(-46,40);U.uGlitW.value=.016;U.uGlit.value=.42;U.uSide.value=0;U.uCloud.value=0;U.uShallow.value=.9;U.uFoam.value=0;};
const uP={value:0},uRing={value:0},uMk={value:0};
const ST={
 a:{T:9,keys:[[0,V(25.55,36.35),300,50,-4],[3.4,V(25.95,36.15),480,51,-1],[9,V(26.15,36.02),590,52,3]],
  init(w){base();U.uHaze.value=.00055;Object.assign(look,{dof:.9,band:.16,exp:1.05});uRing.value=1;const a=V(25.62,35.32);a.y=w.h(a.x,a.z)*EX_MAP+.6;this.m=[lamp(a,{size:85,gain:1.25,color:[1,.66,.34]})];scene.add(...this.m);},
  draw(t){this.m[0].u.uA.value=smooth(3.0,4.0,t)*(.9+.1*Math.sin(t*2.6));uMk.value=smooth(4.1,5.4,t)*(.9+.1*Math.sin(t*2.2+1));},
  labels:[{text:'Crete',at:V(24.55,35.78),t0:1.9,t1:8.9,size:80},{text:'Turkey',at:V(27.75,37.35),t0:3.9,t1:8.9,size:80}]},
 b:{T:8,keys:[[0,V(27.2,36.75),620,51,-2],[4,V(28.6,37.6),930,52,1],[8,V(29.7,38.45),1330,54,4]],
  init(){base();U.uHaze.value=.00030;Object.assign(look,{dof:.9,band:.16,exp:1.05});},
  draw(t){uP.value=lerp(.10,1.06,Math.pow(clamp(t/7.4),.95));U.uEx.value=lerp(2.4,3.4,t/8);},
  labels:[{text:'Turkey',at:V(31.6,38.7),t0:2.6,t1:7.9,size:84},{text:'Black Sea',at:V(31.2,42.3),t0:5.4,t1:7.9,size:76}]},
};
const s=ST[opt.state];window.T=s.T;
run(async()=>{s.W=await world(pathOf(s.keys,s.T),{px:5.5,edge:90,fineW:opt.state==='b'?.007:.02,thera:'T2',uniforms:{uP,uRing,uMk},landDef:{EXTRA_HEAD:HEAD,EXTRA_MAIN:LX},seaDef:{EXTRA_HEAD:HEAD,EXTRA_MAIN:SX}});s.init(s.W);},t=>{setCam(s.keys,t);s.draw?.(t);drawLabels(s.labels.map(l=>typeof l.at==='function'?{...l,at:l.at(t)}:l),t);});
