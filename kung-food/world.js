// Kung Food rules: punches, special moves, heat, lives, hazards, rounds and bots. No drawing in here.
import {num,cents,wrap} from '../shared/util.js';
import {BaseWorld} from '../shared/world.js';
import {RIM,BODY,ROLL,BREATH,FLOP,WHIP,POP,AIR,FIGHTERS,ARENAS,RING,LANE,cleaver,lane,ring,run} from './food.js';
export const ROUNDS=5,TIME=70,CLOSE=40,LIVES=2,WIN=3,MODES=['Everyone for themselves','Two teams'],TEAM=[0,2];
const{min,max,hypot,random,floor,sin,cos,atan2,PI,abs}=Math,R=(a,b)=>a+random()*(b-a),NO={x:0,z:0,f:0,n:0,c:-1};
/* What flies: 0 durian spike, 1 popcorn, 2 ice shard */
const SHOT=[{v:15,far:5.6,dmg:9,r:.35,kn:5},{v:13,far:8.5,dmg:7,r:.35,kn:3},{v:17,far:11,dmg:18,r:.5,kn:2}];
export class World extends BaseWorld{
 constructor(){super(8);Object.assign(this,{ph:'lobby',pt:0,round:0,fi:0,mode:0,st:0,S:[],G:[],I:[],it:5,hitK:-1});this.board(floor(random()*3))}
 board(i){this.fi=i;this.S=[];this.G=[];this.I=[];this.it=7;this.st=this.t;this.hitK=-1;this.teams();for(const p of this.P){this.place(p);p.lives=LIVES;p.out=0;p.ko=p.got=0;p.heat=0;p.cd=1.5;p.by=0}}
 teams(){this.P.forEach((p,k)=>{p.seat=k;p.tm=this.mode?k%2:k;p.tc=this.mode?TEAM[k%2]:p.co})}
 setMode(m){this.mode=m;this.board(this.fi)}
 add(o){const s=this.seat(o);if(!s)return null;const p={...s,x:0,z:0,vx:0,vz:0,h:0,n:-1,i:{...NO,c:s.ha},ai:{...NO,t:0,s:1,w:0},hp:100,heat:0,cd:0,dead:0,safe:0,lives:LIVES,out:0,stun:0,ice:0,slow:0,burn:0,sh:0,act:0,at:0,sup:0,sw:0,cb:0,cbt:0,by:0,byt:0,ko:0,got:0,fell:0};this.P.push(p);this.teams();this.place(p);if(this.ph==='play'||this.ph==='end'){p.out=1;p.lives=0}return p}
 remove(id){super.remove(id);if(this.ph==='lobby')this.teams()}
 place(p){const live=this.ph!=='lobby'&&this.ph!=='count',n=max(2,this.P.length);let a=p.seat/n*PI*2+.5,r=8.4;if(live){let b=-1;for(let k=0;k<14;k++){const u=R(0,6.3),q=min(8.4,this.wall()-1.5),d=min(...this.P.filter(o=>o!==p&&!o.dead&&!o.out).map(o=>hypot(o.x-sin(u)*q,o.z-cos(u)*q)),99);if(d>b){b=d;a=u;r=q}}}Object.assign(p,{x:sin(a)*r,z:cos(a)*r,vx:0,vz:0,h:wrap(a+PI),hp:FIGHTERS[p.ha].hp,dead:0,safe:live?2:0,stun:0,ice:0,slow:0,burn:0,sh:0,act:0,at:0,sup:0,sw:0,cb:0})}
 /* The safe part of the worktop shrinks as the round runs out. */
 wall(){return this.ph==='play'&&this.pt<CLOSE?1.6+(RIM-1.6)*this.pt/CLOSE:RIM}
 start(){if(this.P.length<2)return;for(const p of this.P)p.score=0;this.round=0;this.go()}
 go(){this.round++;this.ph='count';this.pt=3.4;this.board((this.round-1)%3)}
 next(){if(this.ph==='end'){if(this.round<ROUNDS)this.go();else{this.ph='over';this.pt=0;this.ev('w')}}else if(this.ph==='over')this.lobby()}
 lobby(){this.ph='lobby';this.pt=0;this.round=0;for(const p of this.P)p.score=0;this.board(this.fi)}
 alive(){return new Set(this.P.filter(p=>!p.out).map(p=>p.tm))}
 finish(){const L=this.P.filter(p=>!p.out);/* If the clock runs out, most lives and then most health wins. */let w=null,b=-1;for(const p of L){const s=p.lives*1000+(p.dead?0:p.hp);if(s>b){b=s;w=p.tm}}/* Everyone down at once: whoever fell last. */if(w===null)w=[...this.P].sort((a,b)=>b.fell-a.fell)[0]?.tm;this.wt=w??-1;this.ph='end';this.pt=15;for(const p of this.P){p.got=p.ko+(p.tm===w?WIN:0);p.score+=p.got}this.ev('e')}
 foe(p,q){return q!==p&&q.tm!==p.tm&&!q.dead&&!q.out&&!(q.safe>0)}
 /* The nearest rival within d, and within half-angle w of a. */
 aim(p,a,d,w){let b=null,bs=1e9;for(const q of this.P)if(this.foe(p,q)){const e=hypot(q.x-p.x,q.z-p.z),k=abs(wrap(atan2(q.x-p.x,q.z-p.z)-a));if(e<d&&k<w&&e+k*2<bs){bs=e+k*2;b=q}}return b}
 hurt(q,dmg,p,kx=0,kz=0,st=0){if(q.dead||q.out||q.safe>0)return 0;if(q.sh>0)dmg*=.5;if(q.ice>0&&st){dmg*=1.25;q.ice=min(q.ice,.12)}
  if(p){q.by=p.id;q.byt=5;p.heat=min(100,p.heat+dmg*.85)}q.heat=min(100,q.heat+dmg*.4);q.hp-=dmg;if(st&&q.act!==FLOP&&!(q.act===ROLL&&!q.sup)){if(q.sh>0)st*=.3;q.vx=kx;q.vz=kz;q.stun=max(q.stun,st);if(q.act&&st>.2)q.act=0}
  if(q.hp<=0)this.ko(q);return 1}
 ko(q){const p=q.byt>0&&this.P.find(p=>p.id===q.by&&p!==q);q.hp=0;q.act=0;this.ev('k',q.id,p?p.id:0,q.x,q.z);if(p)p.ko++;q.by=0;if(this.ph==='play'&&--q.lives<=0){q.out=1;q.dead=0;q.fell=this.eid;return}q.dead=2.4}
 push(p,q,f,st,dmg){const dx=q.x-p.x,dz=q.z-p.z,d=hypot(dx,dz)||1;return this.hurt(q,dmg,p,dx/d*f,dz/d*f,st)}
 /* ---------- punches: two jabs, then a big one ---------- */
 punch(p){if(p.sw>0||p.act||p.stun>0||p.ice>0)return;p.cb=p.cbt>0?(p.cb+1)%3:0;p.sw=p.cb===2?.46:.32;p.hit=0;p.cbt=.75;const q=this.aim(p,p.h,2.7,1.5);if(q)p.h=atan2(q.x-p.x,q.z-p.z);const l=q?min(6,max(0,hypot(q.x-p.x,q.z-p.z)-1.1)*7):2.5;p.vx+=sin(p.h)*l;p.vz+=cos(p.h)*l}
 land(p){p.hit=1;const big=p.cb===2;let n=0;for(const q of this.P)if(this.foe(p,q)&&q.act!==FLOP){const d=hypot(q.x-p.x,q.z-p.z),k=abs(wrap(atan2(q.x-p.x,q.z-p.z)-p.h));if(d<(big?2.2:1.95)&&k<1.15)n+=this.push(p,q,big?13:4,big?.42:.2,(big?15:7.5)*FIGHTERS[p.ha].dmg)}if(n)this.ev(big?'H':'h',p.x+sin(p.h)*1.2,p.z+cos(p.h)*1.2,p.id)}
 shot(p,k,a,far=1){this.S.push({id:this.uid++,k,x:p.x+sin(a)*.6,z:p.z+cos(a)*.6,a,o:p.id,tm:p.tm,l:SHOT[k].far*far,big:p.sup})}
 /* ---------- special moves. Full heat makes the next one enormous. ---------- */
 special(p){if(p.cd>0||p.act||p.stun>0||p.ice>0||p.dead||p.out)return;const s=p.sup=p.heat>=100?1:0;if(s)p.heat=0;p.cd=FIGHTERS[p.ha].cd;p.sw=0;const near=(d,w)=>{const q=this.aim(p,p.h,d,w);if(q)p.h=atan2(q.x-p.x,q.z-p.z);return q};this.ev('s',p.id,p.ha,s);
  switch(p.ha){
  case 0:near(9,.7);p.act=ROLL;p.at=s?2.1:1.15;p.bump={};break;
  case 1:near(6,.9);p.act=BREATH;p.at=s?1.7:.95;break;
  case 2:this.G.push({id:this.uid++,x:p.x,z:p.z,r:s?5.2:3.3,t:s?6:4.5,o:p.id,tm:p.tm,s});break;
  case 3:p.sh=s?3:1.5;for(let i=0,n=s?18:11;i<n;i++)this.shot(p,0,p.h+i/n*PI*2,s?1.4:1);for(const q of this.P)if(this.foe(p,q)&&hypot(q.x-p.x,q.z-p.z)<1.9)this.push(p,q,9,.3,8);break;
  case 4:{const q=near(8,1.4),d=q?min(7.5,hypot(q.x-p.x,q.z-p.z)):4.5;p.act=FLOP;p.at=AIR;p.stun=0;p.vx=sin(p.h)*d/AIR;p.vz=cos(p.h)*d/AIR;break}
  case 5:{p.act=WHIP;p.at=.34;const L=s?this.P.filter(q=>this.foe(p,q)&&hypot(q.x-p.x,q.z-p.z)<9):[near(8.5,.75)].filter(Boolean);for(const q of L){const dx=p.x-q.x,dz=p.z-q.z,d=hypot(dx,dz)||1,v=max(0,d-1.3)*4.3;if(this.hurt(q,s?28:19,p,dx/d*v,dz/d*v,.8))this.ev('n',p.id,q.id)}if(!L.length)this.ev('n',p.id,0);break}
  case 6:near(9,.8);p.act=POP;p.at=s?1.7:.9;p.nx=0;break;
  case 7:if(s){for(const q of this.P)if(this.foe(p,q)&&hypot(q.x-p.x,q.z-p.z)<5.8&&this.hurt(q,26,p))q.ice=1.9;this.ev('z',p.x,p.z)}else{near(11,.6);this.shot(p,2,p.h);p.sw=.2;p.hit=1;p.cb=0}}}
 doing(p,dt){p.at-=dt;const s=p.sup,F=this.P.filter(q=>this.foe(p,q));
  if(p.act===ROLL){for(const q of F)if(hypot(q.x-p.x,q.z-p.z)<(s?1.75:1.35)&&!(this.t-(p.bump[q.id]??-9)<.6)){p.bump[q.id]=this.t;if(this.push(p,q,12,.4,s?21:17))this.ev('H',q.x,q.z,p.id)}}
  else if(p.act===BREATH){const L=s?7.6:5.2;for(const q of F){const d=hypot(q.x-p.x,q.z-p.z);if(d<L&&abs(wrap(atan2(q.x-p.x,q.z-p.z)-p.h))<.42+.4/max(1,d)){this.hurt(q,(s?38:33)*dt,p);q.burn=2.2}}}
  else if(p.act===POP){while(p.nx<=0&&p.at>0){p.nx+=s?.055:.095;const q=this.aim(p,p.h,9,.35),a=q?atan2(q.x-p.x,q.z-p.z):p.h;this.shot(p,1,a+R(-1,1)*(s?.42:.24),R(.8,1.1))}p.nx-=dt}
  if(p.at<=0){if(p.act===FLOP){const r=s?4.6:2.7;p.vx*=.1;p.vz*=.1;this.ev('f',p.x,p.z,s);for(const q of F)if(hypot(q.x-p.x,q.z-p.z)<r)this.push(p,q,s?9:5,s?1.1:.75,s?32:20)}p.act=0;p.at=0}}
 /* ---------- bots ---------- */
 danger(x,z,ahead=.5){const A=ARENAS[this.fi],t=this.t-this.st;if(hypot(x,z)>this.wall()-1.1&&this.wall()<RIM)return[-x,-z];if(this.ph!=='play'&&!this.demo)return null;if(A.cleaver){const c=cleaver(t);if(c&&!c.down&&c.u>.35){const d=lane(c,x,z);if(abs(d)<LANE+.8){const s=d<0?-1:1;return[cos(c.a)*s,sin(c.a)*s]}}}if(A.rings)for(let i=0;i<5;i++){const v=max(ring(t,i),ring(t+ahead,i)),[a,b]=A.rings[i],d=hypot(x-a,z-b);if(v>.3&&d<RING+.7)return[(x-a)/(d||1),(z-b)/(d||1)]}for(const g of this.G)if(hypot(x-g.x,z-g.z)<g.r+.3)return[x-g.x+.01,z-g.z,g.tm];return null}
 think(p,dt){const a=p.ai;a.f=0;if(p.dead||p.out){a.x=a.z=0;return a}a.t-=dt;if(a.t<=0){a.t=R(.5,1.3);a.s=random()<.5?-1:1;a.w=random();a.go=random()<.24}
  let q=null,bs=1e9;for(const o of this.P)if(this.foe(p,o)){const s=hypot(o.x-p.x,o.z-p.z)+o.hp*.03+(o.id===a.q?-1.5:0);if(s<bs){bs=s;q=o}}a.q=q?.id;let x=0,z=0;
  if(q){const dx=q.x-p.x,dz=q.z-p.z,d=hypot(dx,dz)||1,u=dx/d,v=dz/d,rng=p.ha===6||p.ha===7?p.cd<=0?6:1.5:p.ha===5&&p.cd<=0?6:1.5,shy=p.hp<30&&a.w<.5||a.go&&d<3.5;const f=shy?-1:d>rng?1:d<rng-1?-.4:.1;x=u*f-v*a.s*(d<4?.55:.15);z=v*f+u*a.s*(d<4?.55:.15);
   const face=abs(wrap(atan2(dx,dz)-p.h));if(d<2.1&&!a.go&&random()<dt*9)a.f=1;if(d<2.1&&!shy&&face>1){x=u;z=v}
   const near=this.P.filter(o=>this.foe(p,o)&&hypot(o.x-p.x,o.z-p.z)<4).length,ok=[d<7&&face<.8,d<4.6&&face<.8,d<2.8,d<3.2,d<7,d<8&&d>2.4&&face<.7,d<8&&face<.7,p.heat>=100?d<5:d<9&&face<.5][p.ha];if(ok&&p.cd<=0&&(near>1||random()<dt*3))a.n++;if(p.act===ROLL||p.act===BREATH||p.act===POP){x=u;z=v}}
  for(const i of this.I){const d=hypot(i.x-p.x,i.z-p.z);if(d<5&&(i.k||p.hp<75)){x=(i.x-p.x)/d*1.2;z=(i.z-p.z)/d*1.2}}
  const g=this.danger(p.x,p.z);if(g&&g[2]!==p.tm){const l=hypot(g[0],g[1])||1;x=x*.25+g[0]/l*1.4;z=z*.25+g[1]/l*1.4}
  for(const[u,v,r]of ARENAS[this.fi].posts){const dx=p.x-u,dz=p.z-v,d=hypot(dx,dz)||1;if(d<r+1.3){x+=dx/d*.5-dz/d*.7*a.s;z+=dz/d*.5+dx/d*.7*a.s}}
  const m=hypot(x,z);if(m>1){x/=m;z/=m}a.x=x;a.z=z;return a}
 /* ---------- one tick ---------- */
 step(dt){this.t+=dt;this.trimEvents();const was=this.pt;
  if(this.pt>0&&(this.pt-=dt)<=0){this.pt=0;if(this.ph==='count'){this.ph='play';this.pt=TIME;this.st=this.t;this.ev('g')}else if(this.ph==='play')return this.finish();else if(this.ph==='end')return this.next()}
  if(this.ph==='count'||this.ph==='end'||this.ph==='over'){for(const p of this.P){p.n=(p.bot?p.ai:p.i).n;if(this.ph==='count')p.vx=p.vz=0}this.S=[];return}
  const play=this.ph==='play',t=this.t-this.st,A=ARENAS[this.fi],W=this.wall(),haz=play||this.demo;if(play&&was>CLOSE&&this.pt<=CLOSE)this.ev('l');
  for(const p of this.P){const i=p.bot||this.demo?this.think(p,dt):p.i;if(this.ph==='lobby'&&!p.bot&&!this.demo&&i.c>=0&&i.c!==p.ha){p.ha=i.c;p.hp=FIGHTERS[p.ha].hp;p.act=0;p.cd=.5}
   if(p.n<0)p.n=i.n;if(p.out){p.n=i.n;continue}if(p.dead>0){p.n=i.n;if((p.dead-=dt)<=0){p.dead=0;this.place(p);this.ev('r',p.id)}continue}
   for(const k of['safe','stun','ice','slow','sh','cd','cbt','byt'])if(p[k]>0)p[k]=max(0,p[k]-dt);if(p.sw>0){p.sw=max(0,p.sw-dt);if(!p.hit&&p.sw<(p.cb===2?.3:.23))this.land(p)}
   if(p.burn>0){p.burn-=dt;this.hurt(p,4.5*dt,null);if(p.dead||p.out)continue}
   if(p.act)this.doing(p,dt);run(p,i,dt,this.fi,t);if(!Number.isFinite(p.x+p.z+p.h))this.place(p);if(i.f)this.punch(p);if(i.n!==p.n){p.n=i.n;this.special(p)}
   if(hypot(p.x,p.z)>W-.2&&W<RIM&&p.act!==FLOP){this.hurt(p,17*dt,null);if(!(p.burn>.5))p.burn=.5}
   for(const it of this.I)if(hypot(it.x-p.x,it.z-p.z)<1.05){it.x=99;if(it.k)p.heat=100;else p.hp=min(FIGHTERS[p.ha].hp,p.hp+40);this.ev('p',p.id,it.k)}}
  this.I=this.I.filter(i=>i.x<90);
  /* Nobody stands inside anybody else. */
  for(const p of this.P)for(const q of this.P)if(p.id<q.id&&!p.dead&&!q.dead&&!p.out&&!q.out&&p.act!==FLOP&&q.act!==FLOP){const dx=q.x-p.x,dz=q.z-p.z,d=hypot(dx,dz)||.01,o=1.1-d;if(o>0){const k=o*min(.5,dt*14)/d;p.x-=dx*k;p.z-=dz*k;q.x+=dx*k;q.z+=dz*k}}
  for(const s of this.S){const K=SHOT[s.k],v=K.v*dt;s.x+=sin(s.a)*v;s.z+=cos(s.a)*v;s.l-=v;if(hypot(s.x,s.z)>RIM||A.posts.some(([a,b,r])=>hypot(s.x-a,s.z-b)<r))s.l=0;const o=this.P.find(p=>p.id===s.o);for(const q of this.P)if(o&&s.l>0&&this.foe(o,q)&&q.act!==FLOP&&hypot(q.x-s.x,q.z-s.z)<BODY+K.r){s.l=0;if(this.hurt(q,K.dmg,o,sin(s.a)*K.kn,cos(s.a)*K.kn,s.k===1?.08:.2)){this.ev('h',s.x,s.z,s.o);if(s.k===2&&!q.dead&&!q.out)q.ice=1.6}}}this.S=this.S.filter(s=>s.l>0);
  for(const g of this.G){g.t-=dt;const o=this.P.find(p=>p.id===g.o);if(A.susan){const w=.55*sin(t*.33)*dt,x=g.x;g.x=x*cos(w)+g.z*sin(w);g.z=g.z*cos(w)-x*sin(w)}if(o)for(const q of this.P)if(this.foe(o,q)&&hypot(q.x-g.x,q.z-g.z)<g.r){this.hurt(q,(g.s?15:11)*dt,o);q.slow=.3}}this.G=this.G.filter(g=>g.t>0);
  if(haz&&A.cleaver){const c=cleaver(t);if(c?.down&&c.k!==this.hitK){this.hitK=c.k;if(c.u<1.6){this.ev('c');for(const q of this.P){const d=lane(c,q.x,q.z);if(abs(d)<LANE+.25&&q.act!==FLOP){const s=d<0?-1:1;this.hurt(q,28,null,cos(c.a)*s*11,sin(c.a)*s*11,.5)}}}}}
  if(haz&&A.rings)for(let i=0;i<5;i++)if(ring(t,i)===2)for(const q of this.P)if(q.act!==FLOP&&hypot(q.x-A.rings[i][0],q.z-A.rings[i][1])<RING){this.hurt(q,20*dt,null);if(!(q.burn>1))q.burn=1}
  if((this.it-=dt)<=0){this.it=play?R(6,9):14;if(this.I.length<2)for(let n=0;n<20;n++){const u=R(0,6.3),r=Math.sqrt(random())*max(1,W-2),x=sin(u)*r,z=cos(u)*r;if(!A.posts.some(([a,b,c])=>hypot(x-a,z-b)<c+1)&&!this.P.some(p=>!p.dead&&!p.out&&hypot(p.x-x,p.z-z)<2.5)){this.I.push({id:this.uid++,x,z,k:random()<.4?1:0});this.ev('u',x,z);break}}}
  if(play&&this.alive().size<2)this.finish();if(this.demo&&t>40){this.board((this.fi+1)%3)}}
 snap(q){const C=x=>Math.round(x*100),T=x=>Math.round(max(0,x)*20);return{q,t:Math.round(this.t*1000),h:[this.ph,cents(this.pt),this.round,this.fi,this.mode,C(this.st),this.wt??-1],M:this.P.map(p=>[p.k,p.nm,p.co,p.ha,p.bot?1:0]),
  P:this.P.map(p=>[p.id,C(p.x),C(p.z),C(p.vx),C(p.vz),C(wrap(p.h)),Math.ceil(p.hp),Math.floor(p.heat),T(p.cd),T(p.dead),p.safe>0?1:0,p.lives,p.out,T(p.stun),T(p.ice),p.slow>0?1:0,p.burn>0?1:0,p.sh>0?1:0,p.act,C(p.at),p.sup,C(p.sw),p.cb,p.tc,p.tm,p.ko,p.got,p.score]),
  S:this.S.map(s=>[s.id,C(s.x),C(s.z),C(s.a),s.k]),G:this.G.map(g=>[g.id,C(g.x),C(g.z),C(g.r),C(g.t),g.tm]),I:this.I.map(i=>[i.id,C(i.x),C(i.z),i.k]),E:this.E.map(e=>[...e])}}
}
export const unpack=s=>({t:s.t/1000,ph:s.h[0],pt:s.h[1]/100,r:s.h[2]|0,fi:num(s.h[3],0,2)|0,mode:s.h[4]?1:0,st:s.h[5]/100,wt:s.h[6],E:s.E,
 P:s.P.slice(0,8).map((r,i)=>({id:r[0],x:r[1]/100,z:r[2]/100,vx:r[3]/100,vz:r[4]/100,h:r[5]/100,hp:r[6],heat:r[7],cd:r[8]/20,dead:r[9]/20,safe:r[10],lives:num(r[11],0,9)|0,out:r[12],stun:r[13]/20,ice:r[14]/20,slow:r[15],burn:r[16],sh:r[17],act:num(r[18],0,5)|0,at:r[19]/100,sup:r[20],sw:r[21]/100,cb:num(r[22],0,2)|0,tc:num(r[23],0,7)|0,tm:r[24],ko:r[25]|0,got:r[26]|0,score:r[27]|0,k:s.M[i][0],nm:String(s.M[i][1]).slice(0,12),co:s.M[i][2]&7,ha:s.M[i][3]&7,bot:s.M[i][4]})),
 S:s.S.slice(0,90).map(r=>({id:r[0],x:r[1]/100,z:r[2]/100,a:r[3]/100,k:num(r[4],0,2)|0})),G:s.G.slice(0,12).map(r=>({id:r[0],x:r[1]/100,z:r[2]/100,r:num(r[3],0,900)/100,t:r[4]/100,tm:r[5]})),I:s.I.slice(0,6).map(r=>({id:r[0],x:r[1]/100,z:r[2]/100,k:r[3]?1:0}))});
export const readIn=v=>({x:num(v[0],-1,1),z:num(v[1],-1,1),f:v[2]?1:0,n:num(v[3],0,1e9)|0,c:num(v[4],0,7)|0});
