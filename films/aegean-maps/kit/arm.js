// arm.js: G6 b, our own Crete still (sets/skysea, horizon low, 45 mm) with a thin arm's-length measure: one fist (10 degrees) and half a fist more
import {THREE,opt,scene,cam,U,look,lerp,smooth,clamp,drawLabels,tex} from './core.js'; import {COMMON} from './glsl.js';
// plate geometry: horizon height (fraction from the top) and focal length in picture heights
export const PLATE={file:'crete-arm.jpg',hz:.88,f:45/36*16/9,trunk:.47};
export function arm(){let m;const u={tP:{value:null},uZ:{value:1},uO:{value:new THREE.Vector2(.5,.62)},uHz:{value:PLATE.hz}};
 const map=(x,y)=>{const z=u.uZ.value,o=u.uO.value;return [(o.x+(x-o.x)*z)*opt.w,(o.y+(y-o.y)*z)*opt.h];};
 const yOf=deg=>PLATE.hz-PLATE.f*Math.tan(deg*Math.PI/180);
 return {async init(){Object.assign(look,{dof:0,exp:1,con:.06,vig:.30,bloom:.03,grain:.035});cam.position.set(0,1,0);cam.lookAt(0,1,-1);cam.updateMatrixWorld();u.tP.value=await tex(PLATE.file);
  m=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,depthTest:false,depthWrite:false,uniforms:Object.assign({},U,u),vertexShader:`out vec2 v; void main(){ v=vec2(position.x*.5+.5,.5-position.y*.5); gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader:COMMON+`in vec2 v; out vec4 o; uniform sampler2D tP; uniform float uZ,uHz; uniform vec2 uO; vec3 inv(vec3 y){ y=pow(clamp(y,0.,.985),vec3(2.2)); vec3 a=2.51-2.43*y,b=.03-.59*y,c=-.14*y; return (-b+sqrt(max(b*b-4.*a*c,0.)))/(2.*a); }
  void main(){ vec2 q=uO+(v-uO)/uZ; float d=q.y-uHz; vec2 off=vec2(0.); if(d>0.){ float z=1./(d+.004); vec2 w=vec2((q.x-.5)*z*1.9,z*.55); float a1=texture(uNoise,w*vec2(.11,.16)+vec2(uTime*.010,uTime*.050)).r-.5,a2=texture(uNoise,w*vec2(.31,.43)-vec2(uTime*.016,-uTime*.085)).g-.5; float k=smoothstep(0.,.02,d); off=vec2(a2*.0030,(a1*.9+a2*.6)*.016*smoothstep(0.,.12,d)+a2*.0012)*k; q.y=max(q.y+off.y,uHz+.0012); q.x+=off.x; float sp=(a1+a2)*k; vec3 c=texture(tP,q).rgb*(1.+sp*.42); o=vec4(inv(c),1.); return; }
   // the cloud and the thin sky haze keep creeping, far too slowly to notice in one frame
   vec2 dr=(vec2(texture(uNoise,q*vec2(1.3,1.9)+.2).r,texture(uNoise,q*vec2(1.7,1.4)+.6).g)-.5)*.0040*sin(uTime*.30-1.2); q+=dr*smoothstep(0.,-.05,d); o=vec4(inv(texture(tP,q).rgb),1.); }`}));m.renderOrder=1;m.frustumCulled=false;scene.add(m);},
 draw(t){u.uZ.value=1.012+.034*(t/8.8);const kf=opt.h/1080;const c=drawLabels([],t);
  const x=.235,y0=yOf(0),y1=yOf(10),y2=yOf(15);const g=smooth(.5,2.3,t),h=smooth(3.1,4.5,t),a=1-smooth(8.3,8.75,t);const P=(X,Y)=>map(X,Y);
  const seg=(p,q,al,w)=>{for(const [cc,lw] of [['rgba(20,30,46,'+al*.30+')',w+3],['rgba(250,243,228,'+al+')',w]]){c.strokeStyle=cc;c.lineWidth=lw*kf;c.beginPath();c.moveTo(...p);c.lineTo(...q);c.stroke();}};c.globalAlpha=a;c.lineCap='round';
  const yt=lerp(lerp(y0,y1,g),y2,h);if(g>0){seg(P(x,y0),P(x,yt),.95,2.6);seg(P(x-.012,y0),P(x+.012,y0),.95*Math.min(1,g*5),2.6);if(g>.9)seg(P(x-.009,y1),P(x+.009,y1),.95*smooth(.9,1,g),2.6);if(h>.9)seg(P(x-.012,y2),P(x+.012,y2),.95*smooth(.9,1,h),2.6);}
  const e=smooth(4.3,5.6,t);if(e>0){c.setLineDash([2*kf,11*kf]);seg(P(x+.02,y2),P(lerp(x+.02,PLATE.trunk-.055,e),y2),.6*e,1.8);c.setLineDash([]);}c.globalAlpha=1;}};}
