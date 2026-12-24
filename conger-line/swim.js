// Conger Line: the dance floors, how an eel swims, and the trail its line follows. Shared by the host and guests.
import {clamp,wrap} from '../shared/util.js';
const{sin,cos,hypot,atan2,PI,min,max,exp,abs}=Math;
export const RIM=25,SPEED=7.4,DASH=.38,DASH_V=17,DASH_CD=3.2,GAP=1.05,FIRST=1.9,LMAX=30,CLAM=2.6;
/* rocks: [x,z,r]. jets push along an angle: [x,z,r,angle]. holes: a pair of whirlpools joined together. spots: where the clam opens. */
const ring=(n,d,r,a=0)=>Array.from({length:n},(_,i)=>[sin(a+i/n*PI*2)*d,cos(a+i/n*PI*2)*d,r]);
export const FLOORS=[
 {nm:'The Reef Room',rocks:ring(5,12.5,1.5,.3),jets:[],holes:[],spots:[[0,0],[17,5],[-15,10],[3,-18],[-14,-11]]},
 {nm:'Kelp Club',rocks:[...ring(4,7,1.2,.785),...ring(6,18,1.5)],jets:ring(3,12.5,3,.52).map(([x,z,r])=>[x,z,r,atan2(z,-x)]),holes:[],spots:[[0,0],[12,-13.5],[-12.5,13],[13,13],[-13,-13]]},
 {nm:'The Abyss',rocks:[...ring(3,9,1.7,0),...ring(3,18,1.3,PI/2)],jets:[],holes:[[14.5,-10,1.7],[-14.5,10,1.7]],spots:[[0,0],[13,14],[-13,-14],[-3,19.5],[3,-19.5]]}];
/* One eel, one tick. i:{x,z,n}. i works like a joystick: the eel turns to point where it points, swims faster the further it is pushed, and glides to a stop when it is let go. */
export function swim(p,i,dt,F){let did='';p.cd=max(0,p.cd-dt);p.stun=max(0,p.stun-dt);p.warp=max(0,(p.warp||0)-dt);
 if(i.n!==p.n){const ok=p.n>=0&&!p.cd&&!p.stun;p.n=i.n;if(ok){p.dash=DASH;p.cd=DASH_CD;p.kick=1;did='dash'}}
 const m=hypot(i.x,i.z);let go=1;if(p.stun){p.sp=(p.sp??0)*exp(-3.5*dt);p.dash=0}
 else{if(m>.2){const d=wrap(atan2(i.x,i.z)-p.h),t=(p.dash>0?5:20)*dt;p.h+=clamp(d,-t,t);/* Ease off while facing the wrong way, so turns stay tight. */if(!p.dash)go=.25+.75*max(0,cos(d))}p.sp=p.dash>0?DASH_V:(p.sp??0)+((m>.2?SPEED*min(1,m*1.1):0)-(p.sp??0))*(1-exp(-9*dt));p.dash=max(0,p.dash-dt)}
 p.vx=sin(p.h)*p.sp*go;p.vz=cos(p.h)*p.sp*go;for(const[x,z,r,a]of F.jets)if(hypot(p.x-x,p.z-z)<r){p.vx+=sin(a)*5.5;p.vz+=cos(a)*5.5}
 p.x+=p.vx*dt;p.z+=p.vz*dt;
 /* Walls and rocks turn a dashing or drifting eel along them. A steered one keeps facing where it is pointed and slides. */
 const slide=(nx,nz)=>{if(m>.2&&!p.dash&&!p.stun)return;const s=sin(p.h)*nx+cos(p.h)*nz;if(s<0){const tx=sin(p.h)-nx*s*1.25,tz=cos(p.h)-nz*s*1.25;p.h=abs(tx)+abs(tz)>.05?atan2(tx,tz):p.h+1}};
 const d=hypot(p.x,p.z);if(d>RIM-.6){const nx=-p.x/d,nz=-p.z/d;p.x=-nx*(RIM-.6);p.z=-nz*(RIM-.6);slide(nx,nz)}
 for(const[x,z,r]of F.rocks){const dx=p.x-x,dz=p.z-z,q=hypot(dx,dz)||1e-3;if(q<r+.55){p.x=x+dx/q*(r+.55);p.z=z+dz/q*(r+.55);slide(dx/q,dz/q)}}
 if(!p.warp)F.holes.forEach(([x,z,r],k)=>{if(!p.warp&&hypot(p.x-x,p.z-z)<r*.6){const o=F.holes[k^1];p.x=o[0]+sin(p.h)*.3;p.z=o[1]+cos(p.h)*.3;p.warp=1.1;p.kick=1;did='warp'}});
 return did}
/* Where an eel has been, so its line can follow the very same path. */
export class Trail{constructor(x,z,h){this.p=[];for(let i=0;i<=180;i++)this.p.push([x-sin(h)*(180-i)*.2,z-cos(h)*(180-i)*.2,0]);this.d=0;let c=0;for(const q of this.p)q[2]=c+=.2;this.d=c}
 push(x,z,warp){const l=this.p.at(-1),s=hypot(x-l[0],z-l[1]);if(s<.12)return;this.d+=warp||s>2.5?.01:s;this.p.push([x,z,this.d]);if(this.p.length>420)this.p.splice(0,this.p.length-400)}
 /* The point b metres behind (x,z), with its heading. */
 at(b,x,z,out={}){const P=this.p,l=P.at(-1),s=hypot(x-l[0],z-l[1]),t=this.d+(s>2.5?0:s)-b;if(t>=this.d){const k=s?(t-this.d)/s:0;out.x=l[0]+(x-l[0])*k;out.z=l[1]+(z-l[1])*k;out.h=atan2(x-l[0],z-l[1]);return out}
  let a=0,c=P.length-1;while(c-a>1){const m=a+c>>1;P[m][2]<=t?a=m:c=m}const A=P[a],C=P[c],w=hypot(C[0]-A[0],C[1]-A[1]),k=w>2.5?0:clamp((t-A[2])/(C[2]-A[2]||1),0,1);out.x=A[0]+(C[0]-A[0])*k;out.z=A[1]+(C[1]-A[1])*k;out.h=w>2.5||w<1e-4?out.h||0:atan2(C[0]-A[0],C[1]-A[1]);return out}}
export const spot=i=>FIRST+i*GAP;
/* What a line is worth: long lines pay much better. Kind 5 is a golden seahorse, counting as three. */
export const size=l=>{let n=0;for(const k of l)n+=k==5?3:1;return n},worth=l=>{const n=size(l);return n+Math.floor(n*n/6)};
