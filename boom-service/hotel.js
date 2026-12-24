// The hotel: tiled floors, pillars, luggage, conveyor belts, the wallpapered back wall, and everything that explodes.
import {T,scene,hemi,sun,merge,canvasTex,puff,O,C} from '../shared/stage.js';
import {lerp,ease} from '../shared/util.js';
import {FUSE,FIRE,EDGE,belt,reach} from './grid.js';
const{sin,cos,PI,max,min,abs,floor,random,hypot,exp}=Math,TAU=PI*2;
export const LOOK=[
 {a:'#f3e6d2',b:'#c9bfae',carpet:'#8a1c3a',trim:'#d9a441',wall:'#e58a92',wall2:'#d9707f',stone:'#fff6ea',sky:['#ffd9a0','#ff9f8a'],bg:'#5c1029'},
 {a:'#eef1e2',b:'#a3d2ba',carpet:'#1f5d58',trim:'#e0b04c',wall:'#8fd3b8',wall2:'#74bfa3',stone:'#eef6f2',sky:['#bdeaff','#ffffff'],bg:'#123f3c'},
 {a:'#e2f7fa',b:'#86d0e6',carpet:'#16557f',trim:'#f0cf7a',wall:'#6cc0dc',wall2:'#51aacb',stone:'#ffffff',sky:['#8fe0ff','#e9fbff'],bg:'#0d3757'},
 {a:'#5a4c8f',b:'#40356f',carpet:'#1a1540',trim:'#ffc94d',wall:'#4a3a86',wall2:'#3d2f73',stone:'#cfc4ff',sky:['#0c0a2c','#5a2f8a'],bg:'#0f0b29'}];
hemi.color.set('#fff6ea');hemi.groundColor.set('#c98a8a');hemi.intensity=1.65;sun.color.set('#fff0d2');sun.intensity=2.05;
const S=new T.SphereGeometry(1,16,12),half=new T.SphereGeometry(1,22,10,0,TAU,0,PI/2),box=new T.BoxGeometry(1,1,1),cyl=(a,b,h,n=16)=>new T.CylinderGeometry(a,b,h,n),W0=[1,1,1];
const std=(o={})=>new T.MeshStandardMaterial({vertexColors:true,roughness:.6,...o}),inst=(g,m,n)=>{const o=new T.InstancedMesh(g,m,n);o.frustumCulled=false;o.castShadow=o.receiveShadow=true;o.count=0;scene.add(o);return o},white=g=>merge([[g,'#ffffff',[0,0,0]]]);
const tiles=inst(new T.BoxGeometry(.97,.2,.97),new T.MeshStandardMaterial({roughness:.35}),221);tiles.castShadow=false;tiles.setColorAt(0,C.set('#fff'));
const BR='#e2ac42',pillarG=merge([[box,BR,[0,.07,0],[.96,.14,.96]],[box,'#ffffff',[0,.2,0],[.86,.14,.86]],[cyl(.33,.38,.62,20),'#ffffff',[0,.56,0]],[cyl(.41,.41,.07,20),BR,[0,.3,0]],[cyl(.41,.36,.09,20),BR,[0,.89,0]],[box,'#ffffff',[0,1,0],[.9,.15,.9]],[S,BR,[0,1.12,0],[.2,.14,.2]]]),pillars=inst(pillarG,std({roughness:.4}),60);pillars.setColorAt(0,C.set('#fff'));
/* Luggage: a strapped trunk, two stacked cases, and hatboxes. White parts take the case's colour. */
const DK='#5a2e1f',TN='#f0c98a',bags=[
 merge([[box,'#ffffff',[0,.37,0],[.84,.7,.62]],[box,DK,[-.24,.38,0],[.09,.74,.66]],[box,DK,[.24,.38,0],[.09,.74,.66]],[box,BR,[0,.52,.33],[.16,.13,.05]],...[-1,1].flatMap(a=>[-1,1].flatMap(b=>[.06,.68].map(y=>[box,BR,[a*.39,y,b*.28],[.11,.1,.11]]))),[new T.TorusGeometry(.12,.03,6,14,PI),DK,[0,.72,0]]]),
 merge([[box,'#ffffff',[0,.22,0],[.86,.4,.6]],[box,TN,[0,.22,0],[.88,.06,.62]],[box,TN,[.03,.57,-.02],[.7,.3,.5],[0,.16,0]],[box,'#ffffff',[.03,.57,-.02],[.72,.07,.52],[0,.16,0]],[box,BR,[-.2,.26,.31],[.1,.09,.04]],[box,BR,[.2,.26,.31],[.1,.09,.04]],[new T.TorusGeometry(.1,.025,6,12,PI),DK,[.03,.72,-.02],W0,[0,.16,0]]]),
 merge([[cyl(.4,.4,.36,24),'#ffffff',[0,.18,0]],[cyl(.43,.43,.1,24),TN,[0,.38,0]],[cyl(.29,.29,.28,22),TN,[.04,.56,0]],[cyl(.32,.32,.09,22),'#ffffff',[.04,.72,0]],[box,DK,[0,.19,.4],[.09,.36,.03]],[S,DK,[.04,.79,0],[.13,.06,.07]]])].map(g=>{const m=inst(g,std({roughness:.55}),160);m.setColorAt(0,C.set('#fff'));return m}),BAGC=['#c8452f','#2f8f86','#e09a2f','#7c4a9c','#3f6fc0','#d8577f','#6d8f3c'];
const trunk=inst(merge([[box,'#3b2347',[0,.42,0],[.94,.84,.94]],...[-1,1].flatMap(a=>[[box,BR,[a*.3,.43,0],[.1,.88,.97]],[box,BR,[0,.43,a*.3],[.97,.88,.1]]]),[box,BR,[0,.86,0],[.4,.05,.4]]]),std({roughness:.4}),221);
/* Cloches and what they do */
const clocheG=merge([[cyl(.44,.36,.07,28),'#f1b944',[0,.05,0]],[half,'#e9eef5',[0,.09,0],[.37,.4,.37]],[cyl(.385,.385,.05,28),'#c3ccd9',[0,.11,0]],[cyl(.03,.03,.08,8),'#f1b944',[0,.51,0]],[S,'#f1b944',[0,.58,0],[.075,.075,.075]],[S,'#ffffff',[-.14,.36,.2],[.08,.1,.05],[0,-.6,0]]]),cl=inst(clocheG,std({roughness:.18,metalness:.25,emissive:'#7d8aa0',emissiveIntensity:.25}),80);cl.setColorAt(0,C.set('#fff'));
const fire=inst(new T.IcosahedronGeometry(1,2),new T.MeshBasicMaterial(),700);fire.castShadow=fire.receiveShadow=false;fire.setColorAt(0,C.set('#fff'));
const fallS=inst(cyl(.46,.46,.02,24),new T.MeshBasicMaterial({color:'#7a0f26',transparent:true,opacity:.75,depthWrite:false}),40);fallS.castShadow=false;
const belts=inst(white(new T.BoxGeometry(.98,.05,.98)),new T.MeshStandardMaterial({color:'#39444c',roughness:.7}),60),chev=(()=>{const s=new T.Shape([[-.3,-.16],[0,.12],[.3,-.16],[.3,.02],[0,.3],[-.3,.02]].map(p=>new T.Vector2(...p))),m=inst(new T.ShapeGeometry(s).rotateX(PI/2),new T.MeshBasicMaterial({color:'#ffd35c',side:2}),60);m.castShadow=false;return m})();
/* Upgrades, each floating over a brass disc */
export const ITEMS=['Extra cloche','Bigger blast','Faster skates','Kicking boots','Pillow: takes one hit'];
const disc=[cyl(.34,.34,.05,24),'#ffd35c',[0,-.36,0]],up=[
 merge([disc,[cyl(.33,.27,.05,20),'#ffffff',[0,-.16,0]],[half,'#e9eef5',[0,-.13,0],[.27,.3,.27]],[S,'#e23b4e',[0,.2,0],[.07,.07,.07]]]),
 merge([disc,[cyl(.14,.16,.34,14),'#e8352b',[0,-.08,0]],[cyl(.06,.13,.12,14),'#e8352b',[0,.14,0]],[cyl(.07,.07,.12,12),'#3f9b4a',[0,.26,0]],[cyl(.165,.165,.15,14),'#fff3d0',[0,-.08,0]],[S,'#ff9d2e',[0,-.08,.15],[.05,.08,.03]]]),
 merge([disc,[box,'#ffffff',[-.04,.08,0],[.2,.3,.2]],[box,'#ffffff',[.06,-.06,0],[.42,.14,.2]],[box,'#29a7c9',[-.04,.18,0],[.22,.07,.22]],[box,'#29a7c9',[.03,-.15,0],[.5,.05,.16]],...[-.12,.18].flatMap(x=>[.09,-.09].map(z=>[cyl(.07,.07,.05,12),'#ff6b9a',[x,-.22,z],W0,[PI/2,0,0]]))]),
 merge([disc,[cyl(.12,.13,.36,14),'#7b4a2a',[-.06,.04,0]],[S,'#7b4a2a',[.08,-.13,0],[.24,.12,.13]],[cyl(.15,.15,.07,14),'#ffd9a0',[-.06,.2,0]],[box,'#3a2114',[.03,-.23,0],[.44,.06,.22]]]),
 merge([disc,[S,'#ffffff',[0,0,0],[.33,.2,.14]],...[-1,1].flatMap(a=>[-1,1].map(b=>[S,'#ffffff',[a*.25,b*.13,0],[.1,.08,.07]])),[box,'#8fc4ff',[0,0,.02],[.05,.36,.27]]])].map(g=>inst(g,std({roughness:.4,emissive:'#ffffff',emissiveIntensity:.12}),60));
let world=null,key='',spin=[],flash=[];
export const X=(V,x)=>x-(V.W-1)/2,Z=(V,z)=>z-(V.H-1)/2;
function room(V){const L=LOOK[V.fi],w=V.W/2,h=V.H/2;if(world){scene.remove(world);world.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.map?.dispose()}})}world=new T.Group();scene.add(world);spin=[];scene.background=new T.Color(L.bg);
 const add=(g,m,p=[0,0,0],r)=>{const o=new T.Mesh(g,m);o.position.set(...p);r&&o.rotation.set(...r);o.receiveShadow=true;world.add(o);return o};
 /* carpet with a woven pattern */
 const pat=canvasTex(128,128,(x,s)=>{x.fillStyle=L.carpet;x.fillRect(0,0,s,s);x.strokeStyle=L.trim;x.globalAlpha=.34;x.lineWidth=5;for(const[a,b]of[[0,0],[s,0],[0,s],[s,s],[s/2,s/2]]){for(const r of[18,36,54]){x.beginPath();x.arc(a,b,r,0,TAU);x.stroke()}}},26,20);add(new T.PlaneGeometry(64,50).rotateX(-PI/2),new T.MeshStandardMaterial({map:pat,roughness:.95}),[0,-.22,0]);
 const g=[],lit=[],e=EDGE,fr=(d,y,t,c,H=.1)=>{g.push([box,c,[0,y,-h-d],[2*(w+d)+t,H,t]],[box,c,[0,y,h+d],[2*(w+d)+t,H,t]],[box,c,[-w-d,y,0],[t,H,2*(h+d)+t]],[box,c,[w+d,y,0],[t,H,2*(h+d)+t]])};
 fr(.12,-.02,.2,BR,.26);fr(e-.5+.02,-.17,1.0,L.wall2,.08);fr(e-1.02,-.13,.08,BR,.05);fr(e+.06,-.13,.08,BR,.05);
 /* the back wall: panels, windows, two lifts */
 const zb=-h-e-1.15,wide=46;g.push([box,L.wall,[0,2.2,zb-.3],[wide,5,.5]],[box,L.stone,[0,.25,zb],[wide,.7,.2]],[box,BR,[0,.63,zb+.02],[wide,.07,.22]],[box,BR,[0,4.3,zb],[wide,.12,.3]]);
 for(let i=-9;i<=9;i++){const x=i*2.5;if(abs(i)===2){/* lift */g.push([box,BR,[x,1.75,zb+.02],[1.9,3.1,.16]],[box,'#b9c2cf',[x-.4,1.65,zb+.1],[.76,2.7,.1]],[box,'#cfd7e2',[x+.4,1.65,zb+.1],[.76,2.7,.1]],[half,L.stone,[x,3.35,zb+.1],[.55,.45,.1]]);const n=add(box.clone(),new T.MeshBasicMaterial({color:'#7a1f33'}),[x,3.48,zb+.24]);n.scale.set(.05,.4,.03);spin.push(t=>{n.rotation.z=sin(t*.7+i)*1.1})}
  else if(i%2){const m=add(new T.PlaneGeometry(1.5,2.5),new T.MeshBasicMaterial({map:canvasTex(96,160,(c,a,b)=>{const q=c.createLinearGradient(0,0,0,b);q.addColorStop(0,L.sky[0]);q.addColorStop(1,L.sky[1]);c.fillStyle=q;c.fillRect(0,0,a,b);if(V.fi===3){c.fillStyle='#fff';for(let k=0;k<26;k++)c.fillRect(random()*a,random()*b*.6,1.6,1.6);for(let k=0;k<6;k++){const H=30+random()*60;c.fillStyle='#17113d';c.fillRect(k*17-3,b-H,16,H);c.fillStyle='#ffd35c';for(let y=b-H+5;y<b-3;y+=8)for(const u of[2,8])if(random()<.55)c.fillRect(k*17-3+u,y,3,4)}}else{c.fillStyle='#ffffffcc';for(const[u,v,r]of[[30,50,12],[46,46,16],[62,52,11],[70,90,9],[58,88,12]]){c.beginPath();c.arc(u,v,r,0,TAU);c.fill()}}})}),[x,2.35,zb-.03]);g.push([box,BR,[x,3.65,zb],[1.75,.12,.16]],[box,BR,[x,1.05,zb+.04],[1.75,.12,.25]],[box,BR,[x-.8,2.35,zb],[.1,2.6,.14]],[box,BR,[x+.8,2.35,zb],[.1,2.6,.14]],[box,BR,[x,2.35,zb],[.05,2.5,.08]])}
  else{g.push([box,L.wall2,[x,2.4,zb-.03],[1.5,2.4,.06]],[cyl(.05,.05,.4,8),BR,[x,2.3,zb+.15]]);lit.push([S,'#fff1c4',[x,2.65,zb+.2],[.2,.24,.2]])}}
 /* furniture down the sides and in front */
 const palm=(x,z)=>{g.push([cyl(.42,.3,.6,14),BR,[x,.08,z]],[cyl(.07,.1,1.3,8),'#8a5a36',[x,.9,z]]);for(let i=0;i<9;i++){const a=i/9*TAU;g.push([S,i%2?'#3f9b5a':'#57b36c',[x+sin(a)*.62,1.6+(i%3)*.12,z+cos(a)*.62],[.17,.05,.68],[.45,a,0]])}},chair=(x,z,r)=>{const u=sin(r),v=cos(r);g.push([box,L.wall2,[x,.2,z],[1.3,.5,1.2],[0,r,0]],[box,L.wall,[x-u*.55,.65,z-v*.55],[1.3,1.1,.3],[0,r,0]],[box,L.stone,[x+u*.05,.5,z+v*.05],[.95,.18,.9],[0,r,0]])},lamp=(x,z)=>{g.push([cyl(.3,.35,.08,16),BR,[x,-.14,z]],[cyl(.04,.04,2,8),BR,[x,.85,z]]);lit.push([cyl(.28,.5,.55,18),'#ffe9b0',[x,2,z]])};
 for(const s of[-1,1]){const x=s*(w+e+1.6);palm(x,-h-.8);chair(x+s*.5,-h*.35,-s*PI/2);lamp(x+s*.1,-h*.35+1.4);chair(x+s*.5,h*.45,-s*PI/2);palm(x,h+.9);palm(x+s*3.4,0);lamp(x+s*3,-h);chair(x+s*4,h*.7,-s*PI/2)}
 const m=add(merge(g),std({roughness:.55}));m.castShadow=true;add(merge(lit),new T.MeshBasicMaterial({vertexColors:true}))}
const put=(m,i,x,y,z,s=1,r=0,sy=s,rz=0)=>{O.position.set(x,y,z);O.rotation.set(0,r,rz);O.scale.set(s,sy,s);O.updateMatrix();m.setMatrixAt(i,O.matrix)},done=(m,n)=>{m.count=n;m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true};
const A=new T.Color(),B=new T.Color(),HOT=new T.Color('#ff3b2f'),YE=new T.Color('#ffe45c'),OR=new T.Color('#ff6a1a'),PK=new T.Color('#e81f5a'),heat=new Float32Array(221);
export function drawHotel(V,dt,t){const k=[V.fi,V.W,V.H].join();if(k!==key){key=k;room(V)}const L=LOOK[V.fi],{W,H}=V,N=W*H;for(const f of spin)f(t);
 /* Tiles a cloche is about to reach warm up, so everyone can see where not to stand. */
 heat.fill(0);for(const b of V.B){if(b.fly)continue;const h=.38+.5*(1-min(1,b.t/FUSE))*(.75+.25*sin(t*16));for(const c of reach(V,Math.round(b.x),Math.round(b.z),b.r))heat[c]=max(heat[c],h)}for(const f of V.F)heat[f.c]=.8;
 A.set(L.a);B.set(L.b);let np=0,nt=0,nb=0,nc=0;const bn=[0,0,0];for(let c=0;c<N;c++){const x=c%W,z=floor(c/W),u=X(V,x),v=Z(V,z);put(tiles,c,u,-.1,v);tiles.setColorAt(c,C.copy((x+z)%2?B:A).lerp(HOT,heat[c]));const q=V.C[c];
  if(q===1){put(pillars,np,u,0,v,1,0,.72);pillars.setColorAt(np++,C.set(L.stone))}else if(q===2){const j=(c*7+x*3)%3,r=(c*13%7-3)*.05;put(bags[j],bn[j],u,0,v,1,r+(c%5===0?PI/2:0));bags[j].setColorAt(bn[j]++,C.set(BAGC[(c*5+z)%7]))}else if(q===3)put(trunk,nt++,u,0,v);
  const d=belt(V,x,z);if(d[0]||d[1]){put(belts,nb++,u,.02,v);const f=(t*1.7)%1-.5;put(chev,nc++,u+d[0]*f*.7,.055,v+d[1]*f*.7,.9,Math.atan2(d[0],d[1]))}}
 for(const f of V.F){const u=X(V,f.c%W),v=Z(V,floor(f.c/W));put(trunk,nt++,u,f.t*f.t*18,v,1,f.t)}let fs=0;for(const f of V.F)if(fs<40)put(fallS,fs++,X(V,f.c%W),.03,Z(V,floor(f.c/W)),1.05-f.t*.5);
 done(tiles,N);done(pillars,np);bags.forEach((m,j)=>done(m,bn[j]));done(trunk,nt);done(belts,nb);done(chev,nc);done(fallS,fs);
 let n=0;for(const b of V.B){const q=1-min(1,b.t/FUSE),w=.5+.5*sin(t*(6+q*22)),s=1+w*(.05+q*.16);let x=b.x,z=b.z,y=.04;if(b.fly>0){const f=1-min(1,b.fly/.7);x=lerp(b.ox,b.x,f);z=lerp(b.oz,b.z,f);y=sin(f*PI)*2.6+.1}put(cl,n,X(V,x),y,Z(V,z),s,b.id+(b.fly?t*9:0),s*(1+(1-w)*q*.12),sin(t*31+b.id)*q*.09);cl.setColorAt(n++,C.set('#ffffff').lerp(HOT,q*q*w*.85));if(!b.fly&&random()<dt*(3+q*16))puff(X(V,x),.62,Z(V,z),1,q>.6?'#ffb84a':'#ffffff',.6,.09,1)}done(cl,n);
 n=0;for(const x of V.X){const k=1-x.t/FIRE,u=X(V,x.c%W),v=Z(V,floor(x.c/W)),s=min(1,k*7)*(1-max(0,k-.45)/.55)**.7;C.copy(YE).lerp(k<.4?OR:PK,min(1,k*(k<.4?2:1)));for(let j=0;j<3&&n<700;j++){const a=x.c*2.4+j*2.1;put(fire,n,u+sin(a)*.2,.3+j*.2+k*.5,v+cos(a)*.2,max(.001,s*(.56-j*.12)));fire.setColorAt(n++,j===1?A.copy(C).lerp(YE,.45):C)}}done(fire,n);
 const ni=[0,0,0,0,0];for(const i of V.I){const m=up[i.k],q=ni[i.k];if(q<60){put(m,q,X(V,i.c%W),.44+sin(t*3+i.c)*.05,Z(V,floor(i.c/W)),1.08,sin(t*1.4+i.c)*.5);ni[i.k]++}}up.forEach((m,j)=>done(m,ni[j]));O.rotation.set(0,0,0);O.scale.setScalar(1)}
export function boomFx(V,x,z,r){const u=X(V,x),v=Z(V,z);puff(u,.6,v,16,'#fff2a8',6,.24,2.4);puff(u,.6,v,10,'#ff8a2b',5,.2,3);puff(u,.8,v,8,'#ff3f78',6,.16,3)}
