// Brush Hour rules: teams, tanks, hits, pick-ups, the fountain, the sweepers, rounds and bots. No drawing in here.
import {num,cents,wrap} from '../shared/util.js';
import {BaseWorld} from '../shared/world.js';
import {HX,HZ,CS,CW,CH,BLOCK,TOWNS,GUNS,Paint,ray,flow,run,inside,sweeper} from './town.js';
export const ROUNDS=3,TIME=80,LAST=20,NEED=240,MODES=['Two teams','Everyone for themselves'],TEAM=[6,2];
const{min,max,hypot,random,floor,sin,cos,atan2,PI,abs}=Math,R=(a,b)=>a+random()*(b-a),NO={x:0,z:0,a:0,f:0,n:0};
export class World extends BaseWorld{
 constructor(){super();Object.assign(this,{ph:'lobby',pt:0,round:0,fi:0,mode:0,gen:1,S:[],L:[],I:[],it:5,B:[],fo:null,q0:0});this.G=new Paint(0);this.town(floor(random()*3))}
 town(i){this.fi=i;this.G.set(i);this.gen++;this.S=[];this.L=[];this.I=[];this.B=[];this.it=6;this.fo=null;this.st=0;this.teams();for(const p of this.P){this.place(p);p.area=p.ko=p.ch=0;p.wt=0;p.wk=0}}
 /* Teams go by seat, so they stay even as people join. */
 teams(){this.P.forEach((p,k)=>{p.tm=this.mode?k:k%2;p.tc=this.mode?p.co:TEAM[k%2];p.seat=k})}
 setMode(m){this.mode=m;this.town(this.fi)}
 add(o){const s=this.seat(o);if(!s)return null;const p={...s,x:0,z:0,vx:0,vz:0,h:0,n:-1,i:{...NO},ai:{...NO,t:0,path:[]},hp:100,tank:100,ch:0,cd:0,dead:0,safe:0,hurt:9,wk:0,wt:0,area:0,ko:0,got:0,tc:0};this.P.push(p);this.teams();this.place(p);return p}
 remove(id){super.remove(id);if(this.ph==='lobby')this.teams()}
 home(p){const k=p.seat;let x,z;if(this.mode){const a=k/8*PI*2+.4;x=sin(a)*18;z=cos(a)*12}else{const s=k%2?1:-1,j=floor(k/2);x=s*18;z=[0,-2.2,2.2,-4.4][j]*s}for(let r=0;r<12&&inside(this.G.T,x,z,.6);r+=.5)for(let a=0;a<6.3;a+=.7){const u=x+sin(a)*r,v=z+cos(a)*r;if(!inside(this.G.T,u,v,.6)){x=u;z=v;r=99;break}}return[x,z]}
 place(p){const[x,z]=this.home(p);Object.assign(p,{x,z,vx:0,vz:0,h:atan2(-x,-z),hp:100,tank:100,dead:0,safe:2,cd:0,hurt:9});this.blob(x,z,1.7,p.tc);p.ai.path=[];p.ai.t=0}
 start(){if(!this.P.length)return;for(const p of this.P)p.score=0;this.round=0;this.go()}
 go(){this.round++;this.town((this.round-1)%3);this.ph='count';this.pt=3.4}
 next(){if(this.ph==='end'){if(this.round<ROUNDS)this.go();else{this.ph='over';this.pt=0;this.ev('w')}}else if(this.ph==='over')this.lobby()}
 lobby(){this.ph='lobby';this.pt=0;this.round=0;for(const p of this.P)p.score=0;this.town(this.fi)}
 finish(){this.ph='end';this.pt=17;for(const p of this.P){p.got=Math.round(this.G.share(p.tc+1));p.score+=p.got}this.ev('e')}
 blob(x,z,r,tc,p){const n=this.G.splat(x,z,r,tc+1);this.L.push({id:this.uid++,t:this.t,x,z,r,c:tc+1});if(p)this.gain(p,n);return n}
 gain(p,n){p.area+=n;if(p.ch<NEED&&(p.ch+=n)>=NEED){p.ch=NEED;this.ev('y',p.id)}}
 shoot(p,x,z,a,k,off=.55){const len=max(.2,ray(this.G.T,x,z,a,GUNS[k].range*R(.86,1.06)));this.S.push({id:this.uid++,t:this.t,x,z,a,k,tc:p.tc,o:p.id,len,cut:-1,d:off})}
 fire(p,i){const g=GUNS[p.wk],late=this.ph==='play'&&this.pt<=LAST;if(p.cd>0)return;if(p.tank<g.cost&&!late){if(!p.dry){p.dry=1;this.ev('n',p.id)}return}p.dry=0;p.cd+=g.rate;if(!late)p.tank-=g.cost;const s=R(-.07,.07);for(const o of p.wk===1?[-.24,0,.24]:[0])this.shoot(p,p.x,p.z,i.a+s+o,p.wk)}
 bomb(p,a){if(p.ch<NEED||p.dead)return;p.ch=0;const d=ray(this.G.T,p.x,p.z,a,6);this.B.push({id:this.uid++,x:p.x+sin(a)*d,z:p.z+cos(a)*d,ox:p.x,oz:p.z,t:.65,tc:p.tc,o:p.id});this.ev('t',p.id)}
 hit(p,dmg,by,tc){if(p.dead||p.safe>0)return;p.hurt=0;p.hp-=dmg;if(p.hp>0){this.ev('h',p.id,by);return}if(this.ph!=='play'&&!this.demo){p.hp=100;return}p.dead=3.2;p.wt=0;p.wk=0;const q=this.P.find(q=>q.id===by);if(q){q.ko++;this.blob(p.x,p.z,2.7,tc,q)}this.ev('k',p.id,by||0,p.x,p.z,tc??p.tc)}
 /* ---------- bots ---------- */
 path(x,z,u,v){const W=40,H=28,id=(a,b)=>floor(min(H-1,max(0,b+HZ)))*W+floor(min(W-1,max(0,a+HX))),s=id(u,v),e=id(x,z);const w=this.W0?.fi===this.fi?this.W0.w:(this.W0={fi:this.fi,w:Uint8Array.from({length:W*H},(_,i)=>inside(this.G.T,i%W+.5-HX,floor(i/W)+.5-HZ,.5)?1:0)}).w;const F=new Int16Array(W*H).fill(-1),Q=[s];F[s]=s;for(let i=0;i<Q.length&&F[e]<0;i++){const c=Q[i],a=c%W,b=floor(c/W);for(const[k,l]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const g=a+k,h=b+l,n=h*W+g;if(g<0||h<0||g>=W||h>=H||F[n]>=0||w[n]&&n!==e||k&&l&&(w[b*W+g]||w[h*W+a]))continue;F[n]=c;Q.push(n)}}const o=[];if(F[e]<0)return o;for(let c=F[e],k=0;k<60;k++){o.push([c%W+.5-HX,floor(c/W)+.5-HZ]);if(c===s)break;c=F[c]}return o}
 think(p,dt){const a=p.ai;if(p.dead){a.f=0;return a}a.t-=dt;let foe=null,fd=7.2;for(const q of this.P)if(q.tm!==p.tm&&!q.dead&&!q.safe){const d=hypot(q.x-p.x,q.z-p.z);if(d<fd&&ray(this.G.T,p.x,p.z,atan2(q.x-p.x,q.z-p.z),d)>=d-.3){fd=d;foe=q}}
  if(p.tank<12)a.low=1;if(p.tank>70)a.low=0;
  if(a.t<=0||!a.path.length){a.t=R(1,2);let b=null,bs=-1e9;for(const i of this.I){const s=9-hypot(i.x-p.x,i.z-p.z);if(s>bs&&s>0){bs=s;b=[i.x,i.z]}}for(let k=0;k<26;k++){const x=R(-HX+1,HX-1),z=R(-HZ+1,HZ-1);if(inside(this.G.T,x,z,.6))continue;let n=0;for(const[u,v]of[[0,0],[1.5,0],[-1.5,0],[0,1.5],[0,-1.5]]){const c=this.G.at(x+u,z+v);n+=c===BLOCK||c===p.tc+1?0:c?1.25:1}const s=(a.low?6-n:n)*1.5-hypot(x-p.x,z-p.z)*.42+(this.G.T.fountain&&(!this.fo||this.fo.tc!==p.tc)&&hypot(x,z)<4?2:0);if(s>bs){bs=s;b=[x,z]}}a.path=b?this.path(p.x,p.z,...b):[]}
  while(a.path.length&&hypot(a.path[0][0]-p.x,a.path[0][1]-p.z)<.75)a.path.shift();const g=a.path[min(1,a.path.length-1)],d=g?hypot(g[0]-p.x,g[1]-p.z)||1:1;let x=g?(g[0]-p.x)/d:0,z=g?(g[1]-p.z)/d:0;
  if(foe&&!a.low){const k=atan2(foe.x-p.x,foe.z-p.z);a.err=(a.err||0)*(1-dt*2)+R(-1,1)*dt*5;a.a=k+a.err*2+sin(this.t*2.3+p.id*3)*.16;a.f=1;const s=sin(this.t*1.3+p.id*2)>0?1:-1;if(fd<5.5){x=x*.4+cos(k)*s*.75;z=z*.4-sin(k)*s*.75}if(p.ch>=NEED&&random()<dt*1.5)a.n++}
  else{const h=hypot(x,z)>.1?atan2(x,z):p.h;a.a=h+sin(this.t*3.1+p.id)*.75;a.f=0;if(!a.low)for(const r of[2,4,6]){const c=this.G.at(p.x+sin(a.a)*r,p.z+cos(a.a)*r);if(c!==BLOCK&&c!==p.tc+1)a.f=1}if(p.ch>=NEED&&random()<dt*.5)a.n++}
  if(this.G.T.sweep)for(const k of[0,1]){const[u,v]=sweeper(this.G.T,this.t-this.st,k),w=hypot(p.x-u,p.z-v);if(w<3.6){x+=(p.x-u)/w*1.6;z+=(p.z-v)/w*1.6}}
  const m=hypot(x,z);if(m>1){x/=m;z/=m}a.x=x;a.z=z;return a}
 /* ---------- one tick ---------- */
 step(dt){this.t+=dt;this.trimEvents();const was=this.pt;
  if(this.pt>0&&(this.pt-=dt)<=0){this.pt=0;if(this.ph==='count'){this.ph='play';this.pt=TIME;this.st=this.t;this.ev('g')}else if(this.ph==='play')return this.finish();else if(this.ph==='end')return this.next()}
  if(this.ph==='count'||this.ph==='end'||this.ph==='over'){for(const p of this.P)p.n=(p.bot?p.ai:p.i).n;this.L=this.L.filter(l=>this.t-l.t<.5);this.S=[];return}
  const play=this.ph==='play',G=this.G;if(play&&was>LAST&&this.pt<=LAST)this.ev('l');
  for(const p of this.P){p.safe=max(0,p.safe-dt);p.cd=max(-dt,p.cd-dt);p.hurt+=dt;const i=p.bot||this.demo?this.think(p,dt):p.i;if(p.n<0)p.n=i.n;if(p.dead>0){p.n=i.n;if((p.dead-=dt)<=0){p.dead=0;this.place(p);this.ev('r',p.id)}continue}
   run(p,i,dt,G);if(!Number.isFinite(p.x+p.z+p.h))this.place(p);const own=G.at(p.x,p.z)===p.tc+1;p.f=i.f?1:0;if(i.f)this.fire(p,i);else p.dry=0;if(!i.f)p.tank=min(100,p.tank+dt*(own?75:22));if(p.hurt>2.2)p.hp=min(100,p.hp+dt*(own?60:30));if(p.wt>0&&(p.wt-=dt)<=0){p.wt=0;p.wk=0}
   if(i.n!==p.n){p.n=i.n;this.bomb(p,i.a)}
   for(const it of this.I)if(hypot(it.x-p.x,it.z-p.z)<1){it.x=99;p.wk=it.k;p.wt=9;p.tank=100;this.ev('p',p.id,it.k)}}
  this.I=this.I.filter(i=>i.x<90);
  for(const s of this.S){if(s.over)continue;const o=this.P.find(p=>p.id===s.o),d1=s.d+GUNS[s.k].v*dt,x=s.x+sin(s.a)*d1,z=s.z+cos(s.a)*d1;for(const p of this.P)if(p.tc!==s.tc&&!p.dead&&d1<=s.len+.3&&hypot(p.x-x,p.z-z)<.72){s.cut=d1;this.hit(p,GUNS[s.k].dmg,s.o,s.tc);break}
   if(flow(s,s.d,d1+(s.cut>=0?.01:0),(x,z,r)=>{const n=G.splat(x,z,r,s.tc+1);if(o&&s.k!==4)this.gain(o,n);else if(o)o.area+=n})){s.over=1;const e=s.cut>=0?s.cut:s.len;if(G.T.fountain&&s.k!==4&&hypot(s.x+sin(s.a)*e,s.z+cos(s.a)*e)<1.9&&!(this.fo?.t>4)){this.fo={tc:s.tc,o:s.o,t:5,n:0,a:R(0,6)};this.ev('f',s.o)}}s.d=d1}
  this.S=this.S.filter(s=>!s.over||this.t-s.t<.45);this.L=this.L.filter(l=>this.t-l.t<.5);
  for(const b of this.B)if((b.t-=dt)<=0){const p=this.P.find(p=>p.id===b.o)||{area:0,ch:0};this.blob(b.x,b.z,3.4,b.tc,p.id?p:null);p.ch=0;for(const q of this.P)if(q.tc!==b.tc&&hypot(q.x-b.x,q.z-b.z)<2.7)this.hit(q,100,b.o,b.tc);this.ev('b',b.x,b.z,b.tc)}this.B=this.B.filter(b=>b.t>0);
  if(this.fo){const f=this.fo;f.t-=dt;f.n-=dt;while(f.n<=0){f.n+=.055;f.a+=2.4;this.S.push({id:this.uid++,t:this.t,x:0,z:0,a:wrap(f.a),k:4,tc:f.tc,o:f.o,len:min(ray({blocks:G.T.blocks.slice(1)},0,0,f.a,GUNS[4].range),R(2,8)),cut:-1,d:1.3})}if(f.t<=0)this.fo=null}
  if(G.T.sweep&&play)for(const k of[0,1]){const[x,z]=sweeper(G.T,this.t-this.st,k);G.splat(x,z,1.45,0);for(const p of this.P)if(!p.dead&&hypot(p.x-x,p.z-z)<1.5){p.safe=0;this.hit(p,999,0)}}
  if((this.it-=dt)<=0){this.it=play?R(5,8):12;if(this.I.length<3)for(let t=0;t<20;t++){const x=R(-HX+2,HX-2),z=R(-HZ+2,HZ-2);if(!inside(G.T,x,z,.8)&&!this.P.some(p=>hypot(p.x-x,p.z-z)<4)){this.I.push({id:this.uid++,x,z,k:1+floor(random()*3)});this.ev('u',x,z);break}}}
  if(this.demo&&this.t>45){this.t=0;this.st=0;for(const e of this.E)e.t=0;this.town((this.fi+1)%3)}}
 snap(q){const C=x=>Math.round(x*100),D=x=>Math.round(x*40);return{q,t:Math.round(this.t*1000),h:[this.ph,cents(this.pt),this.round,this.fi,this.gen,this.mode,C(this.st),this.fo?this.fo.tc:-1],
  /* Rows of ground go round and round, putting right whatever a guest missed. */
  G:[0,1,2].map(k=>{const j=(q*3+k)%CH;return[j,this.G.row(j)]}),
  M:this.P.map(p=>[p.k,p.nm,p.co,p.ha,p.bot?1:0]),P:this.P.map(p=>[p.id,C(p.x),C(p.z),C(p.vx),C(p.vz),C(wrap(p.h)),Math.round(p.hp),Math.round(p.tank),p.ch,C(p.dead),p.safe>0?1:0,p.wk,C(p.wt),p.f||0,p.tc,p.tm,p.area,p.ko,p.got,p.score]),
  S:this.S.filter(s=>this.t-s.t<.4||s.cut>=0).slice(-60).flatMap(s=>[s.id,Math.round((this.t-s.t)*1000),D(s.x),D(s.z),C(s.a),s.k,s.tc,s.o,D(s.len),s.cut<0?-1:D(s.cut)]),L:this.L.flatMap(l=>[l.id,Math.round((this.t-l.t)*1000),D(l.x),D(l.z),D(l.r),l.c]),
  I:this.I.map(i=>[i.id,D(i.x),D(i.z),i.k]),B:this.B.map(b=>[b.id,D(b.x),D(b.z),D(b.ox),D(b.oz),C(b.t),b.tc]),E:this.E.map(e=>[...e])}}
}
const group=(a,n,f)=>{const o=[];for(let i=0;i+n<=a.length&&o.length<90;i+=n)o.push(f(a.slice(i,i+n)));return o};
export const unpack=s=>{const t=s.t/1000,c=v=>num(v,0,7)|0;return{t,ph:s.h[0],pt:s.h[1]/100,r:s.h[2]|0,fi:num(s.h[3],0,2)|0,gen:s.h[4],mode:s.h[5]?1:0,st:s.h[6]/100,fo:s.h[7],E:s.E,G:s.G.slice(0,4).map(r=>[num(r[0],0,CH-1)|0,String(r[1])]),
 P:s.P.slice(0,8).map((r,i)=>({id:r[0],x:r[1]/100,z:r[2]/100,vx:r[3]/100,vz:r[4]/100,h:r[5]/100,hp:r[6],tank:r[7],ch:r[8],dead:r[9]/100,safe:r[10],wk:num(r[11],0,3)|0,wt:r[12]/100,f:r[13],tc:c(r[14]),tm:r[15],area:r[16]|0,ko:r[17]|0,got:r[18]|0,score:r[19]|0,k:s.M[i][0],nm:String(s.M[i][1]).slice(0,12),co:s.M[i][2]&7,ha:s.M[i][3]&3,bot:s.M[i][4]})),
 S:group(s.S,10,r=>({id:r[0],t:t-r[1]/1000,x:r[2]/40,z:r[3]/40,a:r[4]/100,k:num(r[5],0,4)|0,tc:c(r[6]),o:r[7],len:num(r[8],0,600)/40,cut:r[9]<0?-1:r[9]/40})),L:group(s.L,6,r=>({id:r[0],t:t-r[1]/1000,x:r[2]/40,z:r[3]/40,r:num(r[4],0,200)/40,c:num(r[5],0,8)|0})),
 I:s.I.slice(0,6).map(r=>({id:r[0],x:r[1]/40,z:r[2]/40,k:num(r[3],1,3)|0})),B:s.B.slice(0,10).map(r=>({id:r[0],x:r[1]/40,z:r[2]/40,ox:r[3]/40,oz:r[4]/40,t:r[5]/100,tc:c(r[6])}))}};
export const readIn=v=>({x:num(v[0],-1,1),z:num(v[1],-1,1),a:num(v[2],-7,7),f:v[3]?1:0,n:num(v[4],0,1e9)|0});
