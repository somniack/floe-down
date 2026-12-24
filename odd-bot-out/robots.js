// Forty tin robots drawn as instanced parts sharing one jointed skeleton, plus the DJ.
import {T,scene,mat,SP} from '../shared/stage.js';
import {lerp,ease} from '../shared/util.js';
import {NB} from './world.js';
const{sin,cos,PI,abs,floor,max}=Math;
const MAX=NB+1,PAINT=['#fff0cf','#9fdccf','#f6a98c','#c9b6ee'].map(c=>new T.Color(c));
const root=new T.Group(),bone=(p,x,y,z)=>{const g=new T.Group();g.position.set(x,y,z);p.add(g);return g};
const body=bone(root,0,.62,0),head=bone(body,0,.86,0),arms=[-1,1].map(s=>bone(body,s*.43,.62,0)),legs=[-1,1].map(s=>bone(root,s*.19,.6,0)),key=bone(body,0,.4,-.32);
const paint=mat('#fff',{roughness:.45}),chrome=mat('#c9cfd8',{metalness:.55,roughness:.3}),dark=mat('#3a2438',{roughness:.5}),lamp=new T.MeshBasicMaterial({color:'#fff3b0'}),red=mat('#e8452c',{roughness:.4}),brass=mat('#e2a52f',{metalness:.4,roughness:.35});
const parts=[];const part=(b,g,m,p=[0,0,0],s=[1,1,1],r=[0,0,0])=>{const o=new T.Object3D();o.position.set(...p);o.scale.set(...s);o.rotation.set(...r);b.add(o);const i=new T.InstancedMesh(g,m,MAX);i.castShadow=m!==lamp;i.frustumCulled=false;if(m===paint)for(let k=0;k<MAX;k++)i.setColorAt(k,PAINT[k*7%4]);scene.add(i);parts.push([o,i])};
/* Tin-toy shapes: a slightly tapered can for a body, a bread-bin head. */
const BOX=new T.BoxGeometry(1,1,1),CAN=new T.CylinderGeometry(.5,.5,1,18),TAPER=new T.CylinderGeometry(.36,.43,.78,8).rotateY(PI/8),DOME=new T.SphereGeometry(.5,18,10,0,PI*2,0,PI/2);
part(body,TAPER,paint,[0,.4,0],[1,1,.82]);part(body,BOX,chrome,[0,.42,.31],[.42,.32,.08]);for(const x of[-.11,0,.11])part(body,SP,x?brass:red,[x,.47,.36],[.045,.045,.03]);part(body,BOX,dark,[0,.33,.355],[.3,.06,.02]);part(body,CAN,chrome,[0,.82,0],[.3,.1,.3]);
part(head,CAN,paint,[0,.18,0],[.66,.34,.6]);part(head,DOME,paint,[0,.34,0],[.66,.3,.6]);for(const s of[-1,1]){part(head,CAN,dark,[s*.14,.23,.27],[.2,.1,.2],[PI/2,0,0]);part(head,CAN,lamp,[s*.14,.23,.315],[.135,.04,.135],[PI/2,0,0]);part(head,CAN,chrome,[s*.35,.2,0],[.16,.08,.16],[0,0,PI/2])}part(head,BOX,dark,[0,.07,.285],[.26,.05,.05]);part(head,CAN,chrome,[0,.58,0],[.04,.24,.04]);part(head,SP,red,[0,.72,0],[.065,.065,.065]);
arms.forEach((a,i)=>{const s=i?1:-1;part(a,SP,chrome,[0,0,0],[.12,.12,.12]);part(a,CAN,paint,[s*.05,-.22,0],[.15,.38,.15]);part(a,SP,red,[s*.05,-.46,0],[.11,.11,.11])});
legs.forEach(l=>{part(l,CAN,chrome,[0,-.22,0],[.14,.4,.14]);part(l,BOX,paint,[0,-.5,.05],[.26,.16,.38])});
part(key,CAN,brass,[0,0,-.08],[.07,.22,.07],[PI/2,0,0]);for(const s of[-1,1])part(key,SP,brass,[s*.12,0,-.2],[.12,.09,.035]);
root.scale.setScalar(1.12);
const S=Array.from({length:MAX},()=>({x:0,z:0,sp:0,ph:0,fall:0,stop:0,beat:0}));
/* beat: time in beats. still: the DJ said freeze, so anyone standing holds the pose they were in. */
export function drawRobots(B,dj,dt,beat,still){const all=[...B,dj];all.forEach((b,i)=>{const v=S[i],d=Math.hypot(b.x-v.x,b.z-v.z),sp=d>2?0:d/max(dt,.001);v.x=b.x;v.z=b.z;v.sp=lerp(v.sp,sp,ease(10,dt));const run=Math.min(1,v.sp/3);v.ph+=dt*v.sp*3.1;v.stop=lerp(v.stop,run<.25?1:0,ease(9,dt));if(!still||run>.25)v.beat=beat;v.fall=lerp(v.fall,b.down?1:0,ease(b.down?9:6,dt));
  const t=v.beat*PI,q=v.stop*(1-v.fall),w=run*(1-v.fall),style=i===NB?3:i%3,hit=abs(sin(t));
  root.position.set(b.x,(b.y||0)+v.fall*.35,b.z);root.rotation.set(-v.fall*1.45,b.h+(style===0?sin(t)*.35*q:0),0);
  body.position.y=.62+hit*.09*q+abs(sin(v.ph))*.06*w;body.rotation.z=(style===1?sin(t)*.16:0)*q+sin(v.ph)*.07*w;body.rotation.y=style===2?sin(t)*.4*q:0;
  head.rotation.set(style===3?hit*.3:0,sin(t+i)*.25*q,style===1?-sin(t)*.2*q:0);
  const up=[[-.5-sin(t)*.9,-.5+sin(t)*.9],[-2.6*max(0,sin(t)),-2.6*max(0,-sin(t))],[-1.3,-1.3],[-1.1-hit*.5,-1.1+sin(t*2)*.3]][style];arms.forEach((a,s)=>{const k=s?1:-1;a.rotation.set(up[s]*q+sin(v.ph)*.7*w*k,0,(style===2?sin(t)*.5*q:0)+k*.12+k*v.fall*1.2)});
  legs.forEach((l,s)=>{const k=s?1:-1;l.rotation.x=sin(v.ph)*.65*w*-k+(style===2?sin(t)*.15*k*q:0);l.position.y=.6+(style===0?max(0,sin(t)*k)*.1*q:0)});key.rotation.z=(still&&run<.25?0:1)*(beat*.8+i);
  root.updateMatrixWorld(true);for(const[o,m]of parts)m.setMatrixAt(i,o.matrixWorld)});for(const[,m]of parts)m.instanceMatrix.needsUpdate=true}
