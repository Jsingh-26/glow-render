import {THREE,opt,scene,cam,U,look,sun,km,lerp,smooth,clamp,drift,ease,setCam,glint,cloudMesh,cloudShade,pathOf,drawLabels,run,EX_MAP} from './kit/core.js';
import {world} from './kit/aegean.js'; import {thread,lamp,curve} from './kit/marks.js'; import {boat} from './kit/props.js';
const V=(lo,la,y=0)=>km(lo,la,y), col=(u,a)=>u.value.setRGB(...a);
export const THERA=V(25.40,36.40), KNO=V(25.163,35.298);
const noon=()=>{U.uCloud.value=0;col(U.uSunCol,[3.3,2.85,2.25]);col(U.uSky,[.30,.37,.47]);col(U.uHor,[.62,.55,.46]);col(U.uZen,[.10,.18,.31]);col(U.uSea,[.020,.040,.058]);};
const ST={
 a:{T:9,keys:[[0,V(25.42,36.36),112,46,-4],[3,V(25.40,36.22),150,46,-3],[7,V(25.05,35.86),318,49,2],[9,V(25.00,35.82),334,50,4]],
  init(){noon();sun(-55,24);glint(-46,38);U.uGlitW.value=.017;U.uGlit.value=.55;U.uSide.value=0;U.uHaze.value=.0009;Object.assign(look,{dof:1.0,band:.10,exp:1.05});},
  labels:[{text:'Thera (Santorini)',at:V(25.52,36.17),dot:V(25.42,36.345,.4),t0:.6,t1:8.8},{text:'Crete',at:V(24.62,35.60),dot:V(24.77,35.23,5.9),t0:6.3,t1:8.9,size:84}]},
 b:{T:13,keys:[[0,V(25.44,36.40),58,20,178],[4,V(25.33,36.00),70,16,180],[8.5,V(25.16,35.50),74,14.5,183],[13,V(24.82,35.22,2),52,25,190]],
  init(w){noon();sun(118,21);glint(142,24);U.uGlitW.value=.02;U.uGlit.value=.8;U.uSide.value=1;U.uHaze.value=.0024;Object.assign(look,{dof:.8,band:.25,exp:1.05});
   this.ln=thread([...Array(500)].map((_,i)=>{const t=i/499;return V(lerp(25.405,25.30,t),lerp(36.335,35.338,t),.06);}),{width:30,gain:.62,color:[1,.84,.60],near:52,soft:1});this.rf=thread([...Array(200)].map((_,i)=>{const t=i/199;return V(lerp(25.405,25.30,t),lerp(36.335,35.338,t),.05);}),{width:150,gain:.10,color:[.95,.88,.74],near:52,soft:1});scene.add(this.ln,this.rf);},
  draw(t){this.rf.u.p1.value=this.ln.u.p1.value=ease((t-1)/6.2);this.ln.u.uHead.value=1-smooth(6.6,7.6,t);this.ln.u.uA.value=1-smooth(11,12.6,t)*.7;},
  labels:[{text:'Crete',px:[.46,.90],align:'center',t0:8.8,t1:12.8,size:84}]},
 f:{T:7,keys:[[0,V(25.385,36.22),40,22,205],[2.4,V(25.30,35.88),47,17,212],[4.8,V(25.19,35.44),37,19,216],[7,V(25.158,35.33,.6),29,24,222]],
  init(w){noon();col(U.uSunCol,[3.1,2.25,1.45]);col(U.uSky,[.27,.31,.40]);col(U.uHor,[.60,.46,.34]);col(U.uZen,[.10,.16,.28]);sun(262,15);glint(232,19);U.uGlitW.value=.03;U.uGlit.value=.9;U.uSide.value=0;U.uHaze.value=.0034;Object.assign(look,{dof:.7,band:.35,exp:1.06});
   const p=curve([V(25.402,36.342),V(25.41,36.25),V(25.33,35.95),V(25.23,35.62),V(25.172,35.42),V(25.158,35.345),V(25.166,35.318),V(25.163,35.298)],460);p.forEach((q,i)=>q.y=w.h(q.x,q.z)*EX_MAP+.05);for(let k=0;k<3;k++)for(let i=1;i<p.length-1;i++)p[i].y=Math.max(p[i].y,(p[i-1].y+p[i+1].y)/2);
   this.ln=thread(p,{width:32,gain:.62,color:[1,.80,.52],near:36,soft:1});this.rf=thread(p,{width:170,gain:.11,near:36,soft:1,color:[1,.82,.6]});const k=KNO.clone();k.y=w.h(k.x,k.z)*EX_MAP+.15;this.k=k;this.lp=lamp(k,{size:95,gain:1.1});scene.add(this.ln,this.rf,this.lp);this.labels[0].dot=k;},
  draw(t){this.rf.u.p1.value=this.ln.u.p1.value=.02+.98*(1-Math.pow(1-clamp(t/5.2),2.1));this.ln.u.uHead.value=.7-.7*smooth(5,5.6,t);this.ln.u.uTail.value=.6;this.lp.u.uA.value=smooth(4.7,5.5,t)*(.92+.08*Math.sin(t*3));},
  labels:[{text:'Knossos',at:V(25.245,35.395),t0:5.2,t1:1e9,fin:.45,size:84}]},
 k:{T:4.4,keys:[[0,V(25.02,35.86),322,49,3],[4.4,V(25.12,35.97),268,48,1]],  // the chapter's map: Crete and Thera together from the first frame
  init(){noon();sun(-55,24);glint(-46,38);U.uGlitW.value=.017;U.uGlit.value=.55;U.uSide.value=0;U.uHaze.value=.0009;Object.assign(look,{dof:1.0,band:.10,exp:1.05});},labels:[{text:'Thera (Santorini)',at:V(25.62,36.30),dot:V(25.42,36.345,.4),t0:.15,t1:4.3},{text:'Crete',at:V(24.62,35.60),dot:V(24.77,35.23,5.9),t0:.5,t1:4.3,size:84}]},
 h:{T:8,thera:'T2',keys:[[0,V(25.12,35.80),285,45,-3],[8,V(25.06,35.60),272,44,2]],
  init(w){col(U.uSunCol,[1.25,.70,.40]);col(U.uSky,[.085,.135,.205]);col(U.uHor,[.235,.195,.175]);col(U.uZen,[.035,.065,.115]);col(U.uSea,[.014,.034,.054]);sun(-68,9);glint(-44,38);U.uGlitW.value=.016;U.uGlit.value=.5;U.uSide.value=0;U.uHaze.value=.0013;U.uCloud.value=0;w.mats[2].uniforms.uAsh.value=.68;Object.assign(look,{dof:1,band:.12,exp:2.35,bloom:.12});
   this.lm=[[25.163,35.298,1.15],[25.49,35.293,1],[25.79,35.11,.8],[26.25,35.19,.9],[26.255,35.10,.75],[24.81,35.055,1],[24.02,35.512,.95],[25.16,35.235,.6],[24.70,35.22,.5],[24.755,35.02,.55],[25.90,35.18,.55],[25.02,35.335,.6],[24.48,35.36,.55]].map(([lo,la,g],i)=>{const p=V(lo,la);p.y=w.h(p.x,p.z)*EX_MAP+.35;const l=lamp(p,{size:66*Math.sqrt(g),gain:1.25*g});l.k=i;scene.add(l);return l;});},
  draw(t){U.uSunCol.value.setRGB(1.25,.70,.40).multiplyScalar(lerp(1,.45,smooth(0,7,t)));sun(-68,lerp(9,5.5,t/8));this.lm.forEach((l,i)=>l.u.uA.value=smooth(-1.2+i*.22,-.1+i*.26,t)*(.9+.1*Math.sin(t*2.1+i*2.3)));},
  labels:[{text:'Crete',at:V(24.62,35.66),t0:2.7,t1:7.8,size:78}]},
 c:{T:5,keys:[[0,V(25.50,36.262,1.5),58,31,-7],[5,V(25.50,36.225,1.5),59,32,2]],
  init(w){noon();sun(-60,28);U.uSide.value=0;U.uHaze.value=.0016;glint(-52,30);U.uGlitW.value=.016;U.uGlit.value=.5;Object.assign(look,{dof:.9,band:.22,exp:1.05});
   const s0=V(25.4035,36.343),go=(a,d)=>new THREE.Vector3(s0.x+Math.sin(a)*d,0,s0.z+Math.cos(a)*d);this.it=[['cloth',-1.02,15.5,.1],['timber',-.02,15.2,.75],['jars',1.0,17.5,1.4]].map(([k,a,d,t0])=>{const m=boat(k),l=thread([...Array(60)].map((_,i)=>go(a,.15+(d-4.6)*i/59).setY(.05)),{width:34,gain:.34,soft:1});scene.add(m,l);return {m,a,d,t0,l,go};});},
  draw(t){for(const o of this.it){const k=1-Math.pow(1-clamp((t-o.t0)/3.4),3),D=lerp(4.5,o.d,k)+Math.max(0,t-o.t0-3.4)*.10;const p=o.go(o.a,D);o.m.position.copy(p);o.m.position.y=-.10+.05*Math.sin(t*1.3+o.a*3);o.m.rotation.order='YXZ';o.m.rotation.set(.02*Math.sin(t*1.1+o.a),o.a-Math.PI/2+(o.a>.5?.35:o.a<-.5?-.35:.16),.014*Math.sin(t*1.4+o.a*2));const q=smooth(o.t0-.1,o.t0+.7,t);o.m.scale.setScalar(Math.max(.001,q)*.92);o.m.userData.u.uIn.value=q;o.l.u.p1.value=clamp((D-4.9)/(o.d-4.6));o.l.u.uTail.value=1;}},
  labels:[{text:'out: cloth, timber, oil',px:[.5,.845],align:'center',t0:1.0,t1:4.9,size:76}]},
 d:{T:5,keys:[[0,V(25.45,36.80),150,46,-6],[5,V(25.62,36.90),138,45,2]],
  init(){noon();sun(-55,24);U.uSide.value=0;U.uHaze.value=.0012;glint(-46,38);U.uGlitW.value=.016;U.uGlit.value=.55;Object.assign(look,{dof:1,band:.12,exp:1.05});},
  labels:[]},
 e:{T:11,far:true,keys:[[0,V(25.6,36.0),620,60,0],[.6,V(26,35.8),760,60,0],[4.9,V(50.5,21.8),6500,66,0],[11,V(50.8,21.3),6800,66,1]],
  init(){noon();sun(-55,24);U.uSide.value=0;U.uHaze.value=.00006;glint(-46,50);U.uGlitW.value=.02;U.uGlit.value=.30;U.uWaveK.value=.12;Object.assign(look,{vig:1.0,dof:.8,band:.14,exp:1.05});
   const T=V(25.40,36.40),arc=(a,h)=>{const o=[];for(let i=0;i<=300;i++){const u=i/300;const p=a.clone().lerp(T,u);p.y=8+h*4*u*(1-u);p.z-=Math.sin(u*Math.PI)*h*.25;o.push(p);}return o;};const I=V(77.5,17.5),A=V(36,9.5);
   this.g=[[I,520],[A,430]].map(([a,h])=>{a.y=20;const l=thread(arc(a,h),{width:30,gain:.75,depthTest:false,soft:1}),b=lamp(a,{size:150,gain:.85,depthTest:false});scene.add(l,b);return {l,b};});this.th=lamp(T.clone().setY(10),{size:90,gain:1.2,depthTest:false});scene.add(this.th);},
  draw(t){U.uEx.value=2.4*Math.pow(2.6,smooth(.4,5,t));U.uWaveK.value=lerp(.5,.10,smooth(0,4.5,t));U.uShallow.value=lerp(2.2,.03,smooth(.4,4.5,t));U.uCoast.value=lerp(1,.6,smooth(.4,4.5,t));U.uFoam.value=0;U.uClo.value.x=2600;const on=[5.2,3.6];this.g.forEach((g,i)=>{g.b.u.uA.value=smooth(on[i],on[i]+1,t);g.l.u.p1.value=ease((t-on[i]-.4)/2.3);g.l.u.uHead.value=1-smooth(on[i]+2.4,on[i]+3,t);});this.th.u.uA.value=smooth(5.6,6.8,t);U.uCloud.value=0;},
  labels:[{text:'India',at:V(69.4,13.2),align:'right',dot:V(77.5,17.5),t0:5.7,t1:10.9,size:72},{text:'Africa',at:V(50.6,11.0),dot:V(36,9.5),t0:4.3,t1:10.9,size:72}]},
 g:{T:5,keys:[[0,V(25.40,36.385,.3),33,40,-10],[5,V(25.405,36.37,.3),43,47,-4]],
  init(w){col(U.uSunCol,[1.25,.66,.36]);col(U.uSky,[.10,.15,.225]);col(U.uHor,[.27,.21,.18]);col(U.uZen,[.04,.07,.12]);col(U.uSea,[.014,.034,.054]);sun(-65,9);glint(-50,32);U.uGlitW.value=.014;U.uGlit.value=.5;U.uSide.value=0;U.uHaze.value=.002;U.uCloud.value=0;Object.assign(look,{dof:.8,band:.2,exp:2.5,bloom:.11});
   const o=V(25.4035,36.3513);const L=a=>curve(a.map(q=>V(...q)),260).map(q=>(q.y=w.h(q.x,q.z)*EX_MAP+.06,q));
   this.ln=[L([[25.4035,36.350],[25.43,36.30],[25.50,36.262],[25.585,36.262]]),L([[25.4035,36.350],[25.39,36.31],[25.345,36.265],[25.30,36.235]]),L([[25.4035,36.350],[25.36,36.33],[25.27,36.33],[25.17,36.36]]),L([[25.4035,36.352],[25.425,36.372],[25.452,36.395],[25.466,36.425]]),L([[25.4035,36.352],[25.375,36.368],[25.345,36.385],[25.335,36.41]])].map((p,i)=>{const l=thread(p,{width:15,gain:.85,dash:[34,32,46,24,22][i]});l.u.uFE.value=1;scene.add(l);return l;});
   o.y=w.h(o.x,o.z)*EX_MAP+.1;this.lp=lamp(o,{size:60,gain:1.0});scene.add(this.lp);},
  draw(t){U.uSunCol.value.setRGB(1.25,.66,.36).multiplyScalar(lerp(1,.6,t/5));this.ln.forEach((l,i)=>l.u.p1.value=ease((t-.3-i*.28)/3.2));this.lp.u.uA.value=.9+.1*Math.sin(t*2.7);},labels:[]},
};
const s=ST[opt.state]; window.T=s.T;
run(async()=>{const path=pathOf(s.keys,s.T); s.w=await world(path,{px:5.5,far:s.far,fineW:s.far?.009:.05,thera:s.thera||'T1'}); s.init(s.w);},
 t=>{setCam(s.keys,t); s.draw?.(t); drawLabels(s.labels.map(l=>typeof l.at==='function'?{...l,at:l.at(t)}:l),t);});
