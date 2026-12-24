// Pier Pressure rules: chests, piers, broadsides, ramming, the whirlpool, the kraken and bots. No drawing in here.
import {num,cents,wrap} from '../shared/util.js';
import {BaseWorld} from '../shared/world.js';
import {RAD,BOAT,PORT,RANGE,SHOT,FULL,RELOAD,GUST,REST,WHIRL,SEAS,worth,pier,run} from './chart.js';
export const ROUNDS=3,TIME=90,LAST=20,HULL=3;
const{min,max,hypot,random,floor,sin,cos,atan2,PI,abs,sign}=Math,R=(a,b)=>a+random()*(b-a),NO={x:0,z:0,f:0,n:0};
export class World extends BaseWorld{
 constructor(){super();Object.assign(this,{ph:'lobby',pt:0,round:0,fi:0,st:0,S:[],C:[],K:[],ct:0,kt:4});this.sea(floor(random()*3))}
 sea(i){this.fi=i;this.S=[];this.C=[];this.K=[];this.ct=0;this.kt=4;this.st=this.t;this.dock();for(const p of this.P)this.place(p);for(let n=0;n<4+this.P.length;n++)this.chest()}
 /* ---------- people ---------- */
 add(o){const s=this.seat(o);if(!s)return null;const p={...s,x:0,z:0,vx:0,vz:0,h:0,a:0,n:-1,i:{...NO},ai:{...NO,t:0,want:3},hp:HULL,load:0,rl:0,bt:0,bc:0,sp:0,inv:0,dead:0,got:0,ko:0,best:0};this.P.push(p);this.dock();this.place(p);return p}
 /* In the lobby each seat keeps its own berth. In a match they are evenly spread. */
 dock(){const L=[...this.P].sort((a,b)=>a.id-b.id);L.forEach((p,j)=>p.a=this.ph==='lobby'?wrap((p.id*3%8)*PI/4+PI/8):wrap(j/L.length*PI*2+PI/8))}
 place(p){const[x,z]=pier(p.a),k=.93;Object.assign(p,{x:x*k,z:z*k,vx:0,vz:0,h:wrap(p.a+PI),hp:HULL,load:0,dead:0,rl:.5,bt:0,bc:0,sp:0,inv:2})}
 start(){if(this.P.length<2)return;for(const p of this.P){p.score=p.ko=p.best=0}this.round=0;this.go()}
 go(){this.round++;this.ph='count';this.pt=3.6;for(const p of this.P)p.got=0;this.sea(this.round-1)}
 next(){if(this.ph==='end'){if(this.round<ROUNDS)this.go();else{this.ph='over';this.ev('w')}}else if(this.ph==='over')this.lobby()}
 lobby(){this.ph='lobby';this.pt=0;this.round=0;for(const p of this.P)p.score=p.got=0;this.sea(this.fi)}
 pay(p,n){if(this.ph==='play'){p.got+=n;p.score+=n}}
 /* ---------- treasure ---------- */
 chest(gold){const S=SEAS[this.fi];for(let n=0;n<30;n++){const a=R(-PI,PI),r=S.whirl&&random()<.6?R(4.5,9):Math.sqrt(random())*21,x=sin(a)*r,z=cos(a)*r;if(S.isles.some(([u,v,q])=>hypot(u-x,v-z)<q+1.5)||this.C.some(c=>hypot(c.x-x,c.z-z)<3)||S.whirl&&r<4)continue;this.C.push({id:this.uid++,x,z,vx:0,vz:0,k:gold?2:1,no:0,nt:0});return}}
 spill(p,n){n=min(n,p.load);for(let i=0;i<n;i++){const a=R(-PI,PI),v=R(5,8);this.C.push({id:this.uid++,x:p.x,z:p.z,vx:sin(a)*v,vz:cos(a)*v,k:1,no:p.id,nt:1.3})}p.load-=n}
 home(p){const[x,z]=pier(p.a);return hypot(p.x-x,p.z-z)<PORT}
 /* ---------- trouble ---------- */
 hurt(p,by,x,z,push=5){if(p.inv>0||p.dead>0||this.home(p))return 0;const dx=p.x-x,dz=p.z-z,d=hypot(dx,dz)||1;p.vx+=dx/d*push;p.vz+=dz/d*push;p.hp--;p.inv=.8;this.ev('h',p.id,by?by.id:0,p.x,p.z,p.load);
  if(p.hp<=0){this.spill(p,FULL);p.dead=3;if(by){by.ko++;this.pay(by,2)}this.ev('k',p.id,by?by.id:0,p.x,p.z)}else this.spill(p,1);return 1}
 fire(p){p.rl=RELOAD;for(const s of[-1,1]){let a=p.h+s*PI/2,best=.5;/* Guns swing a little toward whoever is there. */for(const q of this.P){if(q===p||q.dead>0)continue;const d=hypot(q.x-p.x,q.z-p.z);if(d>RANGE+1)continue;const w=d/SHOT,b=atan2(q.x+q.vx*w-p.x,q.z+q.vz*w-p.z),k=abs(wrap(b-p.h-s*PI/2));if(k<best){best=k;a=b}}
   for(const o of[-.75,0,.75])this.S.push({id:this.uid++,o:p.id,x:p.x+sin(p.h)*o+sin(a)*.8,z:p.z+cos(p.h)*o+cos(a)*.8,a:wrap(a+o*.05),t:this.t})}this.ev('b',p.id,p.x,p.z,p.h)}
 balls(){const S=SEAS[this.fi];this.S=this.S.filter(s=>{const d=(this.t-s.t)*SHOT,x=s.x+sin(s.a)*d,z=s.z+cos(s.a)*d;if(d>RANGE){this.ev('p',x,z);return 0}for(const[u,v,r]of S.isles)if(hypot(u-x,v-z)<r){this.ev('d',x,z);return 0}
   for(const q of this.P)if(q.id!==s.o&&!(q.dead>0)&&hypot(q.x-x,q.z-z)<1.35){this.hurt(q,this.P.find(p=>p.id===s.o),x-sin(s.a),z-cos(s.a),4);this.ev('d',x,z);return 0}return 1})}
 act(p,i,dt){for(const k of['rl','bt','bc','sp','inv'])if(p[k]>0)p[k]=max(0,p[k]-dt);
  if(i.f&&!p.rl&&!p.sp)this.fire(p);if(p.n<0)p.n=i.n;if(i.n!==p.n){p.n=i.n;if(!p.bc&&!p.sp){p.bt=GUST;p.bc=REST;this.ev('g',p.id)}}}
 ram(p){if(!(p.bt>0))return;for(const q of this.P){if(q===p||q.dead>0)continue;const dx=q.x-p.x,dz=q.z-p.z,d=hypot(dx,dz)||1;if(d<2.5&&(dx*sin(p.h)+dz*cos(p.h))/d>.45&&hypot(p.vx,p.vz)>8){if(this.hurt(q,p,p.x,p.z,13)){this.ev('r',p.id,q.id,(p.x+q.x)/2,(p.z+q.z)/2);p.bt=0;p.vx*=-.25;p.vz*=-.25}}}}
 /* ---------- bots ---------- */
 think(p,dt){const a=p.ai,S=SEAS[this.fi];a.f=0;if((a.t-=dt)<=0){a.t=R(.4,.9);a.want=1+floor(random()*4.6);a.r=random()}const late=this.ph==='play'&&this.pt<14,[hx,hz]=pier(p.a);let x,z,D=1e9,foe=null;
  for(const q of this.P){if(q===p||q.dead>0||q.inv>0||this.home(q))continue;const d=hypot(q.x-p.x,q.z-p.z)-q.load*1.6;if(d<D){D=d;foe=q}}
  if(p.load>=max(2,a.want)||p.load&&(late||p.hp===1)||p.hp===1&&a.r<.5){x=hx-p.x;z=hz-p.z;if(hypot(x,z)>12&&!p.bc&&random()<dt*.5)a.n++}
  else{let b=1e9;x=z=0;for(const c of this.C){const d=hypot(c.x-p.x,c.z-p.z)-(c.k-1)*5+(this.P.some(q=>q!==p&&hypot(q.x-c.x,q.z-c.z)<hypot(c.x-p.x,c.z-p.z)-2)?5:0);if(d<b&&!(c.no===p.id&&c.nt>0)){b=d;x=c.x-p.x;z=c.z-p.z}}
   if(foe&&(foe.load>1||b>14)&&D<11){const dx=foe.x+foe.vx*.4-p.x,dz=foe.z+foe.vz*.4-p.z,d=hypot(dx,dz)||1,s=sin(p.h)*dz-cos(p.h)*dx>0?-1:1;/* Come alongside, then show it the guns. */if(d>7){x=dx;z=dz}else{x=-dz/d*s*sign(1)+dx/d*(d-5)*.3;z=dx/d*s+dz/d*(d-5)*.3}
    if(!p.bc&&d<7&&(dx*sin(p.h)+dz*cos(p.h))/d>.93&&random()<dt*2)a.n++}}
  if(foe&&!p.rl){const dx=foe.x-p.x,dz=foe.z-p.z,d=hypot(dx,dz);if(d<RANGE-1&&abs(abs(wrap(atan2(dx,dz)-p.h))-PI/2)<.36&&random()<dt*1.5)a.f=1}
  let m=hypot(x,z)||1;x/=m;z/=m;const dodge=(u,v,r)=>{const dx=u-p.x,dz=v-p.z,d=hypot(dx,dz)||1,k=dx*x+dz*z;if(d<r+5&&k>0){const c=dx*z-dz*x;if(abs(c)<r+1.7){const s=c>0?1:-1,w=min(1.6,(r+5-d)/3);x+=-dz/d*-s*w*-1;z+=dx/d*-s*w*-1}}};
  for(const[u,v,r]of S.isles)dodge(u,v,r);if(S.whirl&&hypot(p.x,p.z)<5.5){const d=hypot(p.x,p.z);x+=p.x/d*1.6;z+=p.z/d*1.6}for(const k of this.K)if(k.t<1.5&&hypot(k.x-p.x,k.z-p.z)<3.6&&a.r<.75){const d=hypot(k.x-p.x,k.z-p.z)||1;x-=(k.x-p.x)/d*2;z-=(k.z-p.z)/d*2}
  m=hypot(x,z)||1;a.x=x/m;a.z=z/m;return a}
 /* ---------- one tick ---------- */
 step(dt){this.t+=dt;this.trimEvents();const was=this.pt,S=SEAS[this.fi];
  if(this.pt>0&&(this.pt-=dt)<=0){this.pt=0;if(this.ph==='count'){this.ph='play';this.pt=TIME;this.st=this.t;this.ev('s')}else if(this.ph==='play'){this.ph='end';this.pt=15;this.S=[];return this.ev('e')}else if(this.ph==='end')return this.next()}
  if(this.ph==='count'||this.ph==='end'||this.ph==='over'){for(const p of this.P)if(p.n>=0)p.n=(p.bot?p.ai:p.i).n;return}
  if(this.ph==='play'&&was>LAST&&this.pt<=LAST){this.ev('l');for(let i=0;i<3;i++)this.chest(1)}const late=this.ph==='play'&&this.pt<=LAST;
  /* Take turns at going first, so no seat has an edge. */this.flip=!this.flip;const L=this.flip?this.P:[...this.P].reverse();
  for(const p of L){if(p.dead>0){if((p.dead-=dt)<=0){p.dead=0;const n=p.n;this.place(p);p.n=n;this.ev('u',p.id)}continue}
   const i=p.bot||this.demo?this.think(p,dt):p.i;this.act(p,i,dt);run(p,i,dt,this.fi,p.load);if(!Number.isFinite(p.x+p.z+p.h))this.place(p);this.ram(p);
   if(S.whirl&&hypot(p.x,p.z)<1.9&&!p.sp){const a=R(-PI,PI);p.sp=1.1;p.vx=sin(a)*21;p.vz=cos(a)*21;p.x+=sin(a)*1.5;p.z+=cos(a)*1.5;this.spill(p,1);this.ev('o',p.id)}
   for(const c of this.C)if(!c.gone&&p.load<FULL&&!(c.no===p.id&&c.nt>0)&&hypot(c.x-p.x,c.z-p.z)<1.9){c.gone=1;p.load=min(FULL,p.load+c.k);this.ev('t',p.id,c.k,p.load,c.x,c.z)}
   if(this.home(p)&&(p.load||p.hp<HULL)){if(p.load){const v=worth(p.load);this.pay(p,v);p.best=max(p.best,p.load);this.ev('c',p.id,p.load,v)}p.load=0;p.hp=HULL}}
  for(const p of this.P)for(const q of this.P)if(p.id<q.id&&!(p.dead>0)&&!(q.dead>0)){const dx=q.x-p.x,dz=q.z-p.z,d=hypot(dx,dz)||.01,o=2.2-d;if(o>0){const k=o*min(.5,dt*14)/d;p.x-=dx*k;p.z-=dz*k;q.x+=dx*k;q.z+=dz*k}}
  this.balls();
  for(const c of this.C){if(c.nt>0)c.nt-=dt;const e=Math.exp(-1.8*dt);c.vx*=e;c.vz*=e;if(S.whirl){const d=hypot(c.x,c.z)||1;if(d<WHIRL){const k=c.nt>0?0:1;c.x+=c.z/d*1.5*dt*k;c.z-=c.x/d*1.5*dt*k;if(d<4.5){c.x*=1+dt*.5;c.z*=1+dt*.5}}}c.x+=c.vx*dt;c.z+=c.vz*dt;const d=hypot(c.x,c.z);if(d>RAD-2){c.x*=(RAD-2)/d;c.z*=(RAD-2)/d}for(const[u,v,r]of S.isles){const dx=c.x-u,dz=c.z-v,d=hypot(dx,dz)||.01;if(d<r+.7){c.x=u+dx/d*(r+.7);c.z=v+dz/d*(r+.7)}}}
  this.C=this.C.filter(c=>!c.gone);if((this.ct-=dt)<=0){this.ct=late?.7:1;if(this.C.length<4+this.P.length*(late?1.5:1))this.chest(late&&random()<.6||random()<.06)}if(this.C.length>26)this.C.shift();
  if(S.kraken){if((this.kt-=dt)<=0){this.kt=late?2:3.2;const up=this.P.filter(p=>!(p.dead>0)&&!this.home(p));for(let i=0;i<3;i++){const q=up[floor(random()*up.length)],x=q?q.x+q.vx*.9+R(-2,2):R(-18,18),z=q?q.z+q.vz*.9+R(-2,2):R(-18,18);if(hypot(x,z)<RAD-5&&!S.isles.some(([u,v,r])=>hypot(u-x,v-z)<r+1)&&!this.K.some(k=>hypot(k.x-x,k.z-z)<4))this.K.push({id:this.uid++,x,z,t:0})}}
   for(const k of this.K){const o=k.t;k.t+=dt;if(o<1.5&&k.t>=1.5){this.ev('K',k.x,k.z);for(const p of this.P)if(hypot(p.x-k.x,p.z-k.z)<2.9)this.hurt(p,null,k.x,k.z,12)}}this.K=this.K.filter(k=>k.t<3)}
  if(this.demo&&this.t-this.st>45)this.sea((this.fi+1)%3)}
 snap(q){const C=x=>Math.round(x*100),D=x=>Math.round(x*10),T=x=>Math.round(max(0,x)*20);return{q,t:Math.round(this.t*1000),h:[this.ph,cents(this.pt),this.round,this.fi,C(this.st)],M:this.P.map(p=>[p.k,p.nm,p.co,p.ha,p.bot?1:0]),
  P:this.P.map(p=>[p.id,C(p.x),C(p.z),C(p.vx),C(p.vz),C(wrap(p.h)),C(p.a),p.hp,p.load,T(p.rl),T(p.bt),T(p.bc),T(p.sp),T(p.inv),T(p.dead),p.score,p.got,p.ko,p.best]),S:this.S.map(s=>[s.id,s.o,C(s.x),C(s.z),C(s.a),Math.round(s.t*1000)]),C:this.C.map(c=>[c.id,D(c.x),D(c.z),c.k]),K:this.K.map(k=>[k.id,D(k.x),D(k.z),T(k.t)]),E:this.E.map(e=>[...e])}}
}
export const unpack=s=>({t:s.t/1000,ph:s.h[0],pt:s.h[1]/100,r:s.h[2]|0,fi:num(s.h[3],0,2)|0,st:s.h[4]/100,E:s.E,
 P:s.P.slice(0,8).map((r,i)=>({id:r[0],x:r[1]/100,z:r[2]/100,vx:r[3]/100,vz:r[4]/100,h:r[5]/100,a:r[6]/100,hp:num(r[7],0,HULL)|0,load:num(r[8],0,FULL)|0,rl:r[9]/20,bt:r[10]/20,bc:r[11]/20,sp:r[12]/20,inv:r[13]/20,dead:r[14]/20,score:r[15]|0,got:r[16]|0,ko:r[17]|0,best:r[18]|0,k:s.M[i][0],nm:String(s.M[i][1]).slice(0,12),co:s.M[i][2]&7,ha:s.M[i][3]&3,bot:s.M[i][4]})),
 S:s.S.slice(0,60).map(r=>({id:r[0],o:r[1],x:r[2]/100,z:r[3]/100,a:r[4]/100,t:r[5]/1000})),C:s.C.slice(0,30).map(r=>({id:r[0],x:r[1]/10,z:r[2]/10,k:r[3]===2?2:1})),K:s.K.slice(0,12).map(r=>({id:r[0],x:r[1]/10,z:r[2]/10,t:r[3]/20}))});
export const readIn=v=>({x:num(v[0],-1,1),z:num(v[1],-1,1),f:v[2]?1:0,n:num(v[3],0,1e9)|0});
