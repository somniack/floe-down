// Crumb Cup: wires the rules, the models and the shared shell together.
import {$,clamp,lerp,num,wrap,mixRows,ease,store,COLS} from '../shared/util.js';
import {T,scene,cam,R,calm,fit,portrait,vw,vh,puff,drawPuffs,sync} from '../shared/stage.js';
import {Session} from '../shared/session.js';
import {initInput,raw,isTouch} from '../shared/input.js';
import {tone,hiss,engine} from '../shared/audio.js';
import {el,initShell,hooks,profile,say,big,hint,scores,lobby,hudKit} from '../shared/shell.js';
import {TRACKS} from './tracks.js';
import {initTv,steps} from '../shared/tv.js';
import {onFloor} from '../shared/steer.js';
import {crowd,folk} from '../shared/crowd.js';
import {World,unpack,stepCar,LAPS,ITEMS} from './world.js';
import {CARS,drawCars,clearCars} from './cars.js';
import {buildTable,drawMarks,aimSun,itemM,marbleM,bandM,ballM} from './table.js';
const{sin,cos,hypot,min,max,abs,PI,floor,round,random,atan2}=Math;
const inp={s:0,g:0,n:0},r2=v=>round(v*100)/100;
const game={id:'crumbcup',inp,unpack,menuBots:5,soloBots:5,botNames:['Crumbs','Marmalade','Crouton','Sprocket','Butterfingers','Pickle','Waffles','Dusty'],
 makeWorld(mode){const w=new World();if(mode==='menu')w.start();return w},
 packIn:i=>[r2(i.s),r2(i.g),i.n],readIn:v=>({s:num(v[0],-1,1),g:num(v[1],-1,1),n:num(v[2],0,1e9)|0})};
const things=[new Map(),new Map(),new Map(),new Map()];
const S=new Session(game,profile('cc.car'),hooks(()=>{clearCars();clearThings()}));
function clearThings(){for(const m of things){for(const v of m.values())scene.remove(v);m.clear()}}
initShell(S,{id:game.id,title:['Crumb','Cup'],tagline:'Toy cars, big tables. Three laps, and mind the edge.',optKey:'cc.car',opts:CARS,optLabel:'Car',touch:'Use',
 onPick(key,i){const p=S.W.P.find(p=>p.id===S.meId);if(S.mode!=='menu'||!p)return;if(key==='co'){const o=S.W.P.find(q=>q!==p&&q.co===i);if(o)o.co=p.co}p[key]=i},
 onStart(){if(S.W.ph==='over')S.W.lobby();else S.W.start()}});
const flow=steps(S,()=>S.W.race+1<S.W.cup.length?'Next: '+TRACKS[(S.W.ti+1)%TRACKS.length].name:'See the champion'),tv=initTv(S,{name:'Crumb Cup',opts:CARS,optLabel:'Car',aim:onFloor,go:flow.go,label:()=>S.W.ph==='lobby'?'Start the cup':flow.label(),
 /* The stick points where to go on the table, and the car turns itself that way. */
 put(p,k){const m=hypot(k.x,k.z),n=(p.i.n|0)+k.n;if(m<.2)return{s:0,g:0,n};const d=wrap(atan2(k.x,k.z)-p.h);return{s:clamp(-d*2.4,-1,1),g:abs(d)>2.5?.35:min(1,m*1.15),n}},
 view(p){const w=S.W,play=w.ph==='play',N=w.T.N;return{act:ITEMS[p.it]||'Use',ready:play&&!!p.it&&!p.st,score:p.score,note:p.fin?`You finished ${ORD(p.place)}!`:w.ph==='lobby'?'Free drive. Point the stick where you want to go.':play&&w.race===0&&p.prog<N?'Point the stick where you want to go, and mind the edge.':'',stats:play&&!p.fin?[[ORD(w.order().indexOf(p)+1),''],['Lap',clamp(floor(p.prog/N)+1,1,LAPS)+' of '+LAPS]]:[]}}});
initInput();
/* game-only controls */
let chase=store.get('cc.cam')==='1';const camB=el('button',{id:'cam'});const camT=()=>camB.textContent=chase?'Chase view':'Table view';camT();camB.onclick=()=>{chase=!chase;store.set('cc.cam',chase?1:0);camT();camB.blur()};$('tools').prepend(camB);
const picks=['Full cup',...TRACKS.map(t=>t.name)].map((n,i)=>{const b=el('button',{type:'button',textContent:n});b.onclick=()=>{S.W.choose(i);b.blur()};return b});$('extra').append(el('div',{className:'pick',id:'tracks'},...picks));$('extra').firstChild.ariaLabel='Track';
const kit=hudKit(S,()=>S.W.next()),map=kit.map;
let was=false,camYaw=PI,myH=0;
function readInput(){const k=raw();let s=k.kx,g=-k.kz;const m=hypot(k.x,k.z);
 /* A stick points where to go; the car turns itself that way. */
 if(m>.2){const c=camYaw,sx=k.x,sz=k.z,wx=-sx*cos(c)-sz*sin(c),wz=sx*sin(c)-sz*cos(c),d=wrap(atan2(wx,wz)-myH);s=clamp(-d*2.4,-1,1);g=abs(d)>2.5?.35:min(1,m*1.15)}
 inp.s=s;inp.g=g;if(k.b&&!was)inp.n++;was=k.b}
function view(dt){const W=S.W;
 if(S.mode!=='client'){const f=W.ph==='count'?0:S.acc;return{ph:W.ph,pt:W.pt,ti:W.ti,sel:W.sel,race:W.race,races:W.cup.length,I:W.I.map(i=>i.t>0?'0':'1').join(''),D:W.D,S:W.S,B:W.B.map((b,id)=>({id,x:b.x+b.vx*f,z:b.z+b.vz*f})),
  P:W.P.map(p=>({...p,x:p.x+p.vx*f,z:p.z+p.vz*f,turbo:p.turbo>0,ghost:p.ghost>0,drift:p.slip>2.2}))}}
 const{A,B,L,k}=S.window(),v={...L,P:mixRows(A.P,B.P,k,6),S:mixRows(A.S,B.S,k,6),B:mixRows(A.B,B.B,k,5)},s=L.P.find(p=>p.id===S.meId),mine=v.P.find(p=>p.id===S.meId);
 if(s&&mine&&!s.st&&!mine.st&&!s.fin&&(L.ph==='play'||L.ph==='lobby')){const t=TRACKS[L.ti],p=S.predict(s,dt,()=>({y:s.y,prog:s.prog,spin:0,turbo:0,ti:L.ti}),(p,h)=>{p.sk=s.sk;p.vy=p.vy||0;p.spin=max(s.spin,0);p.turbo=s.turbo?.2:0;stepCar(p,inp,h,t);p.y=max(p.y,-.5)},{far:5,rate:6,turn:4});
  if(abs(p.y-s.y)>1.2)p.y=s.y;if(abs(p.prog-s.prog)>60)p.prog=s.prog;Object.assign(mine,{x:p.x,z:p.z,y:p.y,h:p.h,vx:p.vx,vz:p.vz,air:p.air,vy:p.vy})}else S.pred=null;return v}

/* ---------- events to effects ---------- */
let shake=0,goAt=0;const near=(x,z)=>hypot(x-look.x,z-look.z)<22;
function fx(e,V){const[,k,a,b,c]=e,q=!S.playing,nm=i=>V.P.find(p=>p.id===i)?.nm||'Someone',here=!q&&(S.tv||near(a,b));
 if(k==='b'){puff(a,.5,b,5,K.dust,3,.14);if(here){tone(210+random()*60,80,.09,min(.3,.05+c*.02),'triangle');shake=max(shake,min(.35,c*.025))}}
 else if(k==='k'){if(here){tone(1500+random()*300,900,.05,min(.25,.05+c*.02),'triangle')}}
 else if(k==='o'){S.buzz(c,300);puff(a,.5,b,12,'#ffd23f',4,.16);if(here){tone(700,180,.45,.2,'sawtooth')}}
 else if(k==='d'){S.buzz(c,300);if(here)tone(620,120,.6,.18);if(!q&&V.ph==='play')say(nm(c)+' drove off the edge')}
 else if(k==='s'){if(here)tone(180,60,.3,.3)}
 else if(k==='p'){S.buzz(c,40);puff(a,.6,b,10,'#ffc21f',3.5);if(!q&&c===S.meId){tone(620,930,.09,.15,'triangle');tone(930,1400,.12,.14,'triangle',.08)}}
 else if(k==='t'){if(here)hiss(300,2200,.6,.25,1)}else if(k==='f'){if(here)tone(300,1200,.12,.2,'square')}else if(k==='m'){if(here)for(let i=0;i<4;i++)tone(1700+random()*700,1200,.04,.09,'triangle',i*.05)}
 else if(k==='g'){goAt=performance.now();if(!q)tone(880,880,.4,.22,'triangle')}
 else if(k==='l'&&!q&&(S.buzz(a,200),1)&&V.ph!=='lobby'){say(nm(a)+' finished '+ORD(b));if(a===S.meId)[523,659,784,1047].forEach((f,i)=>tone(f,f,.22,.16,'triangle',i*.1))}}
const ORD=n=>n+(['th','st','nd','rd'][n%10*(n<10||n>20)]||'th');

/* ---------- race screens ---------- */
const mx=map.getContext('2d');let mapT=null,mapKey=-1;
function minimap(V){const t=TRACKS[V.ti],s=3.1,X=x=>130+x*s,Z=z=>80+z*s;if(mapKey!==V.ti){mapKey=V.ti;mapT=document.createElement('canvas');mapT.width=260;mapT.height=160;const c=mapT.getContext('2d');c.lineJoin='round';for(const[w,col]of[[17,'#ffffff'],[11,'#3a1020']]){c.strokeStyle=col;c.lineWidth=w;c.beginPath();t.S.forEach((q,i)=>c[i?'lineTo':'moveTo'](X(q.x),Z(q.z)));c.closePath();c.stroke()}}
 mx.clearRect(0,0,260,160);mx.drawImage(mapT,0,0);for(const p of[...V.P].sort((a,b)=>(a.id===S.meId)-(b.id===S.meId))){const m=p.id===S.meId;mx.beginPath();mx.arc(X(p.x),Z(p.z),m?9:6.5,0,7);mx.fillStyle=COLS[p.co];mx.fill();mx.lineWidth=m?4:2;mx.strokeStyle='#fff';mx.stroke()}}
let cnt='';
function hud(V,ord){const g=S.playing,me=V.P.find(p=>p.id===S.meId),n=V.P.length,bots=V.P.filter(p=>p.bot).length,t=TRACKS[V.ti],race=g&&(V.ph==='play'||V.ph==='count'),touch=isTouch();
 scores(race?ord.map(p=>({co:p.co,nm:p.nm,val:V.races>1?p.score:'',dim:!!p.fin,me:p.id===S.meId})):[]);
 let a='',b='';if(g){if(V.ph==='count'){a=V.pt>3?t.name:String(Math.ceil(V.pt));b=V.races>1?`Race ${V.race+1} of ${V.races}, ${LAPS} laps`:LAPS+' laps'}else if(V.ph==='play'&&performance.now()-goAt<800)a='Go!';else if(V.ph==='play'&&me?.fin){a=ORD(me.place);b=V.pt?`Race ends in ${Math.ceil(V.pt)}`:''}else if(V.ph==='over'){const w=[...V.P].sort((a,b)=>b.score-a.score)[0];a=w?w.nm:'';b=w?`wins the Crumb Cup with ${w.score} points`:''}}
 if(big(a,b)&&V.ph==='count'&&V.pt<=3&&a!==cnt)tone(440,440,.12,.2,'triangle');cnt=a;
 const run=race&&me&&!me.fin;if(S.tv)kit.badge(race?`Lap ${clamp(floor((ord.find(p=>!p.fin)||ord[0]).prog/t.N)+1,1,LAPS)} of ${LAPS}`:'',V.races>1?`${t.name}, ${V.race+1} of ${V.races}`:t.name);else kit.badge(run?ORD(ord.indexOf(me)+1):'',run?`Lap ${clamp(floor(me.prog/t.N)+1,1,LAPS)} of ${LAPS}`:'');
 map.hidden=!g||S.tv;if(g&&!S.tv)minimap(V);kit.item(run?ITEMS[me.it]:'','Use',touch);
 tv.update(V.ph==='lobby'||V.ph==='over');const L=g&&(V.ph==='lobby'||V.ph==='over');lobby(S,{show:L,n,bots,start:V.ph==='over'?'Back to lobby':'Start race',wait:`Free drive on ${t.name}. The host starts the race.`});if(L)picks.forEach((b,i)=>b.setAttribute('aria-pressed',i===V.sel));
 const ended=g&&V.ph==='end',last=V.race+1>=V.races;kit.results(t.name,ended?[...V.P].sort((a,b)=>a.place-b.place).map(p=>({co:p.co,nm:p.nm,me:p.id===S.meId,cells:[p.fin?p.fin.toFixed(2)+' s':'Did not finish','+'+p.got,...(V.races>1?[p.score+' pts']:[])]})):null,!last?'Next: '+TRACKS[(V.ti+1)%TRACKS.length].name:V.races>1?'See the champion':'Back to lobby');
 const early=(V.ph==='play'&&V.race===0&&performance.now()-goAt<6500)||V.ph==='lobby';let h='';
 if(g&&me&&!ended&&V.ph!=='over'){if(V.ph==='play'&&me.it&&me.prog<t.N)h=touch?`Tap ${ITEMS[me.it]} to use it.`:'';else if(early&&V.ph==='play')h=touch?'Point the stick where you want to go.':'Up to drive, left and right to steer, down to brake.'}hint(h)}

/* ---------- frame loop ---------- */
let far=0,K=null,built=-1,shift=1,lob=0,T0=0,last=performance.now(),zoom=1,eng=engine();const look=new T.Vector3(),cp=new T.Vector3(0,20,20);
function frame(){requestAnimationFrame(frame);const now=performance.now(),dt=min(.1,(now-last)/1000);last=now;T0+=dt;readInput();S.advance();if(S.mode==='client'&&!S.buf.length)return;
 const V=view(dt);if(V.ti!==built){built=V.ti;K=buildTable(TRACKS[built]);clearThings();cp.y=99}while(S.events.length)fx(S.events.shift(),V);fit();
 const menu=!S.playing,port=portrait(),ord=[...V.P].sort((a,b)=>(a.fin?a.place:99)-(b.fin?b.place:99)||b.prog-a.prog),me=V.P.find(p=>p.id===S.meId),f=(menu?ord[0]:me)||ord[0]||{x:0,z:0,vx:0,vz:0,h:0,y:0};if(me)myH=me.h;
 shift=lerp(shift,menu?1:0,ease(4,dt));lob=lerp(lob,!menu&&(V.ph==='lobby'||V.ph==='over')?1:0,ease(4,dt));
 const all=S.tv&&crowd(V.ph==='end'||V.ph==='count'&&V.pt>2.6?[]:folk(V.P,p=>!p.fin&&!p.st),{e:1.05,hx:41,hz:24.5,pad:6,lo:32}),cut=cp.y===99||!all&&hypot(f.x-look.x,f.z-look.z)>16,ch=chase&&!menu&&!S.tv,ah=ch?0:menu?.1:.42,tx=all?all.x:f.x+f.vx*ah,tz=all?all.z:f.z+f.vz*ah;look.x=cut?tx:lerp(look.x,tx,ease(ch?14:4.5,dt));look.z=cut?tz:lerp(look.z,tz,ease(ch?14:4.5,dt));look.y=0;
 zoom=lerp(zoom,port?1.25:1,ease(3,dt));let yaw=PI,el_=.98,D=(30+hypot(f.vx,f.vz)*.25)*zoom;if(ch){yaw=f.h;el_=.44;D=9.5*zoom}if(all){el_=1.05;far=D=lerp(far||all.D,all.D,ease(all.D>far?3:1.4,dt))}if(menu){yaw=T0*.07+2.6;el_=.46;D=port?25:19}
 camYaw=cut||menu?yaw:camYaw+wrap(yaw-camYaw)*ease(ch?4.5:6,dt);
 const cx=look.x-sin(camYaw)*D*cos(el_),cz=look.z-cos(camYaw)*D*cos(el_),cy=D*sin(el_),r=cut?1:ch?ease(12,dt):ease(9,dt);cp.set(lerp(cp.x,cx,r),lerp(cp.y,cy,r),lerp(cp.z,cz,r));
 shake=max(0,shake-dt*1.6);const q=calm?0:shake*shake*2;cam.position.set(cp.x+(random()-.5)*q,cp.y+(random()-.5)*q,cp.z+(random()-.5)*q);cam.lookAt(look.x+(ch?sin(camYaw)*3:0),ch?.6:0,look.z+(ch?cos(camYaw)*3:0));
 cam.setViewOffset(vw,vh,S.tv?-lob*vw*.13:port?0:-shift*vw*.19,(port?shift*vh*.2:0)+(S.tv?0:lob*vh*.12)-(ch?vh*.06:0),vw,vh);cam.updateMatrixWorld();aimSun(K,look.x,look.z);
 drawCars(V.P,dt,T0,{meId:S.meId,menu,night:!!K.night,dust:K.dust,steer:inp.s,chase});drawMarks(V.P,dt);
 const t=TRACKS[V.ti],I=[];t.items.forEach((u,i)=>[-1,1].forEach((l,j)=>{if(V.I[i*2+j]!=='1')return;const s=t.S[floor(u*t.N)];I.push({id:i*2+j,x:s.x+s.tz*l*1.05,z:s.z-s.tx*l*1.05})}));
 sync(things[0],I,itemM,(v,o)=>{v.position.set(o.x,.75+.12*sin(T0*3+o.id),o.z);v.rotation.set(.4,T0*1.6+o.id,.3)});sync(things[1],V.D,marbleM,(v,o)=>v.position.set(o.x,0,o.z));sync(things[2],V.S,bandM,(v,o)=>{v.position.set(o.x,.5,o.z);v.rotation.y=o.h});
 sync(things[3],V.B.filter(b=>b.x<90),ballM,(v,o)=>{const dx=o.x-(v.lx??o.x),dz=o.z-(v.lz??o.z),d=hypot(dx,dz);v.lx=o.x;v.lz=o.z;v.position.set(o.x,1.15,o.z);if(d>1e-4&&d<3)v.rotateOnWorldAxis(new T.Vector3(dz/d,0,-dx/d),d/1.15)});
 drawPuffs(dt);hud(V,ord);eng.set(me?min(1,hypot(me.vx,me.vz)/16):S.tv?min(1,max(0,...V.P.filter(p=>!p.bot).map(p=>hypot(p.vx,p.vz)))/16):0,!menu&&(S.tv||!!me&&!me.st)&&V.ph!=='end'&&V.ph!=='over');R.render(scene,cam)}
document.fonts?.load('72px Shrikhand').catch(()=>{}).finally(()=>{S.menu();frame()});
Object.defineProperty(window,'__fd',{value:{S,inp}});
