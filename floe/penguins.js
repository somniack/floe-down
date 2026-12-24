// Penguin and pickup models, and how penguins move and pose.
import {T,scene,mat,mesh,calm,SP,puff,makeLabel,putLabel} from '../shared/stage.js';
import {lerp,COLS} from '../shared/util.js';
const{sin,cos,hypot,min,max,abs,PI,floor,round,exp,atan2,random}=Math;
/* penguins */
const WHT=mat('#ffffff'),ORG=mat('#ff9a1f'),INK=mat('#0b2a36',{roughness:.35}),GLD=mat('#ffcf33',{metalness:.3,roughness:.35}),CRM=mat('#fff3dc'),RING=mat('#ff5a4a');
const COLM=COLS.map(c=>mat(c,{roughness:.6}));
const hatOf=(k,cm)=>{const g=new T.Group();if(k===0){g.add(mesh(new T.SphereGeometry(.345,20,10,0,6.3,0,PI/2),INK,[0,0,0],[1,.95,1]),mesh(new T.TorusGeometry(.325,.075,8,22),WHT,[0,.02,0],0,[PI/2,0,0]),mesh(SP,WHT,[0,.37,0],[.12,.12,.12]))}
 else if(k===1){g.add(mesh(new T.ConeGeometry(.24,.62,18),GLD,[0,.32,0]),mesh(SP,RING,[0,.65,0],[.09,.09,.09]))}
 else if(k===2){g.add(mesh(new T.CylinderGeometry(.42,.42,.05,22),INK,[0,.08,0]),mesh(new T.CylinderGeometry(.27,.24,.46,22),INK,[0,.32,0]),mesh(new T.CylinderGeometry(.262,.258,.1,22),RING,[0,.17,0]))}
 else{g.add(mesh(new T.SphereGeometry(.35,20,10,0,6.3,0,PI/2),mat('#8fa3ad',{metalness:.5,roughness:.4})));for(const s of[-1,1])g.add(mesh(new T.ConeGeometry(.1,.42,10),CRM,[s*.42,.2,0],0,[0,0,-s*.45]))}return g};
function penguin(co,ha){const root=new T.Group(),b=new T.Group(),cm=COLM[co];root.add(b);
 b.add(mesh(SP,cm,[0,.68,0],[.5,.64,.47]),mesh(SP,WHT,[0,.62,.115],[.4,.54,.4]),mesh(SP,cm,[0,1.27,.02],[.35,.33,.34]),mesh(SP,cm,[0,.32,-.42],[.16,.08,.2]));
 for(const s of[-1,1]){b.add(mesh(SP,WHT,[s*.125,1.24,.17],[.17,.19,.19]),mesh(SP,INK,[s*.135,1.31,.335],[.052,.068,.035]),mesh(SP,WHT,[s*.12,1.335,.366],[.017,.02,.012]))}
 b.add(mesh(new T.ConeGeometry(.105,.26,12),ORG,[0,1.2,.42],[1.15,1,.75],[PI/2,0,0]));
 const fl=[],ft=[];for(const s of[-1,1]){const f=new T.Group();f.position.set(s*.44,.95,0);f.add(mesh(SP,cm,[s*.05,-.27,0],[.075,.33,.17]));b.add(f);fl.push(f);const e=mesh(SP,ORG,[s*.2,.06,.14],[.16,.06,.23]);root.add(e);ft.push(e)}
 const hat=hatOf(ha,cm);hat.position.set(0,1.42,-.02);hat.rotation.x=-.1;b.add(hat);
 const ring=mesh(new T.TorusGeometry(.62,.2,12,26),RING,[0,.42,0],0,[PI/2,0,0]);ring.visible=false;root.add(ring);
 const crown=new T.Group();crown.add(mesh(new T.CylinderGeometry(.2,.18,.13,14,1,true),mat('#ffcf33',{side:2,metalness:.3,roughness:.35})));for(let i=0;i<5;i++)crown.add(mesh(new T.ConeGeometry(.055,.16,6),GLD,[cos(i*1.257)*.19,.13,sin(i*1.257)*.19]));crown.visible=false;root.add(crown);
 return{root,b,fl,ft,ring,crown,co,ha,pitch:0,w:0,sq:0}}
const pv=new Map();
function gone(v){scene.remove(v.root||v);v.lab?.remove()}
export function clearPenguins(){for(const v of pv.values())gone(v);pv.clear()}
const marker=new T.Mesh(new T.RingGeometry(.72,.86,36).rotateX(-PI/2),new T.MeshBasicMaterial({color:'#07323f',transparent:true,opacity:.85,depthWrite:false}));scene.add(marker);
const chg=new T.Mesh(new T.BufferGeometry(),new T.MeshBasicMaterial({color:'#f0392b',side:2,transparent:true,depthWrite:false}));scene.add(chg);
const arrow=new T.Shape([[-.17,.95],[.17,.95],[.17,2],[.42,2],[0,2.6],[-.42,2],[-.17,2]].map(a=>new T.Vector2(...a)));chg.geometry=new T.ShapeGeometry(arrow).rotateX(PI/2);
/* who: {meId,menu,inp} */
export function drawPenguins(V,dt,t,{meId,menu,inp}){const seen=new Set(),top=max(1,...V.P.map(p=>p.score));
 for(const p of V.P){seen.add(p.id);let v=pv.get(p.id);if(v&&(v.co!==p.co||v.ha!==p.ha)){gone(v);v=null}
  if(!v){v=penguin(p.co,p.ha);v.lab=makeLabel();scene.add(v.root);pv.set(p.id,v)}
  const sp=hypot(p.vx,p.vz),sw=p.st===2,sl=p.slide&&!p.st;v.root.position.set(p.x,p.y,p.z);v.root.rotation.y=p.h;v.root.scale.setScalar(p.size);
  v.pitch=lerp(v.pitch,sl?1.38:p.st===1?-.7:0,1-exp(-16*dt));v.w+=dt*sp*2.6;v.sq=lerp(v.sq,p.c,1-exp(-20*dt));
  const wob=sl||sw?0:min(1,sp/4),sh=calm?0:p.c*.03*sin(t*70);
  v.b.rotation.set(v.pitch-(p.c*.35)+(p.stun?.25*sin(t*22):0),0,wob*.2*sin(v.w));v.b.position.set(sh,sw?-.72+.09*sin(t*2+p.id):v.pitch>0?v.pitch*.27:abs(sin(v.w))*wob*.09,sl?-.5*v.pitch:0);
  v.b.scale.set(1+v.sq*.16,1-v.sq*.22,1+v.sq*.16);
  const fa=sw?.9+.25*sin(t*4):sl?1.1:p.st===1||p.stun?1.9+.7*sin(t*32):.28+wob*.25+p.c*.9;v.fl[0].rotation.z=-fa;v.fl[1].rotation.z=fa;
  v.ft.forEach((f,i)=>{f.visible=!sw&&!sl;f.position.y=.06+max(0,sin(v.w+i*PI))*.14*wob});
  v.ring.visible=sw;v.ring.position.y=-.3+.09*sin(t*2+p.id);v.crown.visible=p.score>0&&p.score===top&&!p.st&&!sl&&V.ph!=='lobby';if(v.crown.visible){v.crown.position.y=2.3+.06*sin(t*3);v.crown.rotation.y=t*1.5}
  if(p.hot&&!p.st&&random()<dt*50)puff(p.x,.5,p.z,1,'#ff7a1a',1.4,.16);if(sl&&random()<dt*70)puff(p.x-sin(p.h)*.5,.1,p.z-cos(p.h)*.5,1,'#ffffff',1.2,.14);
  const mine=p.id===meId;putLabel(v.lab,p,mine,menu||p.st===1,p.x,p.y+(sw?1.5:sl?1.5:2.15)*p.size,p.z);
  if(mine){marker.visible=!p.st&&!menu;marker.position.set(p.x,.03,p.z);marker.scale.setScalar(p.size);marker.material.color.set(COLS[p.co]);chg.visible=p.c>0&&p.st!==1;chg.position.set(p.x,sw?.3:.05,p.z);const m=hypot(inp.x,inp.z);chg.rotation.y=!sw&&m>.2?atan2(inp.x,inp.z):p.h;chg.scale.set(1,1,.5+p.c*1.1)}}
 if(!seen.has(meId))marker.visible=chg.visible=false;
 for(const[k,v]of pv)if(!seen.has(k)){gone(v);pv.delete(k)}}
export function fishM(){const g=new T.Group(),m=mat('#ff6f91');g.add(mesh(SP,m,[0,0,0],[.2,.24,.42]),mesh(new T.ConeGeometry(.24,.32,4),m,[0,0,-.5],[.35,1,1],[PI/2,0,0]),mesh(SP,WHT,[.15,.07,.22],[.07,.07,.07]),mesh(SP,WHT,[-.15,.07,.22],[.07,.07,.07]),mesh(SP,INK,[.2,.07,.24],[.035,.035,.035]),mesh(SP,INK,[-.2,.07,.24],[.035,.035,.035]));return g}
export function chiliM(){const g=new T.Group(),c=new T.QuadraticBezierCurve3(new T.Vector3(0,.42,0),new T.Vector3(.12,-.1,0),new T.Vector3(-.28,-.5,0)),m=mat('#e3170a',{roughness:.3});for(let i=0;i<9;i++){const q=c.getPoint(i/8),r=.2*(1-i/10);g.add(mesh(SP,m,q.toArray(),[r,r*1.1,r]))}g.add(mesh(new T.CylinderGeometry(.03,.05,.24,8),COLM[4],[0,.62,0]));return g}
export function bombM(){const g=new T.Group();g.add(mesh(SP,INK,[0,0,0],[.36,.36,.36]),mesh(new T.CylinderGeometry(.1,.1,.12,12),INK,[0,.37,0]),mesh(new T.CylinderGeometry(.025,.025,.2,6),CRM,[.03,.5,0],0,[0,0,-.3]),mesh(SP,GLD,[.07,.62,0],[.07,.07,.07]));return g}
