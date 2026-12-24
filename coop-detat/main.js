// Coop d'État: wires the rules, the hens and the palace yard to the shared shell.
import {$,clamp,lerp,ease,mixRows,num} from '../shared/util.js';
import {T,scene,cam,R,sun,calm,fit,portrait,vw,vh,puff,drawPuffs} from '../shared/stage.js';
import {Session} from '../shared/session.js';
import {initInput,raw,isTouch} from '../shared/input.js';
import {tone,hiss} from '../shared/audio.js';
import {initShell,hooks,profile,say,big,hint,scores,lobby,hudKit} from '../shared/shell.js';
import {initTv} from '../shared/tv.js';
import {World,unpack,drive,YARDS,ROUNDS,KINDS,CALM} from './world.js';
import {drawGrid,drawEggs,drawBlasts,blast,clearYard} from './yard.js';
import {HATS,drawHens,squash,clearHens} from './hens.js';
const{sin,cos,min,max,floor,ceil,random,hypot,PI}=Math;
const inp={n:0,x:0,z:0};
const game={id:'coopdetat',inp,unpack,menuBots:5,soloBots:5,botNames:['Che Gueyolka','Hennifer','Eggatha','Cluck Norris','Yolko Ono','Robespeckle','Marie Hentoinette','Comrade Peck'].map(n=>n.slice(0,12)),makeWorld(mode){const w=new World();if(mode==='menu')w.demo=true;return w},
 packIn:i=>[i.x,i.z,i.n],readIn:v=>({x:num(v[0],-1,1),z:num(v[1],-1,1),n:num(v[2],0,1e9)|0})};
const S=new Session(game,profile('cd.hat'),hooks(()=>{clearHens();clearYard()}));
initShell(S,{id:game.id,title:['Coop','d’État'],tagline:'Lay it. Leg it. Be the last hen standing.',optKey:'cd.hat',opts:HATS,optLabel:'Hat',touch:'Lay',
 onPick(key,i){const p=S.W.P.find(p=>p.id===S.meId);if(S.mode!=='menu'||!p)return;if(key==='co'){const o=S.W.P.find(q=>q!==p&&q.co===i);if(o)o.co=p.co}p[key]=i},onStart(){if(S.W.ph==='over')S.W.lobby();else S.W.start()}});
initInput();
const tv=initTv(S,{name:'Coop d’État',opts:HATS,optLabel:'Hat',go(){const w=S.W;w.ph==='over'?w.lobby():w.start()},label:()=>({lobby:'Start game',end:S.W.round<ROUNDS?'Next round':'See the winner',over:'Back to lobby'})[S.W.ph]||'',
 view(p){const w=S.W,on=w.ph==='play'||w.ph==='lobby';return{act:p.out?'Lob':'Lay',ready:on&&(p.out?!(p.cd>0):w.Q.filter(q=>q.o===p.id&&!q.toss).length<p.cap),score:p.score,note:w.ph==='lobby'?'Practise. Lay an egg, then get round a corner.':w.ph==='count'?'Last hen standing wins the round.':p.out&&w.ph==='play'?'You’re on the wall. Lob eggs at them.':'',
  stats:p.out||w.ph==='over'?[]:[['Eggs',p.cap],['Blast',p.rng],['Speed',p.spd+1],...p.kick?[['Boots','']]:[],...p.hat?[['Saucepan','']]:[]]}}});
const kit=hudKit(S,()=>S.W.next());
let wasB=false;function readInput(){const k=raw(),x=k.kx||k.x,z=k.kz||k.z,m=max(1,hypot(x,z));inp.x=Math.round(x/m*100)/100;inp.z=Math.round(z/m*100)/100;if(k.b&&!wasB)inp.n++;wasB=k.b}
/* What to draw this frame. Guests move their own hen ahead of the host. */
function view(dt){const w=S.W;if(S.mode!=='client')return{ph:w.ph,pt:w.pt,r:w.round,yi:w.yi,cl:w.cl,champ:w.champ,G:w.G,Q:w.Q,P:w.P};
 const{A,B,L,k}=S.window(),v={...L,cl:L.cl<0||A.cl<0?L.cl:lerp(A.cl,B.cl,k),P:mixRows(A.P,B.P,k,2.5),Q:mixRows(A.Q,B.Q,k,2.5)},s=L.P.find(p=>p.id===S.meId),m=v.P.find(p=>p.id===S.meId);if(!s||!m)return v;
 const free=L.ph!=='count'&&L.ph!=='end';if(S.pred&&S.pred.out!==s.out)S.pred=null;const p=S.predict(s,dt,s=>({...s}),(p,h)=>{p.spd=s.spd;p.stun=s.stun;if(free)drive(p,inp.x,inp.z,L.G,L.Q,h);else p.vx=p.vz=0},{far:1.8,rate:6});Object.assign(m,{x:p.x,z:p.z,h:p.h,out:s.out});return v}

/* ---------- events ---------- */
let shake=0,goAt=0,stoneAt=0,boomAt=0;
function fx(e,V){const[,k,a,b,c,d,f,g]=e,q=!S.playing,P=i=>V.P.find(p=>p.id===i),nm=i=>P(i)?.nm||'Someone',mine=a===S.meId,me=P(S.meId),now=performance.now();
 if(k==='x'){blast(a,b,[c,d,f,g]);puff(a,.3,b,8,'#ffd25a',3.4,.14,1.6);if(!q){if(now-boomAt>45){boomAt=now;hiss(900,120,.34,.2,.7);tone(150,42,.26,.22)}if(me)shake=max(shake,min(.5,.75/(1+hypot(me.x-a,me.z-b)*.35)))}}
 else if(k==='l'){squash(a);if(!q)tone(mine?520:430,mine?300:280,.09,mine?.17:.05,'triangle')}
 else if(k==='t'){squash(a);if(!q)tone(300,720,.18,mine?.15:.05,'triangle')}
 else if(k==='o'){S.buzz(a,350);if(b&&b!==a)S.buzz(b,90);const p=P(a);puff(c,.6,d,22,'#fff3dc',3.4,.13,1.7);if(!q){[620,760,500,340].forEach((F,i)=>tone(F,F*.8,.09,mine?.18:.09,'sawtooth',i*.07));if(mine)shake=max(shake,.6);say(!b?nm(a)+' was flattened':b===a?nm(a)+' scrambled themselves':`${nm(b)} scrambled ${nm(a)}`)}}
 else if(k==='h'){S.buzz(a,150);puff(b,1,c,10,'#aeb9bf',3,.1,1.5);if(!q){tone(1250,1180,.5,.16,'triangle');if(mine)say('Your saucepan saved you')}}
 else if(k==='p'){S.buzz(a,40);puff(c,.5,d,8,'#ffd25a',2,.09,1.4);if(!q&&mine){[660,880,1100].forEach((F,i)=>tone(F,F,.09,.13,'triangle',i*.05));say(KINDS[b]||'')}}
 else if(k==='k'){if(!q)tone(220,90,.1,.18)}
 else if(k==='b'){puff(a,.2,b,5,'#d97a63',2.4,.13,.8);if(!q){tone(90,45,.12,.12);shake=max(shake,.13)}}
 else if(k==='z'){stoneAt=now;if(!q)[392,370,349,330].forEach((F,i)=>tone(F,F,.16,.15,'sawtooth',i*.13))}
 else if(k==='g'){goAt=now;if(!q)[523,523,784].forEach((F,i)=>tone(F,F,.12,.16,'square',i*.09))}
 else if(k==='w'&&!q)[523,659,784,1047].forEach((F,i)=>tone(F,F,.22,.16,'triangle',i*.1))}

/* ---------- screens ---------- */
function hud(V){const g=S.playing,me=V.P.find(p=>p.id===S.meId),n=V.P.length,bots=V.P.filter(p=>p.bot).length,run=g&&(V.ph==='play'||V.ph==='count'),touch=isTouch(),now=performance.now(),s=ceil(V.pt),w=V.P.find(p=>p.id===V.champ);
 scores(run?[...V.P].sort((a,b)=>b.score-a.score||a.id-b.id).map(p=>({co:p.co,nm:p.nm,val:p.score,dim:p.out,me:p.id===S.meId})):[]);
 kit.badge(g&&V.ph==='play'?V.cl>=0?V.P.filter(p=>!p.out).length+' left':floor(s/60)+':'+String(s%60).padStart(2,'0'):'',S.tv?`Round ${V.r} of ${ROUNDS}`:me?.out?`Round ${V.r} of ${ROUNDS}. On the wall`:`Round ${V.r} of ${ROUNDS}. Eggs ${me?.cap||1}, blast ${me?.rng||2}`);
 let a='',b='';if(g){if(V.ph==='count'){a=String(max(1,s));b=YARDS[V.yi].nm+'. Last hen standing wins the round.'}else if(V.ph==='play'){if(now-goAt<800)a='Lay!';else if(V.cl>=0&&now-stoneAt<1800){a='Palace falling!';b='Stones land from the outside in.'}else if(me?.out&&me.stun>0){a='Scrambled!';b='Lob eggs from the wall. Each hen you catch is worth 2.'}}else if(V.ph==='over'){const t=[...V.P].sort((a,b)=>b.score-a.score||b.won-a.won)[0];a=t?t.nm:'';b=t?`rules the roost with ${t.score} points`:''}}
 if(big(a,b)&&/^\d$/.test(a))tone(330,330,.12,.2,'triangle');
 $('dash').textContent=me?.out?'Lob':'Lay';$('dash').classList.toggle('idle',!me||(me.out?me.cd>0:V.Q.length>0&&S.isHost&&V.Q.filter(q=>q.o===me.id&&!q.toss).length>=me.cap));
 tv.update(V.ph==='lobby'||V.ph==='over');lobby(S,{show:g&&(V.ph==='lobby'||V.ph==='over'),n,bots,ready:n>1,start:V.ph==='over'?'Back to lobby':'Start game',wait:'Practise your laying. The host starts the game.'});
 kit.results(w?w.nm+' takes the palace':'Nobody left standing',g&&V.ph==='end'?[...V.P].sort((a,b)=>a.place-b.place||b.got-a.got).map(p=>({co:p.co,nm:p.nm,me:p.id===S.meId,cells:[p.ko+(p.ko===1?' knockout':' knockouts'),'+'+p.got,p.score+' pts']})):null,V.r<ROUNDS?'Next round':'See the winner');
 const t=CALM-V.pt;hint(g&&V.ph==='play'&&V.r===1&&me&&V.cl<0?me.out?`${touch?'Tap Lob':'Press Space'} to throw an egg three squares into the yard.`:t<6?`${touch?'Tap Lay':'Press Space'} to lay an egg, then get round a corner before it blows.`:t<13?'Break crates to find eggs, chillies, speed, boots and saucepans.':t<19?'Every knockout is worth 2. Winning the round is worth 5.':'':'')}

/* ---------- frame loop ---------- */
const ring=new T.Mesh(new T.RingGeometry(.42,.52,36).rotateX(-PI/2),new T.MeshBasicMaterial({color:'#fff',transparent:true,opacity:.9,depthWrite:false}));scene.add(ring);
let shift=1,lob=0,T0=0,last=performance.now();const look=new T.Vector3(),cv={};
function frame(){requestAnimationFrame(frame);const now=performance.now(),dt=min(.1,(now-last)/1000);last=now;T0+=dt;readInput();if(S.mode==='menu')inp.x=inp.z=0;S.advance();if(S.mode==='client'&&!S.buf.length)return;
 const V=view(dt);while(S.events.length)fx(S.events.shift(),V);fit();const menu=!S.playing,port=portrait()&&vw<vh,as=vw/vh,me=menu?null:V.P.find(p=>p.id===S.meId);shift=lerp(shift,menu?1:0,ease(4,dt));lob=lerp(lob,!menu&&(V.ph==='lobby'||V.ph==='over')?1:0,ease(4,dt));
 /* Wide screens see the whole yard. Tall ones follow your hen. */
 const wide=V.ph==='end'||V.ph==='count'&&V.pt>1.8,tx=port&&me&&!wide?clamp(me.x,-3.6,3.6):0,tz=port&&me&&!wide?clamp(me.z*.2,-1,1):0;look.x=lerp(look.x,tx,ease(4,dt));look.z=lerp(look.z,tz,ease(4,dt));
 const TAN=Math.tan(PI/10),fitD=max(15.2,18.6/as)/(2*TAN),D0=menu?(port?28:21):port?wide?fitD:max(12,10.6/as)/(2*TAN):fitD,e0=menu?.62:1.12,y0=menu?sin(T0*.1)*.3:0;for(const[k,q]of[['D',D0],['e',e0],['y',y0]])cv[k]=lerp(cv[k]??q,q,ease(3,dt));
 shake=max(0,shake-dt*1.7);const q=calm?0:shake*shake*.7,c=cos(cv.e)*cv.D;cam.position.set(look.x+sin(cv.y)*c+(random()-.5)*q,cv.D*sin(cv.e)+(random()-.5)*q,look.z+cos(cv.y)*c);cam.lookAt(look.x,0,look.z);cam.setViewOffset(vw,vh,S.tv?-lob*vw*.13:port?0:-shift*vw*.17,(port?shift*vh*.24-(1-shift)*vh*.035:-(1-shift)*vh*.02)+(S.tv?0:lob*vh*(port?.12:.06)),vw,vh);cam.updateMatrixWorld();
 drawGrid(V.G,V.yi,V.ph==='play'?V.cl:-1,T0);drawEggs(V.Q,T0,dt);drawBlasts(dt);drawHens(V.P,dt,T0,{meId:S.meId,menu,quiet:V.ph==='count',champ:V.ph==='end'?V.champ:0});ring.visible=!!me&&!(me.out&&me.stun>0);if(me)ring.position.set(me.x,me.out?.66:.03,me.z);drawPuffs(dt);hud(V);R.render(scene,cam)}
S.menu();frame();
Object.defineProperty(window,'__fd',{value:{S,inp}});
