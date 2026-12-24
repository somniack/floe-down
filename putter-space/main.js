// Putter Space: wires the rules, the snack galaxy and the hamsters to the shared shell.
import {$,clamp,lerp,ease,mixRows,num,wrap,angLerp,COLS} from '../shared/util.js';
import {T,scene,cam,R,calm,fit,portrait,vw,vh,puff,drawPuffs} from '../shared/stage.js';
import {Session} from '../shared/session.js';
import {initInput,raw,isTouch} from '../shared/input.js';
import {tone,hiss} from '../shared/audio.js';
import {initShell,hooks,profile,say,big,hint,scores,lobby,hudKit} from '../shared/shell.js';
import {initTv} from '../shared/tv.js';
import {World,unpack,bodies,perch,trial,COURSES,HOLES,REST,FLY,IN,LOST,X2,Z2} from './world.js';
import {setCourse,drawCourse,drawSprinkles,boing} from './space.js';
import {COATS,drawHamsters,drawAim,clearAll} from './hamsters.js';
const{sin,cos,min,max,floor,ceil,random,hypot,atan2,PI,abs}=Math;
/* a and p are the live aim and charge, for others to see. sa and sp are the last shot, n counts shots. */
const inp={n:0,a:-1,p:0,sa:0,sp:0};
const game={id:'putterspace',inp,unpack,menuBots:4,soloBots:4,botNames:['Buzz Nibble','Peanut','Neil','Biscuit','Sputnut','Gizmo','Waffles','Pip'],makeWorld(mode){const w=new World();if(mode==='menu')w.demo=true;return w},
 packIn:i=>[i.n,Math.round(i.a*100)/100,Math.round(i.p*50)/50,Math.round(i.sa*1e4)/1e4,Math.round(i.sp*1e3)/1e3],readIn:v=>({n:num(v[0],0,1e9)|0,a:num(v[1],-7,7),p:num(v[2],0,1),sa:num(v[3],-7,7),sp:num(v[4],0,1)})};
const S=new Session(game,profile('ps.coat'),hooks(()=>{clearAll();spot=''}));let spot='';
initShell(S,{id:game.id,title:['Putter','Space'],tagline:'Bend it round the melon and into the black hole.',optKey:'ps.coat',opts:COATS,optLabel:'Hamster',touch:'Putt',
 onPick(key,i){const p=S.W.P.find(p=>p.id===S.meId);if(S.mode!=='menu'||!p)return;if(key==='co'){const o=S.W.P.find(q=>q!==p&&q.co===i);if(o)o.co=p.co}p[key]=i},onStart(){if(S.W.ph==='over')S.W.lobby();else S.W.start()}});
initInput();
/* The stick points, and the aim stays where it was left. Hold Putt for power, let go to shoot. */
const tv=initTv(S,{name:'Putter Space',opts:COATS,optLabel:'Hamster',go(){const w=S.W;w.ph==='over'?w.lobby():w.start()},label:()=>({lobby:'Start game',end:S.W.hole>=HOLES?'See the winner':'Next hole',over:'Back to lobby'})[S.W.ph]||'',
 put(p,k,dt){const w=S.W,i=p.i,o={n:i.n,a:i.a,p:0,sa:i.sa,sp:i.sp,k:w.ci+':'+w.hole+':'+p.on+':'+p.str,c:0,h:k.h},ready=p.st===REST&&w.ph!=='count'&&w.ph!=='end';if(o.k!==i.k)o.a=p.a;if(hypot(k.x,k.z)>.35)o.a=atan2(k.z,k.x);o.a=wrap(p.a+clamp(wrap(o.a-p.a),-1.5,1.5));
  if(ready&&k.h&&(i.c||!i.h)){o.c=(i.c||0)+dt/1.15;const c=o.c%2;o.p=c<1?c:2-c}else if(ready&&k.on&&!k.h&&i.p>.03){o.sa=o.a;o.sp=i.p;o.n++}return o},
 view(p){const w=S.W,on=w.ph==='play'||w.ph==='lobby';return{act:'Putt',ready:on&&p.st===REST,score:p.score,note:p.st===IN&&w.ph==='play'?p.str===1?'Hole in one!':'In! Wait for the others.':w.ph==='count'?'Fewest strokes wins.':on&&w.hole<2&&p.str<2?'Point with the stick. Hold Putt for power, let go to shoot.':'',stats:on?[['Strokes',p.str],...p.star?[['Stars',p.star]]:[]]:[]}}});
const kit=hudKit(S,()=>S.W.next());

/* ---------- aiming: point with the mouse or stick, or turn with the arrow keys; hold to charge ---------- */
let mouse=null,charge=0,held=false,hum=0;const ray=new T.Raycaster(),flat=new T.Plane(new T.Vector3(0,0,1),0),hitAt=new T.Vector3(),ndc=new T.Vector2();
addEventListener('pointermove',e=>{if(e.pointerType==='mouse')mouse=[e.clientX,e.clientY]});addEventListener('keydown',e=>{if(/^(Arrow|Key[WASD])/.test(e.code))mouse=null});
function aiming(V,me,dt){const k=raw(),ready=me&&me.st===REST&&V.ph!=='count'&&V.ph!=='end',key=V.ci+':'+V.hole+':'+me?.on;if(!me)return;if(key!==spot){spot=key;if(!mouse)inp.a=me.a}
 const port=portrait(),sx=k.x,sy=k.z;if(hypot(sx,sy)>.35){mouse=null;inp.a=port?atan2(sx,-sy):atan2(sy,sx)}else if(k.kx||k.kz){const s=(k.kx||k.kz);aiming.v=min(2.6,(aiming.v||.5)+dt*3.2);inp.a=wrap(inp.a+s*aiming.v*dt)}else aiming.v=.35;
 if(mouse&&!isTouch()){ndc.set(mouse[0]/vw*2-1,1-mouse[1]/vh*2);ray.setFromCamera(ndc,cam);if(ray.ray.intersectPlane(flat,hitAt))inp.a=atan2(-hitAt.y-me.z,hitAt.x-me.x)}
 inp.a=wrap(me.a+clamp(wrap(inp.a-me.a),-1.5,1.5));
 if(k.b&&ready){if(!held){held=true;charge=0}charge+=dt/1.15;const c=charge%2;inp.p=c<1?c:2-c;if(performance.now()-hum>70){hum=performance.now();tone(180+inp.p*420,190+inp.p*430,.07,.05,'triangle')}}
 else{if(held&&ready&&!k.b&&inp.p>.03){inp.sa=inp.a;inp.sp=inp.p;inp.n++;held=false}if(!k.b)held=false;inp.p=0}}
const BB=[];
function view(){const w=S.W;let V;if(S.mode!=='client')V={ph:w.ph,pt:w.pt,hole:w.hole,ci:w.ci,tt:w.tt,stars:w.stars,P:w.P.map(p=>({...p,h:p.aim}))};
 else{const{A,B,L,k}=S.window(),same=A.ci===B.ci&&B.tt>=A.tt;V={...L,ci:B.ci,hole:B.hole,tt:same?lerp(A.tt,B.tt,min(k,1.4)):B.tt,stars:B.stars,P:mixRows(A.P,B.P,same?k:1,5)}}
 bodies(COURSES[V.ci],V.tt,BB);for(const p of V.P)if(p.st===REST&&BB[p.on])perch(p,BB);return V}

/* ---------- events ---------- */
let shake=0,goAt=0;const at=(x,z,n,c,v,s)=>puff(x,-z,.4,n,c,v,s,.7);
function fx(e,V){const[,k,a,b,c,d]=e,q=!S.playing,P=i=>V.P.find(p=>p.id===i),nm=i=>P(i)?.nm||'Someone',me=a===S.meId,col=i=>COLS[P(i)?.co??0];
 if(k==='s'){at(b,c,8,'#fffaf0',2.5,.13);if(!q){hiss(700+d*900,2600,.14,me?.16:.05,1);tone(240+d*200,120,.12,me?.18:.05,'triangle')}}
 else if(k==='b'){at(a,b,4,'#fffaf0',2,.1);boing(a,b);if(!q)tone(300+random()*80,170,.1,.08,'triangle')}
 else if(k==='l'){at(a,b,5,'#ffd97a',1.6,.1);if(!q)tone(170,110,.1,.09,'sine')}
 else if(k==='o'){at(a,b,14,'#ff7fa5',3,.14);if(!q)tone(300,1200,.25,.11,'sine')}
 else if(k==='f'){S.buzz(a,350);at(b,c,22,'#ff7a1f',4,.2);if(!q){hiss(1200,300,.4,.17,.8);say(nm(a)+' got toasted')}}
 else if(k==='v'){if(!q&&me){tone(700,90,.6,.13,'sine');say('Lost in space: one extra stroke')}}
 else if(k==='i'){S.buzz(a,150);const h=COURSES[V.ci].hole;at(h[0],h[1],30,col(a),6,.2);at(h[0],h[1],16,'#ffd23f',4,.16);if(!q){[523,659,784,1047].forEach((f,i)=>tone(f,f,.16,me?.17:.06,'triangle',i*.07));if(me)shake=.45;say(b===1?'Hole in one for '+nm(a)+'!':`${nm(a)} is in, ${b} strokes`)}}
 else if(k==='h'){if(!q)say('Hurry up! 25 seconds left')}
 else if(k==='t'){at(b,c,14,'#ffd23f',4,.14);if(!q&&me)[880,1175,1568].forEach((f,i)=>tone(f,f,.1,.13,'triangle',i*.05))}
 else if(k==='k'){S.buzz(a,60);S.buzz(b,60);at(c,d,12,'#fffaf0',4,.14);if(!q){tone(900,500,.07,.15,'square');if(me||b===S.meId){shake=max(shake,.4);say(nm(a)+' and '+nm(b)+' collided')}}}
 else if(k==='g'){goAt=performance.now();if(!q)tone(880,880,.35,.18,'triangle')}
 else if(k==='w'&&!q)[523,659,784,1047].forEach((f,i)=>tone(f,f,.22,.15,'triangle',i*.1))}

/* ---------- screens ---------- */
const strokes=n=>n+(n===1?' stroke':' strokes');let tick=0;
function hud(V){const g=S.playing,me=V.P.find(p=>p.id===S.meId),n=V.P.length,bots=V.P.filter(p=>p.bot).length,run=g&&(V.ph==='play'||V.ph==='count'),touch=isTouch(),now=performance.now(),s=ceil(V.pt),last=V.hole>=HOLES;
 scores(run?[...V.P].sort((a,b)=>b.score-a.score||a.id-b.id).map(p=>({co:p.co,nm:p.nm,val:p.score,dim:p.st===IN,me:p.id===S.meId})):[]);kit.badge(g&&V.ph==='play'?floor(s/60)+':'+String(s%60).padStart(2,'0'):'',`Hole ${V.hole} of ${HOLES}`+(S.tv?'':`. ${strokes(me?.str||0)}`));
 let a='',b='';if(g){if(V.ph==='count'){a=COURSES[V.ci].nm;b=`Hole ${V.hole} of ${HOLES}. Fewest strokes wins. ${max(1,s)}`}else if(V.ph==='play'){if(me?.st===IN){a=me.str===1?'Hole in one!':'In!';b=strokes(me.str)}else if(now-goAt<800)a='Putt!';else if(s<=5&&s>0)a=String(s)}else if(V.ph==='over'){const w=[...V.P].sort((a,b)=>b.score-a.score)[0];a=w?w.nm:'';b=w?`is the top hamster with ${w.score} points`:''}}
 tv.update(V.ph==='lobby'||V.ph==='over');big(a,b);if(s!==tick){tick=s;if(run&&s<=(V.ph==='count'?3:5)&&s>0&&me?.st!==IN)tone(440,440,.1,.15,'triangle')}
 $('dash').classList.toggle('idle',!me||me.st!==REST||V.ph==='count');lobby(S,{show:g&&(V.ph==='lobby'||V.ph==='over'),n,bots,ready:n>0,start:V.ph==='over'?'Back to lobby':'Start game',wait:'Practise your putting. The host starts the game.'});
 kit.results(COURSES[V.ci].nm,g&&V.ph==='end'?[...V.P].sort((a,b)=>a.place-b.place||b.got-a.got).map(p=>({co:p.co,nm:p.nm,me:p.id===S.meId,cells:[p.place<9?strokes(p.str):'Not in',p.star?p.star+(p.star===1?' star':' stars'):'','+'+p.got,p.score+' pts']})):null,last?'See the winner':'Next hole');
 hint(g&&me&&me.st===REST&&(V.ph==='play'&&V.hole===1||V.ph==='lobby'&&!isTouch()&&!me.str)?me.str<1?touch?'Drag to aim. Hold Putt for power, let go to shoot.':'Aim with the mouse or arrow keys. Hold click or Space for power, let go to shoot.':me.str<2?'Planets bend your shot. The black hole pulls you in when you get close.':me.str<3?'Stars are worth 2 points. Hit a friend to knock them off their planet.':'':'')}

/* ---------- frame loop ---------- */
let shift=1,lob=0,T0=0,last=performance.now(),D=0,sway=0;const TAN=Math.tan(PI/10);
function frame(){requestAnimationFrame(frame);const now=performance.now(),dt=min(.1,(now-last)/1000);last=now;T0+=dt;S.advance();if(S.mode==='client'&&!S.buf.length)return;
 fit();const V=view(),menu=!S.playing,port=portrait(),me=V.P.find(p=>p.id===S.meId);setCourse(V.ci);while(S.events.length)fx(S.events.shift(),V);shift=lerp(shift,menu?1:0,ease(4,dt));lob=lerp(lob,!menu&&(V.ph==='lobby'||V.ph==='over')?1:0,ease(4,dt));
 /* On a tall screen the course stands on end, so the whole hole still fits. */
 const as=vw/vh,want=menu?(port?46/(2*TAN):36/(2*TAN)):port?max(48,29/as)/(2*TAN):max(30,47/as)/(2*TAN);D=lerp(D||want,want,ease(3,dt));sway=lerp(sway,menu&&!calm?sin(T0*.12)*7:0,ease(2,dt));shake=max(0,shake-dt*1.8);const q=calm?0:shake*shake*1.4,cx=menu&&!port?-2:0;
 cam.up.set(port&&!menu?1:0,port&&!menu?0:1,0);cam.position.set(cx+sway+(random()-.5)*q,(random()-.5)*q,D);cam.lookAt(cx,0,0);cam.setViewOffset(vw,vh,S.tv?-lob*vw*.13:port?0:-shift*vw*.13,port?shift*vh*.24-(1-shift)*vh*.03+lob*vh*.1:S.tv?0:lob*vh*.07,vw,vh);cam.updateMatrixWorld();
 if(!menu&&me){aiming(V,me,dt);me.h=inp.a;me.pow=inp.p}
 const aim=!menu&&me&&me.st===REST&&V.ph!=='end';let path=null;if(aim){path=[];trial(COURSES[V.ci],V.tt,me,inp.a,held?inp.p:.45,held?.35+.95*inp.p:.5,1/60,path)}drawAim(path,held?inp.p:0,T0);
 drawCourse(BB,V.stars,T0,dt,port&&!menu?-PI/2:0);drawSprinkles(T0);drawHamsters(V.P,dt,T0,{meId:S.meId,menu,still:V.ph==='end',port:port&&!menu});drawPuffs(dt);hud(V);R.render(scene,cam)}
S.menu();frame();
Object.defineProperty(window,'__fd',{value:{S,inp}});
