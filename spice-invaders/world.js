// Spice Invaders rules: ships, stacking weapons, waves, bosses and bots. No drawing in here.
// Ships fly along the bottom (z up to 10) and shoot towards the top (z down to -11).
import {num,cents,clamp,ease,lerp} from '../shared/util.js';
import {BaseWorld} from '../shared/world.js';
const{min,max,abs,floor,ceil,round,random,hypot,sin,cos,atan2,PI,sign}=Math,R=(a,b)=>a+random()*(b-a);
export const HX=11.5,TOP=-11,BOT=9.6,LINE=4,SPEED=11.5,HEARTS=3,MAXRANK=4;
/* The hotter the level, the tougher the enemies, and the more ammo every crate holds. */
export const HEAT=[{nm:'Mild',ammo:1,hp:1,boss:'Sergeant Pepper'},{nm:'Medium',ammo:1.5,hp:1.6,boss:'Count Garlic'},{nm:'Hot',ammo:2,hp:2.6,boss:'Attila the Onion'},{nm:'Extra hot',ammo:3,hp:4.2,boss:'Ginger Ninja'},{nm:'Volcanic',ammo:4,hp:6.2,boss:'The Ghost Pepper'},{nm:'Inferno',ammo:5,hp:8.5,boss:'Carolina Reaper'}];
export const LEVELS=HEAT.length;
/* Crates 1-4 are weapons: ammo is volleys in a mild crate, every is seconds between volleys. 5 is a shield, 6 is milk. */
export const GUNS=[{nm:'Ketchup',every:.17},{nm:'Mustard spray',every:.34,ammo:30},{nm:'Wasabi lance',every:.5,ammo:22},{nm:'Meatballs',every:.6,ammo:20},{nm:'Chilli bombs',every:.9,ammo:14}],CRATE=[...GUNS.map(g=>g.nm),'Pot lid','Milk'];
/* 0 peppercorn, 1 chilli, 2 garlic, 3 onion, 4 ghost pepper, 5 onion ring, 9 boss */
export const FOES={0:{hp:1,r:.55,pts:10},1:{hp:3,r:.75,pts:25},2:{hp:5,r:.8,pts:40},3:{hp:9,r:.95,pts:60},4:{hp:11,r:.95,pts:90},5:{hp:1,r:.55,pts:10},9:{hp:1,r:2.3,pts:500}};
const MENU=[[0,0,1,1],[0,1,1,2],[0,1,1,2,3],[0,1,2,3,4],[1,1,2,3,4],[1,2,3,4,4]];

/* ---------- shared by the host and by guests ---------- */
export function drive(p,ix,iz,dt){const m=max(1,hypot(ix,iz)),k=ease(13,dt);p.vx+=(ix/m*SPEED-p.vx)*k;p.vz+=(iz/m*SPEED*.8-p.vz)*k;p.x=clamp(p.x+p.vx*dt,-HX,HX);p.z=clamp(p.z+p.vz*dt,LINE,BOT)}
/* One pull of a trigger. Every weapon grows with its rank and again with the level's heat. */
export function volley(k,rank,lv,x,z){const o=[],add=(dx,a,v,dmg,x1={})=>o.push({k,x:x+dx,z:z-.9,vx:sin(a)*v,vz:-cos(a)*v,dmg,l:0,...x1});
 if(k===0){const n=1+floor((lv-1)/2);for(let i=0;i<n;i++)add((i-(n-1)/2)*.42,0,25,1)}
 if(k===1){const n=1+rank*2+(lv>3?2:0),w=min(.95,.13*n);for(let i=0;i<n;i++)add(0,n>1?(i/(n-1)-.5)*w:0,20,1)}
 if(k===2){for(let i=0;i<rank;i++)add((i-(rank-1)/2)*.75,0,34,lv>3?3:2,{hit:[]})}
 if(k===3){const n=rank+floor(lv/3);for(let i=0;i<n;i++)add((i-(n-1)/2)*.6,(i-(n-1)/2)*.35,13,2)}
 if(k===4){const n=ceil(rank/2)+(lv>4?1:0);for(let i=0;i<n;i++)add((i-(n-1)/2)*.9,(i-(n-1)/2)*.22,14,4)}return o}
/* Everything you carry fires at once. p needs am[4], rk[4] and gt[5] (cooldowns). spend is false for guests. */
export function trigger(p,dt,lv,spend,emit){for(let k=0;k<5;k++){p.gt[k]=max(0,p.gt[k]-dt);if(p.gt[k]>0||k&&!(p.am[k-1]>0))continue;p.gt[k]=GUNS[k].every;for(const s of volley(k,k?p.rk[k-1]:1,lv,p.x,p.z))emit(s);if(k&&spend&&--p.am[k-1]<=0){p.am[k-1]=0;p.rk[k-1]=0}}}
export function fly(s,L,dt){s.l+=dt;if(s.k===3){let b=null,bd=15;for(const e of L){const d=hypot(e.x-s.x,e.z-s.z);if(d<bd&&e.z>TOP-.5&&e.z<BOT){bd=d;b=e}}if(b){const a=atan2(s.vx,s.vz),t=atan2(b.x-s.x,b.z-s.z),d=atan2(sin(t-a),cos(t-a)),q=a+clamp(d,-7*dt,7*dt);s.vx=sin(q)*14;s.vz=cos(q)*14}}
 s.x+=s.vx*dt;s.z+=s.vz*dt;return s.z>TOP-1.5&&s.z<BOT+3&&abs(s.x)<HX+4&&s.l<2.4}
export const touches=(s,e)=>hypot(s.x-e.x,s.z-e.z)<FOES[e.k].r+(s.k===4?.35:.22);

export class World extends BaseWorld{
 constructor(){super();this.ph='lobby';this.pt=0;this.lv=1;this.from=1;this.team=0;this.won=0;this.wipe()}
 wipe(){this.L=[];this.S=[];this.B=[];this.D=[];this.wave=0;this.next1=.5;this.kills=0;this.dive=1;this.bossOn=0;this.brood=0}
 get practice(){return this.ph==='lobby'}
 add(o){const s=this.seat(o);if(!s)return null;const p={...s,x:0,z:8,vx:0,vz:0,n:-1,f:0,i:{x:0,z:0,f:0},ai:{t:0,x:0,z:0,f:1},kills:0,res:0};this.P.push(p);this.arm(p);p.x=clamp((this.P.length-4.5)*2.4,-HX,HX);return p}
 arm(p){Object.assign(p,{hp:this.P.length<2&&!this.practice?5:HEARTS,safe:2,down:0,lid:0,am:[0,0,0,0],rk:[0,0,0,0],gt:[0,0,0,0,0],fell:0})}
 line(){this.P.forEach((p,i)=>{p.x=(i-(this.P.length-1)/2)*min(2.6,20/this.P.length);p.z=8;p.vx=p.vz=0})}
 start(){this.team=0;this.won=0;this.lv=this.from;this.ph='intro';this.P.forEach(p=>{p.score=p.kills=p.res=0;this.arm(p)});this.line();this.level()}
 level(){this.wipe();this.ph='intro';this.pt=3.4;this.ev('L',this.lv);for(const p of this.P){if(p.down||p.hp<HEARTS)p.hp=max(HEARTS,p.hp);p.down=0;p.fell=0;p.safe=4;
  /* Later levels hand everyone something to start with. */
  for(let k=1;k<this.lv&&k<4;k+=2)this.give(p,1+floor(random()*4),1)}}
 next(){this.lobby()}
 lobby(){this.ph='lobby';this.lv=1;this.team=0;this.wipe();this.P.forEach(p=>{p.score=p.kills=p.res=0;this.arm(p)});this.line()}
 finish(won){this.ph='end';this.pt=25;this.won=won?1:0;this.S=[];this.B=[];this.D=[];this.ev('g',this.won)}
 give(p,k,quiet){if(k<5){p.am[k-1]+=round(GUNS[k].ammo*HEAT[this.lv-1].ammo);p.rk[k-1]=min(MAXRANK,p.rk[k-1]+1)}else if(k===5)p.lid=1;else p.hp=min(5,p.hp+1);if(!quiet)this.ev('p',p.id,k,k<5?p.rk[k-1]:0,p.x,p.z)}
 foe(k,o){const h=k===9?0:FOES[k].hp*(k===0||k===5?1:HEAT[this.lv-1].hp)*(1+.2*(this.P.length-1)),e={id:this.uid++,k,x:0,z:TOP-3,hp:h,mx:h,st:0,t:0,d:0,cd:R(1.2,4),...o};this.L.push(e);return e}
 send(){const n=this.P.length,want=min(36,round(8+2*this.lv+1.8*n)),kinds=MENU[this.lv-1];this.wave++;let k=0,left=0;const used=new Set(this.L.map(e=>e.c));let side=random()<.5?-1:1,c=0;
  for(let i=0;i<want;i++){if(!left){left=6;k=kinds[floor(random()*kinds.length)];side=-side}left--;while(used.has(c)&&c<44)c++;used.add(c);const row=floor(c/11),col=[5,4,6,3,7,2,8,1,9,0,10][c%11],high=floor(i/6)%2;this.foe(k,{c,sx:(col-5)*2,sz:-9+row*1.9,ax:side*(high?4:HX+3),az:high?TOP-3:-3,bx:-side*7,bz:high?2:TOP,d:floor(i/6)*1.1+i%6*.17})}}
 boss(){this.bossOn=1;const n=this.P.length,h=130*HEAT[this.lv-1].hp*(.4+.6*n);this.foe(9,{x:0,z:TOP-4,hp:h,mx:h,cd:2.4,pat:0,pt:3,st:3});this.ev('B',this.lv)}
 shot(x,z,a,v){if(this.B.length>36+this.lv*8+this.P.length*4)return;this.B.push({id:this.uid++,x,z,vx:sin(a)*v,vz:cos(a)*v,t0:this.t})}
 aim(e){const L=this.P.filter(p=>!p.down),q=L[floor(random()*L.length)];return q?atan2(q.x-e.x,q.z-e.z):0}
 spit(e){const v=4.9+this.lv*.6,a=this.aim(e);if(e.k===1)this.shot(e.x,e.z,a,v);if(e.k===2)for(let i=-1;i<2;i++)this.shot(e.x,e.z,a+i*.3,v);if(e.k===3)for(const i of[-.5,.5])this.shot(e.x,e.z,a+i*.24,v*.85);if(e.k===4)for(let i=0;i<8;i++)this.shot(e.x,e.z,i/8*2*PI+e.t,v*.62)}
 kill(e,by){if(e.dead)return;e.dead=1;const s=FOES[e.k].pts*this.lv;if(by&&!this.practice){by.score+=s;by.kills++;this.team+=s}this.kills++;
  if(e.k===3)for(const s of[-1,1])this.foe(5,{x:e.x+s*.7,z:e.z,st:2,tx:e.x+s*5,t:0});
  if(e.k===9){this.B=[];for(const o of this.L)if(o!==e&&o.d<=0)o.dead=1;this.ev('X',e.x,e.z,this.lv);return}
  const every=this.practice?6:8;if(this.kills>=every&&e.z>TOP&&abs(e.x)<HX){this.kills-=every;this.crate(e.x,e.z)}}
 crate(x,z){const hurt=this.P.filter(p=>!p.down&&p.hp<HEARTS).length,r=random();this.D.push({id:this.uid++,k:!this.practice&&r<.05+min(.16,hurt*.05)?6:r>.93?5:1+floor(random()*4),x,z})}
 hurt(p){if(p.down||p.safe>0||this.practice||this.demo||this.ph!=='play')return;if(p.lid){p.lid=0;p.safe=1.2;this.ev('s',p.id,p.x,p.z);return}p.hp--;p.safe=2;this.ev('h',p.id,p.x,p.z);if(p.hp<=0){p.hp=0;p.down=-min(9,1.2+1.6*p.fell++);p.f=0;this.ev('d',p.id,p.x,p.z)}}
 strike(e,s,by){e.hp-=s.dmg;if(e.hp<=0)this.kill(e,by)}
 think(p,dt){const a=p.ai;if((a.t-=dt)>0)return a;a.t=R(.14,.34);const pal=this.P.find(q=>q.down&&q.down>-1),D=this.D.filter(d=>d.z>-4).sort((x,y)=>hypot(x.x-p.x,x.z-p.z)-hypot(y.x-p.x,y.z-p.z))[0],front=this.L.filter(e=>e.d<=0&&e.z<p.z-1);let gx=0,gz=7.6,w=.5;
  if(!front.some(e=>e.id===a.e)||random()<.03)a.e=front.sort((x,y)=>abs(x.x-p.x)-abs(y.x-p.x))[floor(random()*min(3,front.length))]?.id;const e=front.find(e=>e.id===a.e);if(e){gx=e.x;w=.7}else gx=(p.id-4.5)*1.8;
  if(D&&D.z>0&&hypot(D.x-p.x,D.z-p.z)<9){gx=D.x;gz=clamp(D.z,LINE,BOT);w=1.1}if(pal&&this.P.filter(q=>!q.down).sort((x,y)=>hypot(x.x-pal.x,x.z-pal.z)-hypot(y.x-pal.x,y.z-pal.z))[0]===p){gx=pal.x;gz=pal.z;w=1.5}
  /* Try nine ways to go and take the one with the least about to hit it. */
  let best=1e9;for(let i=0;i<9;i++){const dx=i?cos(i*PI/4):0,dz=i?sin(i*PI/4):0;let c=0;for(const h of[.16,.36,.6]){const x=clamp(p.x+dx*SPEED*h*.8,-HX,HX),z=clamp(p.z+dz*SPEED*h*.6,LINE,BOT);for(const b of this.B){if((b.id*7+p.id*3)%6===0)continue;const g=this.t+h-b.t0,d=hypot(b.x+b.vx*g-x,b.z+b.vz*g-z);if(d<1.35)c+=(1.35-d)*5}for(const e of this.L)if(e.d<=0&&e.z>0){const d=hypot(e.x+(e.vx||0)*h-x,e.z+(e.vz||0)*h-z)-FOES[e.k].r;if(d<1.3)c+=(1.3-d)*5}if(h===.36)c+=min(4,hypot(gx-x,gz-z)*.3)*w}for(const q of this.P)if(q!==p&&!q.down&&hypot(q.x-p.x-dx,q.z-p.z-dz)<1.3)c+=.3;c+=random()*1.6;if(c<best){best=c;a.x=dx;a.z=dz}}
  a.f=front.length||this.practice?1:0;return a}
 move(e,dt){const ox=e.x,oz=e.z,lv=this.lv;e.t+=dt;
  if(e.k===9){const u=e.t;e.x=lerp(e.x,sin(u*.62)*7.2,ease(1.6,dt));e.z=lerp(e.z,-5.2+sin(u*1.1)*1.2,ease(1.5,dt));if(u>2.2)this.scheme(e,dt)}
  else if(e.st===0){const T=1.9,k=min(1,e.t/T),j=1-k,sx=e.sx+sin(this.t*.8)*1.2,sz=e.sz;e.x=j*j*j*e.ax+3*j*j*k*e.bx+3*j*k*k*(sx*.4)+k*k*k*sx;e.z=j*j*j*e.az+3*j*j*k*e.bz+3*j*k*k*(sz+6)+k*k*k*sz;if(k>=1){e.st=1;e.t=0}}
  else if(e.st===1){e.x=lerp(e.x,e.sx+sin(this.t*.8)*1.2,ease(9,dt));e.z=lerp(e.z,e.sz+sin(this.t*1.7+e.sx)*.18,ease(9,dt))}
  else if(e.st===2){const v=(e.k===0?6.2:5)+lv*.35,a=this.near(e);if(e.z<3&&a)e.tx=lerp(e.tx??a.x,a.x,ease(1.3,dt));e.x+=clamp((e.tx??e.x)-e.x+sin(e.t*3.2+e.id)*2.4,-4.4,4.4)*dt*1.3;e.z+=v*min(1,.25+e.t*1.5)*dt;if(e.z>BOT+2.4){if(e.k===5)e.dead=2;else{e.st=0;e.t=0;e.ax=e.x;e.az=TOP-3;e.bx=-e.x;e.bz=-6;e.sx??=clamp(e.x,-9,9);e.sz??=-8;e.x=e.ax;e.z=e.az}}}
  e.vx=(e.x-ox)/dt;e.vz=(e.z-oz)/dt;if(abs(e.vz)>40)e.vx=e.vz=0;
  if(e.k!==9&&e.k!==0&&e.k!==5&&e.z>TOP&&e.z<2&&(e.cd-=dt)<=0){e.cd=(R(2.6,5.4)-lv*.25)/(1+.09*(this.P.length-1));if(!this.practice)this.spit(e)}}
 near(e){let b=null,bd=99;for(const p of this.P)if(!p.down){const d=abs(p.x-e.x);if(d<bd){bd=d;b=p}}return b}
 /* Bosses take turns between a fan, a spiral, a curtain with a gap in it, and calling for peppercorns. */
 scheme(e,dt){const lv=this.lv,v=4.4+lv*.4,rage=e.hp<e.mx*.4?.75:1,crowd=1/(1+.08*(this.P.length-1));if((e.pt-=dt)<=0){e.pt=R(3.4,4.6);e.pat=(e.pat+1+floor(random()*2))%4;e.cd=.7}if((e.cd-=dt)>0)return;
  if(e.pat===0){const n=3+floor(lv/2)*2,a=this.aim(e);for(let i=0;i<n;i++)this.shot(e.x,e.z+1.4,a+(i-(n-1)/2)*.2,v*1.15);e.cd=1.15*rage*crowd}
  if(e.pat===1){for(let i=0;i<(lv>3?3:2);i++)this.shot(e.x,e.z,e.t*2.3+i*2*PI/(lv>3?3:2),v*.8);e.cd=.13*rage}
  if(e.pat===2){const g=R(-8,8);for(let x=-HX;x<=HX;x+=2.05)if(abs(x-g)>2.5)this.shot(x,TOP,0,v*.8);e.cd=1.9*rage*crowd}
  if(e.pat===3){const m=this.L.length<14?2+floor(lv/2):0;for(let i=0;i<m;i++)this.foe(0,{x:e.x+(i-(m-1)/2)*1.6,z:e.z+1,st:2,tx:R(-9,9)});e.cd=1.7*rage}}
 step(dt){this.t+=dt;this.trimEvents();const play=this.ph==='play';
  if(this.pt>0){this.pt-=dt;if(this.pt<=0){this.pt=0;if(this.ph==='intro')this.ph='play';else if(this.ph==='clear'){this.lv++;return this.level()}else if(this.ph==='end')return this.next()}}
  if(this.ph==='end'){for(const p of this.P){p.n=0;p.f=0;p.vx*=.9;p.vz*=.9}return}
  if(this.practice){if((this.next1-=dt)<=0){this.next1=2.2;if(this.L.length<10)for(let i=0;i<5;i++)this.foe(random()<.5?0:1,{x:0,z:TOP-3,sx:R(-9,9),sz:R(-9,-4),ax:R(-9,9),az:TOP-3,bx:R(-9,9),bz:0,d:i*.2})}}
  else if(play){const live=this.L.length;this.next1-=dt;const waves=this.lv<3?4:5;if(!this.bossOn){if(this.wave<waves&&(live<4||this.next1<=0)&&(this.wave===0||live<30)){this.send();this.next1=14}else if(this.wave>=waves&&live<3)this.boss()}else if(!this.L.some(e=>e.k===9)){this.ph='clear';this.pt=3.4;this.L=[];this.S=[];this.B=[];this.ev('c',this.lv);
    if(this.lv>=LEVELS){if(this.demo){this.lv=3;this.level();return}return this.finish(1)}return}}
  /* Send someone diving now and then, more often as it heats up. */
  if((this.dive-=dt)<=0&&!this.practice){this.dive=R(.7,1.5)/(.6+.26*this.lv+.09*this.P.length);const L=this.L.filter(e=>e.st===1);if(L.length){const e=L[floor(random()*L.length)];e.st=2;e.t=0;e.tx=undefined}}
  for(const p of this.P){p.safe=max(0,p.safe-dt);const i=p.bot||this.demo?this.think(p,dt):p.i;p.n=0;/* down counts up from below zero: above it, a friend can pull them out. */
   if(p.down){p.down=p.down+dt||.001;p.vx=p.vz=0;p.z=lerp(p.z,8.2,ease(1,dt));p.f=0;continue}drive(p,i.x,i.z,dt);p.f=i.f&&this.ph!=='clear'?1:0;if(p.f)trigger(p,dt,this.lv,!this.demo||p.am.some(a=>a>400),s=>{s.o=p.id;this.S.push(s)});else p.gt=p.gt.map(g=>max(0,g-dt))}
  for(const e of this.L){if(e.d>0){e.d-=dt;continue}this.move(e,dt)}
  const L=this.L.filter(e=>e.d<=0&&e.z>TOP-1&&!e.dead);
  for(const s of this.S){if(!fly(s,L,dt)){s.dead=1;continue}const by=this.P.find(p=>p.id===s.o);for(const e of L){if(e.dead||!touches(s,e))continue;if(s.hit){if(s.hit.includes(e.id))continue;s.hit.push(e.id);this.strike(e,s,by);continue}s.dead=1;if(s.k===4){this.ev('b',s.x,s.z);for(const o of L)if(!o.dead&&hypot(o.x-s.x,o.z-s.z)<2.3+FOES[o.k].r*.5)this.strike(o,s,by)}else this.strike(e,s,by);break}}
  this.S=this.S.filter(s=>!s.dead);
  for(const b of this.B){const g=this.t-b.t0,x=b.x+b.vx*g,z=b.z+b.vz*g;if(abs(x)>HX+2||z>BOT+2||z<TOP-2){b.dead=1;continue}for(const p of this.P)if(!p.down&&p.safe<=0&&hypot(p.x-x,p.z-z)<.46){b.dead=1;this.hurt(p);break}}
  this.B=this.B.filter(b=>!b.dead);
  for(const e of L)if(!e.dead&&e.z>LINE-2)for(const p of this.P)if(!p.down&&p.safe<=0&&hypot(p.x-e.x,p.z-e.z)<FOES[e.k].r+.42){this.hurt(p);if(e.k!==9&&!this.practice)this.kill(e,p)}
  this.L=this.L.filter(e=>!e.dead);
  for(const d of this.D){d.z+=2.7*dt;if(d.z>BOT+1.5)d.dead=1;for(const p of this.P)if(!d.dead&&!p.down&&hypot(p.x-d.x,p.z-d.z)<1.35){d.dead=1;this.give(p,d.k)}}
  this.D=this.D.filter(d=>!d.dead);
  for(const p of this.P)if(p.down>0){const q=this.P.find(q=>!q.down&&hypot(q.x-p.x,q.z-p.z)<1.5);if(q){p.down=0;p.hp=2;p.safe=2.5;q.res++;if(!this.practice)q.score+=100*this.lv;this.ev('r',p.id,q.id,p.x,p.z)}}
  if(play&&this.P.length&&this.P.every(p=>p.down))this.finish(0)}
 snap(q){const L=this.L.filter(e=>e.d<=0),b=L.find(e=>e.k===9);return{q,t:round(this.t*1000),ph:this.ph,pt:cents(this.pt),l:this.lv,m:this.team,o:this.won,f:this.from,w:this.wave,h:b?round(b.hp/b.mx*1000):0,M:this.P.map(p=>[p.k,p.nm,p.co,p.ha,p.bot?1:0]),P:this.P.map(p=>[p.id,cents(p.x),cents(p.z),cents(p.vx),cents(p.vz),p.f,p.hp,cents(p.safe),p.down?cents(p.down)||1:0,p.lid,p.score,p.kills,p.res,...p.am,...p.rk]),L:L.map(e=>[e.id,e.k,round(e.x*20),round(e.z*20)]),D:this.D.map(d=>[d.id,d.k,round(d.x*20),round(d.z*20)]),
  /* A shot flies straight, so guests only need to hear where and when it began. */
  B:this.B.filter(b=>this.t-b.t0<.36).map(b=>[b.id,cents(b.x),cents(b.z),cents(b.vx),cents(b.vz),round(b.t0*1000)]),E:this.E.map(e=>[...e])}}
}
const kind=k=>FOES[k]?k|0:0;
export const unpack=s=>({t:s.t/1000,ph:s.ph,pt:s.pt/100,lv:num(s.l,1,LEVELS)|0,team:s.m|0,won:s.o|0,from:num(s.f,1,LEVELS)|0,wave:s.w|0,boss:s.h/1000,E:s.E,L:s.L.slice(0,80).map(e=>({id:e[0],k:kind(e[1]),x:e[2]/20,z:e[3]/20})),D:s.D.slice(0,20).map(d=>({id:d[0],k:num(d[1],1,6)|0,x:d[2]/20,z:d[3]/20})),B:s.B.slice(0,120).map(b=>({id:b[0],x:b[1]/100,z:b[2]/100,vx:b[3]/100,vz:b[4]/100,t0:b[5]/1000})),
 P:s.P.slice(0,8).map((r,i)=>({id:r[0],x:r[1]/100,z:r[2]/100,vx:r[3]/100,vz:r[4]/100,f:r[5]?1:0,hp:num(r[6],0,5)|0,safe:r[7]/100,down:r[8]/100,lid:r[9]?1:0,score:r[10]|0,kills:r[11]|0,res:r[12]|0,am:r.slice(13,17).map(v=>v|0),rk:r.slice(17,21).map(v=>num(v,0,MAXRANK)|0),k:s.M[i][0],nm:String(s.M[i][1]).slice(0,12),co:s.M[i][2]&7,ha:s.M[i][3]&3,bot:s.M[i][4]}))});
