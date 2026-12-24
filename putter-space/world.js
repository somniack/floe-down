// Putter Space rules: gravity, bounces, strokes, stars and bots. No drawing in here.
import {num,cents,clamp,wrap} from '../shared/util.js';
import {BaseWorld} from '../shared/world.js';
import {COURSES,X2,Z2} from './courses.js';
export {COURSES,X2,Z2};
const{min,max,abs,floor,round,random,hypot,sin,cos,atan2,PI}=Math,R=(a,b)=>a+random()*(b-a);
export const RB=.68,HOLES=6,TIME=60,HURRY=25,PAY=[10,8,6,5,4,3,2,1],REST=0,FLY=1,IN=2,LOST=3;
export const power=p=>4+clamp(p,0,1)*10;
/* Where every planet is, t seconds into the hole. Reuses out to stay cheap. */
export function bodies(C,t,out=[]){C.planets.forEach(([x,z,r,k,o],i)=>{const b=out[i]??={};b.r=r;b.k=k;b.g=k==='rock'?3:k==='sun'?17:15;if(o){const a=(o[3]*t+o[4])*PI*2,w=o[3]*PI*2;b.x=o[0]+cos(a)*o[2];b.z=o[1]+sin(a)*o[2];b.vx=-sin(a)*o[2]*w;b.vz=cos(a)*o[2]*w}else{b.x=x;b.z=z;b.vx=b.vz=0}});out.length=C.planets.length;return out}
export const perch=(b,B)=>{const p=B[b.on];b.x=p.x+cos(b.a)*(p.r+RB);b.z=p.z+sin(b.a)*(p.r+RB)};
/* One step of flight. Returns '' or what happened: bounce, land, in, burn, out, worm. */
export function fly(b,B,C,h){let ax=0,az=0;for(const p of B){const dx=p.x-b.x,dz=p.z-b.z,d2=dx*dx+dz*dz,d=Math.sqrt(d2),f=p.g*p.r*p.r/(d2*d);ax+=dx*f;az+=dz*f}
 {const dx=C.hole[0]-b.x,dz=C.hole[1]-b.z,d=hypot(dx,dz);if(d<1.1)return'in';const f=min(34,75/(d*d))/d;ax+=dx*f;az+=dz*f}
 b.vx+=ax*h;b.vz+=az*h;b.x+=b.vx*h;b.z+=b.vz*h;b.ft+=h;if(b.skip>0)b.skip-=h;
 if(abs(b.x)>X2+6||abs(b.z)>Z2+7||b.ft>13)return'out';
 if(C.worm&&!(b.skip>0))for(const i of[0,1])if(hypot(C.worm[i][0]-b.x,C.worm[i][1]-b.z)<1){const o=C.worm[1-i];b.x=o[0];b.z=o[1];b.skip=.7;return'worm'}
 for(let i=0;i<B.length;i++){const p=B[i],dx=b.x-p.x,dz=b.z-p.z,d=hypot(dx,dz),g=p.r+RB-d;if(g<=0)continue;if(p.k==='sun')return'burn';const nx=dx/d,nz=dz/d;b.x+=nx*g;b.z+=nz*g;let rx=b.vx-p.vx,rz=b.vz-p.vz;const u=rx*nx+rz*nz;if(u>=0)continue;const soft=p.k!=='jelly'&&p.k!=='rock',e=soft?.38:.95,fr=soft?.72:.98,tx=rx-u*nx,tz=rz-u*nz;
  if(soft&&(-u*e<1.5&&hypot(tx,tz)<4||b.ft>8)||!soft&&-u<1.2&&hypot(tx,tz)<1.5){b.on=i;b.a=atan2(nz,nx);b.vx=b.vz=0;return'land'}
  b.vx=tx*fr-u*e*nx+p.vx;b.vz=tz*fr-u*e*nz+p.vz;b.hit=i;return'bounce'}return''}
/* Send a perched ball off. Shots into the ground are turned to skim it. */
export function launch(b,ang,pow){const d=wrap(ang-b.a),a=b.a+clamp(d,-1.5,1.5),v=power(pow);b.vx=cos(a)*v;b.vz=sin(a)*v;b.ft=0;b.skip=0}
/* Try a shot without playing it. path, if given, collects points for the aiming dots. */
export function trial(C,t,from,ang,pow,secs,h=1/60,path){const b={x:from.x,z:from.z,a:from.a,on:from.on},B=[];launch(b,ang,pow);for(let s=0;s<secs;s+=h){const e=fly(b,bodies(C,t+s,B),C,h);path?.push(b.x,b.z);if(e&&e!=='bounce'&&e!=='worm')return{e,b,s}}return{e:'',b,s:secs}}

export class World extends BaseWorld{
 constructor(){super();this.ph='lobby';this.pt=0;this.hole=0;this.ci=floor(random()*COURSES.length);this.deck=[];this.B=[];this.tee()}
 get C(){return COURSES[this.ci]}
 tee(){this.tt=0;this.got=0;this.stars=this.C.stars.map((_,i)=>i);bodies(this.C,0,this.B);const o=floor(random()*8);this.P.forEach((p,i)=>this.put(p,(i+o)%this.P.length,this.P.length))}
 put(p,i=0,n=1){Object.assign(p,{st:REST,on:0,a:this.C.tee+(i-(n-1)/2)*min(.5,3/n),vx:0,vz:0,ft:0,skip:0,str:0,star:0,at:0,wait:0,safe:0,shot:0,place:0,got:0});p.aim=p.a;p.pow=0;p.ai=null;perch(p,this.B);p.back=[p.on,p.a]}
 add(o){const s=this.seat(o);if(!s)return null;const p={...s,n:-1,i:{n:0,a:0,p:0,sa:0,sp:0}};this.P.push(p);this.put(p,this.P.length%5,5);if(this.ph==='end')p.st=LOST;return p}
 start(){if(this.ph==='end')return this.next();this.hole=0;this.P.forEach(p=>p.score=0);this.deck=COURSES.map((_,i)=>i).sort(()=>random()-.5).slice(0,HOLES).sort((a,b)=>a-b);this.go()}
 go(){this.ci=this.deck[this.hole++];this.tee();this.ph='count';this.pt=3.2}
 next(){if(this.hole<HOLES)this.go();else{this.ph='over';this.pt=0;this.tee()}}
 lobby(){this.ph='lobby';this.hole=0;this.P.forEach(p=>p.score=0);this.tee()}
 finish(){const L=this.P.filter(p=>p.st===IN).sort((a,b)=>a.str-b.str||a.at-b.at);this.P.forEach(p=>{const i=L.indexOf(p);p.place=i<0?99:i+1;p.got=(i<0?0:PAY[i])+(i>=0&&p.str===1?5:0)+p.star*2;p.score+=p.got});this.ph='end';this.pt=12;this.ev('w')}
 shoot(p,a,pow){if(p.st!==REST||this.ph==='count'||this.ph==='end')return;p.back=[p.on,p.a];launch(p,a,pow);p.st=FLY;p.str++;p.shot=.25;p.ai=null;this.ev('s',p.id,p.x,p.z,pow)}
 back(p,cost){p.st=LOST;p.wait=1.1;if(cost)p.str++}
 /* Bots try a few dozen shots in their head, then play the best with shaky paws. */
 think(p,dt){const a=p.ai??={wait:R(1.6,4.2),n:0,bs:1e9},C=this.C;if(a.n<48){for(let k=0;k<2;k++){a.n++;const ang=p.a+R(-1.45,1.45),pow=R(.1,1),r=trial(C,this.tt,p,ang,pow,5,1/45),d=hypot(r.b.x-C.hole[0],r.b.z-C.hole[1]),s=r.e==='in'?-9+r.s*.2:r.e==='land'?d+R(0,4):90;if(s<a.bs){a.bs=s;a.a=ang;a.p=pow}}}
  p.aim+=wrap((a.a??p.a)-p.aim)*min(1,dt*3);p.pow=a.wait<.8?a.p*(1-a.wait/.8):0;if((a.wait-=dt)<=0&&a.n>=48)this.shoot(p,a.a+R(-.045,.045),a.p+R(-.03,.03))}
 step(dt){this.t+=dt;this.trimEvents();
  if(this.pt>0){this.pt-=dt;if(this.pt<=0){this.pt=0;if(this.ph==='count'){this.ph='play';this.pt=TIME;this.ev('g')}else if(this.ph==='play')return this.finish();else if(this.ph==='end')return this.next()}}
  const live=this.ph!=='count'&&this.ph!=='end',C=this.C;if(this.ph!=='end')this.tt+=dt;bodies(C,this.tt,this.B);
  for(const p of this.P){const i=p.i;if(p.n<0)p.n=i.n;if(!p.bot&&!this.demo){p.aim=i.a;p.pow=p.st===REST?i.p:0;if(i.n!==p.n){p.n=i.n;this.shoot(p,i.sa,i.sp)}}
   if(p.st===REST){perch(p,this.B);if(live&&(p.bot||this.demo))this.think(p,dt);p.safe=max(0,p.safe-dt)}
   else if(p.st===LOST){if((p.wait-=dt)<=0&&this.ph!=='end'){p.st=REST;[p.on,p.a]=p.back;p.vx=p.vz=0;p.safe=.8;perch(p,this.B)}}
   else if(p.st===IN&&this.ph!=='play'&&this.ph!=='end'&&(p.wait-=dt)<=0)this.put(p,floor(random()*5),5);
   if(p.st===FLY&&live){p.shot=max(0,p.shot-dt);for(let k=0;k<2&&p.st===FLY;k++){const e=fly(p,this.B,C,dt/2);if(e==='land'){p.st=REST;p.safe=.5;p.pow=0;this.ev('l',p.x,p.z)}else if(e==='bounce')this.ev('b',p.x,p.z,p.hit);else if(e==='worm')this.ev('o',p.x,p.z);else if(e==='burn'||e==='out'){this.ev(e==='burn'?'f':'v',p.id,p.x,p.z);this.back(p,1)}
     else if(e==='in'){p.st=IN;p.at=this.tt;p.wait=1.6;p.x=C.hole[0];p.z=C.hole[1];this.ev('i',p.id,p.str);if(this.ph==='play'&&!this.got){this.got=1;if(this.pt>HURRY){this.pt=HURRY;this.ev('h')}}}}
    for(const s of this.stars)if(hypot(C.stars[s][0]-p.x,C.stars[s][1]-p.z)<1.25){this.stars=this.stars.filter(q=>q!==s);p.star++;this.ev('t',p.id,C.stars[s][0],C.stars[s][1])}}}
  if(!live)return;for(let i=0;i<this.P.length;i++)for(let j=i+1;j<this.P.length;j++){const a=this.P[i],b=this.P[j];if(a.st>1||b.st>1||a.st+b.st===0||a.shot>0||b.shot>0||a.safe>0&&!a.st||b.safe>0&&!b.st)continue;const dx=b.x-a.x,dz=b.z-a.z,d=hypot(dx,dz)||1e-3;if(d>=RB*2)continue;const nx=dx/d,nz=dz/d,u=(a.vx-b.vx)*nx+(a.vz-b.vz)*nz;if(u<=0)continue;
   for(const[p,s]of[[a,-1],[b,1]]){if(!p.st){p.back=[p.on,p.a];p.st=FLY;p.ft=0;p.skip=0;p.ai=null;p.shot=0;p.x+=cos(p.a)*.06;p.z+=sin(p.a)*.06;p.vx+=cos(p.a)*2.5;p.vz+=sin(p.a)*2.5}p.vx+=nx*u*.95*s;p.vz+=nz*u*.95*s}this.ev('k',a.id,b.id,(a.x+b.x)/2,(a.z+b.z)/2)}
  if(this.ph==='play'&&this.P.length&&this.P.every(p=>p.st===IN)&&this.pt>1.2)this.pt=1.2;if(this.demo&&this.t>45){this.t=0;this.E=[];this.ci=(this.ci+1)%COURSES.length;this.tee()}}
 snap(q){return{q,t:round(this.t*1000),ph:this.ph,pt:cents(this.pt),h:this.hole,c:this.ci,tt:round(this.tt*1000),s:this.stars,M:this.P.map(p=>[p.k,p.nm,p.co,p.ha,p.bot?1:0]),P:this.P.map(p=>[p.id,cents(p.x),cents(p.z),p.st,p.on,cents(p.a),cents(wrap(p.aim)),cents(p.pow),p.str,p.star,p.score,p.got,p.place]),E:this.E.map(e=>[...e])}}
}
export const unpack=s=>({t:s.t/1000,ph:s.ph,pt:s.pt/100,hole:s.h|0,ci:num(s.c,0,COURSES.length-1)|0,tt:s.tt/1000,stars:s.s,E:s.E,P:s.P.slice(0,8).map((r,i)=>({id:r[0],x:r[1]/100,z:r[2]/100,st:r[3]|0,on:r[4]|0,a:r[5]/100,h:r[6]/100,pow:r[7]/100,str:r[8]|0,star:r[9]|0,score:r[10]|0,got:r[11]|0,place:r[12]|0,k:s.M[i][0],nm:String(s.M[i][1]).slice(0,12),co:s.M[i][2]&7,ha:s.M[i][3]&3,bot:s.M[i][4]}))});
