// Butte Heads on a TV: goats end up on every side of the tower, so everyone gets their own strip of the screen, with their name above it.
import {cam,R,scene,sun,vw,vh} from '../shared/stage.js';
import {$,COLS,lerp,ease,clamp} from '../shared/util.js';
import {el} from '../shared/shell.js';
import {RG,C,H} from './climb.js';
import {faceSun} from './tower.js';
const{sin,cos,max,min,ceil,floor,abs,PI}=Math,TN=Math.tan(PI/10),views=new Map(),ord=n=>n+(['th','st','nd','rd'][n%100>10&&n%100<14?0:n%10]||'th');
const box=el('div',{id:'strips',hidden:true});$('names').before(box);let on=false;
/* Rows and columns for n strips. Up to four stand side by side: a climb wants a tall picture. */
export const grid=n=>n<=4?[n,1]:[ceil(n/2),2];
/* Give the whole screen back to the ordinary camera. */
export function unsplit(){if(!on)return;on=false;box.hidden=true;for(const v of views.values())v.tag.remove();views.clear();R.setScissorTest(false);R.setViewport(0,0,vw,vh);cam.aspect=vw/vh;cam.updateProjectionMatrix()}
/* left: how much of the screen's width to leave free, for the card with the code. */
export function split(V,dt,T0,left,q){on=true;box.hidden=false;const L=V.P.filter(p=>!p.bot),rank=[...V.P].sort((a,b)=>(a.fin||99)-(b.fin||99)||b.z-a.z),S=L.length?L:[null];
 const ids=new Set(S.map(p=>p?.id||0));for(const[i,v]of views)if(!ids.has(i)){v.tag.remove();views.delete(i)}
 const[nc,nr]=grid(S.length),x0=vw*left,W=(vw-x0)/nc,h=vh/nr;R.setScissorTest(true);
 S.forEach((p,i)=>{const id=p?.id||0,row=floor(i/nc),inRow=min(nc,S.length-row*nc),w=(vw-x0)/inRow,x=x0+(i%nc)*w,y=row*h,g=2;let v=views.get(id);
  const mid=rank[floor(rank.length/2)],asp=w/h,near=max(15.5/(2*TN),min(38,10.5/(2*TN*asp)));let ta,tz,td=near,te=.1;
  if(!p){ta=v?v.A*RG+clamp((mid?.x||0)+sin(T0*.25)*5-v.A*RG,-9,9):mid?.x||0;tz=(mid?.z||0)+3;td=max(27,near)}
  else{ta=p.x;tz=p.z+2.6;if(V.ph==='count'){const u=clamp((V.pt-1.1)/2.3,0,1),k=u*u*(3-2*u);tz=lerp(tz,H*.95,k);ta=p.x+k*18;td+=k*10}else if(p.fin){tz=H-2.5;td+=7;te=.42}else if(V.ph==='end'||V.ph==='over'){td+=6;ta+=sin(T0*.2)*6}}
  if(!v){v={A:ta/RG,Z:tz,D:td,E:te,tag:el('div',{className:'strip'},el('b'),el('span'))};box.append(v.tag);views.set(id,v)}
  if(abs(v.A*RG-ta)>C*.6)Object.assign(v,{A:ta/RG,Z:tz});const cd=V.ph==='count';
  v.A=lerp(v.A,ta/RG,ease(!p?.6:cd?9:7,dt));v.Z=lerp(v.Z,tz,ease(!p?.8:cd||p.vz<-8?9:5,dt));v.D=lerp(v.D,td,ease(3,dt));v.E=lerp(v.E,te,ease(3,dt));
  v.D=min(v.D,40);const r=RG+v.D*cos(v.E),A=v.A;cam.clearViewOffset();cam.aspect=asp;cam.updateProjectionMatrix();cam.position.set(sin(A)*r+(Math.random()-.5)*q,v.Z+v.D*sin(v.E)+(Math.random()-.5)*q,cos(A)*r);cam.lookAt(sin(A)*2,v.Z,cos(A)*2);cam.updateMatrixWorld();
  const s=A-.6;sun.position.set(sin(s)*30,v.Z+26,cos(s)*30);sun.target.position.set(sin(A)*5,v.Z,cos(A)*5);faceSun(A);
  R.setViewport(x,vh-y-h,w,h);R.setScissor(x+(i%nc?g:0),vh-y-h+(row<nr-1?g:0),w-(i%nc?g:0),h-(row<nr-1?g:0));R.render(scene,cam);
  const t=v.tag,set=(e,s)=>{if(e.textContent!==s)e.textContent=s};t.hidden=!p;if(!p)return;t.style.cssText=`left:${x}px;top:${y}px;width:${w}px;--k:${COLS[p.co]}`;set(t.firstChild,p.nm);
  set(t.lastChild,V.ph!=='play'?'':p.fin?ord(p.fin)+' to the top':p.wet>0?'Swept away!':`${ord(rank.indexOf(p)+1)}, ${max(0,floor(p.z))} m`+(p.bells?`, ${p.bells} ${p.bells===1?'bell':'bells'}`:''))})}
