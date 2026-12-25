// The three.js stage: renderer, lights, materials, puffs of stuff and name labels.
import * as T from 'three';
import {$} from './util.js';
import {Quality} from './quality.js';
export {T};
export const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
export const R=new T.WebGLRenderer({canvas:$('c'),antialias:true});R.setPixelRatio(Math.min(devicePixelRatio,2));R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
export const scene=new T.Scene(),cam=new T.PerspectiveCamera(36,1,.5,400);
export const hemi=new T.HemisphereLight('#d9f4ff','#4fa3b8',1.75),sun=new T.DirectionalLight('#ffe2b8',2.5);
sun.position.set(-16,20,9);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-16,right:16,top:16,bottom:-16,near:1,far:60});sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;scene.add(hemi,sun,sun.target);
export const mat=(c,o)=>new T.MeshStandardMaterial({color:c,roughness:.75,...o});
export const mesh=(g,m,p,s,r)=>{const o=new T.Mesh(g,m);p&&o.position.set(...p);s&&o.scale.set(...s);r&&o.rotation.set(...r);o.castShadow=true;return o};
export const SP=new T.SphereGeometry(1,22,16),O=new T.Object3D(),C=new T.Color(),V3=new T.Vector3();
export let vw=0,vh=0;
/* Sharpness and shadows follow what this computer can manage. The answer is kept for the next game in this tab. */
const KEY='floe-quality',Q=new Quality(Math.min(devicePixelRatio,2),(()=>{try{return JSON.parse(sessionStorage.getItem(KEY))}catch{}})());let was=0;
function draw(){const{pr,sh}=Q.level,n=sh>1?2048:1024;R.setPixelRatio(pr);if(!R.shadowMap.enabled)return;if(sun.shadow.mapSize.x!==n){sun.shadow.mapSize.set(n,n);sun.shadow.map?.dispose();sun.shadow.map=null}
 if(sun.castShadow!==sh>0&&(sh<1||sun.off)){sun.off=sh<1;sun.castShadow=sh>0}}
export const quality=Q;
/* Every game calls this once a frame, just before it draws. */
export function fit(){const now=performance.now(),dt=now-was;if(!was)draw();if(was&&dt>3&&!document.hidden&&Q.frame(dt)){draw();try{sessionStorage.setItem(KEY,JSON.stringify(Q.state))}catch{}}was=now;
 if(innerWidth===vw&&innerHeight===vh)return;vw=innerWidth;vh=innerHeight;R.setSize(vw,vh,false);cam.aspect=vw/vh;cam.updateProjectionMatrix()}
export const portrait=()=>vw/vh<1||vw<=760;
/* particles */
const NP=420,cloud=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshLambertMaterial({emissive:'#666'}),NP),pp=Array.from({length:NP},()=>({l:0}));cloud.frustumCulled=false;cloud.setColorAt(0,C.set('#fff'));scene.add(cloud);let pi=0;
export function puff(x,y,z,n,c,v=3,s=.18,up=1){for(let i=0;i<n;i++){const p=pp[pi=(pi+1)%NP],a=Math.random()*6.28,k=Math.random()*v;Object.assign(p,{x,y,z,vx:Math.cos(a)*k,vz:Math.sin(a)*k,vy:(1+Math.random()*2)*up,l:.5+Math.random()*.4,s:s*(.6+Math.random()*.8)});p.m=p.l;cloud.setColorAt(pi,C.set(c))}cloud.instanceColor.needsUpdate=true}
export function drawPuffs(dt){for(let i=0;i<NP;i++){const p=pp[i];if(p.l>0){p.l-=dt;p.vy-=8*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;O.position.set(p.x,p.y,p.z);O.scale.setScalar(Math.max(.001,p.s*p.l/p.m))}else O.scale.setScalar(.0001);O.rotation.set(i,i,0);O.updateMatrix();cloud.setMatrixAt(i,O.matrix)}O.scale.setScalar(1);O.rotation.set(0,0,0);cloud.instanceMatrix.needsUpdate=true}
/* Keep a Map of meshes in step with a list of {id}. */
export function sync(m,list,make,put){const s=new Set();for(const o of list){s.add(o.id);let v=m.get(o.id);if(!v){v=make(o);scene.add(v);m.set(o.id,v)}put(v,o)}for(const[k,v]of m)if(!s.has(k)){scene.remove(v);m.delete(k)}}
export function makeLabel(){const d=document.createElement('div');$('names').append(d);return d}
export function putLabel(d,p,mine,hide,x,y,z){if(d.nm!==p.nm||d.mine!==mine){d.nm=p.nm;d.mine=mine;d.textContent=p.nm;d.className=mine?'me':''}
 V3.set(x,y,z).project(cam);if(hide||V3.z>1){d.style.display='none';return}d.style.display='';d.style.transform=`translate(${((V3.x+1)*innerWidth/2).toFixed(1)}px,${((1-V3.y)*innerHeight/2).toFixed(1)}px) translate(-50%,-100%)`}
export const canvasTex=(w,h,draw,rx=1,ry=1)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;if(rx!==1||ry!==1){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry)}return t};
/* Bake coloured parts into one geometry, for things drawn many times. Each part: [geometry, colour, position, scale, rotation] */
export const merge=(parts)=>{const pos=[],nor=[],col=[],idx=[];let o=0;for(const[g,c,p,s=[1,1,1],r=[0,0,0]]of parts){const m=new T.Matrix4().compose(new T.Vector3(...p),new T.Quaternion().setFromEuler(new T.Euler(...r)),new T.Vector3(...s)),q=g.clone().applyMatrix4(m),k=new T.Color(c),P=q.attributes.position;pos.push(...P.array);nor.push(...q.attributes.normal.array);for(let i=0;i<P.count;i++)col.push(k.r,k.g,k.b);const I=q.index?[...q.index.array]:[...Array(P.count).keys()];idx.push(...I.map(i=>i+o));o+=P.count}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx);return g};
