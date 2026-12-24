// Toy cars, plus how they lean, spin and leave dust.
import {T,scene,mat,mesh,SP,puff,makeLabel,putLabel} from '../shared/stage.js';
import {COLS,lerp,ease} from '../shared/util.js';
const{sin,cos,hypot,PI,random,min,abs}=Math;
export const CARS=['Hatch','Buggy','Pickup','Racer'];
const BODY=COLS.map(c=>mat(c,{roughness:.28,metalness:.1})),GLASS=mat('#1b2b3c',{roughness:.12,metalness:.3}),TYRE=mat('#22242a',{roughness:.9}),HUB=mat('#e9edf0',{metalness:.5,roughness:.3}),WHITE=mat('#ffffff',{roughness:.4}),
 LAMP=mat('#fff6cf',{emissive:'#ffe9a0',emissiveIntensity:1.2}),TAIL=mat('#ff2a1c',{emissive:'#ff1500',emissiveIntensity:.8}),DARK=mat('#33363d');
/* Side profile [forward, up] pulled out to a width, with soft edges like a die-cast toy. */
const side=(pts,w,b=.06)=>{const s=new T.Shape(pts.map(p=>new T.Vector2(...p))),g=new T.ExtrudeGeometry(s,{depth:w-b*2,bevelSize:b,bevelThickness:b,bevelSegments:3,steps:1});g.translate(0,0,-(w-b*2)/2);g.rotateY(-PI/2);return g};
const box=(w,h,d,b=.04)=>side([[-d/2+b,-h/2+b],[d/2-b,-h/2+b],[d/2-b,h/2-b],[-d/2+b,h/2-b]],w,b);
const WG=new T.CylinderGeometry(.22,.22,.2,18).rotateZ(PI/2),HG=new T.CylinderGeometry(.12,.12,.215,12).rotateZ(PI/2);
const KIND=[
 g=>{g.add(mesh(side([[-.72,.2],[.74,.2],[.76,.42],[.36,.52],[-.7,.56]],.9),g.m),mesh(side([[-.66,.52],[.34,.5],[.08,.84],[-.56,.86]],.76),GLASS),mesh(box(.72,.07,.6),g.m,[0,.9,-.24]),mesh(box(.16,.02,.62,.008),WHITE,[0,.945,-.24]))},
 g=>{g.add(mesh(side([[-.6,.26],[.72,.26],[.6,.42],[.1,.5],[-.6,.5]],.62),g.m),mesh(box(.5,.18,.3),DARK,[0,.56,-.1]));for(const x of[-.28,.28]){g.add(mesh(new T.TorusGeometry(.36,.04,8,18,PI),WHITE,[x,.48,-.12],0,[0,PI/2,0]))}g.add(mesh(box(.62,.05,.05,.015),WHITE,[0,.85,-.12]),mesh(SP,g.m,[0,.68,-.08],[.14,.15,.14]));g.big=1.25},
 g=>{g.add(mesh(side([[-.8,.24],[.78,.24],[.8,.5],[.4,.58],[-.8,.56]],.92),g.m),mesh(side([[-.08,.54],[.44,.54],[.26,.94],[-.06,.96]],.8),GLASS),mesh(box(.76,.07,.36),g.m,[0,1,.09]),mesh(box(.7,.04,.62,.01),DARK,[0,.62,-.44]));for(const x of[-.4,.4])g.add(mesh(box(.09,.15,.7,.02),g.m,[x,.67,-.43]));g.add(mesh(box(.88,.15,.08,.02),g.m,[0,.67,-.78]));g.big=1.12},
 g=>{g.add(mesh(side([[-.8,.2],[.95,.18],[.95,.26],[.2,.46],[-.8,.5]],.42),g.m),mesh(box(.86,.05,.2,.015),g.m,[0,.22,.88]),mesh(box(.86,.05,.24,.015),g.m,[0,.7,-.76]),mesh(box(.05,.24,.18,.015),DARK,[-.3,.58,-.76]),mesh(box(.05,.24,.18,.015),DARK,[.3,.58,-.76]),mesh(SP,WHITE,[0,.56,-.06],[.15,.16,.16]),mesh(SP,GLASS,[0,.58,.02],[.12,.08,.11]),mesh(box(.12,.02,.7,.006),WHITE,[0,.4,.42],0,[.22,0,0]))}];
function car(co,ha){const root=new T.Group(),b=new T.Group();b.m=BODY[co];KIND[ha](b);root.add(b);const ws=[];
 for(const z of[-.48,.5])for(const x of[-.44,.44]){const w=new T.Group(),r=new T.Group();r.add(mesh(WG,TYRE),mesh(HG,HUB));r.add(mesh(new T.BoxGeometry(.225,.05,.2),DARK));w.add(r);w.position.set(x,.2*(b.big||1),z);w.scale.setScalar(b.big||1);w.front=z>0;w.roll=r;root.add(w);ws.push(w)}
 const o=ha===3?.3:.28;for(const s of[-1,1]){b.add(mesh(SP,LAMP,[s*o,ha===3?.25:.4,ha===3?.98:.79],[.08,.07,.04]),mesh(SP,TAIL,[s*o,.42,ha===1?-.64:-.8],[.08,.05,.04]))}
 const beam=new T.Mesh(new T.ConeGeometry(1.5,5,20,1,true).rotateX(-PI/2).translate(0,0,3.2),new T.MeshBasicMaterial({color:'#ffe7a3',transparent:true,opacity:.06,depthWrite:false,side:2,blending:T.AdditiveBlending}));beam.position.set(0,.35,.8);beam.scale.set(1,.28,1);root.add(beam);
 root.scale.setScalar(1.12);return{root,b,ws,beam,co,ha,yaw:0,pitch:0,roll:0,ph:0,lh:0}}
const cars=new Map(),drop=v=>{scene.remove(v.root);v.lab.remove()};
export const clearCars=()=>{cars.forEach(drop);cars.clear()};
const mark=new T.Mesh(new T.ConeGeometry(.3,.5,4).rotateX(PI),new T.MeshBasicMaterial({color:'#ffffff'}));scene.add(mark);
/* who: {meId,menu,night,dust,steer,chase} */
export function drawCars(P,dt,t,{meId,menu,night,dust,steer,chase}){const seen=new Set();mark.visible=false;
 for(const p of P){seen.add(p.id);let v=cars.get(p.id);if(v&&(v.co!==p.co||v.ha!==p.ha)){drop(v);v=null}if(!v){v=car(p.co,p.ha);v.lab=makeLabel();v.lh=p.h;scene.add(v.root);cars.set(p.id,v)}
  const sp=p.vx*sin(p.h)+p.vz*cos(p.h),mine=p.id===meId,turn=dt?Math.atan2(sin(p.h-v.lh),cos(p.h-v.lh))/dt:0;v.lh=p.h;
  v.yaw=p.spin>0?v.yaw+dt*15:lerp(v.yaw,0,ease(20,dt));if(p.spin<=0&&v.yaw>PI*2)v.yaw%=PI*2;
  v.root.position.set(p.x,p.y,p.z);v.root.rotation.set(0,p.h+v.yaw,0);v.pitch=lerp(v.pitch,p.st?.7:p.air?-(p.vy||0)*.06:0,ease(9,dt));v.root.rotateX(v.pitch);
  v.roll=lerp(v.roll,min(.16,abs(turn)*.05)*Math.sign(turn)*min(1,abs(sp)/8),ease(10,dt));v.b.rotation.z=v.roll;v.b.position.y=.012*sin(t*60+p.id)*min(1,abs(sp)/6);
  v.ph+=sp*dt/.24;for(const w of v.ws){w.roll.rotation.x=v.ph;if(w.front)w.rotation.y=lerp(w.rotation.y,mine&&!menu?-steer*.45:Math.max(-.45,min(.45,turn*.16)),ease(14,dt))}
  v.root.visible=!(p.ghost&&sin(t*28)>.35);v.beam.visible=night;
  const bx=p.x-sin(p.h)*1,bz=p.z-cos(p.h)*1;if(p.turbo&&random()<dt*70)puff(bx,p.y+.35,bz,1,random()<.5?'#ff7a1a':'#ffd23f',1,.2,.6);else if((p.drift||p.spin>0)&&!p.air&&!p.st&&random()<dt*45)puff(bx,.1,bz,1,dust,1,.15,.5);
  putLabel(v.lab,p,mine,menu||!!p.st,p.x,p.y+1.7,p.z);if(mine&&!menu&&!p.st){mark.visible=!chase;mark.position.set(p.x,p.y+1.6+.12*sin(t*5),p.z);mark.rotation.y=t*2;v.lab.style.display='none'}}
 for(const[k,v]of cars)if(!seen.has(k)){drop(v);cars.delete(k)}}
