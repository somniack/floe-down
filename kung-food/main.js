// Kung Food: wires the fight, the kitchen and the band to the shared shell.
import {$,CNAME,lerp,ease,mixRows,store} from '../shared/util.js';
import {T,scene,cam,R,sun,calm,fit,portrait,vw,vh,drawPuffs} from '../shared/stage.js';
import {Session} from '../shared/session.js';
import {initInput,isTouch,alt} from '../shared/input.js';
import {steerer,onFloor} from '../shared/steer.js';
import {tone,hiss} from '../shared/audio.js';
import {initShell,hooks,profile,say,big,hint,scores,lobby,hudKit,el} from '../shared/shell.js';
import {initTv} from '../shared/tv.js';
import {World,unpack,readIn,ROUNDS,TIME,CLOSE,MODES} from './world.js';
import {FIGHTERS,ARENAS,RIM,ROLL,run} from './food.js';
import {shout,burst,spray,drawWords,drawSpray} from './ink.js';
import {drawKitchen} from './kitchen.js';
import {drawCast,drawShots,drawGas,drawNoodles,drawSnacks,lasso,clearCast} from './cast.js';
import {band,BPM} from './beat.js';
const{sin,cos,min,max,ceil,floor,random,PI,hypot,tan}=Math,inp={x:0,z:0,f:0,n:0,c:0};
const game={id:'kungfood',inp,unpack,readIn,packIn:i=>[i.x,i.z,i.f,i.n,i.c],menuBots:7,soloBots:5,botNames:['Bruce Leek','Jackie Flan','Chop Suzy','Wok Norris','Miso Angry','Rolls Royce','Grate Dane','Peas Keeper'],makeWorld(m){const w=new World();if(m==='menu'){w.demo=1;w.board(floor(random()*3))}return w}};
const S=new Session(game,profile('kf.hat',8),hooks(()=>{clearCast();mine.sw=0}));const mine={sw:0,cb:0,t:0};inp.c=S.me.ha;
const blurb=el('div',{id:'blurb'}),swap=el('div',{id:'swap',role:'group',ariaLabel:'Fighter'}),tell=i=>blurb.replaceChildren(el('b',{textContent:FIGHTERS[i].mv+'. '}),FIGHTERS[i].tip);
function pick(i){inp.c=S.me.ha=i;store.set('kf.hat',i);tell(i);[...$('opts').children,...swap.children].forEach((b,k)=>b.setAttribute('aria-pressed',k%8===i))}
initShell(S,{id:game.id,title:['Kung','Food'],tagline:'Eight fighters, one messy worktop.',optKey:'kf.hat',opts:FIGHTERS.map(f=>f.nm),optLabel:'Fighter',touch:'Punch',
 onPick(key,i){if(key==='ha')pick(i);const p=S.W.P.find(p=>p.id===S.meId);if(S.mode!=='menu'||!p)return;if(key==='co'){const o=S.W.P.find(q=>q!==p&&q.co===i);if(o)o.co=p.co}p[key]=i;S.W.teams()},
 onStart(){if(S.W.ph==='over')S.W.lobby();else{if(S.W.P.length<2||S.W.mode&&S.W.P.length%2)S.addBots(1);S.W.start()}}});
$('opts').after(blurb);swap.append(...FIGHTERS.map((f,i)=>{const b=el('button',{type:'button',textContent:f.nm});b.onclick=()=>{b.blur();pick(i)};return b}));$('extra').after(swap);pick(S.me.ha);
initInput({joystick:true});
const tv=initTv(S,{name:'Kung Food',opts:FIGHTERS.map(f=>f.nm),optLabel:'Fighter',aim:onFloor,go(){const w=S.W;w.ph==='lobby'?w.start():w.next()},label:()=>({lobby:'Start game',end:S.W.round<ROUNDS?'Next round':'See the winner',over:'Back to lobby'})[S.W.ph]||'',
 put:(p,k)=>({x:k.x,z:k.z,f:k.h||k.n?1:0,n:p.i.n+k.m,c:p.ha}),
 view(p){const w=S.W,F=FIGHTERS[p.ha],up=!p.out&&!(p.dead>0),on=w.ph==='play'||w.ph==='lobby',hot=p.heat>=100;return{act:'Punch',ready:up&&on,act2:F.mv,ready2:up&&on&&!(p.cd>0),hot2:hot&&!(p.cd>0),score:p.score,note:p.out&&w.ph==='play'?'You’re out this round.':p.dead>0?'Splat! Back in a moment.':w.ph==='lobby'||w.ph==='count'||w.ph==='play'&&w.round===1&&!hot?F.mv+'. '+F.tip:hot?'Full heat: your next special is enormous.':'',
  stats:w.ph==='play'&&!p.out?[['♥'.repeat(p.lives),''],['Health',max(0,ceil(p.hp/F.hp*10)*10)+'%'],['Heat',floor(min(100,p.heat)/10)*10+'%']]:[]}}});
const kit=hudKit(S,()=>S.W.next()),modeB=el('button',{}),spec=el('div',{id:'spec'}),mt=['Health','Special','Heat'].map(n=>el('div',{},el('span',{textContent:n}),el('i',{},el('b')))),meters=el('div',{id:'meters',hidden:true},...mt);
$('extra').append(modeB);$('hud').append(meters,spec);modeB.onclick=()=>{modeB.blur();if(S.isHost&&S.W.ph==='lobby')S.W.setMode(S.W.mode?0:1)};spec.addEventListener('pointerdown',e=>{e.preventDefault();inp.n++});
/* ---------- input: one stick, Space to punch, E for the special ---------- */
let at=null,wasAlt=false;const steer=steerer(26,30);
function readInput(dt){const s=steer(dt,at),k=alt();inp.x=Math.round(s.x*100)/100;inp.z=Math.round(s.z*100)/100;inp.f=s.b?1:0;if(k&&!wasAlt)inp.n++;wasAlt=k}
/* ---------- this frame's state ---------- */
function view(){const w=S.W;if(S.mode!=='client')return{t:w.t,ph:w.ph,pt:w.pt,r:w.round,fi:w.fi,mode:w.mode,st:w.st,wt:w.wt,P:w.P,S:w.S,G:w.G,I:w.I,demo:w.demo};
 const{A,B,L,k}=S.window();return{...L,t:performance.now()/1000+S.offset-.1,pt:L.pt,P:mixRows(A.P,B.P,k,3.5),S:mixRows(A.S,B.S,k,3.5),G:mixRows(A.G,B.G,k)}}
function predict(V,dt){const L=S.buf.at(-1),s=L.P.find(p=>p.id===S.meId),m=V.P.find(p=>p.id===S.meId);if(!s||!m)return;if(V.ph!=='play'&&V.ph!=='lobby'||s.dead>0||s.out){S.pred=null;mine.sw=0;return}
 const t=performance.now()/1000+S.offset-L.st,o=S.pred;if(o){if(s.act===ROLL&&o.act!==ROLL)o.h=s.h;Object.assign(o,{ha:s.ha,act:s.act,at:s.at,sup:s.sup,stun:s.stun,ice:s.ice,slow:s.slow,dead:0,out:0})}
 mine.sw=max(0,mine.sw-dt);mine.t-=dt;if(inp.f&&!mine.sw&&!s.act&&!(s.stun>0)&&!(s.ice>0)){mine.cb=mine.t>0?(mine.cb+1)%3:0;mine.sw=mine.cb===2?.46:.32;mine.t=.75}
 const p=S.predict(s,dt,s=>({...s}),(p,h)=>{p.sw=mine.sw;run(p,inp,h,L.fi,t)},{far:3.5,rate:s.stun>0?14:6,turn:s.sw>0?9:s.act?3:0});Object.assign(m,{x:p.x,z:p.z,h:p.h,vx:p.vx,vz:p.vz,sw:mine.sw,cb:mine.cb,act:s.act,at:s.at})}
/* ---------- events ---------- */
let shake=0,goAt=0,lastAt=-1e9;const CRY=['BOING','SIZZLE','SNIFF','OUCH','WHAM','SLURP','POP','BRRR'],MESS=[['#ffffff','#ffb81c'],['#e8232a','#ffd21f'],['#c892ea','#ffffff'],['#d3cf4a','#fff0a0'],['#fffaf0','#e9cf9f'],['#ffc52e','#e8232a'],['#fff6d8','#e8232a'],['#ff7fb0','#5fd3ff']];
function fx(e,V){const[,k,a,b,c,d]=e,q=!S.playing,P=i=>V.P.find(p=>p.id===i),nm=i=>P(i)?.nm||'Someone',me=S.meId,m=P(me),near=(x,z)=>m?max(.25,1-hypot(x-m.x,z-m.z)*.06):.5,arp=(l,v=.13,g=.06,w='triangle')=>l.forEach((n,i)=>tone(n,n,.13,v,w,i*g));
 if(k==='k'){S.buzz(a,350);if(b&&b!==a)S.buzz(b,90);const p=P(a);burst(c,.9,d,34,MESS[p?.ha||0],7,.24,5);shout('KO',c,2.2,d,1.5);if(!q){const v=near(c,d);hiss(700,90,.35,.26*v,.7);tone(260,45,.35,.2*v);shake=max(shake,a===me||b===me?.9:.35);const last=p?.out;if(a===me)say(b?`${nm(b)} knocked you out`:'The kitchen got you');else if(b===me){say(`You knocked out ${nm(a)}`);arp([659,988,1319])}else if(last)say(`${nm(a)} is off the menu`)}}
 else if(k==='h'||k==='H'){const B=k==='H';burst(a,1,b,B?9:4,['#ffd21f','#ffffff'],B?6:4,B?.16:.11,2.5);if(B)shout(random()<.5?'POW':'BAM',a,2,b,.95);if(!q){const v=near(a,b);if(B){hiss(900,160,.14,.2*v,.8);tone(190,60,.14,.2*v);if(m&&hypot(a-m.x,b-m.z)<2)shake=max(shake,.4)}else{hiss(1700,500,.06,.13*v,.9);tone(240,130,.06,.12*v)}}}
 else if(k==='s'){const p=P(a);if(!p)return;if(c||a===me||q)shout(CRY[b]||'POW',p.x,2.7,p.z,c?1.45:.8);if(c)burst(p.x,.4,p.z,18,['#ffd21f','#ff8a1c'],7,.18,4);if(!q){const v=near(p.x,p.z);if(c)arp([330,440,660],.12*v,.05,'sawtooth');[()=>tone(180,520,.35,.13*v,'triangle'),()=>hiss(500,1600,.8,.2*v,.6),()=>hiss(2600,900,.6,.12*v,1.4),()=>arp([900,1100,1300],.08*v,.03,'square'),()=>tone(200,620,.3,.14*v),()=>{hiss(900,3200,.22,.15*v,2);tone(300,900,.2,.1*v,'sawtooth')},()=>arp([700,900,760,980,820],.07*v,.07,'square'),()=>{tone(1800,2600,.25,.08*v);tone(2400,1500,.3,.05*v)}][b]?.()}}
 else if(k==='f'){burst(a,.2,b,c?30:18,['#fffaf0','#ffd21f'],c?11:8,.2,2);shout('WHAM',a,1.6,b,c?1.6:1.05);if(!q){const v=near(a,b);tone(110,34,.4,.3*v);hiss(400,80,.3,.22*v,.6);shake=max(shake,v*.8)}}
 else if(k==='n'){lasso(a,b);if(!q&&b)hiss(2600,700,.25,.12,2)}
 else if(k==='z'){for(let i=0;i<40;i++){const u=i/40*PI*2;spray(a,.6,b,sin(u)*13,.5,cos(u)*13,.28,.42,i%2?'#8fe2ff':'#ffffff',.3)}}
 else if(k==='c'){shout('THUNK',0,3,0,1.6);if(!q){shake=max(shake,.7);tone(95,38,.35,.3);hiss(3000,300,.2,.18,1)}}
 else if(k==='p'){S.buzz(a,40);const p=P(a);if(p){shout('YUM',p.x,2.5,p.z,.8);if(!q&&a===me){arp(b?[392,587,784,1175]:[523,659,784]);say(b?'Wasabi! Your next special is enormous':'Bao. That feels better')}}}
 else if(k==='u'){burst(a,.5,b,8,'#ffffff',3,.12,2)}else if(k==='r'){if(!q&&a===me)arp([392,587])}
 else if(k==='g'){goAt=performance.now();if(!q){tone(196,98,.9,.25,'triangle');hiss(5200,2600,.9,.1,.8)}}
 else if(k==='l'){lastAt=performance.now();if(!q)arp([523,494,466,440],.15,.1,'square')}else if((k==='e'||k==='w')&&!q){tone(196,98,1.1,.22,'triangle');arp([392,523,659,784],.14,.1)}}
/* ---------- screens ---------- */
const teamName=V=>i=>V.mode?CNAME[i?2:0]+' team':V.P.find(p=>p.tm===i)?.nm||'Nobody';
function hud(V){const on=S.playing,me=V.P.find(p=>p.id===S.meId),n=V.P.length,bots=V.P.filter(p=>p.bot).length,go=on&&(V.ph==='play'||V.ph==='count'),touch=isTouch(),now=performance.now(),s=ceil(V.pt),live=V.ph==='play',up=me&&!me.out&&!(me.dead>0),F=me&&FIGHTERS[me.ha];
 scores(go?[...V.P].sort((a,b)=>b.score+b.ko-a.score-a.ko||a.id-b.id).map(p=>({co:p.tc,nm:p.nm,val:'♥'.repeat(p.lives)||'out',me:p.id===S.meId,dim:!!p.out||p.dead>0})):[]);kit.badge(on&&live?floor(s/60)+':'+String(s%60).padStart(2,'0'):'',`${ARENAS[V.fi].nm}, ${V.r} of ${ROUNDS}`);
 let a='',b='';if(on){if(V.ph==='count'){a=String(max(1,s));b=ARENAS[V.fi].nm+'. '+ARENAS[V.fi].tip}else if(live){if(me?.dead>0){a='Splat!';b='Back in '+ceil(me.dead)}else if(now-goAt<800)a='Fight!';else if(now-lastAt<1800){a='Fire!';b='The safe space is shrinking'}}else if(V.ph==='over'){const t=[...V.P].sort((a,b)=>b.score-a.score)[0];if(V.mode){const f=i=>V.P.filter(p=>p.tm===i).reduce((s,p)=>s+p.score,0),w=f(1)>f(0)?1:0;a=teamName(V)(w)+' wins!';b=f(w)+' points'}else{a=t?t.nm+' wins!':'';b=(t?.score||0)+' points'}}}
 if(big(a,b)&&/^\d$/.test(a))tone(392,392,.12,.17,'triangle');
 const show=on&&me&&live&&!me.out;meters.hidden=!show;spec.hidden=!(touch&&on&&me&&(show||V.ph==='lobby'));if(on&&me){const hot=me.heat>=100,rdy=!(me.cd>0),w=(i,v,c)=>mt[i].lastChild.firstChild.style.cssText=`width:${max(0,min(100,v))}%;background:${c}`;w(0,me.hp/F.hp*100,me.hp<30?'#e8232a':'#4cb944');w(1,rdy?100:100-me.cd/F.cd*100,rdy?'#ffd21f':'#c9b98a');w(2,me.heat,hot?'#e8232a':'#ff9d1c');mt[1].firstChild.textContent=F.mv+(rdy&&!touch?': E':'');mt[2].firstChild.textContent=hot?'Heat: next one is huge':'Heat';spec.textContent=F.mv;spec.classList.toggle('idle',!rdy);spec.classList.toggle('hot',rdy&&hot)}
 tv.update(V.ph==='lobby'||V.ph==='over');lobby(S,{show:on&&(V.ph==='lobby'||V.ph==='over'),n,bots,ready:n>0,start:V.ph==='over'?'Back to lobby':'Start game',wait:'Try the fighters. The host starts the game.'});modeB.hidden=V.ph!=='lobby';swap.hidden=V.ph!=='lobby';modeB.textContent=MODES[V.mode];
 kit.results(V.ph==='end'?teamName(V)(V.wt)+' wins the round':'',on&&V.ph==='end'&&V.pt<13?[...V.P].sort((a,b)=>b.score-a.score||b.got-a.got||a.id-b.id).map(p=>({co:p.tc,nm:p.nm,me:p.id===S.meId,cells:[FIGHTERS[p.ha].nm,p.ko+(p.ko===1?' knockout':' knockouts'),'+'+p.got,p.score+(p.score===1?' pt':' pts')]})):null,V.r<ROUNDS?'Next round':'See the winner');
 const t=TIME-V.pt;hint(!on||!me?'':live&&me.out?'You’re out this round. Watch the rest.':live&&V.r===1&&up?t<7?(touch?'Left thumb moves. Hold Punch: the third hit sends them flying.':'Move with WASD or drag the mouse. Hold Space to punch: the third hit sends them flying.'):t<14?`${touch?'Tap '+F.mv:'Press E for '+F.mv}. ${F.tip}`:t<20?'Fighting fills your heat. At full heat your next special is enormous.':'':'')}
/* ---------- frame loop ---------- */
let shift=1,lob=0,T0=0,last=performance.now(),D=30,eN=.9;const look=new T.Vector3();
function frame(){requestAnimationFrame(frame);const now=performance.now(),dt=min(.1,(now-last)/1000);last=now;T0+=dt;readInput(dt);if(S.mode==='menu')inp.x=inp.z=inp.f=0;S.advance();if(S.mode==='client'&&!S.buf.length)return;
 const V=view();if(S.mode==='client')predict(V,dt);while(S.events.length)fx(S.events.shift(),V);fit();const menu=!S.playing,port=portrait()&&vw<vh,me=menu?null:V.P.find(p=>p.id===S.meId),lobbyOn=!menu&&(V.ph==='lobby'||V.ph==='over'),wide=V.ph==='count'&&V.pt>1.4||V.ph==='end'||me?.out||S.tv;at=me&&!me.out?me:null;
 shift=lerp(shift,menu?1:0,ease(4,dt));lob=lerp(lob,lobbyOn?1:0,ease(4,dt));band(V.t*BPM[V.ph==='play'&&V.pt<=CLOSE?1:0]/60,!menu);
 const tn=tan(PI/10),e=wide?1:menu?.66:.76,far=menu?26:wide?max(26/(2*tn),27/(2*tn*(vw/vh))):port?31:vh<480?23:26,f=me&&!wide?.74:0,tx=menu?sin(T0*.13)*3:f?me.x*f:0,tz=menu?1.5:f?me.z*f+.3:.6;look.x=lerp(look.x,tx,ease(4,dt));look.z=lerp(look.z,tz,ease(4,dt));D=lerp(D,far,ease(2.8,dt));eN=lerp(eN,e,ease(2.8,dt));
 shake=max(0,shake-dt*2.6);const q=calm?0:shake*shake*.75;cam.position.set(look.x+(random()-.5)*q,sin(eN)*D+(random()-.5)*q,look.z+cos(eN)*D);cam.lookAt(look.x,.4,look.z);cam.setViewOffset(vw,vh,S.tv?-lob*vw*.13:port?0:-shift*vw*.17,(port?shift*vh*.22:0)+(port&&f?vh*.075:0)+(S.tv?0:lob*vh*.13),vw,vh);cam.updateMatrixWorld();
 if(sun.shadow.camera.right!==20){Object.assign(sun.shadow.camera,{left:-20,right:20,top:20,bottom:-20,far:70});sun.shadow.camera.updateProjectionMatrix();sun.position.set(-11,24,9);sun.target.position.set(0,0,0)}
 const wall=V.ph==='play'&&V.pt<CLOSE?1.6+(RIM-1.6)*V.pt/CLOSE:RIM;drawKitchen(V,dt,T0,wall);drawCast(V.P,dt,T0,{meId:S.meId,menu});drawShots(V.S,T0);drawGas(V.G,T0);drawNoodles(V.P,dt,T0);drawSnacks(V.I,T0);drawWords(dt);drawPuffs(dt);drawSpray(dt);hud(V);R.render(scene,cam)}
document.fonts?.load('40px Knewave');S.menu();frame();
Object.defineProperty(window,'__fd',{value:{S,inp,pick,get pred(){return S.pred}}});
