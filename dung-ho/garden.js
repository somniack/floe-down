// The garden: dirt yard, grass, burrows with their flowers, and whatever the current yard has lying in it.
import {T,scene,hemi,sun,mat,mesh,SP,O,C,canvasTex} from '../shared/stage.js';
import {COLS} from '../shared/util.js';
import {X2,Z2,HOLE,YARDS,TEAMS,homeX} from './world.js';
const{sin,cos,PI,random,sqrt,abs,floor}=Math;
scene.background=new T.Color('#a9e0f5');scene.fog=new T.Fog('#a9e0f5',70,170);hemi.color.set('#f2fbff');hemi.groundColor.set('#7d8f45');hemi.intensity=1.65;sun.color.set('#fff0c4');sun.intensity=2.7;
const add=(o,x,y,z,r=0,s=1)=>{o.position.set(x,y,z);o.rotation.y=r;o.scale.setScalar(s);o.traverse(m=>{if(m.isMesh)m.receiveShadow=true});scene.add(o);return o},G=(...k)=>{const g=new T.Group();g.add(...k);return g},CY=(a,b,h,n=20)=>new T.CylinderGeometry(a,b,h,n);
/* ground */
const speck=(x,w,cols,n,s)=>{for(let i=0;i<n;i++){x.fillStyle=cols[floor(random()*cols.length)];x.beginPath();x.ellipse(random()*w,random()*w,s*(.4+random()),s*(.3+random()*.6),random()*3,0,7);x.fill()}};
const lawn=canvasTex(512,512,(x,w)=>{x.fillStyle='#7cbb45';x.fillRect(0,0,w,w);speck(x,w,['#86c750','#70ad3c','#93d15c'],700,14)},14,14),lm=new T.Mesh(new T.PlaneGeometry(340,340).rotateX(-PI/2),mat('#fff',{map:lawn,roughness:1}));lm.position.y=-.06;lm.receiveShadow=true;scene.add(lm);
const dirt=canvasTex(1024,1024,(x,w)=>{x.fillStyle='#c8945a';x.fillRect(0,0,w,w);speck(x,w,['#c08a50','#d09e66','#bb8449'],260,34);speck(x,w,['#a9743d','#dcb07a','#e6c294'],420,5)});
{const s=new T.Shape(),n=90;for(let i=0;i<=n;i++){const a=i/n*PI*2,c=cos(a),q=sin(a),k=.16,x=Math.sign(c)*abs(c)**k*(X2+.7+sin(a*13)*.25),y=Math.sign(q)*abs(q)**k*(Z2+.7+cos(a*17)*.25);s[i?'lineTo':'moveTo'](x,y)}const g=new T.ShapeGeometry(s);const uv=g.attributes.uv,p=g.attributes.position;for(let i=0;i<uv.count;i++)uv.setXY(i,p.getX(i)/46+.5,p.getY(i)/46+.5);const m=new T.Mesh(g.rotateX(-PI/2),mat('#fff',{map:dirt,roughness:1}));m.receiveShadow=true;scene.add(m)}
/* grass: tall behind and at the sides, short in front so it never hides the yard */
{const N=1500,b=new T.ConeGeometry(.17,1,4,3);{const p=b.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i)+.5;p.setY(i,y);p.setX(i,p.getX(i)+y*y*.28)}b.computeVertexNormals()}const m=new T.InstancedMesh(b,mat('#fff',{roughness:.9}),N),cs=['#5fa534','#78bd43','#94d158','#4d9130'];
 for(let i=0;i<N;i++){const side=i%5;let x,z,h;if(side<2){x=(random()-.5)*64;z=-Z2-1.2-random()**1.6*9;h=2.2+random()*3.4}else if(side<4){x=(side===2?-1:1)*(X2+1.3+random()**1.5*11);z=(random()-.5)*32;h=1.4+random()*2.4}else{x=(random()-.5)*60;z=Z2+1.1+random()*5;h=.4+random()*.7}O.position.set(x,-.05,z);O.rotation.set(0,random()*6.28,(random()-.5)*.3);O.scale.set(.8+random()*.8,h,.8+random()*.8);O.updateMatrix();m.setMatrixAt(i,O.matrix);m.setColorAt(i,C.set(cs[i%4]))}O.rotation.set(0,0,0);O.scale.setScalar(1);m.castShadow=true;scene.add(m)}
const stem=mat('#4d9130'),gold=mat('#ffd23f');
const daisy=(c,n=11)=>{const g=G(mesh(CY(.07,.09,3,8),stem,[0,1.5,0])),h=new T.Group();h.position.y=3;h.rotation.x=.5;h.add(mesh(SP,gold,0,[.34,.2,.34]));for(let i=0;i<n;i++){const a=i/n*PI*2;h.add(mesh(SP,c,[cos(a)*.62,0,sin(a)*.62],[.36,.07,.17],[0,-a,0]))}g.add(h);return g};
const bell=c=>{const g=G(mesh(CY(.06,.09,3.2,8),stem,[0,1.6,0]));for(let i=0;i<6;i++){const a=i*2.1;g.add(mesh(CY(.1,.3,.5,10),c,[cos(a)*.38,3.1-i*.33,sin(a)*.38],0,[sin(a)*.5,0,-cos(a)*.5]))}return g};
/* burrows */
const TC=TEAMS.map(t=>mat(COLS[t.co],{roughness:.6}));const flags=[];
for(const t of[0,1]){const x=homeX(t),s=t?1:-1,rim=mesh(new T.TorusGeometry(HOLE,.5,10,40).rotateX(PI/2),mat('#9b6431',{map:dirt}),0,[1,.8,1]),hole=new T.Mesh(new T.CircleGeometry(HOLE,40).rotateX(-PI/2),new T.MeshBasicMaterial({color:'#2a1408'}));hole.position.y=.04;const mid=new T.Mesh(new T.RingGeometry(HOLE*.62,HOLE,40).rotateX(-PI/2),new T.MeshBasicMaterial({color:'#4b2811'}));mid.position.y=.05;add(G(rim,hole,mid),x,0,0);
 for(let i=0;i<14;i++){const a=i/14*PI*2;add(G(mesh(SP,TC[t],0,[.3,.2,.3])),x+cos(a)*(HOLE+.62),.22,sin(a)*(HOLE+.62))}
 const f=new T.Group();f.add(mesh(CY(.09,.09,5,8),mat('#fcfdf2'),[0,2.5,0]),mesh(new T.BoxGeometry(2.1,1.2,.08),TC[t],[-s*1.05,4.3,0]));add(f,x+s*2.9,0,-1.7);flags.push(f);
 for(let i=0;i<16;i++)add(t?bell(TC[1]):daisy(TC[0],13),s*(X2+1.4+random()*4),0,-9+i*1.15+random()*.6,random()*6,.8+random()*.55)}
export const waveFlags=t=>flags.forEach((f,i)=>{f.children[1].rotation.y=sin(t*3+i*2)*.22});
/* background */
const white=mat('#fcfdf2'),pale=mat('#f7f2ff');for(let i=0;i<9;i++)add(daisy(pale),-24+i*6+random()*3,0,-Z2-3.5-random()*3,random(),1.2+random()*.7);
for(let i=-13;i<=13;i++)add(G(mesh(new T.BoxGeometry(2.6,15,.5),white,[0,7.5,0]),mesh(new T.ConeGeometry(1.84,2,4).rotateY(PI/4),white,[0,16,0],[1,1,.3])),i*4,0,-Z2-14);add(mesh(new T.BoxGeometry(112,1.3,.5),white),0,5,-Z2-14.5);
{const tc=mat('#c9683a',{roughness:.9}),pot=(c,h)=>{const g=G(mesh(CY(2.6,1.9,4,28),tc,[0,2,0]),mesh(CY(2.9,2.9,1,28),tc,[0,4,0]),mesh(CY(2.5,2.5,.1,28),mat('#5b3217'),[0,4.5,0]));for(let i=0;i<5;i++){const d=daisy(c,12);d.position.set(cos(i*1.3)*1.3,4,sin(i*1.3)*1.3);d.scale.setScalar(h);g.add(d)}return g};add(pot(mat('#ff7fb0'),1.3),-13,0,-Z2-8.5);add(pot(mat('#ffd23f'),1.1),19,0,-Z2-9,0,1.2);
 const red=mat('#d8352a'),skin=mat('#f3b48c'),g=G(mesh(CY(1.5,2,3.4,24),mat('#2f6fc2'),[0,2.4,0]),mesh(SP,skin,[0,4.9,0],[1.15,1.05,1.1]),mesh(new T.ConeGeometry(1.35,4,24),red,[0,7.4,0]),mesh(SP,white,[0,3.9,.75],[1.1,1.3,.7]),mesh(SP,skin,[0,4.9,1.15],[.32,.3,.3]),mesh(CY(2.04,2.04,.4,24),mat('#3b2413'),[0,1.6,0]));for(const s of[-1,1])g.add(mesh(SP,mat('#1c1220'),[s*.42,5.2,1],[.13,.16,.08]),mesh(SP,mat('#3b2413'),[s*.9,.5,.5],[.9,.6,1.2]),mesh(new T.CapsuleGeometry(.42,1.3,4,10),mat('#2f6fc2'),[s*1.75,3,.3],0,[0,0,s*.5]));add(g,3.5,0,-Z2-8.5,-.15,1.1);
 const cn=mat('#3f9c8f',{metalness:.3,roughness:.35}),w=G(mesh(CY(2.4,2.6,4.6,28),cn,[0,2.3,0]),mesh(CY(.3,.55,5,14),cn,[3.6,3.2,0],0,[0,0,-.85]),mesh(CY(1,.4,.8,18),cn,[5.6,5,0],0,[0,0,-.85]),mesh(new T.TorusGeometry(1.8,.24,10,26),cn,[-2.4,2.9,0]));add(w,-25,0,-Z2-7,.4,1.1)}
/* things in the yard */
let kit=null,now=-1;
const stone=(r,i)=>{const g=new T.IcosahedronGeometry(1,2),p=g.attributes.position;for(let k=0;k<p.count;k++){const x=p.getX(k),y=p.getY(k),z=p.getZ(k),f=1+.09*sin(x*4+i)+.08*cos(z*5+y*3+i);p.setXYZ(k,x*f,y*f,z*f)}g.computeVertexNormals();return mesh(g,mat(i%2?'#a7a59a':'#bdb9aa'),[0,r*.3,0],[r,r*.85,r])};
const shroom=r=>{const c=new T.Group();c.add(mesh(new T.SphereGeometry(r*1.25,26,14,0,PI*2,0,PI/2),mat('#e03a2c',{roughness:.45}),0,[1,.8,1]),mesh(CY(r*1.24,r*.9,.2,26),mat('#fbe9d0'),[0,-.08,0]));for(let i=0;i<8;i++){const a=i*2.4,q=i?.35+(i%3)*.27:0;c.add(mesh(SP,white,[cos(a)*sin(q)*r*1.25,cos(q)*r,sin(a)*sin(q)*r*1.25],[r*.2,r*.08,r*.2],[sin(a)*q,0,-cos(a)*q]))}c.position.y=r*1.1;return G(mesh(CY(r*.5,r*.65,r*1.2),mat('#fbe9d0'),[0,r*.55,0]),c)};
const pool=(r,c,y,o)=>{const s=new T.Shape(),n=44;for(let i=0;i<=n;i++){const a=i/n*PI*2,q=r*(1+.05*sin(a*5+r*9)+.04*cos(a*3));s[i?'lineTo':'moveTo'](cos(a)*q,sin(a)*q)}const m=new T.Mesh(new T.ShapeGeometry(s).rotateX(-PI/2),mat(c,o));m.position.y=y;m.receiveShadow=true;return m};
export function setYard(i){if(i===now)return;now=i;if(kit)scene.remove(kit);kit=new T.Group();const Y=YARDS[i],at=(o,x,z)=>{o.position.x=x;o.position.z=z;kit.add(o)};
 for(const[x,z,r]of Y.mud){at(pool(r*1.05,'#7a4a24',.015,{roughness:.55}),x,z);at(pool(r*.8,'#633919',.022,{roughness:.4}),x,z);for(let k=0;k<7;k++){const a=k*.9+x,q=r*(.3+k%3*.25);const b=mesh(SP,mat('#8a572c'),[0,.03,0],[.22,.1,.18]);at(b,x+cos(a)*q,z+sin(a)*q)}}
 for(const[x,z,r]of Y.water){at(pool(r*1.12,'#a87643',.015,{roughness:1}),x,z);at(pool(r,'#4fb7e0',.025,{roughness:.08,metalness:.1}),x,z);at(pool(r*.55,'#86d6f0',.032,{roughness:.08}),x,z)}
 Y.rocks.forEach(([x,z,r,b],k)=>at(b?shroom(r):stone(r,k),x,z));kit.traverse(m=>{if(m.isMesh)m.receiveShadow=true});scene.add(kit)}
/* A mushroom that was just hit wobbles. */
export function boing(x,z){const g=kit?.children.find(o=>o.isGroup&&Math.hypot(o.position.x-x,o.position.z-z)<4);if(g)g.w=1}
export function wobble(dt){for(const g of kit?.children||[])if(g.w>0){g.w=Math.max(0,g.w-dt*2);const s=sin(g.w*22)*g.w*.22;g.scale.set(1+s,1-s,1+s)}}
