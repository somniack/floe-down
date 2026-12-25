// Pier Pressure: wires the sailing, the sea and the band to the shared shell.
import {$,COLS,lerp,ease,mixRows} from '../shared/util.js';
import {T,scene,cam,R,calm,fit,portrait,vw,vh,puff,drawPuffs,V3} from '../shared/stage.js';
import {Session} from '../shared/session.js';
import {initInput,isTouch,alt} from '../shared/input.js';
import {steerer,onFloor} from '../shared/steer.js';
import {tone,hiss} from '../shared/audio.js';
import {initShell,hooks,profile,say,big,hint,scores,lobby,hudKit,el} from '../shared/shell.js';
import {initTv,steps} from '../shared/tv.js';
import {crowd,folk} from '../shared/crowd.js';
import {World,unpack,readIn,ROUNDS,TIME,LAST} from './world.js';
import {SEAS,RAD,REST,FULL,WHIRL,worth,pier,run} from './chart.js';
import {drawSea,pierPop,seaY,PAPER} from './sea.js';
import {KINDS,drawFleet,drawBalls,drawChests,drawKraken,clearFleet,loadPop,foam} from './fleet.js';
import {band,BPM} from './beat.js';
const{sin,cos,min,max,ceil,floor,random,PI,hypot,tan,abs,atan2}=Math,inp={x:0,z:0,f:0,n:0};
const game={id:'pierpressure',inp,unpack,readIn,packIn:i=>[i.x,i.z,i.f,i.n],menuBots:7,soloBots:5,botNames:['Bow Derek','Jib Sheeran','Hull Hogan','Keelin','Schooner Al','Oar Welles','Knot Sure','Cap’n Crunk'],makeWorld(m){const w=new World();if(m==='menu')w.demo=1;return w}};
const S=new Session(game,profile('pp.crew'),hooks(()=>clearFleet()));
initShell(S,{id:game.id,title:['Pier','Pressure'],tagline:'Get the treasure home in one piece.',optKey:'pp.crew',opts:KINDS,optLabel:'Captain',touch:'Fire',
 onPick(key,i){const p=S.W.P.find(p=>p.id===S.meId);if(S.mode!=='menu'||!p)return;if(key==='co'){const o=S.W.P.find(q=>q!==p&&q.co===i);if(o)o.co=p.co}p[key]=i},
 onStart(){if(S.W.ph==='over')S.W.lobby();else{if(S.W.P.length<2)S.addBots(1);S.W.start()}}});
const flow=steps(S,()=>S.W.round<ROUNDS?'Next sea':'See the winner'),tv=initTv(S,{name:'Pier Pressure',opts:KINDS,optLabel:'Captain',aim:onFloor,label:flow.label,go(){if(S.W.ph==='lobby'&&S.W.P.length<2)S.addBots(1);flow.go()},
 put:(p,k)=>({x:k.x,z:k.z,f:k.h||k.n?1:0,n:(p.i.n|0)+k.m}),
 view(p){const w=S.W,play=w.ph==='play',up=!(p.dead>0),n=p.load;return{act:'Fire',ready:up&&!(p.rl>.1),act2:'Full sail',ready2:up&&!(p.bc>0),score:p.score,
  note:!up?'Sunk! Afloat again in a moment.':n===FULL?'Fully loaded. Get home!':n&&(play||w.ph==='lobby')?'Take it to the pier in your colour. More at once is worth more.':w.ph==='lobby'||w.round===1&&w.ph!=='end'&&w.ph!=='over'?'Pick up chests. Fire shoots from both sides, so sail alongside.':'',
  stats:play&&up?[['Aboard',n],['Worth',worth(n)],['Hull','●'.repeat(p.hp)+'○'.repeat(3-p.hp)]]:[]}}});
initInput({joystick:true});const kit=hudKit(S,()=>S.W.next()),spec=el('div',{id:'spec',textContent:'Full sail'}),slots=Array.from({length:FULL},()=>el('i')),hold=el('div',{id:'hold',hidden:true},el('span'),el('div',{},...slots)),gust=el('div',{id:'gust',hidden:true},el('span'),el('i',{},el('b'))),ptr=el('div',{id:'ptr',hidden:true},el('i'),el('span',{textContent:'Pier'}));
$('hud').prepend(ptr);$('hud').append(el('div',{id:'meters'},hold,gust),spec);spec.addEventListener('pointerdown',e=>{e.preventDefault();inp.n++});kit.map.width=kit.map.height=240;
/* ---------- input: one stick, Space for the guns, E for a gust ---------- */
let at=null,wasAlt=false;const steer=steerer(24,30);function readInput(dt){const s=steer(dt,at),k=alt();inp.x=Math.round(s.x*100)/100;inp.z=Math.round(s.z*100)/100;inp.f=s.b?1:0;if(k&&!wasAlt)inp.n++;wasAlt=k}
/* ---------- this frame's state ---------- */
function view(){const w=S.W;if(S.mode!=='client')return{t:w.t,ph:w.ph,pt:w.pt,r:w.round,fi:w.fi,P:w.P,S:w.S,C:w.C,K:w.K};const{A,B,L,k}=S.window();return{...L,t:performance.now()/1000+S.offset-.1,P:mixRows(A.P,B.P,k,4),C:mixRows(A.C,B.C,k,4)}}
function predict(V,dt){const L=S.buf.at(-1),s=L.P.find(p=>p.id===S.meId),m=V.P.find(p=>p.id===S.meId);if(!s||!m)return;if(V.ph!=='play'&&V.ph!=='lobby'||s.dead>0){S.pred=null;return}const o=S.pred;if(o)Object.assign(o,{bt:s.bt,sp:s.sp});
 const p=S.predict(s,dt,s=>({...s}),(p,h)=>run(p,inp,h,L.fi,s.load),{far:4,rate:s.sp>0||s.inv>.4?14:6});Object.assign(m,{x:p.x,z:p.z,h:p.h,vx:p.vx,vz:p.vz,load:s.load})}
/* ---------- events ---------- */
let shake=0,goAt=-1e9,lastAt=-1e9,bank=null;
function fx(e,V){const[,k,a,b,c,d,f]=e,q=!S.playing,P=i=>V.P.find(p=>p.id===i),nm=i=>P(i)?.nm||'Someone',me=S.meId,m=P(me),near=(x,z)=>m?max(.2,1-hypot(x-m.x,z-m.z)*.045):.5,arp=(l,v=.13,g=.06,w='triangle')=>l.forEach((n,i)=>tone(n,n,.13,v,w,i*g)),y=(x,z)=>seaY(x,z,V.t,V.fi);
 const splash=(x,z,n,s=3)=>{puff(x,y(x,z)+.2,z,n,PAPER,s,.2,2.2);for(let i=0;i<5;i++){const u=i*1.26;foam(x+sin(u)*.4,z+cos(u)*.4,.24,.8,sin(u)*1.6,cos(u)*1.6,u)}};
 if(k==='b'){for(const s of[-1,1])for(const o of[-.75,0,.75])puff(b+sin(d)*o+cos(d)*s*1.3,y(b,c)+.9,c+cos(d)*o-sin(d)*s*1.3,3,PAPER,2,.26,.5);if(!q){const v=near(b,c);tone(105,36,.34,.24*v);hiss(900,130,.26,.2*v,.6);if(a===me)shake=max(shake,.3)}}
 else if(k==='h'){S.buzz(a,220);if(b)S.buzz(b,60);puff(c,1.2,d,16,'#a8683c',6,.2,2.4);puff(c,1.2,d,6,'#e2492f',4,.2,2);if(!q){const v=near(c,d);hiss(1500,240,.2,.22*v,.8);tone(210,70,.18,.18*v,'square');if(a===me){shake=.75;if(f>0)say('You dropped a chest')}else if(b===me)arp([523,698],.12)}}
 else if(k==='k'){S.buzz(a,400);if(b)S.buzz(b,120);puff(c,1,d,34,'#a8683c',8,.28,3);splash(c,d,16,5);if(!q){hiss(500,90,.6,.26*near(c,d),.5);tone(160,34,.7,.2*near(c,d));if(a===me){shake=1;say(b?`${nm(b)} sank you`:'The kraken sank you')}else if(b===me){say(`You sank ${nm(a)}. 2 coins`);arp([523,659,784,1047])}else say(b?`${nm(b)} sank ${nm(a)}`:`The kraken sank ${nm(a)}`)}}
 else if(k==='t'){S.buzz(a,30);loadPop(a);puff(d,.8,f,8,b===2?'#ffc93c':PAPER,3,.15,2);if(!q){if(a===me){const n=c;arp([392*1.122**n,523*1.122**n],.14,.07);if(n===FULL)say('Fully loaded. Get home!')}else tone(520,600,.07,.05*near(d,f),'triangle')}}
 else if(k==='c'){S.buzz(a,120);pierPop(a);const p=P(a);if(p){const[x,z]=pier(p.a);puff(x,1.5,z,8+c*2+b*4,'#ffc93c',5+b*.4,.2,3.2);if(!q&&a===me){bank={n:c,b,at:performance.now()};for(let i=0;i<b;i++)tone(784*1.122**i,790*1.122**i,.16,.13,'triangle',i*.07);tone(1568,1560,.4,.1,'triangle',b*.07)}else if(!q&&b>=4)say(`${nm(a)} banked ${b} chests for ${c}`)}}
 else if(k==='r'){puff(c,1,d,18,PAPER,7,.24,2.5);if(!q){tone(140,44,.24,.26*near(c,d),'square');if(a===me||b===me)shake=.8}}
 else if(k==='g'){const p=P(a);if(p){splash(p.x-sin(p.h),p.z-cos(p.h),6);if(!q)hiss(700,2400,.5,.14*near(p.x,p.z),.9)}}
 else if(k==='p'){splash(a,b,4,2);if(!q)hiss(2200,900,.09,.05*near(a,b),1)}else if(k==='d'){puff(a,1,b,4,'#c9c2b4',3,.16,1.5)}
 else if(k==='o'){splash(0,0,22,8);if(!q){hiss(300,1800,.8,.2,.7);if(a===me){shake=.8;say('Down the plughole and out again')}}}
 else if(k==='K'){splash(a,b,24,7);if(!q){const v=near(a,b);tone(80,30,.5,.3*v);hiss(1400,200,.45,.24*v,.6);shake=max(shake,v*.7)}}
 else if(k==='u'){if(!q&&a===me)arp([392,587])}else if(k==='s'){goAt=performance.now();if(!q)[0,.32].forEach(t=>tone(1175,1165,.7,.13,'triangle',t))}
 else if(k==='l'){lastAt=performance.now();if(!q)arp([587,784,587,784],.15,.12,'square')}else if((k==='e'||k==='w')&&!q)arp([392,494,587,784,988],.14,.1)}
/* ---------- screens ---------- */
const setT=(n,t)=>{if(n.textContent!==t)n.textContent=t},mx=kit.map.getContext('2d');
function mini(V){const s=240,k=s/2/(RAD+3),X=x=>s/2+x*k,Z=z=>s/2+z*k,dot=(x,z,r,c,o)=>{mx.beginPath();mx.arc(X(x),Z(z),r,0,7);mx.fillStyle=c;mx.fill();if(o){mx.lineWidth=o;mx.strokeStyle='#1b2447';mx.stroke()}};mx.clearRect(0,0,s,s);dot(0,0,s/2-3,'#2c62a0',5);if(SEAS[V.fi].whirl){mx.strokeStyle='#a9cfcb';mx.lineWidth=4;for(const r of[4,8]){mx.beginPath();mx.arc(X(0),Z(0),r*k,0,5);mx.stroke()}}for(const[x,z,r]of SEAS[V.fi].isles)dot(x,z,r*k,'#8fae7a',2);for(const p of V.P){const[x,z]=pier(p.a);mx.lineWidth=p.id===S.meId?7:4;mx.strokeStyle=COLS[p.co];mx.beginPath();mx.arc(X(x),Z(z),p.id===S.meId?12:8,0,7);mx.stroke()}for(const c of V.C)dot(c.x,c.z,c.k===2?6:4,c.k===2?'#ffc93c':'#f6ead0',c.k===2?2:0);for(const p of V.P)if(!(p.dead>0))dot(p.x,p.z,p.id===S.meId?9:6.5,COLS[p.co],p.id===S.meId?4:2)}
function hud(V){const on=S.playing,me=V.P.find(p=>p.id===S.meId),n=V.P.length,bots=V.P.filter(p=>p.bot).length,touch=isTouch(),now=performance.now(),s=ceil(V.pt),live=V.ph==='play',go=on&&(live||V.ph==='count'),up=me&&!(me.dead>0),rank=[...V.P].sort((a,b)=>b.score-a.score||a.id-b.id);
 scores(go?rank.map(p=>({co:p.co,nm:p.nm,val:p.score,me:p.id===S.meId,dim:p.dead>0})):[]);kit.badge(on&&live?floor(s/60)+':'+String(s%60).padStart(2,'0'):'',`${SEAS[V.fi].nm}, ${V.r} of ${ROUNDS}`);kit.map.hidden=!go;if(go)mini(V);
 let a='',b='';if(on){if(V.ph==='count'){a=String(max(1,s));b=SEAS[V.fi].nm+'. '+SEAS[V.fi].tip}else if(live){if(me?.dead>0){a='Sunk!';b='Afloat again in '+ceil(me.dead)}else if(bank&&now-bank.at<1300){a='+'+bank.n;b=bank.b===1?'1 chest home':bank.b+' chests home'}else if(now-goAt<800)a='Sail!';else if(now-lastAt<1900){a='Last '+LAST;b='Golden chests count as two'}}else if(V.ph==='over'&&rank[0]){a=rank[0].nm+' wins!';b=rank[0].score+' coins'}}
 if(big(a,b)&&/^\d$/.test(a))tone(392,392,.12,.17,'triangle');$('big').classList.toggle('small',on&&live&&!!bank&&now-bank.at<1300&&up);
 const lob=on&&V.ph==='lobby',act=on&&me&&(live||lob);hold.hidden=gust.hidden=!(on&&me&&live);spec.hidden=!(touch&&act);if(me){const L=me.load,rdy=!(me.bc>0);slots.forEach((x,i)=>x.classList.toggle('on',i<L));setT(hold.firstChild,L?`${L===1?'1 chest':L+' chests'}, worth ${worth(L)}`:'Nothing aboard');hold.classList.toggle('full',L===FULL);setT(gust.firstChild,touch||!rdy?'Full sail':'Full sail: E');gust.lastChild.firstChild.style.cssText=`width:${rdy?100:100-me.bc/REST*100}%;background:${rdy?'#e2492f':'#9fb3bd'}`;spec.classList.toggle('idle',!rdy);$('dash').classList.toggle('idle',me.rl>.1)}
 tv.update(V.ph==='lobby'||V.ph==='over');lobby(S,{show:on&&(lob||V.ph==='over'),n,bots,ready:n>0,start:V.ph==='over'?'Back to lobby':'Start game',wait:'Have a sail. The host starts the game.'});
 kit.results(V.ph==='end'?([...V.P].sort((a,b)=>b.got-a.got)[0]?.nm||'')+' had the best haul':'',on&&V.ph==='end'&&V.pt<13?rank.map(p=>({co:p.co,nm:p.nm,me:p.id===S.meId,cells:['best load '+p.best,p.ko+' sunk','+'+p.got,p.score+(p.score===1?' coin':' coins')]})):null,V.r<ROUNDS?'Next sea':'See the winner');
 const t=TIME-V.pt;hint(!on||!me||!live||V.r>1||!up?'':t<8?(touch?'Left thumb sails. Pick up chests.':'Sail with WASD or drag the mouse. Pick up chests.'):t<17?'Take them to your own pier. One is worth 1, three are worth 6, six are worth 21.':t<25?`${touch?'Fire shoots':'Space fires'} from both sides, so sail alongside. A hit makes them drop a chest.`:t<32?`${touch?'Full sail is':'E is'} a burst of speed. Ram someone with it.`:'');
 /* Point the way home when there is cargo aboard and the pier is out of view. */
 let off=false;if(act&&up&&me.load){const[x,z]=pier(me.a);V3.set(x,0,z).project(cam);off=abs(V3.x)>.9||abs(V3.y)>.88;if(off){const tall=vw<vh,X=max(-.8,min(touch&&!tall?.5:.8,V3.x)),Y=max(touch?tall?.04:-.3:-.62,min(touch&&tall?.35:.66,V3.y));ptr.style.transform=`translate(${(X+1)*vw/2}px,${(1-Y)*vh/2}px)`;ptr.firstChild.style.transform=`rotate(${atan2((V3.x-X)*vw+1e-6,(V3.y-Y)*vh)}rad)`;ptr.style.setProperty('--k',COLS[me.co])}}ptr.hidden=!off}
/* ---------- frame loop ---------- */
let shift=1,lob=0,T0=0,last=performance.now(),D=30,eN=.4;const look=new T.Vector3();
function frame(){requestAnimationFrame(frame);const now=performance.now(),dt=min(.1,(now-last)/1000);last=now;T0+=dt;readInput(dt);if(S.mode==='menu')inp.x=inp.z=inp.f=0;S.advance();if(S.mode==='client'&&!S.buf.length)return;
 const V=view();if(S.mode==='client')predict(V,dt);while(S.events.length)fx(S.events.shift(),V);fit();const menu=!S.playing,port=portrait()&&vw<vh,me=menu?null:V.P.find(p=>p.id===S.meId),lobbyOn=!menu&&(V.ph==='lobby'||V.ph==='over'),wide=V.ph==='count'&&V.pt>1.5||V.ph==='end'||V.ph==='over';at=me||null;
 shift=lerp(shift,menu?1:0,ease(4,dt));lob=lerp(lob,lobbyOn?1:0,ease(4,dt));band(V.t*BPM[V.ph==='play'&&V.pt<=LAST?1:0]/60,!menu);
 const tn=tan(PI/10),far=menu?36:wide?max(58/(2*tn),62/(2*tn*(vw/vh))):port?42:vh<480?33:38,e=wide||S.tv?1.08:menu?.3:port?.98:.88;const near0=V.ph==='play'||V.ph==='lobby'||V.ph==='count'&&!wide,F=near0&&folk(V.P),all=S.tv&&crowd(F?F.flatMap(p=>p.load||V.ph!=='play'?[p,...[pier(p.a)].map(([x,z])=>({x,z}))]:[p]):[],{e:1.08,hx:RAD+1,hz:RAD+3,pad:8,lo:42});let tx=0,tz=0;if(all){tx=all.x;tz=all.z}else if(menu){tx=sin(T0*.07)*4;tz=4}else if(me&&!wide){tx=me.x+me.vx*.22;tz=me.z+me.vz*.22+(port?0:.6);const l=RAD-4,r=hypot(tx,tz);if(r>l){tx*=l/r;tz*=l/r}}
 look.x=lerp(look.x,tx,ease(4.5,dt));look.z=lerp(look.z,tz,ease(4.5,dt));D=lerp(D,all?all.D:far,ease(2.4,dt));eN=lerp(eN,e,ease(2.4,dt));
 shake=max(0,shake-dt*2.2);const q=calm?0:shake*shake*.8;cam.position.set(look.x+(random()-.5)*q,sin(eN)*D+(random()-.5)*q+(menu?1:0),look.z+cos(eN)*D);cam.lookAt(look.x,.4+shift*2.6,look.z);cam.setViewOffset(vw,vh,S.tv?-lob*vw*.13:port?0:-shift*vw*.17,(port?shift*vh*.2:0)+(port&&me&&!wide?vh*.05:0)+(S.tv?0:lob*vh*.13),vw,vh);cam.updateMatrixWorld();
 drawSea(V,dt,T0,V.ph==='play'&&V.pt<=LAST);drawFleet(V.P,dt,T0,{t:V.t,fi:V.fi,meId:S.meId,menu,play:V.ph==='play'||V.ph==='lobby'});drawBalls(V.S,V.t,V.fi);drawChests(V.C,V.t,V.fi,T0);drawKraken(V.K,V.t,V.fi,T0,dt);drawPuffs(dt);hud(V);R.render(scene,cam)}
document.fonts?.load('700 40px Skranji');S.menu();frame();
Object.defineProperty(window,'__fd',{value:{S,inp,get pred(){return S.pred}}});
