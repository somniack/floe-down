// Brush Hour: the towns, the paint on the ground, how painters run and how shots fly. Shared by the host and guests.
import {clamp,angLerp} from '../shared/util.js';
const{min,max,abs,hypot,sin,cos,floor,exp,atan2,PI}=Math;
export const HX=20,HZ=14,CS=.5,CW=80,CH=56,BODY=.48,BLOCK=255;
/* blocks: [x,z,width,depth,height], each mirrored through the middle. */
const both=l=>l.flatMap(b=>b[0]||b[1]?[b,[-b[0],-b[1],b[2],b[3],b[4]]]:[b]);
export const TOWNS=[
 {nm:'Blank Street',tip:'Cover more ground than anyone else.',blocks:both([[-12,-7.5,6,5,2.4],[-3.5,-8,5,4,1.7],[5.5,-7.5,5,5,2.8],[14,-8.5,4,4,1.7],[-9,0,3,3,1.2]])},
 {nm:'Primer Park',tip:'Shoot the fountain and it sprays your colour.',fountain:1,blocks:both([[0,0,2.2,2.2,.9],[-7,-6,7,1.5,1],[8,-6.5,3,3,1.6],[-14,-10,3,3,1.6],[-9.5,2,1.5,5,1],[1,-10.5,5,2,1.2],[16,-10,3,3,1.6]])},
 {nm:'Sweeper Square',tip:'Mind the street sweepers. They clean up everything.',sweep:[13.5,10.5],blocks:both([[-7,-5,7,4.5,2.7],[5,-5.5,6,3.5,2.1],[0,0,3,2,1.2],[18.4,-6,2.4,5,1.7]])}];
/* 0 paint gun, 1 triple, 2 hose, 3 balloons, 4 fountain spray */
export const GUNS=[{nm:'Paint gun',rate:.145,range:6.8,r:1.12,cost:2.6,dmg:34,v:17},{nm:'Triple sprayer',rate:.2,range:6.2,r:1.1,cost:0,dmg:34,v:17},{nm:'Fire hose',rate:.075,range:10.5,r:1,cost:0,dmg:22,v:22},{nm:'Paint balloons',rate:.4,range:8,r:2.2,cost:0,dmg:67,v:14},{rate:.1,range:8,r:1.2,cost:0,dmg:20,v:11}];
/* The street sweeper is a clockwork thing: where it is depends only on the clock. */
export function sweeper(T,t,k){const[a,b]=T.sweep,L=4*(a+b);let d=(t*5+k*L/2)%L;if(d<2*a)return[-a+d,-b,PI/2];d-=2*a;if(d<2*b)return[a,-b+d,0];d-=2*b;if(d<2*a)return[a-d,b,-PI/2];d-=2*a;return[-a,b-d,PI]}
/* ---------- paint. Every half metre of ground holds a colour number, 0 for bare. ---------- */
export class Paint{constructor(fi){this.set(fi)}
 set(fi){this.fi=fi;this.T=TOWNS[fi];this.C=new Uint8Array(CW*CH);this.n=new Array(9).fill(0);this.free=0;for(let z=0;z<CH;z++)for(let x=0;x<CW;x++){const u=(x+.5)*CS-HX,v=(z+.5)*CS-HZ;if(this.T.blocks.some(b=>abs(u-b[0])<b[2]/2&&abs(v-b[1])<b[3]/2))this.C[z*CW+x]=BLOCK;else this.free++}this.n[0]=this.free}
 at(x,z){const u=floor((x+HX)/CS),v=floor((z+HZ)/CS);return u<0||v<0||u>=CW||v>=CH?BLOCK:this.C[v*CW+u]}
 put(i,v){const o=this.C[i];if(o===BLOCK||o===v)return 0;this.n[o]--;this.n[v]++;this.C[i]=v;return 1}
 splat(x,z,r,v){let n=0;const a=max(0,floor((x-r+HX)/CS)),b=min(CW-1,floor((x+r+HX)/CS)),c=max(0,floor((z-r+HZ)/CS)),d=min(CH-1,floor((z+r+HZ)/CS));for(let j=c;j<=d;j++)for(let i=a;i<=b;i++)if(hypot((i+.5)*CS-HX-x,(j+.5)*CS-HZ-z)<r)n+=this.put(j*CW+i,v);return n}
 share(v){return this.n[v]/this.free*100}
 row(j){let s='',c=-1,n=0;for(let i=0;i<=CW;i++){const v=i<CW?this.C[j*CW+i]:-2;if(v===c)n++;else{if(n)s+=(c===BLOCK?9:c)+(n>1?String.fromCharCode(64+min(n,80)):'');c=v;n=1}}return s}
 /* Put a row right from the host's copy. Calls back for each square that was wrong. */
 fix(j,s,cb){let i=0;for(let k=0;k<s.length&&i<CW;k++){const v=s.charCodeAt(k)-48;let n=1;if(s.charCodeAt(k+1)>=65)n=s.charCodeAt(++k)-64;for(;n>0&&i<CW;n--,i++)if(v>=0&&v<9&&this.put(j*CW+i,v))cb((i+.5)*CS-HX,(j+.5)*CS-HZ,v)}}}
/* ---------- shots ---------- */
/* How far a shot from (x,z) at angle a gets before a wall. */
export function ray(T,x,z,a,far){const dx=sin(a),dz=cos(a);let d=far;const lim=(p,v,h)=>{if(abs(v)>1e-6)d=min(d,((v>0?h:-h)-p)/v)};lim(x,dx,HX-.1);lim(z,dz,HZ-.1);for(const b of T.blocks){let lo=0,hi=d;const s=(p,v,c,w)=>{if(abs(v)<1e-6){if(abs(p-c)>w)hi=-1;return}let a=(c-w-p)/v,b=(c+w-p)/v;if(a>b)[a,b]=[b,a];lo=max(lo,a);hi=min(hi,b)};s(x,dx,b[0],b[2]/2);s(z,dz,b[1],b[3]/2);if(hi>=lo&&lo<d)d=max(0,lo)}return d}
export const jit=(id,k)=>{const s=sin(id*12.9898+k*78.233)*43758.5453;return s-floor(s)};
/* What a shot paints as it goes from d0 to d1: drips along the way, then a splat where it lands. */
export function flow(s,d0,d1,cb){const g=GUNS[s.k],end=s.cut>=0?min(s.cut,s.len):s.len,dx=sin(s.a),dz=cos(s.a);for(let k=0;k<8;k++){const d=.9+k*1.55+jit(s.id,k)*.5;if(d>=end-.4)break;if(d>=d0&&d<d1){const o=(jit(s.id,k+9)-.5)*.7;cb(s.x+dx*d+dz*o,s.z+dz*d-dx*o,g.r*(.5+jit(s.id,k+20)*.2),0)}}if(end>=d0&&end<d1){cb(s.x+dx*end,s.z+dz*end,g.r*(s.cut>=0?.8:1),1);return 1}return 0}
/* ---------- painters ---------- */
export const inside=(T,x,z,r)=>abs(x)>HX-r||abs(z)>HZ-r||T.blocks.some(b=>abs(x-b[0])<b[2]/2+r&&abs(z-b[1])<b[3]/2+r);
/* i: {x,z joystick, a aim angle, f firing}. Your own colour is quick to run on, anyone else's is sticky. */
export function run(p,i,dt,G){if(p.dead>0){p.vx=p.vz=0;return}const m=min(1,hypot(i.x,i.z)),c=G.at(p.x,p.z),own=c===p.tc+1,top=(own?7.4:c===0||c===BLOCK?5.7:3.5)*(i.f?.8:1),e=1-exp(-13*dt);p.vx+=((m>.12?i.x:0)*top-p.vx)*e;p.vz+=((m>.12?i.z:0)*top-p.vz)*e;p.x=clamp(p.x+p.vx*dt,-HX+BODY,HX-BODY);p.z=clamp(p.z+p.vz*dt,-HZ+BODY,HZ-BODY);
 for(const b of G.T.blocks){const w=b[2]/2,d=b[3]/2,u=clamp(p.x,b[0]-w,b[0]+w),v=clamp(p.z,b[1]-d,b[1]+d),dx=p.x-u,dz=p.z-v,q=hypot(dx,dz);if(q>=BODY)continue;if(q>1e-4){p.x=u+dx/q*BODY;p.z=v+dz/q*BODY}else{const ex=w-abs(p.x-b[0]),ez=d-abs(p.z-b[1]);if(ex<ez)p.x=b[0]+(p.x<b[0]?-1:1)*(w+BODY);else p.z=b[1]+(p.z<b[1]?-1:1)*(d+BODY)}}
 if(i.f)p.h=angLerp(p.h,i.a,1-exp(-30*dt));else if(m>.12)p.h=angLerp(p.h,atan2(i.x,i.z),1-exp(-16*dt))}
