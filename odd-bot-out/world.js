// Odd Bot Out rules: a floor full of robots, some of them steered by players. No drawing in here.
// Secret: which robot belongs to whom. snap() goes to everyone and must never say; priv() goes to one player.
import {num,cents,clamp,ease,angLerp,wrap} from '../shared/util.js';
import {BaseWorld} from '../shared/world.js';
const{min,max,abs,floor,round,random,hypot,sin,cos,atan2,PI}=Math;
export const X2=16,Z2=10,NB=40,ROUNDS=3,TIME=80,BLOCK=4,REACH=2.7,ZAP_CD=2.2,FREEZE=[.9,3.2],HURRY=5;
export const HUES=['Pink','Blue','Gold','Green'];
export const SPOTS=[{x:-13.4,z:-7,nm:'Jukebox'},{x:13.4,z:-7,nm:'Oil bar'},{x:-13.4,z:5.5,nm:'Arcade'},{x:13.4,z:5.5,nm:'Photo booth'}],SPOT_R=2.1;
/* The floor is 4-unit squares in four colours, laid so every colour is a short walk away. */
export const hueOf=(i,j)=>(i+2*j)%4,hueAt=(x,z)=>hueOf(clamp(floor((x+X2)/BLOCK),0,7),clamp(floor((z+Z2)/BLOCK),0,4));
const R=(a,b)=>a+random()*(b-a),near=(b,s)=>hypot(b.x-s.x,b.z-s.z);

/* Every robot moves by this one rule, player or not. Half-pushed sticks count as full, so nobody walks oddly. */
export function walk(b,ix,iz,dt,fast){const m=hypot(ix,iz),go=m>.3,s=go?3.6*(fast?1.35:1)/m:0,k=ease(14,dt);b.vx+=(ix*s-b.vx)*k;b.vz+=(iz*s-b.vz)*k;
 b.x=clamp(b.x+b.vx*dt,.55-X2,X2-.55);b.z=clamp(b.z+b.vz*dt,.55-Z2,Z2-.55);if(go)b.h=angLerp(b.h,atan2(ix,iz),ease(12,dt))}
/* The robot a zap would hit: nearest one in front. */
export function aim(B,me){let best=-1,bd=REACH;const c=B[me];if(!c)return-1;B.forEach((b,i)=>{if(i===me||b.down)return;const d=hypot(b.x-c.x,b.z-c.z);if(d<bd&&abs(wrap(atan2(b.x-c.x,b.z-c.z)-c.h))<1.05){bd=d;best=i}});return best}

export class World extends BaseWorld{
 constructor(){super();this.ph='lobby';this.pt=0;this.round=0;this.call=null;this.wait=9;this.last='';this.B=Array.from({length:NB},()=>({by:0,ai:{}}));this.shuffle()}
 shuffle(){const spots=[];for(const b of this.B){let x,z,n=0;do{x=R(1-X2,X2-1);z=R(1-Z2,Z2-1)}while(n++<60&&spots.some(s=>hypot(s[0]-x,s[1]-z)<2.1));spots.push([x,z]);Object.assign(b,{x,z,vx:0,vz:0,h:R(-PI,PI),down:0,by:0,ai:{tx:x,tz:z,w:R(0,2.5),tm:0}})}for(const p of this.P){p.b=-1;p.out=0;p.blown=0;p.cd=0;p.did=0;p.dw=0;this.embody(p)}}
 /* Slip into a robot nobody is using, away from trouble. */
 embody(p,from){let best=-1,bs=-1;const free=this.B.map((b,i)=>i).filter(i=>!this.B[i].by&&!this.B[i].down);for(let k=0;k<(from?5:1);k++){const i=free[floor(random()*free.length)],s=from?hypot(this.B[i].x-from.x,this.B[i].z-from.z):1;if(s>bs){bs=s;best=i}}p.b=best;this.B[best].by=p.id;p.ep++;p.dw=0;p.ai={}}
 add(o){const s=this.seat(o);if(!s)return null;const p={...s,b:-1,ep:0,out:0,blown:0,cd:0,did:0,dw:0,n:-1,hit:0,got:0,place:0,i:{x:0,z:0,n:0},ai:{}};this.P.push(p);this.embody(p);return p}
 remove(id){for(const b of this.B)if(b.by===id)b.by=0;super.remove(id)}
 start(){if(this.ph==='end')return this.next();this.round=0;this.P.forEach(p=>p.score=0);this.go()}
 go(){this.round++;this.shuffle();this.P.forEach(p=>{p.hit=p.got=p.place=0});this.call=null;this.wait=R(8,11);this.ph='count';this.pt=5}
 next(){if(this.round<ROUNDS)this.go();else{this.ph='over';this.pt=0}}
 lobby(){this.ph='lobby';this.round=0;this.P.forEach(p=>p.score=p.got=0);this.shuffle()}
 finish(){[...this.P].sort((a,b)=>b.got-a.got||b.hit-a.hit).forEach((p,i)=>p.place=i+1);this.call=null;this.ph='end';this.pt=14;this.ev('w')}
 pay(p,n){n=max(n,-p.score);p.score+=n;p.got+=n}
 blow(p,t,why){if(p.blown<=0&&why!==undefined)this.ev('o',p.id,why);const fresh=p.blown<=0;p.blown=max(p.blown,t);if(fresh)for(const q of this.P)if(q.bot&&q!==p&&random()<.4)this.hunt(q,p.b)}
 hunt(q,i){if(q.out||i<0||q.ai.prey>=0||i===q.b)return;const a=this.B[q.b],b=this.B[i];if(hypot(a.x-b.x,a.z-b.z)<10){q.ai.prey=i;q.ai.pt=R(4,7);q.ai.lag=R(.3,1.2)}}
 zap(p){if(p.out||p.cd>0||this.ph==='count'||this.ph==='end')return;p.cd=ZAP_CD;const me=this.B[p.b],i=aim(this.B,p.b);this.ev('z',me.x,me.z,me.h,p.co);if(i<0)return this.blow(p,1.5);
  const b=this.B[i],v=this.P.find(q=>q.id===b.by);b.down=2.8;b.vx=b.vz=0;
  if(v){b.by=0;v.b=-1;v.out=2.6;v.blown=0;v.from={x:me.x,z:me.z};this.pay(p,3);p.hit++;this.ev('k',p.id,v.id,i);this.blow(p,2.5)}else{this.pay(p,-1);this.ev('n',p.id,i);this.blow(p,4.5)}}
 /* The DJ: Freeze (stop dead) or a colour (get onto it). Robots obey; players had better. */
 dj(dt){const c=this.call;if(!c){if((this.wait-=dt)>0)return;const k=this.last==='f'?(random()<.75?'c':'f'):(random()<.65?'f':'c');this.last=k;this.call={k,c:floor(random()*4),age:0};for(const b of this.B)Object.assign(b.ai,{lag2:k==='f'?R(.1,.65):R(.2,1.3),sent:0,slip:b.by&&random()<.09});this.ev('d',k,this.call.c);return}
  c.age+=dt;if(c.k==='f'){if(c.age>FREEZE[0])for(const p of this.P)if(!p.out){const b=this.B[p.b],i=this.want(p);if(hypot(i.x,i.z)>.3&&hypot(b.vx,b.vz)>.8)this.blow(p,3.5,0)}if(c.age>=FREEZE[1])this.endCall()}
  else if(c.age>=HURRY){for(const p of this.P)if(!p.out){const b=this.B[p.b];if(hueAt(b.x,b.z)!==c.c)this.blow(p,3.5,1)}this.endCall()}}
 endCall(){this.call=null;this.wait=R(7,11);for(const b of this.B)b.ai.w=max(b.ai.w||0,R(0,1))}
 want(p){return p.bot||this.demo?this.B[p.b].ai.go||{x:0,z:0}:p.i}
 roam(b,p){const a=b.ai;a.tm=0;a.q=random()<.6;let s=null;if(p){const left=SPOTS.filter((_,i)=>!(p.did>>i&1));if(random()<.5)s=left[floor(random()*left.length)]}else if(random()<.3)s=SPOTS[floor(random()*4)];
  if(s){a.tx=s.x+R(-1.2,1.2);a.tz=s.z+R(-1.2,1.2);a.w2=R(1,2.6)}else{const d=R(2,9),h=R(-PI,PI);a.tx=clamp(b.x+sin(h)*d,1-X2,X2-1);a.tz=clamp(b.z+cos(h)*d,1-Z2,Z2-1);a.w2=random()<.3?0:R(.3,3)}}
 /* Where a computer-run robot wants to go. p is set when a bot player is inside it. */
 think(b,p,dt){const a=b.ai,c=this.call,stop=a.go={x:0,z:0};
  if(c&&!a.slip&&c.age>a.lag2){if(c.k==='f')return stop;if(!a.sent){a.sent=1;a.tm=0;a.w2=9;if(hueAt(b.x,b.z)!==c.c){let bd=99;for(let j=0;j<5;j++)for(let i=0;i<8;i++)if(hueOf(i,j)===c.c){const x=i*BLOCK-X2+2,z=j*BLOCK-Z2+2,d=hypot(x-b.x,z-b.z)+random()*1.5;if(d<bd){bd=d;a.tx=x+R(-1.3,1.3);a.tz=z+R(-1.3,1.3)}}a.w=0}else{a.tx=b.x;a.tz=b.z;a.w=9}}}
  else if(p&&p.ai.prey>=0&&!c){const h=p.ai,v=this.B[h.prey],d=hypot(v.x-b.x,v.z-b.z);if((h.pt-=dt)<=0||v.down){h.prey=-1}else if((h.lag-=dt)<=0){if(aim(this.B,p.b)===h.prey&&p.cd<=0){h.prey=-1;this.zap(p);return stop}return d>.9?a.go={x:(v.x-b.x)/d,z:(v.z-b.z)/d}:stop}}
  if(a.w>0){a.w-=dt;return stop}const dx=a.tx-b.x,dz=a.tz-b.z,d=hypot(dx,dz);if(d<.4||(a.tm+=dt)>7){if(a.w2>0){a.w=a.w2;a.w2=0}else this.roam(b,p);if(c&&a.sent)a.w=9;return stop}
  if(a.q&&d>1.3){if((a.qt=(a.qt||0)-dt)<=0){a.qt=R(.25,.9);a.qh=round(atan2(dx,dz)/(PI/4))*PI/4}return a.go={x:sin(a.qh),z:cos(a.qh)}}return a.go={x:dx/d,z:dz/d}}
 step(dt){this.t+=dt;this.trimEvents();
  if(this.pt>0){this.pt-=dt;if(this.pt<=0){this.pt=0;if(this.ph==='count'){this.ph='play';this.pt=TIME;this.ev('g')}else if(this.ph==='play')this.finish();else if(this.ph==='end')this.next()}}
  if(this.ph!=='count'&&this.ph!=='end')this.dj(dt);
  const own=new Map(this.P.map(p=>[p.id,p]));
  for(const b of this.B){if(b.down>0){b.down=max(0,b.down-dt);if(!b.down)b.ai={tx:b.x,tz:b.z,w:R(.2,1.5),tm:0};continue}const p=own.get(b.by),auto=!p||p.bot||this.demo,g=auto?this.think(b,p,dt):p.i;if(!b.down)walk(b,g.x,g.z,dt,p?.blown>0)}
  jostle(this.B);
  for(const p of this.P){p.cd=max(0,p.cd-dt);p.blown=max(0,p.blown-dt);if(p.out>0){p.n=p.i.n;if((p.out-=dt)<=0){p.out=0;this.embody(p,p.from)}continue}
   if(!p.bot&&!this.demo&&p.i.n!==p.n){p.n=p.i.n;this.zap(p)}if(p.out>0||p.b<0)continue;
   const b=this.B[p.b],s=SPOTS.findIndex(s=>near(b,s)<SPOT_R);if(s>=0&&!(p.did>>s&1)&&this.ph!=='count'&&this.ph!=='end'&&hypot(b.vx,b.vz)<.5){if((p.dw+=dt)>.8){p.dw=0;p.did|=1<<s;this.pay(p,1);if(p.did===15){this.pay(p,2);p.did=0}this.ev('b',s);
     for(const q of this.P)if(q.bot&&q!==p&&random()<.22){const c=this.B.map((_,i)=>i).filter(i=>near(this.B[i],SPOTS[s])<2.6);this.hunt(q,random()<.25?p.b:c[floor(random()*c.length)])}}}else p.dw=0}}
 snap(q){const w=new Map(this.P.filter(p=>p.blown>0&&p.b>=0).map(p=>[p.b,p.id])),c=this.call;return{q,t:round(this.t*1000),ph:this.ph,pt:cents(this.pt),r:this.round,C:c?[c.k,c.c,cents(c.age)]:0,B:this.B.map((b,i)=>[cents(b.x),cents(b.z),cents(b.h),(b.down>0?1:0)+(w.get(i)||0)*2]),
  P:this.P.map(p=>[p.id,p.k,p.nm,p.co,p.ha,p.bot?1:0,p.score,p.got,p.hit,p.place,p.out>0?1:0]),E:this.E.map(e=>[...e])}}
 priv(id){const p=this.P.find(p=>p.id===id);if(!p)return 0;const b=this.B[p.b]||{x:0,z:0,vx:0,vz:0,h:0};return[p.b,p.ep,p.did,cents(p.cd),cents(p.blown),cents(b.x),cents(b.z),cents(b.vx),cents(b.vz),cents(b.h)]}
}
/* Keep robots from standing inside each other. */
export function jostle(B,only=-1){for(let i=0;i<B.length;i++)for(let j=i+1;j<B.length;j++){if(only>=0&&i!==only&&j!==only)continue;const a=B[i],b=B[j];if(a.down||b.down)continue;const dx=b.x-a.x,dz=b.z-a.z,d=hypot(dx,dz);if(d>=.95||d<1e-4)continue;const k=(.95-d)*.18/d;if(only!==j){a.x-=dx*k;a.z-=dz*k}if(only!==i){b.x+=dx*k;b.z+=dz*k}}}
export const readMe=m=>m?{b:num(m[0],-1,NB-1)|0,ep:m[1]|0,did:m[2]&15,cd:m[3]/100,blown:m[4]/100,x:m[5]/100,z:m[6]/100,vx:m[7]/100,vz:m[8]/100,h:m[9]/100}:null;
export const unpack=s=>({t:s.t/1000,ph:s.ph,pt:s.pt/100,r:s.r|0,C:s.C?{k:s.C[0],c:s.C[1]&3,age:s.C[2]/100}:null,B:s.B.slice(0,NB).map((b,i)=>({id:i,x:b[0]/100,z:b[1]/100,h:b[2]/100,down:b[3]&1,who:b[3]>>1})),E:s.E,me:readMe(s.me),
 P:s.P.slice(0,8).map(r=>({id:r[0],k:r[1],nm:String(r[2]).slice(0,12),co:r[3]&7,ha:r[4]&3,bot:r[5],score:r[6]|0,got:r[7]|0,hit:r[8]|0,place:r[9]|0,out:r[10]}))});
