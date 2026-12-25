// Sprout of Order rules for players: gardens, votes, tries, rounds and bots. Runs on the host.
import {num} from '../shared/util.js';
import {BaseWorld} from '../shared/world.js';
import {N,FULL,makeRules,turn,total,plan} from './rules.js';
import {PUZZLES} from './puzzles.js';
/* TIMERS: seconds a turn, the host picks. HOLD: how long a finished island stays up to be read. */
export const ISLANDS=3,TRIES=5,TIMERS=[10,15,20,5],HOLD=25,RACE=240;
const{random,floor,min,max}=Math,pick=a=>a[floor(random()*a.length)];
const PRIZE=[10,8,7,6,6,5,5,5];
export class World extends BaseWorld{
 constructor(){super();Object.assign(this,{ph:'lobby',pt:0,race:0,il:0,pz:0,tc:0,won:0,G:[],rl:null,sol:'',told:[],order:0,vt:TIMERS[0]});this.lobby()}
 add(o){const p=this.seat(o);if(!p)return null;Object.assign(p,{i:{n:0,v:-1,tn:-1,tell:0,re:0,ok:-1},n:0,cl:[],tell:0,re:0,got:0,think:0});this.P.push(p);if(this.race&&this.ph==='play')this.G.push(this.garden(p.id));if(this.ph!=='lobby')this.clue(p);return p}
 remove(id){super.remove(id);if(this.race)this.G=this.G.filter(g=>g.id!==id)}
 garden(id,auto=''){return{id,auto,st:'pick',gt:auto?1.3:this.vt,tn:++this.tc,o:[],lv:Array(N).fill(0),pv:Array(N).fill(0),log:[],by:{},tr:1,best:0,ok:0,when:0,hist:[]}}
 island(d){const L=PUZZLES[d];let k;do k=floor(random()*L.length);while(L.length>1&&k===this.lastPz);this.lastPz=k;[this.pz,this.sol]=L[k];this.hard=d;this.rl=makeRules(this.pz,d);this.told=[]}
 lobby(){this.ph='lobby';this.pt=0;this.won=0;this.il=0;this.island(0);this.G=[this.garden(0,this.messy(2))];for(const p of this.P){p.score=0;p.cl=[]}}
 /* A perfect order with a few swaps. */
 messy(n){const o=[...this.sol];while(n-->0){const a=floor(random()*N),b=floor(random()*N);[o[a],o[b]]=[o[b],o[a]]}return o.join('')}
 start(){if(!this.P.length)return;this.il=0;this.won=0;for(const p of this.P)p.score=0;this.begin()}
 begin(){this.island(this.il);this.ph='intro';this.pt=4;this.order=0;this.G=this.race?this.P.map(p=>this.garden(p.id)):[this.garden(0)];for(const p of this.P){p.cl=[];p.got=0;p.i.v=-1;this.clue(p)}this.ev('i',this.il)}
 /* One more thing that only this player knows. In a team, players start with different ones. */
 clue(p){const all=this.rl.list.map((_,i)=>i).filter(i=>!p.cl.includes(i)&&!this.told.includes(i)),mine=this.race?all:all.filter(i=>!this.P.some(q=>q.cl.includes(i)));const c=pick(mine.length?mine:all);if(c!==undefined)p.cl.push(c)}
 next(){if(this.ph==='show'){this.G=this.G.map(g=>({...g,auto:''}));this.close()}else if(this.ph==='end'){if(++this.il<ISLANDS)this.begin();else{this.il=ISLANDS-1;this.ph='over';this.ev('w')}}else if(this.ph==='over')this.lobby()}
 plant(g,x){g.pv=g.lv.slice();g.log=[];turn(this.rl,g.lv,x,g.log);g.o.push(x);g.st='grow';g.gt=plan(g.log).len*(this.race&&this.ph==='play'?.7:1)}
 /* ---------- one garden ---------- */
 tend(g,dt){g.gt-=dt;
  if(g.st==='pick'){if(g.auto){if(g.gt<=0)this.plant(g,+g.auto[g.o.length])}else if(this.ph==='play')this.race?this.own(g,dt):this.vote(g,dt)}
  else if(g.st==='grow'){if(g.gt<=0){if(g.o.length<N){g.st='pick';g.tn=++this.tc;g.gt=g.auto?.5:this.vt}else this.done(g)}}
  else if(g.st==='done'){if(g.gt<1e5&&this.ph!=='lobby'&&!(this.race&&g.ok)&&this.crowd(g).every(p=>this.ready(p,g)))g.gt=0;if(g.gt<=0)this.after(g)}}
 /* A finished island is held until everyone looking at it is ready. */
 crowd(g){return this.folk(this.race&&this.ph==='play'?this.P.filter(p=>p.id===g.id):this.P)}
 /* Who the game waits for: people whose phone is awake, or all people, or the bots when they are alone. */
 folk(L){const H=L.filter(p=>!p.bot),A=H.filter(p=>!p.away);return A.length?A:H.length?H:L}
 people(g){return this.crowd(g).some(p=>!p.bot)}
 ready(p,g){return g?.st==='done'&&!p.bot&&p.i.ok===g.tn}
 done(g){const s=total(g.lv);g.st='done';g.ok=s===FULL?1:0;g.gt=this.ph==='lobby'||!this.people(g)?4:this.race&&g.ok&&this.ph==='play'?3:HOLD;g.hist.push([g.o.join(''),g.lv.join('')]);if(g.hist.length>4)g.hist.shift();if(s>g.best){g.best=s;g.when=this.t}if(this.ph!=='play')return;this.ev('f',g.id,s);
  if(this.race){const p=this.P.find(p=>p.id===g.id);if(g.ok&&p){p.got=PRIZE[this.order++];p.score+=p.got;if(this.order===1)this.pt=min(this.pt,40)}}
  else for(const p of this.P){let c=0;for(const x in g.by)if(g.by[x].includes(p.id))c+=g.lv[x]===5?2:1;if(g.ok)c+=(TRIES+1-g.tr)*4;if(c>p.got){p.score+=c-p.got;p.got=c}}}
 after(g){if(this.ph==='lobby'){this.island(floor(random()*3));this.G=[this.garden(0,this.messy(floor(random()*3)))];return}
  if(this.ph==='show'){this.close();return}
  if(g.ok||!this.race&&g.tr>=TRIES){if(this.race)g.gt=1e6;else this.finish();return}
  this.again(g,1)}
 /* Only a finished try earns a new clue. */
 again(g,done){Object.assign(g,{st:'pick',gt:this.vt,tn:++this.tc,o:[],lv:Array(N).fill(0),pv:Array(N).fill(0),log:[],by:{},tr:g.tr+1,plan:null});if(done)for(const p of this.P)if(!this.race||p.id===g.id)this.clue(p)}
 /* Everyone has one chip. When the timer runs out, the panel with the most chips is planted.
    A tie goes to whoever holds the watering can, then to a panel with a person on it. */
 holder(g){const L=this.folk(this.P);return L.length?L[(g.o.length+g.tr+this.il)%L.length].id:0}
 /* How many more chips before the timer starts. */
 need(g){return this.race||g.auto||this.ph!=='play'||g.st!=='pick'||g.run===g.tn?0:this.missing(g)}
 voteOf(p,g){return p.i.tn===g.tn&&p.i.v>=0&&!g.o.includes(p.i.v)?p.i.v:-1}
 think(p,g,dt,hv){if((p.think-=dt)>0)return;p.think=.9+random()*2.2;const v=this.voteOf(p,g),people=hv.length>0,on=hv.filter(v=>v>=0),free=[...this.sol].map(Number).filter(x=>!g.o.includes(x));let to=v;
  if(v<0){if(people&&!on.length&&g.run!==g.tn&&g.idle<6)return;to=random()<(people?.18+.08*g.tr:.4+.12*g.tr)?free[0]:on.length&&random()<.7?pick(on):pick(free)}
  else if(on.length&&!on.includes(v)&&random()<.45)to=pick(on);
  if(to!==v)p.i={...p.i,tn:g.tn,v:to}}
 /* The timer waits until only one person has not placed a chip. Bots never start it, unless there are only bots. */
 missing(g){const L=this.folk(this.P),n=L.filter(p=>this.voteOf(p,g)>=0).length;return max(0,max(1,L.length-1)-n)}
 vote(g,dt){if(g.run!==g.tn){g.gt=this.vt;if(this.P.length&&!this.missing(g))g.run=g.tn}const on=g.run===g.tn;g.idle=on?0:(g.idle||0)+dt;const H=this.P.filter(p=>!p.bot),hv=H.map(p=>this.voteOf(p,g));for(const p of this.P)if(p.bot)this.think(p,g,dt,hv);
  /* Once every chip is down and has stayed put for a moment, only the last three seconds are left. */
  const V=this.P.map(p=>this.voteOf(p,g)),k=g.tn+':'+V;if(k!==g.vk){g.vk=k;g.still=0}else g.still+=dt;if(on&&V.length&&!V.every((v,i)=>v<0)&&!V.some((v,i)=>v<0&&!this.P[i].away)&&g.still>2)g.gt=min(g.gt,3);
  if(!on)g.gt=this.vt;if(g.gt>0)return;const T=Array(N).fill(0);for(const v of V)if(v>=0)T[v]++;const top=max(...T);if(!top){g.run=0;return}
  const best=T.flatMap((v,i)=>v===top?[i]:[]),can=this.P.find(p=>p.id===this.holder(g)),cv=can?this.voteOf(can,g):-1,ours=best.filter(i=>hv.includes(i)),x=best.includes(cv)?cv:pick(ours.length?ours:best);
  g.by[x]=this.P.filter((p,i)=>V[i]===x).map(p=>p.id);this.plant(g,x)}
 /* Racing: your island, your pace. */
 own(g,dt){const p=this.P.find(p=>p.id===g.id);if(!p)return;
  if(p.bot){if(!g.plan)g.plan=this.messy(max(0,4+this.il-g.tr+floor(random()*3)-1));if((p.think-=dt)<=0){p.think=1.4+random()*3;this.plant(g,+g.plan[g.o.length])}return}
  const v=this.voteOf(p,g);if(v>=0)this.plant(g,v)}
 /* ---------- round flow ---------- */
 finish(){const G=this.G,ok=G.some(g=>g.ok);this.ph='show';this.pt=0;if(!this.race&&ok)this.won++;
  if(this.race)for(const p of this.P){const g=G.find(g=>g.id===p.id);if(g&&!g.ok){p.got=floor(g.best/10);p.score+=p.got}}
  this.res=this.P.map(p=>{const g=G.find(g=>g.id===(this.race?p.id:0));return{id:p.id,b:g?.best||0,tr:g?.tr||0}});this.solved=ok?1:0;
  if(ok){this.pt=this.race?7:1.5;this.ev('y')}else{this.G=[this.garden(0,this.sol)];this.ev('n')}}
 close(){this.ph='end';this.pt=16}
 step(dt){this.t+=dt;this.trimEvents();
  for(const p of this.P){const i=p.i;if(i.tell!==p.tell){p.tell=i.tell;this.share(p,p.cl.find(c=>!this.told.includes(c)))}
   if(i.re!==p.re){p.re=i.re;const g=this.G.find(g=>g.id===p.id);if(this.race&&this.ph==='play'&&g&&g.st==='pick'&&g.o.length)this.again(g)}}
  if(this.ph==='intro'){if((this.pt-=dt)<=0){this.ph='play';this.pt=RACE;for(const g of this.G)g.gt=this.vt}}
  else if(this.ph==='lobby'||this.ph==='show'&&!this.solved)for(const g of [...this.G])this.tend(g,dt);
  else if(this.ph==='play'){for(const g of [...this.G]){if(this.ph!=='play')break;this.tend(g,dt)}if(this.race&&this.ph==='play'){this.pt-=dt;if(this.pt<=0||this.G.length&&this.G.every(g=>g.ok&&g.gt>1e5))this.finish()}}
  else if(this.ph==='show'){if((this.pt-=dt)<=0)this.close()}
  else if(this.ph==='end'&&(this.pt-=dt)<=0)this.next()}
 /* Tell everyone a clue. You can only tell what you know. */
 share(p,c){if(this.race||this.ph!=='play'||!p.cl.includes(c)||this.told.includes(c))return;this.told.push(c);this.ev('q',p.id,c)}
 /* What only this player may see: their clues and their own past tries. */
 priv(id){const p=this.P.find(p=>p.id===id),g=this.G.find(g=>g.id===id)||(this.race?null:this.G[0]);return[p?.cl||[],g?.hist||[]]}
 snap(q){const r=v=>Math.round(v*100)/100;return{q,t:r(this.t),h:[this.ph,r(max(0,this.pt)),this.race,this.il,this.pz,this.hard,this.won,this.solved||0,this.vt],T:this.told,E:this.E.map(e=>[...e]),R:this.ph==='end'?this.res.map(r=>[r.id,r.b,r.tr]):[],
  G:this.G.map(g=>[g.id,g.st[0],r(min(999,max(0,g.gt))),g.tn,g.tr,g.o.join(''),g.pv.join(''),g.lv.join(''),g.log.map(e=>e.join('')).join(),g.best,g.ok,g.auto?1:0,g.auto||this.race?0:this.holder(g),this.need(g)]),
  P:this.P.map(p=>{const g=this.race?null:this.G[0];return[p.id,p.nm,p.co,p.ha,p.bot?1:0,p.k,p.score,p.got,g&&this.ph==='play'&&g.st==='pick'?this.voteOf(p,g):-1,this.ready(p,this.race&&this.ph==='play'?this.G.find(g=>g.id===p.id):this.G[0])?1:0]})}}
}
const ST={p:'pick',g:'grow',d:'done'},dig=s=>[...s].map(Number);
export const unpack=s=>({t:s.t,ph:s.h[0],pt:s.h[1],race:s.h[2],il:s.h[3],pz:s.h[4],hard:s.h[5],won:s.h[6],solved:s.h[7],vt:s.h[8],told:s.T,E:s.E,res:s.R.map(r=>({id:r[0],b:r[1],tr:r[2]})),me:s.me||[[],[]],
 G:s.G.map(g=>({id:g[0],st:ST[g[1]],gt:g[2],tn:g[3],tr:g[4],o:dig(g[5]),pv:dig(g[6]),lv:dig(g[7]),log:g[8]?g[8].split(',').map(dig):[],best:g[9],ok:g[10],auto:g[11],can:g[12],need:g[13]})),
 P:s.P.map(p=>({id:p[0],nm:p[1],co:p[2],ha:p[3],bot:p[4],k:p[5],score:p[6],got:p[7],v:p[8],rd:p[9],x:0,z:0,vx:0,vz:0}))});
export const readIn=v=>({n:0,v:num(v[0],-1,N-1)|0,tn:num(v[1],-1,1e9)|0,tell:num(v[2],0,1e6)|0,re:num(v[3],0,1e6)|0,ok:num(v[4]??-1,-1,1e9)|0});
