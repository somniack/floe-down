// Floe Down rules: ice, penguins, pickups, snowballs and bots. No drawing in here.
import {clamp,lerp,num,angLerp,MAXP} from '../shared/util.js';
import {BaseWorld} from '../shared/world.js';
const{sin,cos,hypot,min,max,abs,PI,floor,round,exp,atan2,random}=Math;
export const WIN=10;
/* ---------- ice layout: hex tiles in rings from the centre ---------- */
export const TILES=(()=>{const o=[[0,0]];const D=[[1,0],[0,1],[-1,1],[-1,0],[0,-1],[1,-1]];
 for(let r=1;r<=6;r++){let q=0,s=-r;for(let k=0;k<6;k++)for(let j=0;j<r;j++){o.push([q,s]);q+=D[k][0];s+=D[k][1]}}
 return o.map(([q,s])=>({q,s,x:1.732*(q+s/2),z:1.5*s}))})();
const TKEY=new Map(TILES.map((t,i)=>[t.q+','+t.s,i]));
const tileAt=(x,z)=>{const s=z/1.5,q=x/1.732-s/2,y=-q-s;let a=round(q),b=round(s),c=round(y);const da=abs(a-q),db=abs(b-s),dc=abs(c-y);
 if(da>db&&da>dc)a=-b-c;else if(db>dc)b=-a-c;const i=TKEY.get((a+0)+','+(b+0));return i===undefined?-1:i};
const ringsFor=n=>n<=3?4:n<=5?5:6,countFor=r=>1+3*r*(r+1);export const radiusOf=n=>n<=61?8.2:n<=91?9.8:11.4;

/* ---------- movement, shared by the host and by client prediction ---------- */
export function stepMove(p,i,dt){
 p.cd=max(0,p.cd-dt);p.stun=max(0,p.stun-dt);
 let m=hypot(i.x,i.z),ix=i.x,iz=i.z;if(m>1){ix/=m;iz/=m;m=1}
 if(p.n!==i.n){const first=p.n<0;p.n=i.n;
  if(!first&&p.cd<=0){const c=clamp(i.lc,0,1),pw=(6+6.5*c)*(p.hot?1.35:1);if(m>.2)p.h=atan2(ix,iz);
   p.vx=p.vx*.3+sin(p.h)*pw;p.vz=p.vz*.3+cos(p.h)*pw;p.slide=.35+.45*c;p.cd=.3;p.dashed=1}}
 if(p.slide>0){p.slide-=dt;const k=exp(-1.7*dt);p.vx=(p.vx+ix*5*dt)*k;p.vz=(p.vz+iz*5*dt)*k}
 else{const v=i.b?2.3:5.4,tx=ix*v,tz=iz*v,dx=tx-p.vx,dz=tz-p.vz,d=hypot(dx,dz),a=(p.stun>0?11:m>.1?18:9)*dt;
  if(d>0){const k=min(1,a/d);p.vx+=dx*k;p.vz+=dz*k}
  if(m>.15)p.h=angLerp(p.h,atan2(ix,iz),1-exp(-14*dt))}
 p.x+=p.vx*dt;p.z+=p.vz*dt}

/* ---------- the authoritative game, run by whoever hosts ---------- */
export class World extends BaseWorld{
 constructor(){super();this.ph='lobby';this.pt=0;this.round=0;this.S=[];this.U=[];this.win=0;this.ice(61)}
 ice(n){this.tiles=Array.from({length:n},()=>({s:0,t:0}));this.R=radiusOf(n)}
 add(o){const s=this.seat(o);if(!s)return null;
  const p={...s,x:0,z:0,y:0,vx:0,vz:0,h:0,st:0,ft:0,off:0,slide:0,stun:0,cd:0,n:-1,big:0,hot:0,size:1,hit:0,hitT:-9,a:0,i:{x:0,z:0,b:0,n:0,c:0,lc:0},ai:{t:0,d:0,g:0,w:0,rel:.5}};
  this.P.push(p);if(this.ph==='lobby')this.spawn(p);else{p.st=2;p.a=random()*6.28;this.swim(p,0)}return p}
 reset(p){Object.assign(p,{vx:0,vz:0,y:0,st:0,ft:0,off:0,slide:0,stun:0,cd:.2,big:0,hot:0,size:1,hit:0,hitT:-9})}
 spawn(p){this.reset(p);const a=random()*6.28,r=random()*4;p.x=cos(a)*r;p.z=sin(a)*r;p.y=2.5}
 start(){if(this.ph==='lobby'||this.ph==='over'){this.P.forEach(p=>p.score=0);this.round=0}
  this.round++;this.ice(countFor(ringsFor(this.P.length)));this.S=[];this.U=[];this.win=0;this.ph='count';this.pt=3;this.nextCrack=3;this.nextPup=4;this.pl=0;
  const n=this.P.length,o=random()*6;this.P.forEach((p,i)=>{this.reset(p);const a=o+i/n*6.283;p.x=cos(a)*this.R*.55;p.z=sin(a)*this.R*.55;p.h=atan2(-p.x,-p.z)})}
 lobby(){this.ph='lobby';this.ice(61);this.S=[];this.U=[];this.P.forEach(p=>{p.score=0;this.spawn(p)})}
 solid(x,z){const i=tileAt(x,z);return i>=0&&i<this.tiles.length&&this.tiles[i].s<2}
 crack(i){const t=this.tiles[i];if(t&&t.s===0){t.s=1;t.t=1.6;this.ev('c',TILES[i].x,TILES[i].z)}}
 swim(p,dt){const r=this.R+2.1,s=(p.i.x*-sin(p.a)+p.i.z*cos(p.a));p.a+=clamp(s,-1,1)*5.5/r*dt;p.x=cos(p.a)*r;p.z=sin(p.a)*r;p.y=0;p.h=atan2(-p.x,-p.z);p.vx=p.vz=0;p.cd=max(0,p.cd-dt);
  if(p.n!==p.i.n){const f=p.n<0;p.n=p.i.n;if(!f&&p.cd<=0&&this.ph==='play'){p.cd=1.3;const v=6+10*clamp(p.i.lc,0,1);this.S.push({id:this.uid++,o:p.id,x:p.x,z:p.z,y:1.2,vx:sin(p.h)*v,vz:cos(p.h)*v,vy:6})}}}
 think(p,dt){const a=p.ai,i=p.i;a.t-=dt;
  if(p.st===2){if(a.t<=0){a.t=1.6+random()*2;a.d=random()*2-1;i.lc=random()*.8;i.n++}i.x=-sin(p.a)*a.d;i.z=cos(p.a)*a.d;return}
  if(p.st)return;
  const look=.7,ax=p.x+p.vx*look,az=p.z+p.vz*look,ti=tileAt(p.x,p.z),danger=!this.solid(ax,az)||(ti>=0&&this.tiles[ti]?.s===1);
  if(danger){let b=null,bd=1e9;for(let k=0;k<this.tiles.length;k++)if(!this.tiles[k].s){const q=TILES[k],d=hypot(q.x-p.x,q.z-p.z)+hypot(q.x,q.z)*.35;if(d>.6&&d<bd){bd=d;b=q}}
   if(b){const d=hypot(b.x-p.x,b.z-p.z)||1;i.x=(b.x-p.x)/d;i.z=(b.z-p.z)/d;if(i.b){i.b=0;i.c=0}
    if(!this.solid(p.x+i.x*1.3,p.z+i.z*1.3)&&d>2&&d<6&&p.cd<=0){i.lc=.35;i.n++}else if(p.vx*i.x+p.vz*i.z<-4.5&&p.cd<=0&&a.sv!==p.hitT){a.sv=p.hitT;if(random()<.6){i.lc=.3;i.n++}}}return}
  if(a.t<=0){a.t=.8+random()*1.6;const al=this.P.filter(q=>q!==p&&!q.st);a.g=al.length?al.sort((u,v)=>hypot(u.x-p.x,u.z-p.z)-hypot(v.x-p.x,v.z-p.z))[random()<.7?0:floor(random()*al.length)].id:0;a.w=random()*6.28;a.lazy=random()<(this.ph==='lobby'?.65:.4);a.rel=.25+random()*.6}
  const pu=this.U.find(u=>hypot(u.x-p.x,u.z-p.z)<4),g=this.P.find(q=>q.id===a.g&&!q.st);let tx,tz;
  if(pu){tx=pu.x-p.x;tz=pu.z-p.z}else if(g&&!a.lazy){tx=g.x+g.vx*.3-p.x;tz=g.z+g.vz*.3-p.z}else{tx=cos(a.w)-p.x*.12;tz=sin(a.w)-p.z*.12}
  const d=hypot(tx,tz)||1;i.x=tx/d*.85;i.z=tz/d*.85;
  if(g&&!a.lazy&&!pu&&d<5.5&&!p.stun&&p.cd<=0)i.b=1;
  if(i.b){i.c=min(1,i.c+dt/.8);if(i.c>=a.rel){i.lc=i.c;i.c=0;i.b=0;i.n++;a.rel=.25+random()*.6;a.lazy=random()<.4}}}
 step(dt){this.t+=dt;const play=this.ph==='play',lob=this.ph==='lobby';
  this.trimEvents();
  if(this.pt>0){this.pt-=dt;if(this.pt<=0){this.pt=0;if(this.ph==='count')this.ph='play';else if(this.ph==='end'){const s=[...this.P].sort((a,b)=>b.score-a.score);if(s[0]&&s[0].score>=WIN&&s[0].score>(s[1]?.score??-1)){this.ph='over';this.win=s[0].id}else this.start()}}}
  if(this.ph==='count'){for(const p of this.P)p.n=p.i.n;return}
  if(play)this.pl+=dt;
  if(play){this.nextCrack-=dt;if(this.nextCrack<=0){const N=this.tiles.length;this.nextCrack=(this.pl<20?72:46)/N*(.7+random()*.6);let b=-1,bs=-1;this.tiles.forEach((t,i)=>{if(!t.s){const s=hypot(TILES[i].x,TILES[i].z)+random()*4.5;if(s>bs){bs=s;b=i}}});if(b>=0)this.crack(b)}
   this.nextPup-=dt;if(this.nextPup<=0){this.nextPup=5+random()*3;const f=this.tiles.map((t,i)=>i).filter(i=>!this.tiles[i].s&&!this.U.some(u=>u.i===i));if(f.length>4&&this.U.length<3){const i=f[floor(random()*f.length)];this.U.push({id:this.uid++,i,k:floor(random()*3),x:TILES[i].x,z:TILES[i].z})}}}
  for(const t of this.tiles)if(t.s===1&&(t.t-=dt)<=0)t.s=2;
  this.U=this.U.filter(u=>this.tiles[u.i]?.s!==2);
  const live=[];
  for(const p of this.P){if(p.bot)this.think(p,dt);p.dashed=0;p.big=max(0,p.big-dt);p.hot=max(0,p.hot-dt);p.size=lerp(p.size,p.big>0?1.5:1,1-exp(-8*dt));
   if(p.st===0){stepMove(p,p.i,dt);if(p.dashed)this.ev('d',p.x,p.z);if(p.y>0)p.y=max(0,p.y-7*dt);
    if(p.y<=0&&!this.solid(p.x,p.z)){p.off+=dt;if(p.off>.09){p.st=1;p.ft=0}}else p.off=0;
    if(!p.st)live.push(p)}
   else if(p.st===1){p.ft+=dt;p.x+=p.vx*dt*.8;p.z+=p.vz*dt*.8;const y0=p.y;p.y=1.2*p.ft-9*p.ft*p.ft;
    if(y0>-1.1&&p.y<=-1.1){this.ev('s',p.x,p.z);const by=this.t-p.hitT<4.5?this.P.find(q=>q.id===p.hit):null;if(play){this.ev('k',by?by.id:0,p.id);if(by)by.score++}}
    if(p.ft>1){if(lob||this.ph==='over')this.spawn(p);else{p.st=2;p.a=atan2(p.z,p.x);p.cd=.6;p.n=p.i.n;this.swim(p,0)}}}
   else this.swim(p,dt)}
  for(let a=0;a<live.length;a++)for(let b=a+1;b<live.length;b++){const p=live[a],q=live[b],dx=q.x-p.x,dz=q.z-p.z,d=hypot(dx,dz)||.01,rr=.58*(p.size+q.size);if(d>=rr||p.y>1||q.y>1)continue;
   const nx=dx/d,nz=dz/d,mp=p.size**2.4,mq=q.size**2.4,ov=rr-d;p.x-=nx*ov*mq/(mp+mq);p.z-=nz*ov*mq/(mp+mq);q.x+=nx*ov*mp/(mp+mq);q.z+=nz*ov*mp/(mp+mq);
   const rv=(p.vx-q.vx)*nx+(p.vz-q.vz)*nz;if(rv<=0)continue;
   const ps=p.vx*nx+p.vz*nz,qs=-(q.vx*nx+q.vz*nz),J=1.45*rv/(1/mp+1/mq),fp=p.slide>0&&ps>qs?1.2:1,fq=q.slide>0&&qs>ps?1.2:1;
   q.vx+=nx*J/mq*fp;q.vz+=nz*J/mq*fp;p.vx-=nx*J/mp*fq;p.vz-=nz*J/mp*fq;
   if(rv>2.5){if(ps>1){q.hit=p.id;q.hitT=this.t}if(qs>1){p.hit=q.id;p.hitT=this.t}
    if(fp>1){q.stun=.45;q.slide=0;p.slide*=.4}if(fq>1){p.stun=.45;p.slide=0;q.slide*=.4}
    this.ev('b',p.x+dx/2,p.z+dz/2,rv);if(rv>11&&play){const v=ps>qs?q:p,k=tileAt(v.x,v.z);if(k>=0)this.crack(k)}}}
  for(const u of [...this.U]){const p=live.find(p=>hypot(p.x-u.x,p.z-u.z)<.95*p.size);if(!p)continue;this.U=this.U.filter(w=>w!==u);this.ev('p',u.x,u.z,u.k);
   if(u.k===0)p.big=8;else if(u.k===1)p.hot=8;else{this.ev('x',u.x,u.z);for(const q of live)if(q!==p){const dx=q.x-u.x,dz=q.z-u.z,d=hypot(dx,dz)||1;if(d<6.5){const f=(15-d*1.3)/q.size;q.vx+=dx/d*f;q.vz+=dz/d*f;q.stun=.6;q.slide=0;q.hit=p.id;q.hitT=this.t}}}}
  this.S=this.S.filter(s=>{s.x+=s.vx*dt;s.z+=s.vz*dt;s.vy-=11*dt;s.y+=s.vy*dt;
   const p=s.y<1.7&&live.find(p=>hypot(p.x-s.x,p.z-s.z)<.85*p.size);
   if(p){const v=hypot(s.vx,s.vz)||1;p.vx+=s.vx/v*8/p.size;p.vz+=s.vz/v*8/p.size;p.stun=.4;p.slide=0;p.hit=s.o;p.hitT=this.t;this.ev('h',s.x,s.z);return false}
   if(s.y<=0){this.ev('h',s.x,s.z);return false}return true});
  if(play){const al=this.P.filter(p=>p.st===0);if(al.length<=1&&(this.P.length>1||!al.length)){const w=al[0];if(w)w.score+=3;this.win=w?w.id:0;this.ph='end';this.pt=3.8;this.ev('w',this.win)}}}
 row(p){const r=v=>round(v*100);return[p.id,r(p.x),r(p.z),r(p.y),r(p.vx),r(p.vz),r(atan2(sin(p.h),cos(p.h))),p.st,r(p.size),r(p.i.b?p.i.c:0),p.score,(p.slide>0?1:0)|(p.stun>0?2:0)|(p.hot>0?4:0),p.co,p.ha,p.bot?1:0]}
 snap(q){return{q,t:round(this.t*1000),ph:this.ph,pt:round(this.pt*100),r:this.round,w:this.win,ti:this.tiles.map(t=>t.s).join(''),P:this.P.map(p=>this.row(p)),M:this.P.map(p=>[p.k,p.nm]),S:this.S.map(s=>[s.id,round(s.x*100),round(s.z*100),round(s.y*100)]),U:this.U.map(u=>[u.id,u.k,round(u.x*100),round(u.z*100)]),E:this.E.map(e=>[...e])}}
}
export const unpack=s=>({t:s.t/1000,ph:s.ph,pt:s.pt/100,r:s.r,w:s.w,ti:String(s.ti).slice(0,127),
 P:s.P.slice(0,MAXP).map((r,i)=>({id:r[0],x:r[1]/100,z:r[2]/100,y:r[3]/100,vx:r[4]/100,vz:r[5]/100,h:r[6]/100,st:r[7],size:r[8]/100,c:r[9]/100,score:r[10]|0,slide:r[11]&1,stun:r[11]&2,hot:r[11]&4,co:(r[12]|0)&7,ha:(r[13]|0)&3,bot:r[14],k:s.M[i][0],nm:String(s.M[i][1]).slice(0,12)})),
 S:s.S.map(r=>({id:r[0],x:r[1]/100,z:r[2]/100,y:r[3]/100})),U:s.U.map(r=>({id:r[0],k:r[1]%3,x:r[2]/100,z:r[3]/100})),E:s.E});

