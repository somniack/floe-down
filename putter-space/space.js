// The snack galaxy: backdrop, edible planets, doughnut wormholes, stars, the hole and its flag.
// Field x,z is drawn upright, facing the camera: right is x, up is minus z.
import {T,scene,hemi,sun,mat,mesh,SP,O,C,canvasTex,calm} from '../shared/stage.js';
import {ease,lerp} from '../shared/util.js';
import {COURSES,bodies} from './world.js';
const{sin,cos,PI,random,abs,max}=Math;
scene.background=new T.Color('#262b7d');hemi.color.set('#fff3e0');hemi.groundColor.set('#6a6fd0');hemi.intensity=1.55;sun.color.set('#fff0cf');sun.intensity=2.6;sun.position.set(-20,26,34);Object.assign(sun.shadow.camera,{left:-30,right:30,top:24,bottom:-24,far:100});
const blob=(x,X,Y,r,sq=1)=>{x.beginPath();x.ellipse(X,Y,r,r*sq,0,0,7);x.fill()};
/* A literal Milky Way: spilled milk across an ink-blue sky, with crumbs for stars. */
{const t=canvasTex(2048,1280,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#1d2168');g.addColorStop(.55,'#2d3390');g.addColorStop(1,'#3f45ab');x.fillStyle=g;x.fillRect(0,0,w,h);
  const milk=(c,k,o)=>{x.fillStyle=c;for(let i=0;i<=60;i++){const u=i/60,X=u*w*1.1-w*.05,Y=h*(.8-.55*u)+sin(u*9)*60+o;blob(x,X,Y,(95+45*sin(u*23)+25*sin(u*41))*k,.8)}};milk('#383fa0',1.6,0);milk('#4750b4',1.02,8);milk('#6a74cd',.5,14);x.fillStyle='#6a74cd';for(let i=0;i<26;i++){const u=random();blob(x,u*w,h*(.8-.55*u)+(random()-.5)*430,4+random()*16)}
  for(let i=0;i<420;i++){x.fillStyle=i%5?'#fffaf0':'#ffd97a';x.globalAlpha=.35+random()*.65;blob(x,random()*w,random()*h,1+random()*2.6)}x.globalAlpha=1}),b=new T.Mesh(new T.PlaneGeometry(192,120),new T.MeshBasicMaterial({map:t}));b.position.z=-40;scene.add(b)}
/* sprinkles drifting behind the course */
const NS=70,sprk=new T.InstancedMesh(new T.CapsuleGeometry(.16,.8,4,8),mat('#fff',{roughness:.5}),NS),sd=Array.from({length:NS},(_,i)=>({x:(random()-.5)*110,y:(random()-.5)*80,z:-10-random()*22,a:random()*6,w:(random()-.5)*.6}));sd.forEach((_,i)=>sprk.setColorAt(i,C.set(['#ff7fa5','#ffd23f','#5fd3c0','#ff9a47','#c79bff'][i%5])));sprk.frustumCulled=false;scene.add(sprk);
export function drawSprinkles(t){sd.forEach((s,i)=>{O.position.set(s.x+sin(t*.05+i)*2,s.y,s.z);O.rotation.set(s.a,0,s.a*2+(calm?0:t*s.w));O.updateMatrix();sprk.setMatrixAt(i,O.matrix)});O.rotation.set(0,0,0);sprk.instanceMatrix.needsUpdate=true}
/* planets */
const dots=(x,w,h,n,cs,a,b)=>{for(let i=0;i<n;i++){x.fillStyle=cs[i%cs.length];blob(x,random()*w,h*(.08+random()*.84),a+random()*b)}},skin={
 cheese:()=>canvasTex(512,256,(x,w,h)=>{x.fillStyle='#ffc93c';x.fillRect(0,0,w,h);for(let i=0;i<34;i++){const X=random()*w,Y=h*(.12+random()*.76),r=7+random()*20;x.fillStyle='#d9922a';blob(x,X,Y,r);x.fillStyle='#eeaa30';blob(x,X+r*.14,Y+r*.18,r*.8)}}),
 melon:()=>canvasTex(512,256,(x,w,h)=>{x.fillStyle='#4fae4a';x.fillRect(0,0,w,h);x.fillStyle='#1f6b36';for(let i=0;i<9;i++){x.beginPath();for(let y=0;y<=h;y+=8)x.lineTo(i*w/9+sin(y*.09+i)*7,y);for(let y=h;y>=0;y-=8)x.lineTo(i*w/9+24+sin(y*.11+i*2)*8,y);x.fill()}}),
 candy:()=>canvasTex(512,256,(x,w,h)=>{for(let i=-6;i<16;i++){x.fillStyle=i%2?'#ff6f9c':'#fff3ec';x.beginPath();x.moveTo(i*51.2,0);x.lineTo(i*51.2+51.2,0);x.lineTo(i*51.2+205,h);x.lineTo(i*51.2+153.6,h);x.fill()}}),
 orange:()=>canvasTex(512,256,(x,w,h)=>{x.fillStyle='#ff8f2e';x.fillRect(0,0,w,h);dots(x,w,h,600,['#ef7a18','#ffa54f'],1.5,2.2)}),
 cookie:()=>canvasTex(512,256,(x,w,h)=>{x.fillStyle='#d79a55';x.fillRect(0,0,w,h);dots(x,w,h,220,['#c98a45','#e4ad6b'],4,9);dots(x,w,h,42,['#5a2f1c','#6d3a22'],7,9)}),
 berry:()=>canvasTex(512,256,(x,w,h)=>{x.fillStyle='#e8354e';x.fillRect(0,0,w,h);for(let j=0;j<9;j++)for(let i=0;i<20;i++){x.fillStyle='#ffd97a';x.beginPath();x.ellipse((i+(j%2)*.5)*25.6,18+j*27.5,3,5.5,0,0,7);x.fill()}}),
 jelly:()=>canvasTex(64,64,(x,w)=>{x.fillStyle='#8ff0c8';x.fillRect(0,0,w,w)})},made={};
const matFor=k=>made[k]??=k==='jelly'?new T.MeshStandardMaterial({color:'#5fe3b4',roughness:.08,transparent:true,opacity:.78,emissive:'#1d8f74',emissiveIntensity:.35}):k==='rock'?mat('#a99fc4',{roughness:.9}):k==='sun'?new T.MeshBasicMaterial({color:'#ffb01f'}):mat('#fff',{map:skin[k](),roughness:k==='cheese'||k==='cookie'?.8:.38});
const BIG=new T.SphereGeometry(1,48,32),ROCK=new T.IcosahedronGeometry(1,2);{const p=ROCK.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),f=1+.07*sin(x*5+y*3)+.06*cos(z*6);p.setXYZ(i,x*f,y*f,z*f)}ROCK.computeVertexNormals()}
const leaf=mat('#3f9d48',{side:2}),stalk=mat('#6b4a26');
function planet(k,r){const g=new T.Group(),m=mesh(k==='rock'?ROCK:BIG,matFor(k),0,[r,r,r],[.25,random()*6,.15]);m.receiveShadow=true;g.add(m);g.core=m;
 if(k==='sun')for(let i=0;i<14;i++){const a=i/14*PI*2;g.add(mesh(new T.ConeGeometry(r*.17,r*.42,4),new T.MeshBasicMaterial({color:i%2?'#ff7a1f':'#ffd23f'}),[cos(a)*r*1.17,sin(a)*r*1.17,-.2],0,[0,0,a-PI/2]))}
 if(k==='berry')for(let i=0;i<6;i++){const a=i/6*PI*2;m.add(mesh(new T.ConeGeometry(.17,.55,4),leaf,[cos(a)*.24,.95,sin(a)*.24],[1,1,.4],[sin(a)*1.25,0,-cos(a)*1.25]))}
 if(k==='jelly'){m.castShadow=false;for(let i=0;i<4;i++)g.add(mesh(SP,mat('#ff7fa5'),[cos(i*2.1)*r*.45,sin(i*2.1)*r*.45,0],[r*.13,r*.13,r*.13]))}return g}
/* the hole: a small, friendly black hole with a flag */
const hole=new T.Group(),spin=new T.Group();hole.add(mesh(SP,new T.MeshBasicMaterial({color:'#07071c'}),0,[.85,.85,.85]),spin);[['#fffaf0',1.12,.1],['#ff7fa5',1.42,.08],['#ffd23f',1.72,.055]].forEach(([c,r,w],i)=>{const m=new T.Mesh(new T.TorusGeometry(r,w,8,50,PI*(1.75-i*.25)),new T.MeshBasicMaterial({color:c}));m.rotation.z=i*2;spin.add(m)});
const flag=new T.Group(),cloth=mesh(new T.ConeGeometry(.62,1.5,3).rotateZ(-PI/2),mat('#ef3b4d'),[.8,3.6,.6],[1,1,.25]);flag.add(mesh(new T.CylinderGeometry(.07,.07,4,8),mat('#fffaf0'),[0,2.3,.6]),cloth);hole.add(flag);scene.add(hole);
/* doughnut wormholes and candy stars */
const donut=c=>{const g=new T.Group();g.add(mesh(new T.TorusGeometry(1.05,.42,14,36),mat('#d79a55')),mesh(new T.TorusGeometry(1.05,.4,14,36),mat(c,{roughness:.3}),[0,0,.09]),mesh(new T.CircleGeometry(.75,28),new T.MeshBasicMaterial({color:'#10123f'}),[0,0,-.1]));for(let i=0;i<12;i++){const a=i*2.4;g.add(mesh(new T.CapsuleGeometry(.035,.12,3,6),mat(['#ffd23f','#5fd3c0','#fffaf0'][i%3]),[cos(a)*(1+i%3*.1),sin(a)*(1+i%3*.1),.5],0,[0,0,a*3]))}return g};
const SG=(()=>{const s=new T.Shape();for(let i=0;i<10;i++){const a=i/10*PI*2+PI/2,r=i%2?.32:.7;s[i?'lineTo':'moveTo'](cos(a)*r,sin(a)*r)}return new T.ExtrudeGeometry(s,{depth:.18,bevelEnabled:true,bevelSize:.09,bevelThickness:.09,bevelSegments:3}).translate(0,0,-.09)})(),SM=mat('#ffd23f',{roughness:.25,emissive:'#a86a00',emissiveIntensity:.5});
let kit=null,now=-1,P=[],S=[],D=[];
export function setCourse(ci){if(ci===now)return;now=ci;if(kit)scene.remove(kit);kit=new T.Group();const Q=COURSES[ci];P=Q.planets.map(([,,r,k])=>{const g=planet(k,r);g.w=0;kit.add(g);return g});S=Q.stars.map(([x,z])=>{const m=mesh(SG,SM,[x,-z,0]);kit.add(m);return m});D=(Q.worm||[]).map(([x,z],i)=>{const g=donut(i?'#7cc4ff':'#ff7fa5');g.position.set(x,-z,0);kit.add(g);return g});hole.position.set(Q.hole[0],-Q.hole[1],0);scene.add(kit)}
/* roll: how far the camera is turned, so the flag always stands up on screen */
export function drawCourse(B,stars,t,dt,roll){P.forEach((g,i)=>{const b=B[i];if(!b)return;g.position.set(b.x,-b.z,0);g.core.rotation.y+=dt*(b.k==='rock'?.5:.12);g.w=max(0,g.w-dt*2.2);const s=b.k==='jelly'?sin(t*3+i)*.02+sin(g.w*26)*g.w*.12:0;g.scale.set(1+s,1-s,1);if(b.k==='sun')g.rotation.z=t*.15});
 S.forEach((m,i)=>{const on=stars.includes(i);m.scale.setScalar(lerp(m.scale.x,on?1:.001,ease(12,dt)));m.rotation.set(0,sin(t*2+i)*.7,roll)});D.forEach((g,i)=>g.rotation.z=t*(i?-.8:.8));spin.rotation.z=-t*2.4;flag.rotation.z=roll;cloth.rotation.y=sin(t*4)*.25}
export function boing(x,z){let best=null,bd=9;for(const g of P){const d=abs(Math.hypot(g.position.x-x,-g.position.y-z)-g.core.scale.x);if(d<bd){bd=d;best=g}}if(best)best.w=1}
