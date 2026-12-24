// Spice Invaders: wires the rules, the condiments and the comic-book sky to the shared shell.
import {$,clamp,lerp,ease,mixRows,num,store} from '../shared/util.js';
import {scene,cam,R,calm,fit,portrait,vw,vh,puff,drawPuffs} from '../shared/stage.js';
import {Session} from '../shared/session.js';
import {initInput,raw,isTouch} from '../shared/input.js';
import {tone,hiss} from '../shared/audio.js';
import {initShell,hooks,profile,say,big,hint,scores,lobby,hudKit,el} from '../shared/shell.js';
import {initTv} from '../shared/tv.js';
import {World,unpack,drive,trigger,fly,touches,HEAT,LEVELS,CRATE,GUNS,HEARTS,TOP,BOT} from './world.js';
import {drawSky,drawShots,drawSeeds,drawCrates,drawPows,pow,clearInk,SAUCE} from './ink.js';
import {drawFoes,flash,clearFoes} from './foes.js';
import {SHIPS,drawShips,clearShips} from './ships.js';
const{sin,min,max,random,hypot,PI,abs}=Math;
/* n is only there because the session expects a counter; fire is held, not tapped. */
const inp={n:0,x:0,z:0,f:0};
const game={id:'spiceinvaders',inp,unpack,menuBots:4,soloBots:3,botNames:['Obi Pan','Basil','Cayenne','Dill Pickle','Herb','Rosemary','Old Bay','Paprika'],makeWorld(mode){const w=new World();if(mode==='menu'){w.demo=true;w.lv=3;w.ph='play'}return w},
 packIn:i=>[i.x,i.z,i.f],readIn:v=>({x:num(v[0],-1,1),z:num(v[1],-1,1),f:v[2]?1:0,n:0})};
let shots=[],arms=new Map(),seeds=new Map(),bossId=0;
const S=new Session(game,profile('si.ship'),hooks(()=>{clearShips();clearFoes();clearInk();shots=[];arms.clear();seeds.clear()}));
initShell(S,{id:game.id,title:['Spice','Invaders'],tagline:'Stack your sauces. Beat the heat.',optKey:'si.ship',opts:SHIPS,optLabel:'Ship',touch:'Fire',
 onPick(key,i){const p=S.W.P.find(p=>p.id===S.meId);if(S.mode!=='menu'||!p)return;if(key==='co'){const o=S.W.P.find(q=>q!==p&&q.co===i);if(o)o.co=p.co}p[key]=i},onStart(){S.W.start()}});
initInput();
const tv=initTv(S,{name:'Spice Invaders',opts:SHIPS,optLabel:'Ship',go(){const w=S.W;if(w.ph==='lobby')w.start();else if(w.ph==='end')w.lobby()},label:()=>({lobby:'Start game',end:'Play again'})[S.W.ph]||'',put:(p,k)=>({x:k.x,z:k.z,f:k.h||k.n?1:0,n:0}),
 view(p){const w=S.W;return{act:'Fire',ready:!p.down&&w.ph!=='end',score:p.score,note:p.down?'You’re down! Wait for a friend to fly over.':w.ph==='lobby'?'Warm up. Hold Fire to shoot.':w.ph==='intro'?'Everyone is on the same side. Grab the crates.':'',
  stats:w.ph==='lobby'||w.ph==='end'?[]:[['Hearts',p.hp],...p.am.flatMap((v,i)=>v>0?[[CRATE[i+1]+(p.rk[i]>1?' ×'+p.rk[i]:''),v]]:[])]}}});
const kit=hudKit(S,()=>S.W.next()),heat=el('button',{}),guns=el('div',{id:'guns',hidden:true}),bar=el('div',{id:'boss',hidden:true},'',el('i'));$('extra').append(heat);$('hud').append(guns,bar);
heat.onclick=()=>{heat.blur();if(S.isHost)S.W.from=S.W.from>=5?1:S.W.from+2};
function readInput(){const k=raw(),x=k.kx||k.x,z=k.kz||k.z,m=max(1,hypot(x,z));inp.x=Math.round(x/m*100)/100;inp.z=Math.round(z/m*100)/100;inp.f=k.b?1:0}
/* What to draw this frame. Guests fly their own ship ahead of the host. */
function view(dt){const w=S.W;if(S.mode!=='client'){const b=w.L.find(e=>e.k===9);return{ph:w.ph,pt:w.pt,lv:w.lv,team:w.team,won:w.won,from:w.from,boss:b?b.hp/b.mx:0,P:w.P,L:w.L.filter(e=>!(e.d>0)),D:w.D,B:w.B,now:w.t}}
 const{A,B,L,k}=S.window(),v={...L,P:mixRows(A.P,B.P,k,4),L:mixRows(A.L,B.L,k,4),D:mixRows(A.D,B.D,k,4),now:performance.now()/1000+S.offset};
 /* A seed flies straight, so guests are told once and work out the rest. */
 for(const b of L.B)if(!seeds.has(b.id))seeds.set(b.id,{...b});for(const[id,b]of seeds){const g=v.now-b.t0,x=b.x+b.vx*g,z=b.z+b.vz*g;if(b.off?g>8:abs(x)>14||z>BOT+3||z<TOP-3||g>12){seeds.delete(id);continue}if(!b.off&&L.P.some(p=>!p.down&&p.safe<=0&&hypot(p.x-x,p.z-z)<.46))b.off=1}v.B=[...seeds.values()].filter(b=>!b.off);
 const s=L.P.find(p=>p.id===S.meId),m=v.P.find(p=>p.id===S.meId);if(!s||!m)return v;const p=S.predict(s,dt,s=>({...s}),(p,h)=>{if(s.down||L.ph==='end')p.vx=p.vz=0;else drive(p,inp.x,inp.z,h)},{far:5,rate:5});Object.assign(m,{x:p.x,z:p.z,vx:p.vx,vz:p.vz});if(L.ph!=='clear'&&L.ph!=='end'&&!s.down)m.f=inp.f;return v}
/* Everyone draws their own sauce from who is firing what. Only the host decides what it hits. */
function spray(V,dt){const ids=new Set();for(const p of V.P){ids.add(p.id);let a=arms.get(p.id);if(!a)arms.set(p.id,a={gt:[0,0,0,0,0]});a.x=p.x;a.z=p.z;a.am=p.am;a.rk=p.rk;if(p.f)trigger(a,dt,V.lv,false,s=>{s.o=p.id;shots.push(s);if(s.k!==a.snd||performance.now()-(a.at||0)>60){a.snd=s.k;a.at=performance.now();if(S.playing&&p.id===S.meId)pew(s.k)}});else a.gt=a.gt.map(g=>max(0,g-dt))}for(const k of arms.keys())if(!ids.has(k))arms.delete(k);
 const L=V.L.filter(e=>e.z>TOP-1);shots=shots.filter(s=>{if(!fly(s,L,dt))return false;for(const e of L)if(touches(s,e)){if(s.hit){if(!s.hit.includes(e.id)){s.hit.push(e.id);flash(e.id);puff(s.x,-s.z,.4,2,SAUCE[s.k],3,.12,.6)}continue}flash(e.id);puff(s.x,-s.z,.4,s.k===4?12:2,SAUCE[s.k],s.k===4?7:3,s.k===4?.28:.11,.6);return false}return true}).slice(-900)}
const pew=k=>[()=>tone(760,380,.05,.035,'square'),()=>hiss(2400,900,.07,.05,1),()=>tone(1500,300,.14,.06,'sawtooth'),()=>tone(260,420,.09,.07,'triangle'),()=>tone(180,70,.2,.12,'triangle')][k]();

/* ---------- events ---------- */
let shake=0,popAt=0,powAt=0;
function died(k,x,z){const now=performance.now(),q=!S.playing;if(k>1&&k<5&&now-powAt>260){powAt=now;pow(x,z,undefined,.62)}if(!q&&now-popAt>40){popAt=now;hiss(k?700:1300,160,k?.2:.09,k?.13:.07,.8);if(k>1)tone(170,60,.16,.13,'triangle')}}
function fx(e,V){const[,k,a,b,c,d,f]=e,q=!S.playing,P=i=>V.P.find(p=>p.id===i),nm=i=>P(i)?.nm||'Someone',me=a===S.meId;
 if(k==='h'){S.buzz(a,220);pow(b,c,4,.7);if(!q){if(me){shake=max(shake,.65);tone(330,90,.3,.24,'sawtooth')}else tone(300,140,.15,.06,'sawtooth')}}
 else if(k==='d'){S.buzz(a,350);puff(b,-c,.5,20,'#fff',6,.2,1);if(!q){say(me?'You are down! A friend can rescue you':nm(a)+' is down');[440,330,220].forEach((F,i)=>tone(F,F*.9,.14,me?.2:.09,'square',i*.1))}}
 else if(k==='r'){S.buzz(a,120);S.buzz(b,90);puff(c,-d,.5,18,'#5fe0ff',5,.18,1);if(!q){say(`${nm(b)} rescued ${nm(a)}`);[523,784,1047].forEach((F,i)=>tone(F,F,.1,.13,'triangle',i*.06))}}
 else if(k==='p'){S.buzz(a,40);puff(d,-f,.5,10,SAUCE[b]||'#fff',4,.16,1);if(!q&&me){[660,880,1175].forEach((F,i)=>tone(F,F,.08,.13,'triangle',i*.045));say(c>1?`${CRATE[b]} rank ${c}`:CRATE[b])}}
 else if(k==='s'){puff(b,-c,.5,14,'#c3cfdc',5,.16,1);if(!q)tone(1300,1200,.45,.14,'triangle')}
 else if(k==='b'){puff(a,-b,.5,14,'#ff6a00',7,.26,1)}
 else if(k==='B'){if(!q){[196,185,196,185].forEach((F,i)=>tone(F,F,.2,.2,'sawtooth',i*.24));say(HEAT[a-1].boss+' is here')}}
 else if(k==='X'){pow(a,b,5,2.6);seeds.clear();shake=max(shake,.8);if(!q){hiss(900,60,.9,.3,.6);tone(120,30,.8,.32);[523,659,784,1047].forEach((F,i)=>tone(F,F,.18,.15,'triangle',.35+i*.09))}}
 else if(k==='L'){seeds.clear();shots=[];if(!q)[262,330,392,523].forEach((F,i)=>tone(F,F,.14,.14,'square',i*.09))}
 else if(k==='c')seeds.clear();
 else if(k==='g'){seeds.clear();shots=[];if(!q)(a?[523,659,784,1047,1319]:[392,330,262,196]).forEach((F,i)=>tone(F,F,.24,.17,'triangle',i*.13))}}

/* ---------- screens ---------- */
let gk='',counted=0;const pts=n=>n.toLocaleString('en');
function hud(V){const g=S.playing,me=V.P.find(p=>p.id===S.meId),n=V.P.length,bots=V.P.filter(p=>p.bot).length,run=g&&['intro','play','clear'].includes(V.ph),touch=isTouch(),H=HEAT[V.lv-1];
 scores(run?[...V.P].sort((a,b)=>b.score-a.score||a.id-b.id).map(p=>({co:p.co,nm:p.nm,val:pts(p.score),dim:!!p.down,me:p.id===S.meId})):[]);kit.badge(run?H.nm:'',portrait()?`Level ${V.lv}, ammo ×${H.ammo}`:`Level ${V.lv} of ${LEVELS}. Crates hold ×${H.ammo} ammo`);
 tv.update(V.ph==='lobby');let a='',b='';if(g){if(V.ph==='intro'){a=H.nm+'!';b=V.lv>1?`Hotter enemies. Crates now hold ×${H.ammo} ammo.`:'Shoot down everything. Grab the crates.'}else if(V.ph==='clear'){a='Level beaten!';b='Everyone back in the air.'}}big(a,b);
 bar.hidden=!(run&&V.boss>0);if(!bar.hidden){bar.firstChild.textContent=H.boss;bar.style.setProperty('--v',V.boss.toFixed(3))}
 guns.hidden=!run||!me;if(!guns.hidden){const k=[me.hp,me.down?1:0,me.am,me.rk].join();if(k!==gk){gk=k;const chip=(cls,top,low,c,t)=>{const d=el('div',{className:cls},el('b',{textContent:top}),low);if(c)d.style.setProperty('--k',c);if(t)d.style.setProperty('--t',t);return d};
   guns.replaceChildren(chip('hp'+(me.hp===1?' low':''),me.down?'Down':'♥'.repeat(me.hp),me.down?'Wait for a friend':'Hearts'),...me.am.flatMap((v,i)=>v>0?[chip('g',String(v),(portrait()?CRATE[i+1].split(' ')[0]:CRATE[i+1])+(me.rk[i]>1?' ×'+me.rk[i]:''),SAUCE[i+1],i===2?'#fff':'')]:[]))}}
 $('dash').classList.toggle('idle',!me||!!me.down);lobby(S,{show:g&&V.ph==='lobby',n,bots,ready:n>0,start:'Start game',wait:'Warm up on these. The host starts the game.'});heat.textContent=`Start at: ${HEAT[V.from-1].nm}`;
 if(g&&V.ph==='end'){if(!counted){counted=1;const best=+store.get('si.best')||0;hud.best=V.team>best?best?'New team best! It was '+pts(best):'':'Team best: '+pts(best);if(V.team>best)store.set('si.best',V.team)}}else counted=0;
 kit.results(V.won?`You beat the Inferno! ${pts(V.team)} points`:`Too spicy! ${pts(V.team)} points, out on ${H.nm}`,g&&V.ph==='end'?[...V.P].sort((a,b)=>b.score-a.score).map(p=>({co:p.co,nm:p.nm,me:p.id===S.meId,cells:[p.kills+' popped',p.res?p.res+(p.res===1?' rescue':' rescues'):'',pts(p.score)]})):null,'Play again');
 const h=g&&V.ph==='play'&&V.lv===1&&me&&!me.down?hud.t<7?touch?'Drag to fly. Hold Fire to shoot.':'Arrow keys to fly. Hold Space to shoot.':hud.t<15?'Crates stack. Every sauce you carry fires at once, and doubles rank it up.':hud.t<22?'White seeds hurt. Fly into a friend’s bubble to rescue them.':'':'';hud.t=V.ph==='play'&&V.lv===1?hud.t+hud.dt:0;hint(g&&V.ph==='end'?hud.best||'':h);document.body.classList.toggle('hinting',!!h)}
hud.t=0;hud.dt=0;

/* ---------- frame loop ---------- */
let shift=1,lob=0,T0=0,last=performance.now(),look=0,D=0;const TAN=Math.tan(PI/10);
function frame(){requestAnimationFrame(frame);const now=performance.now(),dt=min(.1,(now-last)/1000);last=now;T0+=dt;hud.dt=dt;readInput();if(S.mode==='menu')inp.x=inp.z=inp.f=0;S.advance();if(S.mode==='client'&&!S.buf.length)return;
 const V=view(dt);while(S.events.length)fx(S.events.shift(),V);fit();const menu=!S.playing,port=portrait()&&vw<vh,as=vw/vh,me=menu?null:V.P.find(p=>p.id===S.meId);shift=lerp(shift,menu?1:0,ease(4,dt));lob=lerp(lob,!menu&&V.ph==='lobby'?1:0,ease(4,dt));
 /* Tall screens fill the width and slide a little with you. The controls get the space underneath. */
 const want=(menu?port?40:27:port?max(23,21.5/as):max(vh<480?29:26,25.5/as))/(2*TAN);D=lerp(D||want,want,ease(3,dt));look=lerp(look,port&&me?clamp(me.x*.22,-2.4,2.4):0,ease(5,dt));const half=D*TAN,cy=menu?0:port?-BOT-1+half*.36:vh<480?-2.9:-1;shake=max(0,shake-dt*1.9);const q=calm?0:shake*shake*1.5;
 cam.up.set(0,1,0);cam.position.set(look+(random()-.5)*q,cy+(random()-.5)*q,D);cam.lookAt(look,cy,0);cam.setViewOffset(vw,vh,S.tv?-lob*vw*.13:port?0:-shift*vw*.17,(port?shift*vh*.24:0)+(S.tv?0:lob*vh*(port?.1:.11)),vw,vh);cam.updateMatrixWorld();
 spray(V,dt);drawSky(V.lv,dt);drawFoes(V.L,V.lv,dt,T0,died);drawShips(V.P,dt,T0,{meId:S.meId,menu,lob:V.ph==='lobby'});drawShots(shots,S.meId);drawSeeds(V.B,V.now);drawCrates(V.D,T0);drawPows(dt);drawPuffs(dt);hud(V);R.render(scene,cam)}
/* The comic lettering is painted into textures, so wait for the font. */
document.fonts?.load('110px Bangers').catch(()=>{});
S.menu();frame();
Object.defineProperty(window,'__fd',{value:{S,inp,get seeds(){return seeds}}});
