// The blanket everyone fights over, the room it sits in, and the yarn trails.
import {T,scene,hemi,sun,mat,mesh,SP,O,C,canvasTex,calm} from '../shared/stage.js';
import {COLS,ease,lerp} from '../shared/util.js';
import {W,H,N,cx,cz} from './world.js';
const{sin,cos,PI,random,min,max,floor,hypot,abs}=Math;
export const X=c=>cx(c)-W/2+.5,Z=c=>cz(c)-H/2+.5,TOP=.34;
scene.background=new T.Color('#1f7f86');scene.fog=new T.Fog('#1f7f86',60,150);
hemi.color.set('#fff1dc');hemi.groundColor.set('#5b8f8a');hemi.intensity=1.75;sun.color.set('#ffe6bd');sun.intensity=2.3;Object.assign(sun.shadow.camera,{left:-24,right:24,top:24,bottom:-24});
/* Knit stitches: little V shapes, drawn pale so each cell's colour shows through. */
const stitch=canvasTex(192,192,(x,w)=>{x.fillStyle='#e6e6e6';x.fillRect(0,0,w,w);const s=w/3;for(let i=0;i<3;i++)for(let j=-1;j<4;j++)for(const m of[-1,1]){x.save();x.translate(i*s+s/2,j*s+s/2);x.scale(m,1);x.rotate(-.5);const g=x.createLinearGradient(0,0,s*.42,0);g.addColorStop(0,'#ffffff');g.addColorStop(1,'#d6d6d6');x.fillStyle=g;x.beginPath();x.ellipse(s*.2,s*.12,s*.19,s*.5,0,0,7);x.fill();x.restore()}});
const side=mat('#ffffff'),top=mat('#ffffff',{map:stitch,roughness:1}),cells=new T.InstancedMesh(new T.BoxGeometry(1,.7,1),[side,side,top,side,side,side],N);cells.receiveShadow=true;cells.frustumCulled=false;scene.add(cells);
/* Eight colours, four patterns, so patches read apart even without colour. */
const PAT=[(x,z)=>z%4<2,(x,z)=>(floor(x/2)+floor(z/2))%2,(x,z)=>(x+z)%4<2,(x,z)=>x%3===1&&z%3===1],pal=COLS.map(c=>[new T.Color(c),new T.Color(c).lerp(new T.Color('#ffffff'),.24)]),BARE=[new T.Color('#fff4e4'),new T.Color('#f4e4d0')];
const show=new Int16Array(N).fill(-2),anim=new Float32Array(N),hgt=new Float32Array(N),busy=new Set();
const tint=(c,co)=>co<0?C.copy(BARE[(floor(cx(c)/3)+floor(cz(c)/3))%2]):C.copy(pal[co][PAT[co%4](cx(c),cz(c))?1:0]);
const put=(c,y,s=1)=>{O.position.set(X(c),y-.35,Z(c));O.scale.set(s,1,s);O.updateMatrix();cells.setMatrixAt(c,O.matrix)};
/* own: owner ids per cell, look: id -> colour index, from: cell the change spreads out from */
export function drawBlanket(own,look,from,dt){for(let c=0;c<N;c++){const co=own[c]?look[own[c]]??-1:-1;if(co!==show[c]){const first=show[c]===-2;show[c]=co;anim[c]=first||calm?0:-hypot(cx(c)-cx(from),cz(c)-cz(from))*.022;busy.add(c)}}
 if(!busy.size)return;for(const c of busy){const was=anim[c];anim[c]+=dt;if(anim[c]<0)continue;if(was<=0){cells.setColorAt(c,tint(c,show[c]))}const goal=show[c]<0?0:TOP,t=min(1,anim[c]/.42);hgt[c]=lerp(hgt[c],goal,ease(14,dt));put(c,hgt[c]+(goal?sin(t*PI)*.75:0),1);if(t>=1&&abs(hgt[c]-goal)<.004){hgt[c]=goal;put(c,goal);busy.delete(c)}}
 O.scale.setScalar(1);cells.instanceMatrix.needsUpdate=true;if(cells.instanceColor)cells.instanceColor.needsUpdate=true}
for(let c=0;c<N;c++){cells.setColorAt(c,tint(c,-1));put(c,0)}
export const heightAt=(x,z)=>{const i=floor(x+W/2),j=floor(z+H/2);return i<0||j<0||i>=W||j>=H?0:hgt[j*W+i]};
/* yarn */
const MAX=900,ym=mat('#ffffff',{roughness:.9}),rods=new T.InstancedMesh(new T.CylinderGeometry(.15,.15,1,8).rotateX(PI/2),ym,MAX),knots=new T.InstancedMesh(new T.SphereGeometry(.17,10,8),ym,MAX);for(const m of[rods,knots]){m.castShadow=true;m.frustumCulled=false;m.setColorAt(0,C.set('#fff'));scene.add(m)}
const yc=COLS.map(c=>new T.Color(c).lerp(new T.Color('#1a0d18'),.12));
/* trails: [{co, pts:[[x,z],..], thim}] ending at the kitten */
export function drawYarn(trails,t){let n=0;for(const r of trails)for(let i=0;i<r.pts.length&&n<MAX;i++){const[x,z]=r.pts[i],y=TOP+.16+(r.thim?.05*sin(t*14+i):0);C.copy(yc[r.co]);if(r.thim)C.lerp(BARE[0],.35+.25*sin(t*10));O.rotation.set(0,0,0);O.scale.setScalar(1);O.position.set(x,y,z);O.updateMatrix();knots.setMatrixAt(n,O.matrix);knots.setColorAt(n,C);
   const q=r.pts[i+1]||r.pts[i],dx=q[0]-x,dz=q[1]-z,l=hypot(dx,dz);O.position.set(x+dx/2,y,z+dz/2);O.rotation.y=Math.atan2(dx,dz);O.scale.set(1,1,max(.001,l));O.updateMatrix();rods.setMatrixAt(n,O.matrix);rods.setColorAt(n,C);n++}
 O.rotation.set(0,0,0);O.scale.setScalar(1);for(const m of[rods,knots]){m.count=n;m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true}}
/* room */
export const yarnTex=canvasTex(128,128,(x,w)=>{x.fillStyle='#fff';x.fillRect(0,0,w,w);x.lineWidth=5;for(let i=-16;i<32;i++){x.strokeStyle=i%2?'#cfcfcf':'#efefef';x.beginPath();x.moveTo(i*9,0);x.lineTo(i*9+60,w);x.stroke()}},2,2);
export const ballOf=(c,r)=>{const g=new T.Group(),m=mat(c,{map:yarnTex,roughness:1});g.add(mesh(new T.SphereGeometry(r,22,16),m));for(let i=0;i<4;i++)g.add(mesh(new T.TorusGeometry(r*.97,r*.07,6,26),m,0,0,[i*.9,i*1.3,i]));return g};
{const planks=canvasTex(512,512,(x,w)=>{const P=['#2b8d93','#27858b','#2f959a','#288a8f'];for(let i=0;i<8;i++){x.fillStyle=P[i*3%4];x.fillRect(0,i*64,w,64);x.fillStyle='#1b6a70';x.fillRect(0,i*64,w,3);x.fillRect((i*197)%w,i*64,3,64)}},12,12),fl=new T.Mesh(new T.PlaneGeometry(320,320).rotateX(-PI/2),mat('#fff',{map:planks,roughness:.7}));fl.position.y=-.8;fl.receiveShadow=true;scene.add(fl);
 const hem=mesh(new T.BoxGeometry(W+1.6,.62,H+1.6),mat('#d8452f',{map:yarnTex,roughness:1}),[0,-.42,0]);hem.receiveShadow=true;scene.add(hem);
 const fr=new T.InstancedMesh(new T.CylinderGeometry(.13,.2,1.7,6).rotateZ(PI/2),mat('#f3e6d3'),H*2);for(let i=0;i<H*2;i++){O.position.set((i%2?1:-1)*(W/2+1.5),-.55,floor(i/2)-H/2+.5);O.rotation.y=(random()-.5)*.5;O.updateMatrix();fr.setMatrixAt(i,O.matrix)}O.rotation.y=0;fr.castShadow=true;scene.add(fr);
 const put=(o,x,z,a=0)=>{o.position.x=x;o.position.z=z;o.rotation.y=a;o.traverse(m=>{m.receiveShadow=true});scene.add(o)},G=(...k)=>{const g=new T.Group();g.add(...k);return g},wick=mat('#c98b4b',{map:yarnTex}),wood=mat('#a8622c');
 const b=G(mesh(new T.CylinderGeometry(6,4.8,5,28,1,true),mat('#c98b4b',{map:yarnTex,side:2}),[0,1.7,0]),mesh(new T.TorusGeometry(6,.5,10,40),wick,[0,4.2,0],0,[PI/2,0,0]));[['#ef3b2d',-2.4,1],['#ffc21f',2.4,1.6],['#7a4fd0',0,-2.7],['#25a866',.4,2.9]].forEach(([c,x,z],i)=>{const y=ballOf(c,2.5);y.position.set(x,3.6+i%2*.8,z);b.add(y)});
 for(const s of[-1,1])b.add(mesh(new T.CylinderGeometry(.2,.2,13,10),mat('#ffd9e6'),[s*1.2,7.6,-1],0,[.25,0,s*.38]),mesh(SP,mat('#ef3b2d'),[s*3.7,13.6,.6],[.6,.6,.6]));put(b,-W/2-10,-H/2-3);
 const post=G(mesh(new T.CylinderGeometry(5,5.2,1,30),mat('#7a4fd0'),[0,-.3,0]),mesh(new T.CylinderGeometry(1.5,1.5,13,20),mat('#e6c08a',{map:yarnTex}),[0,6,0]),mesh(new T.CylinderGeometry(4.4,4.4,1,30),mat('#7a4fd0'),[0,13,0]),mesh(SP,mat('#ffc21f'),[3.8,8.6,0],[.8,.8,.8]),mesh(new T.CylinderGeometry(.05,.05,4,6),wood,[3.8,11,0]));put(post,W/2+10,-H/2-1);
 const bowl=(c,f)=>G(mesh(new T.CylinderGeometry(3,3.7,1.9,30),mat(c,{roughness:.3})),mesh(new T.CylinderGeometry(2.6,2.6,.1,30),mat(f,{roughness:.2}),[0,.96,0]));put(bowl('#ff7fb0','#8a4b2a'),-W/2-8,H/2-4);put(bowl('#ffc21f','#c8f0ff'),-W/2-9,H/2+4);
 const sofa=G(mesh(new T.BoxGeometry(60,16,12),mat('#ff8425',{map:yarnTex}),[0,8,-6]),mesh(new T.BoxGeometry(60,7,16),mat('#ff9a47'),[0,3.6,5]));for(const s of[-1,1])sofa.add(mesh(new T.CylinderGeometry(4,4,21,24).rotateX(PI/2),mat('#ff8425'),[s*31,8,2]),mesh(new T.BoxGeometry(8,8,21),mat('#ff8425'),[s*31,4,2]));sofa.add(mesh(new T.BoxGeometry(10,9,3),mat('#ffd23f',{map:yarnTex}),[-19,11,3],0,[-.25,.2,.1]),mesh(new T.BoxGeometry(10,9,3),mat('#ef3b2d',{map:yarnTex}),[18,11,3],0,[-.25,-.2,-.1]));put(sofa,0,-H/2-30);
 for(const[x,z,c]of[[W/2+7,8,'#1f8fe0'],[W/2+11,13,'#ef3b2d'],[8,H/2+7,'#ffc21f'],[-14,H/2+8,'#25a866']]){const y=ballOf(c,1.9);y.position.y=1;put(y,x,z,x)}}
