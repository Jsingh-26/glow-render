// G10: four long map flights. State time t = seconds since f0; every cue below is written in seconds of the whole piece (F) and shifted by f0.
import {THREE,opt,scene,cam,U,look,sun,km,lerp,smooth,clamp,ease,setCam,glint,pathOf,drawLabels,run,EX_MAP} from './kit/core.js';
import {world} from './kit/aegean.js'; import {thread,lamp,curve} from './kit/marks.js'; import {rnd} from './kit/smoke.js';
const V=(lo,la,y=0)=>km(lo,la,y), col=(u,a)=>u.value.setRGB(...a), mix3=(u,a,b,k)=>u.value.setRGB(lerp(a[0],b[0],k),lerp(a[1],b[1],k),lerp(a[2],b[2],k));
const SITE=V(25.4035,36.3513);
const SEA=[.020,.040,.058],TEAL=[.018,.092,.118];
const noon=()=>{U.uCloud.value=0;col(U.uSunCol,[3.3,2.85,2.25]);col(U.uSky,[.30,.37,.47]);col(U.uHor,[.62,.55,.46]);col(U.uZen,[.10,.18,.31]);col(U.uSea,SEA);U.uGlitW.value=.017;U.uGlit.value=.55;U.uSide.value=0;sun(-55,24);glint(-46,38);};
// near the water the sea takes the blue-green of the shots before and after; k 0 far, 1 at the water
const wet=k=>{mix3(U.uSea,SEA,TEAL,k);U.uGlit.value=lerp(.55,.12,k);U.uWaveK.value=lerp(1,1.5,k);U.uFoam.value=lerp(.25,.05,k);look.vig=lerp(.75,.35,k);};
// pale wash over the land west of the town
const HW=`uniform float uWash; uniform vec4 uWc;`, MW=`{ vec2 q=(vP.xz-uWc.xy)/uWc.zw; float n=texture(uNoise,vP.xz*.09).r*.6+texture(uNoise,vP.xz*.31).g*.4; float m=smoothstep(1.15,.45,length(q)+(n-.5)*.55)*uWash; float l=dot(c,vec3(.3,.6,.1)); c=mix(c,vec3(.86,.80,.70)*(.30+l*1.05),m*.72); }`;
const uWash={value:0},uWc={value:new THREE.Vector4(0,0,1,1)};
const N=34,uPu={value:[...Array(N)].map(()=>new THREE.Vector4(1e6,1e6,0,0))},uMg={value:0},uMc={value:new THREE.Vector2()};
const HA=`uniform vec4 uPu[${N}]; uniform float uMg; uniform vec2 uMc;`;
const SA=`{ vec2 w=(vec2(texture(uWave,vP.xz*.11+uTime*vec2(.010,.008)).r,texture(uWave,vP.zx*.11-uTime*vec2(.009,.011)).g)-.5)*1.5; vec2 p=vP.xz+w; vec2 ax=normalize(vec2(.72,-.69)); vec2 d=p-uMc; float al=dot(d,ax),ac=dot(d,vec2(-ax.y,ax.x)); float n=texture(uNoise,p*.021+uTime*.004).r*.6+texture(uNoise,p*.055-uTime*.006).g*.4; float m=exp(-pow(al/13.,2.)-pow(ac/4.6,2.))*(.35+1.1*n); float mh=exp(-pow(al/7.5,2.)-pow(ac/2.2,2.))*smoothstep(.35,.75,n); vec3 gl=vec3(.50,.105,.022)*m*.40+vec3(.85,.27,.06)*mh*.15; c+=gl*uMg;
 for(int i=0;i<${N};i++){ float a=uPu[i].z; if(a<=0.||a>=1.)continue; vec2 q=p-uPu[i].xy; float r=length(q); float R=.4+a*4.2; float g=exp(-pow(r/(.75+a*1.5),2.))*pow(1.-a,2.2)*.80+exp(-pow((r-R)/(.22+a*.5),2.))*.22*pow(1.-a,1.5); c+=vec3(.90,.62,.36)*g*uPu[i].w*.38; } }`.replace(/\n/g,' ');
const ST={
 // 27.9 to 57.0: both islands, down to Thera, half round it, down to the water off the town
 a:{f0:27.9,f1:57.0,keys:[[27.9,V(25.02,35.86),330,49,3],[37.4,V(25.10,35.92),284,48,1],[41.0,V(25.30,36.22),122,46,-4],[44.8,V(25.395,36.388,.3),39,42,-12],[50.2,V(25.40,36.38,.3),30,40,14],[53.4,V(25.403,36.345,.2),20,46,12],[55.6,V(25.404,36.325),6.5,68,5],[57.0,V(25.404,36.318),2.6,84,0]],
  init(){noon();U.uHaze.value=.0009;Object.assign(look,{dof:.9,band:.12,exp:1.05});this.lp=lamp(SITE.clone().setY(.5),{size:46,gain:.9});scene.add(this.lp);},
  draw(F){wet(smooth(52.8,56.4,F));U.uHaze.value=lerp(.0009,.0022,smooth(38,45,F));look.dof=lerp(.9,.35,smooth(52,55,F));this.lp.u.uA.value=smooth(45.8,46.6,F)*(1-smooth(48.6,49.4,F))+smooth(29.7,30.4,F)*(1-smooth(33,33.8,F))*.7;},
  labels:[{text:'Akrotiri',at:V(25.86,36.18),dot:SITE.clone().setY(.4),t0:29.7,t1:32.7,size:62},{text:'Thera (Santorini)',at:V(25.72,36.42),dot:V(25.46,36.39,.6),t0:32.4,t1:40.2,size:64},{text:'Crete',at:V(24.62,35.60),dot:V(24.77,35.23,5.9),t0:34.7,t1:38.6,size:78},
   {text:'Thera (Santorini)',px:[.07,.845],t0:50.6,t1:53.6,size:66}]},
 // 131.2 to 144.3: low over the water, south to Crete, rest above its north coast
 c:{f0:131.0,f1:144.5,keys:[[131.0,V(25.35,35.99),34,9,186],[134.6,V(25.30,35.86),50,15,188],[138.4,V(25.18,35.46),76,24,190],[141.6,V(25.08,35.27,1),92,30,188],[144.5,V(25.03,35.23,1),96,31.5,185]],
  init(w){noon();col(U.uSunCol,[3.2,2.55,1.85]);col(U.uSky,[.28,.34,.43]);col(U.uHor,[.66,.56,.45]);sun(118,21);glint(190,17);U.uGlitW.value=.03;U.uGlit.value=.9;U.uSide.value=1;U.uHaze.value=.0030;Object.assign(look,{dof:.6,band:.3,exp:1.06});
   const L=n=>[...Array(n)].map((_,i)=>{const t=i/(n-1);return V(lerp(25.405,25.29,t),lerp(36.335,35.345,t),.06);});this.ln=thread(L(500),{width:30,gain:.62,color:[1,.84,.60],near:52,soft:1});this.rf=thread(L(200),{width:150,gain:.10,color:[.95,.88,.74],near:52,soft:1});scene.add(this.ln,this.rf);
   this.lm=[[25.163,35.298],[25.49,35.293],[24.81,35.055],[26.255,35.10]].map(([lo,la],i)=>{const p=V(lo,la);p.y=w.h(p.x,p.z)*EX_MAP+.3;const l=lamp(p,{size:120,gain:2.3});scene.add(l);return l;});},
  draw(F){this.rf.u.p1.value=this.ln.u.p1.value=ease((F-131.6)/6.4);this.ln.u.uHead.value=1-smooth(137.4,138.2,F);const o=1-smooth(139.6,141.2,F)*.75;this.ln.u.uA.value=o;this.rf.u.uA.value=o;this.lm.forEach((l,i)=>l.u.uA.value=smooth(138.2+i*.28,138.9+i*.28,F)*(.92+.08*Math.sin(F*2.2+i*2)));},
  labels:[{text:'Crete',px:[.5,.80],align:'center',t0:134.0,t1:143.6,size:80},{text:'110 km from Thera',px:[.07,.80],t0:134.2,t1:138.2,size:58}]},
 // 282.7 to 296.1: up from the water, the whole island, a slow drift west, down again
 v:{f0:282.6,f1:296.2,keys:[[282.6,V(25.404,36.318),2.6,84,0],[284.2,V(25.404,36.330),8,64,-3],[286.6,V(25.395,36.372,.3),36,45,-10],[290.4,V(25.375,36.372,.3),33,43,4],[293.0,V(25.378,36.365,.3),30,45,10],[295.0,V(25.402,36.328),7.5,66,4],[296.2,V(25.404,36.318),2.6,84,0]],
  def:{landDef:{EXTRA_HEAD:HW,EXTRA_MAIN:MW},uniforms:{uWash,uWc}},
  init(){noon();U.uHaze.value=.0022;Object.assign(look,{dof:.6,band:.16,exp:1.05});const c=V(25.355,36.368);uWc.value.set(c.x,c.z,4.4,3.0);},
  draw(F){wet(1-smooth(283.2,286.4,F)+smooth(293.4,295.8,F));look.dof=.35;uWash.value=smooth(289.2,292.2,F)*(1-smooth(293.6,295,F));},
  labels:[{text:'Thera (Santorini)',px:[.07,.845],t0:285.2,t1:289.6,size:66},{text:'not yet dug',at:V(25.27,36.318),dot:V(25.345,36.36,.7),t0:291.2,t1:294.0,size:62}]},
 // 466.3 to 482.9: today's island at night, the sea beside it wakes
 q:{f0:466.3,f1:483.0,thera:'T3',keys:[[466.3,V(25.41,36.385),46,50,2],[471.5,V(25.50,36.40),74,47,6],[476.5,V(25.60,36.42),92,43,11],[483.0,V(25.66,36.43),84,39,17]],
  def:{seaDef:{EXTRA_HEAD:HA,EXTRA_MAIN:SA},uniforms:{uPu,uMg,uMc}},
  init(w){col(U.uSunCol,[.62,.74,.96]);col(U.uSky,[.075,.105,.160]);col(U.uHor,[.09,.11,.15]);col(U.uZen,[.022,.036,.062]);col(U.uSea,[.013,.034,.058]);sun(-48,24);glint(8,30);U.uGlitW.value=.018;U.uGlit.value=.55;U.uSide.value=0;U.uCloud.value=0;U.uHaze.value=.0030;U.uFoam.value=.1;Object.assign(look,{dof:.6,band:.25,exp:1.95,con:.22,bloom:.14});
   const r=rnd(23),c=V(25.72,36.60);uMc.value.set(c.x,c.z);
   this.ev=[...Array(170)].map((_,i)=>{const a=(r()+r()+r()-1.5)*21,b=(r()+r()+r()-1.5)*8.5,u=i/170;return {x:c.x+.72*a+.69*b,z:c.z-.69*a+.72*b,t:473.6+9.2*Math.pow(u,.66)+r()*.25,l:1.0+.9*r(),w:.35+1.0*Math.pow(r(),2.2)};});
   this.lm=[[25.431,36.417,1],[25.375,36.462,.8],[25.455,36.375,.5],[25.424,36.435,.6],[25.484,36.36,.45],[25.478,36.395,.4],[25.28,36.725,.5],[25.77,36.35,.35],[25.90,36.83,.4],[25.376,37.10,.7],[25.15,37.08,.5]].map(([lo,la,g])=>{const p=V(lo,la);p.y=w.h(p.x,p.z)*EX_MAP+.12;const l=lamp(p,{size:34*Math.sqrt(g)+8,gain:.95*g,color:[1,.72,.42]});scene.add(l);return l;});},
  draw(F){let k=0;for(const e of this.ev){const a=(F-e.t)/e.l;if(a>0&&a<1&&k<N)uPu.value[k++].set(e.x,e.z,a,e.w);}for(;k<N;k++)uPu.value[k].set(1e6,1e6,0,0);uMg.value=smooth(473.4,477,F)*(.94+.06*Math.sin(F*1.7));const u=smooth(473.5,482,F),c=V(lerp(25.63,25.76,u),lerp(36.53,36.63,u));uMc.value.set(c.x,c.z);},
  labels:[{text:'Santorini, 2025',px:[.07,.845],t0:469.4,t1:475.4,size:66},{text:'more than 28,000 earthquakes',px:[.07,.845],t0:476.2,t1:482.0,size:66}]},
};
const s=ST[opt.state],F0=s.f0;window.T=s.f1-s.f0;const K=s.keys.map(k=>[k[0]-F0,...k.slice(1)]);
run(async()=>{s.w=await world(pathOf(K,window.T,48),{px:5.5,fineW:.05,thera:s.thera||'T1',...(s.def||{})});s.init(s.w);},t=>{const F=t+F0;setCam(K,t);s.draw(F);drawLabels(s.labels,F);});
