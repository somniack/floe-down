// Revolutionary hens in hats: waddling, laying, flapping up to the wall.
import {T,scene,mat,mesh,SP,makeLabel,putLabel} from '../shared/stage.js';
import {COLS,lerp,angLerp,ease} from '../shared/util.js';
import {pan} from './yard.js';
const{sin,cos,PI,hypot,min,max,abs}=Math;
export const HATS=['Beret','Bicorne','Crown','Top hat'];
const cream=mat('#fff3dc'),ink=mat('#1d0f12',{roughness:.2}),beak=mat('#ffb01f',{roughness:.4}),comb=mat('#e2231a',{roughness:.5}),gold=mat('#f0ae2e',{roughness:.3,metalness:.3}),black=mat('#2a2030',{roughness:.6}),wine=mat('#8f1d2c'),leg=mat('#f28a1a');
const cone=(r,h,n=8)=>new T.ConeGeometry(r,h,n),cyl=(a,b,h,n=18)=>new T.CylinderGeometry(a,b,h,n);
const hats=[()=>[mesh(SP,wine,[.05,.05,0],[.25,.09,.24],[0,0,-.2]),mesh(cyl(.018,.018,.08,6),wine,[.04,.15,0])],
 ()=>[mesh(SP,black,[0,.06,0],[.36,.17,.1]),mesh(SP,black,[0,.02,0],[.17,.12,.17]),mesh(SP,gold,[.14,.1,.09],[.05,.05,.03])],
 ()=>[mesh(cyl(.18,.16,.12),gold,[0,.05,0]),...[0,1,2,3,4].map(i=>mesh(cone(.055,.14,5),gold,[cos(i*1.257)*.15,.16,sin(i*1.257)*.15]))],
 ()=>[mesh(cyl(.28,.28,.03),black),mesh(cyl(.17,.16,.32),black,[0,.17,0]),mesh(cyl(.172,.168,.07),gold,[0,.06,0])]];
function hen(co,ha){const root=new T.Group(),b=new T.Group(),m=mat(COLS[co],{roughness:.7});root.add(b);
 b.add(mesh(SP,m,[0,.4,-.03],[.31,.29,.35]),mesh(SP,cream,[0,.36,.1],[.24,.22,.25]),mesh(SP,m,[0,.72,.13],[.2,.21,.2]),mesh(cone(.075,.17),beak,[0,.7,.37],0,[PI/2,0,0]),mesh(SP,comb,[0,.6,.31],[.045,.075,.04]));
 for(const[y,z,r]of[[.92,.2,.055],[.95,.12,.065],[.91,.03,.055]])b.add(mesh(SP,comb,[0,y,z],[.035,r,r]));
 for(const s of[-1,1]){b.add(mesh(SP,cream,[s*.11,.77,.27],[.07,.08,.06]),mesh(SP,ink,[s*.12,.77,.32],[.034,.045,.025]))}
 for(let i=-1;i<2;i++)b.add(mesh(cone(.1,.38,6),m,[i*.09,.58,-.38],[1,1,.5],[-.75,0,-i*.35]));
 const W=[-1,1].map(s=>{const w=new T.Group();w.position.set(s*.29,.47,0);w.add(mesh(SP,m,[s*.03,-.07,-.03],[.07,.17,.23]));b.add(w);return w}),L=[-1,1].map(s=>{const l=new T.Group();l.position.set(s*.12,.2,0);l.add(mesh(cyl(.025,.025,.18,6),leg,[0,-.08,0]),mesh(SP,leg,[0,-.17,.05],[.075,.025,.11]));root.add(l);return l});
 const hat=new T.Group();hat.add(...hats[ha]());hat.position.set(0,.93,.08);hat.rotation.x=-.12;const pot=pan();pot.position.set(0,1.02,.08);pot.visible=false;b.add(hat,pot);root.scale.setScalar(1.1);return{root,b,W,L,hat,pot,co,ha,walk:0,h:0,sq:0,hop:1,fx:0,fz:0}}
const all=new Map(),drop=v=>{scene.remove(v.root);v.lab.remove()};export const clearHens=()=>{all.forEach(drop);all.clear()};
export const squash=id=>{const v=all.get(id);if(v)v.sq=1};
const HOP=.7;
export function drawHens(P,dt,t,{meId,menu,quiet,champ}){const seen=new Set();for(const p of P){seen.add(p.id);let v=all.get(p.id);if(v&&(v.co!==p.co||v.ha!==p.ha)){drop(v);v=null}if(!v){v=hen(p.co,p.ha);v.lab=makeLabel();v.x=p.x;v.z=p.z;v.out=p.out;v.h=p.h;scene.add(v.root);all.set(p.id,v)}
  /* Knocked out: a panicked flap from where they stood up onto the wall. */
  if(p.out!==v.out){v.out=p.out;v.hop=p.out?0:1;v.fx=v.x;v.fz=v.z}v.hop=min(1,v.hop+dt/HOP);let x=p.x,z=p.z,y=p.out?.64:0;if(v.hop<1){const k=v.hop;x=lerp(v.fx,p.x,k);z=lerp(v.fz,p.z,k);y=.64*k+sin(k*PI)*2.6}
  const s=min(12,hypot(x-v.x,z-v.z)/max(dt,.001)),go=s>.4&&v.hop>=1;v.x=x;v.z=z;v.walk+=dt*(go?6+s*2.4:0);v.h=angLerp(v.h,p.h,ease(16,dt));v.sq=max(0,v.sq-dt*4.5);
  const w=sin(v.walk),win=champ===p.id,j=win?abs(sin(t*7))*.35:0,q=sin(v.sq*PI)*.28;v.root.position.set(x,y+j,z);v.root.rotation.y=v.h+(v.hop<1?v.hop*14:0);v.b.rotation.z=go?w*.13:0;v.b.position.y=go?abs(w)*.05:0;v.b.scale.set(1+q,1-q,1+q);v.b.rotation.x=go?.08:sin(t*2+p.id)*.02;v.L.forEach((l,i)=>l.rotation.x=go?w*(i?-.8:.8):0);
  const f=v.hop<1||win?sin(t*42)*.9+.7:go?.15:.03;v.W.forEach((g,i)=>g.rotation.z=(i?1:-1)*max(0,f));v.pot.visible=!!p.hat;v.hat.visible=!p.hat;v.root.visible=!(p.safe>0&&!p.out&&!quiet&&sin(t*34)>.45);
  putLabel(v.lab,p,p.id===meId,menu,x,y+1.45,z)}for(const[k,v]of all)if(!seen.has(k)){drop(v);all.delete(k)}}
