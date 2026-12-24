// Butte Heads rules: goats, bells, butting, the flood, rounds and bots. No drawing in here.
import {num,cents,clamp} from '../shared/util.js';
import {BaseWorld} from '../shared/world.js';
import {C,H,BUTTES,build,hop,gap,at,CHILI,SHAKE,GONE,DASH_V} from './climb.js';
export const ROUNDS=4,FLOODS=['Steady','Fast','Lazy'],RATE=[1,1.3,.72],PTS=[10,8,6,5,4,3,2,1];
const{abs,min,max,random,sign,floor,ceil,PI}=Math,R=(a,b)=>a+random()*(b-a),NONE={x:0,j:0,jn:0,n:0};
export class World extends BaseWorld{
 constructor(){super();Object.assign(this,{ph:'lobby',pt:0,round:0,fl:0,rt:0,w:-3});this.tower(0)}
 tower(bi){this.T=build(bi,1+floor(random()*9999));this.took=new Set();this.cr=new Map();this.gone=new Set();this.K=[];this.rt=0;this.w=-3;this.fins=0;this.after=0;for(const p of this.P)this.place(p)}
 add(o){const s=this.seat(o);if(!s)return null;const p={...s,x:0,z:0,vx:0,vz:0,f:1,stun:0,safe:0,dash:0,cd:0,big:0,wet:0,on:0,fin:0,bells:0,got:0,butts:0,n:-1,jn:-1,i:{...NONE},ai:{...NONE,wait:0,to:-1}};this.P.push(p);this.place(p);if(this.ph==='play'){this.dunk(p);p.wet=.3}return p}
 place(p){const i=this.P.indexOf(p);Object.assign(p,{x:(i-(this.P.length-1)/2)*1.7,z:0,vx:0,vz:0,f:i%2?-1:1,stun:0,safe:0,dash:0,cd:0,big:0,wet:0,on:0,fin:0,bells:0,got:0,up:0,home:0});p.ai={...p.ai,wait:R(0,.5),to:-1}}
 start(){if(!this.P.length)return;for(const p of this.P){p.score=0;p.butts=0}this.round=0;this.go()}
 go(){this.round++;this.tower(this.round-1);this.ph='count';this.pt=3.6}
 next(){if(this.ph==='end'){if(this.round<ROUNDS)this.go();else{this.ph='over';this.pt=0;this.ev('w')}}else if(this.ph==='over')this.lobby()}
 lobby(){this.ph='lobby';this.pt=0;this.round=0;for(const p of this.P)p.score=0;this.tower(0)}
 finish(){this.ph='end';this.pt=16;for(const p of this.P){p.got=(p.fin?PTS[p.fin-1]:0)+p.bells;p.score+=p.got}this.ev('e')}
 /* Swept away: lose a bell, float a moment, then climb out on the nearest ledge above the water. */
 dunk(p){p.wet=1.7;p.stun=0;p.dash=0;p.big=0;p.vx=p.vz=0;p.on=-1;if(p.bells)p.bells--;this.ev('s',p.id,p.x,this.w)}
 dry(p){const L=this.T.L.filter(l=>l.id&&l.k!==1&&l.k!==4&&l.k!==2&&l.z>this.w+2.6).sort((a,b)=>(a.z-this.w)*1.2+abs(gap(a.x,p.x))*.6-(b.z-this.w)*1.2-abs(gap(b.x,p.x))*.6),l=L[0]||this.T.L.at(-1);p.x=l.top?p.x:p.x+gap(l.x,p.x);p.z=l.z+.6;p.vz=0;p.on=-1;p.safe=1.6;p.ai.to=-1}
 /* ---------- bots ---------- */
 think(p,dt){const a=p.ai,T=this.T,here=p.on>=0?T.L[p.on]:null;a.j=0;if(p.stun||p.wet)return a;
  if(p.fin){a.x=0;if(!p.cd&&random()<dt*.5){const v=this.P.filter(q=>!q.fin&&!q.wet).sort((q,r)=>r.z-q.z)[0];if(v){const d=gap(v.x,p.x);a.x=sign(d);if(abs(d)<1.2)a.n++}}else{const v=this.P.find(q=>!q.fin&&!q.wet);if(v){const d=gap(v.x,p.x);a.x=abs(d)>.8?sign(d):0}}return a}
  if(here){if(a.at!==here.id){a.at=here.id;a.wait=R(.12,.8);a.to=-1}
   if(a.to<0){const O=here.up.map(id=>T.L[id]).filter(l=>!this.gone.has(l.id));if(O.length){O.sort((l,m)=>(l.d-m.d)*1.4+(abs(gap(l.x,p.x))-abs(gap(m.x,p.x)))*(l.top||m.top?0:here.id?.22:.7));a.to=O[random()<.8?0:floor(random()*O.length)].id}else a.to=here.id?-2:-1}
   if(a.to===-2){a.x=here.id%2?1:-1;return a}}
  const to=T.L[a.to];if(!to){a.x=0;return a}const tx=to.top?p.x:at(to,this.rt),d=gap(tx,p.x);
  if(here){a.wait-=dt;const need=max(0,abs(d)-to.w/2+.5),edge=here.w>C?0:here.w/2-abs(gap(p.x,at(here,this.rt)))*(sign(d)===sign(gap(p.x,at(here,this.rt)))?1:-1);a.x=need>.3?sign(d):0;
   const slow=here.k===1?0:a.wait;if(slow>0){a.x=0;return a}if(need<2.6||edge<.35){a.j=1;a.wait=.15}
   /* A rival right in front is hard to resist. */
   const v=this.P.find(q=>q!==p&&!q.fin&&!q.safe&&!q.wet&&!q.stun&&abs(q.z-p.z)<.9&&abs(gap(q.x,p.x))<3);if(v&&!p.cd&&random()<dt*7){a.x=sign(gap(v.x,p.x));a.n++}}
  else{const e=abs(d)-to.w/2+.6;a.x=e>0?sign(d):abs(d)>.6?sign(d)*.4:0;a.j=1;if(e>3&&!p.cd&&p.vz<-3&&p.z<to.z+1&&p.z>to.z-.3&&random()<.5){a.n++}if(p.vz<-9){a.to=-1;const L=T.L.filter(l=>l.id&&l.z<p.z&&l.z>p.z-5&&!this.gone.has(l.id)).sort((l,m)=>abs(gap(l.x,p.x))-abs(gap(m.x,p.x)))[0];if(L)a.x=abs(gap(L.x,p.x))>L.w/3?sign(gap(L.x,p.x)):0}}
  return a}
 /* ---------- one tick ---------- */
 step(dt){this.t+=dt;this.trimEvents();
  if(this.pt>0&&(this.pt-=dt)<=0){this.pt=0;if(this.ph==='count'){this.ph='play';this.ev('g')}else if(this.ph==='end')return this.next()}
  if(this.ph==='count'||this.ph==='end'||this.ph==='over'){for(const p of this.P){const i=p.bot?p.ai:p.i;p.n=i.n;p.jn=i.jn}return}
  this.rt+=dt;const play=this.ph==='play';
  for(const[id,t]of this.cr){const u=t+dt;if(t<SHAKE&&u>=SHAKE){this.gone.add(id);this.ev('c',id)}if(u>GONE){this.cr.delete(id);this.gone.delete(id)}else this.cr.set(id,u)}
  if(play){const low=min(...this.P.filter(p=>!p.fin&&!p.wet).map(p=>p.z),H);if(this.rt>5)this.w+=dt*RATE[this.fl]*min(1.35,.72+this.rt*.011)*(low>this.w+15?2:1)}
  const e={T:this.T,rt:this.rt,gone:this.gone};
  for(const p of this.P){const i=p.bot||this.demo?this.think(p,dt):p.i;if(p.n<0)p.n=i.n;if(p.jn<0)p.jn=i.jn;p.safe=max(0,p.safe-dt);p.big=max(0,p.big-dt);
   if(p.wet>0){p.wet-=dt;p.z=this.w-.25;p.n=i.n;p.jn=i.jn;if(p.wet<=0){p.wet=0;this.dry(p)}continue}
   const was=p.n,did=hop(p,i,dt,e);p.kick=0;
   if(p.fin&&i.n!==was&&!p.cd&&play){p.cd=1.7;this.K.push({id:this.uid++,x:p.x,z:H+.3,vz:3,by:p.id,hit:new Set()});this.ev('r',p.id)}
   if(did==='spring'){this.ev('b',p.spr)}else if(did==='jump')this.ev('j',p.id);else if(did==='dash')this.ev('d',p.id);
   if(p.on>=0&&this.T.L[p.on].k===1&&!this.cr.has(p.on))this.cr.set(p.on,0);
   for(const it of this.T.I)if(!this.took.has(it.id)&&abs(it.z-p.z-.5)<1.05&&abs(gap(it.x,p.x))<.95){this.took.add(it.id);if(it.k===0)p.bells++;else if(it.k===1){p.vz=CHILI;p.up=1;p.on=-1;p.stun=0;p.dash=0}else p.big=9;this.ev('i',it.id,p.id)}
   if(p.on===this.T.n&&!p.fin){if(play){p.fin=++this.fins;p.cd=.8;if(this.fins===1)this.after=30;this.ev('f',p.id,p.fin)}else{p.home+=dt;if(p.home>2.5){this.took.clear();this.place(p)}}}
   if(p.z<this.w&&play)this.dunk(p);if(!Number.isFinite(p.x+p.z+p.vx+p.vz))this.place(p)}
  /* Butting, and landing on heads. */
  for(const p of this.P)for(const q of this.P){if(p===q||p.wet||q.wet||p.fin||q.fin)continue;const dx=gap(q.x,p.x),dz=q.z-p.z,b=p.big?1.6:1;
   if(p.dash>0&&dx*p.f>-.4&&abs(dx)<1.25*b&&abs(dz)<1.1*b){if(q.dash>0&&q.f!==p.f&&!p.big){for(const[g,s]of[[p,-p.f],[q,p.f]]){g.dash=0;g.vx=s*9;g.vz=6;g.on=-1;g.stun=.3}this.ev('k',p.id,q.id,2);continue}
    if(q.safe>0||q.big)continue;const s=p.f;p.dash=0;p.vx=-s*2;q.dash=0;q.vx=s*12*b;q.vz=6.5*b;q.on=-1;q.stun=.6;q.safe=1.7;p.butts++;let st=0;if(q.bells){q.bells--;p.bells++;st=1}this.ev('k',p.id,q.id,st)}
   else if(p.vz<-3&&!p.stun&&abs(dx)<.85&&dz<-.35&&dz>-1.15&&!q.safe){p.vz=16;p.up=1;p.on=-1;q.stun=max(q.stun,.35);q.safe=1;q.vz=min(q.vz,-4);this.ev('h',p.id,q.id)}}
  /* Boulders sent down by goats who have finished. */
  for(const k of this.K){k.vz-=16*dt;k.vz=max(k.vz,-17);k.z+=k.vz*dt;for(const q of this.P)if(!q.fin&&!q.wet&&!q.safe&&!k.hit.has(q.id)&&abs(gap(q.x,k.x))<1.15&&abs(q.z+.5-k.z)<1.1){k.hit.add(q.id);if(q.big)continue;q.stun=.6;q.safe=1.7;q.vz=-3;q.vx=(random()<.5?-1:1)*6;q.on=-1;q.dash=0;this.ev('o',k.by,q.id)}}
  this.K=this.K.filter(k=>k.z>max(this.w,0));
  if(play){if(this.after>0)this.after-=dt;if(this.P.length&&this.P.every(p=>p.fin)||this.w>H-1.2||this.fins&&this.after<=0)this.finish()}
  else if(this.demo&&this.P.every(p=>p.home>0))this.tower(floor(random()*3))}
 snap(q){return{q,t:Math.round(this.t*1000),h:[this.ph,cents(this.pt),this.round,this.T.bi,this.T.seed,this.fl,cents(this.rt),cents(this.w),cents(max(0,this.after))],U:[...this.took],Q:[...this.cr].flatMap(([i,t])=>[i,cents(t)]),K:this.K.map(k=>[k.id,cents(k.x),cents(k.z)]),
  M:this.P.map(p=>[p.k,p.nm,p.co,p.ha,p.bot?1:0]),P:this.P.map(p=>[p.id,cents(p.x),cents(p.z),cents(p.vx),cents(p.vz),p.f,cents(p.stun),p.dash>0?1:0,cents(p.cd),cents(p.big),cents(p.wet),p.on,p.fin,p.bells,p.got,p.score,p.butts,p.safe>0?1:0]),E:this.E.map(e=>[...e])}}
}
export const unpack=s=>({t:s.t/1000,ph:s.h[0],pt:s.h[1]/100,r:s.h[2],bi:num(s.h[3],0,3)|0,seed:s.h[4]|0,fl:num(s.h[5],0,2)|0,rt:s.h[6]/100,w:s.h[7]/100,after:s.h[8]/100,took:new Set(s.U),cr:new Map(s.Q.flatMap((v,i)=>i%2?[]:[[v,s.Q[i+1]/100]])),K:s.K.map(k=>({id:k[0],x:k[1]/100,z:k[2]/100})),E:s.E,
 P:s.P.slice(0,8).map((r,i)=>({id:r[0],x:r[1]/100,z:r[2]/100,vx:r[3]/100,vz:r[4]/100,f:r[5]<0?-1:1,stun:r[6]/100,dash:r[7]?.05:0,cd:r[8]/100,big:r[9]/100,wet:r[10]/100,on:r[11],fin:r[12],bells:r[13],got:r[14],score:r[15],butts:r[16],safe:r[17],k:s.M[i][0],nm:String(s.M[i][1]).slice(0,12),co:s.M[i][2]&7,ha:s.M[i][3]&3,bot:s.M[i][4]}))});
export const readIn=v=>({x:num(v[0],-1,1),j:v[1]?1:0,jn:num(v[2],0,1e9)|0,n:num(v[3],0,1e9)|0});
