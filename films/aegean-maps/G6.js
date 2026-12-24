import {THREE,opt,scene,cam,U,look,sun,km,lerp,smooth,clamp,ease,setCam,glint,pathOf,drawLabels,proj,run} from './kit/core.js';
import {world} from './kit/aegean.js'; import {thread,lamp} from './kit/marks.js'; import {plume} from './kit/plume.js';
const T=km(25.40,36.42), G=(x,y,z=0)=>new THREE.Vector3(T.x+x,y,T.z+z);
const RX=-24; // where the height marks stand, km west of the vent
const ST={
 a:{T:11,keys:[[0,G(-1,8.2),62,4.6,0],[2.4,G(-.4,10.8),76,3.8,1],[6,G(1.2,14.8),100,2.6,3],[11,G(2.6,16.2),108,2.3,5]],
  async init(){sun(88,16);glint(24,13);U.uSunCol.value.setRGB(3.1,2.35,1.62);U.uSky.value.setRGB(.25,.33,.46);U.uHor.value.setRGB(.42,.37,.31);U.uZen.value.setRGB(.050,.115,.245);U.uSea.value.setRGB(.014,.034,.052);U.uGlitW.value=.03;U.uGlit.value=.35;U.uSide.value=0;U.uCloud.value=0;U.uWaveK.value=2.6;U.uShallow.value=2.2;U.uEx.value=1.3;U.uHaze.value=.0030;U.uFoam.value=0;Object.assign(look,{dof:0,exp:1.0,con:.28,bloom:.09});
   this.pl=await plume('column',{at:G(0,0),gain:.051,sat:.92,reflect:.42,foot:.5});scene.add(this.pl);
   // the airliner itself would be a point of light at this distance: only its long trail is drawn, at 10 km, true to scale
   const y=10,z=6;this.ln=thread([...Array(160)].map((_,i)=>G(lerp(-62,64,i/159),y,z)),{width:26,gain:.42,color:[1,.96,.90],depthTest:false,soft:1});this.gl=lamp(G(0,y,z),{size:26,gain:1.3,color:[1,.95,.86],depthTest:false});scene.add(this.ln,this.gl);},
  draw(t){this.pl.set(t/11*71);const k=lerp(.10,.965,clamp((t-1.7)/9.3));this.ln.u.p1.value=k;this.ln.u.p0.value=Math.max(0,k-.62);this.ln.u.uTail.value=1;this.ln.u.uA.value=smooth(1.7,2.6,t);this.gl.u.uP.value.copy(G(lerp(-62,64,k),10,6));this.gl.u.uA.value=smooth(1.7,2.6,t);},
  over(t,X){ // thin marks of light at 10, 20 and 30 km, seen through the same air
   const kf=opt.h/1080,top=16+14*Math.pow(clamp(t/5.5),.9);X.lineCap='round';const ln=(a,b,al,w)=>{const p=proj(a),q=proj(b);for(const [c,ww] of [['rgba(10,16,26,'+(al*.35)+')',w+2.4],['rgba(248,240,224,'+al+')',w]]){X.strokeStyle=c;X.lineWidth=ww*kf;X.beginPath();X.moveTo(p[0],p[1]);X.lineTo(q[0],q[1]);X.stroke();}};
   const a0=smooth(.3,1.3,t);ln(G(RX,0),G(RX,Math.max(.01,top)),.66*a0,1.9);ln(G(RX-1.1,0),G(RX+1.1,0),.66*a0,2.4);for(const h of[10,20,30]){const a=smooth(h-1.2,h,top)*a0;if(a>0)ln(G(RX-2.1*a,h),G(RX+2.1*a,h),1.*a,3.6);}
   const g=smooth(29,30,top)*smooth(5.9,7.2,t);if(g>0){X.setLineDash([2*kf,10*kf]);ln(G(RX+3.2,30),G(lerp(RX+3.2,-9,g),30),.5*g,1.6);X.setLineDash([]);}},
  labels:[{text:'about 30 km',at:G(RX-10.5,31.7),align:'left',t0:6.1,t1:10.8,size:72},{text:'airliner',at:G(RX+3.6,11.3,6),align:'left',t0:8.7,t1:10.85,fin:.5,size:66}]},
 b:{T:8.8},
 c:{T:11},
};
const s=ST[opt.state];window.T=s.T;
if(opt.state==='a')run(async()=>{s.W=await world(pathOf(s.keys,s.T),{px:4.5});await s.init();},t=>{setCam(s.keys,t);s.draw(t);s.over(t,drawLabels(s.labels,t));});
else{const m=opt.state==='c'?(await import('./kit/blocks.js')).ashBlocks():(await import('./kit/arm.js')).arm();run(m.init,m.draw);}
