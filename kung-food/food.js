// Kung Food: the fighters, the worktops they fight on, and how they move. Shared by the host and guests.
import {angLerp,wrap} from '../shared/util.js';
const{min,max,abs,hypot,sin,cos,floor,exp,atan2,PI}=Math;
export const RIM=12,BODY=.6,ROLL=1,BREATH=2,FLOP=3,WHIP=4,POP=5,AIR=.62;
/* hp, speed, punch strength, seconds between specials */
export const FIGHTERS=[
 {nm:'Egg',hp:105,sp:6.5,dmg:1,cd:5,mv:'Egg Roll',tip:'Curl up and bowl people over. Steer while you roll.'},
 {nm:'Chilli',hp:114,sp:6.4,dmg:1.1,cd:6,mv:'Fire Breath',tip:'Breathe fire at anyone in front of you. It keeps burning.'},
 {nm:'Onion',hp:112,sp:5.9,dmg:.95,cd:6.5,mv:'Tear Gas',tip:'Leave a cloud that slows and stings everyone else.'},
 {nm:'Durian',hp:112,sp:5.3,dmg:.95,cd:6.5,mv:'Spike Burst',tip:'Fire spikes all round, and take half damage for a moment.'},
 {nm:'Tofu',hp:117,sp:5.2,dmg:1.05,cd:6,mv:'Belly Flop',tip:'Leap onto the nearest rival and stun whoever is underneath.'},
 {nm:'Ramen',hp:122,sp:5.9,dmg:1.1,cd:5.2,mv:'Noodle Whip',tip:'Lasso a rival from far away and drag them to your fists.'},
 {nm:'Popcorn',hp:105,sp:6.4,dmg:.95,cd:5.5,mv:'Pop Off',tip:'Spray hot popcorn across the worktop.'},
 {nm:'Lolly',hp:112,sp:6.3,dmg:1.08,cd:5,mv:'Cold Snap',tip:'Throw a shard that freezes the first person it hits.'}];
export const ARENAS=[
 {nm:'Chopping Board',tip:'When a red line appears, get off it.',cleaver:1,posts:[[-5.6,-4.4,.95],[5.6,4.4,.95],[-4.6,5.4,.8],[4.6,-5.4,.8]]},
 {nm:'Lazy Susan',tip:'The whole table turns, and it changes its mind.',susan:1,posts:[[0,0,1.35]]},
 {nm:'The Hob',tip:'Rings glow before they light.',rings:[[0,0],[6.8,0],[-6.8,0],[0,7],[0,-7]],posts:[]}];
export const RING=2.35,LANE=1.25,jit=k=>{const s=sin(k*127.1+11.7)*43758.5453;return s-floor(s)};
/* Hazards run on the round's clock, so everyone works them out alike. t: seconds into the round. */
export function cleaver(t){if(t<3)return null;const T=t-3,k=floor(T/4.6),u=T-k*4.6;return u<2.4?{k,u,a:jit(k)*PI,o:(jit(k+50)-.5)*11,down:u>=1.35}:null}
export const lane=(c,x,z)=>x*cos(c.a)+z*sin(c.a)-c.o;
/* 0 cold, up to 1 glowing, 2 alight */
export function ring(t,i){const u=(t+30-[0,1.7,1.7,3.6,3.6][i]*1)%7.2;return t<2?0:u<1.3?max(.05,u/1.3):u<3.5?2:0}
export const spin=t=>.55*sin(t*.33),turned=t=>.55/.33*(1-cos(t*.33));
export function run(p,i,dt,fi,t){if(p.dead>0||p.out)return;const F=FIGHTERS[p.ha],A=ARENAS[fi],m=min(1,hypot(i.x,i.z)),go=m>.12;
 if(p.ice>0){const e=exp(-1.6*dt);p.vx*=e;p.vz*=e}
 else if(p.act===ROLL){if(go){const d=wrap(atan2(i.x,i.z)-p.h);p.h=wrap(p.h+max(-1,min(1,d*3))*5*dt)}const v=p.sup?14.5:12.5,e=1-exp(-12*dt);p.vx+=(sin(p.h)*v-p.vx)*e;p.vz+=(cos(p.h)*v-p.vz)*e}
 else if(p.act===FLOP);
 else if(p.stun>0){const e=exp(-4*dt);p.vx*=e;p.vz*=e}
 else{const top=F.sp*(p.slow>0?.55:1)*(p.act===BREATH||p.act===POP?.55:p.act===WHIP?0:1)*(p.sw>0?.6:1),e=1-exp(-15*dt);p.vx+=((go?i.x:0)*top-p.vx)*e;p.vz+=((go?i.z:0)*top-p.vz)*e;if(go&&!(p.sw>.16))p.h=angLerp(p.h,atan2(i.x,i.z),1-exp(-(p.act?7:20)*dt))}
 p.x+=p.vx*dt;p.z+=p.vz*dt;if(p.act===FLOP)return rim(p);
 if(A.susan){const w=spin(t)*dt,c=cos(w),s=sin(w),x=p.x;p.x=x*c+p.z*s;p.z=p.z*c-x*s;p.h=wrap(p.h+w)}
 for(const[u,v,r]of A.posts){const dx=p.x-u,dz=p.z-v,d=hypot(dx,dz)||1,q=r+BODY;if(d<q){p.x=u+dx/d*q;p.z=v+dz/d*q;const n=(p.vx*dx+p.vz*dz)/d;if(n<0){p.vx-=dx/d*n*1.5;p.vz-=dz/d*n*1.5}}}rim(p)}
function rim(p){const d=hypot(p.x,p.z),q=RIM-BODY;if(d>q){const x=p.x/d,z=p.z/d;p.x=x*q;p.z=z*q;const n=p.vx*x+p.vz*z;if(n>0){p.vx-=x*n*1.5;p.vz-=z*n*1.5}}}
