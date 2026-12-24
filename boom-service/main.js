// Boom Service: wires the grid, the hotel and the lift music to the shared shell.
import {$,COLS,lerp,ease,mixRows} from '../shared/util.js';
import {T,scene,cam,R,sun,calm,fit,portrait,vw,vh,puff,drawPuffs} from '../shared/stage.js';
import {Session} from '../shared/session.js';
import {initInput,isTouch} from '../shared/input.js';
import {steerer,onFloor} from '../shared/steer.js';
import {tone,hiss} from '../shared/audio.js';
import {initShell,hooks,profile,say,big,hint,scores,lobby,hudKit,el} from '../shared/shell.js';
import {initTv} from '../shared/tv.js';
import {World,unpack,readIn,ROUNDS,TIME,CHECK,WIN} from './world.js';
import {FLOORS,walk} from './grid.js';
import {drawHotel,boomFx,ITEMS,X,Z} from './hotel.js';
import {HEADS,drawHops,clearHops} from './bellhops.js';
import {lift,BPM} from './lift.js';
const{sin,cos,min,max,ceil,floor,random,PI,abs,hypot,tan}=Math,inp={x:0,z:0,n:0};
const game={id:'boomservice',inp,unpack,readIn,packIn:i=>[i.x,i.z,i.n],menuBots:7,soloBots:5,botNames:['Suite Pea','Des Clerk','Al Carte','Minnie Barr','Page','Portia','Lobby Holly','Dinah Mite'],makeWorld(m){const w=new World();if(m==='menu'){w.demo=1;w.floor(floor(random()*3))}return w}};
const S=new Session(game,profile('bs.hat'),hooks(clearHops));
initShell(S,{id:game.id,title:['Boom','Service'],tagline:'Leave a cloche. Run. Be the last bellhop standing.',optKey:'bs.hat',opts:HEADS,optLabel:'Animal',touch:'Serve',
 onPick(key,i){const p=S.W.P.find(p=>p.id===S.meId);if(S.mode!=='menu'||!p)return;if(key==='co'){const o=S.W.P.find(q=>q!==p&&q.co===i);if(o)o.co=p.co}p[key]=i},onStart(){if(S.W.ph==='over')S.W.lobby();else S.W.start()}});
const tv=initTv(S,{name:'Boom Service',opts:HEADS,optLabel:'Animal',aim:(p,x,z)=>onFloor({x:X(S.W,p.x),z:Z(S.W,p.z)},x,z),go(){const w=S.W;w.ph==='lobby'?w.start():w.next()},
 label:()=>({lobby:'Start game',end:S.W.round<ROUNDS?'Next floor':'See the winner',over:'Play again'})[S.W.ph]||'',
 view(p){const w=S.W,play=w.ph==='play';return{act:p.out?'Throw':'Serve',ready:!(p.out&&(p.cd>0||!play)),score:p.score+(play?p.ko:0),
  note:w.ph==='lobby'?'Warm up. Nobody gets knocked out yet.':w.ph==='count'?FLOORS[w.fi].tip:p.out&&play?w.pt>CHECK?'Hit someone to get back in':'Cause some trouble from your trolley':'',
  stats:p.out||w.ph==='over'?[]:[['Cloches',p.max],['Blast',p.rad],['Speed',p.spd+1],...p.kick?[['Boots','']]:[],...p.pil?[['Pillow','']]:[]]}}});
initInput({joystick:true});const kit=hudKit(S,()=>S.W.next()),pack=el('div',{id:'pack',hidden:true});$('hud').append(pack);
let wasB=false,at=null;const steer=steerer(40,40);function readInput(dt){const s=steer(dt,at);inp.x=Math.round(s.x*100)/100;inp.z=Math.round(s.z*100)/100;if(s.b&&!wasB)inp.n++;wasB=s.b}
/* ---------- this frame's state. Guests walk their own bellhop early. ---------- */
function view(dt){const w=S.W;if(S.mode!=='client')return{t:w.t,ph:w.ph,pt:w.pt,r:w.round,fi:w.fi,W:w.W,H:w.H,C:w.C,lw:w.lw,P:w.P,B:w.B,X:w.X,I:w.I,F:w.F};
 const{A,B,L,k}=S.window(),same=A.W===B.W&&A.r===B.r,v={...L,t:performance.now()/1000+S.offset-.1,P:same?mixRows(A.P,B.P,k,2.6):L.P,B:mixRows(A.B,B.B,k,4)},s=L.P.find(p=>p.id===S.meId),m=v.P.find(p=>p.id===S.meId),run=L.ph==='play'||L.ph==='lobby';
 if(s&&m){let p=S.pred;if(!run)S.pred=null;else{if(p&&p.out!==s.out)S.pred=null;else if(p)p.spd=s.spd;p=S.predict(s,dt,s=>({...s}),(p,h)=>walk(p,inp,h,L),{far:1.8,rate:5,turn:0});Object.assign(m,{x:p.x,z:p.z,h:p.h,vx:p.vx,vz:p.vz})}}
 return v}
/* ---------- events ---------- */
let shake=0,goAt=0,lateAt=-1e9;function fx(e,V){const[,k,a,b,c,d]=e,q=!S.playing,P=i=>V.P.find(p=>p.id===i),nm=i=>P(i)?.nm||'Someone',me=S.meId;
 if(k==='b'){boomFx(V,a,b,c);const m=P(me),n=m?hypot(m.x-a,m.z-b):9;shake=max(shake,q?0:max(.18,.6-n*.06));if(!q){hiss(1500,90,.42,.26,.7);tone(150,34,.38,.32);tone(620,120,.1,.08,'square')}}
 else if(k==='s'){for(const c of['#f0c98a','#d8577f','#3f6fc0'])puff(X(V,a),.5,Z(V,b),4,c,3,.15,2)}
 else if(k==='d'){if(!q){tone(a===me?1320:990,a===me?1310:980,.16,a===me?.11:.04,'triangle');tone(2640,2620,.08,.03)}}
 else if(k==='p'){S.buzz(a,40);if(!q&&a===me){[659,831,988,1319].forEach((f,i)=>tone(f,f,.1,.13,'triangle',i*.05));say(ITEMS[b]||'')}}
 else if(k==='k'){S.buzz(a,350);if(b&&b!==a)S.buzz(b,90);puff(X(V,c),.8,Z(V,d),16,COLS[P(a)?.co||0],5,.22,3);if(!q){tone(700,120,.5,.2,'triangle');const me2=a===me;if(me2)shake=.9;say(!b?`${me2?'You were':nm(a)+' was'} squashed by luggage`:a===b?(me2?'You served yourself':nm(a)+' served themselves'):b===me?`You checked out ${nm(a)}! +1`:`${nm(b)} checked out ${me2?'you':nm(a)}`)}}
 else if(k==='r'){S.buzz(a,120);const p=P(a);if(p)puff(X(V,p.x),.8,Z(V,p.z),20,'#ffd35c',4,.2,3);if(!q){[523,784,1047].forEach((f,i)=>tone(f,f,.14,.13,'triangle',i*.07));say(a===me?'You are back in!':nm(a)+' checked back in')}}
 else if(k==='h'){const p=P(a);if(p)puff(X(V,p.x),.8,Z(V,p.z),18,'#ffffff',3,.16,2);if(!q&&a===me)hiss(900,300,.2,.18)}
 else if(k==='q'){if(!q)tone(180,340,.12,.15,'square')}else if(k==='t'){if(!q)hiss(500,1800,.3,.07,1.2)}else if(k==='l'){if(!q)tone(880,870,.1,.06,'triangle')}
 else if(k==='f'){puff(X(V,a),.1,Z(V,b),5,'#e8d8c8',3,.14,.8);if(!q)tone(95,45,.12,.12)}
 else if(k==='c'){lateAt=performance.now();if(!q)[0,.35,.7].forEach(t=>{tone(1568,1560,.25,.13,'triangle',t);tone(2093,2080,.2,.06,'triangle',t)})}
 else if(k==='g'){goAt=performance.now();if(!q)tone(784,784,.4,.18,'triangle')}
 else if((k==='e'||k==='w')&&!q)[392,523,659,784].forEach((f,i)=>tone(f,f,.22,.14,'triangle',i*.1))}
/* ---------- screens ---------- */
let packKey='';function hud(V){const on=S.playing,me=V.P.find(p=>p.id===S.meId),n=V.P.length,bots=V.P.filter(p=>p.bot).length,run=on&&(V.ph==='play'||V.ph==='count'),touch=isTouch(),now=performance.now(),s=ceil(V.pt),val=p=>p.score+(run?p.ko:0);
 scores(run?[...V.P].sort((a,b)=>val(b)-val(a)||a.id-b.id).map(p=>({co:p.co,nm:p.nm,val:val(p),me:p.id===S.meId,dim:!!p.out})):[]);kit.badge(on&&V.ph==='play'?floor(s/60)+':'+String(s%60).padStart(2,'0'):'',V.ph==='play'&&V.pt<=CHECK?'Checkout: get to the middle':`${FLOORS[V.fi].nm}, ${V.r} of ${ROUNDS}`);
 let a='',b='';if(on){if(V.ph==='count'){a=String(max(1,s));b=FLOORS[V.fi].nm+'. '+FLOORS[V.fi].tip}else if(V.ph==='play'){if(now-goAt<800)a='Ding!';else if(now-lateAt<1900){a='Checkout!';b='Trunks are falling from the edges in'}}else if(V.ph==='over'){const t=[...V.P].sort((a,b)=>b.score-a.score)[0];a=(t?.nm||'Nobody')+' wins!';b=(t?.score||0)+' points'}}
 if(big(a,b)&&/^\d$/.test(a))tone(392,392,.12,.17,'triangle');kit.map.hidden=true;$('dash').textContent=me?.out?'Throw':'Serve';$('dash').classList.toggle('idle',!!me?.out&&me.cd>0);
 const pk=on&&me&&!me.out&&(run||V.ph==='lobby'&&!touch)?[['Cloches',me.max],['Blast',me.rad],['Speed',me.spd+1],...me.kick?[['Boots','']]:[],...me.pil?[['Pillow','']]:[]]:[],key=pk.join();if(key!==packKey){packKey=key;pack.hidden=!pk.length;pack.replaceChildren(...pk.map(([t,v])=>el('span',{textContent:t+' '},v===''?'':el('b',{textContent:v}))))}
 lobby(S,{show:on&&(V.ph==='lobby'||V.ph==='over'),n,bots,ready:n>0,start:V.ph==='over'?'Back to lobby':'Start game',wait:'Practise in the lobby. Nobody gets knocked out here. The host starts the game.'});
 tv.update(V.ph==='lobby'||V.ph==='over');const w=V.P.find(p=>p.id===V.lw);kit.results(w?`${w.nm} takes ${FLOORS[V.fi].nm}`:`${FLOORS[V.fi].nm}: a draw`,on&&V.ph==='end'?[...V.P].sort((a,b)=>b.got-a.got||b.score-a.score).map(p=>({co:p.co,nm:p.nm,me:p.id===S.meId,cells:[p.id===V.lw?'Last standing':p.ko?p.ko+(p.ko>1?' knockouts':' knockout'):'','+'+p.got,p.score+(p.score===1?' pt':' pts')]})):null,V.r<ROUNDS?'Next floor':'See the winner');
 const t=TIME-V.pt;hint(!on||V.ph!=='play'||!me?'':me.out?`${touch?'Tap Throw':'Press Space'} to throw a cloche from your trolley. ${V.pt>CHECK?'Hit someone to get back in!':''}`:V.r===1?t<7?`${touch?'Tap Serve':'Press Space or right-click'} to leave a cloche, then get out of its way.`:t<14?'Blow open luggage and grab what falls out.':t<21?'Red tiles are about to be hit. Hide round a corner.':'':'')}
/* ---------- frame loop ---------- */
let shift=1,lob=0,T0=0,last=performance.now(),D=24;const look=new T.Vector3();
function frame(){requestAnimationFrame(frame);const now=performance.now(),dt=min(.1,(now-last)/1000);last=now;T0+=dt;readInput(dt);if(S.mode==='menu')inp.x=inp.z=0;S.advance();if(S.mode==='client'&&!S.buf.length)return;
 const V=view(dt),late=V.ph==='play'&&V.pt<=CHECK;while(S.events.length)fx(S.events.shift(),V);fit();const menu=!S.playing,port=portrait()&&vw<vh,me=menu?null:V.P.find(p=>p.id===S.meId),lobbyOn=!menu&&(V.ph==='lobby'||V.ph==='over');at=me?{x:X(V,me.x),z:Z(V,me.z)}:null;
 shift=lerp(shift,menu?1:0,ease(4,dt));lob=lerp(lob,lobbyOn?1:0,ease(4,dt));lift(V.t*BPM[late?1:0]/60,!menu);
 /* Wide screens see the whole floor. Upright phones follow their own bellhop. */
 const e=port?1.2:1.14,tn=tan(PI/10),all=max((V.H+(vh<480?2.7:3.3))*.95/(2*tn),(V.W+3.6)/(2*tn*(vw/vh))),far=menu?(port?17:20):port?21:all+lob*3,mx=max(0,V.W/2+1.8-far*tn*vw/vh),mz=max(0,V.H/2+2.2-far*tn/sin(e)),fol=port&&me;const tx=fol?max(-mx,min(mx,at.x)):0,tz=fol?max(-mz-4.5,min(mz+2.4,at.z+.8)):menu?0:-.35;
 look.x=lerp(look.x,tx,ease(5,dt));look.z=lerp(look.z,tz,ease(5,dt));D=lerp(D,far,ease(3,dt));shake=max(0,shake-dt*2.2);const q=calm?0:shake*shake*.7,yaw=menu?sin(T0*.12)*.35:0;cam.position.set(look.x+sin(yaw)*cos(e)*D+(random()-.5)*q,sin(e)*D+(random()-.5)*q,look.z+cos(yaw)*cos(e)*D);cam.lookAt(look.x,0,look.z);cam.setViewOffset(vw,vh,S.tv?-lob*vw*.13:port?0:-shift*vw*.17,(port?shift*vh*.22:0)+(S.tv?0:lob*vh*(port?.17:.08)),vw,vh);cam.updateMatrixWorld();
 if(sun.shadow.camera.right!==15){Object.assign(sun.shadow.camera,{left:-15,right:15,top:13,bottom:-13,far:70});sun.shadow.camera.updateProjectionMatrix()}sun.position.set(-7,20,9);sun.target.position.set(0,0,0);
 drawHotel(V,dt,T0);drawHops(V,dt,T0,{meId:S.meId,menu});drawPuffs(dt);hud(V);R.render(scene,cam)}
S.menu();frame();
Object.defineProperty(window,'__fd',{value:{S,inp,get pred(){return S.pred}}});
