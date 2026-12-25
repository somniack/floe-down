// Butte Heads: wires the climb, the goats and the towers to the shared shell.
import {$,COLS,clamp,lerp,ease,mixRows} from '../shared/util.js';
import {T,scene,cam,R,sun,calm,fit,portrait,vw,vh,puff,drawPuffs} from '../shared/stage.js';
import {Session} from '../shared/session.js';
import {initInput,raw,isTouch} from '../shared/input.js';
import {audio,tone,hiss} from '../shared/audio.js';
import {initShell,hooks,profile,say,big,hint,scores,lobby,hudKit,el} from '../shared/shell.js';
import {initTv,steps} from '../shared/tv.js';
import {split,unsplit} from './split.js';
import {World,unpack,readIn,ROUNDS,FLOODS} from './world.js';
import {RG,C,H,BUTTES,SHAKE,hop} from './climb.js';
import {setTower,drawTower,drumHit,bellPos,ledgePos,place,theme,tower,LOOK} from './tower.js';
import {HORNS,drawGoats,clearGoats} from './goats.js';
const{sin,cos,min,max,ceil,floor,random,PI,abs,hypot}=Math;
const inp={x:0,j:0,jn:0,n:0},off={x:0,z:0,t:0};
const game={id:'butteheads',inp,unpack,readIn,packIn:i=>[i.x,i.j,i.jn,i.n],menuBots:6,soloBots:5,botNames:['Billy','Nanny','Gruff','Vincent van Goat','Bleatrice','Hoofdini','Chevre','Butterscotch'],makeWorld(m){const w=new World();if(m==='menu'){w.demo=1;w.tower(floor(random()*3))}return w}};
game.botNames[3]='Van Goat';
const S=new Session(game,profile('bh.horn'),hooks(()=>{clearGoats();off.x=off.z=0}));
initShell(S,{id:game.id,title:['Butte','Heads'],tagline:'Eight goats, one rock, and the water is rising.',optKey:'bh.horn',opts:HORNS,optLabel:'Horns',touch:'Jump',
 onPick(key,i){const p=S.W.P.find(p=>p.id===S.meId);if(S.mode!=='menu'||!p)return;if(key==='co'){const o=S.W.P.find(q=>q!==p&&q.co===i);if(o)o.co=p.co}p[key]=i},onStart(){if(S.W.ph==='over')S.W.lobby();else S.W.start()}});
const tv=initTv(S,{name:'Butte Heads',opts:HORNS,optLabel:'Horns',...steps(S,()=>S.W.round<ROUNDS?'Next butte':'See the winner'),
 put:(p,k)=>({x:abs(k.x)>.25?clamp(k.x*1.4,-1,1):0,j:k.h,jn:(p.i.jn|0)+k.n,n:(p.i.n|0)+k.m}),
 view(p){const w=S.W,play=w.ph==='play',ok=(play||w.ph==='lobby')&&!(p.wet>0);return{act:'Jump',ready:ok&&!(p.stun>0),act2:p.fin?'Rock':'Butt',ready2:ok&&!(p.cd>0),score:p.score,
  note:p.wet>0?'Swept away! You float back up in a moment.':p.fin&&play?'You made it! Drop rocks on the others.':w.ph==='lobby'||w.ph==='count'||play&&w.round===1&&w.rt<25?'Hold Jump to keep jumping. Butt rivals off ledges to take a bell.':'',
  stats:play?[['Height',max(0,floor(p.z))+' m'],['Bells',p.bells],...p.big>0?[['Big horns','']]:[]]:[]}}});
initInput();const kit=hudKit(S,()=>S.W.next()),flB=el('button',{}),buttB=el('div',{id:'butt',textContent:'Butt'});$('extra').append(flB);$('hud').append(buttB);flB.onclick=()=>{flB.blur();if(S.isHost)S.W.fl=(S.W.fl+1)%3};kit.map.width=96;kit.map.height=560;
/* Space or up jumps, down or X butts. On touch: tap the right side to jump, or the small button to butt. */
const butt=()=>{if(S.playing)inp.n++};buttB.addEventListener('pointerdown',e=>{e.preventDefault();audio();butt()});
addEventListener('keydown',e=>{if(!e.repeat&&/^(ArrowDown|KeyS|KeyX|KeyJ|KeyK)$/.test(e.code)&&document.activeElement?.tagName!=='INPUT'&&!e.metaKey&&!e.ctrlKey)butt()});
let padB=false;function readInput(){const k=raw(),x=k.kx||(abs(k.x)>.25?clamp(k.x*1.4,-1,1):0),j=k.b||k.kz<0?1:0,g=[...navigator.getGamepads?.()||[]].some(g=>g&&(g.buttons[1]?.pressed||g.buttons[2]?.pressed));inp.x=Math.round(x*100)/100;if(j&&!inp.j)inp.jn++;inp.j=j;if(g&&!padB)butt();padB=g}

/* ---------- this frame's state. Guests run their own goat ahead of the host. ---------- */
let was=null;function view(dt){const w=S.W;if(S.mode!=='client'){setTower(w.T.bi,w.T.seed);return{ph:w.ph,pt:w.pt,r:w.round,bi:w.T.bi,rt:w.rt,w:w.w,fl:w.fl,after:w.after,took:w.took,cr:w.cr,K:w.K,P:w.P}}
 const{A,B,L,k}=S.window(),same=A.seed===L.seed;setTower(L.bi,L.seed);const live=clamp(performance.now()/1000+S.offset-L.t,0,.25),run=L.ph==='play'||L.ph==='lobby',v={...L,rt:L.rt+(run?live:0),w:same?lerp(A.w,B.w,min(k,1)):L.w,P:same?mixRows(A.P,B.P,k,5):L.P,K:mixRows(A.K,B.K,k,6)},s=L.P.find(p=>p.id===S.meId),m=v.P.find(p=>p.id===S.meId);if(!s||!m)return v;
 let p=S.pred;const at0=was&&was.seed===L.seed?{x:was.x,z:was.z}:null;
 if(p&&(s.wet>0||s.stun>.1&&!p.stun||p.seed!==L.seed||p.free<=0&&(s.on<0&&s.vz-p.vz>9||(p.lost=s.on===p.on?0:p.lost+dt)>.35)))p=S.pred=null;
 if(!run||s.wet>0){m.x=s.x;m.z=s.wet>0?v.w-.25:s.z;S.pred=null}
 else{const e={T:tower,rt:v.rt,gone:new Set([...L.cr].filter(([,t])=>t>=SHAKE).map(([i])=>i))};p=S.predict(s,dt,s=>({...s,n:inp.n,jn:inp.jn,buf:0,coy:0,lost:0,up:s.vz>15?1:0,seed:L.seed}),(p,h)=>{const d=hop(p,inp,h,e);if(d==='spring')drumHit(p.spr);if(d==='jump')tone(330,560,.1,.09,'triangle');if(d==='dash')hiss(700,2600,.14,.12,1.1)},{far:5,rate:5});
  if(p.on>=0)p.z=tower.L[p.on].z;Object.assign(m,{x:p.x,z:p.z,vx:p.vx,vz:p.vz,f:p.f,on:p.on,dash:p.dash,cd:p.cd,stun:p.stun})}
 /* If the host disagreed, glide to the new place instead of jumping there. */
 if(at0&&S.pred!==was.pred&&hypot(at0.x-m.x,at0.z-m.z)<6){off.x=at0.x-m.x;off.z=at0.z-m.z}const q=1-ease(11,dt);off.x*=q;off.z*=q;m.x+=off.x;m.z+=off.z;was={x:m.x,z:m.z,seed:L.seed,pred:S.pred};return v}

/* ---------- events ---------- */
let shake=0,goAt=0;const meh=(f,v=.09)=>{for(let i=0;i<7;i++)tone(f*(i%2?1.09:1)*(1-i*.02),f*(1-i*.02),.055,v,'sawtooth',i*.05)};
function fx(e,V){const[,k,a,b,c]=e,q=!S.playing,P=i=>V.P.find(p=>p.id===i),nm=i=>P(i)?.nm||'Someone',me=S.meId,near=p=>p&&!q&&(S.tv||hypot(p.x-(P(me)?.x||0),p.z-(P(me)?.z||0))<14),pos=p=>p?place(RG+.6,p.x,p.z+.7):null,own=S.mode==='client'&&a===me;
 if(k==='b'){if(!own)drumHit(a);const l=ledgePos(a);if(l)puff(...l,8,'#fff0d2',3,.14,1.4);if(!q)tone(130,240,.2,.14)}
 else if(k==='j'){if(!q&&a===me&&!own)tone(330,560,.1,.09,'triangle')}
 else if(k==='d'){if(!q&&a===me&&!own)hiss(700,2600,.14,.12,1.1)}
 else if(k==='k'){S.buzz(b,300);S.buzz(a,60);const p=pos(P(b));if(p){puff(...p,c===2?16:12,'#ffe14d',5,.17,1.4);puff(...p,6,'#fff',3,.2,1)}if(near(P(b))){tone(170,60,.16,.24,'square');tone(900,300,.08,.12)}if(a===me||b===me){shake=.5;meh(b===me?420:300)}if(!q&&b===me)say(nm(a)+(c===1?' butted you and took a bell':' butted you'));else if(!q&&a===me)say(c===2?'Clash!':c===1?'You took a bell from '+nm(b):'You butted '+nm(b))}
 else if(k==='h'){const p=pos(P(b));if(p)puff(...p,8,'#fff',2.6,.16,1);if(near(P(b)))tone(500,190,.13,.15,'triangle')}
 else if(k==='o'){S.buzz(b,300);const p=pos(P(b));if(p)puff(...p,14,'#8b6a54',5,.22,1.6);if(near(P(b)))tone(120,50,.2,.26,'square');if(b===me&&!q){shake=.55;say(nm(a)+' dropped a rock on you')}}
 else if(k==='r'){if(!q&&a===me)hiss(300,120,.3,.16,.8)}
 else if(k==='c'){const l=ledgePos(a);if(l){puff(...l,10,'#b0703a',3,.2,.8)}}
 else if(k==='s'){S.buzz(a,400);const p=place(RG,b,c);puff(p[0],c+.3,p[2],22,theme.foam,5,.24,2.6);if(!q&&a===me){shake=.4;hiss(1500,250,.5,.25,.6);say('Swept away!')}}
 else if(k==='i'){const p=bellPos(a),i=tower.I[a];S.buzz(b,30);if(p)puff(...p,10,i.k===1?'#ff7a2a':'#ffe14d',3,.13,1.4);if(!q&&b===me&&i){if(i.k===0){tone(1319,1319,.3,.14);tone(1976,1976,.4,.08,'sine',.03)}else if(i.k===1){say('Hot chili!');hiss(400,3000,.5,.2,.8)}else{say('Big horns! Nobody can butt you');[392,523,659].forEach((f,i)=>tone(f,f,.14,.13,'square',i*.07))}}}
 else if(k==='f'){S.buzz(a,200);if(!q){say(a===me?`You reached the top, number ${b}`:nm(a)+' reached the top');if(a===me)[523,659,784,1047].forEach((f,i)=>tone(f,f,.2,.16,'triangle',i*.09));else tone(784,784,.2,.08,'triangle')}}
 else if(k==='g'){goAt=performance.now();if(!q){meh(380,.13);tone(523,523,.35,.18,'triangle')}}
 else if((k==='w'||k==='e')&&!q)[392,523,659,784].forEach((f,i)=>tone(f,f,.22,.13,'triangle',i*.1))}

/* ---------- screens ---------- */
const mx=kit.map.getContext('2d');function ladder(V){const w=96,h=560,Y=z=>h-26-clamp(z/H,-.02,1)*(h-60),t=LOOK[V.bi];mx.clearRect(0,0,w,h);mx.fillStyle=t.rock[2];mx.beginPath();mx.moveTo(26,h-8);mx.lineTo(34,30);mx.lineTo(62,30);mx.lineTo(70,h-8);mx.fill();for(let i=0;i<9;i++){mx.fillStyle=t.rock[i%2?1:3];mx.fillRect(30+(9-i)*-.2,h-40-i*56,36,12)}mx.fillStyle=t.top;mx.fillRect(28,24,40,9);if(V.w>-2){const y=Y(V.w);mx.fillStyle=t.water;mx.globalAlpha=.85;mx.fillRect(8,y,80,h-y-4);mx.globalAlpha=1;mx.fillStyle=t.foam;mx.fillRect(8,y-3,80,6)}
 const L=[...V.P].sort((a,b)=>(a.id===S.meId)-(b.id===S.meId));L.forEach((p,i)=>{const me=p.id===S.meId,x=me?48:30+(p.id%4)*12;mx.beginPath();mx.arc(x,Y(p.z),me?15:10,0,7);mx.fillStyle=COLS[p.co];mx.fill();mx.lineWidth=me?6:3;mx.strokeStyle=me?'#fff':'#2a1a1c';mx.stroke()})}
const ord=n=>n+(['th','st','nd','rd'][n%100>10&&n%100<14?0:n%10]||'th');
function hud(V){const on=S.playing,me=V.P.find(p=>p.id===S.meId),n=V.P.length,bots=V.P.filter(p=>p.bot).length,run=on&&(V.ph==='play'||V.ph==='count'),s=ceil(V.pt),touch=isTouch(),now=performance.now(),rank=[...V.P].sort((a,b)=>(a.fin||99)-(b.fin||99)||b.z-a.z);
 scores(run&&!S.tv?rank.map(p=>({co:p.co,nm:p.nm,val:p.fin?ord(p.fin):p.bells?p.bells+(p.bells===1?' bell':' bells'):'',me:p.id===S.meId})):[]);
 kit.badge(S.tv?'':on&&V.ph==='play'&&me?me.fin?ord(me.fin):max(0,floor(me.z))+' m':'',`${BUTTES[V.bi].nm}, ${V.r} of ${ROUNDS}`);kit.map.hidden=!run||S.tv;if(run)ladder(V);buttB.classList.toggle('idle',!me||me.cd>0);buttB.textContent=me?.fin?'Rock':'Butt';buttB.hidden=!on||S.tv;
 let a='',b='';if(on){if(V.ph==='count'){a=s>3?BUTTES[V.bi].nm:String(max(1,s));b=s>3?'':V.r===1?'First to the top scores most. Stay ahead of the flood.':['','','Watch out for loose planks.','Mind the ice.','Moving lifts, and that is not water.'][V.r]}else if(V.ph==='play'){if(now-goAt<800)a='Climb!';else if(V.after>0&&V.after<=5)a=String(ceil(V.after))}else if(V.ph==='over'){const t=[...V.P].sort((a,b)=>b.score-a.score)[0];a=(t?.nm||'Nobody')+' wins!';b=`${t?.score} ${t?.score===1?'point':'points'} after ${ROUNDS} buttes`}}
 if(big(a,b)&&/^\d$/.test(a))tone(V.ph==='count'?392:660,V.ph==='count'?392:660,.12,.17,'triangle');
 tv.update(V.ph==='lobby'||V.ph==='over');lobby(S,{show:on&&(V.ph==='lobby'||V.ph==='over'),n,bots,ready:n>0,start:V.ph==='over'?'Back to lobby':'Start game',wait:'Practise climbing. The host starts the game.'});flB.hidden=V.ph!=='lobby';flB.textContent='Flood: '+FLOODS[V.fl];
 kit.results(`${BUTTES[V.bi].nm} results`,on&&V.ph==='end'?[...V.P].sort((a,b)=>b.got-a.got||b.score-a.score).map(p=>({co:p.co,nm:p.nm,me:p.id===S.meId,cells:[p.fin?ord(p.fin):'Washed out',p.bells+(p.bells===1?' bell':' bells'),'+'+p.got,p.score+' pts']})):null,V.r<ROUNDS?'Next butte':'See the winner');
 const t=V.rt;hint(on&&V.ph==='play'&&me?me.fin?t%14<7?`You made it! ${touch?'Tap Rock':'Press X or down'} to drop rocks on the others.`:'':V.r===1?t<6?touch?'Steer on the left, hold the right side to jump.':'Arrow keys or A and D to run. Hold Space or up to keep jumping.':t<13?`${touch?'Tap Butt':'Press X or down'} to butt a rival off a ledge and take a bell. It works in the air too.`:t<19?'Each bell is a point. Drums and chilies throw you up.':'':'':'')}

/* ---------- frame loop ---------- */
const sunBox=()=>{if(sun.shadow.camera.right!==17){Object.assign(sun.shadow.camera,{left:-17,right:17,top:17,bottom:-17,far:90});sun.shadow.camera.updateProjectionMatrix()}};
let shift=1,lob=0,T0=0,last=performance.now(),A=0,Z=0,D=0,E=.1,first=1;
function frame(){requestAnimationFrame(frame);const now=performance.now(),dt=min(.1,(now-last)/1000);last=now;T0+=dt;readInput();if(S.mode==='menu')inp.x=inp.j=0;S.advance();if(S.mode==='client'&&!S.buf.length)return;
 const V=view(dt);while(S.events.length)fx(S.events.shift(),V);fit();const menu=!S.playing,port=portrait()&&vw<vh,me=menu?null:V.P.find(p=>p.id===S.meId),lobbyOn=!menu&&(V.ph==='lobby'||V.ph==='over');shift=lerp(shift,menu?1:0,ease(4,dt));lob=lerp(lob,lobbyOn?1:0,ease(4,dt));
 if(S.tv){shake=max(0,shake-dt*1.7);drawTower(V,dt,T0,0);drawGoats(V.P,dt,T0,{meId:0,menu:false,bare:true,eye:0,cheer:V.ph==='end'||V.ph==='over'||V.ph==='play'});drawPuffs(dt);hud(V);sunBox();return split(V,dt,T0,lob*.28,calm?0:shake*shake)}unsplit();
 let ta,tz,td=port?34:23,te=.1;if(menu||!me){const L=[...V.P].sort((a,b)=>b.z-a.z),m=L[floor(L.length/2)];ta=first?m?.x||0:A*RG+clamp((m?.x||0)+sin(T0*.25)*5-A*RG,-9,9);tz=(m?.z||0)+1.5;td=port?44:30}
 else{ta=me.x;tz=me.z+2.6;if(V.ph==='count'){const u=clamp((V.pt-1.1)/2.3,0,1),k=u*u*(3-2*u);tz=lerp(tz,H*.95,k);ta=me.x+k*18;td+=k*12}else if(me.fin){tz=H-2.5;td+=9;te=.42}else if(V.ph==='end'||V.ph==='over'){td+=8;ta+=sin(T0*.2)*6}}
 const snap=first||abs(A*RG-ta)>C*.6;if(snap){A=ta/RG;Z=tz;D=td;first=0}const cd=V.ph==='count';A=lerp(A,ta/RG,ease(menu?.6:cd?9:7,dt));Z=lerp(Z,tz,ease(menu?.8:cd?9:me&&me.vz<-8?9:5,dt));D=lerp(D,td,ease(3,dt));E=lerp(E,te,ease(3,dt));shake=max(0,shake-dt*1.7);const q=calm?0:shake*shake,r=RG+D*cos(E);
 cam.position.set(sin(A)*r+(random()-.5)*q,Z+D*sin(E)+(random()-.5)*q,cos(A)*r);cam.lookAt(sin(A)*2,Z,cos(A)*2);cam.setViewOffset(vw,vh,port?0:-shift*vw*.17,(port?shift*vh*.24:0)+lob*vh*(port?.27:.12),vw,vh);cam.updateMatrixWorld();
 sunBox();const sa=A-.6;sun.position.set(sin(sa)*30,Z+26,cos(sa)*30);sun.target.position.set(sin(A)*5,Z,cos(A)*5);
 drawTower(V,dt,T0,A);drawGoats(V.P,dt,T0,{meId:S.meId,menu,eye:A*RG,cheer:V.ph==='end'||V.ph==='over'||V.ph==='play'});drawPuffs(dt);hud(V);R.render(scene,cam)}
S.menu();frame();
Object.defineProperty(window,'__fd',{value:{S,inp,get pred(){return S.pred},get tower(){return tower},view:()=>was}});
