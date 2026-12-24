// Crumb Cup rules: driving, bumps, items, laps, points and bots. No drawing in here.
import {clamp,num,wrap,cents} from '../shared/util.js';
import {BaseWorld} from '../shared/world.js';
import {TRACKS,solid,rampAt} from './tracks.js';
const{sin,cos,hypot,min,max,abs,PI,floor,round,exp,atan2,random}=Math;
export const LAPS=3,POINTS=[10,8,6,5,4,3,2,1],ITEMS=['','Turbo','Marbles','Rubber band'],CAR_R=.62,BALL_R=1.15;
const TOP=13.5,mod=(a,n)=>((a%n)+n)%n;

/* ---------- driving, shared by the host and by guest prediction ---------- */
/* p.prog counts track samples since the start line, so laps are prog/N. Only looks a little way
   ahead, so cutting right across the table does not count. */
export function follow(p,t){const S=t.S,N=t.N,b=round(p.prog);let best=b,bd=1e9;for(let k=-14;k<=36;k++){const s=S[mod(b+k,N)],d=hypot(s.x-p.x,s.z-p.z)+max(0,k-10)*.03;if(d<bd){bd=d;best=b+k}}
 p.off=bd;if(bd<7)p.prog=best;return S[mod(p.prog,N)]}
export function stepCar(p,i,dt,t){
 p.spin=max(0,p.spin-dt);p.turbo=max(0,p.turbo-dt);
 const s=follow(p,t),sn=sin(p.h),cs=cos(p.h);let f=p.vx*sn+p.vz*cs,side=p.vx*cs-p.vz*sn;
 const ramp=rampAt(t,p.x,p.z),usable=ramp&&ramp.y-p.y<.5,ground=usable?ramp.y:0,ok=usable||solid(t,p.x,p.z);
 if(ok&&p.y<=ground+.03&&p.y>-.35&&p.vy<=.01+(usable?9:0)){
  p.y=ground;p.air=0;p.vy=usable?max(0,(p.vx*sin(ramp.r.a)+p.vz*cos(ramp.r.a))*ramp.r.h/ramp.r.len):0;
  const slick=t.slicks.some(q=>hypot(q.x-p.x,q.z-p.z)<q.r),road=p.off<t.w+.3||usable,spin=p.spin>0;
  const top=(p.turbo>0?21:TOP)*(road?1:.62)*(p.sk||1),g=spin?0:p.turbo>0?1:i.g;
  if(g>0)f+=(f<top?(p.turbo>0?34:15)*g*(1-max(0,f)/top*.55):-12)*dt;else if(g<0)f+=(f>0?-24:f>-5?-9:0)*dt;
  if(f>top)f-=min(f-top,20*dt);f*=exp(-(g?.12:spin?1.6:.9)*dt);
  side*=exp(-(slick?.7:spin?1.5:abs(i.s)>.6&&f>8?5:9)*dt);
  if(!spin)p.h-=i.s*(slick?3.6:3.1)*clamp(abs(f)/5,0,1)*(1-.22*clamp(f/TOP,0,1))*(f<-.2?-1:1)*dt;
  p.vx=sn*f+cs*side;p.vz=cs*f-sn*side}
 else{const y=p.y;p.air=1;p.vy-=22*dt;p.y+=p.vy*dt;if(ok&&y>=ground&&p.y<ground){p.y=ground;p.vy=0}}
 p.x+=p.vx*dt;p.z+=p.vz*dt;p.f=f;p.slip=abs(side);
 let bump=0;if(p.y<1.6&&p.y>-.35)for(const q of t.solids)bump=max(bump,push(p,q));
 if(t.cushion){const c=t.cushion,pocket=t.holes.some(h=>hypot(h.x-p.x,h.z-p.z)<h.r+.9);if(!pocket)for(const[a,v]of[['x','vx'],['z','vz']]){const m=c[a]-CAR_R;if(abs(p[a])>m){const d=Math.sign(p[a]);p[a]=d*m;if(p[v]*d>0){bump=max(bump,abs(p[v]));p[v]*=-.45}}}}
 return bump}
/* Push a car out of a round or box-shaped prop; returns how hard it hit. */
function push(p,q){let nx,nz,pen;const dx=p.x-q.x,dz=p.z-q.z;
 if(q.r){const d=hypot(dx,dz)||.01;pen=q.r+CAR_R-d;if(pen<=0)return 0;nx=dx/d;nz=dz/d}
 else{const c=cos(q.a||0),s=sin(q.a||0),u=dx*c-dz*s,v=dx*s+dz*c,hw=q.w/2,hd=q.d/2,cu=clamp(u,-hw,hw),cv=clamp(v,-hd,hd);let du=u-cu,dv=v-cv,d=hypot(du,dv);
  if(d>=CAR_R)return 0;if(d<.001){if(hw-abs(u)<hd-abs(v)){du=Math.sign(u)||1;dv=0;pen=hw-abs(u)+CAR_R}else{du=0;dv=Math.sign(v)||1;pen=hd-abs(v)+CAR_R}}else{pen=CAR_R-d;du/=d;dv/=d}nx=du*c+dv*s;nz=-du*s+dv*c}
 p.x+=nx*pen;p.z+=nz*pen;const v=p.vx*nx+p.vz*nz;if(v<0){p.vx-=1.4*v*nx;p.vz-=1.4*v*nz;return-v}return 0}

/* ---------- the authoritative race ---------- */
export class World extends BaseWorld{
 constructor(){super();this.ph='lobby';this.pt=0;this.sel=0;this.race=0;this.cup=[];this.setTrack(0)}
 setTrack(i){this.ti=i;this.T=TRACKS[i];this.D=[];this.S=[];this.rt=0;this.first=0;
  this.I=this.T.items.flatMap(f=>[-1,1].map(l=>{const s=this.T.S[floor(f*this.T.N)];return{x:s.x+s.tz*l*1.05,z:s.z-s.tx*l*1.05,t:0}}));
  this.B=this.T.balls.map(([x,z])=>({x,z,vx:0,vz:0,hx:x,hz:z,t:0}))}
 choose(i){this.sel=i;if(this.ph==='lobby'){this.setTrack(i?i-1:0);this.grid()}}
 add(o){const s=this.seat(o);if(!s)return null;const p={...s,x:0,y:0,z:0,vx:0,vy:0,vz:0,h:0,st:0,ft:0,prog:0,spin:0,turbo:0,it:0,fin:0,place:0,got:0,ghost:0,lost:0,still:0,n:-1,i:{s:0,g:0,n:0},ai:{s:0,g:0,n:0,lane:random()*2-1,t:1,u:2},sk:1};
  if(p.bot)p.sk=.93+random()*.07;this.P.push(p);this.slot(p,this.P.length-1);p.ghost=2;return p}
 slot(p,i){const t=this.T,b=-(5+i*3.4|0),s=t.S[mod(b,t.N)],l=i%2?1:-1;Object.assign(p,{prog:b,x:s.x+s.tz*l,z:s.z-s.tx*l,y:0,h:s.h,vx:0,vy:0,vz:0,st:0,ft:0,spin:0,turbo:0,it:0,fin:0,place:0,got:0,ghost:0,lost:0,still:0,off:0})}
 grid(){this.P.forEach((p,i)=>this.slot(p,i))}
 /* From the lobby this starts a cup or one race; after a race it moves on to whatever is next. */
 start(){if(this.ph==='end'){this.next();return}this.P.forEach(p=>p.score=0);this.cup=this.sel?[this.sel-1]:TRACKS.map((_,i)=>i);this.race=0;this.go()}
 go(){this.setTrack(this.cup[this.race]);const o=[...this.P].sort((a,b)=>a.score-b.score||random()-.5);o.forEach((p,i)=>this.slot(p,i));this.ph='count';this.pt=3.4}
 next(){this.race++;if(this.race<this.cup.length)this.go();else if(this.cup.length>1){this.ph='over';this.pt=0;this.grid()}else this.lobby()}
 lobby(){this.ph='lobby';this.pt=0;this.P.forEach(p=>p.score=0);this.choose(this.sel)}
 order(){return[...this.P].sort((a,b)=>(a.place||99)-(b.place||99)||b.prog-a.prog)}
 rescue(p){const t=this.T;let k=round(p.prog);for(let j=0;j<120&&!t.S[mod(k,t.N)].safe;j++)k--;const s=t.S[mod(k,t.N)];Object.assign(p,{prog:k,x:s.x,z:s.z,y:.6,h:s.h,vx:s.tx*5,vz:s.tz*5,vy:0,st:0,ft:0,spin:0,turbo:0,ghost:1.6,lost:0,still:0})}
 hurt(p){if(p.spin>0||p.ghost>0)return;p.spin=1.15;p.vx*=.45;p.vz*=.45;p.turbo=0;this.ev('o',p.x,p.z,p.id)}
 drive(p,dt){const a=p.ai,t=this.T,at=k=>t.S[mod(round(p.prog)+k,t.N)],v=max(0,p.f||0),s=at(7+round(v*.75));a.u-=dt;
  for(const d of this.D)if(hypot(d.x-p.x,d.z-p.z)<9){const q=at(round(hypot(d.x-p.x,d.z-p.z)*2)),l=(d.x-q.x)*q.tz-(d.z-q.z)*q.tx;if(abs(l-a.lane)<1.1)a.lane=l>0?-1.3:1.3}
  if((a.t-=dt)<=0){a.t=1.5+random()*3;a.lane=(random()*2-1)*1.1}
  const df=wrap(atan2(s.x+s.tz*a.lane-p.x,s.z-s.tx*a.lane-p.z)-p.h);a.s=clamp(-df*2.6,-1,1);
  const bend=abs(wrap(at(10+round(v*1.5)).h-at(2).h)),want=TOP*clamp(1.28-bend*.42,.5,1);a.g=v>want+1.5?-.4:v>want?.2:1;
  if(p.it&&a.u<=0){const ahead=this.P.some(q=>q!==p&&!q.st&&q.prog>p.prog&&q.prog-p.prog<26);if(p.it!==3||ahead)a.n++;a.u=.8+random()*2.5}return a}
 use(p){const k=p.it;if(!k||p.spin>0||this.ph!=='play')return;p.it=0;const sn=sin(p.h),cs=cos(p.h);
  if(k===1){p.turbo=1.5;this.ev('t',p.x,p.z)}else if(k===2){for(const l of[-.8,.8])this.D.push({id:this.uid++,x:p.x-sn*1.7+cs*l,z:p.z-cs*1.7-sn*l,t:20,o:p.id,a:.5});this.ev('m',p.x,p.z)}
  else{this.S.push({id:this.uid++,x:p.x+sn*1.2,z:p.z+cs*1.2,y:.5,h:p.h,t:1.7,o:p.id});this.ev('f',p.x,p.z)}}
 step(dt){this.t+=dt;this.trimEvents();const t=this.T,play=this.ph==='play',done=this.ph==='end'||this.ph==='over';
  if(this.pt>0){this.pt-=dt;if(this.pt<=0){this.pt=0;if(this.ph==='count'){this.ph='play';this.ev('g')}else if(this.ph==='end')this.next();else if(play)this.finish()}}
  if(this.ph==='count'){for(const p of this.P){p.n=p.i.n;p.ai.n=0}return}
  if(play)this.rt+=dt;const lead=max(...this.P.map(p=>p.prog),0);
  for(const p of this.P){p.ghost=max(0,p.ghost-dt);
   const auto=p.bot||p.fin||done,i=auto?this.drive(p,dt):p.i,n=auto?p.ai.n:p.i.n;if(p.auto!==auto){p.auto=auto;p.n=n}if(!p.bot)p.sk=1+clamp((lead-p.prog)/t.N*.2,0,.07);
   if(p.n!==n){const f=p.n<0;p.n=n;if(!f&&!p.st)this.use(p)}
   if(p.st){p.ft+=dt;p.vy-=22*dt;p.y+=p.vy*dt;p.x+=p.vx*dt*.7;p.z+=p.vz*dt*.7;if(p.ft>.95)this.rescue(p);continue}
   const b=stepCar(p,i,dt,t);if(b>3)this.ev('b',p.x,p.z,b);
   if(p.y<-.5){p.st=1;p.ft=0;this.ev('d',p.x,p.z,p.id);continue}
   p.lost=p.off>7?p.lost+dt:0;p.still=auto&&abs(p.f)<1&&!p.spin?p.still+dt:0;if(p.lost>1.6||p.still>1.4)this.rescue(p);
   if(play&&!p.fin&&p.prog>=LAPS*t.N){p.fin=this.rt;p.place=++this.first;p.it=0;this.ev('l',p.id,p.place);if(p.place===1)this.pt=20}
   if(!p.st&&p.y<1)for(const q of this.I)if(q.t<=0&&hypot(q.x-p.x,q.z-p.z)<1.25){q.t=5;this.ev('p',q.x,q.z,p.id);if(!p.it&&!p.fin){const r=this.P.length>1?this.order().indexOf(p)/(this.P.length-1):.5,w=[.1+.5*r,.65-.5*r,.25],x=random();p.it=x<w[0]?1:x<w[0]+w[1]?2:3}}}
  for(const q of this.I)q.t=max(0,q.t-dt);
  const live=this.P.filter(p=>!p.st);
  for(let a=0;a<live.length;a++)for(let b=a+1;b<live.length;b++){const p=live[a],q=live[b],dx=q.x-p.x,dz=q.z-p.z,d=hypot(dx,dz)||.01,o=CAR_R*2.05-d;if(o<=0||p.ghost||q.ghost||abs(p.y-q.y)>.8)continue;const nx=dx/d,nz=dz/d;p.x-=nx*o/2;p.z-=nz*o/2;q.x+=nx*o/2;q.z+=nz*o/2;
   const v=(p.vx-q.vx)*nx+(p.vz-q.vz)*nz;if(v>0){const j=v*.85;p.vx-=nx*j;p.vz-=nz*j;q.vx+=nx*j;q.vz+=nz*j;if(v>2.5)this.ev('b',p.x+dx/2,p.z+dz/2,v)}}
  this.D=this.D.filter(d=>{d.t-=dt;d.a-=dt;const p=live.find(p=>p.y<.5&&(p.id!==d.o||d.a<0)&&hypot(p.x-d.x,p.z-d.z)<1);if(p){this.hurt(p);return false}return d.t>0});
  this.S=this.S.filter(s=>{let g=null,gd=11;for(const p of live)if(p.id!==s.o){const d=hypot(p.x-s.x,p.z-s.z);if(d<gd&&abs(wrap(atan2(p.x-s.x,p.z-s.z)-s.h))<.8){gd=d;g=p}}
   if(g)s.h+=clamp(wrap(atan2(g.x-s.x,g.z-s.z)-s.h),-5*dt,5*dt);s.x+=sin(s.h)*27*dt;s.z+=cos(s.h)*27*dt;s.t-=dt;
   const p=live.find(p=>p.id!==s.o&&hypot(p.x-s.x,p.z-s.z)<1);if(p){this.hurt(p);return false}if(t.solids.some(q=>hypot(q.x-s.x,q.z-s.z)<(q.r||min(q.w,q.d)/2)))return false;return s.t>0});
  this.roll(live,dt);
  if(play&&this.P.length&&this.P.every(p=>p.fin||p.bot)&&this.P.some(p=>!p.bot)&&this.pt>3)this.pt=3;
  if(play&&this.P.length&&this.P.every(p=>p.fin))this.finish()}
 finish(){this.order().forEach((p,i)=>{p.place=i+1;p.got=POINTS[i];p.score+=p.got});this.ph='end';this.pt=14;this.ev('w')}
 roll(live,dt){const c=this.T.cushion;if(!c)return;const B=this.B.filter(b=>b.t<=0);
  for(const b of this.B)if(b.t>0&&(b.t-=dt)<=0&&this.P.some(p=>hypot(p.x-b.hx,p.z-b.hz)<3))b.t=.5;else if(b.t<=0&&b.sunk){b.sunk=0;b.x=b.hx;b.z=b.hz;b.vx=b.vz=0}
  for(const b of B){const k=exp(-.55*dt);b.vx*=k;b.vz*=k;if(hypot(b.vx,b.vz)<.15)b.vx=b.vz=0;b.x+=b.vx*dt;b.z+=b.vz*dt;
   if(this.T.holes.some(h=>hypot(h.x-b.x,h.z-b.z)<h.r)){b.sunk=1;b.t=4;this.ev('s',b.x,b.z);b.x=99;continue}
   for(const[a,v]of[['x','vx'],['z','vz']]){const m=c[a]-BALL_R;if(abs(b[a])>m){const d=Math.sign(b[a]);b[a]=d*m;if(b[v]*d>0)b[v]*=-.8}}
   for(const p of live){if(p.y>1.5)continue;const dx=b.x-p.x,dz=b.z-p.z,d=hypot(dx,dz)||.01,o=BALL_R+CAR_R-d;if(o<=0)continue;const nx=dx/d,nz=dz/d;b.x+=nx*o*.6;b.z+=nz*o*.6;p.x-=nx*o*.4;p.z-=nz*o*.4;const v=(p.vx-b.vx)*nx+(p.vz-b.vz)*nz;if(v>0){b.vx+=nx*v*1.15;b.vz+=nz*v*1.15;p.vx-=nx*v*.5;p.vz-=nz*v*.5;if(v>2)this.ev('k',b.x,b.z,v)}}}
  for(let i=0;i<B.length;i++)for(let j=i+1;j<B.length;j++){const p=B[i],q=B[j],dx=q.x-p.x,dz=q.z-p.z,d=hypot(dx,dz)||.01,o=BALL_R*2-d;if(o<=0)continue;const nx=dx/d,nz=dz/d;p.x-=nx*o/2;p.z-=nz*o/2;q.x+=nx*o/2;q.z+=nz*o/2;const v=((p.vx-q.vx)*nx+(p.vz-q.vz)*nz)*.95;if(v>0){p.vx-=nx*v;p.vz-=nz*v;q.vx+=nx*v;q.vz+=nz*v;if(v>1.5)this.ev('k',p.x,p.z,v)}}}
 row(p){return[p.id,cents(p.x),cents(p.z),cents(p.y),cents(p.vx),cents(p.vz),cents(wrap(p.h)),p.st,cents(p.spin),(p.turbo>0?1:0)|(p.ghost>0?2:0)|(p.air?4:0)|((p.slip||0)>2.2?8:0),p.it,round(p.prog),p.score,cents(p.fin),p.place,p.got,p.co,p.ha,p.bot?1:0,cents(p.sk),cents(p.vy)]}
 snap(q){return{q,t:round(this.t*1000),ph:this.ph,pt:cents(this.pt),ti:this.ti,se:this.sel,ra:[this.race,this.cup.length],P:this.P.map(p=>this.row(p)),M:this.P.map(p=>[p.k,p.nm]),I:this.I.map(i=>i.t>0?0:1).join(''),D:this.D.map(d=>[d.id,cents(d.x),cents(d.z)]),S:this.S.map(s=>[s.id,cents(s.x),cents(s.z),cents(wrap(s.h))]),B:this.B.map(b=>[cents(b.x),cents(b.z)]),E:this.E.map(e=>[...e])}}
}
export const unpack=s=>({t:s.t/1000,ph:s.ph,pt:s.pt/100,ti:num(s.ti,0,TRACKS.length-1)|0,sel:s.se|0,race:s.ra[0]|0,races:s.ra[1]|0,
 P:s.P.slice(0,8).map((r,i)=>({id:r[0],x:r[1]/100,z:r[2]/100,y:r[3]/100,vx:r[4]/100,vz:r[5]/100,h:r[6]/100,st:r[7],spin:r[8]/100,turbo:r[9]&1,ghost:r[9]&2,air:r[9]&4,drift:r[9]&8,it:r[10]&3,prog:r[11]|0,score:r[12]|0,fin:r[13]/100,place:r[14]|0,got:r[15]|0,co:(r[16]|0)&7,ha:(r[17]|0)&3,bot:r[18],sk:r[19]/100,vy:r[20]/100,stun:r[8]>0,k:s.M[i][0],nm:String(s.M[i][1]).slice(0,12)})),
 I:String(s.I),D:s.D.map(r=>({id:r[0],x:r[1]/100,z:r[2]/100})),S:s.S.map(r=>({id:r[0],x:r[1]/100,z:r[2]/100,h:r[3]/100})),B:s.B.map((r,i)=>({id:i,x:r[0]/100,z:r[1]/100})),E:s.E});
