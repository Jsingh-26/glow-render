// aegean.js: the shared map world for G1 and G7: wide sheet, fine south-Aegean sheet, ring-island sheet, sea and sky
import {THREE,scene,sheet,tex,landMat,landMesh,seaMesh,skyMesh,NOHOLE,opt} from './core.js';
export async function world(path,{thera='T1',px=2.2,fineL1=true,uniforms={},landDef={},seaDef={},far=false,edge=0,fineW=.05}={}){
 const W=await sheet('W'),L=await sheet('L1'),T=await sheet(thera),sh=await tex('L1_s.png');
 const E=far?await sheet('E'):null; const g=new THREE.Group(); const mW=landMat(W,{hole:L.rect,fine:fineW,uniforms,defines:landDef}),mL=landMat(L,{hole:T.rect,fine:.21,uniforms,defines:landDef}),mT=landMat(T,{fine:1.3,uniforms,defines:landDef});
 const q=opt.q==='draft'?2:1; const a=landMesh(W,mW,path,{px:px*1.9*q,hole:L.rect}),b=landMesh(L,mL,path,{px:px*q}),c=landMesh(T,mT,path,{px:px*q,maxStride:16});
 const e0=far?landMesh(E,landMat(E,{fine:.0010,uniforms:{...uniforms,uEdge:{value:420}}}),path,{px:px*1.9*q,flat:W.rect}):null; if(e0){e0.children.forEach(m=>m.renderOrder=1.8);g.add(e0);}
 if(far||edge)mW.uniforms.uEdge.value=edge||260;
 const sea=seaMesh(far?E:W,far?W:L,far?L:T,sh,{uniforms,defines:seaDef}); g.add(skyMesh(),sea,a,b,c); scene.add(g);
 const h=(x,z)=>Math.max(T.at(x,z),L.at(x,z)||W.at(x,z)); return {g,W,L,T,sea,h,mats:[mW,mL,mT,sea.material]};}
