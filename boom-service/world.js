// Boom Service rules: cloches, chain reactions, upgrades, trolleys, checkout, rounds and bots. No drawing in here.
import {num,cents,wrap} from '../shared/util.js';
import {BaseWorld} from '../shared/world.js';
import {FLOORS,FUSE,FIRE,EDGE,dims,spawns,solid,belt,reach,spiral,walk,speed,facing} from './grid.js';
export const ROUNDS=4,TIME=85,CHECK=32,WIN=3;
const{min,max,hypot,random,floor,round,abs,atan2,sin,cos,sign,PI}=Math,R=(a,b)=>a+random()*(b-a),NO={x:0,z:0,n:0},DIR=[[1,0],[-1,0],[0,1],[0,-1]];
/* Upgrades: 0 another cloche, 1 bigger blast, 2 skates, 3 kicking boots, 4 pillow */
const DROP=[0,0,0,1,1,1,2,2,3,4];
export class World extends BaseWorld{
 constructor(){super();Object.assign(this,{ph:'lobby',pt:0,round:0,fi:0,W:13,H:11,C:new Uint8Array(143),B:[],X:[],I:[],F:[],si:0,over:0});this.floor(floor(random()*4))}
 floor(i,n=this.P.length){this.fi=i;[this.W,this.H]=dims(this.demo?8:n);const{W,H}=this;this.C=new Uint8Array(W*H);this.B=[];this.X=[];this.I=[];this.F=[];this.si=0;this.sp=null;this.over=0;for(let z=1;z<H;z+=2)for(let x=1;x<W;x+=2)this.C[z*W+x]=1;this.P.forEach((p,k)=>this.place(p,k));this.pack(i===3?.74:.68)}
 pack(k){const{W,H}=this,sp=spawns(W,H);for(let z=0;z<H;z++)for(let x=0;x<W;x++){const c=z*W+x;if(this.C[c]||belt(this,x,z)[0]||belt(this,x,z)[1]||random()>k)continue;if(sp.some(s=>abs(s[0]-x)+abs(s[1]-z)<2)||this.P.some(p=>!p.out&&abs(p.x-x)+abs(p.z-z)<2.2)||this.B.some(b=>hypot(b.x-x,b.z-z)<1)||this.I.some(i=>i.c===c))continue;this.C[c]=2}}
 add(o){const s=this.seat(o);if(!s)return null;const p={...s,x:0,z:0,vx:0,vz:0,h:0,n:-1,ko:0,got:0,i:{...NO},ai:{...NO,t:0,go:null}};this.P.push(p);this.place(p,this.P.length-1);return p}
 place(p,k){let[x,z]=spawns(this.W,this.H)[k&7];if(this.C[z*this.W+x])this.C[z*this.W+x]=0;Object.assign(p,{x,z,vx:0,vz:0,h:0,out:0,cd:0,safe:this.ph==='lobby'?1:0,max:1,rad:2,spd:0,kick:0,pil:0,ko:0,got:0});p.ai={...p.ai,t:R(0,.4),go:null}}
 start(){if(!this.P.length)return;for(const p of this.P)p.score=0;this.round=0;this.go()}
 go(){this.round++;this.floor((this.round-1)%4);this.ph='count';this.pt=3.4}
 next(){if(this.ph==='end'){if(this.round<ROUNDS)this.go();else{this.ph='over';this.pt=0;this.ev('w')}}else if(this.ph==='over')this.lobby()}
 lobby(){this.ph='lobby';this.pt=0;this.round=0;for(const p of this.P)p.score=0;this.floor(this.fi)}
 finish(){const L=this.P.filter(p=>!p.out);this.lw=L.length===1&&this.P.length>1?L[0].id:0;for(const p of this.P){p.got=p.ko+(p.id===this.lw?WIN:!p.out&&L.length>1?1:0);p.score+=p.got}this.ph='end';this.pt=14;this.ev('e',this.lw)}
 cell(p){return round(p.z)*this.W+round(p.x)}
 xy(c){return[c%this.W,floor(c/this.W)]}
 bombAt(x,z){return this.B.some(b=>!b.fly&&round(b.x)===x&&round(b.z)===z)}
 open(x,z,b){return!solid(this,x,z)&&!this.B.some(o=>o!==b&&!o.fly&&abs(o.x-x)<.9&&abs(o.z-z)<.9)}
 /* ---------- cloches ---------- */
 act(p){if(p.out){if(p.cd>0||this.ph!=='play')return;const w=this.W-1,h=this.H-1,d=p.x<=-EDGE+.01?[1,0]:p.x>=w+EDGE-.01?[-1,0]:p.z<=-EDGE+.01?[0,1]:[0,-1];let x=min(w,max(0,round(p.x))),z=min(h,max(0,round(p.z)));x+=d[0]*2;z+=d[1]*2;for(let k=0;k<5&&!this.open(x,z);k++){x+=d[0];z+=d[1]}if(!this.open(x,z))return;p.cd=4.5;this.B.push({id:this.uid++,o:p.id,x,z,t:FUSE,r:2,fly:.7,ox:p.x,oz:p.z,k:null,f:0,thr:1});this.ev('t',p.id);return}
  const x=round(p.x),z=round(p.z);if(this.B.filter(b=>b.o===p.id&&!b.thr).length>=p.max||this.bombAt(x,z)||solid(this,x,z))return;this.B.push({id:this.uid++,o:p.id,x,z,t:FUSE,r:p.rad,fly:0,ox:0,oz:0,k:this.fi===2?facing(p.h):null,f:0,thr:0});this.ev('d',p.id)}
 boom(b){if(b.dead)return;b.dead=1;const x=round(b.x),z=round(b.z);for(const c of reach(this,x,z,b.r)){if(this.C[c]===2){this.C[c]=0;if(random()<(this.fi===3?.85:.48))this.I.push({c,k:DROP[floor(random()*DROP.length)],a:.6});const[u,v]=this.xy(c);this.ev('s',u,v)}else this.I=this.I.filter(i=>i.c!==c||i.a>0);const o=this.X.find(q=>q.c===c);if(o){o.t=FIRE;o.o=b.o;o.thr=b.thr}else this.X.push({c,t:FIRE,o:b.o,thr:b.thr});for(const q of this.B)if(!q.dead&&!q.fly&&round(q.z)*this.W+round(q.x)===c)q.t=min(q.t,.07)}this.ev('b',x,z,b.r)}
 roll(b,dt){if(b.fly){b.fly=max(0,b.fly-dt);if(!b.fly){if(!this.open(b.x,b.z,b))b.dead=1;else this.ev('l',b.x,b.z)}return}b.t-=dt;
  if(b.n){const s=b.k?7:1.7;b.f+=s*dt;if(b.f>=1){[b.x,b.z]=b.n;b.f=0;b.n=null}else{b.x=b.c[0]+(b.n[0]-b.c[0])*b.f;b.z=b.c[1]+(b.n[1]-b.c[1])*b.f}}
  if(!b.n){const d=b.k||belt(this,b.x,b.z);if(d[0]||d[1]){const u=b.x+d[0],v=b.z+d[1];if(this.open(u,v,b)&&!this.P.some(p=>!p.out&&abs(p.x-u)<.7&&abs(p.z-v)<.7)){b.c=[b.x,b.z];b.n=[u,v];b.f=0}else b.k=null}}}
 hurt(p,x,crush){if(p.out||p.safe>0&&!crush)return;const live=this.ph==='play';if(!live){p.safe=1.6;this.ev('h',p.id);return}if(p.pil&&!crush){p.pil=0;p.safe=1.5;this.ev('h',p.id);return}
  p.out=1;p.cd=2;this.ev('k',p.id,x?.o||0,p.x,p.z);const q=x&&x.o!==p.id&&this.P.find(q=>q.id===x.o);if(q){q.ko++;if(q.out&&x.thr&&this.pt>CHECK)this.back(q)}
  const drop=[];for(let i=1;i<p.max;i++)drop.push(0);for(let i=2;i<p.rad;i++)drop.push(1);for(let i=0;i<p.spd;i++)drop.push(2);if(p.kick)drop.push(3);for(let i=0;i<3&&drop.length;i++){const k=drop.splice(floor(random()*drop.length),1)[0];for(let t=0;t<20;t++){const u=floor(random()*this.W),v=floor(random()*this.H),c=v*this.W+u;if(this.open(u,v)&&!this.I.some(i=>i.c===c)){this.I.push({c,k,a:.8});break}}}
  const e=[p.x,this.W-1-p.x,p.z,this.H-1-p.z],k=e.indexOf(min(...e));if(k===0)p.x=-EDGE;else if(k===1)p.x=this.W-1+EDGE;else if(k===2)p.z=-EDGE;else p.z=this.H-1+EDGE}
 /* A trolley hit checks you back in. */
 back(p){let b=null,bd=99;for(let z=0;z<this.H;z++)for(let x=0;x<this.W;x++){const d=hypot(x-p.x,z-p.z);if(d<bd&&this.open(x,z)&&!this.X.some(q=>q.c===z*this.W+x)){bd=d;b=[x,z]}}if(!b)return;Object.assign(p,{x:b[0],z:b[1],out:0,safe:2.5,max:1,rad:2,spd:0,kick:0,pil:0,cd:0});this.ev('r',p.id)}
 /* ---------- bots ---------- */
 /* The cell where a sliding or carried cloche will go off. */
 ends(b){let x=round(b.x),z=round(b.z);for(let n=floor(b.t*(b.k?7:1.7));n>0;n--){const d=b.k||belt(this,x,z);if(!d[0]&&!d[1]||!this.open(x+d[0],z+d[1],b))break;x+=d[0];z+=d[1]}return{x,z}}
 danger(extra){const N=this.W*this.H,D=new Float32Array(N).fill(99),L=this.B.filter(b=>!b.dead).map(b=>({...this.ends(b),r:b.r,t:max(0,b.t)+b.fly}));if(extra)L.push({...this.ends(extra),r:extra.r,t:extra.t});const Z=L.map(b=>reach(this,b.x,b.z,b.r));for(let g=0,ch=1;ch&&g<6;g++){ch=0;L.forEach((b,i)=>L.forEach((o,j)=>{if(o.t>b.t+.08&&Z[i].includes(o.z*this.W+o.x)){o.t=b.t+.07;ch=1}}))}
  L.forEach((b,i)=>{for(const c of Z[i])D[c]=min(D[c],b.t)});for(const x of this.X)D[x.c]=0;const K=new Uint8Array(N);for(const f of this.F){D[f.c]=min(D[f.c],f.t);K[f.c]=1}if(this.ph==='play'&&this.pt<CHECK+2&&this.sp){const per=this.per;for(let i=0;i<18&&this.si+i<this.sp.length;i++){const c=this.sp[this.si+i];K[c]=1;D[c]=min(D[c],max(0,this.pt-CHECK)+.75+i*per)}}return{D,K}}
 paths(p,{D,K},pad){const N=this.W*this.H,T=new Float32Array(N).fill(99),V=new Int16Array(N).fill(-1),s=this.cell(p),Q=[s],dt=1/speed(p);T[s]=0;for(let i=0;i<Q.length;i++){const c=Q[i],[x,z]=this.xy(c);for(const[a,b]of DIR){const u=x+a,v=z+b;if(!this.open(u,v))continue;const n=v*this.W+u,t=T[c]+dt;if(T[n]<99)continue;if(t>D[n]-pad&&(K[n]||t<D[n]+FIRE+.1))continue;T[n]=t;V[n]=c;Q.push(n)}}return{T,V,Q}}
 think(p,dt){const a=p.ai;if(p.out){if((a.t-=dt)<=0){a.t=.4;let b=null,bd=99;for(const q of this.P)if(!q.out){const d=min(q.x,this.W-1-q.x,q.z,this.H-1-q.z)+hypot(q.x-p.x,q.z-p.z)*.3;if(d<bd){bd=d;b=q}}a.to=b}const q=a.to;if(!q){a.x=a.z=0;return a}const sx=abs(p.x+EDGE)<.02||abs(p.x-(this.W-1+EDGE))<.02,d=sx?q.z-p.z:q.x-p.x;a.x=sx?0:sign(d)*min(1,abs(d));a.z=sx?sign(d)*min(1,abs(d)):0;if(abs(d)<.5&&p.cd<=0&&random()<dt*2)a.n++;return a}
  if((a.t-=dt)<=0||a.go===this.cell(p)&&a.go!==a.end){a.t=R(.1,.22);const c=this.cell(p),dg=this.dg??=this.danger(),pad=a.pad??=R(.14,.3),{T,V,Q}=this.paths(p,dg,pad);let best=-1,bs=-1e9;
   if(dg.D[c]<99){for(const n of Q){const s=(dg.D[n]>98?60:dg.D[n]*3)-T[n]*8+random();if(s>bs){bs=s;best=n}}}
   else{const E=this.P.filter(q=>q!==p&&!q.out),late=this.ph==='play'&&this.pt<CHECK+8,can=this.B.filter(b=>b.o===p.id).length<p.max;
    for(const n of Q){if(dg.D[n]<99||T[n]>4)continue;const[x,z]=this.xy(n),it=this.I.some(i=>i.c===n)?7:0;let k=0,e=0;if(can){for(const h of reach(this,x,z,p.rad)){if(this.C[h]===2)k++;for(const q of E)if(this.cell(q)===h)e+=2}}let near=9;for(const q of E)near=min(near,abs(q.x-x)+abs(q.z-z));const s=(it+k*1.5+e*2.4+(late?0:.6/(near+1)))/(T[n]+.8)-(late?hypot(x-(this.W-1)/2,z-(this.H-1)/2)*.35:0)+(n===a.end?.25:0)+random()*.12;if(s>bs){bs=s;best=n}
     }
    if(best===c&&can&&!this.bombAt(...this.xy(c))){const[x,z]=this.xy(c);let use=0;for(const h of reach(this,x,z,p.rad))if(this.C[h]===2||E.some(q=>this.cell(q)===h))use=1;if(use){const d2=this.danger({x,z,r:p.rad,t:FUSE,k:this.fi===2?facing(p.h):null}),q=this.paths(p,d2,pad+.12);if(q.Q.some(n=>d2.D[n]>98&&q.T[n]<FUSE-.5)){a.n++;a.t=.06}}}}
   if(best>=0){let n=best;while(V[n]>=0&&V[n]!==c)n=V[n];a.go=n;a.end=best}else a.go=a.end=c}
  const[x,z]=this.xy(a.go??this.cell(p)),dx=x-p.x,dz=z-p.z,d=hypot(dx,dz),m=d<.05?0:1;a.x=m*dx/(d||1);a.z=m*dz/(d||1);return a}
 /* ---------- one tick ---------- */
 step(dt){this.t+=dt;this.trimEvents();this.dg=null;const was=this.pt;
  if(this.pt>0&&(this.pt-=dt)<=0){this.pt=0;if(this.ph==='count'){this.ph='play';this.pt=TIME;this.ev('g')}else if(this.ph==='play')return this.finish();else if(this.ph==='end')return this.next()}
  if(this.ph==='count'||this.ph==='over'){for(const p of this.P)p.n=(p.bot?p.ai:p.i).n;return}
  const play=this.ph==='play';if(this.ph==='end'){for(const p of this.P)p.n=(p.bot?p.ai:p.i).n}
  else for(const p of this.P){p.safe=max(0,p.safe-dt);const i=p.bot||this.demo?this.think(p,dt):p.i;if(p.n<0)p.n=i.n;const h=walk(p,i,dt,this);if(!Number.isFinite(p.x+p.z+p.h))this.place(p,0);if(h.b&&p.kick&&!h.b.n&&!h.b.k){h.b.k=h.d;this.ev('q',p.id)}if(i.n!==p.n){p.n=i.n;this.act(p)}
   if(!p.out){const c=this.cell(p),k=this.I.findIndex(i=>i.c===c);if(k>=0){const it=this.I.splice(k,1)[0].k;if(it===0)p.max=min(7,p.max+1);if(it===1)p.rad=min(9,p.rad+1);if(it===2)p.spd=min(5,p.spd+1);if(it===3)p.kick=1;if(it===4)p.pil=1;this.ev('p',p.id,it)}}}
  for(const i of this.I)i.a=max(0,i.a-dt);
  for(const b of this.B)this.roll(b,dt);for(const b of this.B)if(b.t<=0&&!b.fly)this.boom(b);this.B=this.B.filter(b=>!b.dead);
  for(const x of this.X){x.t-=dt;if(x.t>.08)for(const p of this.P)if(!p.out&&this.cell(p)===x.c)this.hurt(p,x)}this.X=this.X.filter(x=>x.t>0);
  /* Checkout: trunks come down from the edge inwards. */
  if(play&&this.pt<=CHECK){if(was>CHECK||!this.sp){this.sp=spiral(this.W,this.H);this.si=0;this.nt=0;this.per=(CHECK-3)/this.sp.length;this.ev('c')}for(this.nt-=dt;this.nt<=0&&this.si<this.sp.length-1;this.nt+=this.per)this.F.push({c:this.sp[this.si++],t:.75})}else if(play&&this.pt<CHECK+2&&!this.sp){this.sp=spiral(this.W,this.H);this.per=(CHECK-3)/this.sp.length}
  for(const f of this.F){f.t-=dt;if(f.t<=0){const[x,z]=this.xy(f.c);this.I=this.I.filter(i=>i.c!==f.c);for(const b of this.B)if(!b.fly&&round(b.x)===x&&round(b.z)===z)b.dead=1;for(const p of this.P)if(!p.out&&(this.cell(p)===f.c||abs(p.x-x)<.62&&abs(p.z-z)<.62))this.hurt(p,null,1);if(this.C[f.c]!==1){this.C[f.c]=3;this.ev('f',x,z)}}}this.F=this.F.filter(f=>f.t>0);this.B=this.B.filter(b=>!b.dead);
  if(play){const n=this.P.filter(p=>!p.out).length;if(n<=(this.P.length>1?1:0)){if((this.over+=dt)>1.3)this.finish()}else this.over=0}
  else if(this.ph==='lobby'){let n=0;for(const c of this.C)n+=c===2;if(n<this.W*this.H*.12)this.pack(.6);if(this.demo&&this.t>60){this.t=0;for(const e of this.E)e.t=0;this.floor((this.fi+1)%4)}}}
 snap(q){const C=x=>Math.round(x*100);return{q,t:Math.round(this.t*1000),h:[this.ph,cents(this.pt),this.round,this.fi,this.W,this.H,this.lw||0],C:this.C.join(''),
  M:this.P.map(p=>[p.k,p.nm,p.co,p.ha,p.bot?1:0]),P:this.P.map(p=>[p.id,C(p.x),C(p.z),C(p.vx),C(p.vz),C(wrap(p.h)),p.out,C(p.cd),p.safe>0?1:0,p.max,p.rad,p.spd,p.kick,p.pil,p.ko,p.got,p.score]),
  B:this.B.map(b=>[b.id,C(b.x),C(b.z),C(b.t),b.r,C(b.fly),C(b.ox),C(b.oz)]),X:this.X.flatMap(x=>[x.c,C(x.t)]),I:this.I.flatMap(i=>[i.c,i.k]),F:this.F.flatMap(f=>[f.c,C(f.t)]),E:this.E.map(e=>[...e])}}
}
const pairs=(a,f)=>{const o=[];for(let i=0;i+1<a.length&&i<500;i+=2)o.push(f(a[i],a[i+1]));return o};
export const unpack=s=>{const W=num(s.h[4],5,17)|0,H=num(s.h[5],5,13)|0,N=W*H,c=v=>num(v,0,N-1)|0,C=new Uint8Array(N);for(let i=0;i<N;i++)C[i]=s.C.charCodeAt(i)-48&3;return{t:s.t/1000,ph:s.h[0],pt:s.h[1]/100,r:s.h[2]|0,fi:num(s.h[3],0,3)|0,W,H,lw:s.h[6],C,E:s.E,
 P:s.P.slice(0,8).map((r,i)=>({id:r[0],x:r[1]/100,z:r[2]/100,vx:r[3]/100,vz:r[4]/100,h:r[5]/100,out:r[6]?1:0,cd:r[7]/100,safe:r[8],max:r[9]|0,rad:r[10]|0,spd:num(r[11],0,5)|0,kick:r[12],pil:r[13],ko:r[14]|0,got:r[15]|0,score:r[16]|0,k:s.M[i][0],nm:String(s.M[i][1]).slice(0,12),co:s.M[i][2]&7,ha:s.M[i][3]&3,bot:s.M[i][4]})),
 B:s.B.slice(0,80).map(b=>({id:b[0],x:b[1]/100,z:b[2]/100,t:b[3]/100,r:num(b[4],0,9)|0,fly:b[5]/100,ox:b[6]/100,oz:b[7]/100})),X:pairs(s.X,(a,b)=>({c:c(a),t:b/100})),I:pairs(s.I,(a,b)=>({c:c(a),k:num(b,0,4)|0})),F:pairs(s.F,(a,b)=>({c:c(a),t:b/100}))}};
export const readIn=v=>({x:num(v[0],-1,1),z:num(v[1],-1,1),n:num(v[2],0,1e9)|0});
