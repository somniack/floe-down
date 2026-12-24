// Odd Bot Out: wires the rules, the robots, the room and the music to the shared shell.
import {$,clamp,lerp,ease,mixRows,num,COLS} from '../shared/util.js';
import {T,scene,cam,R,sun,calm,fit,portrait,vw,vh,puff,drawPuffs,sync,makeLabel,putLabel} from '../shared/stage.js';
import {Session} from '../shared/session.js';
import {initInput,raw,isTouch} from '../shared/input.js';
import {tone,hiss} from '../shared/audio.js';
import {initShell,hooks,profile,say,big,hint,scores,lobby,hudKit,el} from '../shared/shell.js';
import {initTv} from '../shared/tv.js';
import {World,unpack,readMe,walk,jostle,aim,HUES,SPOTS,ROUNDS,TIME,HURRY,FREEZE,NB,X2,Z2} from './world.js';
import {drawRobots} from './robots.js';
import {drawFloor,drawBall,drawPads,flash,youRing,aimRing,arrow,beam} from './disco.js';
const{sin,cos,min,max,floor,ceil,random,hypot,atan2,PI}=Math,BPM=118;
const inp={n:0,x:0,z:0},HORNS=['Beep','Honk','Boing','Fanfare'];
const game={id:'oddbotout',inp,unpack,menuBots:6,soloBots:5,botNames:['Sprocket Sue','Dial-Up','Clank','Beepatrice','Ohm Alone','Rusty','Watts Up','Tin Tina'].map(n=>n.slice(0,12)),
 makeWorld(mode){const w=new World();if(mode==='menu')w.demo=true;return w},packIn:i=>[i.x,i.z,i.n],readIn:v=>({x:num(v[0],-1,1),z:num(v[1],-1,1),n:num(v[2],0,1e9)|0})};
const beams=new Map(),labs=new Map();let ep=-1;
const S=new Session(game,profile('ob.horn'),hooks(()=>{for(const b of beams.values())scene.remove(b);beams.clear();for(const l of labs.values())l.remove();labs.clear();ep=-1}));
initShell(S,{id:game.id,title:['Odd Bot','Out'],tagline:'Everyone here is a robot. Except your friends.',optKey:'ob.horn',opts:HORNS,optLabel:'Victory horn',touch:'Zap',
 onPick(key,i){horn(key==='ha'?i:-1);const p=S.W.P.find(p=>p.id===S.meId);if(S.mode==='menu'&&p){if(key==='co'){const o=S.W.P.find(q=>q!==p&&q.co===i);if(o)o.co=p.co}p[key]=i}},
 onStart(){if(S.W.ph==='over')S.W.lobby();else S.W.start()}});
initInput();
/* On a TV nobody is pointed out: you find your robot by moving it. Your list is on your phone, where only you see it. */
const tv=initTv(S,{name:'Odd Bot Out',opts:HORNS,optLabel:'Victory horn',aim(p,x,z){const m=hypot(x,z);return m>.3?[x/m,z/m]:[0,0]},go(){const w=S.W;w.ph==='over'?w.lobby():w.start()},label:()=>({lobby:'Start game',end:S.W.round<ROUNDS?'Next round':'See the winner',over:'Back to lobby'})[S.W.ph]||'',
 view(p){const w=S.W,on=w.ph==='play'||w.ph==='lobby';return{act:'Zap',ready:on&&!(p.cd>0)&&p.b>=0&&!(p.out>0),score:p.score,note:p.out>0?'Zapped! You wake up as another robot.':w.ph==='count'?'Find yourself: move, and see which robot moves.':w.ph==='lobby'?'Practise. Find your robot, then blend in.':w.ph!=='play'?'':p.blown>0?'Your cover is blown! Run, then blend back in.':'Do what the DJ says. Face someone to zap them.',
  stats:on||w.ph==='count'?SPOTS.map((s,i)=>[(p.did>>i&1?'✓ ':'○ ')+s.nm,'']):[]}}});
const kit=hudKit(S,()=>S.W.next()),todo=el('ul',{id:'todo',hidden:true},...SPOTS.map(s=>el('li',{textContent:s.nm})));$('hud').append(todo);
function horn(i){if(i===0){tone(880,880,.09,.2,'square');tone(1175,1175,.14,.2,'square',.11)}else if(i===1){tone(233,220,.32,.22,'sawtooth');tone(294,277,.32,.16,'sawtooth')}else if(i===2)for(let k=0;k<4;k++)tone(180+k*60,520-k*60,.13,.22/(k+1),'triangle',k*.1);else if(i===3)[392,523,659,784].forEach((f,k)=>tone(f,f,k===3?.4:.1,.18,'sawtooth',k*.1))}
let wasB=false;
function readInput(){const k=raw(),x=k.kx||k.x,z=k.kz||k.z,m=hypot(x,z);inp.x=m>.3?Math.round(x/m*100)/100:0;inp.z=m>.3?Math.round(z/m*100)/100:0;if(k.b&&!wasB)inp.n++;wasB=k.b}
/* What to draw this frame, whoever is hosting. V.me is only ever about this player. */
function view(dt){const w=S.W;if(S.mode!=='client'){const who=new Map(w.P.filter(p=>p.blown>0&&p.b>=0).map(p=>[p.b,p.id]));return{t:w.t,ph:w.ph,pt:w.pt,r:w.round,C:w.call,me:readMe(w.priv(S.meId)),P:w.P.map(p=>({...p,out:p.out>0})),B:w.B.map((b,i)=>({id:i,x:b.x,z:b.z,h:b.h,down:b.down>0,who:who.get(i)||0}))}}
 const{A,B,L,k}=S.window(),v={...L,t:A.t+(B.t-A.t)*k,B:mixRows(A.B,B.B,k,3)},m=L.me;if(m){if(m.ep!==ep){ep=m.ep;S.pred=null}
  if(m.b>=0&&!L.B[m.b].down){const p=S.predict(m,dt,s=>({...s}),(p,h)=>{walk(p,inp.x,inp.z,h,m.blown>0);const all=v.B.slice();all[m.b]=p;jostle(all,m.b)});Object.assign(v.B[m.b],{x:p.x,z:p.z,h:p.h})}else S.pred=null}return v}

/* ---------- music: four on the floor, and a dead stop when the DJ says freeze ---------- */
const BASS=[55,0,55,65.4,0,55,82.4,0,49,0,49,58.3,0,49,73.4,65.4],CH=[[440,523,659],[392,494,587]];let six=-1;
function music(V){const s=floor(V.t*BPM/60*4);if(s===six)return;const jump=s-six;six=s;if(!S.playing||jump>4||jump<0||V.C?.k==='f'||V.ph==='end')return;const q=s%16;
 if(q%4===0)tone(150,42,.16,.3);if(q%4===2)hiss(9000,7000,.05,.09,1.5);if(q%8===4)hiss(2200,1500,.12,.13,.8);if(BASS[q])tone(BASS[q]*(q%4===2?2:1),BASS[q]*(q%4===2?2:1),.13,.13,'triangle');if(q===6||q===14||q===3)for(const f of CH[floor(s/16)%2])tone(f,f,.09,.022,'sawtooth')}

/* ---------- events ---------- */
let shake=0,goAt=0,zapAt=null;
function fx(e,V){const[,k,a,b,c,d]=e,q=!S.playing,P=i=>V.P.find(p=>p.id===i),nm=i=>P(i)?.nm||'Someone',me=a===S.meId,at=i=>V.B[i]||{x:0,z:0};
 if(k==='z'){for(let i=1;i<9;i++)puff(a+sin(c)*i*.3,1.3,b+cos(c)*i*.3,1,i%2?COLS[d|0]:'#fffbe0',.6,.13,.3);if(!q)tone(1700,180,.16,.13,'sawtooth')}
 else if(k==='k'){S.buzz(b,350);S.buzz(a,90);const o=at(c);puff(o.x,1.2,o.z,30,'#ffe27a',6,.17,2);puff(o.x,1.2,o.z,14,COLS[P(b)?.co??0],4,.2,2);if(!q){horn(P(a)?.ha);if(me||b===S.meId)shake=.6;say(nm(a)+' zapped '+nm(b))}}
 else if(k==='n'){S.buzz(a,200);const o=at(b);puff(o.x,1.2,o.z,16,'#c9cfd8',4,.13,1.6);if(!q){tone(320,70,.4,.16,'square');say(me?'That was a real robot. −1':nm(a)+' zapped a real robot')}}
 else if(k==='b'){flash(a);if(!q){tone(988,988,.1,.13,'triangle');tone(1319,1319,.22,.13,'triangle',.09);say('Someone visited the '+SPOTS[a].nm.toLowerCase())}}
 else if(k==='o'){S.buzz(a,200);if(!q){tone(240,480,.12,.13,'square');tone(480,240,.2,.13,'square',.12);say(nm(a)+(b?' missed the colour':' moved!'))}}
 else if(k==='d'){if(!q){if(a==='f')hiss(5000,300,.35,.3,2);else[523,659,784].forEach((f,i)=>tone(f,f,.12,.14,'square',i*.08))}}
 else if(k==='g'){goAt=performance.now()}
 else if(k==='w'&&!q)[523,659,784,1047].forEach((f,i)=>tone(f,f,.22,.16,'triangle',i*.1))}

/* ---------- screens ---------- */
function hud(V){const g=S.playing,me=V.P.find(p=>p.id===S.meId),m=V.me,n=V.P.length,bots=V.P.filter(p=>p.bot).length,run=g&&(V.ph==='play'||V.ph==='count'),touch=isTouch(),now=performance.now(),s=ceil(V.pt),c=V.C;
 scores(run?[...V.P].sort((a,b)=>b.score-a.score||a.id-b.id).map(p=>({co:p.co,nm:p.nm,val:p.score,dim:!!p.out,me:p.id===S.meId})):[]);
 kit.badge(g&&V.ph==='play'?floor(s/60)+':'+String(s%60).padStart(2,'0'):'',`Round ${V.r} of ${ROUNDS}`);
 let a='',b='';if(g){if(V.ph==='count'){a='Find yourself';b=S.tv?`Move, and see which robot moves with you. ${max(1,s)}`:`You are the robot under the arrow. ${max(1,s)}`}else if(V.ph==='end');else if(c?.k==='f'){a='Freeze!';b=m?.blown>0&&c.age>FREEZE[0]?'You moved!':''}else if(c?.k==='c'){a=HUES[c.c]+'!';b=`Get on ${HUES[c.c].toLowerCase()}: ${max(1,ceil(HURRY-c.age))}`}else if(me?.out){a='Zapped!';b='Waking up in another robot'}else if(V.ph==='play'&&now-goAt<900)a='Blend in!';
  else if(V.ph==='over'){const w=[...V.P].sort((a,b)=>b.score-a.score)[0];a=w?w.nm:'';b=w?`wins with ${w.score} ${w.score===1?'point':'points'}`:''}}
 if(big(a,b)&&/: [123]$/.test(b))tone(660,660,.08,.14,'triangle');
 tv.update(V.ph==='lobby'||V.ph==='over');todo.hidden=!g||S.tv||V.ph==='end';if(m)[...todo.children].forEach((li,i)=>li.classList.toggle('did',!!(m.did>>i&1)));$('dash').classList.toggle('idle',!m||m.cd>0||m.b<0);
 lobby(S,{show:g&&(V.ph==='lobby'||V.ph==='over'),n,bots,ready:n>1,start:V.ph==='over'?'Back to lobby':'Start game',wait:'Practise blending in. The host starts the game.'});
 kit.results(`Round ${V.r}`,g&&V.ph==='end'?[...V.P].sort((a,b)=>a.place-b.place).map(p=>({co:p.co,nm:p.nm,me:p.id===S.meId,cells:[p.hit+' zapped',(p.got<0?'−':'+')+Math.abs(p.got),p.score+(p.score===1?' pt':' pts')]})):null,V.r<ROUNDS?'Next round':'See the winner');
 const t=TIME-V.pt;hint(g&&V.ph==='play'&&!c&&m?(m.blown>0?'Your cover is blown! Run, then blend back in.':V.r>1?'':t<7?'Stand still at each spot on your list to score. Everyone hears the chime.':t<18?`Work out who is human, face them and ${touch?'tap Zap':'press Space'}: 3 points. A real robot costs you 1.`:t<28?'Do what the DJ says. The real robots always do.':''):'')}

/* ---------- frame loop ---------- */
let shift=1,lob=0,T0=0,last=performance.now();const look=new T.Vector3(),view0={};
function frame(){requestAnimationFrame(frame);const now=performance.now(),dt=min(.1,(now-last)/1000);last=now;T0+=dt;readInput();if(S.mode==='menu')inp.x=inp.z=0;S.advance();if(S.mode==='client'&&!S.buf.length)return;
 const V=view(dt);while(S.events.length)fx(S.events.shift(),V);fit();const menu=!S.playing,port=portrait(),beat=V.t*BPM/60,m=V.me,mine=!menu&&m&&m.b>=0?V.B[m.b]:null;
 shift=lerp(shift,menu?1:0,ease(4,dt));lob=lerp(lob,!menu&&(V.ph==='lobby'||V.ph==='over')?1:0,ease(4,dt));
 const tx=mine?mine.x*(port?.8:.08):0,tz=mine?mine.z*(port?.6:.12):0;look.x=lerp(look.x,tx,ease(4,dt));look.z=lerp(look.z,tz,ease(4,dt));
 const D0=menu?(port?44:36):port?40:max(33,min(48,18.5/Math.tan(PI/10)/(vw/vh)*1.2)),e0=menu?.42:.86,y0=menu?sin(T0*.1)*.4:0;view0.D=lerp(view0.D||D0,D0,ease(3,dt));view0.e=lerp(view0.e||e0,e0,ease(3,dt));view0.y=lerp(view0.y||0,y0,ease(3,dt));
 shake=max(0,shake-dt*1.6);const q=calm?0:shake*shake*1.6,c=cos(view0.e)*view0.D;cam.position.set(look.x+sin(view0.y)*c+(random()-.5)*q,view0.D*sin(view0.e)+(random()-.5)*q,look.z+cos(view0.y)*c);cam.lookAt(look.x,menu?2:0,look.z);
 cam.setViewOffset(vw,vh,S.tv?-lob*vw*.13:port?0:-shift*vw*.17,(port?shift*vh*.24-(1-shift)*vh*.1:0)+(S.tv?0:lob*vh*.1),vw,vh);cam.updateMatrixWorld();
 drawFloor(V.C,beat,dt);drawBall(V.t,V.C?.k==='f');drawPads(menu?0:m?.did||0,dt,beat);drawRobots(V.B,{x:0,y:1.15,z:-13.6,h:0,down:false},dt,beat,V.C?.k==='f'||V.ph==='end');
 const blown=V.B.filter(b=>b.who);sync(beams,blown,o=>beam(COLS[V.P.find(p=>p.id===o.who)?.co??0]),(g,o)=>{const p=V.P.find(p=>p.id===o.who),col=COLS[p?.co??0];if(g.co!==col){g.co=col;g.children.forEach(k=>k.material.color.set(col))}g.position.set(o.x,0,o.z)});
 for(const p of V.P){let l=labs.get(p.id);if(!l)labs.set(p.id,l=makeLabel());const o=blown.find(b=>b.who===p.id);putLabel(l,p,p.id===S.meId,!o||menu,o?.x||0,2.6,o?.z||0)}for(const[id,l]of labs)if(!V.P.some(p=>p.id===id)){l.remove();labs.delete(id)}
 youRing.visible=arrow.visible=!!mine;aimRing.visible=false;if(mine){const cnt=V.ph==='count';youRing.position.set(mine.x,.06,mine.z);youRing.scale.setScalar(cnt?1.5+sin(T0*8)*.3:1);arrow.position.set(mine.x,(cnt?3.1:2.9)+sin(T0*5)*.12,mine.z);arrow.scale.setScalar(cnt?1.7:1.05);arrow.rotation.y=T0*2;
  const i=V.ph==='count'||V.ph==='end'?-1:aim(V.B,m.b);if(i>=0&&m.cd<=0){aimRing.visible=true;aimRing.position.set(V.B[i].x,.07,V.B[i].z)}}
 drawPuffs(dt);music(V);hud(V);R.render(scene,cam)}
S.menu();frame();
Object.defineProperty(window,'__fd',{value:{S,inp}});
