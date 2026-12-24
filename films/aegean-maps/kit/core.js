// core.js: renderer, sheets (terrain + colour), sea, sky, camera path, labels, film finish. Everything is a pure function of t.
import * as THREE from 'three'; import * as S from './glsl.js';
export {THREE}; export const EX_MAP=2.4;
export const LON0=25.2,LAT0=35.8,KX=90.3,KY=111.2;
export const km=(lon,lat,y=0)=>new THREE.Vector3((lon-LON0)*KX,y,-(lat-LAT0)*KY);
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), lerp=(a,b,t)=>a+(b-a)*t, smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t);};
export const ease=t=>{t=clamp(t);return t*t*t*(t*(t*6-15)+10);};
// slow start and slow end, but never still: ease blended with a straight move
export const drift=(t,k=.6)=>lerp(clamp(t),ease(t),k);
const Q=new URLSearchParams(location.search); export const opt={state:Q.get('state')||'a',w:+(Q.get('w')||1920),h:+(Q.get('h')||1080),q:Q.get('q')||'full'};
export const R=new THREE.WebGLRenderer({canvas:document.getElementById('c'),antialias:false,powerPreference:'high-performance'}); R.setSize(opt.w,opt.h,false); R.outputColorSpace=THREE.LinearSRGBColorSpace; R.autoClear=false;
export const scene=new THREE.Scene(), cam=new THREE.PerspectiveCamera(32,opt.w/opt.h,.5,4000);
export const U={uTime:{value:0},uEx:{value:EX_MAP},uSide:{value:0},uHaze:{value:.0016},uNight:{value:0},uCloud:{value:.45},uGlit:{value:1},uGlitW:{value:.012},uShade:{value:1},uWaveK:{value:1},uLevel:{value:0},uShallow:{value:2.2},uCoast:{value:1},uFoam:{value:.25},
 uSun:{value:new THREE.Vector3()},uSunCol:{value:new THREE.Color()},uSky:{value:new THREE.Color()},uHor:{value:new THREE.Color()},uZen:{value:new THREE.Color()},uSea:{value:new THREE.Color()},uNoise:{value:null},uWave:{value:null},uCl:{value:null},uCo:{value:new THREE.Vector3(0,0,0)},uSpec:{value:new THREE.Vector3(0,1,0)},uClo:{value:new THREE.Vector4(330,.5,.2,5)}};
export const look={exp:1,vig:.75,grain:.045,con:.25,bloom:.10,tint:[1,1,1],fade:1,focus:100,dof:0,band:.1};
export function sun(azFromNorthCW,el){const a=azFromNorthCW*Math.PI/180,e=el*Math.PI/180;U.uSun.value.set(Math.sin(a)*Math.cos(e),Math.sin(e),-Math.cos(a)*Math.cos(e)).normalize();}
export const dirOf=(az,el)=>{const a=az*Math.PI/180,e=el*Math.PI/180;return new THREE.Vector3(Math.sin(a)*Math.cos(e),Math.sin(e),-Math.cos(a)*Math.cos(e));};
// where the glitter comes from; may sit a little higher than the key light so it lands in frame
export const glint=(az,el)=>U.uSpec.value.copy(dirOf(az,el));
export function cloudShade(cut=.12,ox=0,oz=0,h=6){U.uClo.value.w=h;U.uCo.value.set(ox,oz,cut);}
// keep: up to two [lon,lat,rx km,rz km] ovals that stay free of cloud, for labels
export function cloudMesh(h=5,a=.9,cut=.12,ox=0,oz=0,keep=[]){U.uClo.value.w=h;U.uCo.value.set(ox,oz,cut);const kp=[0,1].map(i=>{const q=keep[i];return q?new THREE.Vector4((q[0]-LON0)*KX,-(q[1]-LAT0)*KY,q[2],q[3]):new THREE.Vector4(1e6,1e6,1,1);});const g=new THREE.PlaneGeometry(6000,6000);g.rotateX(-Math.PI/2);g.translate(0,h,0);const m=new THREE.Mesh(g,new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,vertexShader:S.CLOUD_V,fragmentShader:S.CLOUD_F,transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:ALL({uCa:{value:a},uKeep:{value:kp}})}));m.renderOrder=5;m.frustumCulled=false;m.u=m.material.uniforms;scene.add(m);return m;}
export async function tex(name,{srgb=false,wrap=false,aniso=2,mip=true}={}){const b=await (await fetch('assets/'+name)).blob(); const im=await createImageBitmap(b,{premultiplyAlpha:'none',colorSpaceConversion:'none'});
 const t=new THREE.Texture(im); t.flipY=false; t.premultiplyAlpha=false; t.colorSpace=srgb?THREE.SRGBColorSpace:THREE.NoColorSpace; t.wrapS=t.wrapT=wrap?THREE.RepeatWrapping:THREE.ClampToEdgeWrapping; t.generateMipmaps=mip; t.minFilter=mip?THREE.LinearMipmapLinearFilter:THREE.LinearFilter; t.anisotropy=aniso; t.needsUpdate=true; R.initTexture(t); im.close(); t.onUpdate=null; return t;}
let sheetsMeta; export async function sheet(n){sheetsMeta??=await (await fetch('assets/sheets.json')).json(); const m={...sheetsMeta[n],name:n}; [m.g,m.l,m.a]=[await tex(n+'_g.png'),await tex(n+'_l.png',{aniso:1}),await tex(n+'_a.jpg',{srgb:true})]; m.H=new Uint16Array(await (await fetch('assets/'+n+'_h.bin')).arrayBuffer()); m.rect=new THREE.Vector4(m.x0,m.z0,m.w*m.dx,m.h*m.dx);
 m.at=(x,z)=>{const i=Math.round((x-m.x0)/m.dx),j=Math.round((z-m.z0)/m.dx);return i<0||j<0||i>=m.w||j>=m.h?0:m.H[j*m.w+i]/8000;}; return m;}
export async function base(){U.uNoise.value=await tex('noise.png',{wrap:true,aniso:1});U.uWave.value=await tex('wave.png',{wrap:true,aniso:1});U.uCl.value=await tex('cloud.png',{wrap:true,aniso:1});
 const f=new FontFace('Film','url(assets/eb-garamond-latin-500-normal.woff2)');await f.load();document.fonts.add(f);}
export const ALL=(o={})=>Object.assign({},U,o);
export const NOHOLE=new THREE.Vector4(1e6,1e6,1,1);
export function landMat(m,{hole=NOHOLE,fine=.11,defines={},uniforms={}}={}){return new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,vertexShader:S.LAND_V,fragmentShader:S.LAND_F,transparent:true,defines,
 uniforms:ALL({tG:{value:m.g},tL:{value:m.l},tA:{value:m.a},uRect:{value:m.rect},uHole:{value:hole},uSd:{value:m.sd},uFine:{value:fine},uAsh:{value:0},uEdge:{value:0},...uniforms})});}
// land mesh as tiles; detail per tile follows the closest the camera ever comes in this state (no popping)
export function landMesh(m,mat,path,{tile=128,px=2.2,minStride=1,maxStride=32,hole=null,flat=null}={}){const g=new THREE.Group(); const idx={}; let tris=0;
 const f=opt.h/(2*Math.tan(cam.fov*Math.PI/360));
 for(let ty=0;ty<m.h;ty+=tile)for(let tx=0;tx<m.w;tx+=tile){ let land=false; for(let j=0;j<=tile&&!land;j+=4)for(let i=0;i<=tile;i+=4){const y=Math.min(m.h-1,ty+j),x=Math.min(m.w-1,tx+i);if(m.H[y*m.w+x]){land=true;break;}} if(!land)continue;
  const cx=m.x0+(tx+tile/2)*m.dx,cz=m.z0+(ty+tile/2)*m.dx,rad=tile*m.dx*.71; if(hole&&cx-rad>hole.x&&cz-rad>hole.y&&cx+rad<hole.x+hole.z&&cz+rad<hole.y+hole.w)continue;
  let d=1e9,seen=false; for(const p of path){const L=Math.max(.3,Math.hypot(cx-p.x,p.y,cz-p.z)-rad); if(L<d)d=L; const vx=cx-p.x,vz=cz-p.z; if((vx*p.fx+vz*p.fz)>-rad*2)seen=true;} if(!seen)continue;
  let s=minStride; while(s<maxStride&&s*2*m.dx*f/d<px)s*=2; const n=tile/s, N=n+3; const P=new Float32Array(N*N*3);
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const I=clamp(i-1,0,n),J=clamp(j-1,0,n); const x=Math.min(m.w-1,tx+I*s),y=Math.min(m.h-1,ty+J*s); let h; if(s===1)h=m.H[y*m.w+x];else{h=0;let c=0;const r=s>>1;for(let b=-r;b<=r;b+=Math.max(1,r))for(let a=-r;a<=r;a+=Math.max(1,r)){const X=clamp(x+a,0,m.w-1),Y=clamp(y+b,0,m.h-1);const w=(a||b)?1:4;h+=w*m.H[Y*m.w+X];c+=w;}h/=c;}
   const e=(i===0||j===0||i===N-1||j===N-1); const k=(j*N+i)*3; P[k]=m.x0+(tx+I*s)*m.dx; if(flat&&P[k]>flat.x&&P[k]<flat.x+flat.z){const z=m.z0+(ty+J*s)*m.dx;if(z>flat.y&&z<flat.y+flat.w)h=0;} P[k+1]=h/8000-(e?.12*s*m.dx+.02:0)+.004; P[k+2]=m.z0+(ty+J*s)*m.dx;}
  if(!idx[N]){const a=new Uint32Array((N-1)*(N-1)*6);let q=0;for(let j=0;j<N-1;j++)for(let i=0;i<N-1;i++){const v=j*N+i;a.set([v,v+N,v+1,v+1,v+N,v+N+1],q);q+=6;}idx[N]=new THREE.BufferAttribute(a,1);}
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(P,3));G.setIndex(idx[N]);G.boundingSphere=new THREE.Sphere(new THREE.Vector3(cx,2,cz),rad*1.1+6);const M=new THREE.Mesh(G,mat);M.renderOrder=2;g.add(M);tris+=(N-1)*(N-1)*2;}
 console.log(m.name,'tiles',g.children.length,'tris',tris);return g;}
export function seaMesh(s0,s1,s2,shel,{defines={},uniforms={}}={}){const g=new THREE.PlaneGeometry(40000,40000,40,40);g.rotateX(-Math.PI/2);const none=new THREE.Vector4(1e6,1e6,1,1);
 const mt=new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,vertexShader:S.SEA_V,fragmentShader:S.SEA_F,defines,uniforms:ALL({l0:{value:s0.l},l1:{value:s1.l},l2:{value:s2.l},sh1:{value:shel},r0:{value:s0.rect},r1:{value:s1.rect},r2:{value:s2.rect},d0:{value:s0.sd},d1:{value:s1.sd},d2:{value:s2.sd},...uniforms})});
 const m=new THREE.Mesh(g,mt);m.renderOrder=1;m.frustumCulled=false;return m;}
export function skyMesh(){const m=new THREE.Mesh(new THREE.SphereGeometry(10,48,24),new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,vertexShader:S.SKY_V,fragmentShader:S.SKY_F,side:THREE.BackSide,depthWrite:false,uniforms:ALL()}));m.renderOrder=1.5;m.frustumCulled=false;return m;}
// ---- camera: keys [t, target(x,y,z), dist, pitch deg, yaw deg(0 looks north, 180 south), fov]; Catmull-Rom through keys
export function camAt(keys,t){let i=0;while(i<keys.length-2&&t>keys[i+1][0])i++;const a=keys[Math.max(0,i-1)],b=keys[i],c=keys[i+1],d=keys[Math.min(keys.length-1,i+2)];const u=(t-b[0])/(c[0]-b[0]);
 const flat=k=>[k[1].x,k[1].y,k[1].z,Math.log(k[2]),k[3],k[4],k[5]||32],A=flat(a),B=flat(b),C=flat(c),D=flat(d);const h=c[0]-b[0];
 return B.map((p1,j)=>{const m1=(a===b)?(C[j]-p1):(C[j]-A[j])/(c[0]-a[0])*h,m2=(d===c)?(C[j]-p1):(D[j]-p1)/(d[0]-b[0])*h;const v=clamp(u,-.2,1.2),v2=v*v,v3=v2*v;return p1*(2*v3-3*v2+1)+m1*(v3-2*v2+v)+C[j]*(-2*v3+3*v2)+m2*(v3-v2);});}
export function pose(v){const [x,y,z,ld,p,yw]=v,D=Math.exp(ld),P=p*Math.PI/180,Y=yw*Math.PI/180;return {x:x-Math.sin(Y)*Math.cos(P)*D,y:y+Math.sin(P)*D,z:z+Math.cos(Y)*Math.cos(P)*D,fx:Math.sin(Y),fz:-Math.cos(Y),t:new THREE.Vector3(x,y,z),D};}
export function setCam(keys,t){const v=camAt(keys,t),p=pose(v);cam.fov=v[6];cam.position.set(p.x,p.y,p.z);cam.up.set(0,1,0);cam.lookAt(p.t);cam.near=Math.max(.02,p.D*.02);cam.far=Math.max(2500,p.D*12);cam.updateProjectionMatrix();cam.updateMatrixWorld();look.focus=look.focusAbs||p.D;return p;}
export function pathOf(keys,T,n=24){const o=[];for(let i=0;i<=n;i++){const v=camAt(keys,T*i/n);o.push(pose(v));cam.fov=v[6];}return o;}
// ---- labels: text sits at a sea point, thin leader to a small dot on the place
const LC=document.createElement('canvas');LC.width=opt.w;LC.height=opt.h;const X2=LC.getContext('2d');const LT=new THREE.CanvasTexture(LC);LT.flipY=false;LT.colorSpace=THREE.NoColorSpace;LT.premultiplyAlpha=true;LT.minFilter=THREE.LinearFilter;LT.generateMipmaps=false;
export const proj=v=>{const p=v.clone().project(cam);return [(p.x*.5+.5)*opt.w,(-p.y*.5+.5)*opt.h,p.z];};
export const warn=[];
// {text, at:Vector3 (sea) or px:[x,y] in 0..1, dot:Vector3|null, t0,t1, size, align}
// words the voice already says are not drawn (Dec 23, his rule: text only for names hard to catch by ear and numbers to compare)
const SPOKEN=new Set(['110 km','Crete carries on','out: cloth, timber, oil','no wild monkeys here','not this','sea water + vent','chamber','roof','from the north-west','traces found','ash fell east']);
export function drawLabels(list,t){list=list.filter(l=>!SPOKEN.has(l.text));X2.clearRect(0,0,opt.w,opt.h);const k=opt.h/1080;X2.textBaseline='alphabetic';let any=false;
 for(const l of list){const a=smooth(l.t0,l.t0+(l.fin||.7),t)*(1-smooth((l.t1??1e9)-.5,(l.t1??1e9),t));if(a<=0)continue;any=true;const sz=(l.size||68)*k;X2.font=`500 ${sz}px Film`;X2.letterSpacing=(sz*.018)+'px';
  let [x,y]=l.px?[l.px[0]*opt.w,l.px[1]*opt.h]:proj(l.at);const w=X2.measureText(l.text).width;const al=l.align||'left';if(al==='center')x-=w/2;if(al==='right')x-=w;y+=(1-a)*10*k;
  const m=.045;if(x<opt.w*m||x+w>opt.w*(1-m)||y-sz*.75<opt.h*.05||y>opt.h*.875)warn.push(`${t.toFixed(2)}s "${l.text}" leaves safe area`);
  X2.globalAlpha=a;
  if(l.dot){const [dx,dy]=proj(l.dot);const mt=X2.measureText(l.text),asc=mt.actualBoundingBoxAscent,des=mt.actualBoundingBoxDescent;const by=dy>y?y+des+sz*.07:y-asc-sz*.07;const L=x-sz*.09,Rr=x+w+sz*.05;const nx=dx<L?L:dx>Rr?Rr:dx;const ny=(dx<L||dx>Rr)?y-sz*.27:by;const s=smooth(l.t0-.25,l.t0+.6,t);const ex=lerp(dx,nx,s),ey=lerp(dy,ny,s);
   for(const [c,lw] of [['rgba(6,9,13,.42)',6],['rgba(244,236,220,.95)',3]]){X2.strokeStyle=c;X2.lineWidth=lw*k;X2.beginPath();X2.moveTo(dx,dy);X2.lineTo(ex,ey);X2.stroke();}
   X2.fillStyle='rgba(6,9,13,.5)';X2.beginPath();X2.arc(dx,dy,7.5*k,0,7);X2.fill();X2.fillStyle='#f6eedc';X2.beginPath();X2.arc(dx,dy,4.6*k,0,7);X2.fill();}
  X2.shadowColor='rgba(4,7,11,.85)';X2.shadowBlur=16*k;X2.shadowOffsetY=2*k;X2.fillStyle='#f4ecdb';X2.fillText(l.text,x,y);X2.shadowBlur=5*k;X2.fillText(l.text,x,y);X2.shadowColor='transparent';X2.shadowBlur=0;X2.shadowOffsetY=0;X2.globalAlpha=1;}
 LT.needsUpdate=true;return X2;}
export const labelCtx=X2;
// ---- frame buffers and finish
const mk=(w,h,o)=>new THREE.WebGLRenderTarget(w,h,{type:THREE.HalfFloatType,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,...o});
const dt=new THREE.DepthTexture(opt.w,opt.h,THREE.UnsignedIntType);export const A=mk(opt.w,opt.h,{samples:+(Q.get('msaa')||0),depthTexture:dt});export const SD={value:dt};const M=mk(opt.w,opt.h,{});const B=mk(opt.w>>1,opt.h>>1,{generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter});
const fsG=new THREE.PlaneGeometry(2,2),fsC=new THREE.OrthographicCamera(-1,1,1,-1,0,1);const pass=(f,u)=>{const s=new THREE.Scene();const m=new THREE.Mesh(fsG,new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,vertexShader:S.FS_V,fragmentShader:f,uniforms:u,depthTest:false,depthWrite:false}));m.frustumCulled=false;s.add(m);return {s,u};};
const P1=pass(S.DOF_F,{tC:{value:A.texture},tD:{value:dt},uN:{value:1},uFar:{value:1},uFocus:{value:1},uDof:{value:0},uBand:{value:.1},uAsp:{value:opt.w/opt.h}});
const P2=pass(S.GRADE_F,{tC:{value:A.texture},tB:{value:B.texture},tL:{value:LT},tM:{value:M.texture},uRes:{value:new THREE.Vector2(opt.w,opt.h)},uSeed:{value:0},uExp:{value:1},uGrain:{value:.04},uVig:{value:.8},uFade:{value:1},uBloom:{value:.1},uCon:{value:.3},uTint:{value:new THREE.Vector3(1,1,1)}});
export function finish(t){R.setRenderTarget(A);R.setClearColor(0,1);R.clear();R.render(scene,cam);
 const u=P1.u;u.uN.value=cam.near;u.uFar.value=cam.far;u.uFocus.value=look.focus;u.uDof.value=look.dof;u.uBand.value=look.band;R.setRenderTarget(B);R.render(P1.s,fsC);
 cam.layers.set(1);R.setRenderTarget(M);R.setClearColor(0,0);R.clear();R.render(scene,cam);cam.layers.set(0);
 const v=P2.u;v.uSeed.value=(Math.round(t*24)*.61803)%1;v.uExp.value=look.exp;v.uGrain.value=look.grain;v.uVig.value=look.vig;v.uFade.value=look.fade;v.uBloom.value=look.bloom;v.uCon.value=look.con;v.uTint.value.set(...look.tint);R.setRenderTarget(null);R.render(P2.s,fsC);}
export function run(init,draw){window.warn=warn;window.ready=(async()=>{await base();await init();return true;})().catch(e=>{console.error(e.stack||e);throw e;});
 window.frame=t=>{warn.length=0;U.uTime.value=t;draw(t);finish(t);return warn.slice();};
 window.scene=scene;window.grab=(type,q)=>R.domElement.toDataURL(type,q).split(',')[1];
 if(Q.has('play'))window.ready.then(()=>{const s=performance.now();const f=()=>{window.frame((performance.now()-s)/1000);requestAnimationFrame(f);};f();});}
