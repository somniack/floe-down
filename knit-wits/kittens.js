// Kittens, the vacuum and pickups.
import {T,scene,mat,mesh,SP,puff,makeLabel,putLabel} from '../shared/stage.js';
import {COLS,lerp,angLerp,ease} from '../shared/util.js';
import {heightAt,ballOf} from './blanket.js';
const{sin,cos,PI,random,abs,max}=Math;
export const COATS=['Tabby','Tuxedo','Siamese','Lion'];
const FUR=COLS.map(c=>mat(c,{roughness:.85})),DARK=COLS.map(c=>mat(new T.Color(c).lerp(new T.Color('#1b1020'),.55),{roughness:.85})),WHT=mat('#ffffff'),INK=mat('#1c1220',{roughness:.2}),PINK=mat('#ff9db8'),MANE=mat('#ffb84a'),MANE2=mat('#f08a24');
const EAR=new T.ConeGeometry(.2,.36,4).rotateY(PI/4),LEG=new T.CapsuleGeometry(.1,.2,4,10);
function kitten(co,ha){const f=FUR[co],d=DARK[co],root=new T.Group(),b=new T.Group(),head=new T.Group();root.add(b);
 b.add(mesh(SP,f,[0,.5,-.12],[.36,.33,.52]));head.position.set(0,.86,.42);b.add(head);head.add(mesh(SP,f,0,[.43,.37,.38]),mesh(SP,WHT,[0,-.12,.27],[.2,.14,.16]),mesh(SP,PINK,[0,-.04,.42],[.055,.04,.04]));
 for(const s of[-1,1]){const e=ha===2?d:f;head.add(mesh(EAR,e,[s*.25,.36,-.02],0,[-.1,0,-s*.25]),mesh(EAR,PINK,[s*.25,.34,.05],[.6,.7,.6],[-.1,0,-s*.25]),mesh(SP,WHT,[s*.17,.05,.3],[.115,.135,.08]),mesh(SP,INK,[s*.165,.05,.355],[.07,.1,.05]),mesh(SP,WHT,[s*.145,.09,.4],[.025,.03,.015]))}
 if(ha===0){for(const z of[-.36,-.12,.12])b.add(mesh(new T.TorusGeometry(.335,.045,6,20,PI),d,[0,.5,z-.06],[1.08,1,1]));for(const x of[-.12,0,.12])head.add(mesh(SP,d,[x,.32,.12],[.035,.07,.13]))}
 else if(ha===1)b.add(mesh(SP,WHT,[0,.4,.18],[.25,.27,.28]));else if(ha===2)head.add(mesh(SP,d,[0,0,.17],[.32,.27,.23]));
 else for(let i=0;i<13;i++){const a=i/13*PI*2;head.add(mesh(SP,i%2?MANE:MANE2,[cos(a)*.42,sin(a)*.4,-.08],[.17,.17,.13]))}
 const legs=[];for(const z of[-.42,.2])for(const s of[-1,1]){const l=new T.Group();l.position.set(s*.2,.36,z);l.add(mesh(LEG,ha===2?d:f,[0,-.16,0]),mesh(SP,ha===1||ha===0?WHT:ha===2?d:f,[0,-.3,.04],[.12,.075,.15]));b.add(l);legs.push(l)}
 const tail=new T.Group();tail.position.set(0,.6,-.58);let at=tail;const seg=[];for(let i=0;i<5;i++){const s=new T.Group();s.add(mesh(SP,i>2&&(ha===2||ha===0)?d:i>3&&ha===1?WHT:f,[0,.1,0],[.09,.14,.09]));s.position.y=i?.19:0;at.add(s);seg.push(s);at=s}b.add(tail);
 const th=mesh(new T.CylinderGeometry(.3,.38,.42,18),mat('#dfe6ea',{metalness:.8,roughness:.25}),[0,.5,-.04]);head.add(th);th.visible=false;root.scale.setScalar(1.35);return{root,b,head,legs,seg,th,co,ha,h:0,ph:0,y:0,jump:0,sp:0}}
const all=new Map(),balls=new Map(),drop=v=>{scene.remove(v.root);v.lab.remove()};
export const clearKittens=()=>{all.forEach(drop);all.clear();balls.forEach(b=>scene.remove(b));balls.clear()};
export function drawKittens(P,trails,dt,t,{meId,menu,still}){const seen=new Set();
 for(const p of P){seen.add(p.id);let v=all.get(p.id);if(v&&(v.co!==p.co||v.ha!==p.ha)){drop(v);v=null}if(!v){v=kitten(p.co,p.ha);v.lab=makeLabel();v.h=p.h;v.x=p.x;v.z=p.z;v.y=6;scene.add(v.root);all.set(p.id,v)}
  const d=Math.hypot(p.x-v.x,p.z-v.z);v.sp=lerp(v.sp,still?0:d/max(dt,.001),ease(12,dt));if(d>4)v.y=5;v.x=p.x;v.z=p.z;v.h=angLerp(v.h,p.h,ease(16,dt));v.jump=lerp(v.jump,p.air?1:0,ease(p.air?16:11,dt));v.y=lerp(v.y,heightAt(p.x,p.z),ease(13,dt));
  const run=Math.min(1,v.sp/7);v.ph+=dt*(4+v.sp*2.1);const out=!!p.st;v.root.position.set(p.x,v.y+v.jump*1.35+abs(sin(v.ph))*.1*run,p.z);v.root.rotation.set(0,out?v.root.rotation.y+dt*13:v.h,0);v.root.scale.setScalar(lerp(v.root.scale.x,out?.001:1.35,ease(out?5:10,dt)));
  v.b.rotation.x=-v.jump*.25+sin(v.ph)*.06*run;v.head.rotation.z=.08*sin(t*2+p.id);v.legs.forEach((l,i)=>l.rotation.x=v.jump>.3?(i<2?.9:-.9):sin(v.ph+(i===0||i===3?0:PI))*.85*run);v.seg.forEach((s,i)=>{s.rotation.x=i?.22:-.75;s.rotation.z=sin(t*4+i*.7+p.id)*.2});v.th.visible=!!p.thim;
  if(p.nip&&random()<dt*30)puff(p.x,v.y+.6,p.z,1,random()<.5?'#5fd07a':'#c8f0a0',1,.13,.8);
  putLabel(v.lab,p,p.id===meId,menu||out,p.x,v.y+2.35+v.jump,p.z)}
 for(const[k,v]of all)if(!seen.has(k)){drop(v);all.delete(k)}
 const live=new Set();for(const r of trails){live.add(r.id);let b=balls.get(r.id);if(!b||b.co!==r.co){if(b)scene.remove(b);b=ballOf(COLS[r.co],.55);b.co=r.co;scene.add(b);balls.set(r.id,b)}const[x,z]=r.pts[0];b.position.set(x,.95,z);b.rotation.set(t*2,t*3,0)}for(const[k,b]of balls)if(!live.has(k)){scene.remove(b);balls.delete(k)}}
export const vacuumM=()=>{const g=new T.Group(),k=mat('#2c3140',{roughness:.35}),w=mat('#eef1f5',{roughness:.3});g.add(mesh(new T.CylinderGeometry(1.6,1.68,.6,36),w,[0,.45,0]),mesh(new T.CylinderGeometry(1.25,1.25,.08,36),k,[0,.78,0]),mesh(new T.CylinderGeometry(.3,.3,.3,20),mat('#ff3b2a',{emissive:'#ff1800',emissiveIntensity:.8}),[0,.9,-.4]));for(const s of[-1,1])g.add(mesh(SP,w,[s*.42,.84,.55],[.24,.08,.24]),mesh(SP,k,[s*.42,.9,.62],[.12,.05,.12]),mesh(new T.BoxGeometry(.5,.06,.12),mat('#ff3b2a'),[s*.45,.92,.3],0,[0,s*.45,0]));const br=new T.Group();for(let i=0;i<5;i++)br.add(mesh(new T.BoxGeometry(.06,.05,1),mat('#ffc21f'),0,0,[0,i*PI/5,0]));br.position.set(1.15,.2,1.1);g.add(br);g.br=br;return g};
export const pickM=k=>{const g=new T.Group();if(k===0){const m=mat('#4fc46a');for(const a of[-.7,0,.7])g.add(mesh(SP,m,[sin(a)*.32,.35+cos(a)*.12,0],[.17,.42,.08],[0,0,-a]));g.add(mesh(new T.CylinderGeometry(.05,.05,.6,8),mat('#2b8a45'),[0,-.1,0]))}else if(k===1)g.add(mesh(new T.CylinderGeometry(.3,.42,.75,20),mat('#dfe6ea',{metalness:.8,roughness:.25})),mesh(new T.TorusGeometry(.42,.06,8,24),mat('#ffc21f'),[0,-.36,0],0,[PI/2,0,0]));else{['#ef3b2d','#ffc21f','#1f8fe0','#25a866'].forEach((c,i)=>g.add(mesh(new T.BoxGeometry(.46,.24,.46),mat(c),[(i%2-.5)*.48,0,((i>>1)-.5)*.48])));g.rotation.x=.5}const o=new T.Group();o.add(g);o.scale.setScalar(1.5);return o};
