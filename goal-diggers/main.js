// Goal Diggers: wires the football, the garden and the band to the shared shell.
import {$,lerp,ease,mixRows} from '../shared/util.js';
import {T,scene,cam,R,sun,calm,fit,portrait,vw,vh,puff,drawPuffs,V3} from '../shared/stage.js';
import {Session} from '../shared/session.js';
import {initInput,isTouch,alt} from '../shared/input.js';
import {steerer,onFloor} from '../shared/steer.js';
import {tone,hiss} from '../shared/audio.js';
import {initShell,hooks,profile,say,big,hint,lobby,hudKit,el} from '../shared/shell.js';
import {initTv,steps} from '../shared/tv.js';
import {crowd} from '../shared/crowd.js';
import {World,unpack,readIn,ROUNDS,TIME,LAST} from './world.js';
import {PITCHES,HX,HZ,GH,POWERS,run} from './burrow.js';
import {TC,TN,drawGarden,cheer,netHit,boing} from './garden.js';
import {KINDS,drawSquad,drawBall,drawHills,drawItems,clearSquad,popUp,kickAnim} from './squad.js';
import {band,BPM} from './beat.js';
const{sin,cos,min,max,ceil,floor,random,PI,hypot,tan,abs,sign,exp,atan2}=Math,inp={x:0,z:0,b:0,d:0,n:0};
const game={id:'goaldiggers',inp,unpack,readIn,packIn:i=>[i.x,i.z,i.b,i.d,i.n],menuBots:7,soloBots:5,botNames:['Dig Stardust','Holey Moley','Messy','Brock Lee','Hare Kane','Soily','Moledona','Spade Jones'],makeWorld(m){const w=new World();if(m==='menu')w.demo=1;return w}};
const S=new Session(game,profile('gd.kind'),hooks(()=>{clearSquad();bs=null}));let bs=null;
initShell(S,{id:game.id,title:['Goal','Diggers'],tagline:'Garden football. Going under them counts.',optKey:'gd.kind',opts:KINDS,optLabel:'Animal',touch:'Kick',
 onPick(key,i){const p=S.W.P.find(p=>p.id===S.meId);if(S.mode!=='menu'||!p)return;if(key==='co'){const o=S.W.P.find(q=>q!==p&&q.co===i);if(o)o.co=p.co}p[key]=i},
 onStart(){const w=S.W;if(w.ph==='over')return w.lobby();if(w.even()&&w.P.length<8){S.addBots(1);w.even()}w.start()}});
const flow=steps(S,()=>S.W.round<ROUNDS?'Next pitch':'Full time'),tv=initTv(S,{name:'Goal Diggers',opts:KINDS,optLabel:'Animal',aim:onFloor,label:flow.label,go(){const w=S.W;if(w.ph==='lobby'&&w.even()&&w.P.length<8){S.addBots(1);w.even()}flow.go()},
 /* Dig goes under, and Dig again comes up. Running out of puff brings you up too. */
 put(p,k){let d=p.i.d;if(k.m)d=p.dig?0:1;else if(d&&p.dgw&&!p.dig)d=0;return{x:k.x,z:k.z,b:k.h||k.n?1:0,d,n:p.i.n|0}},
 view(p){const w=S.W,play=w.ph==='play',mine=w.own===p.id,ok=play||w.ph==='lobby';return{act:mine?'Kick':'Tackle',ready:ok&&!p.dig&&!(p.stun>0)&&(mine||!(p.scd>0)),act2:p.dig?'Pop up':'Dig',ready2:ok&&(p.dig||p.en>=.3&&!(p.stun>0)),hot2:!!p.dig,score:p.goals,
  note:p.stun>0?'Flattened! Up in a moment.':p.dig?'Come up under the ball or a rival.':mine?'Hold Kick to wind up a shot.':`You’re a ${TN[p.tm].slice(0,-1)}, scoring on the ${p.tm?'left':'right'}. Run into the ball to take it.`,
  stats:play?[['Goals',p.goals],['Tunnel',floor(p.en*10)*10+'%'],...p.pw?[[POWERS[p.pw-1].nm,'']]:[]]:[]}}});
initInput({joystick:true});const kit=hudKit(S,()=>S.W.next()),swap=el('button',{id:'swap',textContent:'Switch team'}),side=el('div',{id:'side'},swap,el('span')),spec=el('div',{id:'spec',textContent:'Dig'}),mt=['Tunnel','Power'].map(n=>el('div',{},el('span',{textContent:n}),el('i',{},el('b')))),meters=el('div',{id:'meters',hidden:true},...mt),bd=[0,1].map(i=>el('div',{className:'t'+i},el('span',{textContent:TN[i]}),el('b'))),clock=el('div',{id:'clock'}),board=el('div',{id:'board',hidden:true},bd[0],clock,bd[1]),ptr=el('div',{id:'ptr',hidden:true},el('i'));
$('extra').after(side);$('hud').prepend(ptr);$('hud').append(meters,spec,board);swap.onclick=()=>{swap.blur();inp.n++};
let dug=false;spec.addEventListener('pointerdown',e=>{e.preventDefault();dug=e.pointerId});for(const t of['pointerup','pointercancel'])addEventListener(t,e=>{if(e.pointerId===dug)dug=false});
/* ---------- input: one stick, Space to kick or tackle, hold E to tunnel ---------- */
let at=null;const steer=steerer(26,30);function readInput(dt){const s=steer(dt,at);inp.x=Math.round(s.x*100)/100;inp.z=Math.round(s.z*100)/100;inp.b=s.b?1:0;inp.d=alt()||dug!==false?1:0}
/* ---------- this frame's state ---------- */
function view(){const w=S.W;if(S.mode!=='client')return{t:w.t,ph:w.ph,pt:w.pt,r:w.round,fi:w.fi,st:w.st,sc:w.sc,tot:w.tot,gt:w.gt,fz:w.fz,P:w.P,B:{...w.B,fire:w.B.fire>0},own:w.own,H:w.H,I:w.I};
 const{A,B,L,k}=S.window(),a=A.B,b=B.B,far=hypot(a.x-b.x,a.z-b.z)>5,q=n=>far?b[n]:lerp(a[n],b[n],k);return{...L,t:performance.now()/1000+S.offset-.1,P:mixRows(A.P,B.P,k,3.5),B:{...b,x:q('x'),y:max(.5,q('y')),z:q('z')}}}
function predict(V,dt){const L=S.buf.at(-1),s=L.P.find(p=>p.id===S.meId),m=V.P.find(p=>p.id===S.meId);if(!s||!m)return;if(V.ph!=='play'&&V.ph!=='lobby'||V.fz>0){S.pred=null;return}const t=performance.now()/1000+S.offset-L.st,o=S.pred,own=L.own===s.id;if(o)Object.assign(o,{stun:s.stun,dig:s.dig,sl:s.sl,pw:s.pw,ch:s.ch});
 const p=S.predict(s,dt,s=>({...s}),(p,h)=>run(p,inp,h,L.fi,t,own),{far:3.5,rate:s.stun>0||s.sl>0?14:6});Object.assign(m,{x:p.x,z:p.z,h:p.h,vx:p.vx,vz:p.vz,dig:s.dig,ch:s.ch,sl:s.sl,stun:s.stun})}
/* The ball a guest is dribbling has to sit at their own predicted feet, so it slides between the two views. */
let hold=false;function placeBall(V,dt){const b=V.B;if(S.mode!=='client')return b;const m=V.P.find(p=>p.id===S.meId),mine=!!m&&V.own===m.id&&!m.dig;let x=b.x,z=b.z;if(mine){x=m.x+sin(m.h)*1.02;z=m.z+cos(m.h)*1.02}if(!bs)bs={x:0,z:0,lx:x,lz:z};if(mine!==hold){hold=mine;bs.x=bs.lx-x;bs.z=bs.lz-z;if(hypot(bs.x,bs.z)>4)bs.x=bs.z=0}const e=exp(-13*dt);bs.x*=e;bs.z*=e;b.x=bs.lx=x+bs.x;b.z=bs.lz=z+bs.z;return b}
/* ---------- events ---------- */
let shake=0,goAt=-1e9,lastAt=-1e9,goal=null;
function fx(e,V){const[,k,a,b,c,d,f]=e,q=!S.playing,P=i=>V.P.find(p=>p.id===i),nm=i=>P(i)?.nm||'Someone',me=S.meId,m=P(me),near=(x,z)=>m?max(.25,1-hypot(x-m.x,z-m.z)*.04):.6,arp=(l,v=.13,g=.06,w='triangle')=>l.forEach((n,i)=>tone(n,n,.13,v,w,i*g));
 if(k==='G'){for(const p of V.P)if(p.tm===a)S.buzz(p.id,p.id===b?250:100);const s=a?-1:1;goal={tm:a,nm:nm(b),own:c,n:d,at:performance.now()};cheer(a);netHit(s,24);for(let i=0;i<5;i++)puff(s*(HX+.5),1+i*.5,(random()-.5)*5,26,i%2?'#ffffff':TC[a],9,.2,4);if(!q){shake=.8;hiss(700,1500,2.2,.26,.5);hiss(1300,900,1.6,.16,.8);arp([523,659,784,1047,784,1047],.15,.11,'square')}}
 else if(k==='k'){kickAnim(a);puff(b,.4,c,d>.7?10:5,'#ffffff',3,.13,1);if(!q){const v=near(b,c);tone(f?90:170+d*60,f?30:55,f?.4:.13,(.16+d*.14)*v);hiss(f?600:1500,200,f?.5:.07,.16*v,.8);if(d>.8||f)shake=max(shake,.35*v)}}
 else if(k==='x'){S.buzz(a,300);if(b)S.buzz(b,60);const p=P(a);if(p)puff(p.x,.8,p.z,12,'#ffe14d',5,.17,2);if(!q&&p){const v=near(p.x,p.z);tone(220,70,.13,.2*v,'square');hiss(1100,260,.12,.17*v,.8);if(a===me)shake=max(shake,.5);if(b===me)arp([523,784],.1)}}
 else if(k==='s'){const p=P(a);if(p){puff(p.x,.15,p.z,7,'#5fb558',3,.15,1);if(!q)hiss(2600,700,.2,.1*near(p.x,p.z),1)}}
 else if(k==='d'){const p=P(a);if(p){puff(p.x,.2,p.z,16,'#7a4a2c',4,.22,1.8);if(!q)hiss(500,180,.28,.2*near(p.x,p.z),.8)}}
 else if(k==='u'){popUp(a);puff(b,.3,c,24,'#7a4a2c',5,.26,3);puff(b,.3,c,8,'#5fb558',4,.18,3);if(!q){const v=near(b,c);tone(130,420,.16,.17*v,'triangle');hiss(700,240,.2,.2*v,.7);if(d&&a===me)say(d>1?`You popped up under ${d} of them`:'You popped up under them')}}
 else if(k==='t'){if(!q&&a===me)tone(520,700,.07,.1,'triangle')}
 else if(k==='y'){if(!q){hiss(900,1500,.7,.12,.6);say(a===me?'What a save':nm(a)+' saves it')}}
 else if(k==='b'){const v=q?0:near(b,d)*min(1,f/16);if(a===2){boing(b,d);puff(b,c,d,8,'#fff',4,.14,1.5);if(!q){tone(180,560,.2,.2*near(b,d));tone(560,300,.22,.08*near(b,d))}}else if(!q){if(a===3)tone(1250,1180,.35,.14*v,'triangle');else if(a===1)tone(130,70,.12,.22*v,'square');else if(a===5){netHit(sign(b),f);hiss(3000,1200,.2,.12)}else tone(150,80,.08,.12*v)}}
 else if(k==='p'){S.buzz(a,40);if(!q&&a===me){arp([587,740,988]);say(['','Rocket boot: your next kick flattens people','Giant: nobody moves you','Turbo: extra quick'][b]||'')}}
 else if(k==='n'){puff(a,.5,b,8,'#fff6a8',3,.14,2)}
 else if(k==='g'||k==='r'){goAt=performance.now();if(!q){tone(2350,2300,.16,.09,'square');tone(2350,2280,.4,.09,'square',.2)}}
 else if(k==='l'){lastAt=performance.now();if(!q)arp([784,988,784,988],.14,.1,'square')}
 else if((k==='e'||k==='w')&&!q){[0,.25,.5].forEach((t,i)=>tone(2350,2280,i>1?.7:.16,.09,'square',t));hiss(700,1300,2,.2,.5)}}
/* ---------- screens ---------- */
const setT=(n,t)=>{if(n.textContent!==t)n.textContent=t};
function hud(V){const on=S.playing,me=V.P.find(p=>p.id===S.meId),n=V.P.length,bots=V.P.filter(p=>p.bot).length,touch=isTouch(),now=performance.now(),s=ceil(V.pt),live=V.ph==='play',go=on&&(live||V.ph==='count'),mine=me&&V.own===me.id;
 board.hidden=!go;if(go){bd.forEach((d,i)=>{setT(d.lastChild,String(V.sc[i]+V.tot[i]));d.classList.toggle('mine',me?.tm===i)});setT(clock,floor(s/60)+':'+String(s%60).padStart(2,'0'));clock.classList.toggle('late',live&&V.pt<=LAST)}
 let a='',b='';if(on){if(goal&&now-goal.at<2300&&V.ph!=='count'){a=goal.own?'Own goal!':'Goal!';b=goal.own?`${goal.nm} put it past their own side`:goal.nm+' scores'+(goal.n>1?'. That counts double':'')}else if(V.ph==='count'){a=String(max(1,s));b=PITCHES[V.fi].nm+'. '+PITCHES[V.fi].tip}else if(live){if(now-goAt<700)a='Play!';else if(now-lastAt<1900){a='Last '+LAST;b='Goals count double'}}else if(V.ph==='over'){const w=V.tot[0]===V.tot[1]?-1:V.tot[1]>V.tot[0]?1:0;a=w<0?'A draw!':TN[w]+' win!';b=max(...V.tot)+' – '+min(...V.tot)}}
 if(big(a,b)&&/^\d$/.test(a))tone(392,392,.12,.17,'triangle');$('big').classList.toggle('t1',on&&(V.ph==='over'?V.tot[1]>V.tot[0]:!!goal&&now-goal.at<2300&&goal.tm===1));
 const act=on&&me&&(live||V.ph==='lobby');meters.hidden=!(on&&me&&live);spec.hidden=!(touch&&act);setT($('dash'),mine?'Kick':'Tackle');spec.classList.toggle('idle',!!me&&me.en<.3&&!me.dig);if(me&&live){const w=(i,v,c)=>mt[i].lastChild.firstChild.style.cssText=`width:${max(0,min(100,v))}%;background:${c}`;w(0,me.en*100,me.en<.3?'#d0573a':'#b9783f');setT(mt[0].firstChild,touch?'Tunnel':'Tunnel: hold E');mt[1].hidden=!me.pw;if(me.pw){setT(mt[1].firstChild,POWERS[me.pw-1].nm);w(1,me.pt/(me.pw===1?15:7)*100,'#ffc21f')}}
 const lob=on&&V.ph==='lobby',c0=V.P.filter(p=>!p.tm).length;tv.update(V.ph==='lobby'||V.ph==='over');lobby(S,{show:on&&(V.ph==='lobby'||V.ph==='over'),n,bots,ready:n>0,start:V.ph==='over'?'Back to lobby':'Start game',wait:'Have a kickabout. The host starts the game.'});side.hidden=!lob;if(lob&&me){setT(side.lastChild,`You’re a ${TN[me.tm].slice(0,-1)}. ${c0} against ${n-c0}`);side.style.setProperty('--k',TC[me.tm])}
 kit.results(V.ph==='end'?(V.sc[0]===V.sc[1]?`${V.sc[0]} – ${V.sc[1]}, a draw`:`${TN[V.sc[1]>V.sc[0]?1:0]} win ${max(...V.sc)} – ${min(...V.sc)}`):'',on&&V.ph==='end'&&V.pt<13?[...V.P].sort((a,b)=>b.goals-a.goals||b.saves+b.tk-a.saves-a.tk||a.id-b.id).map(p=>({co:p.co,nm:p.nm,me:p.id===S.meId,cells:[TN[p.tm],p.goals+(p.goals===1?' goal':' goals'),p.saves+(p.saves===1?' save':' saves'),p.tk+(p.tk===1?' tackle':' tackles')]})):null,V.r<ROUNDS?'Next pitch':'Full time');
 const t=TIME-V.pt;hint(!on||!me||!live||V.r>1||V.gt>0?'':t<8?(touch?'Left thumb runs. Run into the ball to take it.':'Run with WASD or drag the mouse. Run into the ball to take it.'):t<16?(touch?'Hold Kick to wind up a shot. Without the ball, that button tackles.':'Hold Space to wind up a shot. Without the ball, Space tackles.'):t<25?`Hold ${touch?'Dig':'E'} to tunnel. Let go under the ball or a rival to send them flying.`:'');
 /* Point at the ball when it is out of view. */
 V3.set(V.B.x,V.B.y,V.B.z).project(cam);const off=on&&(live||lob)&&(abs(V3.x)>.97||abs(V3.y)>.97);ptr.hidden=!off;if(off){const x=max(-.8,min(.8,V3.x)),y=max(-.7,min(.7,V3.y));ptr.style.transform=`translate(${(x+1)*vw/2}px,${(1-y)*vh/2}px) rotate(${atan2(V3.x-x+1e-6,V3.y-y)}rad)`}}
/* ---------- frame loop ---------- */
let shift=1,lob=0,T0=0,last=performance.now(),D=44,eN=.85;const look=new T.Vector3();
function frame(){requestAnimationFrame(frame);const now=performance.now(),dt=min(.1,(now-last)/1000);last=now;T0+=dt;readInput(dt);if(S.mode==='menu')inp.x=inp.z=inp.b=inp.d=0;S.advance();if(S.mode==='client'&&!S.buf.length)return;
 const V=view();if(S.mode==='client')predict(V,dt);const ball=placeBall(V,dt);while(S.events.length)fx(S.events.shift(),V);fit();const menu=!S.playing,port=portrait()&&vw<vh,me=menu?null:V.P.find(p=>p.id===S.meId),lobbyOn=!menu&&(V.ph==='lobby'||V.ph==='over'),wide=V.ph==='count'&&V.pt>1.3||V.ph==='end'||V.ph==='over'||S.tv;at=me||null;
 shift=lerp(shift,menu?1:0,ease(4,dt));lob=lerp(lob,lobbyOn?1:0,ease(4,dt));band(V.t*BPM[V.ph==='play'&&V.pt<=LAST?1:0]/60,!menu);
 const tn=tan(PI/10),far=menu?34:S.tv?crowd([],{e:.98,hx:HX+2.4,hz:HZ+1.6}).D:wide?max(25/(2*tn),41/(2*tn*(vw/vh))):port?36:vh<480?27:33,k=wide?0:1,bx=ball.x,bz=ball.z,gl=V.gt>0;let tx=0,tz=0;
 if(menu){tx=bx*.55;tz=bz*.3}else if(k&&me){const w=gl?.85:port?.42:.45;tx=lerp(me.x,bx,w);tz=lerp(me.z,bz,w)*.75;const hw=D*tn*(vw/vh);/* Keep our own player on screen, and don't stare past the fence. */const e=hw*(port?.45:.68);tx=max(me.x-e,min(me.x+e,tx));const lim=max(0,HX+3.5-hw);tx=max(-lim,min(lim,tx))}
 look.x=lerp(look.x,tx,ease(port?8:5,dt));look.z=lerp(look.z,tz,ease(5,dt));D=lerp(D,gl&&k&&!menu?far*.86:far,ease(2.6,dt));eN=lerp(eN,wide?.98:menu?.72:port?.95:.86,ease(2.6,dt));
 shake=max(0,shake-dt*2.2);const q=calm?0:shake*shake*.7;cam.position.set(look.x+(random()-.5)*q,sin(eN)*D+(random()-.5)*q,look.z+cos(eN)*D);cam.lookAt(look.x,.4,look.z);cam.setViewOffset(vw,vh,S.tv?-lob*vw*.13:port?0:-shift*vw*.17,(port?shift*vh*.22:0)+(port&&k&&!menu?vh*.06:0)+(S.tv?0:lob*vh*.13),vw,vh);cam.updateMatrixWorld();
 if(sun.shadow.camera.right!==25){Object.assign(sun.shadow.camera,{left:-25,right:25,top:19,bottom:-19,far:80});sun.shadow.camera.updateProjectionMatrix();sun.position.set(-9,28,11);sun.target.position.set(0,0,0)}
 drawGarden(V,dt,T0);drawSquad(V.P,dt,T0,{meId:S.tv?V.own:S.meId,menu,gt:V.gt,sideUp:goal?.tm,own:V.own});drawBall(ball,dt);drawHills(V.H);drawItems(V.I,T0);drawPuffs(dt);hud(V);R.render(scene,cam)}
document.fonts?.load('40px "Sigmar One"');S.menu();frame();
Object.defineProperty(window,'__fd',{value:{S,inp,get pred(){return S.pred},get ball(){return bs}}});
