// Goal Diggers: the pitches, how the ball bounces and how players run and tunnel. Shared by the host and guests.
import {angLerp,wrap} from '../shared/util.js';
const{min,max,abs,hypot,sin,cos,exp,atan2,PI,sign}=Math;
/* Half the pitch each way, half the goal's width, its height and depth, the ball, a player */
export const HX=17,HZ=10,GW=3.7,GH=2.9,GD=2,BR=.5,BODY=.6,HILL=.85;
export const PITCHES=[
 {nm:'The Lawn',tip:'A plain pitch. Tunnel under the defence and pop up with the ball.',gnomes:[]},
 {nm:'Sprinkler Park',tip:'The sprinkler shoves the ball. Use it, or lose it.',jets:7.6,gnomes:[]},
 {nm:'Gnome Ground',tip:'Gnomes are bouncy. Nobody planned that.',gnomes:[[0,0],[-6.5,5],[6.5,-5],[-6.5,-5],[6.5,5]]}];
export const GR=.72,POWERS=[{nm:'Rocket boot'},{nm:'Giant'},{nm:'Turbo'}];
export const jet=t=>wrap(t*.85);
/* How hard the sprinkler pushes at (x,z), 0 when dry. */
export function spray(P,t,x,z){if(!P.jets)return 0;const d=hypot(x,z);if(d>P.jets||d<.5)return 0;const a=atan2(x,z)-jet(t);return max(0,1-abs(wrap(a*2)/2)/(.24+.3/d))}
/* One step of the ball. hit(kind,speed) reports bounces: 0 ground, 1 board, 2 gnome, 3 post, 4 hill, 5 net */
export function roll(b,dt,fi,hills,t,hit=()=>{}){const P=PITCHES[fi];b.vy-=24*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;const low=b.y<=BR+.02;
 if(b.y<BR){b.y=BR;if(b.vy<-3){hit(0,-b.vy);b.vy*=-.56}else b.vy=0}const e=exp(-(low?.8:.1)*dt);b.vx*=e;b.vz*=e;
 const s=spray(P,t,b.x,b.z);if(s>0&&b.y<2.5){const d=hypot(b.x,b.z);b.vx+=b.x/d*46*s*dt;b.vz+=b.z/d*46*s*dt}
 const bump=(x,z,r,k,min0,top)=>{const dx=b.x-x,dz=b.z-z,d=hypot(dx,dz)||.01;if(d<r&&b.y<top){const u=dx/d,v=dz/d,n=b.vx*u+b.vz*v;b.x=x+u*r;b.z=z+v*r;if(n<0){const o=max(min0,-n*k);b.vx+=u*(o-n);b.vz+=v*(o-n);hit(min0?2:3,-n);return -n}}return 0};
 for(const[x,z]of P.gnomes)if(bump(x,z,GR+BR,1.05,10,2.4)>0)b.vy=max(b.vy,3);
 for(const h of hills){const dx=b.x-h.x,dz=b.z-h.z,d=hypot(dx,dz)||.01;if(d<HILL&&b.y<.95){const n=(b.vx*dx+b.vz*dz)/d;if(n<-2){b.vy=max(b.vy,min(8,-n*.55));hit(4,-n)}b.y=max(b.y,BR+.6*(1-d/HILL))}}
 const ax=abs(b.x),sx=sign(b.x),mouth=abs(b.z)<GW&&b.y<GH;for(const z of[-GW,GW])bump(sx*HX,z,.14+BR,.7,0,GH);
 if(ax>HX){/* in the net */if(abs(b.z)>GW-BR){b.z=sign(b.z)*(GW-BR);b.vz*=-.3}if(b.y>GH-BR){b.y=GH-BR;b.vy=min(0,b.vy)}if(ax>HX+GD-BR){b.x=sx*(HX+GD-BR);hit(5,abs(b.vx));b.vx*=-.15;b.vz*=.4}}
 else{if(ax>HX-BR&&!mouth){b.x=sx*(HX-BR);if(b.vx*sx>0){hit(1,abs(b.vx));b.vx*=-.72}}if(abs(b.z)>HZ-BR){b.z=sign(b.z)*(HZ-BR);if(b.vz*b.z>0){hit(1,abs(b.vz));b.vz*=-.72}}}}
/* i: {x,z stick}. own: carrying the ball. */
export function run(p,i,dt,fi,t,own){const m=min(1,hypot(i.x,i.z)),go=m>.12,P=PITCHES[fi];
 if(p.stun>0){const e=exp(-3.2*dt);p.vx*=e;p.vz*=e}
 else if(p.sl>0){const e=exp(-1.8*dt);p.vx*=e;p.vz*=e}
 else{const top=(p.dig?10.2:own?6.3:6.9)*(p.pw===3?1.32:p.pw===2?.95:1)*(p.ch>0?.72:1),e=1-exp(-(p.dig?8:13)*dt);p.vx+=((go?i.x:0)*top-p.vx)*e;p.vz+=((go?i.z:0)*top-p.vz)*e;if(p.dig&&!go){p.vx+=sin(p.h)*3*dt;p.vz+=cos(p.h)*3*dt}if(go)p.h=angLerp(p.h,atan2(i.x,i.z),1-exp(-(own?14:20)*dt))}
 if(!p.dig){const s=spray(P,t,p.x,p.z);if(s>0){const d=hypot(p.x,p.z);p.vx+=p.x/d*26*s*dt;p.vz+=p.z/d*26*s*dt}}
 p.x+=p.vx*dt;p.z+=p.vz*dt;for(const[x,z]of P.gnomes){const dx=p.x-x,dz=p.z-z,d=hypot(dx,dz)||.01,r=GR+BODY;if(d<r){p.x=x+dx/d*r;p.z=z+dz/d*r}}
 if(P.jets){const d=hypot(p.x,p.z)||.01,r=.5+BODY;if(d<r){p.x=p.x/d*r;p.z=p.z/d*r}}
 p.x=max(BODY-HX,min(HX-BODY,p.x));p.z=max(BODY-HZ,min(HZ-BODY,p.z))}
