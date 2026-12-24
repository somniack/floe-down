// Dung Ho! rules: beetles, rolling balls that grow, burrows, ramming and bots. No drawing in here.
import {num,cents,clamp,ease,angLerp} from '../shared/util.js';
import {BaseWorld} from '../shared/world.js';
const{min,max,abs,floor,round,random,hypot,sin,cos,atan2,PI,ceil}=Math,R=(a,b)=>a+random()*(b-a);
export const X2=21,Z2=13,HOME=17.6,HOLE=2.3,ROUNDS=3,TIME=100,SPEED=6.6,DASH=.24,DASH_CD=1.7,RMIN=.55,RMAX=2.5,TEAMS=[{nm:'Marigolds',co:6},{nm:'Bluebells',co:2}];
/* Yards are mirrored left to right. rocks: [x,z,r,bouncy], mud grows balls fast, water washes them small. */
const mir=a=>a.flatMap(o=>o[0]?[o,[-o[0],...o.slice(1)]]:[o]);
export const YARDS=[
 {nm:'Veg patch',rocks:mir([[8,6.5,1.3,0],[8,-6.5,1.3,0],[0,-10,1.2,1],[0,10,1.2,1]]),mud:mir([[4.5,0,2.6],[13,9.5,2.4]]),water:mir([[12.5,-8,2.2]])},
 {nm:'Mushroom ring',rocks:mir([[5,4.5,1,1],[5,-4.5,1,1],[11.5,0,1.2,1],[13,8.5,1,0]]),mud:mir([[0,9.5,2.6],[0,-9.5,2.6]]),water:mir([[10,-9,2.3]])},
 {nm:'After the rain',rocks:mir([[10,4.5,1.2,0],[10,-4.5,1.2,0]]),mud:mir([[5.5,10,2.3],[15,-9.5,2.5]]),water:mir([[0,6.5,2.6],[0,-6.5,2.6],[13.5,8.8,1.8]])}];
export const worth=b=>max(1,round(b.r*b.r*1.6))*(b.gold?2:1),homeX=t=>t?HOME:-HOME;
const mass=r=>.35+r*r*.95,BR=.62,inside=(b,L)=>L.some(m=>hypot(b.x-m[0],b.z-m[1])<m[2]);

/* ---------- movement, shared by the host and by guests predicting their own beetle ---------- */
export function drive(p,ix,iz,n,dt){p.cd=max(0,p.cd-dt);p.stun=max(0,p.stun-dt);const m=hypot(ix,iz),go=m>.15&&!p.stun;
 if(n!==p.n){p.n=n;if(p.cd<=0&&!p.stun){p.cd=DASH_CD;p.dash=DASH;p.kick=1;if(go)p.h=atan2(ix,iz)}}
 if(p.dash>0){p.dash=max(0,p.dash-dt);p.vx=sin(p.h)*17;p.vz=cos(p.h)*17;if(!p.dash){p.vx*=.45;p.vz*=.45}}
 else{const s=go?SPEED*min(1,m)/m:0,k=ease(p.stun?2.5:9,dt);p.vx+=(ix*s-p.vx)*k;p.vz+=(iz*s-p.vz)*k;if(go)p.h=angLerp(p.h,atan2(ix,iz),ease(11,dt))}
 p.x+=p.vx*dt;p.z+=p.vz*dt}
export function fence(o,r,yard,e){for(const[a,v,l]of[['x','vx',X2],['z','vz',Z2]])if(abs(o[a])>l-r){const s=Math.sign(o[a]);o[a]=s*(l-r);if(o[v]*s>0)o[v]*=-e}
 for(const[x,z,q,b]of yard.rocks){const dx=o.x-x,dz=o.z-z,d=hypot(dx,dz)||1e-3,g=q+r-d;if(g>0){const nx=dx/d,nz=dz/d,u=o.vx*nx+o.vz*nz;o.x+=nx*g;o.z+=nz*g;if(u<0){const k=b?max(1.9,1+5/max(.6,-u)):1+e;o.vx-=nx*u*min(k,9);o.vz-=nz*u*min(k,9);if(b&&u<-1)return 1}}}return 0}
/* Beetle against ball. Facing the ball gives grip, so turning steers it. Returns true on contact. */
export function shove(p,b,dt){const dx=b.x-p.x,dz=b.z-p.z,d=hypot(dx,dz)||1e-3,g=BR+b.r-d;if(g<-.18||p.stun)return false;const nx=dx/d,nz=dz/d,m=mass(b.r),fx=sin(p.h),fz=cos(p.h),face=fx*nx+fz*nz;
 if(g>0){const t=1/(1+m);b.x+=nx*g*t;b.z+=nz*g*t;p.x-=nx*g*(1-t);p.z-=nz*g*(1-t);const u=(p.vx-b.vx)*nx+(p.vz-b.vz)*nz;if(u>0){const hit=p.dash>0,j=u*(hit?1.7:1)/(1+m);b.vx+=nx*j;b.vz+=nz*j;p.vx-=nx*j*m;p.vz-=nz*j*m;if(hit){p.dash=0;return 2}}}
 if(face>.55&&hypot(p.vx,p.vz)>.8){const k=ease(5.5,dt),q=ease(7,dt),side=(b.vx-p.vx)*-fz+(b.vz-p.vz)*fx;b.vx+=fz*side*k;b.vz-=fx*side*k;const ox=p.x+fx*(BR+b.r)-b.x,oz=p.z+fz*(BR+b.r)-b.z;b.x+=ox*q*.55;b.z+=oz*q*.55}return 1}
export function roll(b,dt){const k=Math.exp(-(b.free>0?.55:1.05)*dt);b.free=max(0,(b.free||0)-dt);b.vx*=k;b.vz*=k;b.x+=b.vx*dt;b.z+=b.vz*dt}

export class World extends BaseWorld{
 constructor(){super();this.ph='lobby';this.pt=0;this.round=0;this.yi=floor(random()*3);this.tot=[0,0];this.wipe()}
 get yard(){return YARDS[this.yi]}
 wipe(){this.B=[];this.pts=[0,0];this.gold=0;this.next1=.3}
 add(o){const s=this.seat(o);if(!s)return null;const c=t=>this.P.filter(p=>p.tm===t).length,p={...s,tm:c(1)<c(0)?1:0,x:0,z:0,vx:0,vz:0,h:0,stun:0,safe:0,dash:0,cd:0,n:-1,got:0,flips:0,all:0,i:{x:0,z:0,n:0},ai:{n:0,t:0}};this.P.push(p);this.place(p);return p}
 place(p){const s=p.tm?1:-1,i=this.P.filter(q=>q.tm===p.tm).indexOf(p);Object.assign(p,{x:s*(12.5+i%2*1.8),z:(i-1.5)*3,vx:0,vz:0,h:-s*PI/2,stun:0,safe:0,dash:0,cd:0});p.ai={n:0,t:0}}
 /* Even sides: move a bot if there is one, else the newest arrival. */
 even(){for(let k=0;k<8;k++){const c=[0,1].map(t=>this.P.filter(p=>p.tm===t));if(abs(c[0].length-c[1].length)<2)return;const L=c[0].length>c[1].length?c[0]:c[1],p=L.findLast(p=>p.bot)||L.at(-1);p.tm^=1}}
 mix(){const L=[...this.P].sort(()=>random()-.5).sort((a,b)=>a.bot-b.bot);L.forEach((p,i)=>p.tm=(i+(this.flip??=0))%2);this.flip^=1;this.P.forEach(p=>this.place(p))}
 start(){if(this.ph==='end')return this.next();this.round=0;this.tot=[0,0];this.P.forEach(p=>p.all=0);this.go()}
 go(){this.round++;this.yi=(this.yi+1)%3;this.even();this.wipe();this.P.forEach(p=>{p.got=p.flips=0;this.place(p)});this.ph='count';this.pt=3.2}
 next(){if(this.round<ROUNDS)this.go();else{this.ph='over';this.pt=0;this.wipe()}}
 lobby(){this.ph='lobby';this.round=0;this.tot=[0,0];this.wipe();this.P.forEach(p=>this.place(p))}
 finish(){this.ph='end';this.pt=14;this.tot=this.tot.map((v,i)=>v+this.pts[i]);this.ev('w')}
 spawn(gold){for(let k=0;k<30;k++){const b={x:R(-1.6,1.6),z:gold?R(-1,1):R(3-Z2,Z2-3),r:gold?1.1:RMIN+.05,vx:R(-1.5,1.5),vz:R(-1,1)};if(this.yard.rocks.some(o=>hypot(o[0]-b.x,o[1]-b.z)<o[2]+b.r+.4)||inside(b,this.yard.water)||this.B.some(o=>hypot(o.x-b.x,o.z-b.z)<o.r+b.r+.3))continue;this.B.push({...b,id:this.uid++,gold:gold?1:0,by:0,at:this.t-1.5,free:0,idle:0});return}}
 flip(p,by,vx,vz,t=1.4){if(p.stun||p.safe>0)return;p.stun=t;p.safe=t+1.3;p.dash=0;p.vx=vx;p.vz=vz;if(by&&by!==p&&by.tm!==p.tm)by.flips++;this.ev('x',p.id,by?.id||0,p.x,p.z)}
 think(p,dt){const a=p.ai;if((a.t-=dt)<=0||!this.B.some(b=>b.id===a.b)){a.t=R(.5,1.1);let bs=-1;a.b=0;for(const b of this.B){const mates=this.P.filter(q=>q!==p&&q.bot&&q.tm===p.tm&&q.ai.b===b.id).length,s=(worth(b)+1.5)/(hypot(b.x-p.x,b.z-p.z)+abs(homeX(p.tm)-b.x)*.5+5)*(b.by===p.id&&this.t-b.at<1?1.7:1)/(1+mates*1.6)*R(.8,1.2);if(s>bs){bs=s;a.b=b.id}}}
  const foe=this.P.find(q=>q.tm!==p.tm&&!q.stun&&q.safe<=0&&hypot(q.x-p.x,q.z-p.z)<3.6&&this.B.some(b=>b.by===q.id&&this.t-b.at<.3&&b.r>.8));if(foe&&p.cd<=0&&!p.stun&&random()<dt*2.2){const d=hypot(foe.x-p.x,foe.z-p.z);a.n++;return{x:(foe.x-p.x)/d,z:(foe.z-p.z)/d,n:a.n}}
  const b=this.B.find(b=>b.id===a.b);let gx=homeX(p.tm)*.45-p.x,gz=(p.id%3-1)*4-p.z;
  if(b){let hx=homeX(p.tm)-b.x,hz=-b.z,hd=hypot(hx,hz)||1;hx/=hd;hz/=hd;
   /* Bend the ball's path round anything in the way. */
   for(const[x,z,r,k]of[...this.yard.rocks,...this.yard.water.map(w=>[w[0],w[1],w[2]*.7])]){const ox=x-b.x,oz=z-b.z,al=ox*hx+oz*hz,la=ox*-hz+oz*hx,w=r+b.r+.7;if(al>0&&al<w+3.5&&al<hd&&abs(la)<w){const s=la>0?-1:1,f=1.15*(1-abs(la)/w)+.35;hx+=-hz*s*f;hz+=hx*s*f;const l=hypot(hx,hz);hx/=l;hz/=l}}
   const dx=b.x-p.x,dz=b.z-p.z,d=hypot(dx,dz)||1,al=(dx*hx+dz*hz)/d;
   if(al>.72||d<b.r+1.1&&al>.35){gx=dx/d*.55+hx*.75;gz=dz/d*.55+hz*.75;if(hd<6.5&&al>.96&&d<b.r+1&&b.r<1.7&&p.cd<=0&&random()<dt*2.5)a.n++}
   else{const s=dx*-hz+dz*hx>0?-1:1,q=b.r+1.15;gx=b.x-hx*q-p.x;gz=b.z-hz*q-p.z;if(al<.2&&d<b.r+2.6){gx=-hx*.8+-hz*s*1.1*(d<b.r+1.4?1.5:1);gz=-hz*.8+hx*s*1.1*(d<b.r+1.4?1.5:1)}}}
  for(const[x,z,r]of this.yard.rocks){const ox=p.x-x,oz=p.z-z,d=hypot(ox,oz),l=hypot(gx,gz)||1;if(d<r+1.3&&(gx*ox+gz*oz)<0){const s=(gx*-oz+gz*ox)>0?1:-1;gx=gx/l+(-oz/d)*s*1.3+ox/d*.3;gz=gz/l+(ox/d)*s*1.3+oz/d*.3}}
  const l=hypot(gx,gz);return l<.4?{x:0,z:0,n:a.n}:{x:gx/l*.94,z:gz/l*.94,n:a.n}}
 step(dt){this.t+=dt;this.trimEvents();
  if(this.pt>0){this.pt-=dt;if(this.pt<=0){this.pt=0;if(this.ph==='count'){this.ph='play';this.pt=TIME;this.ev('g')}else if(this.ph==='play')return this.finish();else if(this.ph==='end')return this.next()}}
  if(this.ph==='count'||this.ph==='end'){for(const p of this.P)if(!p.bot)p.n=p.i.n;return}
  const Y=this.yard,want=min(7,3+ceil(this.P.length/2));if((this.next1-=dt)<=0){this.next1=1.3;if(this.B.length<want)this.spawn()}
  if(this.ph==='play'&&!this.gold&&this.pt<38){this.gold=1;this.spawn(1);this.ev('u')}
  for(const p of this.P){p.safe=max(0,p.safe-dt);const i=p.bot||this.demo?this.think(p,dt):p.i;if(p.n<0)p.n=i.n;const was=p.dash;drive(p,i.x,i.z,i.n,dt);if(p.dash>was)this.ev('d',p.id);p.kick=0;if(fence(p,BR*.8,Y,.2))this.ev('m',p.x,p.z)}
  for(let i=0;i<this.P.length;i++)for(let j=i+1;j<this.P.length;j++){const p=this.P[i],q=this.P[j],dx=q.x-p.x,dz=q.z-p.z,d=hypot(dx,dz)||1e-3,g=1.2-d;if(g<=0)continue;const nx=dx/d,nz=dz/d;p.x-=nx*g/2;p.z-=nz*g/2;q.x+=nx*g/2;q.z+=nz*g/2;if(p.tm!==q.tm){const a=p.dash>0,b=q.dash>0;if(a)this.flip(q,p,nx*11,nz*11);if(b)this.flip(p,q,-nx*11,-nz*11)}}
  for(const b of this.B){const ox=b.x,oz=b.z;for(const p of this.P){const c=shove(p,b,dt);if(!c)continue;const sp=hypot(b.vx,b.vz),to=(p.x-b.x)*b.vx+(p.z-b.z)*b.vz;if(b.r>.95&&sp>4.6&&to>0&&c!==2&&!(b.by===p.id&&this.t-b.at<.7)){const q=this.P.find(q=>q.id===b.by);this.flip(p,q,b.vx*.9,b.vz*.9,1.2);continue}
    b.by=p.id;b.at=this.t;if(c===2){b.free=.8;this.ev('k',b.x,b.z,b.r)}}
   roll(b,dt);if(fence(b,b.r,Y,.55))this.ev('m',b.x,b.z);const d=hypot(b.x-ox,b.z-oz);if(this.t-b.at<1.2)b.r=min(RMAX,b.r+min(d,.4)*(inside(b,Y.mud)?.075:.026));if(inside(b,Y.water))b.r=max(RMIN,b.r-.42*dt);b.idle=this.t-b.at>12?b.idle+dt:0;if(!Number.isFinite(b.x+b.z))b.dead=1}
  for(let i=0;i<this.B.length;i++)for(let j=i+1;j<this.B.length;j++){const a=this.B[i],b=this.B[j],dx=b.x-a.x,dz=b.z-a.z,d=hypot(dx,dz)||1e-3,g=a.r+b.r-d;if(g<=0)continue;const nx=dx/d,nz=dz/d,ma=mass(a.r),mb=mass(b.r),s=ma+mb;a.x-=nx*g*mb/s;a.z-=nz*g*mb/s;b.x+=nx*g*ma/s;b.z+=nz*g*ma/s;const u=(a.vx-b.vx)*nx+(a.vz-b.vz)*nz;if(u>0){const J=1.5*u*ma*mb/s;a.vx-=nx*J/ma;a.vz-=nz*J/ma;b.vx+=nx*J/mb;b.vz+=nz*J/mb}}
  for(const b of this.B)for(const t of[0,1])if(!b.dead&&hypot(b.x-homeX(t),b.z)<HOLE-.35){b.dead=1;const v=worth(b),p=this.P.find(p=>p.id===b.by);this.pts[t]+=v;if(p&&p.tm===t){p.got+=v;p.all+=v}this.ev('b',t,v,p?.id||0,b.r,b.gold)}
  this.B=this.B.filter(b=>!b.dead&&b.idle<8)}
 snap(q){return{q,t:round(this.t*1000),ph:this.ph,pt:cents(this.pt),r:this.round,y:this.yi,S:[...this.pts,...this.tot],M:this.P.map(p=>[p.k,p.nm,p.co,p.ha,p.bot?1:0]),P:this.P.map(p=>[p.id,cents(p.x),cents(p.z),cents(p.vx),cents(p.vz),cents(p.h),cents(p.stun),p.dash>0?1:0,cents(p.cd),p.tm,p.got,p.flips,p.all]),B:this.B.map(b=>[b.id,cents(b.x),cents(b.z),cents(b.vx),cents(b.vz),cents(b.r),b.gold,b.free>0?1:0]),E:this.E.map(e=>[...e])}}
}
export const unpack=s=>({t:s.t/1000,ph:s.ph,pt:s.pt/100,r:s.r|0,yi:num(s.y,0,2)|0,pts:[s.S[0]|0,s.S[1]|0],tot:[s.S[2]|0,s.S[3]|0],E:s.E,B:s.B.slice(0,12).map(b=>({id:b[0],x:b[1]/100,z:b[2]/100,vx:b[3]/100,vz:b[4]/100,r:num(b[5]/100,.3,3),gold:b[6]?1:0,free:b[7]?.2:0})),
 P:s.P.slice(0,8).map((r,i)=>({id:r[0],x:r[1]/100,z:r[2]/100,vx:r[3]/100,vz:r[4]/100,h:r[5]/100,stun:r[6]/100,dash:r[7]?.05:0,cd:r[8]/100,tm:r[9]?1:0,got:r[10]|0,flips:r[11]|0,all:r[12]|0,k:s.M[i][0],nm:String(s.M[i][1]).slice(0,12),co:s.M[i][2]&7,ha:s.M[i][3]&3,bot:s.M[i][4]}))});
