// Coop d'État rules: the yard grid, hens, eggs, blasts, falling stone and bots. No drawing in here.
// One cell is one unit. Cell i,j sits at x=i-7, z=j-5.
import {num,cents,clamp} from '../shared/util.js';
import {BaseWorld} from '../shared/world.js';
const{min,max,abs,floor,round,random,hypot,sign,atan2}=Math,R=(a,b)=>a+random()*(b-a);
export const GX=15,GZ=11,N=GX*GZ,HX=7,HZ=5,RX=8.05,RZ=6.05,ROUNDS=5,CALM=55,FUSE=2.4,FLAME=.45,BOX=.38,CD=3.2,DROP=4.6;
export const KINDS=['','Extra egg','Bigger blast','Quick feet','Egg kicker','Saucepan hat'];
export const cell=(x,z)=>clamp(round(z)+HZ,0,GZ-1)*GX+clamp(round(x)+HX,0,GX-1),cx=c=>c%GX-HX,cz=c=>floor(c/GX)-HZ;
const DIR=[[1,0],[-1,0],[0,1],[0,-1]],SPAWN=[[0,0],[14,10],[14,0],[0,10],[7,0],[7,10],[0,5],[14,5]];
/* Grid letters: . open, 1-5 pickup, x crate, # pillar, b fallen stone */
export const YARDS=[{nm:'Palace courtyard',wall:(i,j)=>i&1&&j&1},{nm:'Rose garden',wall:(i,j)=>i&1&&j&1&&(abs(i-7)>2||abs(j-5)>2),bare:(i,j)=>abs(i-7)<3&&abs(j-5)<3},{nm:'Wine cellar',wall:(i,j)=>i%3===1&&j&1},{nm:'Throne room',wall:(i,j)=>j&1&&j!==5&&![0,1,4,7,10,13,14].includes(i)}];
export const SPIRAL=(()=>{const o=[];for(let k=0;k<6;k++){const a=k,b=GX-1-k,c=k,d=GZ-1-k;for(let i=a;i<=b;i++)o.push(c*GX+i);for(let j=c+1;j<=d;j++)o.push(j*GX+b);if(d>c)for(let i=b-1;i>=a;i--)o.push(d*GX+i);if(b>a)for(let j=d-1;j>c;j--)o.push(j*GX+a)}return o})();
const wall=g=>g==='#'||g==='x'||g==='b';
/* ---------- movement, shared by the host and by guests predicting their own hen ---------- */
/* An egg only blocks hens who are not already standing on it, so you can always walk off your own. */
const solid=(G,Q,i,j,x,z)=>{if(abs(i)>HX||abs(j)>HZ)return true;if(wall(G[(j+HZ)*GX+i+HX]))return true;return Q.some(q=>!(q.y>0)&&round(q.x)===i&&round(q.z)===j&&!(abs(x-i)<.5+BOX-.01&&abs(z-j)<.5+BOX-.01))};
function slide(p,G,Q,ax,d){if(!d)return 0;const o=ax==='x'?'z':'x',s=sign(d),was=p[ax],v=was+d,e=round(v+s*BOX);for(const side of[round(p[o]-BOX+.01),round(p[o]+BOX-.01)])if(ax==='x'?solid(G,Q,e,side,p.x,p.z):solid(G,Q,side,e,p.x,p.z)){if(abs(was-e)<=.5)continue;const stop=e-s*(.5+BOX);p[ax]=s>0?min(v,max(stop,was)):max(v,min(stop,was));return p[ax]-was}p[ax]=v;return d}
export const speed=p=>3.5+.42*p.spd;
export function walk(p,ix,iz,G,Q,dt){const m=hypot(ix,iz),ox=p.x,oz=p.z,i=round(ox),j=round(oz);
 /* A stone can land against someone's side: ease them out into the middle of their own square. */
 for(const[a,b]of DIR){const o=a?ox-i:oz-j,k=o*(a||b)-.5+BOX;if(k>.001&&solid(G,[],i+a,j+b,ox,oz)){if(a)p.x-=a*min(k,.1);else p.z-=b*min(k,.1)}}
 if(m>.2){const v=speed(p)*dt,ux=ix/m,uz=iz/m,X=abs(ux),Z=abs(uz);
  if(min(X,Z)<.36){const ax=X>Z?'x':'z',o=ax==='x'?'z':'x',s=sign(ax==='x'?ux:uz),a=round(p[ax]),r=round(p[o]),off=p[o]-r,open=(q,w)=>ax==='x'?!solid(G,Q,q,w,p.x,p.z):!solid(G,Q,w,q,p.x,p.z);
   /* Round corners for people: line up with the lane ahead, or with the one just beside it. */
   if(open(a+s,r)){if(off)slide(p,G,Q,o,-sign(off)*min(abs(off),v*.8))}else if(abs(off)>.07&&open(a+s,r+sign(off))&&open(a,r+sign(off)))slide(p,G,Q,o,sign(off)*v);
   slide(p,G,Q,ax,s*v)}
  else{const a=slide(p,G,Q,'x',ux*v),b=slide(p,G,Q,'z',uz*v);if(abs(a)<X*v*.2)slide(p,G,Q,'z',sign(uz)*v*(1-Z));else if(abs(b)<Z*v*.2)slide(p,G,Q,'x',sign(ux)*v*(1-X))}
  p.h=atan2(ux,uz)}p.vx=(p.x-ox)/dt;p.vz=(p.z-oz)/dt}
/* Knocked-out hens shuffle round the top of the wall. */
export function perch(p,ix,iz,dt){const ox=p.x,oz=p.z,v=6*dt,ex=abs(p.x)>RX-.01,ez=abs(p.z)>RZ-.01;if(hypot(ix,iz)>.2){if(ex&&!(ez&&abs(ix)>abs(iz)))p.z=clamp(p.z+iz*v,-RZ,RZ);else if(ez)p.x=clamp(p.x+ix*v,-RX,RX)}p.vx=(p.x-ox)/dt;p.vz=(p.z-oz)/dt;p.h=abs(p.x)>RX-.01?atan2(-sign(p.x),0):atan2(0,-sign(p.z))}
export const drive=(p,ix,iz,G,Q,dt)=>{if(p.stun>0){p.stun=max(0,p.stun-dt);p.vx=p.vz=0;return}p.out?perch(p,ix,iz,dt):walk(p,ix,iz,G,Q,dt)};
/* Cells a blast reaches from c, and how far it gets each way. */
export function cross(G,c,r){const out=[c],arm=[];for(const[a,b]of DIR){let n=0;for(let k=1;k<=r;k++){const i=c%GX+a*k,j=floor(c/GX)+b*k;if(i<0||j<0||i>=GX||j>=GZ)break;const q=j*GX+i;if(G[q]==='#'||G[q]==='b')break;out.push(q);n=k;if(G[q]!=='.')break}arm.push(n)}return{out,arm}}

export class World extends BaseWorld{
 constructor(){super();this.ph='lobby';this.pt=0;this.round=0;this.yi=floor(random()*4);this.build()}
 get free(){return this.ph==='lobby'||this.ph==='over'}
 build(){const Y=YARDS[this.yi];this.G=Array.from({length:N},(_,c)=>{const i=c%GX,j=floor(c/GX);return Y.wall(i,j)?'#':Y.bare?.(i,j)||SPAWN.some(([a,b])=>abs(a-i)+abs(b-j)<3)||random()>.74?'.':'x'});this.Q=[];this.F=new Float32Array(N);this.cl=-1;this.dg=null}
 add(o){const s=this.seat(o);if(!s)return null;const p={...s,x:0,z:0,vx:0,vz:0,h:0,n:-1,i:{x:0,z:0,n:0},got:0,ko:0,won:0,all:0,ai:{n:0,t:0,x:0,z:0}};this.P.push(p);this.place(p,this.P.length-1);if(!this.free){p.out=1;p.at=-1;this.toWall(p)}return p}
 place(p,k){const[i,j]=SPAWN[k%8];Object.assign(p,{x:i-HX,z:j-HZ,vx:0,vz:0,h:j>5?Math.PI:0,out:0,at:0,stun:0,safe:1,cap:1,rng:2,spd:0,kick:0,hat:0,cd:0,back:0});p.ai={n:p.ai.n,t:R(0,.3),x:0,z:0}}
 toWall(p){const dx=RX-abs(p.x),dz=RZ-abs(p.z);if(dx<dz)p.x=(p.x<0?-1:1)*RX;else p.z=(p.z<0?-1:1)*RZ;p.stun=.75;p.cd=1.6}
 start(){if(this.ph==='end')return this.next();this.round=0;this.P.forEach(p=>{p.score=p.won=p.all=0});this.go()}
 go(){this.round++;this.yi=(this.yi+1)%4;this.build();const o=floor(random()*8),n=this.P.length;this.P.forEach((p,k)=>{p.got=p.ko=0;this.place(p,n>4?k+o:(k+o)%4)});this.ph='count';this.pt=3.2;this.last=0}
 next(){if(this.round<ROUNDS)this.go();else{this.ph='over';this.pt=0;this.build();this.P.forEach((p,k)=>this.place(p,k))}}
 lobby(){this.ph='lobby';this.round=0;this.P.forEach(p=>p.score=0);this.build();this.P.forEach((p,k)=>this.place(p,k))}
 finish(){this.ph='end';this.pt=12;const n=this.P.length,L=[...this.P].sort((a,b)=>(a.out?a.at:1e9)<(b.out?b.at:1e9)?1:-1),pay=[5,n>2?3:0,n>4?2:0,n>6?1:0];this.champ=0;
  L.forEach((p,i)=>{const tie=p.out&&i&&abs(L[i-1].at-p.at)<.02&&L[i-1].out;p.place=tie?L[i-1].place:i+1;const v=i===0&&p.out?0:pay[p.place-1]||0;if(!p.out){this.champ=p.id;p.won++}p.got=v+p.ko*2;p.score+=p.got;p.all+=p.ko});this.ev('w',this.champ)}
 lay(p){const c=cell(p.x,p.z);if(this.G[c]!=='.'||this.Q.some(q=>!(q.y>0)&&cell(q.x,q.z)===c)||this.Q.filter(q=>q.o===p.id&&!q.toss).length>=p.cap)return;this.Q.push({id:this.uid++,o:p.id,co:p.co,x:cx(c),z:cz(c),y:0,t:FUSE,r:p.rng,dx:0,dz:0});this.ev('l',p.id,cx(c),cz(c));this.dg=null}
 toss(p){if(p.cd>0||p.stun>0)return;const sx=abs(p.x)>RX-.01?-sign(p.x):0,sz=sx?0:-sign(p.z);let i=clamp(round(p.x),-HX,HX)+(sx?sx*2:0),j=clamp(round(p.z),-HZ,HZ)+(sz?sz*2:0);
  for(let k=0;k<12;k++,i+=sx,j+=sz){if(abs(i)>HX||abs(j)>HZ)return;const c=(j+HZ)*GX+i+HX;if(wall(this.G[c])||this.Q.some(q=>round(q.x)===i&&round(q.z)===j))continue;p.cd=CD;this.Q.push({id:this.uid++,o:p.id,co:p.co,x:p.x,z:p.z,y:1,t:1.5,r:1,dx:0,dz:0,toss:1,f:.7,ax:p.x,az:p.z,bx:i,bz:j});this.ev('t',p.id);return}}
 take(p,g){const k=+g;if(k===1)p.cap=min(6,p.cap+1);if(k===2)p.rng=min(8,p.rng+1);if(k===3)p.spd=min(5,p.spd+1);if(k===4)p.kick=1;if(k===5)p.hat=1;this.ev('p',p.id,k,p.x,p.z)}
 loot(){const r=random();return r<.32?'1':r<.63?'2':r<.8?'3':r<.9?'4':'5'}
 hit(p,by){if(p.out||p.safe>0)return;if(p.hat){p.hat=0;p.safe=1.6;this.ev('h',p.id,p.x,p.z);return}
  this.ev('o',p.id,by?.id||0,p.x,p.z);if(by&&by!==p&&!this.free)by.ko++;
  /* Some of what they were carrying spills out. */
  let left=min(4,p.cap-1+p.rng-2+p.spd);for(let k=0;k<40&&left>0;k++){const c=floor(random()*N);if(this.G[c]==='.'&&this.F[c]<=0&&!this.Q.some(q=>cell(q.x,q.z)===c)){this.G[c]=this.loot();left--}}
  p.out=1;p.at=this.t;p.back=2.2;this.toWall(p)}
 blow(q){q.dead=1;const c=cell(q.x,q.z),{out,arm}=cross(this.G,c,q.r);this.ev('x',cx(c),cz(c),...arm);this.dg=null;for(const k of out){this.F[k]=FLAME;(this.by??=[])[k]=q.o;const g=this.G[k];if(g==='x')this.G[k]=random()<.36?this.loot():'.';else if(g!=='.')this.G[k]='.';for(const o of this.Q)if(!o.dead&&!(o.y>0)&&cell(o.x,o.z)===k)o.t=min(o.t,.07)}}
 /* When each cell will next be deadly, for the bots. */
 danger(){if(this.dg&&this.dgt===this.t)return this.dg;const D=new Float32Array(N).fill(99),L=this.Q.filter(q=>!q.dead).map(q=>({c:q.toss&&q.y>0?cell(q.bx,q.bz):cell(q.x,q.z),t:q.t,r:q.r})).sort((a,b)=>a.t-b.t);for(const q of L)q.a=cross(this.G,q.c,q.r).out;for(let k=0;k<2;k++)for(const q of L)for(const o of L)if(q.a.includes(o.c))o.t=min(o.t,q.t+.07);for(const q of L)for(const c of q.a)D[c]=min(D[c],q.t);for(let c=0;c<N;c++)if(this.F[c]>0)D[c]=0;if(this.cl>=0||this.ph==='play'&&this.pt<2)for(let k=0;k<9;k++){const n=max(0,floor(this.cl))+k;if(n<N)D[SPIRAL[n]]=min(D[SPIRAL[n]],k/DROP)}this.dgt=this.t;return this.dg=D}
 reach(c0,v,D,extra){const dist=new Int16Array(N).fill(-1),prev=new Int16Array(N).fill(-1),order=[c0];dist[c0]=0;const eggs=new Set(this.Q.filter(q=>!(q.y>0)).map(q=>cell(q.x,q.z)));for(let h=0;h<order.length;h++){const c=order[h],i=c%GX,j=floor(c/GX);for(const[a,b]of DIR){const x=i+a,y=j+b;if(x<0||y<0||x>=GX||y>=GZ)continue;const n=y*GX+x;if(dist[n]>=0||wall(this.G[n])||eggs.has(n))continue;const at=(dist[c]+1)/v,d=min(D[n],extra?.has(n)?FUSE:99);if(at+.35>d&&at-.3<d+FLAME)continue;dist[n]=dist[c]+1;prev[n]=c;order.push(n)}}return{dist,prev,order}}
 think(p,dt){const a=p.ai;if((a.t-=dt)>0)return a;const c=cell(p.x,p.z),v=speed(p);
  if(p.out){a.t=R(.2,.5);const foe=this.P.filter(q=>!q.out).sort((x,y)=>hypot(x.x-p.x,x.z-p.z)-hypot(y.x-p.x,y.z-p.z))[0];if(!foe){a.x=a.z=0;return a}a.x=sign(foe.x-p.x)*.9;a.z=sign(foe.z-p.z)*.9;const side=abs(p.x)>RX-.01;if(abs(side?foe.z-p.z:foe.x-p.x)<1){a.x=a.z=0;if(p.cd<=0&&random()<.5)a.n++}return a}
  a.t=R(.05,.13);const D=this.danger(),go=(r,t)=>{while(r.prev[t]!==c&&r.prev[t]>=0)t=r.prev[t];const dx=cx(t)-p.x,dz=cz(t)-p.z,X=abs(cx(t)-cx(c));if(t===c){a.x=abs(dx)>.1?sign(dx):0;a.z=!a.x&&abs(dz)>.1?sign(dz):0}else{a.x=X?sign(dx):0;a.z=X?0:sign(dz)}};
  const r=this.reach(c,v,D);
  if(D[c]<99){let t=r.order.find(q=>D[q]>=99);if(t===undefined){let b=-1;for(const q of r.order)if(D[q]>b){b=D[q];t=q}}a.goal=-1;go(r,t);if(random()<.04)a.t=R(.3,.6);return a}
  /* Safe for now: look for the best place to be, or to lay. */
  const mine=this.Q.filter(q=>q.o===p.id&&!q.toss).length<p.cap,foes=this.P.filter(q=>q!==p&&!q.out),fc=foes.map(q=>cell(q.x,q.z)),late=this.cl>=0||this.pt<12&&this.ph==='play';let best=-1e9,goal=c,lay=0;
  for(const q of r.order){const d=r.dist[q];if(d>11||D[q]<99)continue;const g=this.G[q];let s=-d*.42;if(g!=='.')s+=4.6;if(late)s-=max(abs(cx(q))/HX,abs(cz(q))/HZ)*5;let L=0;if(mine){const b=cross(this.G,q,p.rng).out;let k=0;for(const e of b){if(this.G[e]==='x')k+=1.25;if(fc.includes(e))k+=2.7}if(k&&this.G[q]==='.'){s+=k;L=1}}for(const f of foes){const e=hypot(f.x-cx(q),f.z-cz(q));if(e<4)s+=(4-e)*.22}if(q===a.goal)s+=.7;s+=R(0,.35);if(s>best){best=s;goal=q;lay=L}}
  a.goal=goal;if(goal===c&&lay&&abs(p.x-cx(c))<.3&&abs(p.z-cz(c))<.3){const b=new Set(cross(this.G,c,p.rng).out),e=this.reach(c,v,D,b),out=e.order.find(q=>D[q]>=99&&!b.has(q));if(out!==undefined&&e.dist[out]/v<1.75||random()<.025){a.n++;if(out!==undefined)go(e,out);a.t=.1;return a}
   const near=r.order.find(q=>q!==c&&D[q]>=99);if(near!==undefined&&random()<.5)goal=near}
  go(r,goal);return a}
 step(dt){this.t+=dt;this.trimEvents();
  if(this.pt>0){this.pt-=dt;if(this.pt<=0){this.pt=0;if(this.ph==='count'){this.ph='play';this.pt=CALM;this.ev('g')}else if(this.ph==='play'){this.cl=0;this.ev('z')}else if(this.ph==='end')return this.next()}}
  if(this.ph==='count'){for(const p of this.P)p.n=p.bot||this.demo?p.ai.n:p.i.n;return}
  const G=this.G,over=this.ph==='end';
  for(let c=0;c<N;c++)if(this.F[c]>0)this.F[c]-=dt;
  for(const p of this.P){p.safe=max(0,p.safe-dt);p.cd=max(0,p.cd-dt);const i=p.bot||this.demo?this.think(p,dt):p.i;if(p.n<0)p.n=i.n;drive(p,over?0:i.x,over?0:i.z,G,this.Q,dt);if(i.n!==p.n){p.n=i.n;if(!over)p.out?this.toss(p):this.lay(p)}
   if(p.out){if(this.free&&(p.back-=dt)<=0)this.place(p,floor(random()*8));continue}
   const c=cell(p.x,p.z),g=G[c];if(g>='1'&&g<='5'){this.take(p,g);G[c]='.'}
   if(p.kick&&hypot(i.x,i.z)>.3){const X=abs(i.x)>abs(i.z),a=X?sign(i.x):0,b=X?0:sign(i.z),q=this.Q.find(q=>!(q.y>0)&&!q.dx&&!q.dz&&abs(q.x-p.x-a*.9)<.13+(X?0:.3)&&abs(q.z-p.z-b*.9)<.13+(X?.3:0));if(q&&this.clear(q,a,b)){q.dx=a;q.dz=b;this.ev('k',q.x,q.z)}}}
  for(const q of this.Q){if(q.y>0){q.f-=dt;const k=clamp(1-q.f/.7,0,1);q.x=q.ax+(q.bx-q.ax)*k;q.z=q.az+(q.bz-q.az)*k;q.y=1-k+Math.sin(k*3.1416)*2.4;if(k>=1){q.x=q.bx;q.z=q.bz;q.y=0;if(wall(G[cell(q.x,q.z)]))q.dead=1}continue}
   if(q.dx||q.dz){const ax=q.dx?'x':'z',d=q.dx||q.dz,was=q[ax],mid=round(was),v=7.5*dt;let to=was+d*v;if((mid-was)*d>=0&&(to-mid)*d>=0&&!this.clear(q,q.dx,q.dz)){to=mid;q.dx=q.dz=0}q[ax]=to}
   if((q.t-=dt)<=0)this.blow(q)}
  this.Q=this.Q.filter(q=>!q.dead);
  for(const p of this.P)if(!p.out&&!over){const c=cell(p.x,p.z);if(this.F[c]>0)this.hit(p,this.P.find(q=>q.id===this.by[c]))}
  if(this.cl>=0&&this.ph==='play'){const was=floor(this.cl);this.cl+=dt*DROP;for(let k=was;k<floor(this.cl)&&k<N;k++){const c=SPIRAL[k];G[c]='b';this.ev('b',cx(c),cz(c));this.Q=this.Q.filter(q=>q.y>0||cell(q.x,q.z)!==c);for(const p of this.P)if(!p.out&&cell(p.x,p.z)===c){p.hat=p.safe=0;this.hit(p,null)}}}
  if(this.ph==='play'){const live=this.P.filter(p=>!p.out).length;if(live<=1&&(this.P.length>1||!live)){this.last+=dt;if(this.last>1.1||!live)this.finish()}else this.last=0}
  if(this.free&&G.filter(g=>g==='x').length<14&&!this.Q.length){const k=this.P.map(p=>[p,cell(p.x,p.z)]);for(let c=0;c<N;c++)if(G[c]==='.'&&this.F[c]<=0&&random()<.4&&!k.some(([,q])=>abs(q%GX-c%GX)+abs(floor(q/GX)-floor(c/GX))<4))G[c]='x'}}
 clear(q,a,b){const i=round(q.x)+a,j=round(q.z)+b;return abs(i)<=HX&&abs(j)<=HZ&&!wall(this.G[(j+HZ)*GX+i+HX])&&!this.Q.some(o=>o!==q&&!(o.y>0)&&round(o.x)===i&&round(o.z)===j)&&!this.P.some(p=>!p.out&&round(p.x)===i&&round(p.z)===j)}
 snap(q){return{q,t:round(this.t*1000),ph:this.ph,pt:cents(this.pt),r:this.round,y:this.yi,c:cents(this.cl),w:this.champ||0,G:this.G.join(''),M:this.P.map(p=>[p.k,p.nm,p.co,p.ha,p.bot?1:0]),P:this.P.map(p=>[p.id,cents(p.x),cents(p.z),cents(p.vx),cents(p.vz),cents(p.h),p.out?1:0,cents(p.stun),cents(p.safe),cents(p.cd),p.cap,p.rng,p.spd,p.kick,p.hat,p.score,p.got,p.ko,p.place||0,p.won]),Q:this.Q.map(q=>[q.id,cents(q.x),cents(q.z),cents(q.y),cents(q.t),q.co,q.toss?1:0]),E:this.E.map(e=>[...e])}}
}
export const unpack=s=>({t:s.t/1000,ph:s.ph,pt:s.pt/100,r:s.r|0,yi:num(s.y,0,3)|0,cl:s.c/100,champ:s.w|0,G:String(s.G).padEnd(N,'.').slice(0,N),E:s.E,Q:s.Q.slice(0,60).map(q=>({id:q[0],x:q[1]/100,z:q[2]/100,y:q[3]/100,t:q[4]/100,co:q[5]&7,toss:q[6]})),
 P:s.P.slice(0,8).map((r,i)=>({id:r[0],x:r[1]/100,z:r[2]/100,vx:r[3]/100,vz:r[4]/100,h:r[5]/100,out:r[6]?1:0,stun:r[7]/100,safe:r[8]/100,cd:r[9]/100,cap:r[10]|0,rng:r[11]|0,spd:num(r[12],0,5),kick:r[13]?1:0,hat:r[14]?1:0,score:r[15]|0,got:r[16]|0,ko:r[17]|0,place:r[18]|0,won:r[19]|0,k:s.M[i][0],nm:String(s.M[i][1]).slice(0,12),co:s.M[i][2]&7,ha:s.M[i][3]&3,bot:s.M[i][4]}))});
