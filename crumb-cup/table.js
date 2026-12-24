// Builds the scene for a track: surface, road, props, roadside markers and light.
import {T,scene,hemi,sun,mat,mesh,SP,O,C} from '../shared/stage.js';
import {canvasTex,makeProp} from './props.js';
import {solid} from './tracks.js';
const{sin,cos,hypot,PI,random,min,max,floor}=Math;
const speck=(x,w,h,n,cs,s=2)=>{for(let i=0;i<n;i++){x.globalAlpha=.1+random()*.25;x.fillStyle=cs[i%cs.length];x.fillRect(random()*w,random()*h,s,s)}x.globalAlpha=1};
const grain=(x,w,h,a,b,n)=>{x.fillStyle=a;x.fillRect(0,0,w,h);x.strokeStyle=b;for(let i=0;i<n;i++){x.globalAlpha=.08+random()*.2;x.lineWidth=1+random()*4;const y=random()*h;x.beginPath();x.moveTo(0,y);x.bezierCurveTo(w*.3,y+random()*24-12,w*.7,y+random()*24-12,w,y);x.stroke()}x.globalAlpha=1};
/* top(ctx) paints the table, road/line/dash colour the track, mark is the roadside object. */
const LOOKS={
 kitchen:{sky:'#ffe3b0',hemi:['#fff4dc','#d98f6a',1.7],sun:['#ffe0ab',2.6,[-14,26,10]],dust:'#ffffff',road:'#f7d9a0',line:'#ffffff',dash:'#e0a03c',side:'#c9d9e8',floor:['#f4efe6','#e5a68c'],
  top:[128,128,20,12,(x,w,h)=>{x.fillStyle='#ffffff';x.fillRect(0,0,w,h);x.fillStyle='#ef3b2d';x.globalAlpha=.55;x.fillRect(0,0,w/2,h);x.fillRect(0,0,w,h/2);x.globalAlpha=1}],mark:['ring',['#ef3b2d','#ffc21f','#25a866','#ff8425','#7a4fd0']]},
 pool:{sky:'#3a1526',hemi:['#ffe9d0','#1c6b48',1.35],sun:['#ffedc9',2.7,[-7,30,6]],dust:'#7fe0ae',road:'#0f7a4d',line:'#e9fff2',dash:'#6fd39f',side:'#5a2415',floor:['#6e2740','#5c1f36'],
  top:[256,256,8,5,(x,w,h)=>{x.fillStyle='#17a064';x.fillRect(0,0,w,h);speck(x,w,h,2600,['#0d7a49','#3fc489'])}],mark:['cube',['#1f8fe0','#ffffff']]},
 bench:{sky:'#cfe6ee',hemi:['#eaf7ff','#a3784e',1.7],sun:['#fff0cf',2.6,[16,26,8]],dust:'#e8c48c',road:'#5b6068',line:'#ffc21f',dash:'#ffffff',side:'#a56a30',floor:['#8d9aa3','#84919a'],
  top:[512,512,3,2,(x,w,h)=>{grain(x,w,h,'#dca465','#8f5822',70);x.fillStyle='#7a4a1c';x.globalAlpha=.55;x.fillRect(0,0,w,4);x.fillRect(0,h/2,w,4);x.globalAlpha=1}],mark:['nut',['#cfd6da','#aab4bb']]},
 desk:{night:true,sky:'#1c1440',hemi:['#8f83e6','#3a2560',1.5],sun:['#c9bcff',1.35,[12,26,12]],dust:'#cfc3ff',road:'#2a2150',line:'#ff7fb0',dash:'#ffe45c',side:'#2c1a44',floor:['#241a4c','#1f1643'],
  top:[512,512,3,2,(x,w,h)=>grain(x,w,h,'#5c3f86','#2f1d55',60)],mark:['pin',['#ff5a4a','#ffc21f','#3fd0c0','#ff7fb0']]}};
let root=null,marks=null;const M_=[];
const ribbon=(t,a,b,y,m,every=0)=>{const v=[],ix=[],uv=[];let n=0;for(let i=0;i<t.N;i++){if(every&&i%every>=every/2)continue;const p=t.S[i],q=t.S[(i+1)%t.N],hump=s=>{let h=0;for(const r of t.ramps){const dx=s.x-r.x,dz=s.z-r.z,u=dx*sin(r.a)+dz*cos(r.a),w=dx*cos(r.a)-dz*sin(r.a);if(u>=0&&u<=r.len&&Math.abs(w)<r.w/2)h=r.h*u/r.len}return h};
  if(!solid(t,p.x,p.z)||!solid(t,q.x,q.z))continue;for(const s of[p,q])for(const l of[a,b]){v.push(s.x+s.tz*l,y+hump(s),s.z-s.tx*l);uv.push(l/2,i/4)}ix.push(n,n+2,n+1,n+1,n+2,n+3);n+=4}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();const o=new T.Mesh(g,m);o.receiveShadow=true;return o};
export function buildTable(t){if(root){scene.remove(root);root.traverse(o=>{o.geometry?.dispose?.();for(const m of[o.material].flat())m?.map?.dispose()})}root=new T.Group();scene.add(root);
 const K=LOOKS[t.look];scene.background=new T.Color(K.sky);scene.fog=new T.Fog(K.sky,55,150);hemi.color.set(K.hemi[0]);hemi.groundColor.set(K.hemi[1]);hemi.intensity=K.hemi[2];sun.color.set(K.sun[0]);sun.intensity=K.sun[1];
 const[w,h,rx,ry,draw]=K.top,sideM=mat(K.side);
 for(const g of t.ground){if(g.k==='ruler'){const tx=canvasTex(1024,256,(x,w,h)=>{x.fillStyle='#ffd23f';x.fillRect(0,0,w,h);x.fillStyle='#3a2a10';x.font='700 44px Rubik,sans-serif';for(let i=0;i<=40;i++){const l=i%4?26:58;x.fillRect(i*w/40-2,0,4,l);x.fillRect(i*w/40-2,h-l,4,l)}});root.add(mesh(new T.BoxGeometry(g.w,.16,g.d),[mat('#d9a91c'),mat('#d9a91c'),mat('#fff',{map:tx}),mat('#d9a91c'),mat('#d9a91c'),mat('#d9a91c')],[g.x,-.05,g.z]));continue}
  const tx=canvasTex(w,h,draw,rx*g.w/78,ry);const top=mat('#fff',{map:tx,roughness:.85}),o=new T.Mesh(new T.BoxGeometry(g.w,2.2,g.d),[sideM,sideM,top,sideM,sideM,sideM]);o.position.set(g.x,-1.1,g.z);o.receiveShadow=true;root.add(o)}
 if(!t.cushion){const f=canvasTex(128,128,x=>{x.fillStyle=K.floor[0];x.fillRect(0,0,128,128);x.fillStyle=K.floor[1];x.fillRect(0,0,64,64);x.fillRect(64,64,64,64)},22,22),o=new T.Mesh(new T.PlaneGeometry(420,420).rotateX(-PI/2),mat('#fff',{map:f}));o.position.y=-24;root.add(o)}
 else{const o=new T.Mesh(new T.PlaneGeometry(420,420).rotateX(-PI/2),mat(K.floor[0]));o.position.y=-24;root.add(o);const c=t.cushion,wd=mat('#7a3218',{roughness:.3}),fe=mat('#128552');
  for(const s of[-1,1]){for(const e of[-1,1]){const l=c.x-6;root.add(mesh(new T.BoxGeometry(l+1,1.1,1.6),fe,[e*(c.x/2+.2),.55,s*(c.z+.8)]))}root.add(mesh(new T.BoxGeometry(1.6,1.1,c.z*2-5),fe,[s*(c.x+.8),.55,0]),mesh(new T.BoxGeometry(c.x*2+10,1.7,3.2),wd,[0,.35,s*(c.z+3.3)]),mesh(new T.BoxGeometry(3.2,1.7,c.z*2+9.8),wd,[s*(c.x+3.3),.35,0]))}
  for(let i=-3;i<=3;i++)if(i)for(const s of[-1,1])root.add(mesh(SP,mat('#fff3d6'),[i*c.x/4,1.2,s*(c.z+3.3)],[.3,.06,.3]));
  for(const q of t.holes){const d=new T.Mesh(new T.CircleGeometry(q.r,40).rotateX(-PI/2),new T.MeshBasicMaterial({color:'#07050a'}));d.position.set(q.x,.05,q.z);root.add(d,mesh(new T.TorusGeometry(q.r,.2,10,44),mat('#d9a441',{metalness:.7,roughness:.3}),[q.x,.1,q.z],0,[PI/2,0,0]))}}
 const flat=(c,o)=>mat(c,{roughness:.95,polygonOffset:true,polygonOffsetFactor:-2,...o}),rt=canvasTex(64,64,x=>{x.fillStyle='#fff';x.fillRect(0,0,64,64);speck(x,64,64,220,['#000','#888'],2)});rt.wrapS=rt.wrapT=T.RepeatWrapping;
 root.add(ribbon(t,-t.w,t.w,.02,flat(K.road,{map:rt})),ribbon(t,-t.w,-t.w+.2,.035,flat(K.line,K.night?{emissive:K.line,emissiveIntensity:.5}:{})),ribbon(t,t.w-.2,t.w,.035,flat(K.line,K.night?{emissive:K.line,emissiveIntensity:.5}:{})),ribbon(t,-.08,.08,.035,flat(K.dash),6));
 {const s=t.S[0],ch=canvasTex(128,32,x=>{for(let i=0;i<8;i++)for(let j=0;j<2;j++){x.fillStyle=(i+j)%2?'#111':'#fff';x.fillRect(i*16,j*16,16,16)}}),o=new T.Mesh(new T.PlaneGeometry(t.w*2,1.1).rotateX(-PI/2),flat('#fff',{map:ch,polygonOffsetFactor:-6}));o.position.set(s.x,.06,s.z);o.rotation.y=s.h;root.add(o);
  for(const l of[-1,1])root.add(mesh(new T.CylinderGeometry(.13,.13,4.2,12),mat('#ffffff'),[s.x+s.tz*l*(t.w+.5),2.1,s.z-s.tx*l*(t.w+.5)]));const b=mesh(new T.BoxGeometry(t.w*2+1.4,1,.12),mat('#fff',{map:canvasTex(512,96,x=>{x.fillStyle='#d7263d';x.fillRect(0,0,512,96);x.fillStyle='#fff';x.font='72px Shrikhand,serif';x.textAlign='center';x.textBaseline='middle';x.fillText('Crumb Cup',256,50)})}),[s.x,4,s.z]);b.rotation.y=s.h+PI;root.add(b)}
 for(const r of t.ramps){const s=new T.Shape([[0,0],[r.len,0],[r.len,r.h]].map(q=>new T.Vector2(...q))),o=mesh(new T.ExtrudeGeometry(s,{depth:r.w,bevelEnabled:false}).translate(0,0,-r.w/2).rotateY(-PI/2),mat(K.night?'#ff5a4a':'#e9c083'),[r.x,0,r.z]);o.rotation.y=r.a;o.receiveShadow=true;root.add(o)}
 for(const q of t.slicks){const o=new T.Group(),m=mat({milk:'#ffffff',jam:'#b0122c',oil:'#17181d',ink:'#1b2fae'}[q.k],{roughness:.05,metalness:.1});for(let i=0;i<7;i++){const a=i*.9+q.x,d=i?q.r*.55:0,b=new T.Mesh(new T.CircleGeometry(i?q.r*(.35+.2*sin(i*5)):q.r*.75,28).rotateX(-PI/2),m);b.position.set(cos(a)*d,.05+i*.0015,sin(a)*d);b.receiveShadow=true;o.add(b)}o.position.set(q.x,0,q.z);root.add(o)}
 for(const p of t.props)root.add(makeProp(p));
 if(K.night){const l=new T.SpotLight('#ffd894',900,46,.72,.75,1.7);l.position.set(-20,17,-8);l.target.position.set(-10,0,0);const l2=new T.PointLight('#6f8cff',260,50,1.7);l2.position.set(26,9,-4);root.add(l,l.target,l2)}
 /* roadside markers that scatter when a car clips them */
 M_.length=0;const[kind,cols]=K.mark,geo={ring:new T.TorusGeometry(.34,.15,8,16).rotateX(PI/2),cube:new T.BoxGeometry(.5,.45,.5),nut:new T.CylinderGeometry(.36,.36,.26,6),pin:new T.ConeGeometry(.3,.7,12)}[kind],y0={ring:.15,cube:.23,nut:.13,pin:.35}[kind];
 for(let i=0;i<t.N;i+=5)for(const l of[-1,1]){const s=t.S[i],x=s.x+s.tz*l*(t.w+.55),z=s.z-s.tx*l*(t.w+.55);if(!solid(t,x,z)||t.S.some((q,j)=>min(Math.abs(j-i),t.N-Math.abs(j-i))>16&&hypot(q.x-x,q.z-z)<t.w+.4)||t.solids.some(q=>hypot(q.x-x,q.z-z)<(q.r||max(q.w,q.d)/2)+.3))continue;M_.push({hx:x,hz:z,x,z,y:y0,vx:0,vy:0,vz:0,r:random()*6,rr:0,t:0,s:1})}
 marks=new T.InstancedMesh(geo,mat('#ffffff',{roughness:.45,metalness:kind==='nut'?.6:0}),M_.length);marks.castShadow=true;marks.frustumCulled=false;M_.forEach((m,i)=>marks.setColorAt(i,C.set(cols[(i>>1)%cols.length])));M_.y0=y0;root.add(marks);return K}
export function drawMarks(P,dt){if(!marks)return;for(let i=0;i<M_.length;i++){const m=M_[i];
  for(const p of P)if(!p.st&&p.y<.5){const dx=m.x-p.x,dz=m.z-p.z;if(dx*dx+dz*dz<.75){const v=hypot(p.vx,p.vz);m.vx=p.vx*.7+dx*3;m.vz=p.vz*.7+dz*3;m.vy=2+v*.25*random();m.rr=v;m.t=5}}
  if(m.t>0){m.t-=dt;m.vy-=18*dt;m.x+=m.vx*dt;m.z+=m.vz*dt;m.y+=m.vy*dt;if(m.y<M_.y0){m.y=M_.y0;m.vy*=-.35;m.vx*=.72;m.vz*=.72;m.rr*=.6}m.r+=m.rr*dt;m.s=min(1,m.t*2);if(m.t<=0){m.x=m.hx;m.z=m.hz;m.y=M_.y0;m.vx=m.vy=m.vz=m.rr=0}}else m.s=min(1,m.s+dt*3);
  O.position.set(m.x,m.y,m.z);O.rotation.set(m.rr*.12*sin(m.r),m.r,0);O.scale.setScalar(max(.001,m.s));O.updateMatrix();marks.setMatrixAt(i,O.matrix)}O.scale.setScalar(1);O.rotation.set(0,0,0);marks.instanceMatrix.needsUpdate=true}
export function aimSun(K,x,z){const[a,b,c]=K.sun[2];sun.position.set(x+a,b,z+c);sun.target.position.set(x,0,z)}
/* items and balls */
const crate=canvasTex(64,64,x=>{x.fillStyle='#ffc21f';x.fillRect(0,0,64,64);x.fillStyle='#d7263d';x.font='800 50px Rubik,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('?',32,36)});
export const itemM=()=>mesh(new T.BoxGeometry(.85,.85,.85),mat('#fff',{map:crate,emissive:'#6b4a00',emissiveIntensity:.35}));
export const marbleM=()=>{const g=new T.Group();[[0,0,'#1f8fe0'],[.42,.2,'#ff5a4a'],[-.3,.38,'#25a866'],[.1,-.42,'#ffc21f'],[-.42,-.2,'#7a4fd0']].forEach(([x,z,c])=>g.add(mesh(SP,mat(c,{roughness:.05}),[x,.2,z],[.2,.2,.2])));return g};
export const bandM=()=>mesh(new T.TorusGeometry(.42,.09,8,22).rotateX(PI/2),mat('#ff5a4a'),0,[.7,1,1.3]);
export const ballM=o=>{const i=o.id,c=['#ffc21f','#1f5fd0','#ef3b2d','#6a3fb0','#ff8425','#1c8a55','#8e1f2f','#22242a','#ffffff','#ffc21f'][i%10],tx=canvasTex(256,128,(x,w,h)=>{x.fillStyle=i%2?c:'#fff';x.fillRect(0,0,w,h);if(!(i%2)){x.fillStyle=c;x.fillRect(0,34,w,60)}for(const u of[64,192]){x.fillStyle='#fff';x.beginPath();x.arc(u,64,20,0,7);x.fill();x.fillStyle='#111';x.font='800 26px Rubik,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(i+1,u,66)}});return mesh(new T.SphereGeometry(1.15,32,20),mat('#fff',{map:tx,roughness:.12}))};
