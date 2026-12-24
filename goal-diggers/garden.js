// The garden at night: mown pitches, goals, boards, lanterns, the mushroom crowd, sprinkler and gnomes.
import {T,scene,hemi,sun,mat,mesh,merge,canvasTex,SP,O,C} from '../shared/stage.js';
import {HX,HZ,GW,GH,GD,PITCHES,jet} from './burrow.js';
const{sin,cos,PI,random,max,min,floor,abs}=Math;
export const TC=['#ff9a1c','#4d8dff'],TD=['#c25a00','#1d4fc4'],TN=['Marigolds','Bluebells'];
scene.background=new T.Color('#1a2150');scene.fog=new T.Fog('#1a2150',55,105);hemi.color.set('#a9b6ff');hemi.groundColor.set('#2d6b48');hemi.intensity=1.5;sun.color.set('#fff0cf');sun.intensity=2.5;
const cyl=(a,b,h,n=14)=>new T.CylinderGeometry(a,b,h,n),box=new T.BoxGeometry(1,1,1),vc=o=>new T.MeshStandardMaterial({vertexColors:true,roughness:.8,...o});
/* ---------- pitches ---------- */
const PX=48,W=(HX*2)*PX,H=(HZ*2)*PX,GRASS=[['#4fb15a','#43a150'],['#3fa873','#35986a'],['#6ab04a','#5a9f40']];
const turf=GRASS.map(([a,b],k)=>canvasTex(W,H,g=>{g.fillStyle=a;g.fillRect(0,0,W,H);g.fillStyle=b;
 if(k===0)for(let i=0;i<14;i+=2)g.fillRect(i*W/14,0,W/14,H);
 if(k===1)for(let r=11;r>0;r--){g.fillStyle=r%2?a:b;g.beginPath();g.arc(W/2,H/2,r*W/20,0,7);g.fill()}
 if(k===2)for(let i=0;i<17;i++)for(let j=0;j<10;j++)if((i+j)%2)g.fillRect(i*W/17,j*H/10,W/17,H/10);
 for(let i=0;i<9000;i++){g.fillStyle=random()<.5?'#ffffff12':'#0b402818';g.fillRect(random()*W,random()*H,2,5+random()*6)}
 g.strokeStyle='#f4fff0dd';g.lineWidth=7;g.lineCap='round';g.strokeRect(8,8,W-16,H-16);g.beginPath();g.moveTo(W/2,8);g.lineTo(W/2,H-8);g.stroke();g.beginPath();g.arc(W/2,H/2,3.4*PX,0,7);g.stroke();
 for(const s of[0,1]){const x=s?W-8:8,d=s?-1:1;g.strokeRect(min(x,x+d*4.2*PX),H/2-5.6*PX,4.2*PX,11.2*PX);g.beginPath();g.arc(x+d*4.2*PX,H/2,1.8*PX,s?PI/2:-PI/2,s?PI*1.5:PI/2);g.stroke()}
 /* A tint of each team's colour in its own goalmouth. */
 for(const s of[0,1]){const q=g.createLinearGradient(s?W:0,0,s?W-3*PX:3*PX,0);q.addColorStop(0,TC[s]+'99');q.addColorStop(1,TC[s]+'00');g.fillStyle=q;g.fillRect(s?W-3*PX:0,H/2-GW*PX,3*PX,GW*2*PX)}}));
const pitch=mesh(new T.PlaneGeometry(HX*2,HZ*2),mat('#fff',{map:turf[0],roughness:.95}),[0,0,0],0,[-PI/2,0,0]);pitch.castShadow=false;pitch.receiveShadow=true;scene.add(pitch);
const yard=mesh(new T.CircleGeometry(120,40),mat('#24603f',{roughness:1}),[0,-.06,0],0,[-PI/2,0,0]);yard.castShadow=false;yard.receiveShadow=true;scene.add(yard);
/* ---------- boards round the edge, with adverts ---------- */
const ADS=[['Mole Tools','#ffcf3f','#2b1c50'],['Compost & Co','#7a4a2b','#ffe9c4'],['Worm Wide Web','#ff8fb3','#4a1236'],['Turnip Radio','#f3f1ff','#7a2f9c'],['Slug Express','#9be15d','#16402a'],['Burrow King','#ff6a4d','#fff3d6'],['Leaf It Out','#2fb6a8','#08312f'],['Lawn & Order','#31408f','#e8edff']];
const adT=ADS.map(([t,b,f])=>canvasTex(512,84,(g,w,h)=>{g.fillStyle=b;g.fillRect(0,0,w,h);g.fillStyle=f;g.font='800 50px Rubik,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(t,w/2,h/2+4)}));
const wood=mat('#6e4630');let ai=0;const board=(x,z,l,ry)=>{const m=mat('#fff',{map:adT[ai++%8]}),b=mesh(box,[wood,wood,wood,wood,m,m],[x,.42,z],[l,.84,.22],[0,ry,0]);b.receiveShadow=true;scene.add(b)};
for(let i=0;i<6;i++){const l=HX*2/6,x=-HX+l*(i+.5);board(x,-HZ-.13,l-.06,0);board(x,HZ+.13,l-.06,0)}for(const s of[-1,1])for(const k of[-1,1]){const l=HZ-GW-.1;board(s*(HX+.13),k*(GW+.1+l/2),l,s*PI/2)}
/* ---------- goals of cane and netting ---------- */
const netT=canvasTex(64,64,(g,w,h)=>{g.clearRect(0,0,w,h);g.strokeStyle='#fff';g.lineWidth=5;g.strokeRect(0,0,w,h)},1,1);netT.wrapS=netT.wrapT=T.RepeatWrapping;
const nets=[-1,1].map((s,k)=>{const g=new T.Group(),c=mat(TC[k],{roughness:.5}),bar=(x,y,z,h,r)=>g.add(mesh(cyl(.14,.14,h),c,[x,y,z],0,r));bar(0,GH/2,-GW,GH);bar(0,GH/2,GW,GH);bar(0,GH,0,GW*2+.28,[PI/2,0,0]);
 const net=(w,h,p,r)=>{const t=netT.clone();t.repeat.set(w*1.7,h*1.7);t.needsUpdate=true;const m=mesh(new T.PlaneGeometry(w,h,8,5),new T.MeshBasicMaterial({map:t,transparent:true,opacity:.62,side:2,depthWrite:false}),p,0,r);m.castShadow=false;g.add(m);return m};
 const back=net(GW*2,GH,[s*GD,GH/2,0],[0,PI/2,0]);net(GD,GH,[s*GD/2,GH/2,-GW],[0,0,0]);net(GD,GH,[s*GD/2,GH/2,GW],[0,0,0]);net(GD,GW*2,[s*GD/2,GH,0],[PI/2,0,0]);
 const f=mesh(new T.PlaneGeometry(GD,GW*2),mat('#2f7a45',{roughness:1}),[s*GD/2,.005,0],0,[-PI/2,0,0]);f.castShadow=false;f.receiveShadow=true;g.add(f);g.position.x=s*HX;scene.add(g);return{back,P0:back.geometry.attributes.position.array.slice(),k:0,s}});
export const netHit=(s,v)=>{nets[s>0?1:0].k=min(1.4,.5+v*.05)};
/* ---------- crowd ---------- */
const fanG=k=>merge([[cyl(.2,.26,.6),'#fff3e0',[0,.3,0]],[SP,TC[k],[0,.72,0],[.52,.36,.52]],[SP,'#fff',[.22,.95,.22],[.11,.05,.11]],[SP,'#fff',[-.25,.93,.18],[.09,.05,.09]],[SP,'#fff',[0,1.03,-.08],[.12,.05,.12]],[SP,'#241a3c',[-.08,.36,.23],[.035,.06,.03]],[SP,'#241a3c',[.08,.36,.23],[.035,.06,.03]]]);
const FN=62,fans=[0,1].map(k=>{const m=new T.InstancedMesh(fanG(k),vc(),FN);m.frustumCulled=false;scene.add(m);const at=[];for(let i=0;i<FN;i++){const row=i%3,s=k?1:-1;if(i<44)at.push([s*(1+random()*.6+(i%22)*.78),-HZ-1.5-row*1.15,0]);else at.push([s*(HX+(i%2?3.4:4.6)),(random()<.5?-1:1)*(.6+random()*8.5),-s*PI/2])}return{m,at:at.map(a=>[...a,random()*6.3,.85+random()*.5]),k:0}});
export const cheer=t=>{fans[t].k=1};
/* ---------- garden bits ---------- */
const deco=[];{const G='#2f8a4b',leaf=(x,z,s)=>deco.push([SP,'#1f6b43',[x,.5*s,z],[1.3*s,s,1.2*s]],[SP,'#2a8050',[x+.8*s,.35*s,z+.3*s],[.8*s,.7*s,.8*s]]);
 for(let i=0;i<34;i++){const x=-31+i*1.9+random();leaf(x,-HZ-7.2-random()*2.5,1.2+random()*1)}
 for(const s of[-1,1])for(let i=0;i<9;i++)leaf(s*(HX+8+random()*3),-HZ+i*2.8,1+random()*.8);
 for(const[x,z,k]of[[-13,-15.2,1],[-10.6,-15.6,.75],[12,-15.4,1.05]])deco.push([SP,'#ff8a2a',[x,.8*k,z],[1.25*k,.95*k,1.25*k]],[SP,'#f0741a',[x,.8*k,z+.3],[.6*k,.97*k,1.02*k]],[cyl(.1,.16,.5),G,[x,1.8*k,z],[1,1,1],[0,0,.3]]);
 for(const[x,z]of[[-4,-15.6],[5.5,-15.8],[17,-14.5],[-19,-14.2]])deco.push([cyl(.85,.6,1.3),'#c8683e',[x,.65,z]],[cyl(.95,.95,.3),'#d97b4c',[x,1.35,z]],[cyl(.07,.07,2),G,[x,2.3,z]],[cyl(.5,.5,.16,18),'#5a321a',[x,3.4,z+.12],[1,1,1],[PI/2.4,0,0]],...Array.from({length:10},(_,i)=>[SP,'#ffd23f',[x+sin(i*.628)*.72,3.4+cos(i*.628)*.68,z],[.27,.27,.09]]));
 /* a watering can on its side */deco.push([cyl(1,1.15,1.8,20),'#5fb7c9',[22.5,.95,-9]],[cyl(.16,.24,2.2),'#4aa0b3',[20.9,1.2,-9],[1,1,1],[0,0,.9]],[cyl(.45,.2,.3),'#4aa0b3',[19.9,1.95,-9],[1,1,1],[0,0,.9]],[new T.TorusGeometry(.75,.11,8,20),'#4aa0b3',[23.6,1.2,-9]]);
 for(let i=0;i<70;i++){const s=random()<.5,x=s?(random()<.5?-1:1)*(HX+3+random()*9):-24+random()*48,z=s?-9+random()*24:HZ+1.6+random()*6;deco.push([SP,['#ffffff','#ffd4ef','#ffe27a'][i%3],[x,.12,z],[.17,.1,.17]])}}
const dm=mesh(merge(deco),vc());dm.receiveShadow=true;scene.add(dm);
const glowT=canvasTex(128,128,(g)=>{const q=g.createRadialGradient(64,64,0,64,64,64);q.addColorStop(0,'#fff6d0ff');q.addColorStop(.25,'#ffd98088');q.addColorStop(1,'#ffc86000');g.fillStyle=q;g.fillRect(0,0,128,128)});
for(const[x,z]of[[-HX-2.2,-HZ-2],[HX+2.2,-HZ-2],[-HX-2.6,HZ+2.4],[HX+2.6,HZ+2.4]]){const pole=mesh(cyl(.13,.17,6.4),mat('#3a2f55'),[x,3.2,z]);scene.add(pole);scene.add(mesh(cyl(.5,.42,.9,8),new T.MeshBasicMaterial({color:'#fff1bd'}),[x,6.5,z]),mesh(cyl(.1,.8,.5,8),mat('#3a2f55'),[x,7.2,z]));const s=new T.Sprite(new T.SpriteMaterial({map:glowT,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false}));s.position.set(x,6.5,z);s.scale.setScalar(9);scene.add(s)}
/* fireflies */
const FF=46,fg=new T.BufferGeometry(),fp=new Float32Array(FF*3),fs=Array.from({length:FF},()=>[random()*56-28,1+random()*4,random()*36-20,random()*9]);fg.setAttribute('position',new T.BufferAttribute(fp,3));const flies=new T.Points(fg,new T.PointsMaterial({map:glowT,size:.75,transparent:true,depthWrite:false,blending:T.AdditiveBlending,color:'#eaff8a'}));flies.frustumCulled=false;scene.add(flies);
/* ---------- sprinkler ---------- */
const spr=new T.Group(),head=mesh(box,mat('#ffd23f',{roughness:.4}),[0,.85,0],[1.1,.18,.18]);spr.add(mesh(cyl(.32,.5,.7),mat('#4a5aa8'),[0,.35,0]),head);scene.add(spr);const DN=170,drops=new T.InstancedMesh(new T.SphereGeometry(1,6,5),new T.MeshBasicMaterial({color:'#c9f1ff',transparent:true,opacity:.85}),DN);drops.frustumCulled=false;scene.add(drops);const ds=Array.from({length:DN},()=>[random(),random()*2-1,.7+random()*.7]);
const wet=[0,1].map(()=>{const m=mesh(new T.CircleGeometry(1,20,PI/2-.24,.48),new T.MeshBasicMaterial({color:'#8fdcff',transparent:true,opacity:.26,depthWrite:false}),[0,.02,0],0,[-PI/2,0,0]);m.castShadow=false;m.renderOrder=1;m.rotation.order='YXZ';scene.add(m);return m});
/* ---------- gnomes ---------- */
const gnomeG=merge([[cyl(.42,.68,1.1,18),'#3f66d8',[0,.55,0]],[cyl(.63,.63,.14,18),'#3a2414',[0,.5,0]],[SP,'#ffcfa8',[0,1.3,0],[.42,.4,.42]],[SP,'#ffffff',[0,1.02,.24],[.38,.44,.3]],[SP,'#ff9d87',[0,1.3,.42],[.12,.11,.12]],[SP,'#241a3c',[-.15,1.42,.36],[.05,.06,.04]],[SP,'#241a3c',[.15,1.42,.36],[.05,.06,.04]],[new T.ConeGeometry(.5,1.15,18),'#ec3f4f',[0,2.05,0]],[SP,'#3a2414',[-.26,.08,.4],[.24,.15,.32]],[SP,'#3a2414',[.26,.08,.4],[.24,.15,.32]]]);
const gnomes=Array.from({length:5},()=>{const m=mesh(gnomeG,vc({roughness:.45}));m.wob=0;scene.add(m);return m});
export const boing=(x,z)=>{let b=gnomes[0],d=9;for(const g of gnomes){const e=Math.hypot(g.position.x-x,g.position.z-z);if(e<d){d=e;b=g}}b.wob=1};
let was=-1;
export function drawGarden(V,dt,T0){const P=PITCHES[V.fi];if(was!==V.fi){was=V.fi;pitch.material.map=turf[V.fi]}
 gnomes.forEach((g,i)=>{const a=P.gnomes[i];g.visible=!!a;if(!a)return;g.wob=max(0,g.wob-dt*1.6);const w=sin(g.wob*22)*g.wob;g.position.set(a[0],0,a[1]);g.rotation.set(w*.25,sin(i*7)*.5,w*.3);g.scale.set(1+w*.12,1-w*.15,1+w*.12)});
 const j=!!P.jets,t=V.t-V.st;spr.visible=drops.visible=j;for(const m of wet)m.visible=j;if(j){const a=jet(t);head.rotation.y=a+PI/2;wet.forEach((m,i)=>{m.rotation.set(-PI/2,a+i*PI+PI,0);m.scale.setScalar(P.jets)});ds.forEach((d,i)=>{d[0]+=dt*1.25*d[2];if(d[0]>1)d[0]=0;const u=d[0],r=.6+u*(P.jets-.6),b=a-u*.12+(i%2)*PI+d[1]*.2;O.position.set(sin(b)*r,.9+u*4.6*(1-u)-u*.85,cos(b)*r);O.scale.setScalar(.075*d[2]*(1.2-u*.3));O.rotation.set(0,0,0);O.updateMatrix();drops.setMatrixAt(i,O.matrix)});drops.instanceMatrix.needsUpdate=true}
 fans.forEach((f,k)=>{f.k=max(0,f.k-dt*.32);f.at.forEach(([x,z,r,ph,s],i)=>{const e=abs(sin(T0*(f.k>0?9:2.2)+ph)),y=e*(.07+f.k*1.1);O.position.set(x,y,z);O.rotation.set(0,r+sin(T0+ph)*.15,sin(T0*(f.k>0?9:1.3)+ph)*.09);O.scale.set(s,s*(1+e*.06),s);O.updateMatrix();f.m.setMatrixAt(i,O.matrix)});f.m.instanceMatrix.needsUpdate=true});O.rotation.set(0,0,0);O.scale.setScalar(1);
 for(const n of nets)if(n.k>0){n.k=max(0,n.k-dt*1.1);const A=n.back.geometry.attributes.position;for(let i=0;i<A.count;i++){const x=n.P0[i*3],y=n.P0[i*3+1];A.array[i*3+2]=n.s*n.k*cos(x/GW*1.5)*cos(y/GH*2.4)*(.9+.5*sin(T0*16))}A.needsUpdate=true}
 fs.forEach(([x,y,z,p],i)=>{fp[i*3]=x+sin(T0*.4+p)*2;fp[i*3+1]=y+sin(T0*.9+p*2)*.5;fp[i*3+2]=z+cos(T0*.33+p)*2});fg.attributes.position.needsUpdate=true;flies.material.opacity=.7+sin(T0*2)*.2}
