// Conger Line rules: loose creatures, lines, crashes, cut-ins, the clam, rounds and bots. No drawing in here.
import {num,cents,wrap} from '../shared/util.js';
import {BaseWorld} from '../shared/world.js';
import {FLOORS,RIM,SPEED,LMAX,CLAM,DASH_V,Trail,swim,spot,worth,size} from './swim.js';
export const ROUNDS=3,TIME=90,LAST=20,MOVE=18;
const{min,max,hypot,random,floor,sin,cos,atan2,PI,abs,exp}=Math,R=(a,b)=>a+random()*(b-a),NO={x:0,z:0,n:0};
export class World extends BaseWorld{
 constructor(){super();Object.assign(this,{ph:'lobby',pt:0,round:0,fi:0,B:[],ck:0,ct:MOVE,next1:0,gold:8});this.floor(floor(random()*3))}
 get F(){return FLOORS[this.fi]}
 floor(i){this.fi=i;this.B=[];this.ck=0;this.ct=MOVE;this.gold=8;for(const p of this.P)this.place(p);for(let k=0;k<16+this.P.length*2;k++)this.spawn()}
 add(o){const s=this.seat(o);if(!s)return null;const p={...s,x:0,z:0,vx:0,vz:0,h:0,sp:SPEED,stun:0,safe:0,dash:0,cd:0,warp:0,line:[],got:0,best:0,cuts:0,n:-1,i:{...NO},ai:{...NO,t:0,want:7,g:null}};this.P.push(p);this.place(p);return p}
 remove(id){const p=this.P.find(p=>p.id===id);if(p)this.spill(p,0);super.remove(id)}
 place(p){const k=this.P.indexOf(p),a=k/max(1,this.P.length)*PI*2+.6;Object.assign(p,{x:sin(a)*21,z:cos(a)*21,h:a+PI,vx:0,vz:0,sp:SPEED,stun:0,safe:2,dash:0,cd:0,warp:0,line:[],got:0,best:0,cuts:0});p.tr=new Trail(p.x,p.z,p.h);p.ai={...p.ai,want:R(5,12),t:0}}
 start(){if(!this.P.length)return;for(const p of this.P)p.score=0;this.round=0;this.go()}
 go(){this.round++;this.floor((this.round-1)%3);this.ph='count';this.pt=3.4}
 next(){if(this.ph==='end'){if(this.round<ROUNDS)this.go();else{this.ph='over';this.pt=0;this.ev('w')}}else if(this.ph==='over')this.lobby()}
 lobby(){this.ph='lobby';this.pt=0;this.round=0;for(const p of this.P)p.score=0;this.floor(this.fi)}
 finish(){this.ph='end';this.pt=15;for(const p of this.P)p.score+=p.got;this.ev('e')}
 free(x,z,m=.6){return hypot(x,z)<RIM-1.4&&!this.F.rocks.some(r=>hypot(x-r[0],z-r[1])<r[2]+m)&&!this.F.holes.some(r=>hypot(x-r[0],z-r[1])<r[2]+m)}
 /* Creatures turn up in little groups, so there is always somewhere worth going. */
 spawn(gold){for(let t=0;t<30;t++){const a=R(0,PI*2),d=RIM*Math.sqrt(random()),x=sin(a)*d,z=cos(a)*d;if(!this.free(x,z)||this.P.some(p=>hypot(p.x-x,p.z-z)<4))continue;if(gold){this.loose(x,z,5);this.ev('u',x,z);return}const k=floor(random()*5),n=1+floor(random()*3);for(let i=0;i<n;i++){const u=x+R(-1.6,1.6),v=z+R(-1.6,1.6);if(this.free(u,v))this.loose(u,v,k)}return}}
 loose(x,z,k,vx=0,vz=0,w=0){if(this.B.length<90)this.B.push({id:this.uid++,x,z,k,vx,vz,w})}
 spots(p){const o={};return p.line.map((_,i)=>{p.tr.at(spot(i),p.x,p.z,o);return[o.x,o.z]})}
 spill(p,from){const S=this.spots(p);for(let i=from;i<p.line.length;i++){const a=R(0,PI*2),v=R(2,7);this.loose(S[i][0],S[i][1],p.line[i],sin(a)*v,cos(a)*v,.55)}const n=p.line.length-from;p.line.length=from;return n}
 crash(p,by){const n=this.spill(p,0);p.stun=1.15;p.safe=2.6;p.dash=0;p.h=wrap(p.h+PI*R(.7,1.3));p.sp=9;this.ev('x',p.id,by||0,n)}
 /* ---------- bots ---------- */
 think(p,dt){const a=p.ai,C=this.F.spots[this.ck],n=size(p.line);if(p.stun)return a;
  if((a.t-=dt)<=0){a.t=R(.25,.55);const dc=hypot(C[0]-p.x,C[1]-p.z),hurry=this.ph==='play'&&this.pt<9+dc/6;
   if(n>=a.want||n&&hurry||n>2&&dc<6)a.g=C;else{let bs=0;a.g=null;for(const b of this.B){if(b.w>0)continue;const d=hypot(b.x-p.x,b.z-p.z),turn=abs(wrap(atan2(b.x-p.x,b.z-p.z)-p.h));if(d<3&&turn>1.4)continue;let near=0;for(const c of this.B)if(hypot(c.x-b.x,c.z-b.z)<3)near+=c.k===5?3:1;const s=(near+(b.k===5?4:0))/(d+turn*2+3);if(s>bs){bs=s;a.g=[b.x,b.z]}}a.g??=[0,0]}
   /* Someone else's long line crossing in front is worth a dash. */
   if(!p.cd&&random()<.75)for(const q of this.P)if(q!==p&&!q.safe&&q.line.length>3){const S=q.S||[];const k=S.findIndex(([x,z])=>{const d=hypot(x-p.x,z-p.z);return d<5&&d>1.4&&abs(wrap(atan2(x-p.x,z-p.z)-p.h))<.3});if(k>=0&&k<S.length-1){a.n++;a.t=.4;break}}}
  let h=a.g?atan2(a.g[0]-p.x,a.g[1]-p.z):p.h;
  /* Look ahead in several directions and take the clearest one nearest the goal. */
  if(!(p.dash>0)){let best=1e9,bh=h;const look=5.5;for(let k=-6;k<=6;k++){const g=h+k*.36,turn=abs(wrap(g-p.h)),fx=sin(g),fz=cos(g);let c=abs(k)*.55+(turn>2.2?1.2:0);const hit=(x,z,r,w)=>{const dx=x-p.x,dz=z-p.z,al=dx*fx+dz*fz;if(al>-.3&&al<look){const s=abs(dx*fz-dz*fx);if(s<r)c+=w*(1.25-al/look)}};for(const[x,z,r]of this.F.rocks)hit(x,z,r+.9,3.5);if(!p.safe)for(const q of this.P)if(q!==p&&!q.safe){hit(q.x+q.vx*.25,q.z+q.vz*.25,1.5,4);for(const[x,z]of q.S||[])hit(x,z,1.35,5)}const ex=p.x+fx*3.5,ez=p.z+fz*3.5;if(hypot(ex,ez)>RIM-1)c+=3;if(c<best){best=c;bh=g}}h=bh}
  a.x=sin(h);a.z=cos(h);return a}
 /* ---------- one tick ---------- */
 step(dt){this.t+=dt;this.trimEvents();
  if(this.pt>0&&(this.pt-=dt)<=0){this.pt=0;if(this.ph==='count'){this.ph='play';this.pt=TIME;this.ev('g')}else if(this.ph==='play')return this.finish();else if(this.ph==='end')return this.next()}
  if(this.ph==='count'||this.ph==='end'||this.ph==='over'){for(const p of this.P)p.n=(p.bot?p.ai:p.i).n;return}
  const play=this.ph==='play',F=this.F;if(play&&this.pt<LAST&&this.pt+dt>=LAST)this.ev('l');
  if((this.ct-=dt)<=0){this.ct=MOVE;let k;do k=floor(random()*F.spots.length);while(k===this.ck);this.ck=k;this.ev('m',...F.spots[k])}
  if((this.next1-=dt)<=0){this.next1=.42;if(this.B.length<14+this.P.length*3)this.spawn()}if((this.gold-=dt)<=0){this.gold=R(13,20);this.spawn(1)}
  for(const p of this.P)p.S=this.spots(p);
  for(const p of this.P){p.safe=max(0,p.safe-dt);const i=p.bot||this.demo?this.think(p,dt):p.i;if(p.n<0)p.n=i.n;const did=swim(p,i,dt,F);p.kick=0;if(did==='dash')this.ev('d',p.id);if(did==='warp')this.ev('h',p.x,p.z);p.tr.push(p.x,p.z,did==='warp');if(!Number.isFinite(p.x+p.z+p.h))this.place(p)}
  /* Heads against lines: dashing cuts the line, anything else is a crash. */
  for(const p of this.P){if(p.stun||p.safe)continue;for(const q of this.P){if(q===p||p.stun)continue;
    const d=hypot(q.x-p.x,q.z-p.z);if(d<1.15&&!q.stun&&!q.safe){const a=p.dash>0,b=q.dash>0;if(a&&!b)this.crash(q,p.id);else if(b&&!a)this.crash(p,q.id);else for(const[g,o]of[[p,q],[q,p]]){g.h=atan2(g.x-o.x,g.z-o.z);g.stun=.35;g.safe=1;g.sp=9;g.dash=0}if(a===b)this.ev('k',p.id,q.id);continue}
    if(q.safe)continue;const k=(q.S||[]).findIndex(([x,z],n)=>n<q.line.length&&hypot(x-p.x,z-p.z)<.95);if(k<0)continue;
    if(p.dash>0){const n=this.spill(q,k);q.safe=.7;p.cuts+=n;this.ev('c',p.id,q.id,n)}else this.crash(p,q.id)}}
  /* Loose creatures drift, and join the first eel to reach them. */
  for(const b of this.B){b.w=max(0,b.w-dt);const f=exp(-3*dt);b.vx*=f;b.vz*=f;b.x+=b.vx*dt;b.z+=b.vz*dt;const d=hypot(b.x,b.z);if(d>RIM-1){b.x*=(RIM-1)/d;b.z*=(RIM-1)/d}for(const[x,z,r]of F.rocks){const e=hypot(b.x-x,b.z-z)||1e-3;if(e<r+.5){b.x=x+(b.x-x)/e*(r+.5);b.z=z+(b.z-z)/e*(r+.5)}}
   if(b.w)continue;for(const p of this.P){if(p.stun||p.line.length>=LMAX)continue;const e=hypot(p.x-b.x,p.z-b.z);if(e<1.45){b.dead=1;p.line.push(b.k);this.ev('p',p.id,b.k,p.line.length);break}if(e<2.6){b.x+=(p.x-b.x)*dt*4;b.z+=(p.z-b.z)*dt*4}}}
  this.B=this.B.filter(b=>!b.dead);
  const C=F.spots[this.ck];for(const p of this.P)if(p.line.length&&!p.stun&&hypot(p.x-C[0],p.z-C[1])<CLAM){const v=worth(p.line)*(play&&this.pt<=LAST?2:1),n=p.line.length;p.line=[];p.S=[];p.safe=max(p.safe,.8);p.ai.want=R(5,14);if(play)p.got+=v;p.best=max(p.best,n);this.ev('b',p.id,v,n)}
  if(this.demo&&this.t>70){this.t=0;for(const e of this.E)e.t=0;this.floor((this.fi+1)%3)}}
 snap(q){const o={},w=this.P[q%max(1,this.P.length)];return{q,t:Math.round(this.t*1000),h:[this.ph,cents(this.pt),this.round,this.fi,this.ck,cents(this.ct)],
  /* Guests rebuild trails from where they see heads go. One full trail a message puts right anything they missed. */
  W:w?[w.id,...Array.from({length:Math.ceil((spot(w.line.length)+1)/1.2)},(_,i)=>{w.tr.at(i*1.2,w.x,w.z,o);return[Math.round(o.x*20),Math.round(o.z*20)]}).flat()]:[0],
  M:this.P.map(p=>[p.k,p.nm,p.co,p.ha,p.bot?1:0]),P:this.P.map(p=>[p.id,cents(p.x),cents(p.z),cents(p.vx),cents(p.vz),cents(wrap(p.h)),cents(p.stun),p.dash>0?1:0,cents(p.cd),p.safe>0?1:0,p.line.join(''),p.got,p.best,p.cuts,p.score,p.warp>0?1:0]),B:this.B.map(b=>[b.id,Math.round(b.x*20),Math.round(b.z*20),b.k]),E:this.E.map(e=>[...e])}}
}
export const unpack=s=>({t:s.t/1000,ph:s.h[0],pt:s.h[1]/100,r:s.h[2]|0,fi:num(s.h[3],0,2)|0,ck:num(s.h[4],0,4)|0,ct:s.h[5]/100,W:{id:s.W[0],p:s.W.slice(1).map(v=>v/20)},E:s.E,B:s.B.slice(0,90).map(b=>({id:b[0],x:b[1]/20,z:b[2]/20,k:num(b[3],0,5)|0})),
 P:s.P.slice(0,8).map((r,i)=>({id:r[0],x:r[1]/100,z:r[2]/100,vx:r[3]/100,vz:r[4]/100,h:r[5]/100,stun:r[6]/100,dash:r[7]?.05:0,cd:r[8]/100,safe:r[9],line:[...String(r[10])].slice(0,LMAX).map(k=>num(k,0,5)|0),got:r[11]|0,best:r[12]|0,cuts:r[13]|0,score:r[14]|0,warp:r[15],k:s.M[i][0],nm:String(s.M[i][1]).slice(0,12),co:s.M[i][2]&7,ha:s.M[i][3]&3,bot:s.M[i][4]}))});
export const readIn=v=>({x:num(v[0],-1,1),z:num(v[1],-1,1),n:num(v[2],0,1e9)|0});
