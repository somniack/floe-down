// Dung Ho!: wires the rules, the beetles and the garden to the shared shell.
import {$,clamp,lerp,ease,mixRows,num,COLS} from '../shared/util.js';
import {T,scene,cam,R,sun,calm,fit,portrait,vw,vh,puff,drawPuffs} from '../shared/stage.js';
import {Session} from '../shared/session.js';
import {initInput,raw,isTouch} from '../shared/input.js';
import {tone,hiss} from '../shared/audio.js';
import {initShell,hooks,profile,say,big,hint,scores,lobby,hudKit,el} from '../shared/shell.js';
import {initTv,steps} from '../shared/tv.js';
import {onFloor} from '../shared/steer.js';
import {crowd} from '../shared/crowd.js';
import {World,unpack,drive,fence,shove,roll,worth,homeX,YARDS,TEAMS,ROUNDS,TIME,X2,Z2,HOLE,DASH_CD} from './world.js';
import {setYard,waveFlags,boing,wobble} from './garden.js';
import {HORNS,drawBeetles,drawBalls,clearAll} from './beetles.js';
const{sin,cos,min,max,floor,ceil,random,hypot,PI,abs}=Math;
const inp={n:0,x:0,z:0},near=new Map(),TC=TEAMS.map(t=>COLS[t.co]);
const game={id:'dungho',inp,unpack,menuBots:5,soloBots:5,botNames:['Rolf','Pushkin','Clod','Beetrice','Muck','Scarab Sue','Tumble','Doug'],makeWorld(mode){const w=new World();if(mode==='menu'){w.demo=true;w.ph='play';w.pt=1e6;w.gold=1}return w},
 packIn:i=>[i.x,i.z,i.n],readIn:v=>({x:num(v[0],-1,1),z:num(v[1],-1,1),n:num(v[2],0,1e9)|0})};
const S=new Session(game,profile('dh.horn'),hooks(()=>{clearAll();near.clear();S0()}));let wasT=-1;function S0(){wasT=-1}
initShell(S,{id:game.id,title:['Dung','Ho!'],tagline:'Roll it bigger. Get it home. Ram anyone in the way.',optKey:'dh.horn',opts:HORNS,optLabel:'Horn',touch:'Ram',
 onPick(key,i){const p=S.W.P.find(p=>p.id===S.meId);if(S.mode!=='menu'||!p)return;if(key==='co'){const o=S.W.P.find(q=>q!==p&&q.co===i);if(o)o.co=p.co}p[key]=i},onStart(){if(S.W.ph==='over')S.W.lobby();else S.W.start()}});
const tv=initTv(S,{name:'Dung Ho!',opts:HORNS,optLabel:'Horn',aim:onFloor,...steps(S,()=>S.W.round<ROUNDS?'Next round':'See the winners'),
 view(p){const w=S.W,play=w.ph==='play',t=TEAMS[p.tm];return{act:'Ram',ready:!(p.cd>0||p.stun>0),score:w.tot[p.tm]+w.pts[p.tm],note:p.stun>0&&play?'Flipped! Back on your feet in a moment.':`You’re with the ${t.nm}. Roll balls ${p.tm?'right':'left'}, into the ${t.co===6?'orange':'blue'} burrow.`,stats:play?[['Rolled in',p.got],['Flips',p.flips]]:[]}}});
initInput();const kit=hudKit(S,()=>S.W.next()),mix=el('button',{textContent:'Mix up the teams'});$('extra').append(mix);mix.onclick=()=>{mix.blur();if(S.isHost)S.W.mix()};
let wasB=false;function readInput(){const k=raw(),x=k.kx||k.x,z=k.kz||k.z,m=max(1,hypot(x,z));inp.x=Math.round(x/m*100)/100;inp.z=Math.round(z/m*100)/100;if(k.b&&!wasB)inp.n++;wasB=k.b}
/* What to draw this frame. Guests run their own beetle, and any ball it is touching, ahead of the host. */
function view(dt){const w=S.W;if(S.mode!=='client')return{ph:w.ph,pt:w.pt,r:w.round,yi:w.yi,pts:w.pts,tot:w.tot,P:w.P,B:w.B};
 const{A,B,L,k}=S.window(),v={...L,P:mixRows(A.P,B.P,k,4),B:mixRows(A.B,B.B,k,4)},s=L.P.find(p=>p.id===S.meId),m=v.P.find(p=>p.id===S.meId),Y=YARDS[L.yi],free=L.ph!=='count'&&L.ph!=='end';if(!s||!m)return v;
 const ids=new Set();for(const b of v.B){ids.add(b.id);const h=L.B.find(o=>o.id===b.id);let n=near.get(b.id);if(!n)near.set(b.id,n={...b,held:0});n.r=b.r;n.goal=n.held>0&&h?{x:h.x+h.vx*.08,z:h.z+h.vz*.08,vx:h.vx,vz:h.vz}:b;n.held=max(0,n.held-dt);if(hypot(n.x-n.goal.x,n.z-n.goal.z)>4)Object.assign(n,{x:n.goal.x,z:n.goal.z})}for(const id of near.keys())if(!ids.has(id))near.delete(id);
 const p=S.predict(s,dt,s=>({...s,n:inp.n,stun:s.stun,dash:0,cd:s.cd}),(p,h)=>{if(!free){p.n=inp.n;p.vx=p.vz=0;return}if(s.stun>.05){p.stun=max(p.stun,.05);p.dash=0}drive(p,inp.x,inp.z,inp.n,h);fence(p,.5,Y,.2);for(const n of near.values()){const c=shove(p,n,h);if(c)n.held=.45;if(n.held>0){roll(n,h);fence(n,n.r,Y,.55)}}},{far:4.5,rate:5});
 for(const n of near.values()){const e=ease(n.held>0?4:12,dt);n.x=lerp(n.x,n.goal.x,e);n.z=lerp(n.z,n.goal.z,e);n.vx=lerp(n.vx,n.goal.vx,e);n.vz=lerp(n.vz,n.goal.vz,e);const b=v.B.find(b=>b.id===n.id);b.x=n.x;b.z=n.z}
 Object.assign(m,{x:p.x,z:p.z,h:p.h,dash:p.dash,cd:p.cd,stun:s.stun});return v}

/* ---------- events ---------- */
let shake=0,goAt=0,lastBank=null;
function fx(e,V){const[,k,a,b,c,d,f]=e,q=!S.playing,P=i=>V.P.find(p=>p.id===i),nm=i=>P(i)?.nm||'Someone',me=P(S.meId);
 if(k==='b'){if(c)S.buzz(c,60);const x=homeX(a);puff(x,.6,0,min(34,10+b*2),f?'#ffe14d':'#a4693a',5,.26,2.2);puff(x,1,0,14,TC[a],4,.2,2.4);if(!q){const n=min(7,2+ceil(b/2)),up=me?.tm===a;for(let i=0;i<n;i++){const F=(up?330:294)*2**([0,4,7,12,16,19,24][i]/12);tone(F,F,.16,up?.17:.09,'triangle',i*.055)}shake=max(shake,min(.55,.12+b/24));if(c)say(`${nm(c)} ${P(c)?.tm===a?'rolled in':'gave away'} ${b}${f?' in gold':''}`)}}
 else if(k==='x'){S.buzz(a,350);if(b&&b!==a)S.buzz(b,90);puff(c,.8,d,14,'#ffe14d',4,.15,1.6);if(!q){tone(560,140,.22,.13,'square');if(a===S.meId||b===S.meId){tone(150,60,.18,.28);shake=max(shake,.45)}if(b&&b!==a)say(nm(b)+' flipped '+nm(a))}}
 else if(k==='k'){puff(a,.5,b,8,'#a4693a',3,.2,1);if(!q)tone(200/(.6+c*.4),70,.14,.17)}
 else if(k==='d'){if(!q&&a===S.meId)hiss(900,3200,.16,.13,1.2)}
 else if(k==='m'){boing(a,b);if(!q)tone(210,520,.16,.08,'triangle')}
 else if(k==='u'){if(!q){say('Golden ball! Worth double');[784,988,1175,1568].forEach((f,i)=>tone(f,f,.14,.15,'triangle',i*.08))}}
 else if(k==='g'){goAt=performance.now();if(!q){tone(196,196,.5,.2,'sawtooth');tone(294,294,.5,.12,'sawtooth')}}
 else if(k==='w'&&!q)[523,659,784,1047].forEach((f,i)=>tone(f,f,.22,.16,'triangle',i*.1))}

/* ---------- screens ---------- */
const mx=kit.map.getContext('2d');let tick=0;
function mini(V){const w=260,h=160,X=x=>(x+X2)/(2*X2)*w,Z=z=>(z+Z2)/(2*Z2)*h,k=w/(2*X2),dot=(x,z,r,c)=>{mx.fillStyle=c;mx.beginPath();mx.arc(X(x),Z(z),r,0,7);mx.fill()},Y=YARDS[V.yi];mx.clearRect(0,0,w,h);for(const[x,z,r]of Y.mud)dot(x,z,r*k,'#8a572c');for(const[x,z,r]of Y.water)dot(x,z,r*k,'#4fb7e0');for(const[x,z,r,b]of Y.rocks)dot(x,z,r*k,b?'#e03a2c':'#d5d2c4');for(const t of[0,1]){dot(homeX(t),0,HOLE*k+4,TC[t]);dot(homeX(t),0,HOLE*k-1,'#2a1408')}for(const b of V.B)dot(b.x,b.z,max(5,b.r*k),b.gold?'#ffe14d':'#4b2811');for(const p of V.P){if(p.id===S.meId)dot(p.x,p.z,9.5,'#fff');dot(p.x,p.z,6.5,TC[p.tm])}}
const vs=(a,b)=>a===b?'A draw':TEAMS[a>b?0:1].nm+' win';
function hud(V){const g=S.playing,me=V.P.find(p=>p.id===S.meId),n=V.P.length,bots=V.P.filter(p=>p.bot).length,run=g&&(V.ph==='play'||V.ph==='count'),touch=isTouch(),now=performance.now(),s=ceil(V.pt);
 scores(run?TEAMS.map((t,i)=>({co:t.co,nm:t.nm+(me?.tm===i?' (you)':''),val:V.tot[i]+V.pts[i],me:me?.tm===i})):[]);kit.badge(g&&V.ph==='play'?floor(s/60)+':'+String(s%60).padStart(2,'0'):'',`Round ${V.r} of ${ROUNDS}`);
 let a='',b='';if(g){if(V.ph==='count'){a=String(max(1,s));b=me?`${YARDS[V.yi].nm}. You are with the ${TEAMS[me.tm].nm}: roll balls ${me.tm?'right':'left'}.`:''}else if(V.ph==='play'){if(now-goAt<800)a='Roll!';else if(s<=5&&s>0)a=String(s)}else if(V.ph==='over'){a=vs(...V.tot)+'!';const top=[...V.P].sort((a,b)=>b.all-a.all)[0];b=`${V.tot[0]} to ${V.tot[1]}. ${top?.all?`Best roller: ${top.nm}, ${top.all} points`:''}`}}
 if(big(a,b)&&/^\d$/.test(a))tone(V.ph==='count'?330:523,V.ph==='count'?330:523,.12,.2,'triangle');
 kit.map.hidden=!g||S.tv||V.ph==='end';if(!kit.map.hidden)mini(V);$('dash').classList.toggle('idle',!me||me.cd>0||me.stun>0);
 tv.update(V.ph==='lobby'||V.ph==='over');lobby(S,{show:g&&(V.ph==='lobby'||V.ph==='over'),n,bots,ready:n>1,start:V.ph==='over'?'Back to lobby':'Start game',wait:'Practise rolling. The host starts the game.'});mix.hidden=V.ph!=='lobby';
 kit.results(`${vs(...V.pts)}${V.pts[0]===V.pts[1]?'':' the round'}: ${V.pts[0]} to ${V.pts[1]}`,g&&V.ph==='end'?[...V.P].sort((a,b)=>b.got-a.got||b.flips-a.flips).map(p=>({co:TEAMS[p.tm].co,nm:p.nm,me:p.id===S.meId,cells:[p.flips+(p.flips===1?' flip':' flips'),p.got+' pts']})):null,V.r<ROUNDS?'Next round':'See the winners');
 const t=TIME-V.pt;hint(g&&V.ph==='play'&&V.r===1&&me?t<7?`Push balls into your ${TEAMS[me.tm].co===6?'orange':'blue'} burrow. They grow as they roll, and big ones score more.`:t<14?`${touch?'Tap Ram':'Press Space'} to charge: flip a rival, or shoot a ball.`:t<20?'Mud makes balls grow fast. Puddles wash them away.':'':'')}

/* ---------- frame loop ---------- */
const ring=new T.Mesh(new T.RingGeometry(1,1.2,40).rotateX(-PI/2),new T.MeshBasicMaterial({color:'#fff',transparent:true,opacity:.85,depthWrite:false}));ring.position.y=.06;scene.add(ring);
let shift=1,lob=0,T0=0,last=performance.now();const look=new T.Vector3(),cv={};
function frame(){requestAnimationFrame(frame);const now=performance.now(),dt=min(.1,(now-last)/1000);last=now;T0+=dt;readInput();if(S.mode==='menu')inp.x=inp.z=0;S.advance();if(S.mode==='client'&&!S.buf.length)return;
 const V=view(dt);setYard(V.yi);while(S.events.length)fx(S.events.shift(),V);fit();const menu=!S.playing,port=portrait(),me=menu?null:V.P.find(p=>p.id===S.meId);shift=lerp(shift,menu?1:0,ease(4,dt));lob=lerp(lob,!menu&&(V.ph==='lobby'||V.ph==='over')?1:0,ease(4,dt));
 const wide=V.ph==='end'||V.ph==='count'&&V.pt>1.8,kx=port?14:7.5,tx=me&&!wide?clamp(me.x+(port?sin(me.h)*2:0),-kx,kx):0,tz=me&&!wide?clamp(me.z*.7,-6,port?7:5):menu?1:0;look.x=lerp(look.x,tx,ease(4,dt));look.z=lerp(look.z,tz,ease(4,dt));
 const D0=menu?(port?46:38):wide?(port?62:50):port?43:41,e0=menu?.42:.86,y0=menu?sin(T0*.09)*.35:0;const tvD=S.tv&&crowd([],{e:e0,hx:X2+1.2,hz:Z2+.8}).D;for(const[k,q]of[['D',tvD||D0],['e',e0],['y',y0]])cv[k]=lerp(cv[k]??q,q,ease(3,dt));
 shake=max(0,shake-dt*1.6);const q=calm?0:shake*shake*1.6,c=cos(cv.e)*cv.D;cam.position.set(look.x+sin(cv.y)*c+(random()-.5)*q,cv.D*sin(cv.e)+(random()-.5)*q,look.z+cos(cv.y)*c);cam.lookAt(look.x,menu?1:0,look.z);cam.setViewOffset(vw,vh,S.tv?-lob*vw*.13:port?0:-shift*vw*.17,(port?shift*vh*.24-(1-shift)*vh*.06:0)+(S.tv?0:lob*vh*.1),vw,vh);cam.updateMatrixWorld();
 if(sun.shadow.camera.right!==28){Object.assign(sun.shadow.camera,{left:-28,right:28,top:24,bottom:-24,far:90});sun.shadow.camera.updateProjectionMatrix()}sun.position.set(look.x-14,30,look.z+14);sun.target.position.set(look.x,0,look.z);
 waveFlags(T0);wobble(dt);drawBeetles(V.P,dt,T0,{meId:S.meId,menu});drawBalls(V.B,dt,T0,menu||V.ph==='end');ring.visible=!!me;if(me)ring.position.set(me.x,.06,me.z);drawPuffs(dt);hud(V);R.render(scene,cam)}
S.menu();frame();
Object.defineProperty(window,'__fd',{value:{S,inp,near}});
