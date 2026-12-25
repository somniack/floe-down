// The buttes: sky, far mesas, strata, ledges, pickups and the rising flood. Everything is faceted rock.
import {T,scene,cam,hemi,sun,canvasTex,merge,puff,calm} from '../shared/stage.js';
import {RG,C,H,SHAKE,GONE,build,at} from './climb.js';
const{sin,cos,PI,min,max,abs,ceil,floor,random}=Math,TAU=PI*2;
export const LOOK=[
 {sky:['#16737f','#5fb7a8','#f9d68a','#f79a4e'],fog:'#f8bd72',rock:['#d9673a','#ec9453','#bf4c2c','#f3b873','#a93d29'],top:'#a9c25a',lip:'#7d9c3f',ground:'#e2a75f',far:'#c7683f',water:'#1fa3a0',foam:'#e9fff4',sun:'#fff1c4',hemi:['#fff3d6','#c26d45',1.5],key:['#ffe3ae',2.7]},
 {sky:['#7ac7d8','#b9e6da','#fff0cf','#ffd0c0'],fog:'#ffdcc8',rock:['#f58aa4','#ffc3b8','#e56a8c','#fff0dc','#d6557c'],top:'#fff7e6',lip:'#ffd9a8',ground:'#f9c7b0',far:'#ef9fb0',water:'#35bfb2',foam:'#ffffff',sun:'#ffffff',hemi:['#ffffff','#e78fa0',1.7],key:['#fff0dd',2.2]},
 {sky:['#123c70','#3d86b8','#a9dbe6','#f1fafa'],fog:'#cfe9ee',rock:['#5a80a6','#7ea8c6','#416189','#b4d2e0','#33507a'],top:'#ffffff',lip:'#cfe6f2',ground:'#dfeef4',far:'#7fa9c6',water:'#17639b',foam:'#e8fbff',sun:'#fffbe8',hemi:['#eaf7ff','#51779c',1.6],key:['#fff6e2',2.3]},
 {sky:['#0e0a2b','#2d1a5c','#8a2f72','#ff7a45'],fog:'#a83c62',rock:['#5a3a8c','#7a4a9c','#432b70','#a0599c','#33205a'],top:'#6fd0a4',lip:'#3f9c80',ground:'#4a2c66',far:'#4a2460',water:'#ff5a14',foam:'#ffe27a',sun:'#ffe9c9',hemi:['#b9a4ff','#ff6a3a',1.35],key:['#ffd0b0',2.2],lava:1}];
const seedR=s=>()=>(s=(s*16807)%2147483647)/2147483647,P=(r,s,y)=>{const a=s/RG;return[sin(a)*r,y,cos(a)*r]};
/* A bag of flat triangles with a colour each. */
class Rock{constructor(){this.p=[];this.c=[]}tri(a,b,c,k){this.p.push(...a,...b,...c);for(let i=0;i<3;i++)this.c.push(k.r,k.g,k.b)}quad(a,b,c,d,k){this.tri(a,b,c,k);this.tri(a,c,d,k)}
 geo(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));g.computeVertexNormals();return g}}
const K=c=>new T.Color(c),shift=(c,v)=>{const k=new T.Color(c);k.offsetHSL(0,0,v);return k};
export const stone=new T.MeshStandardMaterial({vertexColors:true,roughness:.95,flatShading:true}),glass=new T.MeshStandardMaterial({vertexColors:true,roughness:.12,metalness:.1,flatShading:true,emissive:'#2c6c94',emissiveIntensity:.35});
function slab(B,s,w,z,{top,lip,rock},r,o={}){const n=max(2,ceil(w/.8)),ro=o.out||9,th=o.th||.5,V=[];for(let i=0;i<=n;i++){const x=s-w/2+w*i/n,e=(i===0||i===n)&&!o.full?.35:0,j=o.full&&i===n?V[0].j:[r(),r(),r()];V.push({x,j,a:P(6.5,x,z),b:P(ro-e+j[0]*.22,x,z),c:P(ro+.05-e+j[0]*.22,x,z-.17),d:P(ro-.25-e+j[1]*.2,x,z-th-j[1]*.2),f:P(6.5,x,z-th-.7-j[2]*.6)})}
 for(let i=0;i<n;i++){const p=V[i],q=V[i+1],v=(p.j[0]-.5)*.07;B.quad(p.b,q.b,q.a,p.a,shift(top,v*.6));B.quad(p.c,q.c,q.b,p.b,shift(lip,v));B.quad(p.d,q.d,q.c,p.c,shift(rock[0],v));B.quad(p.f,q.f,q.d,p.d,shift(rock[2],v))}
 if(!o.full)for(const[v,f]of[[V[0],0],[V[n],1]]){const k=K(rock[4]),t=f?[[v.a,v.b,v.c],[v.a,v.c,v.d],[v.a,v.d,v.f]]:[[v.a,v.c,v.b],[v.a,v.d,v.c],[v.a,v.f,v.d]];for(const q of t)B.tri(...q.toReversed(),k)}}
const cyl=(a,b,h,n=14)=>new T.CylinderGeometry(a,b,h,n),box=new T.BoxGeometry(1,1,1),ball=new T.SphereGeometry(1,16,12),wood='#b0703a',wood2='#8d5429';
function planks(w){const r=[],n=max(3,floor(w/.62));for(let i=0;i<n;i++){const x=-w/2+w*(i+.5)/n,a=x/RG;r.push([box,i%2?wood:'#c58449',[sin(a)*7.85,-.12,cos(a)*7.85],[w/n*.9,.2,2.3],[0,a,(i%3-1)*.05]])}for(const e of[-1,1]){const a=e*w*.3/RG;r.push([box,wood2,[sin(a)*7.6,-.36,cos(a)*7.6],[.2,.26,2],[0,a,0]])}return merge(r)}
function drum(w){return merge([[cyl(w/2,w/2*.78,1,18),'#b8402f',[0,-.62,0]],[cyl(w/2+.08,w/2+.08,.2,18),'#fff0d2',[0,-.1,0]],...Array.from({length:9},(_,i)=>{const a=i/9*TAU;return[box,'#ffd257',[sin(a)*w*.455,-.6,cos(a)*w*.455],[.12,.72,.08],[0,a,(i%2?1:-1)*.35]]})])}
function lift(w){const r=[[box,'#5b6b7d',[0,-.16,RG-.1],[w,.3,2.1]],[box,'#ffd257',[0,-.05,RG+.96],[w,.12,.08]]];for(const e of[-1,1])r.push([cyl(.26,.26,.3,12),'#2c3442',[e*w*.3,-.45,RG-.5],[1,1,1],[PI/2,0,0]],[ball,'#ffe58a',[e*(w/2-.15),.12,RG+.8],[.16,.2,.16]]);return merge(r)}
const paint=new T.MeshStandardMaterial({vertexColors:true,roughness:.6}),gold=new T.MeshStandardMaterial({color:'#ffc72e',roughness:.22,metalness:.55,emissive:'#a85f00',emissiveIntensity:.5});
const bellG=new T.LatheGeometry([[0,.42],[.13,.4],[.2,.28],[.24,0],[.36,-.2],[.4,-.26],[0,-.26]].map(p=>new T.Vector2(...p)),16),chiliG=merge([[new T.TubeGeometry(new T.QuadraticBezierCurve3(new T.Vector3(-.1,.36,0),new T.Vector3(.3,.05,0),new T.Vector3(-.12,-.45,0)),10,.15,8),'#e8321f',[0,0,0]],[ball,'#e8321f',[-.1,.34,0],[.17,.14,.16]],[ball,'#e8321f',[-.13,-.45,0],[.13,.14,.13]],[cyl(.03,.05,.24,6),'#3f8f3a',[-.16,.55,0],[1,1,1],[0,0,.3]]]);
const curl=k=>{const p=[];for(let i=0;i<=16;i++){const a=i/16*PI*1.7,r=.34*(1-i/16*.55);p.push(new T.Vector3(k*(.1+i/16*.22),sin(a)*r,-.34+cos(a)*r+0))}return new T.TubeGeometry(new T.CatmullRomCurve3(p),18,.1,7)},hornG=merge([[curl(1),'#fff',[0,0,.2],[1.15,1.15,1.15]],[curl(-1),'#fff',[0,0,.2],[1.15,1.15,1.15]]]);
/* ---------- scenery that stays ---------- */
const world=new T.Group();scene.add(world);const sunny=new T.Mesh(new T.CircleGeometry(15,40),new T.MeshBasicMaterial({fog:false}));scene.add(sunny);scene.fog=new T.Fog('#fff',40,190);cam.far=420;
const RD=[6.4,7.6,8.8,10.2,11.8,13.6,15.6,18,21,25,30,37,46,60,85,125,210],wg=new T.BufferGeometry(),WN=64;{const p=[],ix=[],c=[];RD.forEach((r,i)=>{for(let j=0;j<WN;j++){const a=(j+(i%2)*.5)/WN*TAU;p.push(sin(a)*r,0,cos(a)*r);const u=.8+random()*.4;c.push(u,u,u)}});wg.setAttribute('color',new T.Float32BufferAttribute(c,3));for(let i=0;i<RD.length-1;i++)for(let j=0;j<WN;j++){const a=i*WN+j,b=i*WN+(j+1)%WN,c=a+WN,d=b+WN;i%2?ix.push(a,c,d,a,d,b):ix.push(a,c,b,b,c,d)}wg.setAttribute('position',new T.Float32BufferAttribute(p,3));wg.setIndex(ix)}
const sea=new T.Mesh(wg,new T.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.3,transparent:true,opacity:.94})),foam=new T.Mesh(new T.RingGeometry(6.4,7.7,40).rotateX(-PI/2),new T.MeshBasicMaterial({transparent:true,opacity:.75}));scene.add(sea,foam);sea.receiveShadow=true;
export let theme=LOOK[0],tower=null;let live={},key='';
export function setTower(bi,seed){const k=bi+'.'+seed;if(k===key)return tower;key=k;const t=theme=LOOK[bi],TT=tower=build(bi,seed),r=seedR(seed*13+7);
 world.traverse(o=>{if(o.isMesh&&o.own)o.geometry.dispose()});world.clear();live={cr:new Map(),drums:new Map(),lifts:[],items:new Map()};const add=(g,m,x=0)=>{const o=new T.Mesh(g,m);o.own=1;o.castShadow=o.receiveShadow=true;o.rotation.y=x/RG;world.add(o);return o};
 scene.background?.dispose?.();scene.background=canvasTex(4,512,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);t.sky.forEach((c,i)=>g.addColorStop([0,.32,.62,.8][i],c));x.fillStyle=g;x.fillRect(0,0,w,h)});scene.fog.color.set(t.fog);sunny.material.color.set(t.sun);
 hemi.color.set(t.hemi[0]);hemi.groundColor.set(t.hemi[1]);hemi.intensity=t.hemi[2];sun.color.set(t.key[0]);sun.intensity=t.key[1];sea.material.color.set(t.water);sea.material.emissive.set(t.lava?'#ff3c00':t.water);sea.material.emissiveIntensity=t.lava?.45:.1;foam.material.color.set(t.foam);
 /* The butte itself: rings of rock, each layer its own colour and width. */
 const B=new Rock(),N=30,rings=[];let y=-1;while(y<H){const h=min(.9+r()*1.7,H-y+.01),R0=6.75-r()*.5;rings.push([y,R0],[y+h,R0-.05-r()*.25]);y+=h}const J=rings.map(()=>Array.from({length:N},()=>(r()-.5)*.3));
 for(let i=0;i<rings.length-1;i++){const lay=i>>1,k=t.rock[(lay*7+(lay>>2))%5],edge=i%2;for(let j=0;j<N;j++){const q=(j+1)%N,v=(ii,jj)=>{const a=jj/N*TAU,R=rings[ii][1]+J[ii][jj];return[sin(a)*R,rings[ii][0],cos(a)*R]};B.quad(v(i,j),v(i,q),v(i+1,q),v(i+1,j),edge?shift(k,.06):shift(k,(J[i][j])*.16))}}
 const I=new Rock();for(const l of TT.L){if(l.top)slab(B,0,C,l.z,t,r,{full:1,out:9.5,th:.9});else if(!l.id)continue;
  else if(l.k===0)slab(B,l.x,l.w,l.z,t,r);else if(l.k===3){slab(I,l.x,l.w,l.z,{top:'#d8f6ff',lip:'#a6e4fa',rock:['#7cc9ec','','#58aedb','','#6cbbe2']},r,{th:.32});for(let j=0;j<l.w;j++){const x=l.x-l.w/2+.4+j*.9,h=.5+r()*.9,p=q=>P(8.5+cos(q)*.16,x+sin(q)*.16,l.z-.45),tip=P(8.45,x,l.z-.5-h);for(let m=0;m<4;m++)I.tri(p(m*1.571),tip,p(m*1.571+1.571),K('#bdeeff'))}}
  else if(l.k===1){const o=add(planks(l.w),paint,l.x);o.position.y=l.z;live.cr.set(l.id,o)}
  else if(l.k===2){const g=new T.Group(),o=new T.Mesh(drum(l.w),paint);o.own=1;o.castShadow=true;g.add(o);g.position.set(...P(RG,l.x,l.z));g.rotation.y=l.x/RG;world.add(g);live.drums.set(l.id,{g,s:1,v:0});slab(B,l.x,l.w*.6,l.z-1.05,t,r,{out:8.6})}
  else{const o=add(lift(l.w),paint);o.position.y=l.z;live.lifts.push([l,o])}
  if(l.k===0&&r()<.3){const x=l.x+(r()-.5)*l.w*.6;tuft(B,x,l.z,t,bi,r)}}
 /* The summit: a flag for the winner. */
 for(let j=0;j<18;j++){const a=j/18*C,b=(j+1)/18*C;B.tri(P(6.6,a,H),P(6.6,b,H),[0,H+1.6,0],shift(t.top,(j%2)*.04-.02))}
 add(B.geo(),stone);if(I.p.length)add(I.geo(),glass);
 const pole=new T.Mesh(cyl(.12,.16,7,8),paint.clone());pole.material=new T.MeshStandardMaterial({color:'#fff3dc'});pole.position.y=H+4.5;const flag=new T.Mesh(new T.PlaneGeometry(3.4,2,8,1),new T.MeshStandardMaterial({color:'#e8321f',side:2,roughness:.9}));flag.position.set(1.8,H+6.8,0);live.flag=flag;live.pole=pole;world.add(pole,flag);
 /* Plain, rocks and far mesas. */
 const G=new Rock(),gr=new T.Mesh(new T.CircleGeometry(230,40).rotateX(-PI/2),new T.MeshStandardMaterial({color:t.ground,roughness:1}));gr.receiveShadow=true;world.add(gr);
 const mesa=(cx,cz,R0,h,k)=>{const n=9,a0=r()*6,st=3+floor(r()*2),pr=[[0,R0*1.35],[h*.45,R0*1.02]];for(let i=0;i<st;i++){const u=.45+.55*(i+1)/st;pr.push([h*u-.01,R0*(1-.05*i)],[h*u,R0*(.9-.07*i)])}const jj=Array.from({length:n},()=>.82+r()*.36);for(let i=0;i<pr.length-1;i++)for(let j=0;j<n;j++){const v=(ii,m)=>{const a=a0+m/n*TAU,R=pr[ii][1]*jj[m%n];return[cx+sin(a)*R,pr[ii][0],cz+cos(a)*R]};G.quad(v(i,j),v(i,j+1),v(i+1,j+1),v(i+1,j),shift(k[(i+1)%k.length],(j%2)*.03))}for(let j=0;j<n;j++){const v=m=>{const a=a0+m/n*TAU,R=pr.at(-1)[1]*jj[m%n];return[cx+sin(a)*R,h,cz+cos(a)*R]};G.tri(v(j),v(j+1),[cx,h+.2,cz],K(t.top))}};
 for(let i=0;i<22;i++){const a=i*2.4+r(),d=[80,100,135][i%3]+r()*22;mesa(sin(a)*d,cos(a)*d,5+r()*(6+d*.09),14+r()*(i%3===2?80:55),[t.far,t.rock[1],t.rock[0]])}
 for(let i=0;i<26;i++){const a=r()*TAU,d=12+r()*26;mesa(sin(a)*d,cos(a)*d,.5+r()*1,.6+r()*1.6,[t.rock[0],t.rock[2]])}
 const g=new T.Mesh(G.geo(),stone);g.own=1;world.add(g);
 for(const i of TT.I){const o=new T.Group(),m=i.k===0?new T.Mesh(bellG,gold):i.k===1?new T.Mesh(chiliG,paint):new T.Mesh(hornG,gold);m.castShadow=true;o.add(m);if(i.k===0){const b=new T.Mesh(ball,gold);b.scale.setScalar(.09);b.position.y=-.3;o.add(b)}o.position.set(...P(RG+.1,i.x,i.z));o.scale.setScalar(1.15);world.add(o);live.items.set(i.id,o)}
 return tower}
/* Something growing on a ledge: cactus, sprinkles, little pine or crystal. */
function tuft(B,x,z,t,bi,r){const q=(cx,cy,w,h,c,tip)=>{const b=i=>P(7.35+cos(i*1.571)*w,x+cx+sin(i*1.571)*w,z+cy),u=i=>P(7.35+cos(i*1.571)*w*tip,x+cx+sin(i*1.571)*w*tip,z+cy+h);for(let i=0;i<4;i++)B.quad(b(i),b(i+1),u(i+1),u(i),shift(c,i%2*.05));if(tip>.1)B.quad(u(0),u(1),u(2),u(3),K(c))};
 if(bi===0){q(0,0,.2,1.3,'#4f8f4a',.85);q(.38,.45,.13,.6,'#5b9f52',.8);q(-.34,.6,.12,.45,'#5b9f52',.8)}else if(bi===1){q(0,0,.07,.8,'#fff7e6',1);q(0,.75,.3,.5,'#ff5f8a',.4)}else if(bi===2){q(0,0,.1,.4,'#7a5236',1);q(0,.3,.48,.7,'#2f7f6a',.4);q(0,.85,.36,.8,'#ffffff',.02)}else{q(0,0,.2,1.1,'#7df0d0',.1);q(.35,0,.14,.6,'#b18cff',.1)}}
export const drumHit=id=>{const d=live.drums?.get(id);if(d){d.v=-9}},bellPos=id=>{const i=tower.I[id];return i?P(RG,i.x,i.z):null},ledgePos=id=>{const l=tower.L[id];return l?P(8.4,l.x,l.z):null};
const rocks=new Map(),rockG=new T.IcosahedronGeometry(.75,0),rockM=new T.MeshStandardMaterial({color:'#8b6a54',flatShading:true,roughness:1});
/* The sun hangs behind the tower from wherever the camera is. */
export const faceSun=ang=>{sunny.position.set(sin(ang+PI-.5)*210,cam.position.y+26,cos(ang+PI-.5)*210);sunny.lookAt(cam.position)};
export function drawTower(V,dt,t,ang){const w=V.w;
 for(const[id,o]of live.cr){const c=V.cr.get(id),l=tower.L[id];o.visible=true;if(c===undefined){o.position.y=l.z;o.rotation.y=l.x/RG;o.scale.setScalar(1)}else if(c<SHAKE){o.position.y=l.z+sin(t*70)*.05;o.rotation.y=l.x/RG+sin(t*83)*.006}else{const u=c-SHAKE;if(c>GONE-.3){o.position.y=l.z;const s=(c-GONE+.3)/.3;o.scale.set(1,max(.05,s),1)}else{o.position.y=l.z-u*u*14;o.visible=u<1.1}}}
 for(const d of live.drums.values()){d.v+=(1-d.s)*260*min(dt,.03);d.v*=1-9*min(dt,.03);d.s+=d.v*min(dt,.03);d.g.scale.set(1,max(.4,d.s),1)}
 for(const[l,o]of live.lifts)o.rotation.y=at(l,V.rt)/RG;
 for(const[id,o]of live.items){o.visible=!V.took.has(id);if(o.visible){o.rotation.y=t*2+id;o.position.y=tower.I[id].z+sin(t*2.6+id)*.1}}
 const p=live.flag.geometry.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,sin(t*6-p.getX(i)*2)*.22*(p.getX(i)+1.7)/2);p.needsUpdate=true;live.pole.parent&&(live.flag.rotation.y=0);
 sea.visible=foam.visible=w>-2.5;sea.position.y=w;foam.position.y=w+.22;foam.scale.setScalar(1+sin(t*2.2)*.03);const s=wg.attributes.position;if(!calm)for(let i=0;i<s.count;i++){const x=s.getX(i),z=s.getZ(i);s.setY(i,sin(x*.8+t*1.7)*.24+sin(z*.95-t*1.4+x*.3)*.24)}s.needsUpdate=true;
 faceSun(ang);
 const seen=new Set();for(const k of V.K){seen.add(k.id);let o=rocks.get(k.id);if(!o){o=new T.Mesh(rockG,rockM);o.castShadow=true;scene.add(o);rocks.set(k.id,o)}o.position.set(...P(RG+.5,k.x,k.z));o.rotation.x+=dt*9;o.rotation.z+=dt*5;if(random()<dt*30)puff(o.position.x,o.position.y+.5,o.position.z,1,theme.rock[1],.6,.16,.3)}for(const[id,o]of rocks)if(!seen.has(id)){scene.remove(o);rocks.delete(id)}}
export const place=P;
