// Goal Diggers rules: dribbling, kicks, tackles, tunnels, goals, worms and bots. No drawing in here.
import {num,cents,wrap,MAXP} from '../shared/util.js';
import {BaseWorld} from '../shared/world.js';
import {HX,HZ,GW,GH,BR,BODY,GR,PITCHES,roll,run,jet} from './burrow.js';
export const ROUNDS=3,TIME=90,LAST=20,TEAM=[3,1],DIG=1.7,FULL=.75;
const{min,max,hypot,random,floor,sin,cos,atan2,PI,abs,sign}=Math,R=(a,b)=>a+random()*(b-a),NO={x:0,z:0,b:0,d:0,n:0};
export class World extends BaseWorld{
 constructor(){super();Object.assign(this,{ph:'lobby',pt:0,round:0,fi:0,st:0,sc:[0,0],tot:[0,0],B:null,own:0,last:0,lt:-1,I:[],H:[],it:6,gt:0,fz:0});this.pitch(floor(random()*3))}
 pitch(i){this.fi=i;this.sc=[0,0];this.H=[];this.I=[];this.it=5;this.st=this.t;this.gt=0;this.kick0()}
 /* ---------- people ---------- */
 size(m){return this.P.filter(p=>p.tm===m).length}
 add(o){const s=this.seat(o);if(!s)return null;const p={...s,tm:this.size(0)<=this.size(1)?0:1,x:0,z:0,vx:0,vz:0,h:0,n:-1,i:{...NO},ai:{...NO,t:0},stun:0,dig:0,dt:0,en:1,sl:0,scd:0,ch:0,was:0,nk:0,pw:0,pt:0,goals:0,saves:0,tk:0};this.P.push(p);this.place(p);return p}
 remove(id){if(this.own===id)this.own=0;super.remove(id)}
 swap(p){if(this.ph==='lobby'){p.tm=1-p.tm;this.place(p)}}
 /* Move bots across so the sides are level. Returns the difference that is left. */
 even(){let d;while(abs(d=this.size(0)-this.size(1))>1){const p=this.P.findLast(p=>p.bot&&p.tm===(d>0?0:1));if(!p)break;p.tm=1-p.tm;this.place(p)}return abs(d)}
 place(p){const s=p.tm?1:-1,j=this.P.filter(q=>q.tm===p.tm&&q.id<p.id).length;Object.assign(p,{x:s*[4.5,9,9,14][j%4],z:[0,-4,4,0][j%4]*(s),vx:0,vz:0,h:s>0?-PI/2:PI/2,stun:0,dig:0,en:1,sl:0,ch:0,nk:0,was:0})}
 kick0(){this.B={x:0,y:this.ph==='lobby'?BR:4,z:PITCHES[this.fi].gnomes.length||PITCHES[this.fi].jets?3*(random()<.5?-1:1):0,vx:0,vy:0,vz:0,fire:0};this.own=0;this.last=0;this.lt=-1;this.fz=this.ph==='lobby'?0:.7;for(const p of this.P)this.place(p)}
 start(){if(this.P.length<2)return;for(const p of this.P)p.goals=p.saves=p.tk=0;this.tot=[0,0];this.round=0;this.go()}
 go(){this.round++;this.ph='count';this.pt=3.4;this.pitch(this.round-1);for(const p of this.P){p.pw=0;p.pt=0}}
 next(){if(this.ph==='end'){if(this.round<ROUNDS)this.go();else{this.ph='over';this.pt=0;this.ev('w')}}else if(this.ph==='over')this.lobby()}
 lobby(){this.ph='lobby';this.pt=0;this.round=0;this.tot=[0,0];this.pitch(this.fi)}
 finish(){this.ph='end';this.pt=15;this.tot=this.tot.map((v,i)=>v+this.sc[i]);this.ev('e')}
 goal(tm){const s=this.P.find(p=>p.id===this.last),own=s&&s.tm!==tm,n=this.ph==='play'&&this.pt<=LAST?2:1;this.gt=2.6;this.own=0;this.ev('G',tm,s?s.id:0,own?1:0,n);if(this.ph==='play'){this.sc[tm]+=n;if(s&&!own)s.goals+=n}}
 /* ---------- on the ball ---------- */
 touch(p){this.last=p.id;this.lt=p.tm}
 free(vx,vy,vz){this.own=0;Object.assign(this.B,{vx,vy,vz})}
 shoot(p,k){const b=this.B,gx=p.tm?-HX:HX,boot=p.pw===1;let a=p.h,best=9;/* A nearly straight shot goes straight; a soft one finds a team mate. */
  const try0=(x,z,w)=>{const t=atan2(x-p.x,z-p.z),d=abs(wrap(t-p.h));if(d<w&&d<best){best=d;a=t}},gd=hypot(gx-p.x,p.z);if(k>.25||gd<8)try0(gx,max(1.0-GW,min(GW-1.0,p.z+(gx-p.x)/(sin(p.h)*sign(gx-p.x)>.2?sin(p.h):9e9*sign(gx-p.x))*cos(p.h))),.55);if(k<.6)for(const q of this.P)if(q!==p&&q.tm===p.tm&&!q.dig&&!q.stun)try0(q.x+q.vx*.35,q.z+q.vz*.35,.4);
  const v=boot?33:12.5+14.5*k;b.x=p.x+sin(a)*1.05;b.z=p.z+cos(a)*1.05;b.x=max(-HX,min(HX,b.x));b.y=max(b.y,BR);b.fire=boot?1.3:0;this.free(sin(a)*v,boot?2.6:1.2+k*5.2,cos(a)*v);p.nk=.3;p.ch=0;this.touch(p);if(boot){p.pw=0;p.pt=0}this.ev('k',p.id,b.x,b.z,k,boot?1:0)}
 bowl(q,x,z,f,st,p){if(q.stun>0||q.dig)return 0;const dx=q.x-x,dz=q.z-z,d=hypot(dx,dz)||1;if(q.pw===2){f*=.3;st*=.3}q.vx=dx/d*f;q.vz=dz/d*f;q.stun=st;q.ch=0;q.sl=0;if(this.own===q.id){this.free(dx/d*7+R(-2,2),5,dz/d*7+R(-2,2));q.nk=.5;if(p){p.tk++}}return 1}
 pop(p){p.dig=0;p.en=max(0,p.en);p.pop=.5;const b=this.B;this.H.push({id:this.uid++,x:p.x,z:p.z,t:9});if(this.H.length>9)this.H.shift();let n=0;for(const q of this.P)if(q.tm!==p.tm&&hypot(q.x-p.x,q.z-p.z)<1.75)n+=this.bowl(q,p.x,p.z,6,.8,p);
  if(hypot(b.x-p.x,b.z-p.z)<2&&b.y<2){const gx=p.tm?-1:1,a=p.h;b.y=max(b.y,1);this.free(sin(a)*9+gx*1.5,10.5,cos(a)*9);this.touch(p);p.nk=.15}this.ev('u',p.id,p.x,p.z,n)}
 act(p,i,dt){for(const k of['stun','sl','scd','nk','pop'])if(p[k]>0)p[k]=max(0,p[k]-dt);if(p.pt>0&&(p.pt-=dt)<=0){p.pt=0;p.pw=0}
  if(!p.dig)p.en=min(1,p.en+dt/3.4);const b=this.B,mine=this.own===p.id,edge=i.b&&!p.was;
  if(p.stun>0){p.ch=0;p.was=i.b;return}
  if(p.dig){p.dt+=dt;p.en-=dt/DIG;if(p.en<=0||!i.d&&p.dt>.22)this.pop(p);p.was=i.b;return}
  if(i.d&&!p.dgw&&p.en>.3&&!p.sl){p.dig=1;p.dt=0;p.ch=0;if(mine){this.own=0;p.nk=.4}this.ev('d',p.id)}p.dgw=i.d;
  if(mine){if(i.b){if(p.ch>0||edge)p.ch=min(1,(p.ch||.001)+dt/FULL)}else if(p.ch>0)this.shoot(p,p.ch)}
  else{p.ch=0;if(edge){const d=hypot(b.x-p.x,b.z-p.z);if(d<1.9&&b.y<2.2&&!this.own&&p.nk<=0){p.h=atan2(b.x-p.x,b.z-p.z)*0+p.h;this.shoot(p,.55)}else if(p.scd<=0){p.sl=.42;p.scd=1.1;p.vx=sin(p.h)*13;p.vz=cos(p.h)*13;this.ev('s',p.id)}}}p.was=i.b}
 contact(dt){const b=this.B,sp=hypot(b.vx,b.vz);b.fire=max(0,b.fire-dt);
  let o=this.P.find(p=>p.id===this.own);if(o&&(o.dig||o.stun>0||hypot(b.x-o.x,b.z-o.z)>1.9)){this.own=0;o=null}
  /* Take turns at being first to the ball, or the later team wins every tussle. */
  this.flip=!this.flip;for(const p of this.flip?this.P:[...this.P].reverse()){if(p.dig||p.stun>0||p.nk>0)continue;const d=hypot(b.x-p.x,b.z-p.z),r=BODY+BR+(p.pw===2?.5:.12);if(d>r||b.y>(p.pw===2?2.9:2))continue;
   if(o){if(p.tm!==o.tm&&d<hypot(b.x-o.x,b.z-o.z)-.12&&o.nk<=0){o.nk=.45;o.ch=0;o=p;this.own=p.id;this.touch(p);this.ev('t',p.id)}continue}
   if(b.fire>0){if(p.tm!==this.lt){this.bowl(p,b.x-b.vx*.05,b.z-b.vz*.05,9,.9);b.vx*=.8;b.vz*=.8}continue}
   /* A fully wound-up shot goes through people. */
   if(sp>24&&this.lt!==p.tm){this.bowl(p,b.x-b.vx*.05,b.z-b.vz*.05,7,.55);b.vx*=.86;b.vz*=.86;this.ev('x',p.id,this.last);continue}
   if(sp>20.5&&this.lt!==p.tm){const u=(b.x-p.x)/(d||1),v=(b.z-p.z)/(d||1),gs=p.tm?1:-1;if(b.vx*gs>8&&abs(p.x-gs*HX)<7){p.saves++;this.ev('y',p.id)}b.vx=u*sp*.35-gs*3;b.vz=v*sp*.4;b.vy=4.5;p.nk=.18;this.touch(p);return}
   if(b.y<1.45){o=p;this.own=p.id;this.touch(p)}else{const v=max(9,sp*.75);b.vx=sin(p.h)*v;b.vz=cos(p.h)*v;b.vy=2.5;p.nk=.25;this.touch(p);this.ev('k',p.id,b.x,b.z,.2,0);return}}
  if(o){const tx=o.x+sin(o.h)*1.02,tz=o.z+cos(o.h)*1.02;b.vx=(tx-b.x)*13+o.vx;b.vz=(tz-b.z)*13+o.vz;if(b.y>BR+.05)b.vy=min(b.vy,-3)}}
 /* ---------- bots ---------- */
 think(p,dt){const a=p.ai,b=this.B,s=p.tm?-1:1,gx=s*HX;a.d=a.d&&p.dig?1:0;a.t-=dt;if(p.stun>0||this.fz>0){a.x=a.z=a.b=0;return a}if(a.t<=0){a.t=R(.25,.6);a.r=random();a.j=R(-1,1);a.w=random()}
  const T=this.P.filter(q=>q.tm===p.tm),o=this.P.find(q=>q.id===this.own),bx=b.x+b.vx*.35,bz=b.z+b.vz*.35,rank=T.filter(q=>!q.stun).map(q=>[hypot(q.x-bx,q.z-bz)+(s*(q.x-bx)>0?2.5:0),q.id]).sort((x,y)=>x[0]-y[0]).findIndex(r=>r[1]===p.id),foes=this.P.filter(q=>q.tm!==p.tm&&!q.dig&&!q.stun);let x,z;
  if(o===p){const gd=hypot(gx-p.x,p.z),f=foes.filter(q=>s*(q.x-p.x)>-.5).map(q=>[hypot(q.x-p.x,q.z-p.z),q]).sort((x,y)=>x[0]-y[0])[0],aimz=a.j*2.7;x=gx-p.x;z=aimz-p.z;if(f&&f[0]<4){z+=(p.z>f[1].z?1:-1)*(5-f[0])*2.2;if(abs(p.z)>HZ-2)z=-p.z}
   if(p.ch>0){x=gx-p.x;z=aimz-p.z;if(a.mate){const q=T.find(q=>q.id===a.mate);if(q){x=q.x-p.x;z=q.z-p.z}}a.b=p.ch<min(.99,a.want)?1:0}
   else{a.b=0;const mates=T.filter(q=>q!==p&&!q.stun&&!q.dig&&s*(q.x-p.x)>-3&&hypot(q.x-p.x,q.z-p.z)<13&&!foes.some(e=>hypot(e.x-(p.x+q.x)/2,e.z-(p.z+q.z)/2)<1.8));if(gd<13&&a.r<.6||gd<6){a.b=1;a.want=R(.6,1.1);a.mate=0;a.r=1}else if(f&&f[0]<3.2&&mates.length&&a.r<.5){a.b=1;a.want=.25;a.mate=mates[floor(random()*mates.length)].id;a.r=1}else if(gd>24&&a.r<.12){a.b=1;a.want=.8;a.mate=0;a.r=1}}}
  else{a.b=0;const keep=T.length>2&&rank===T.length-1||T.length===2&&rank===1&&s*b.x<2;
   if(rank===0||rank<0){x=bx-p.x;z=bz-p.z;/* Get goal side of a loose ball before poking it. */if(!o&&s*(p.x-b.x)>.5&&hypot(x,z)<3){z+=(p.z>b.z?1:-1)*1.8;x-=s*1.4}
    if(o&&o.tm!==p.tm){const d=hypot(o.x-p.x,o.z-p.z);if(d<2.6&&p.scd<=0&&abs(wrap(atan2(o.x-p.x,o.z-p.z)-p.h))<.4&&random()<dt*1.3)a.b=1;if(d>3&&d<8&&p.en>.9&&random()<dt*.4)a.d=1}else if(!o&&b.y<2&&hypot(x,z)<1.7&&s*(gx-p.x)<13&&s*sin(p.h)>.5&&random()<dt*5)a.b=1;
    if(p.dig){const q=o||b;x=q.x+(q.vx||0)*.2-p.x;z=q.z+(q.vz||0)*.2-p.z;a.d=hypot(x,z)>1.1&&p.dt<1.6?1:0}}
   else if(keep){x=-gx+s*1.5-p.x;z=max(-GW+.6,min(GW-.6,b.z*.42+b.vz*.12))-p.z;if(hypot(b.x-p.x,b.z-p.z)<4.5&&s*b.x<-8&&!(o&&o.tm===p.tm)){x=b.x-p.x;z=b.z-p.z}}
   else{const side=((p.id+1)>>1)%2?1:-1,ours=o&&o.tm===p.tm;x=(ours?b.x+s*6:b.x-s*4)-p.x;z=(b.z*.3+side*(5+a.j))-p.z;if(abs(p.x+x)>HX-2)x=sign(p.x+x)*(HX-2)-p.x}
   for(const i of this.I){const d=hypot(i.x-p.x,i.z-p.z);if(d<5&&(rank>0||d<2)&&!p.pw){x=i.x-p.x;z=i.z-p.z}}}
  const m=hypot(x,z);if(m>.35){a.x=x/max(m,1);a.z=z/max(m,1)}else a.x=a.z=0;for(const[u,v]of PITCHES[this.fi].gnomes){const dx=p.x-u,dz=p.z-v,d=hypot(dx,dz)||1;if(d<2&&!p.ch){a.x+=dx/d*.4-dz/d*.6;a.z+=dz/d*.4+dx/d*.6}}
  const l=hypot(a.x,a.z);if(l>1){a.x/=l;a.z/=l}return a}
 /* ---------- one tick ---------- */
 step(dt){this.t+=dt;this.trimEvents();const was=this.pt,stop=this.gt>0||this.fz>0&&this.ph==='play';
  if(this.pt>0&&!(this.ph==='play'&&stop)&&(this.pt-=dt)<=0){this.pt=0;if(this.ph==='count'){this.ph='play';this.pt=TIME;this.st=this.t;this.kick0();this.ev('g')}else if(this.ph==='play')return this.finish();else if(this.ph==='end')return this.next()}
  for(const p of this.P){const i=p.bot?p.ai:p.i;if(p.n<0)p.n=i.n;if(i.n!==p.n){p.n=i.n;this.swap(p)}}
  if(this.ph==='count'||this.ph==='end'||this.ph==='over')return;
  if(this.ph==='play'&&was>LAST&&this.pt<=LAST)this.ev('l');this.fz=max(0,this.fz-dt);const b=this.B,t=this.t-this.st;
  for(const p of this.flip?this.P:[...this.P].reverse()){const i=p.bot||this.demo?this.think(p,dt):p.i;if(this.fz>0){p.was=i.b;p.dgw=i.d;p.vx=p.vz=0;continue}this.act(p,i,dt);run(p,i,dt,this.fi,t,this.own===p.id);if(!Number.isFinite(p.x+p.z+p.h))this.place(p);
   if(p.sl>0)for(const q of this.P)if(q.tm!==p.tm&&hypot(q.x-p.x,q.z-p.z)<1.35&&!q.dig&&!q.stun){const had=this.own===q.id;if(this.bowl(q,p.x,p.z,7,had?.75:.5,p)){this.ev('x',q.id,p.id);if(had){this.B.vx=sin(p.h)*8;this.B.vz=cos(p.h)*8;this.B.vy=2;p.nk=0}p.sl=min(p.sl,.1)}}
   for(const it of this.I)if(!p.dig&&hypot(it.x-p.x,it.z-p.z)<1.15){it.x=99;p.pw=it.k;p.pt=it.k===1?15:7;this.ev('p',p.id,it.k)}}
  this.I=this.I.filter(i=>i.x<90);for(const h of this.H)h.t-=dt;this.H=this.H.filter(h=>h.t>0);
  for(const p of this.P)for(const q of this.P)if(p.id<q.id&&!p.dig&&!q.dig){const dx=q.x-p.x,dz=q.z-p.z,d=hypot(dx,dz)||.01,o=1.1-d;if(o>0){const k=o*min(.5,dt*12)/d;p.x-=dx*k;p.z-=dz*k;q.x+=dx*k;q.z+=dz*k}}
  if(this.fz<=0&&this.gt<=0)this.contact(dt);roll(b,dt,this.fi,this.H,t,(k,v)=>{if(v>4&&!this.own)this.ev('b',k,b.x,b.y,b.z,v)});if(!Number.isFinite(b.x+b.y+b.z))this.kick0();
  if(this.gt>0){if((this.gt-=dt)<=0){this.gt=0;this.kick0();this.fz=.7;this.ev('r')}}else if(abs(b.x)>HX+BR*.8)this.goal(b.x>0?0:1);
  if((this.it-=dt)<=0){this.it=R(8,12);if(this.I.length<2)for(let n=0;n<20;n++){const x=R(-11,11),z=R(-HZ+2,HZ-2);if(!PITCHES[this.fi].gnomes.some(([u,v])=>hypot(x-u,z-v)<2)&&hypot(x,z)>2&&!this.P.some(p=>hypot(p.x-x,p.z-z)<3)){this.I.push({id:this.uid++,x,z,k:1+floor(random()*3)});this.ev('n',x,z);break}}}
  if(this.demo&&t>45)this.pitch((this.fi+1)%3)}
 snap(q){const C=x=>Math.round(x*100),T=x=>Math.round(max(0,x)*20),b=this.B;return{q,t:Math.round(this.t*1000),h:[this.ph,cents(this.pt),this.round,this.fi,C(this.st),...this.sc,...this.tot,T(this.gt),T(this.fz)],M:this.P.map(p=>[p.k,p.nm,p.co,p.ha,p.bot?1:0]),
  P:this.P.map(p=>[p.id,C(p.x),C(p.z),C(p.vx),C(p.vz),C(wrap(p.h)),T(p.stun),p.dig,C(p.en),C(p.sl),C(p.ch),p.pw,T(p.pt),p.tm,p.goals,p.saves,p.tk]),B:[C(b.x),C(b.y),C(b.z),C(b.vx),C(b.vy),C(b.vz),b.fire>0?1:0,this.own],H:this.H.map(h=>[h.id,C(h.x),C(h.z),T(h.t)]),I:this.I.map(i=>[i.id,C(i.x),C(i.z),i.k]),E:this.E.map(e=>[...e])}}
}
export const unpack=s=>({t:s.t/1000,ph:s.h[0],pt:s.h[1]/100,r:s.h[2]|0,fi:num(s.h[3],0,2)|0,st:s.h[4]/100,sc:[s.h[5]|0,s.h[6]|0],tot:[s.h[7]|0,s.h[8]|0],gt:s.h[9]/20,fz:s.h[10]/20,E:s.E,
 P:s.P.slice(0,8).map((r,i)=>({id:r[0],x:r[1]/100,z:r[2]/100,vx:r[3]/100,vz:r[4]/100,h:r[5]/100,stun:r[6]/20,dig:r[7]?1:0,en:r[8]/100,sl:r[9]/100,ch:r[10]/100,pw:num(r[11],0,3)|0,pt:r[12]/20,tm:r[13]?1:0,goals:r[14]|0,saves:r[15]|0,tk:r[16]|0,k:s.M[i][0],nm:String(s.M[i][1]).slice(0,12),co:s.M[i][2]&7,ha:s.M[i][3]&3,bot:s.M[i][4]})),
 B:{x:s.B[0]/100,y:s.B[1]/100,z:s.B[2]/100,vx:s.B[3]/100,vy:s.B[4]/100,vz:s.B[5]/100,fire:s.B[6]},own:s.B[7]|0,H:s.H.slice(0,12).map(r=>({id:r[0],x:r[1]/100,z:r[2]/100,t:r[3]/20})),I:s.I.slice(0,4).map(r=>({id:r[0],x:r[1]/100,z:r[2]/100,k:num(r[3],1,3)|0}))});
export const readIn=v=>({x:num(v[0],-1,1),z:num(v[1],-1,1),b:v[2]?1:0,d:v[3]?1:0,n:num(v[4],0,1e9)|0});
