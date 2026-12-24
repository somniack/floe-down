// Hamsters in glass balls, their trails, and the dots that show where a shot will go.
import {T,scene,mat,mesh,SP,O,C,makeLabel,putLabel} from '../shared/stage.js';
import {COLS,lerp,angLerp,ease} from '../shared/util.js';
import {RB,REST,FLY,IN,LOST} from './world.js';
const{sin,cos,PI,hypot,max,min,abs}=Math;
export const COATS=['Golden','Grey','Panda','Cream'];
const FUR=['#e39a4a','#8f97a8','#fffaf0','#f7dfb4'].map(c=>mat(c,{roughness:.9})),EAR=['#e39a4a','#8f97a8','#2a2438','#f7dfb4'].map(c=>mat(c,{roughness:.9})),WHT=mat('#fffaf0'),INK=mat('#1a1220',{roughness:.2}),PNK=mat('#ff9db0'),SHINE=new T.MeshBasicMaterial({color:'#fff',transparent:true,opacity:.75});
function hamster(co,ha){const root=new T.Group(),h=new T.Group(),ball=new T.Group(),f=FUR[ha],e=EAR[ha],k=mat(COLS[co],{roughness:.4});root.add(h,ball);
 h.add(mesh(SP,f,[0,-.13,0],[.3,.27,.26]),mesh(SP,WHT,[0,-.15,.1],[.2,.2,.19]),mesh(SP,f,[0,.13,.05],[.27,.23,.24]),mesh(SP,WHT,[-.11,.06,.2],[.12,.1,.1]),mesh(SP,WHT,[.11,.06,.2],[.12,.1,.1]),mesh(SP,PNK,[0,.12,.3],[.04,.03,.03]),mesh(new T.TorusGeometry(.2,.065,8,20).rotateX(PI/2),k,[0,-.03,.03]));
 for(const s of[-1,1]){h.add(mesh(SP,e,[s*.19,.32,0],[.1,.1,.05]),mesh(SP,PNK,[s*.19,.32,.035],[.06,.06,.03]),mesh(SP,INK,[s*.105,.18,.255],[.042,.055,.03]),mesh(SP,PNK,[s*.13,-.38,.1],[.08,.05,.11]),mesh(SP,PNK,[s*.17,-.1,.26],[.045,.045,.045]));if(ha===2)h.add(mesh(SP,e,[s*.11,.17,.2],[.08,.09,.06]))}
 const glass=new T.Mesh(SP,new T.MeshStandardMaterial({color:COLS[co],transparent:true,opacity:.2,roughness:.05,metalness:.1,depthWrite:false}));glass.scale.setScalar(.56);ball.add(glass);ball.add(mesh(new T.TorusGeometry(.55,.045,8,44),k));for(const a of[.5,2.6,4.7])ball.add(mesh(SP,k,[cos(a)*.55,sin(a)*.55,0],[.085,.085,.085]));const sh=new T.Mesh(SP,SHINE);sh.position.set(-.24,.3,.42);sh.scale.set(.1,.06,.03);root.add(sh);return{root,h,ball,co,ha,up:0,s:1,tr:[]}}
/* Names sit just past the hamster, pushed up or down the screen so they never cover it. */
const tag=(p,port)=>{let x=0,y=0,s=1;if(p.st===REST){const up=port?cos(p.a):-sin(p.a);s=up<-.5?-1:1;x=cos(p.a)*.6;y=-sin(p.a)*.6}return port?[p.x+x+s*1.05,-p.z+y]:[p.x+x,-p.z+y+s*1.05]};
const all=new Map(),drop=v=>{scene.remove(v.root,v.cone);v.lab.remove()};export const clearAll=()=>{all.forEach(drop);all.clear()};
const NT=8*26,trail=new T.InstancedMesh(new T.SphereGeometry(1,8,6),new T.MeshBasicMaterial({transparent:true,opacity:.7}),NT);trail.frustumCulled=false;trail.setColorAt(0,C.set('#fff'));scene.add(trail);
export function drawHamsters(P,dt,t,{meId,menu,still,port}){const seen=new Set();let n=0;for(const p of P){seen.add(p.id);let v=all.get(p.id);if(v&&(v.co!==p.co||v.ha!==p.ha)){drop(v);v=null}if(!v){v=hamster(p.co,p.ha);v.lab=makeLabel();v.cone=mesh(new T.ConeGeometry(.17,.5,10),new T.MeshBasicMaterial({color:COLS[p.co]}));v.cone.castShadow=false;v.x=p.x;v.z=p.z;scene.add(v.root,v.cone);all.set(p.id,v)}
  const dx=p.x-v.x,dz=p.z-v.z,d=hypot(dx,dz);v.x=p.x;v.z=p.z;const fly=p.st===FLY,mine=p.id===meId;v.root.position.set(p.x,-p.z,0);
  /* Perched hamsters stand up from their planet; flying ones run head over heels. */
  if(p.st===REST){v.up=angLerp(v.up,-p.a-PI/2,ease(14,dt));v.h.rotation.set(0,sin(t*1.3+p.id)*.35,v.up);const q=p.pow||0;v.h.scale.set(1+q*.18,1-q*.22,1+q*.1);v.h.position.set(-cos(p.a)*0,0,0);v.ball.rotation.z=v.up}else{v.h.scale.setScalar(1);if(d<3)v.ball.rotation.z-=d*1.6*(dx<0?-1:1);v.h.rotation.z+=dt*(fly?5:9);v.h.rotation.y=.3;v.up=v.h.rotation.z}
  v.s=lerp(v.s,p.st===IN||p.st===LOST?.001:1.21,ease(p.st===IN?7:12,dt));v.root.scale.setScalar(v.s);
  if(fly&&d>.02&&d<3)v.tr.push([p.x,p.z]);if(v.tr.length>26||!fly&&v.tr.length)v.tr.shift();v.tr.forEach(([x,z],i)=>{if(n>=NT)return;O.position.set(x,-z,-.3);O.scale.setScalar(.05+.2*i/26);O.updateMatrix();trail.setMatrixAt(n,O.matrix);trail.setColorAt(n++,C.set(COLS[p.co]))});
  const show=p.st===REST&&!mine&&!menu&&!still;v.cone.visible=show;if(show){const r=1+.8*(p.pow||0);v.cone.position.set(p.x+cos(p.h)*r,-p.z-sin(p.h)*r,.2);v.cone.rotation.z=-p.h-PI/2}
  putLabel(v.lab,p,mine,menu||p.st>1,...tag(p,port),.6);if(v.lab.style.display!=='none')v.lab.style.transform+=' translateY(50%)'}O.scale.setScalar(1);trail.count=n;trail.instanceMatrix.needsUpdate=true;trail.instanceColor.needsUpdate=true;for(const[k,v]of all)if(!seen.has(k)){drop(v);all.delete(k)}}
/* aiming dots */
const ND=24,aimM=new T.InstancedMesh(new T.SphereGeometry(1,10,8),new T.MeshBasicMaterial(),ND),lo=new T.Color('#fffaf0'),hi=new T.Color('#ff4f6d');aimM.frustumCulled=false;aimM.setColorAt(0,lo);scene.add(aimM);
/* path: [x,z,x,z,..] from trial(); null hides them */
export function drawAim(path,pow,t){let n=0;if(path){const L=path.length/2;for(let i=0;i<ND;i++){const k=Math.floor((i+(t*3%1))/ND*L);if(k>=L)break;O.position.set(path[k*2],-path[k*2+1],.3);O.scale.setScalar(.19-.11*i/ND);O.updateMatrix();aimM.setMatrixAt(n,O.matrix);aimM.setColorAt(n++,C.copy(lo).lerp(hi,pow))}}O.scale.setScalar(1);aimM.count=n;aimM.instanceMatrix.needsUpdate=true;aimM.instanceColor.needsUpdate=true}
