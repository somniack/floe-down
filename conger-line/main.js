// Conger Line: wires the swimming, the club and the band to the shared shell.
import {$,COLS,clamp,lerp,ease,mixRows,wrap} from '../shared/util.js';
import {T,scene,cam,R,sun,calm,fit,portrait,vw,vh,puff,drawPuffs,V3} from '../shared/stage.js';
import {Session} from '../shared/session.js';
import {initInput,isTouch} from '../shared/input.js';
import {steerer,onFloor} from '../shared/steer.js';
import {tone,hiss} from '../shared/audio.js';
import {initShell,hooks,profile,say,big,hint,scores,lobby,hudKit,el} from '../shared/shell.js';
import {initTv,steps} from '../shared/tv.js';
import {crowd,folk} from '../shared/crowd.js';
import {World,unpack,readIn,ROUNDS,TIME,LAST} from './world.js';
import {FLOORS,RIM,CLAM,LMAX,Trail,swim,worth} from './swim.js';
import {setClub,drawClub,clamPop,LOOK} from './club.js';
import {HATS,drawEels,clearEels} from './eels.js';
import {band,BPM} from './band.js';
const{sin,cos,min,max,ceil,floor,random,PI,abs,hypot,atan2}=Math,inp={x:0,z:0,n:0},trails=new Map();
const game={id:'congerline',inp,unpack,readIn,packIn:i=>[i.x,i.z,i.n],menuBots:6,soloBots:5,botNames:['Eelvis','Neil','Morays','Eelanor','Slick','Wriggles','Electra','Conga Rat'],makeWorld(m){const w=new World();if(m==='menu')w.demo=1;return w}};
const S=new Session(game,profile('cl.hat'),hooks(()=>{clearEels();trails.clear()}));
initShell(S,{id:game.id,title:['Conger','Line'],tagline:'Grow your line. Cut into theirs. Cash in at the clam.',optKey:'cl.hat',opts:HATS,optLabel:'Style',touch:'Dash',
 onPick(key,i){const p=S.W.P.find(p=>p.id===S.meId);if(S.mode!=='menu'||!p)return;if(key==='co'){const o=S.W.P.find(q=>q!==p&&q.co===i);if(o)o.co=p.co}p[key]=i},onStart(){if(S.W.ph==='over')S.W.lobby();else S.W.start()}});
const tv=initTv(S,{name:'Conger Line',opts:HATS,optLabel:'Style',aim:onFloor,...steps(S,()=>S.W.round<ROUNDS?'Next song':'See the winner'),
 view(p){const w=S.W,play=w.ph==='play',n=p.line.length;return{act:'Dash',ready:!(p.cd>0||p.stun>0),score:p.score+(w.ph==='over'?0:p.got),note:p.stun>0?'Ouch! Watch the lines.':n>=LMAX?'Your line is full. Get to the clam!':w.ph==='lobby'||w.round===1&&w.ph!=='end'&&w.ph!=='over'?'Pick up dancers, then swim to the glowing clam. Dash through a line to cut it.':'',stats:play?[['Line',n],['Worth',n?worth(p.line):0],...w.pt<=LAST?[['Double points','']]:[]]:[]}}});
initInput({joystick:true});const kit=hudKit(S,()=>S.W.next()),arrow=el('div',{id:'arrow',hidden:true},el('i'),el('b',{textContent:'Clam'}));$('hud').append(arrow);
let wasB=false,at=null;const steer=steerer();
function readInput(dt){const{x,z,b}=steer(dt,at),k={b};
 inp.x=Math.round(x*100)/100;inp.z=Math.round(z*100)/100;if(k.b&&!wasB)inp.n++;wasB=k.b}
/* ---------- this frame's state. Guests swim their own eel early, and draw every line from the path its head took. ---------- */
let wSeen=0;function view(dt){const w=S.W;if(S.mode!=='client')return{t:w.t,ph:w.ph,pt:w.pt,r:w.round,fi:w.fi,ck:w.ck,ct:w.ct,P:w.P,B:w.B};
 const{A,B,L,k}=S.window(),v={...L,t:performance.now()/1000+S.offset-.1,P:mixRows(A.P,B.P,k,2.6),B:mixRows(A.B,B.B,k,4)},s=L.P.find(p=>p.id===S.meId),m=v.P.find(p=>p.id===S.meId),run=L.ph==='play'||L.ph==='lobby';
 if(s&&m){let p=S.pred;if(!run)S.pred=null;else{if(p&&s.stun>.1&&!p.stun)p=S.pred=null;const tgt=p&&p.warp>.5&&!s.warp?{...s,x:p.x,z:p.z,vx:p.vx,vz:p.vz,h:p.h}:s;p=S.predict(tgt,dt,s=>({...s,n:inp.n,warp:s.warp?.5:0,sp:hypot(s.vx,s.vz)}),(p,h)=>{const d=swim(p,inp,h,FLOORS[L.fi]);if(d==='dash')hiss(600,2800,.18,.13,1.2)},{far:4,rate:4,turn:1.5});Object.assign(m,{x:p.x,z:p.z,h:p.h,dash:p.dash,cd:p.cd,stun:p.stun})}}
 const ids=new Set();for(const p of v.P){ids.add(p.id);let t=trails.get(p.id);if(!t)trails.set(p.id,t=new Trail(p.x,p.z,p.h));const l=t.p.at(-1);t.push(p.x,p.z,hypot(p.x-l[0],p.z-l[1])>2.5);p.tr=t}for(const id of trails.keys())if(!ids.has(id))trails.delete(id);
 if(L.q!==wSeen){wSeen=L.q;const p=v.P.find(p=>p.id===L.W.id),q=L.W.p;if(p&&q.length>7){let off=0;for(let i=4;i<q.length;i+=2){let d=9;for(const c of p.tr.p)d=min(d,hypot(c[0]-q[i],c[1]-q[i+1]));off=max(off,d)}if(off>1.1){let j=0,bd=9;for(let i=0;i<min(8,q.length);i+=2){const d=hypot(q[i]-p.x,q[i+1]-p.z);if(d<bd){bd=d;j=i}}const n=q.length-2,t=new Trail(q[n],q[n+1],p.h);for(let i=n-2;i>=j;i-=2)t.push(q[i],q[i+1]);t.push(p.x,p.z);trails.set(p.id,t);p.tr=t}}}
 return v}

/* ---------- events ---------- */
let shake=0,goAt=0,lastAt=-1e9,cash=null;function fx(e,V){const[,k,a,b,c]=e,q=!S.playing,P=i=>V.P.find(p=>p.id===i),nm=i=>P(i)?.nm||'Someone',me=S.meId;
 if(k==='p'){S.buzz(a,20);if(!q&&a===me){const f=392*2**([0,2,4,7,9,12,14,16,19,21][min(9,(c-1)%10)]/12);tone(f,f*1.01,.1,.13,'triangle');if(b===5){tone(1568,1568,.25,.12);say('Golden seahorse! Counts as three')}}}
 else if(k==='b'){S.buzz(a,120);const s=FLOORS[V.fi].spots[V.ck],p=P(a);clamPop();puff(s[0],1.5,s[1],min(60,14+c*3),COLS[p?.co||0],7,.26,3.2);puff(s[0],1.5,s[1],16,'#fff2b8',5,.2,3);if(!q){for(let i=0;i<min(8,3+c/2);i++){const f=523*2**([0,4,7,12,16,19,24,28][i]/12);tone(f,f,.18,a===me?.15:.05,'triangle',i*.055)}if(a===me){cash={v:b,at:performance.now()};shake=max(shake,min(.5,c/30))}else if(c>=10)say(`${nm(a)} cashed in ${c} dancers for ${b}`)}}
 else if(k==='c'){S.buzz(a,90);S.buzz(b,250);const p=P(a);if(p)puff(p.x,.8,p.z,16,'#ffffff',6,.2,1.6);if(!q){if(a===me||b===me){shake=.5;tone(200,70,.2,.24,'square');tone(1200,500,.12,.12,'triangle');say(a===me?`You cut ${c} off ${nm(b)}`:`${nm(a)} cut ${c} off your line`)}}}
 else if(k==='x'){S.buzz(a,350);const p=P(a);if(p)puff(p.x,.8,p.z,18,COLS[p.co],6,.24,1.8);if(!q&&a===me){shake=.65;tone(260,50,.45,.25,'sawtooth');say(c?`You hit ${nm(b)} and lost ${c}`:'Ouch! Watch the lines')}else if(!q&&b===me&&c)say(`${nm(a)} crashed into you and dropped ${c}`)}
 else if(k==='k'){if(!q&&(a===me||b===me)){shake=.35;tone(180,80,.16,.2,'square')}}
 else if(k==='d'){if(!q&&a===me&&S.mode!=='client')hiss(600,2800,.18,.13,1.2)}
 else if(k==='h'){puff(a,.5,b,16,'#ff9d5a',4,.2,2);if(!q&&P(me)&&hypot(P(me).x-a,P(me).z-b)<5)tone(180,720,.3,.14)}
 else if(k==='m'){if(!q&&V.ph==='play'){tone(660,990,.22,.1,'triangle');say('The clam has moved')}}
 else if(k==='g'){goAt=performance.now();if(!q)tone(784,784,.4,.18,'triangle')}
 else if(k==='l'){lastAt=performance.now();if(!q)[523,659,784,1047].forEach((f,i)=>tone(f,f,.16,.17,'square',i*.09))}
 else if((k==='e'||k==='w')&&!q)[392,523,659,784].forEach((f,i)=>tone(f,f,.22,.14,'triangle',i*.1))}

/* ---------- screens ---------- */
const mx=kit.map.getContext('2d');kit.map.width=kit.map.height=220;
function mini(V){const h=110,k=104/RIM,F=FLOORS[V.fi],dot=(x,z,r,c)=>{mx.fillStyle=c;mx.beginPath();mx.arc(h+x*k,h+z*k,r,0,7);mx.fill()},s=F.spots[V.ck],o={};mx.clearRect(0,0,220,220);dot(0,0,108,'#0a0f2ee0');for(const[x,z,r]of F.rocks)dot(x,z,r*k,'#5a60a6');for(const[x,z,r]of F.holes)dot(x,z,r*k,'#ff9d5a');dot(s[0],s[1],13+sin(V.t*8)*2,'#fff2b8');for(const b of V.B)dot(b.x,b.z,b.k===5?6:2.4,b.k===5?'#ffcf2e':'#7f9be0');for(const p of V.P){for(let i=0;i<p.line.length;i+=1){p.tr.at(1.9+i*1.05,p.x,p.z,o);dot(o.x,o.z,3.4,COLS[p.co])}if(p.id===S.meId)dot(p.x,p.z,9.5,'#fff');dot(p.x,p.z,6.5,COLS[p.co])}}
function point(V,me){const s=FLOORS[V.fi].spots[V.ck];V3.set(s[0],1,s[1]).project(cam);const show=S.playing&&V.ph==='play'&&me&&(abs(V3.x)>.95||abs(V3.y)>.9);arrow.hidden=!show;if(!show)return;const k=.8/max(abs(V3.x),abs(V3.y)*1.12),x=(V3.x*k+1)*vw/2,y=max(vh<480?104:150,(1-V3.y*k)*vh/2);arrow.style.transform=`translate(${x}px,${y}px)`;arrow.firstChild.style.transform=`rotate(${atan2(-V3.y*vh,V3.x*vw)}rad)`}
function hud(V){const on=S.playing,me=V.P.find(p=>p.id===S.meId),n=V.P.length,bots=V.P.filter(p=>p.bot).length,run=on&&(V.ph==='play'||V.ph==='count'),touch=isTouch(),now=performance.now(),s=ceil(V.pt),val=p=>p.score+(V.ph==='over'?0:p.got);
 scores(run?[...V.P].sort((a,b)=>val(b)-val(a)||a.id-b.id).map(p=>({co:p.co,nm:p.nm,val:val(p),me:p.id===S.meId})):[]);kit.badge(on&&V.ph==='play'?floor(s/60)+':'+String(s%60).padStart(2,'0'):'',V.pt<=LAST?'Last song: double points':`${FLOORS[V.fi].nm}, ${V.r} of ${ROUNDS}`);
 let a='',b='';if(on){if(V.ph==='count'){a=String(max(1,s));b=FLOORS[V.fi].nm+'. '+['Pick up dancers, then swim to the glowing clam.','Bubble jets push you along.','Whirlpools lead to each other.'][V.fi]}else if(V.ph==='play'){if(now-goAt<800)a='Dance!';else if(cash&&now-cash.at<1100)a='+'+cash.v;else if(now-lastAt<1600){a='Last song!';b='Everything pays double'}else if(s<=5&&s>0)a=String(s)}else if(V.ph==='over'){const t=[...V.P].sort((a,b)=>b.score-a.score)[0];a=(t?.nm||'Nobody')+' wins!';b=t?.score+' points'}}
 if(big(a,b)&&/^\d$/.test(a))tone(V.ph==='count'?392:587,V.ph==='count'?392:587,.12,.17,'triangle');kit.map.hidden=!run;if(run)mini(V);$('dash').classList.toggle('idle',!me||me.cd>0||me.stun>0);
 tv.update(V.ph==='lobby'||V.ph==='over');lobby(S,{show:on&&(V.ph==='lobby'||V.ph==='over'),n,bots,ready:n>0,start:V.ph==='over'?'Back to lobby':'Start game',wait:'Warm up on the floor. The host starts the game.'});
 kit.results(`${FLOORS[V.fi].nm} results`,on&&V.ph==='end'?[...V.P].sort((a,b)=>b.got-a.got).map(p=>({co:p.co,nm:p.nm,me:p.id===S.meId,cells:['Best line '+p.best,'+'+p.got,p.score+' pts']})):null,V.r<ROUNDS?'Next song':'See the winner');
 const t=TIME-V.pt;hint(on&&V.ph==='play'&&me&&V.r===1?t<7?`${touch?'Push the left stick the way you want to go':'Steer with the arrow keys or WASD, or hold the mouse button and drag'}. Swim into creatures and they join your line.`:t<14?'Cash in at the clam. Long lines are worth far more.':t<21?`Do not hit another line. ${touch?'Tap Dash':'Press Space or right-click'} to dash through and cut it.`:'':me?.line.length>=LMAX&&V.ph==='play'?'Your line is full. Get to the clam!':'')}

/* ---------- frame loop ---------- */
let shift=1,lob=0,T0=0,last=performance.now(),D=40;const look=new T.Vector3();
const wide0=V=>V.ph==='count'&&V.pt>1.6||V.ph==='end'||V.ph==='over';
function frame(){requestAnimationFrame(frame);const now=performance.now(),dt=min(.1,(now-last)/1000);last=now;T0+=dt;readInput(dt);if(S.mode==='menu')inp.x=inp.z=0;S.advance();if(S.mode==='client'&&!S.buf.length)return;
 const V=view(dt),beat=V.t*BPM/60;setClub(V.fi);while(S.events.length)fx(S.events.shift(),V);fit();const menu=!S.playing,port=portrait()&&vw<vh,me=menu?null:V.P.find(p=>p.id===S.meId),lobbyOn=(at=me,!menu)&&(V.ph==='lobby'||V.ph==='over');const all=S.tv&&crowd(wide0(V)?[]:V.ph==='play'?[...folk(V.P),...folk(V.P).filter(p=>p.line.length>5).map(()=>({x:FLOORS[V.fi].spots[V.ck][0],z:FLOORS[V.fi].spots[V.ck][1]}))]:folk(V.P),{e:.98,hx:RIM+1,hz:RIM+1,pad:7,lo:36});shift=lerp(shift,menu?1:0,ease(4,dt));lob=lerp(lob,lobbyOn?1:0,ease(4,dt));band(beat,!menu,V.ph==='play'&&V.pt<=LAST);
 const wide=V.ph==='count'&&V.pt>1.6||V.ph==='end',far=all?all.D:menu?46:wide?64:(port?40:31)+min(8,(me?.line.length||0)*.3),tx=all?all.x:me&&!wide?me.x+sin(me.h)*1.2:0,tz=all?all.z:me&&!wide?me.z+cos(me.h)*1.1+.6:0,jump=hypot(tx-look.x,tz-look.z)>16;look.x=lerp(look.x,tx,ease(jump?9:3.6,dt));look.z=lerp(look.z,tz,ease(jump?9:3.6,dt));D=lerp(D,far,ease(2.4,dt));
 shake=max(0,shake-dt*1.7);const q=calm?0:shake*shake*1.3,e=menu?.62:.98,yaw=menu?T0*.05:0;cam.position.set(look.x+sin(yaw)*cos(e)*D+(random()-.5)*q,sin(e)*D+(random()-.5)*q,look.z+cos(yaw)*cos(e)*D);cam.lookAt(look.x,0,look.z);scene.fog.near=D+14;scene.fog.far=D+58;cam.setViewOffset(vw,vh,S.tv?-lob*vw*.13:port?0:-shift*vw*.17,(port?shift*vh*.22:0)+(S.tv?0:lob*vh*(port?.2:.1)),vw,vh);cam.updateMatrixWorld();
 if(sun.shadow.camera.right!==22){Object.assign(sun.shadow.camera,{left:-22,right:22,top:22,bottom:-22,far:90});sun.shadow.camera.updateProjectionMatrix()}sun.position.set(look.x-12,30,look.z+12);sun.target.position.set(look.x,0,look.z);
 drawClub(V,dt,T0,beat,menu);drawEels(V.P,V.B,dt,T0,beat,{meId:S.meId,menu});drawPuffs(dt);point(V,me);hud(V);R.render(scene,cam)}
S.menu();frame();
Object.defineProperty(window,'__fd',{value:{S,inp,trails,get pred(){return S.pred}}});
