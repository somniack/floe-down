// Pier Pressure: the three seas, the waves, and how boats sail. Shared by the host and guests.
import {angLerp} from '../shared/util.js';
const{min,max,hypot,sin,cos,exp,atan2,PI}=Math;
/* Sea radius, how far in the piers reach, boat size, harbour size, cannon range and speed, most chests aboard */
export const RAD=30,DOCK=25.5,BOAT=1.15,PORT=3.6,RANGE=11.5,SHOT=23,FULL=6,RELOAD=1.5,GUST=1,REST=5.5,WHIRL=10;
/* Isles are [x, z, radius]. */
export const SEAS=[
 {nm:'Calm Bay',tip:'Grab chests and take them to your own pier. A bigger load is worth far more.',isles:[[0,0,3.4],[-11,-8,2],[11,8,2],[10,-10,1.6],[-10,10,1.6]]},
 {nm:'The Plughole',tip:'Treasure swirls round the whirlpool. Don’t fall in.',whirl:1,isles:[[-15,0,1.9],[15,0,1.9],[0,-15.5,1.7],[0,15.5,1.7]]},
 {nm:'Kraken Deep',tip:'When the sea turns red, be somewhere else.',kraken:1,isles:[[-8,-5,2],[8,5,2],[-5,11,1.5],[5,-11,1.5]]}];
export const worth=n=>n*(n+1)/2;
export const pier=a=>[sin(a)*DOCK,cos(a)*DOCK];
/* The height of the sea. The water shader has the same sum. */
export function swell(x,z,t,w){let h=.34*sin(x*.24+t*1.1)+.26*sin(z*.31-t*.9+x*.12)+.1*sin((x+z)*.62+t*1.7);if(w)h-=2.6*exp(-(x*x+z*z)/11);return h}
/* i: the stick. load: chests aboard. p.bt is what is left of a gust, p.sp of a spin. */
export function run(p,i,dt,fi,load){const m=min(1,hypot(i.x,i.z)),S=SEAS[fi],gust=p.bt>0,spin=p.sp>0;let go=m>.12?m:0;
 if(spin){p.h+=dt*11;const e=exp(-1.6*dt);p.vx*=e;p.vz*=e}
 else{if(go)p.h=angLerp(p.h,atan2(i.x,i.z),1-exp(-(gust?4:6.5)*dt));if(gust)go=1;const v=(gust?14.5:8.2*(1-.055*load))*go,e=1-exp(-(go?4.2:2.6)*dt);p.vx+=(sin(p.h)*v-p.vx)*e;p.vz+=(cos(p.h)*v-p.vz)*e}
 if(S.whirl){const d=hypot(p.x,p.z)||.01;if(d<WHIRL){const k=(1-d/WHIRL)*dt,u=p.x/d,w=p.z/d;p.vx+=(w*16-u*21)*k;p.vz+=(-u*16-w*21)*k}}
 p.x+=p.vx*dt;p.z+=p.vz*dt;
 for(const[x,z,r]of S.isles){const dx=p.x-x,dz=p.z-z,d=hypot(dx,dz)||.01,o=r+BOAT-d;if(o>0){const u=dx/d,w=dz/d,n=p.vx*u+p.vz*w;p.x+=u*o;p.z+=w*o;if(n<0){p.vx-=u*n*1.25;p.vz-=w*n*1.25}}}
 const d=hypot(p.x,p.z);if(d>RAD-BOAT){const u=p.x/d,w=p.z/d,n=p.vx*u+p.vz*w;p.x=u*(RAD-BOAT);p.z=w*(RAD-BOAT);if(n>0){p.vx-=u*n;p.vz-=w*n}}}
