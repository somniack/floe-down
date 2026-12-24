// Boom Service: the hotel floors as grids, and how a bellhop walks round them. Shared by the host and guests.
import {clamp,angLerp} from '../shared/util.js';
const{round,abs,sign,hypot,atan2,min,max,exp}=Math;
export const BODY=.36,FUSE=2.3,FIRE=.45,EDGE=1.55,FLOORS=[{nm:'The Lobby',tip:'Blow open the luggage to find upgrades.'},{nm:'The Kitchen',tip:'Conveyor belts carry you and your cloches.'},{nm:'The Spa',tip:'Wet floor! Every cloche slides the way you are facing.'},{nm:'The Penthouse',tip:'Nearly every suitcase holds an upgrade.'}];
/* Cells: 0 open, 1 pillar, 2 luggage, 3 a trunk dropped at checkout. */
export const dims=n=>n<=4?[13,11]:[17,13];
export const spawns=(W,H)=>[[0,0],[W-1,H-1],[W-1,0],[0,H-1],[(W-1)/2,0],[(W-1)/2,H-1],[0,(H-1)/2],[W-1,(H-1)/2]];
export const solid=(G,x,z)=>x<0||z<0||x>=G.W||z>=G.H||G.C[z*G.W+x]>0;
const NONE=[0,0];export function belt(G,x,z){if(G.fi!==1)return NONE;const a=2,b=G.W-3,c=2,d=G.H-3;return z===c&&x>=a&&x<b?[1,0]:x===b&&z>=c&&z<d?[0,1]:z===d&&x>a&&x<=b?[-1,0]:x===a&&z>c&&z<=d?[0,-1]:NONE}
/* Everywhere a blast from cell (x,z) reaches: stops at pillars, and takes the first suitcase with it. */
export function reach(G,x,z,r){const o=[z*G.W+x];for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])for(let k=1;k<=r;k++){const u=x+a*k,v=z+b*k;if(u<0||v<0||u>=G.W||v>=G.H)break;const c=v*G.W+u;if(G.C[c]===1||G.C[c]===3)break;o.push(c);if(G.C[c]===2)break}return o}
/* Fallen trunks spiral in from the edge. */
export function spiral(W,H){const o=[];let a=0,b=W-1,c=0,d=H-1;while(a<=b&&c<=d){for(let x=a;x<=b;x++)o.push(c*W+x);for(let z=c+1;z<=d;z++)o.push(z*W+b);if(d>c)for(let x=b-1;x>=a;x--)o.push(d*W+x);if(b>a)for(let z=d-1;z>c;z--)o.push(z*W+a);a++;b--;c++;d--}return o}
export const speed=p=>p.out?6.5:3.9+.42*p.spd;
const S=.5+BODY;
/* Slide along one axis (0 is x, 1 is z). Returns 0, or 1 if the way was shut. A cloche in the way is put in hit. */
function slide(p,ax,d,G,hit){if(!d)return 0;const A=ax?'z':'x',B=ax?'x':'z',s=sign(d),q=p[A],n=q+d,c=round(n+s*BODY),lo=round(p[B]-BODY+.02),hi=round(p[B]+BODY-.02);let to=n,shut=0;const at=(a,b)=>ax?solid(G,b,a):solid(G,a,b);
 if(c!==round(q)&&(at(c,lo)||at(c,hi))){to=c-s*S;shut=1}
 for(const b of G.B)if(!b.fly){const da=abs(q-b[A]),db=abs(p[B]-b[B]);if(da<S-.03&&db<S-.03||db>=S-.04)continue;if(abs(to-b[A])<S&&(b[A]-q)*s>0){to=b[A]-s*S;shut=1;if(db<.4)hit.b=b,hit.d=ax?[0,s]:[s,0]}}
 p[A]=s>0?max(q,min(n,to)):min(q,max(n,to));return shut}
/* One bellhop, one tick. i is a joystick {x,z,n}. Returns the cloche walked into, if any. */
export function walk(p,i,dt,G){const hit={},m=min(1,hypot(i.x,i.z)),sp=speed(p),x0=p.x,z0=p.z;let ix=m>.15?i.x:0,iz=m>.15?i.z:0;p.cd=max(0,(p.cd||0)-dt);if(ix||iz)p.h=angLerp(p.h,atan2(ix,iz),1-exp(-22*dt));
 if(p.out){/* Knocked-out bellhops push a trolley round the outside. */const a=-EDGE,b=G.W-1+EDGE,c=-EDGE,d=G.H-1+EDGE;p.x=clamp(p.x+ix*sp*dt,a,b);p.z=clamp(p.z+iz*sp*dt,c,d);const e=[p.x-a,b-p.x,p.z-c,d-p.z],k=e.indexOf(min(...e));if(e[k]>0){if(k===0)p.x=a;else if(k===1)p.x=b;else if(k===2)p.z=c;else p.z=d}}
 else{const bl=belt(G,round(p.x),round(p.z));if(bl[0])slide(p,0,bl[0]*1.7*dt,G,{});if(bl[1])slide(p,1,bl[1]*1.7*dt,G,{});
  const t=sp*dt,sx=slide(p,0,ix*t,G,hit),sz=slide(p,1,iz*t,G,hit);
  /* A blocked diagonal puts everything into the open direction. A blocked straight push eases round the corner. */
  const turn=(ax,v,w)=>{if(abs(w)>.3*m){slide(p,1-ax,sign(w)*(m-abs(w))*t,G,{});return}if(hit.b)return;const A=ax?'z':'x',B=ax?'x':'z',c=round(p[A])+sign(v),r=round(p[B]),off=p[B]-r,at=(a,b)=>ax?solid(G,b,a):solid(G,a,b);if(!at(c,r))slide(p,1-ax,clamp(-off,-t,t),G,{});else{const s=sign(off);if(abs(off)>.1&&!at(c,r+s)&&!at(round(p[A]),r+s))slide(p,1-ax,s*t,G,{})}};
  if(sx&&!sz&&ix)turn(0,ix,iz);else if(sz&&!sx&&iz)turn(1,iz,ix)}
 p.vx=(p.x-x0)/dt;p.vz=(p.z-z0)/dt;return hit}
export const facing=h=>{const x=Math.sin(h),z=Math.cos(h);return abs(x)>abs(z)?[sign(x),0]:[0,sign(z)]};
