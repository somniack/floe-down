// The TV menu. It holds the phones for the whole evening: people vote here, the winning game opens inside this page, and they come back here after it.
// #CODE keeps a code across a reload. ?play=<game id> opens that game first. ?phone=address points the QR code at another copy of the phone page.
import {$,COLS} from '../shared/util.js';
import {audio,tone,hiss} from '../shared/audio.js';
import {GAMES,ROOT} from '../shared/games.js';
import {makeNet} from '../shared/net.js';
import {Pads} from '../shared/pads.js';
import {Hub} from '../shared/hub.js';
import {qr} from '../shared/qr.js';
import {Wall} from '../shared/vote.js';
const q=new URLSearchParams(location.search),phone=q.get('phone')||ROOT+'phone/',L=GAMES.filter(g=>g.tv),el=(t,p,...k)=>{const e=Object.assign(document.createElement(t),p);e.append(...k);return e};
const hub=window.floeHub=new Hub(makeNet('floetv-')),clip=g=>'clips/'+g.id,list=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a.at(-1);
let S=null,room=null,last=-1,now=-1,frame=null,since=0,tries=0,news='',newsTo=0,lastEv=0;
/* ---------- the table ---------- */
const cards=L.map((g,i)=>{const v=el('video',{poster:clip(g)+'.jpg',preload:'none',muted:true,loop:true,playsInline:true}),b=el('b',{textContent:g.name}),c=el('button',{type:'button',className:'card'},el('div',{className:'pic'},v),b,el('i',{textContent:'Just played',hidden:true}));b.style.fontFamily=`"${g.tv.font}",Rubik,sans-serif`;c.onclick=()=>{audio();if(now<0&&S?.W.ph==='lobby')S.W.choose(i)};$('grid').append(c);return c});
/* Pictures first, then the clips come alive one after another. If the connection or the computer is struggling, the rest stay pictures. */
const nap=ms=>new Promise(r=>setTimeout(r,ms)),reel=cards.map(c=>c.querySelector('video')),playing=()=>reel.forEach(v=>{if(v.src)v.play().catch(()=>{})});let slow=0,beat=0;
(function pulse(t){if(!document.hidden&&t-beat<1000)slow+=(t-beat-slow)*.05;beat=t;requestAnimationFrame(pulse)})(0);
async function roll(){if(document.readyState!=='complete')await new Promise(r=>addEventListener('load',r,{once:true}));if(navigator.connection?.saveData)return;await nap(500);
 for(const[i,v]of reel.entries()){while(now>=0||document.hidden)await nap(500);if(slow>50)return;
  const t=performance.now(),ok=await new Promise(r=>{v.addEventListener('canplaythrough',()=>r(true),{once:true});v.addEventListener('error',()=>r(false),{once:true});setTimeout(r,8000,false);v.preload='auto';v.src=clip(L[i])+'.mp4'});
  if(now<0)v.play().catch(()=>{});if(!ok||performance.now()-t>4000)return;await nap(120)}}
/* Some lettering is much wider than the rest, so shrink any name that does not fit its card. */
const fit=()=>cards.forEach(c=>{const b=c.children[1];b.style.fontSize='';const r=document.createRange();r.selectNodeContents(b);const k=(c.clientWidth-innerWidth*.02)/r.getBoundingClientRect().width;if(k<1)b.style.fontSize=`calc(var(--u)*${(1.95*k*.98).toFixed(3)})`});document.fonts.ready.then(fit);document.fonts.addEventListener('loadingdone',fit);
const dark=c=>{const[r,g,b]=[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)/255);return .3*r+.59*g+.11*b<.52};
const chips=new Map();
function drawCounters(){const W=S.W,rows=L.map(()=>({x:0,y:0})),u=Math.min(innerWidth/100,innerHeight/56.25);
 for(const[id,c]of chips)if(!W.P.some(p=>p.id===id)){c.remove();chips.delete(id)}
 for(const p of W.P){let c=chips.get(p.id);if(!c){c=el('div',{className:'ct'});$('counters').append(c);chips.set(p.id,c)}
  if(c.textContent!==p.nm)c.textContent=p.nm;const col=COLS[p.co];c.style.setProperty('--k',col);c.style.setProperty('--t',dark(col)?'#fff':'#10231c');c.className='ct'+(p.on?' on':'')+(p.away?' away':'');
  const r=cards[p.at].getBoundingClientRect(),o=rows[p.at],w=c.offsetWidth+u*.7,max=r.width-u*2;if(o.x&&o.x+w>max){o.x=0;o.y++}c.style.translate=`${r.left+u*1.2+o.x}px ${r.top+u*1.2+o.y*u*3}px`;o.x+=w}}
function words(){const W=S.W,P=W.P,here=P.filter(p=>!p.away),n=here.filter(p=>p.on).length;if(performance.now()<newsTo)return news;
 if(W.ph==='draw')return'It’s a tie between '+list(W.tied.map(i=>L[i].name))+'.';if(W.ph==='go')return L[W.pick].name+' it is.';
 if(!P.length)return'Scan the code with your phone to join in.';if(!n)return'Move your counter with the stick, then press Vote.';
 return n===here.length?'Everyone has voted.':`${n} of ${here.length} ${n===1?'has':'have'} voted. Waiting for ${list(here.filter(p=>!p.on).slice(0,3).map(p=>p.nm))}.`}
const sound={j(){tone(440,660,.12,.12,'triangle')},m(){tone(520,480,.04,.06,'triangle')},v(){hiss(900,300,.07,.35);tone(190,120,.09,.3,'triangle')},u(){tone(300,420,.07,.1,'triangle')},t(){tone(392,392,.3,.12,'square')},g(){[523,659,784,1047].forEach((f,i)=>tone(f,f,.22,.16,'triangle',i*.08))}};
let litWas=-1,how='',tick=0;
function draw(){requestAnimationFrame(draw);if(!S||now>=0&&$('cover').hidden)return;const W=S.W;if(now<0){drawCounters();for(const e of W.E)if(e[0]>lastEv){lastEv=e[0];sound[e[1]]?.();if(e[1]==='v')S.pads.buzz(e[2],25)}
  const w=words();if(w!==how)$('how').textContent=how=w;const c=W.ph==='lobby'?W.clock:null;$('clock').hidden=c===null;if(c!==null){const s=Math.ceil(c);if(s!==tick){tick=s;$('clock').textContent=s;if(s<=3&&s>0)tone(660,660,.07,.12,'square')}}else tick=0;
  const lit=W.lit;if(lit!==litWas){cards.forEach((c,i)=>c.classList.toggle('lit',i===lit));if(W.ph==='draw')tone(700,700,.04,.1,'square');litWas=lit}$('wall').classList.toggle('settled',W.ph==='go')}}
/* ---------- the menu as a room for phones ---------- */
const tv={menu:true,name:'Join in',opts:[],optLabel:'',go(){},label:()=>'',put(p,k,dt){S.W.drive(p,k,dt);return p.i},
 view(p){const W=S.W,g=L[p.at],on=W.ph==='lobby',rest=W.P.filter(o=>!o.on&&!o.away).map(o=>o.nm);return{score:null,act:p.on?'Change':'Vote',ready:on,stats:[],
  note:W.ph==='go'?`Opening ${L[W.pick].name}…`:!on?'It’s a tie. Watch the TV.':p.on?`You picked ${g.name}.${rest.length?` Waiting for ${list(rest.slice(0,3))}.`:''}`:p.moved?`${g.name}. ${g.tv.say}`:`Move your counter on the TV with the stick, then press Vote. You’re on ${g.name}.`}}};
async function menu(msg){now=-1;hub.game='';if(msg){news=msg;newsTo=performance.now()+6000}
 S={W:new Wall(L.length),hooks:{say(){}},addBots(){},dropBot:()=>false};S.pads=new Pads(S,tv);lastEv=0;litWas=-2;const p=S.pads;
 room=await hub.host('',{join:(a,h)=>p.join(a,h),input:(a,m)=>p.input(a,m),leave:a=>p.leave(a)});room.start();
 cards.forEach((c,i)=>{c.lastChild.hidden=i!==last;});playing();$('wall').hidden=false}
/* ---------- a game on the big screen ---------- */
function load(){frame?.remove();const g=L[now];frame=el('iframe',{src:ROOT+g.path+'?tv'+(q.has('phone')?'&phone='+encodeURIComponent(phone):''),allow:'autoplay; fullscreen; screen-wake-lock',title:g.name});$('stage').replaceChildren(frame);$('stage').hidden=false;since=performance.now()}
function open(i){now=i;tries=0;const g=L[i],c=$('cover'),v=c.firstElementChild;v.src=clip(g)+'.mp4';v.play().catch(()=>{});c.children[1].textContent=g.name;c.children[1].style.fontFamily=`"${g.tv.font}",Rubik,sans-serif`;c.children[2].textContent='Get ready';c.className='';c.hidden=false;
 const r=cards[i].firstElementChild.getBoundingClientRect();if(!matchMedia('(prefers-reduced-motion:reduce)').matches)c.animate([{clipPath:`inset(${r.top}px ${innerWidth-r.right}px ${innerHeight-r.bottom}px ${r.left}px round 12px)`},{clipPath:'inset(0 0 0 0 round 0)'}],{duration:480,easing:'cubic-bezier(.5,0,.2,1)'});
 hub.game=g.id;setTimeout(()=>{if(now!==i)return;$('wall').hidden=true;reel.forEach(v=>v.pause());load()},500)}
function uncover(){const c=$('cover');last=now;c.classList.add('gone');setTimeout(()=>{if(c.classList.contains('gone')){c.hidden=true;c.firstElementChild.pause()}},550)}
function home(msg){if(now<0)return;hub.cur=null;const f=frame;frame=null;if(f){f.src='about:blank';setTimeout(()=>f.remove(),50)}$('stage').hidden=true;$('cover').hidden=true;menu(typeof msg==='string'?msg:'')}
hub.home=()=>setTimeout(home);
/* A worker's clock keeps things moving while the window is in the background. */
let was=performance.now();function step(){const t=performance.now(),dt=Math.min(.1,(t-was)/1000);was=t;if(!S||!room)return;
 if(now<0){S.pads.tick();S.W.step(dt);if(S.W.ph==='go'){S.goAt??=t+900;if(t>S.goAt)open(S.W.pick)}}
 else if(!$('cover').hidden&&!$('cover').classList.contains('gone')){const G=frame?.contentWindow;let up=false;try{up=G?.__fd?.S.tv&&t-since>1800}catch{}
  /* If a file went missing on the way, try once more, then give up politely. */
  if(up)uncover();else if(frame&&t-since>(tries?20000:14000)){if(tries++)home(`${L[now].name} didn’t open. Check the internet connection, or pick another game.`);else load()}}
 else if(Math.min(hub.idle,t-since)>150000)home();
 if(room&&t-(step.sent||0)>48&&(now<0||hub.cur)){step.sent=t;room.send(pid=>S.pads.news(pid))}}
try{const w=new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),16)'],{type:'text/javascript'})));w.onmessage=step}catch{setInterval(step,16)}
/* ---------- start ---------- */
let lock=null;const wake=async()=>{try{if(!document.hidden&&(!lock||lock.released))lock=await navigator.wakeLock.request('screen')}catch{}};document.addEventListener('visibilitychange',wake);wake();
audio();for(const t of['pointerdown','keydown'])addEventListener(t,audio);addEventListener('pagehide',()=>hub.link?.close());
async function start(){const A='ABCDEFGHJKMNPQRSTUVWXYZ',had=location.hash.slice(1).toUpperCase();$('how').textContent=how='Setting the table…';
 for(let n=0;;n++){const code=n<5&&/^[A-Z]{4}$/.test(had)?had:Array.from({length:4},()=>A[Math.floor(Math.random()*A.length)]).join('');
  try{await hub.open(code);break}catch(e){$('how').textContent=how=e?.type==='unavailable-id'?'Setting the table…':'Can’t reach the internet. Trying again…';await new Promise(r=>setTimeout(r,1500))}}
 history.replaceState(null,'',location.pathname+location.search+'#'+hub.code);$('code').textContent=hub.code;$('url').textContent=('or go to '+phone.replace(/^https?:\/\/|\/$/g,'')).replaceAll('/','/\u200b');qr($('qr'),phone+'#'+hub.code).catch(()=>$('qr').remove());
 await menu();const i=L.findIndex(g=>g.id===q.get('play'));if(i>=0)S.W.choose(i);draw()}
start();
Object.defineProperty(window,'__tv',{value:{hub,home,get S(){return S},get now(){return now}}});
roll();
