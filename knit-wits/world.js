// Knit Wits rules: yarn trails, claiming, snipping, pickups, the vacuum and bots. No drawing in here.
import {num,cents} from '../shared/util.js';
import {BaseWorld} from '../shared/world.js';
const{min,max,abs,floor,round,random,hypot,cos,sin,PI}=Math;
export const W=54,H=38,N=W*H,ROUNDS=3,TIME=90,SPEED=7.4,JUMP=.36,JUMP_CD=3.2,PICKS=['Catnip','Thimble','Quilt bomb'];
export const DX=[0,1,0,-1],DZ=[-1,0,1,0],HEAD=[PI,PI/2,0,-PI/2];
export const cx=c=>c%W,cz=c=>floor(c/W),at=(x,z)=>x>=0&&z>=0&&x<W&&z<H?z*W+x:-1;
export const nextCell=(c,d)=>at(cx(c)+DX[d],cz(c)+DZ[d]);
/* World position of a mover: its cell plus how far it has slid towards the next one. */
export const place=p=>{const f=p.nx>=0?p.f:0;p.x=cx(p.c)-W/2+.5+DX[p.d]*f;p.z=cz(p.c)-H/2+.5+DZ[p.d]*f};
export const speedOf=(air,nip)=>SPEED*(air?1.9:1)*(nip?1.35:1);

/* ---------- movement, run by whoever owns the kitten ----------
   Guests run this themselves and send the cells they crossed, so steering never lags. */
const turn=p=>{while(p.q.length){const d=p.q.shift();if((d===(p.d+2)%4&&p.out)||nextCell(p.c,d)<0)continue;p.d=d;break}p.nx=nextCell(p.c,p.d)};
export function glide(p,dt,nip,enter){p.air=max(0,p.air-dt);p.cd=max(0,p.cd-dt);
 if(p.j!==p.want){p.j=p.want;if(p.cd<=0){p.air=JUMP;p.cd=JUMP_CD;p.hop=1}}
 if(p.nx<0){p.f=0;turn(p);if(p.nx<0)return}
 p.f+=speedOf(p.air>0,nip)*dt;while(p.f>=1){p.f-=1;p.c=p.nx;if(enter(p.c,p.air>0)===false)return;turn(p);if(p.nx<0){p.f=0;return}}}

export class World extends BaseWorld{
 constructor(){super();this.ph='lobby';this.pt=0;this.round=0;this.wipe()}
 wipe(){this.own=new Uint8Array(N);this.yarn=new Uint8Array(N);this.U=[];this.V=null;this.cnt=new Uint16Array(256);this.pick=3}
 add(o){const s=this.seat(o);if(!s)return null;const p={...s,x:0,z:0,c:0,nx:-1,d:0,f:0,q:[],out:0,air:0,cd:0,j:0,want:0,ep:0,n:-1,bank:0,st:0,t:0,nip:0,thim:0,tr:[],place:0,got:0,snips:0,i:{},ai:{mode:0,n:0}};this.P.push(p);this.spawn(p);return p}
 remove(id){const p=this.P.find(p=>p.id===id);if(p){this.drop(p);for(let c=0;c<N;c++)if(this.own[c]===id)this.own[c]=0;this.count()}super.remove(id)}
 count(){this.cnt.fill(0);for(let c=0;c<N;c++)this.cnt[this.own[c]]++}
 patch(c,r,id){for(let z=-r;z<=r;z++)for(let x=-r;x<=r;x++){const k=at(cx(c)+x,cz(c)+z);if(k>=0)this.own[k]=id}}
 put(p,c,d){Object.assign(p,{c,d,f:0,nx:-1,out:0,air:0,cd:0,st:0,t:0,nip:0,thim:1.5,tr:[]});p.q.length=0;p.ep++;p.ai.mode=0;place(p)}
 /* Back on your own knitting if you have any, else on a fresh square well away from everyone. */
 spawn(p){this.drop(p);let best=-1,bs=-1;const mine=this.cnt[p.id]>8;for(let k=0;k<260;k++){const c=floor(random()*N);if(mine?this.own[c]!==p.id:cx(c)<4||cz(c)<4||cx(c)>W-5||cz(c)>H-5)continue;let s=min(14,...this.P.filter(q=>q!==p&&!q.st).map(q=>abs(cx(q.c)-cx(c))+abs(cz(q.c)-cz(c))));if(!mine&&this.own[c])s-=6;if(this.yarn[c])s-=20;if(s>bs){bs=s;best=c}}
  if(best<0)best=at(W>>1,H>>1);if(!mine)this.patch(best,2,p.id);this.count();this.put(p,best,floor(random()*4));this.swallow(p)}
 drop(p){for(const c of p.tr)if(this.yarn[c]===p.id)this.yarn[c]=0;p.tr=[];p.out=0}
 start(){if(this.ph==='end')return this.next();this.round=0;this.P.forEach(p=>p.score=0);this.go()}
 go(){this.round++;this.wipe();const n=this.P.length,o=random()*6;this.P.forEach((p,i)=>{p.tr=[];p.snips=p.place=p.got=0;const a=o+i/n*PI*2,c=at(round(W/2+cos(a)*W*.34),round(H/2+sin(a)*H*.33));this.patch(c,2,p.id);this.put(p,c,floor(random()*4))});this.count();this.ph='count';this.pt=3.2}
 next(){if(this.round<ROUNDS)this.go();else{this.ph='over';this.pt=0;this.wipe();this.P.forEach(p=>this.spawn(p))}}
 lobby(){this.ph='lobby';this.round=0;this.wipe();this.P.forEach(p=>{p.score=0;this.spawn(p)})}
 /* Everything the loop cuts off from the blanket's edge becomes yours. */
 claim(p){const id=p.id,own=this.own,b=this.cnt[id];for(const c of p.tr)own[c]=id;this.drop(p);const seen=new Uint8Array(N),st=[];const go=c=>{if(c>=0&&!seen[c]&&own[c]!==id){seen[c]=1;st.push(c)}};
  for(let x=0;x<W;x++){go(at(x,0));go(at(x,H-1))}for(let z=0;z<H;z++){go(at(0,z));go(at(W-1,z))}while(st.length){const c=st.pop();for(let d=0;d<4;d++)go(nextCell(c,d))}
  for(let c=0;c<N;c++)if(!seen[c])own[c]=id;this.count();this.ev('c',id,this.cnt[id]-b,p.c);this.swallow(p)}
 swallow(by){for(const q of this.P)if(q!==by&&!q.st&&!this.cnt[q.id]&&this.ph!=='count')this.snip(q,by,1)}
 snip(v,by,force){if(v.st||(v.thim>0&&!force))return;const got=by&&by!==v&&!by.st;for(const c of v.tr)if(this.yarn[c]===v.id&&got)this.own[c]=by.id;this.drop(v);v.st=1;v.t=2.6;v.nx=-1;if(got){by.snips++;this.count()}
  this.ev('x',v.id,by?by.id:0,v.c)}
 enter(p,c,air){p.c=c;if(!air){const o=this.yarn[c];if(o){const v=this.P.find(q=>q.id===o);if(v)this.snip(v,p);if(v===p&&p.st)return false}}
  if(this.own[c]===p.id){if(p.tr.length)this.claim(p)}else{p.tr.push(c);p.out=1;if(!this.yarn[c])this.yarn[c]=p.id}
  const u=this.U.find(u=>abs(cx(u.c)-cx(c))<=1&&abs(cz(u.c)-cz(c))<=1);if(u){this.U=this.U.filter(w=>w!==u);this.ev('p',p.id,u.k,u.c);if(u.k===0)p.nip=6;else if(u.k===1)p.thim=7;else{this.patch(u.c,3,p.id);this.count();this.swallow(p)}}
  return!p.st}
 /* Guests report cells crossed; take them in order, at a believable pace. */
 remote(p,dt){const v=p.i;p.bank=min(9,p.bank+17*dt);if(v.ep!==p.ep||p.n<0)return;let k=max(0,v.path.length-(v.n-p.n));
  while(k<v.path.length&&p.bank>=1){const c=v.path[k]>>1,air=v.path[k]&1;p.n=v.n-(v.path.length-1-k);k++;p.bank--;if(abs(cx(c)-cx(p.c))+abs(cz(c)-cz(p.c))!==1){p.ep++;p.nx=-1;p.f=0;return}
   p.d=[0,1,2,3].find(d=>nextCell(p.c,d)===c);if(!this.enter(p,c,air))return}
  if(p.n===v.n){p.d=v.d;p.f=v.f;p.nx=nextCell(p.c,p.d)}else{p.f=0}p.air=v.air?.1:0}
 path(p,goal,avoid,far=60){const prev=new Int16Array(N).fill(-1),Q=[p.c];prev[p.c]=p.c;for(let h=0;h<Q.length;h++){const c=Q[h];if(c!==p.c&&goal(c)){let k=c,n=1;while(prev[k]!==p.c){k=prev[k];n++}return{d:[0,1,2,3].find(d=>nextCell(p.c,d)===k),n}}
   if(h>far*26)break;for(let d=0;d<4;d++){const k=nextCell(c,d);if(k<0||prev[k]>=0||avoid(k)||(c===p.c&&p.out&&d===(p.d+2)%4))continue;prev[k]=c;Q.push(k)}}return null}
 think(p){const a=p.ai,id=p.id,mine=c=>this.yarn[c]===id,home=c=>this.own[c]===id,set=d=>{p.q.length=0;if(d!==undefined&&d!==p.d)p.q.push(d)};
  const foe=min(99,...this.P.filter(q=>q!==p&&!q.st).map(q=>min(...(p.tr.length?p.tr.filter((_,i)=>i%3===0):[p.c]).map(c=>abs(cx(q.c)-cx(c))+abs(cz(q.c)-cz(c))))));
  if((a.n--)<=0||a.mode===3){const prey=random()<.55&&this.path(p,c=>this.yarn[c]&&this.yarn[c]!==id,mine,2.2);if(prey&&prey.n<8){a.mode=3;return set(prey.d)}if(a.mode===3)a.mode=p.out?2:0}
  if(!p.out){const u=this.U.length&&random()<.7&&this.path(p,c=>this.U.some(u=>u.c===c),mine,9);if(u&&u.n<12)return set(u.d);
   if(a.mode!==1){a.mode=1;a.a=3+floor(random()*7);a.b=3+floor(random()*8);a.s=random()<.5?1:3;a.k=0}const o=this.path(p,c=>this.own[c]!==id,()=>false);return set(o?o.d:floor(random()*4))}
  const back=this.path(p,home,mine);if(!back)return;if(a.mode!==2&&(foe<back.n+2||p.tr.length>24+a.b))a.mode=2;
  if(a.mode===2)return set(back.d);a.k++;const f=nextCell(p.c,p.d);
  if(a.k===a.a||f<0||mine(f)){if(a.k>=a.a+a.b||a.t){a.mode=2;a.t=0;return set(back.d)}a.k=a.a;let d=(p.d+a.s)%4;if(nextCell(p.c,d)<0||mine(nextCell(p.c,d)))d=(d+2)%4;return set(d)}
  if(a.k>=a.a+a.b){a.mode=2;return set(back.d)}}
 step(dt){this.t+=dt;this.trimEvents();const play=this.ph==='play',free=play||this.ph==='lobby'||this.ph==='over';
  if(this.pt>0){this.pt-=dt;if(this.pt<=0){this.pt=0;if(this.ph==='count'){this.ph='play';this.pt=TIME;this.ev('g')}else if(play)this.finish();else if(this.ph==='end')this.next()}}
  if(!free||(play&&this.ph!=='play'))return;
  for(const p of this.P){p.nip=max(0,p.nip-dt);p.thim=max(0,p.thim-dt);if(p.st){if((p.t-=dt)<=0)this.spawn(p);continue}
   if(p.i.path)this.remote(p,dt);else{if(p.i.q&&!this.demo){p.q=p.i.q;p.want=p.i.j}
    if(p.bot||this.demo){if(p.c!==p.ai.at){p.ai.at=p.c;this.think(p)}else if(p.nx<0)this.think(p)}
    glide(p,dt*(p.bot||this.demo?.93:1),p.nip>0,(c,air)=>this.enter(p,c,air))}
   place(p)}
  const L=this.P.filter(p=>!p.st&&p.air<=0);for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const p=L[i],q=L[j];if(p.st||q.st||abs(p.x-q.x)+abs(p.z-q.z)>.75)continue;const o=this.own[p.c],a=p.tr.length,b=q.tr.length;
   if(!a&&!b)continue;if(o===p.id&&b)this.snip(q,p);else if(o===q.id&&a)this.snip(p,q);else if(a>b)this.snip(p,q);else if(b>a)this.snip(q,p);else{this.snip(p,q);this.snip(q,p)}}
  if((this.pick-=dt)<=0){this.pick=5+random()*3;if(this.U.length<4){const c=at(2+floor(random()*(W-4)),2+floor(random()*(H-4)));this.U.push({id:this.uid++,c,k:floor(random()*3)})}}
  if(play){if(!this.V&&this.pt<TIME-25){const s=random()<.5?-1:1;this.V={x:s*(W/2-2),z:(random()-.5)*(H-8),a:s>0?PI*1.5+random()-.5:PI/2+random()-.5};this.ev('v')}if(this.V)this.vacuum(dt)}}
 vacuum(dt){const v=this.V;v.x+=sin(v.a)*4.6*dt;v.z+=cos(v.a)*4.6*dt;if(abs(v.x)>W/2-1.4&&v.x*sin(v.a)>0){v.a=-v.a+(random()-.5)*.8;v.x=max(-W/2+1.4,min(W/2-1.4,v.x))}if(abs(v.z)>H/2-1.4&&v.z*cos(v.a)>0){v.a=PI-v.a+(random()-.5)*.8;v.z=max(-H/2+1.4,min(H/2-1.4,v.z))}
  let ch=0;const x0=floor(v.x+W/2),z0=floor(v.z+H/2);for(let z=-1;z<=1;z++)for(let x=-1;x<=1;x++){const c=at(x0+x,z0+z);if(c<0)continue;if(this.yarn[c]){const p=this.P.find(p=>p.id===this.yarn[c]);if(p)this.snip(p,null)}if(this.own[c]){this.own[c]=0;ch=1}}if(ch){this.count();this.swallow(null)}}
 pct(p){return round(this.cnt[p.id]/N*1000)/10}
 finish(){[...this.P].sort((a,b)=>this.cnt[b.id]-this.cnt[a.id]).forEach((p,i)=>{p.place=i+1;p.got=this.pct(p);p.score=round((p.score+p.got)*10)/10;this.drop(p)});this.V=null;this.ph='end';this.pt=14;this.ev('w')}
 /* Only the corners of a trail need sending. */
 corners(p){const t=p.tr,o=[];for(let i=0;i<t.length;i++)if(!i||i===t.length-1||t[i+1]-t[i]!==t[i]-t[i-1])o.push(t[i]);return o}
 board(){let s='',c=0;while(c<N){const v=this.own[c];let n=1;while(c+n<N&&this.own[c+n]===v&&n<1295)n++;s+=v+n.toString(36).padStart(2,'0');c+=n}return s}
 snap(q){return{q,t:round(this.t*1000),ph:this.ph,pt:cents(this.pt),r:this.round,b:this.board(),V:this.V?[cents(this.V.x),cents(this.V.z),cents(this.V.a)]:0,U:this.U.map(u=>[u.id,u.c,u.k]),M:this.P.map(p=>[p.k,p.nm]),
  P:this.P.map(p=>[p.id,cents(p.x),cents(p.z),p.d,p.st,(p.air>0?1:0)|(p.nip>0?2:0)|(p.thim>0?4:0),p.score,p.co,p.ha,p.bot?1:0,p.place,p.got,p.ep,p.c,p.snips,this.corners(p)]),E:this.E.map(e=>[...e])}}
}
export function readBoard(s){const b=new Uint8Array(N);let c=0;for(let i=0;i+2<s.length+0;i+=3){const n=parseInt(s.slice(i+1,i+3),36)||0;b.fill(num(s[i],0,8),c,min(N,c+n));c+=n}return b}
const cell=v=>num(v,0,N-1)|0;
export const unpack=s=>({t:s.t/1000,ph:s.ph,pt:s.pt/100,r:s.r|0,own:readBoard(String(s.b)),V:s.V?{x:s.V[0]/100,z:s.V[1]/100,a:s.V[2]/100}:null,U:s.U.map(u=>({id:u[0],c:cell(u[1]),k:num(u[2],0,2)|0})),E:s.E,
 P:s.P.slice(0,8).map((r,i)=>({id:r[0],x:r[1]/100,z:r[2]/100,d:r[3]&3,h:HEAD[r[3]&3],st:r[4],air:r[5]&1,nip:r[5]&2,thim:r[5]&4,score:+r[6]||0,co:r[7]&7,ha:r[8]&3,bot:r[9],place:r[10]|0,got:+r[11]||0,ep:r[12]|0,c:cell(r[13]),snips:r[14]|0,tr:r[15].slice(0,400).map(cell),k:s.M[i][0],nm:String(s.M[i][1]).slice(0,12)}))});
