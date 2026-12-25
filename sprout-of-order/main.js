// Sprout of Order: wires the puzzle, the panels and the tortoise to the shared shell.
import {$,COLS,clamp,lerp,ease,store} from '../shared/util.js';
import {T,scene,cam,R,calm,fit,portrait,vw,vh,puff,drawPuffs,V3} from '../shared/stage.js';
import {Session} from '../shared/session.js';
import {audio,tone,hiss} from '../shared/audio.js';
import {initShell,hooks,profile,say,big,hint,scores,lobby,hudKit,el} from '../shared/shell.js';
import {initTv} from '../shared/tv.js';
import {World,unpack,readIn,ISLANDS,TRIES,TIMERS,HOLD} from './world.js';
import {ITEMS,N,MAX,FULL,makeRules,plan,total,waiting} from './rules.js';
import {drawIsle,drawThings,drawFolk,drawSparks,spark,top,mid,icons,clearFolk,clearThings,SPOT,HATS} from './isle.js';
const{sin,cos,min,max,ceil,floor,random,PI}=Math;
const inp={n:0,v:-1,tn:-1,tell:0,re:0,ok:-1};
const game={id:'sproutoforder',inp,unpack,readIn,packIn:i=>[i.v,i.tn,i.tell,i.re,i.ok],menuBots:5,soloBots:3,botNames:['Moss','Clover','Pip','Bramble','Fern','Turnip','Barley','Hazel'],makeWorld:()=>new World()};
const IC=icons(),pic=i=>el('img',{src:IC[i],alt:ITEMS[i].nm});
const S=new Session(game,profile('so.hat'),hooks(()=>{inp.v=inp.ok=-1;drag=null;chips.forEach(c=>c.remove());chips.clear();play=null;clearFolk();clearThings();for(const p of pops)p.d.remove();pops=[]}));
let play=null,pops=[],drag=null;const chips=new Map();
initShell(S,{id:game.id,title:['Sprout','of Order'],tagline:'Plant eight things in the right order and wake the tortoise.',optKey:'so.hat',opts:HATS,optLabel:'Hat',touch:'',
 onPick(key,i){const p=S.W.P.find(p=>p.id===S.meId);if(S.mode!=='menu'||!p)return;if(key==='co'){const o=S.W.P.find(q=>q!==p&&q.co===i);if(o)o.co=p.co}p[key]=i},onStart(){if(S.W.ph==='over')S.W.lobby();else S.W.start()}});
/* On a TV, the clues are on the phones. Everyone shares one island there: a race needs a screen each. */
const tv=initTv(S,{name:'Sprout of Order',opts:HATS,optLabel:'Hat',go(){const w=S.W;w.ph==='lobby'?w.start():w.next()},label:()=>({lobby:'Start game',end:S.W.il+1<ISLANDS?'Next island':'See the winner',over:'Back to lobby'})[S.W.ph]||'',
 put(p,k,dt){p.quiet=k.on?0:(p.quiet||0)+dt;p.away=p.quiet>2;return k.pick?{...p.i,tn:k.pick[0],v:min(N-1,k.pick[1])}:p.i},
 do(p,what,v){const w=S.W,g=w.G[0];if(what==='share')w.share(p,v);else if(g?.st==='done')p.i={...p.i,ok:g.tn}},
 view(p){const w=S.W,g=w.G[0],rl=w.rl,run=['play','show'].includes(w.ph),open=w.ph==='play'&&g.st==='pick',lv=run?g.st==='grow'?g.pv:g.lv:[],my=w.voteOf(p,g),held=g.st==='done'&&(w.ph==='play'||w.ph==='show'&&!w.solved),rd=w.ready(p,g),more=w.need(g),row=(c,s)=>{const t=clueText(rl.list[c]);return[...t,s?c:-1]},know=w.ph==='intro'||w.ph==='play',
   mine=know?p.cl.filter(c=>!w.told.includes(c)).reverse().map(c=>row(c,w.ph==='play')):[],all=know?[...w.told].reverse().map(c=>row(c)):[];
  return{act:'',ready:false,stats:[],board:{key:g.tn,pics:'sprout-of-order/pics/',open:open?1:0,sel:open?my:-1,tiles:ITEMS.map((it,i)=>[it.nm,lv[i]?lv[i]===MAX?'MAX':'Lv '+lv[i]:'',lv[i]?1:0]),notes:[...mine.length?[['Only you know',mine]]:[],...all.length?[['Everyone knows',all]]:[]],btn:held?rd?'Waiting for the others':nextWord(w.ph,g):'',off:rd?1:0},
   note:w.ph==='lobby'?'Plant eight things in the right order. Everyone gets different clues, so talk to each other.':w.ph==='intro'?'Read your clue. Nobody else can see it.':w.ph==='end'?`You got ${p.got} point${p.got===1?'':'s'} on this island.`:w.ph==='over'?'':held?w.ph==='show'?'That order works.':g.ok?'All grown!':`${total(g.lv)} of ${FULL}. You get another clue for the next try.`:!open?'Watch the TV.':my<0?`Tap what to plant ${g.o.length?'next':'first'}.`:more?`You picked ${ITEMS[my].nm}. ${more} more to choose before the timer starts.`:`You picked ${ITEMS[my].nm}. You can still change it.`}}});
const nextWord=(ph,g)=>ph==='show'||g?.ok?'Carry on':g?.tr>=TRIES?'Show me an order':'Try again';
const kit=hudKit(S,()=>S.W.next()),modeB=el('button',{}),timeB=el('button',{});$('extra').append(modeB,timeB);timeB.onclick=()=>{timeB.blur();if(S.isHost)S.W.vt=TIMERS[(TIMERS.indexOf(S.W.vt)+1)%TIMERS.length]};modeB.onclick=()=>{modeB.blur();if(S.isHost)S.W.race^=1};

/* ---------- panels ---------- */
let cur=-1,V=null;const clock=el('div',{id:'clock'},el('i'),el('b')),again=el('button',{id:'again',textContent:'Start over'}),go=el('button',{id:'go'}),tray=el('div',{id:'tray'}),pans=ITEMS.map((it,i)=>{const b=el('button',{type:'button',className:'pan',title:it.nm},pic(i),el('b'));b.onclick=()=>{b.blur();vote(i)};return b}),dock=el('div',{id:'dock',hidden:true},clock,tray,...pans,again,go),notes=el('div',{id:'notes',className:'slab',hidden:true}),open=el('button',{id:'open',textContent:'Notebook',hidden:true});
$('hud').append(dock,notes,open);open.onclick=()=>{open.blur();notes.classList.toggle('up')};again.onclick=()=>{again.blur();inp.re++;tone(420,210,.15,.14,'triangle')};go.onclick=()=>{go.blur();const g=mine();if(g?.st==='done'){inp.ok=g.tn;tone(500,750,.12,.14,'triangle')}};
const mine=()=>V&&(V.G.find(g=>g.id===S.meId)||V.G[0]),canPick=g=>g&&V.ph==='play'&&!g.auto&&g.st==='pick',tap=i=>tone(520+i*40,620+i*40,.08,.13,'triangle');
/* Where my chip is: under my finger, or where I left it. */
const myPan=g=>canPick(g)?drag?drag.c:inp.tn===g.tn?inp.v:-1:-1;
function vote(i){audio();const g=mine();if(!canPick(g)||g.lv[i])return;inp.v=i;inp.tn=g.tn;cur=i;notes.classList.remove('up');tap(i)}
/* Drag the chip. Sharing an island, everyone sees it move as you go. Racing, it counts when you let go. */
function dragTo(e){const g=mine();if(!drag||!canPick(g)||g.tn!==drag.tn){drag=null;return}const r=dock.getBoundingClientRect();drag.x=e.clientX-r.left-dock.clientLeft;drag.y=e.clientY-r.top-dock.clientTop;
 const c=pans.findIndex((p,i)=>!g.lv[i]&&drag.x>=p.offsetLeft-4&&drag.x<=p.offsetLeft+p.offsetWidth+4&&drag.y>=p.offsetTop-4&&drag.y<=p.offsetTop+p.offsetHeight+4);if(c!==drag.c){drag.c=c;if(c>=0)tap(c)}if(!V.race){inp.v=c;inp.tn=g.tn}}
function grab(e){const g=mine();if(!canPick(g))return;e.preventDefault();audio();drag={tn:g.tn,c:myPan(g),x:0,y:0};chips.get(S.meId)?.setPointerCapture(e.pointerId);dragTo(e)}
tray.onpointerdown=grab;
function drop(e){if(!drag)return;if(e.type==='pointerup')dragTo(e);const c=drag?.c??-1;drag=null;if(e.type==='pointerup'&&c>=0)vote(c)}
/* Arrows move the chip, or press 1 to 8. In a race, Space plants. */
addEventListener('keydown',e=>{if(!S.playing||document.activeElement?.tagName==='INPUT'||document.activeElement?.tagName==='BUTTON'&&/Space|Enter/.test(e.code)||e.metaKey||e.ctrlKey)return;const d=/^(?:Digit|Numpad)([1-8])$/.exec(e.code),g=mine();if(d)return vote(d[1]-1);if(!g)return;const s={ArrowRight:1,KeyD:1,ArrowLeft:-1,KeyA:-1,ArrowDown:4,KeyS:4,ArrowUp:-4,KeyW:-4}[e.code];
 if(s&&canPick(g)){e.preventDefault();let c=cur<0?s>0?-s:0:cur;for(let k=0;k<8;k++){c=(c+(k&&Math.abs(s)>1?1:s)+8)%8;if(!g.lv[c]){cur=c;break}}if(!V.race)vote(cur)}
 else if(/Space|Enter/.test(e.code)){e.preventDefault();if(g.st==='done'&&!go.hidden)go.click();else if(cur>=0)vote(cur)}});
/* One chip each: on a panel, in the tray, or in your hand. */
function drawChips(g){const show=S.playing&&!dock.hidden,L=show?V.race?V.P.filter(p=>p.id===S.meId):V.P:[],spots={},seen=new Set();for(const p of L){const c=p.id===S.meId?myPan(g):p.v;(spots[c]??=[]).push(p)}
 for(const c in spots){const box=+c<0?tray:pans[c],n=+c<0?L.length:spots[c].length,w=box.offsetWidth,h=box.offsetHeight,tall=+c<0&&h>w,per=tall?2:+c<0?8:4,rows=ceil(n/per);
  spots[c].forEach((p,j)=>{const i=+c<0?L.indexOf(p):j;seen.add(p.id);const me=p.id===S.meId;let d=chips.get(p.id);if(!d){d=el('div',{className:'chip'+(me?' me':''),title:me?'Drag your chip onto a panel':p.nm},el('span'));if(me){d.onpointerdown=grab;d.onpointermove=e=>{if(drag)dragTo(e)};d.onpointerup=d.onpointercancel=drop}dock.append(d);chips.set(p.id,d)}
   const row=floor(i/per),inRow=min(per,n-row*per),k=i%per,gap=min(w/per,+c<0?38:24),x=box.offsetLeft+w/2+(k-(inRow-1)/2)*gap,y=box.offsetTop+(+c<0?h/2+(row-(rows-1)/2)*(tall?h/4.1:0):h*(rows>1?.46+row*.4:.84)),hold=me&&drag;
   d.style.setProperty('--k',COLS[p.co]);d.style.transform=`translate(${hold?drag.x:x}px,${hold?drag.y:y}px) translate(-50%,-50%)`;d.classList.toggle('hold',!!hold);d.classList.toggle('call',me&&canPick(g)&&+c<0&&!hold);d.classList.toggle('ok',!!p.rd);const t=p.rd?'✓':[...p.nm][0]||'?';if(d.firstChild.textContent!==t)d.firstChild.textContent=t})}
 for(const[k,d]of chips)if(!seen.has(k)){d.remove();chips.delete(k)}}

/* ---------- state for this frame ---------- */
function view(){const w=S.W;if(S.mode!=='client'){return{ph:w.ph,pt:w.pt,race:w.race,il:w.il,pz:w.pz,hard:w.hard,won:w.won,solved:w.solved,vt:w.vt,told:w.told,res:w.res||[],me:w.priv(S.meId),P:w.P.map(p=>({...p,rd:w.ready(p,w.race&&w.ph==='play'?w.G.find(g=>g.id===p.id):w.G[0])?1:0,v:!w.race&&w.ph==='play'&&w.G[0]?.st==='pick'?w.voteOf(p,w.G[0]):-1})),G:w.G.map(g=>({...g,can:w.race||g.auto?0:w.holder(g),need:w.need(g)}))}}return S.buf.at(-1)}
let RL=null,rk='';const rules=()=>{const k=V.pz+'.'+V.hard;if(k!==rk){rk=k;RL=makeRules(V.pz,V.hard)}return RL};

/* ---------- playing a turn back: the log is shown one step at a time ---------- */
function pop(i,l,text,small,cls){const d=el('div',{className:'lvup '+cls},text,...small?[el('small',{textContent:small})]:[]);$('names').append(d);const p=mid(i,l);p[1]=top(i,l)[1]+.2;pops.push({d,p,l:cls==='max'?1.5:1.1,m:cls==='max'?1.5:1.1})}
function drawPops(dt){pops=pops.filter(o=>{o.l-=dt;if(o.l<=0){o.d.remove();return false}const u=1-o.l/o.m;V3.set(...o.p).project(cam);o.d.style.transform=`translate(${(V3.x+1)*vw/2}px,${(1-V3.y)*vh/2-24*u}px) translate(-50%,-100%) scale(${u<.12?u/.12*1.25:u<.2?1.25-(u-.12)*3:1})`;o.d.style.opacity=o.l<.25?o.l*4:1;return true})}
function step(e,q){const[k,i,a,l]=e,p=mid(i,l),loud=S.playing&&!q;play.lv[i]=l;if(q)return;const popup=S.playing?pop:()=>{};const full=l===MAX;
 if(k===3){spark(mid(a,play.lv[a]),p,1);puff(p[0],p[1],p[2]+1,18,'#5b4a48',3,.2,1.2);popup(i,1,'Ouch!','Back to Lv 1','bad');if(loud){tone(300,70,.4,.2,'sawtooth');hiss(500,90,.3,.12,.7)}return}
 if(k===1)spark(mid(a,play.lv[a]),p);puff(p[0],p[1],p[2]+1,k===0?14:full?26:9,k===0?'#a8713d':full?'#ffd83a':'#a6d84f',full?4.5:2.6,.17,1.4);
 popup(i,l,full?'MAX!':k===0?ITEMS[i].nm:'Lv '+l,full||k?ITEMS[i].st[l-1]:'',full?'max':'');
 if(loud){if(k===0){tone(180,90,.14,.24,'triangle');hiss(700,200,.12,.12,.8)}const f=330*2**([0,2,4,7,9][l-1]/12);tone(f,f*1.01,.16,.13,'triangle',.05);tone(f*1.5,f*1.5,.14,.1,'triangle',.13);if(full)[1,1.25,1.5,2].forEach((m,n)=>tone(f*m,f*m,.18,.12,'square',.2+n*.07))}}
function playback(g,dt){const key=g.tn+g.st;if(!play||play.id!==g.id)play={id:g.id,key:'',lv:g.st==='grow'?g.pv.slice():g.lv.slice(),q:[],t:0};
 if(key!==play.key){for(const x of play.q)step(x.e,true);play.q=[];if(g.st==='grow'&&play.tn!==g.tn){const p=plan(g.log);play.lv=g.pv.slice();play.t=0;play.tn=g.tn;play.q=g.log.map((e,n)=>({e,at:p.at[n]}))}else if(g.st!=='grow'){if(play.lv.some(v=>v)&&!g.lv.some(v=>v)&&S.playing)hiss(900,200,.25,.1,.7);play.lv=g.lv.slice()}play.key=key}
 play.t+=dt*(V.race&&V.ph==='play'?1/.7:1);while(play.q.length&&play.q[0].at<=play.t)step(play.q.shift().e)}

/* ---------- notebook ---------- */
const plural=i=>i===6,vb=(i,s)=>s+(plural(i)?'':'s');
const clueText=r=>{const A=ITEMS[r.a].nm,B=ITEMS[r.b].nm;return[r.a,r.b,`${A} ${r.tx}`,r.k?`When ${A} hits Lv ${r.at}, unless ${B} ${plural(r.b)?'are':'is'} Lv 1 or already Lv ${r.to}.`:`${B} ${vb(r.b,'need')} ${A} at Lv ${r.at} to reach Lv ${r.to}.`].map(t=>typeof t==='string'?t.replace(/Lv /g,'Lv\u00a0'):t)};
function clueRow(c){const[a,b,t,more]=clueText(rules().list[c]);return el('li',{},el('span',{},pic(a),pic(b)),el('div',{},el('b',{textContent:t}),more))}
let tick=0,nk='';function notebook(show){show&&=!(S.tv&&!V.told.length&&!V.me[1].length);notes.hidden=!show;open.hidden=!show;if(!show)return;const[cl,hist]=V.me,k=JSON.stringify([cl,hist,V.told,V.race,V.pz]);if(k===nk)return;nk=k;const secret=cl.filter(c=>!V.told.includes(c)).reverse(),out=[];
 if(secret.length){out.push(el('h3',{textContent:V.race?'Your clues':'Only you know'}),el('ul',{},...secret.map(clueRow)));if(!V.race){const b=el('button',{textContent:'Tell everyone'});b.onclick=()=>{b.blur();inp.tell++};out.push(b)}}
 /* Nobody can scroll a TV, so it shows the newest. The phones have them all. */
 const told=[...V.told].reverse(),fits=S.tv?3:99;if(told.length)out.push(el('h3',{textContent:'Everyone knows'}),el('ul',{},...told.slice(0,fits).map(clueRow)),...told.length>fits?[`And ${told.length-fits} more on your phone.`]:[]);
 if(hist.length)out.push(el('h3',{textContent:'Last tries'}),...[...hist].reverse().slice(0,S.tv?2:9).map(([o,l])=>el('div',{className:'try'},...[...o].map(x=>el('div',{className:l[x]==='5'?'m':''},pic(+x),l[x])),el('em',{textContent:total([...l].map(Number))}))));
 notes.replaceChildren(...out);if(open.hidden===false&&!notes.classList.contains('up')){open.textContent=secret.length?'Notebook: new clue':'Notebook'}}

/* ---------- events ---------- */
let saidAt=0,said='';function fx(e){const[,k,a,b]=e,q=!S.playing,nm=i=>V.P.find(p=>p.id===i)?.nm||'Someone';if(q)return;
 if(k==='i'){cur=-1;for(const p of pops)p.d.remove();pops=[]}if(k==='i')[262,330,392,523].forEach((f,i)=>tone(f,f,.16,.14,'triangle',i*.1));
 else if(k==='q'){say(nm(a)+' shared a clue');tone(700,1000,.14,.14,'triangle')}
 else if(k==='f'){if(b===FULL&&!V.race)[523,659,784,1047,1319].forEach((f,i)=>tone(f,f,.26,.16,'triangle',i*.11));if(b===FULL&&V.race)say(a===S.meId?'You grew them all!':nm(a)+' grew them all!')}
 else if(k==='y'&&V.race||k==='w')[523,659,784,1047,1319].forEach((f,i)=>tone(f,f,.26,.16,'triangle',i*.11));
 else if(k==='n')[392,349,330,262].forEach((f,i)=>tone(f,f,.22,.15,'triangle',i*.14))}

/* ---------- screens ---------- */
/* A finished island is held up with a tag on everything. */
const tags=ITEMS.map(()=>{const d=el('div',{className:'tag',hidden:true},el('b'),el('span'));$('names').append(d);return d});
function drawTags(g){const show=S.playing&&g?.st==='done'&&['play','show'].includes(V.ph)&&play;ITEMS.forEach((it,i)=>{const d=tags[i],l=play?.lv[i];d.hidden=!show||!l;if(d.hidden)return;d.classList.toggle('max',l===MAX);d.firstChild.textContent=l===MAX?'MAX':'Lv '+l;d.lastChild.textContent=it.st[l-1];V3.set(...top(i,l)).project(cam);const x=(V3.x+1)*vw/2,y=(1-V3.y)*vh/2-2,low=d.offsetHeight+(portrait()||Math.abs(x-vw/2)<150?vh<=480?66:104:10);d.style.transform=`translate(${x}px,${max(y,low)}px) translate(-50%,-100%)`})}
const bubbles=ITEMS.map(()=>{const d=el('div',{className:'wait',hidden:true},el('img',{alt:''}));$('names').append(d);d.w=-1;return d});
function hud(g){const on=S.playing,me=V.P.find(p=>p.id===S.meId),n=V.P.length,bots=V.P.filter(p=>p.bot).length,run=on&&['intro','play','show'].includes(V.ph),picking=on&&V.ph==='play'&&g?.st==='pick'&&!g.auto,sum=total(play?.lv||[0]),s=ceil(V.pt),touch=document.body.classList.contains('touch');
 const best=p=>V.G.find(g=>g.id===p.id)?.best||0;
 scores(run?[...V.P].sort((a,b)=>V.race?best(b)-best(a)||b.score-a.score:b.score-a.score||a.id-b.id).map(p=>({co:p.co,nm:p.nm,val:V.race?best(p)||'-':p.score,me:p.id===S.meId})):[]);
 kit.badge(run&&V.ph!=='intro'?`${sum} / ${FULL}`:'',V.ph==='show'?'Island '+(V.il+1):`Island ${V.il+1} of ${ISLANDS}. `+(V.race?`Try ${g?.tr||1}. ${floor(s/60)}:${String(s%60).padStart(2,'0')}`:`Try ${g?.tr||1} of ${TRIES}`));
 let a='',b='';if(on){if(V.ph==='intro'){a='Island '+(V.il+1);b=V.race?'Same island for everyone. First to grow all eight to the top wins.':S.tv?'Read your clue on your phone, then talk it over.':'Eight things, one order. Move your chip to vote. Most chips gets planted.'}
  else if(V.ph==='show'){if(V.solved){a='All grown!';b=V.race?'':'The tortoise is up.'}else if(g?.st==='done'){a='That’s the way!'}else if(play&&!g.o.length){a='Watch closely';b='Here is one order that works.'}}
  else if(V.ph==='play'&&g?.st==='done'){a=g.ok?'All grown!':sum+' of '+FULL;b=g.ok?'':V.race?'Again! You get another clue.':g.tr<TRIES?'Try again. Everyone gets another clue.':'That was the last try.'}
  else if(V.ph==='over'){const t=[...V.P].sort((a,b)=>b.score-a.score)[0];a=V.race?t?.nm+' wins':`${V.won} of ${ISLANDS} islands grown`;b=V.race?`${t?.score} point${t?.score===1?'':'s'}`:`Greenest thumb: ${t?.nm}, ${t?.score} point${t?.score===1?'':'s'}`}}if(a!==said){said=a;saidAt=performance.now()}if((g?.st==='done'||V.ph==='show'&&V.solved)&&performance.now()-saidAt>2200)a=b='';big(a,b);
 dock.hidden=!run||V.ph==='intro';if(!dock.hidden){const held=g?.st==='done'&&!(V.race&&V.ph==='play'&&g.ok)&&(V.ph==='play'||!V.solved),timed=picking&&!V.race,wait=timed&&g.need>0,sec=ceil(g?.gt||0),span=held?HOLD:V.vt;clock.hidden=!timed&&!held;clock.style.setProperty('--v',clamp((g?.gt||0)/span,0,1));clock.classList.toggle('low',timed&&sec<=3);clock.classList.toggle('idle',wait);clock.lastChild.textContent=wait?`Timer starts after ${g.need} more chip${g.need===1?'':'s'}`:sec;if(timed&&sec<=3&&sec!==tick&&sec>0)tone(880,880,.05,.1,'square');tick=timed?sec:0;
  const hum=V.P.filter(p=>!p.bot&&!p.away),rd=hum.filter(p=>p.rd).length,solo=V.race&&V.ph==='play'||hum.length<2;go.hidden=!held;go.disabled=!!me?.rd;go.disabled||=S.tv;go.textContent=S.tv?`Press “${nextWord(V.ph,g)}” on your phone (${rd} of ${hum.length})`:(V.race?V.ph==='show'||g?.ok?'Carry on':'Try again':nextWord(V.ph,g))+(solo?'':` (${rd} of ${hum.length} ready)`);
  const cnt=Array(N).fill(0);if(timed)for(const p of V.P){const c=p.id===S.meId?myPan(g):p.v;if(c>=0)cnt[c]++}const lead=max(...cnt);again.hidden=!(V.race&&picking&&g.o.length);
  pans.forEach((p,i)=>{const l=play?.lv[i]||0,used=!!(g?.lv[i]||l),my=myPan(g)===i&&!used;p.className='pan '+(used?'used ':'')+(held?'held ':'')+(lead&&cnt[i]===lead?'lead ':'')+(g?.st==='grow'&&g.o.at(-1)===i?'won ':'')+(l===MAX?'max ':'')+(my?'mine ':'')+(V.race&&cur===i&&!used&&!touch?'cur':'');p.disabled=!picking||used;const t=l?l===MAX?'MAX':'Lv '+l:'';if(p.children[1].textContent!==t)p.children[1].textContent=t;})}
 notebook(on&&V.ph==='play');
 lobby(S,{show:on&&(V.ph==='lobby'||V.ph==='over'),n,bots,ready:n>0,start:V.ph==='over'?'Back to lobby':'Start game',wait:'The host starts the game. '+(V.race?'You will race on your own islands.':'You will all share one island.')});modeB.textContent=V.race?'Mode: Race, everyone has their own island':'Mode: Together, vote on one island';timeB.hidden=!!V.race;timeB.textContent=`Last-chip timer: ${V.vt} seconds`;
 kit.results(V.race?'Island '+(V.il+1)+' results':V.solved?'Island '+(V.il+1)+' is all grown':'So close. Best was '+(V.res[0]?.b||0),on&&V.ph==='end'?[...V.P].sort((a,b)=>b.score-a.score).map(p=>{const r=V.res.find(r=>r.id===p.id);return{co:p.co,nm:p.nm,me:p.id===S.meId,cells:[V.race?(r?.b||0)+' / '+FULL:'','+'+p.got,p.score+' pts']}}):null,V.il+1<ISLANDS?'Next island':'See the winner');
 const can=V.P.find(p=>p.id===g?.can),tie=picking&&!V.race&&!dock.hidden&&pans.filter(p=>p.classList.contains('lead')).length>1;
 hint(picking&&innerHeight>480?tie?`It’s a tie! ${can?.id===S.meId?'Your chip decides':can?.nm+'’s chip decides'} if ${can?.id===S.meId?'yours':'it'} is on one of them.`:V.il===0&&g.tr===1?g.o.length===0?V.race?'Drop your chip on a panel to plant it.':S.tv?'Tap what you think comes first on your phone.':'Move your chip to what you think comes first.':g.o.length===1?'Everything planted can grow each turn.':g.o.length<4?'A bubble shows what something is waiting for.':'':'':'')}
function drawWaits(g){const show=S.playing&&V.ph==='play'&&g?.st==='pick'&&play;ITEMS.forEach((_,i)=>{const w=show?waiting(rules(),play.lv,i):-1,d=bubbles[i];d.hidden=w<0;if(w<0)return;if(d.w!==w){d.w=w;d.firstChild.src=IC[w]}V3.set(...top(i,play.lv[i])).project(cam);d.style.transform=`translate(${(V3.x+1)*vw/2}px,${(1-V3.y)*vh/2-8}px) translate(-50%,-100%)`})}

/* ---------- frame loop ---------- */
let shift=1,lob=0,T0=0,last=performance.now(),D=0,cy=0,yaw=0;const TAN=Math.tan(cam.fov*PI/360);
function frame(){requestAnimationFrame(frame);const now=performance.now(),dt=min(.1,(now-last)/1000);last=now;T0+=dt;S.advance();if(S.mode==='client'&&!S.buf.length)return;
 V=view();const g=mine();if(g)playback(g,dt);while(S.events.length)fx(S.events.shift());fit();const menu=!S.playing,port=portrait()&&vw<vh,as=vw/vh,lobbyOn=!menu&&(V.ph==='lobby'||V.ph==='over');shift=lerp(shift,menu?1:0,ease(4,dt));lob=lerp(lob,lobbyOn?1:0,ease(4,dt));
 const lv=play?.lv||Array(N).fill(0),sum=total(lv),up=sum===FULL&&(g?.st==='done'||V.solved&&V.ph!=='play'),picking=g?.st==='pick';
 /* Leave room for the panels below and the notebook on the right. */
 const short=vh<=480,h=menu?port?34:21:port?max(24,20/as):short?19.5:max(18.6,24/as);D=lerp(D||h,h,ease(3,dt));cy=lerp(cy,menu?.6:lobbyOn?-1.35:port?-3.1:short?-2.6:-2.6,ease(3,dt));tv.update(lobbyOn);yaw=calm?0:sin(T0*.13)*.05;const d=D/(2*TAN),e=.56;cam.position.set(sin(yaw)*cos(e)*d,cy+sin(e)*d,cos(yaw)*cos(e)*d);cam.lookAt(0,cy,0);cam.far=d+80;cam.near=max(1,d-60);cam.updateProjectionMatrix();cam.setViewOffset(vw,vh,S.tv?-lob*vw*.13+(1-lob)*vw*.06:port?0:-shift*vw*.17+(1-shift)*(1-lob)*(short?0:vw*.035),(port?shift*vh*.25:0)+(S.tv?0:lob*vh*(port?.08:.06)),vw,vh);cam.updateMatrixWorld();
 drawIsle(sum/FULL,up,dt,T0);const aim=myPan(g);drawThings(lv,dt,T0,aim>=0?aim:V.race&&cur>=0&&picking&&!lv[cur]?cur:-1);
 const folk=menu||lobbyOn||!V.race?V.P:V.P.filter(p=>p.id===S.meId),lastPlanted=g?.st==='grow'?g.o.at(-1):-1;
 drawFolk(folk,dt,T0,{meId:S.meId,menu,cheer:up,goal:p=>g?.st==='grow'&&play?.t<1.6?lastPlanted:picking&&V.ph==='play'?p.id===S.meId?aim:p.v:-1});
 drawSparks(dt);drawPuffs(dt);drawPops(dt);drawWaits(g);hud(g);drawTags(g);drawChips(g);if(up&&random()<dt*9)puff((random()-.5)*12,6+random()*2,(random()-.5)*5,3,COLS[floor(random()*8)],3,.16,.4);R.render(scene,cam)}
S.menu();frame();
Object.defineProperty(window,'__fd',{value:{S,inp,vote,get V(){return V},get play(){return play}}});
