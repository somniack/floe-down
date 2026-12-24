// The world on the tortoise's back: sky, tortoise, lawn, the eight plots and the little gardeners.
import {T,scene,cam,hemi,sun,merge,canvasTex,puff,calm,makeLabel,putLabel,R} from '../shared/stage.js';
import {inked} from '../shared/toon.js';
import {COLS,lerp,ease,angLerp} from '../shared/util.js';
import {thing} from './things.js';
const{sin,cos,PI,min,max,atan2,hypot,abs,random}=Math,TAU=PI*2;
cam.fov=11;cam.near=20;cam.updateProjectionMatrix();sun.castShadow=false;R.shadowMap.enabled=false;hemi.color.set('#ffffff');hemi.groundColor.set('#cbbd9a');hemi.intensity=1.35;sun.color.set('#fff6dc');sun.intensity=2.3;sun.position.set(-9,16,12);
scene.background=canvasTex(8,512,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#7cc8f6');g.addColorStop(.5,'#c9e8ee');g.addColorStop(.62,'#efe2a8');g.addColorStop(1,'#e2c35e');x.fillStyle=g;x.fillRect(0,0,w,h)});
const S=new T.SphereGeometry(1,24,16),cyl=(a,b,h,n=40)=>new T.CylinderGeometry(a,b,h,n);
/* Where each thing grows: x, z. */
export const SPOT=[[3.1,-3],[0,-1.7],[-1.9,3.5],[.6,1.3],[-4.3,.4],[-3,-3.3],[2.6,3.7],[4.7,.5]];
const SK='#8fae5a',SK2='#7a9a48',SH='#b27a42',SH2='#8f5d30',world=new T.Group();scene.add(world);
world.add(inked(merge([[cyl(6.7,6.6,.35),'#93cf55',[0,-.18,0]],[cyl(6.55,6.2,.55),'#c08a4c',[0,-.6,0]],[cyl(6.2,5.7,.5),'#9c6a38',[0,-1.1,0]],...[[-4,1.8],[3.9,-1.6],[1,-4.6],[-.9,1],[4.6,2.6],[-2.6,-.9]].map(([x,z])=>[cyl(.7,.7,.02,18),'#a6dc66',[x,.005,z],[1,1,.7]])]),.06));
const shell=[[S,SH,[0,-2.2,0],[7.3,1.9,6.9]],[cyl(7.25,7,.4),SH2,[0,-2.3,0],[1,1,.95]]];for(let i=0;i<13;i++){const a=i/13*TAU;shell.push([S,i%2?'#c9935a':'#a36c38',[cos(a)*6.6,-1.55,sin(a)*6.25],[1.15,.62,.6],[0,-a+PI/2,0]])}world.add(inked(merge(shell),.06));
const legs=[[4.6,4.1],[-4.6,4.1],[4.4,-4],[-4.6,-4]].map(([x,z],i)=>{const g=inked(merge([[S,i<2?SK:SK2,[0,-.7,0],[1.15,1.25,1.05]],...[-.5,0,.5].map(k=>[S,'#f1e6b8',[k+.25,-1.68,.72],[.24,.2,.2]])]),.055);g.position.set(x,-2.55,z);world.add(g);return g});
const tail=inked(merge([[new T.ConeGeometry(.55,1.9,12),SK2,[0,0,0],[1,1,1],[0,0,PI/2]]]),.055);tail.position.set(-7.7,-2.5,1);world.add(tail);
const head=new T.Group(),skull=inked(merge([[S,SK,[0,0,0],[1.35,1.2,1.2]],[S,SK,[.85,-.32,.1],[.95,.72,.92]],[S,'#a5c26c',[.2,.75,.2],[.7,.4,.6]],[S,SK,[-1.5,-.5,-.1],[1.6,.75,.75]],[S,'#1c1712',[1.72,-.12,.38],[.06,.09,.05]],[new T.TorusGeometry(.5,.045,6,18,PI*.7),'#1c1712',[1.05,-.42,.93],[1,.6,1],[0,.35,PI*1.15]]]),.055),eye=inked(merge([[S,'#fffdf2',[0,0,0],[.3,.36,.16]],[S,'#1c1712',[.08,-.02,.12],[.14,.2,.08]]]),.045),lid=inked(merge([[S,SK2,[0,0,0],[.36,.42,.22]]]),.04);eye.position.set(.5,.28,1.08);lid.position.set(.5,.28,1.13);head.add(skull,eye,lid);world.add(head);
const shade=new T.Mesh(new T.CircleGeometry(1,48).rotateX(-PI/2),new T.MeshBasicMaterial({color:'#b9973c',transparent:true,opacity:.45}));shade.scale.set(9.2,1,7.6);shade.position.set(.4,-4.6,.6);scene.add(shade);
const bits=Array.from({length:16},(_,i)=>{const g=inked(merge(i%3?[[S,'#cdb06a',[0,.1,0],[.3,.2,.25]],[S,'#b99a55',[.32,.06,.1],[.16,.12,.14]]]:[-1,0,1].map(a=>[new T.ConeGeometry(.09,.75,6),'#8fae3e',[a*.13,.3,0],[1,1,1],[0,0,-a*.35]])),.04);g.position.set(-22+i*2.9,-4.6,i%2?9+(i*37%6):-1-(i*53%4));scene.add(g);return g});
let walk=0,wt=0,wake=0;
/* grown runs 0 to 1. When everything is grown the tortoise gets up and goes for a walk. */
export function drawIsle(grown,up,dt,t){walk=lerp(walk,up?1:0,ease(1.6,dt));wt+=dt*walk;wake=lerp(wake,up?1:grown>.55?.35:0,ease(2,dt));const st=wt*3.4,q=calm?.3:1;
 world.position.y=lerp(-.75,.25,walk)+sin(st*2)*.1*walk*q+(1-walk)*sin(t*1.2)*.05*q;world.rotation.z=sin(st)*.012*walk*q;legs.forEach((l,i)=>{const p=st+(i%3?0:PI);l.position.y=-2.55-(world.position.y-.25)*.6+max(0,cos(p))*.45*walk;l.position.x=[4.6,-4.6,4.4,-4.6][i]+sin(p)*.7*walk;l.scale.y=lerp(.72,1,walk)});
 head.position.set(lerp(7.4,8.3,wake),lerp(-3.05,-1.35,walk)+sin(t*1.2-.5)*.07+sin(st*2)*.08*walk,3.1);head.rotation.z=lerp(-.1,.12,walk)+sin(st)*.04*walk;const blink=sin(t*.9)>.985?1:0;lid.scale.y=max(.01,1-max(wake*1.6,0))||.01;if(blink)lid.scale.y=1;lid.visible=lid.scale.y>.05;tail.rotation.y=sin(t*(1+walk*6))*.2;
 for(const b of bits){b.position.x-=dt*walk*4.2;if(b.position.x<-23)b.position.x+=46.4}}
/* A plot's thing at world height, for labels and sparks. */
const TALL=[[.7,1.5,2.4,3.2,4.7],[3.4,3.9,4.2,4.7,5.3],[.5,.6,1.3,1.6,2.4],[1.1,1.3,1.6,2,4],[1.2,1.6,2.1,4.2,5.2],[.6,1.2,1.4,3.1,3.4],[.5,.8,1.2,1.4,4],[1,1.2,2,2.9,4.6]];
export const top=(i,l)=>[SPOT[i][0],(l?TALL[i][l-1]*1.05:.3)+world.position.y,SPOT[i][1]],mid=(i,l)=>{const p=top(i,l);p[1]=i===1?p[1]-.6:lerp(world.position.y,p[1],.5);return p};
const holes=SPOT.map(([x,z],i)=>{const m=inked(merge([[cyl(.55,.6,.08,22),'#b98a4d',[0,.02,0],[1,1,.8]],[cyl(.32,.32,.08,18),'#8a5f30',[0,.045,0],[1,1,.8]]]),.035);m.position.set(x,0,i===1?z+.2:z);world.add(m);return m});
const now=SPOT.map(()=>({l:0,g:null,s:0,v:0}));
/* Show levels lv; a thing that changes level pops in with a bounce. */
export function drawThings(lv,dt,t,aim){for(let i=0;i<8;i++){const n=now[i];if(n.l!==lv[i]){if(n.g)world.remove(n.g);n.g=lv[i]?thing(i,lv[i]):null;if(n.g){n.g.position.set(SPOT[i][0],0,SPOT[i][1]);world.add(n.g)}n.s=n.l&&lv[i]?.7:.15;n.v=4;n.l=lv[i]}holes[i].visible=!lv[i];holes[i].scale.setScalar(aim===i?1.25+sin(t*8)*.12:1);if(!n.g)continue;
  const h=min(dt,.033);n.v+=(1-n.s)*230*h;n.v*=1-10*h;n.s+=n.v*h;const s=max(.05,n.s);n.g.scale.set(1.05*(2-min(1.7,s)),1.05*s,1.05*(2-min(1.7,s)));
  if(n.g.fly){const a=t*.8;n.g.position.set(cos(a)*4.6,4.3+sin(t*1.7)*.35,sin(a)*3.4);n.g.rotation.y=-a-PI/2}n.g.tick(t+i*1.3)}}
export const clearThings=()=>{for(const n of now){if(n.g)world.remove(n.g);n.g=null;n.l=0}};

/* ---------- gardeners: a bean, two legs and a hat ---------- */
export const HATS=['Straw hat','Bucket','Leaf','Tea cosy'];
const HAT=[[[cyl(.34,.36,.05,20),'#f0cf6a',[0,.72,0]],[cyl(.17,.2,.2,18),'#f0cf6a',[0,.82,0]],[cyl(.205,.21,.06,18),'#d9573f',[0,.76,0]]],[[cyl(.25,.18,.3,18),'#a9b6c4',[0,.84,0]],[cyl(.27,.27,.05,18),'#8794a5',[0,.71,0]]],[[cyl(.02,.03,.2,8),'#4f9f38',[0,.84,0]],[S,'#7cc142',[.15,.98,0],[.2,.07,.11],[0,0,.5]],[S,'#a6d84f',[-.13,.95,0],[.16,.06,.09],[0,0,-.5]]],[[S,'#8f6fd8',[0,.72,0],[.24,.2,.24]],[cyl(.25,.25,.08,18),'#fff3da',[0,.68,0]],[S,'#fff3da',[0,.95,0],[.09,.09,.09]]]];
const bodies={},leg=merge([[S,'#1c1712',[0,-.07,.03],[.075,.09,.11]]]),body=(co,ha)=>bodies[co+'.'+ha]??=merge([[S,COLS[co],[0,.42,0],[.25,.36,.23]],...[-1,1].flatMap(a=>[[S,'#1c1712',[a*.085,.5,.215],[.035,.055,.02]],[S,COLS[co],[a*.27,.36,.03],[.07,.14,.07],[0,0,a*.5]]]),...HAT[ha]]);
const all=new Map(),gone=v=>{world.remove(v.root);v.lab.remove()};export const clearFolk=()=>{all.forEach(gone);all.clear()};
/* goal(p) gives the plot a gardener is keen on, or -1 to potter about. */
export function drawFolk(P,dt,t,{meId,menu,goal,cheer}){const seen=new Set();P.forEach((p,n)=>{seen.add(p.id);let v=all.get(p.id);if(v&&(v.co!==p.co||v.ha!==p.ha)){gone(v);v=null}
  if(!v){const root=new T.Group(),b=inked(body(p.co,p.ha),.032),l=[-1,1].map(a=>{const m=inked(leg,.02);m.position.set(a*.1,.12,0);root.add(m);return m});root.add(b);root.scale.setScalar(1.25);world.add(root);const a=random()*TAU;v={root,b,l,lab:makeLabel(),co:p.co,ha:p.ha,x:cos(a)*2.4,z:sin(a)*2+1.5,h:0,s:0,gx:0,gz:2,w:0};all.set(p.id,v)}
  const g=goal(p);if(g>=0){const a=.5+(n-(P.length-1)/2)*.42,r=1.45+(n%2)*.4;v.gx=SPOT[g][0]*.86+sin(a)*r;v.gz=SPOT[g][1]*.86+cos(a)*r;v.w=2}else if((v.w-=dt)<0){v.w=2+random()*4;const a=random()*TAU,r=2+random()*3.4;v.gx=cos(a)*r;v.gz=sin(a)*r}
  const dx=v.gx-v.x,dz=v.gz-v.z,d=hypot(dx,dz),sp=min(d*5,g>=0?6.5:1.7);v.s=lerp(v.s,d>.08?sp:0,ease(12,dt));if(d>.03){v.x+=dx/d*min(d,v.s*dt);v.z+=dz/d*min(d,v.s*dt)}v.h=angLerp(v.h,v.s>.4?atan2(dx,dz):g>=0?atan2(SPOT[g][0]-v.x,SPOT[g][1]-v.z)*.35:.3,ease(9,dt));
  const st=t*(6+v.s*2)+n,run=min(1,v.s/1.5),hop=cheer?abs(sin(t*7+n*1.3))*.45:0;v.root.position.set(v.x,hop,v.z);v.root.rotation.y=v.h;v.b.position.y=abs(sin(st))*.07*run+(1-run)*sin(t*3+n)*.012;v.b.rotation.z=sin(st)*.09*run;v.l.forEach((m,i)=>{m.position.z=sin(st+i*PI)*.13*run;m.position.y=.12+max(0,cos(st+i*PI))*.09*run});
  putLabel(v.lab,p,p.id===meId,menu,v.x,world.position.y+1.55+hop,v.z)});for(const[k,v]of all)if(!seen.has(k)){gone(v);all.delete(k)}}

/* ---------- sparks: help and harm fly from one thing to another ---------- */
const orbs=Array.from({length:6},()=>{const g=inked(merge([[S,'#fff6b0',[0,0,0],[.22,.22,.22]],...[0,1,2,3].map(i=>[new T.ConeGeometry(.12,.4,6),'#ffd23a',[cos(i*PI/2)*.3,sin(i*PI/2)*.3,0],[1,1,1],[0,0,i*PI/2-PI/2]])]),.03);g.visible=false;scene.add(g);return{g,l:0}});let oi=0;
export function spark(a,b,bad){const o=orbs[oi=(oi+1)%6];Object.assign(o,{a,b,l:.45,bad});o.g.visible=true}
export function drawSparks(dt){for(const o of orbs)if(o.l>0){o.l-=dt;const k=1-max(0,o.l)/.45;o.g.position.set(lerp(o.a[0],o.b[0],k),lerp(o.a[1],o.b[1],k)+sin(k*PI)*1.6,lerp(o.a[2],o.b[2],k)+.6);o.g.rotation.z+=dt*9;puff(o.g.position.x,o.g.position.y,o.g.position.z,1,o.bad?'#5b4a48':'#ffe27a',.6,.12,.2);if(o.l<=0)o.g.visible=false}}
/* Panel pictures: each thing drawn once at a small size. */
const SHOW=[2,2,3,1,3,2,3,2];
export function icons(){const s=new T.Scene(),c=new T.PerspectiveCamera(20,1,.1,60),L=[hemi.clone(),sun.clone()],n=168;s.add(...L);R.setPixelRatio(1);R.setSize(n,n,false);R.setClearColor(0,0);const out=SHOW.map((l,i)=>{const g=thing(i,l);s.add(g);const b=new T.Box3().setFromObject(g),m=b.getCenter(new T.Vector3()),z=b.getSize(new T.Vector3()),r=max(z.x,z.y)*.5+.12;c.position.set(m.x,m.y+r*2.2,m.z+r*6);c.lookAt(m);R.render(s,c);const k=document.createElement('canvas');k.width=k.height=n;k.getContext('2d').drawImage(R.domElement,0,0);s.remove(g);return k.toDataURL()});R.setPixelRatio(min(devicePixelRatio,2));return out}
