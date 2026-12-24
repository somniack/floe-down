// Sprout of Order: wires the puzzle, the panels and the tortoise to the shared shell.
import {$,COLS,clamp,lerp,ease,store} from '../shared/util.js';
import {T,scene,cam,R,calm,fit,portrait,vw,vh,puff,drawPuffs,V3} from '../shared/stage.js';
import {Session} from '../shared/session.js';
import {audio,tone,hiss} from '../shared/audio.js';
import {initShell,hooks,profile,say,big,hint,scores,lobby,hudKit,el} from '../shared/shell.js';
import {World,unpack,readIn,ISLANDS,TRIES,VOTE,RACE} from './world.js';
import {ITEMS,N,MAX,FULL,makeRules,plan,total,waiting} from './rules.js';
import {drawIsle,drawThings,drawFolk,drawSparks,spark,top,mid,icons,clearFolk,clearThings,SPOT,HATS} from './isle.js';
const{sin,cos,min,max,ceil,floor,random,PI}=Math;
const inp={n:0,v:-1,tn:-1,tell:0,re:0};
const game={id:'sproutoforder',inp,unpack,readIn,packIn:i=>[i.v,i.tn,i.tell,i.re],menuBots:5,soloBots:3,botNames:['Moss','Clover','Pip','Bramble','Fern','Turnip','Barley','Hazel'],makeWorld(mode){const w=new World();if(mode==='solo')w.race=1;return w}};
const IC=icons(),pic=i=>el('img',{src:IC[i],alt:ITEMS[i].nm});
const S=new Session(game,profile('so.hat'),hooks(()=>{inp.v=-1;play=null;clearFolk();clearThings();for(const p of pops)p.d.remove();pops=[]}));
let play=null,pops=[];
initShell(S,{id:game.id,title:['Sprout','of Order'],tagline:'Plant eight things in the right order and wake the tortoise.',optKey:'so.hat',opts:HATS,optLabel:'Hat',touch:'',
 onPick(key,i){const p=S.W.P.find(p=>p.id===S.meId);if(S.mode!=='menu'||!p)return;if(key==='co'){const o=S.W.P.find(q=>q!==p&&q.co===i);if(o)o.co=p.co}p[key]=i},onStart(){if(S.W.ph==='over')S.W.lobby();else S.W.start()}});
const kit=hudKit(S,()=>S.W.next()),modeB=el('button',{});$('extra').append(modeB);modeB.onclick=()=>{modeB.blur();if(S.isHost)S.W.race^=1};

/* ---------- panels ---------- */
let cur=-1,V=null;const clock=el('div',{id:'clock'},el('i')),again=el('button',{id:'again',textContent:'Start over'}),pans=ITEMS.map((it,i)=>{const b=el('button',{type:'button',title:it.nm},pic(i),el('b'),el('span'));b.onclick=()=>{b.blur();vote(i)};return b}),dock=el('div',{id:'dock',hidden:true},clock,...pans,again),notes=el('div',{id:'notes',className:'slab',hidden:true}),open=el('button',{id:'open',textContent:'Notebook',hidden:true});
$('hud').append(dock,notes,open);open.onclick=()=>{open.blur();notes.classList.toggle('up')};again.onclick=()=>{again.blur();inp.re++;tone(420,210,.15,.14,'triangle')};
const mine=()=>V&&(V.G.find(g=>g.id===S.meId)||V.G[0]);
function vote(i){audio();const g=mine();if(!g||V.ph!=='play'||g.auto||g.st!=='pick'||g.lv[i])return;inp.v=i;inp.tn=g.tn;cur=i;notes.classList.remove('up');tone(520+i*40,620+i*40,.08,.13,'triangle')}
/* Arrows choose a panel, Space or Enter plants it, or press 1 to 8. */
addEventListener('keydown',e=>{if(!S.playing||document.activeElement?.tagName==='INPUT'||document.activeElement?.tagName==='BUTTON'&&/Space|Enter/.test(e.code)||e.metaKey||e.ctrlKey)return;const d=/^(?:Digit|Numpad)([1-8])$/.exec(e.code);if(d)return vote(d[1]-1);const s={ArrowRight:1,KeyD:1,ArrowLeft:-1,KeyA:-1,ArrowDown:4,ArrowUp:-4}[e.code],g=mine();if(s&&g){e.preventDefault();const st=Math.abs(s)>1&&!portrait()?Math.sign(s):s;let c=cur<0&&st>0?-1:cur;for(let k=0;k<8;k++){c=(c+st+8)%8;if(!g.lv[c]){cur=c;break}if(Math.abs(st)>1&&k===1)break}}else if(/Space|Enter/.test(e.code)&&cur>=0){e.preventDefault();vote(cur)}});

/* ---------- state for this frame ---------- */
function view(){const w=S.W;if(S.mode!=='client'){return{ph:w.ph,pt:w.pt,race:w.race,il:w.il,pz:w.pz,hard:w.hard,won:w.won,solved:w.solved,told:w.told,res:w.res||[],me:w.priv(S.meId),P:w.P.map(p=>({...p,v:!w.race&&w.ph==='play'&&w.G[0]?.st==='pick'?w.voteOf(p,w.G[0]):-1})),G:w.G.map(g=>({...g,can:w.race||g.auto?0:w.holder(g)}))}}return S.buf.at(-1)}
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
function clueRow(c){const r=rules().list[c],A=ITEMS[r.a].nm,B=ITEMS[r.b].nm,b=B.toLowerCase();return el('li',{},el('span',{},pic(r.a),pic(r.b)),el('div',{},...r.k?[el('b',{textContent:`${A} ${r.tx}`}),`When ${A} hits Lv ${r.at}, unless ${B} ${plural(r.b)?'are':'is'} Lv 1 or already Lv ${r.to}.`]:[el('b',{textContent:`${A} ${r.tx}`}),`${B} ${vb(r.b,'need')} ${A} at Lv ${r.at} to reach Lv ${r.to}.`]))}
let nk='';function notebook(show){notes.hidden=!show;open.hidden=!show;if(!show)return;const[cl,hist]=V.me,k=JSON.stringify([cl,hist,V.told,V.race,V.pz]);if(k===nk)return;nk=k;const secret=cl.filter(c=>!V.told.includes(c)).reverse(),out=[];
 if(secret.length){out.push(el('h3',{textContent:V.race?'Your clues':'Only you know'}),el('ul',{},...secret.map(clueRow)));if(!V.race){const b=el('button',{textContent:'Tell everyone'});b.onclick=()=>{b.blur();inp.tell++};out.push(b)}}
 if(V.told.length)out.push(el('h3',{textContent:'Everyone knows'}),el('ul',{},...[...V.told].reverse().map(clueRow)));
 if(hist.length)out.push(el('h3',{textContent:'Last tries'}),...[...hist].reverse().map(([o,l])=>el('div',{className:'try'},...[...o].map(x=>el('div',{className:l[x]==='5'?'m':''},pic(+x),l[x])),el('em',{textContent:total([...l].map(Number))}))));
 notes.replaceChildren(...out);if(open.hidden===false&&!notes.classList.contains('up')){open.textContent=secret.length?'Notebook: new clue':'Notebook'}}

/* ---------- events ---------- */
let grownAt=0;function fx(e){const[,k,a,b]=e,q=!S.playing,nm=i=>V.P.find(p=>p.id===i)?.nm||'Someone';if(q)return;
 if(k==='i')[262,330,392,523].forEach((f,i)=>tone(f,f,.16,.14,'triangle',i*.1));
 else if(k==='q'){say(nm(a)+' shared a clue');tone(700,1000,.14,.14,'triangle')}
 else if(k==='f'&&V.race){if(b===FULL)say(a===S.meId?'You grew them all!':nm(a)+' grew them all!')}
 else if(k==='y'||k==='w')[523,659,784,1047,1319].forEach((f,i)=>tone(f,f,.26,.16,'triangle',i*.11));
 else if(k==='n')[392,349,330,262].forEach((f,i)=>tone(f,f,.22,.15,'triangle',i*.14))}

/* ---------- screens ---------- */
const bubbles=ITEMS.map(()=>{const d=el('div',{className:'wait',hidden:true},el('img',{alt:''}));$('names').append(d);d.w=-1;return d});
function hud(g){const on=S.playing,me=V.P.find(p=>p.id===S.meId),n=V.P.length,bots=V.P.filter(p=>p.bot).length,run=on&&['intro','play','show'].includes(V.ph),picking=on&&V.ph==='play'&&g?.st==='pick'&&!g.auto,sum=total(play?.lv||[0]),s=ceil(V.pt),touch=document.body.classList.contains('touch');
 const best=p=>V.G.find(g=>g.id===p.id)?.best||0;
 scores(run?[...V.P].sort((a,b)=>V.race?best(b)-best(a)||b.score-a.score:b.score-a.score||a.id-b.id).map(p=>({co:p.co,nm:p.nm,val:V.race?best(p)||'-':p.score,me:p.id===S.meId})):[]);
 kit.badge(run&&V.ph!=='intro'?`${sum} / ${FULL}`:'',V.ph==='show'?'Island '+(V.il+1):`Island ${V.il+1} of ${ISLANDS}. `+(V.race?`Try ${g?.tr||1}. ${floor(s/60)}:${String(s%60).padStart(2,'0')}`:`Try ${g?.tr||1} of ${TRIES}`));
 let a='',b='';if(on){if(V.ph==='intro'){a='Island '+(V.il+1);b=V.race?'Same island for everyone. First to grow all eight to the top wins.':'Eight things, one order. Vote on each one together.'}
  else if(V.ph==='show'){if(V.solved){a='All grown!';b=V.race?'':'The tortoise is up.'}else if(g?.st==='done'){a='That’s the way!'}else if(play&&!g.o.length){a='Watch closely';b='Here is one order that works.'}}
  else if(V.ph==='play'&&g?.st==='done'){a=g.ok?'All grown!':sum+' of '+FULL;b=g.ok?'':V.race?'Again! You get another clue.':g.tr<TRIES?'Try again. Everyone gets another clue.':'That was the last try.'}
  else if(V.ph==='over'){const t=[...V.P].sort((a,b)=>b.score-a.score)[0];a=V.race?t?.nm+' wins':`${V.won} of ${ISLANDS} islands grown`;b=V.race?`${t?.score} point${t?.score===1?'':'s'}`:`Greenest thumb: ${t?.nm}, ${t?.score} point${t?.score===1?'':'s'}`}}if(a==='All grown!'){grownAt||=performance.now();if(performance.now()-grownAt>2000)a=b=''}else grownAt=0;big(a,b);
 dock.hidden=!run||V.ph==='intro';if(!dock.hidden){const left=picking&&!V.race?clamp(g.gt/VOTE,0,1):0;clock.hidden=!!V.race||!picking;clock.style.setProperty('--v',left);again.hidden=!(V.race&&picking&&g.o.length);
  pans.forEach((p,i)=>{const l=play?.lv[i]||0,used=!!(g?.lv[i]||l),my=picking&&inp.tn===g.tn&&inp.v===i&&!used;p.className='pan '+(used?'used ':'')+(l===MAX?'max ':'')+(my?'mine ':'')+(cur===i&&!used&&!touch?'cur':'');p.disabled=!picking||used;const t=l?l===MAX?'MAX':'Lv '+l:'';if(p.children[1].textContent!==t)p.children[1].textContent=t;const v=V.P.filter(q=>q.id===S.meId?my&&!V.race:q.v===i).map(q=>q.co),k=v.join();if(p.k!==k){p.k=k;p.children[2].replaceChildren(...v.map(c=>{const d=el('i');d.style.setProperty('--k',COLS[c]);return d}))}})}
 notebook(on&&V.ph==='play');
 lobby(S,{show:on&&(V.ph==='lobby'||V.ph==='over'),n,bots,ready:n>0,start:V.ph==='over'?'Back to lobby':'Start game',wait:'The host starts the game. '+(V.race?'You will race on your own islands.':'You will all share one island.')});modeB.textContent=V.race?'Mode: Race, everyone has their own island':'Mode: Together, vote on one island';
 kit.results(V.race?'Island '+(V.il+1)+' results':V.solved?'Island '+(V.il+1)+' is all grown':'So close. Best was '+(V.res[0]?.b||0),on&&V.ph==='end'?[...V.P].sort((a,b)=>b.score-a.score).map(p=>{const r=V.res.find(r=>r.id===p.id);return{co:p.co,nm:p.nm,me:p.id===S.meId,cells:[V.race?(r?.b||0)+' / '+FULL:'','+'+p.got,p.score+' pts']}}):null,V.il+1<ISLANDS?'Next island':'See the winner');
 const can=V.P.find(p=>p.id===g?.can),tie=picking&&!V.race&&new Set(V.P.filter(p=>!p.bot&&p.v>=0).map(p=>p.v)).size>1;
 hint(picking&&innerHeight>480?tie?`You disagree! ${can?.id===S.meId?'You break':can?.nm+' breaks'} any tie.`:V.il===0&&g.tr===1?g.o.length===0?touch?'Tap a panel to plant it.':'Click a panel to plant it, or press 1 to 8.':g.o.length===1?'Everything planted grows a little each turn.':g.o.length<4?'A bubble shows what something is waiting for.':'':'':'')}
function drawWaits(g){const show=S.playing&&V.ph==='play'&&g?.st==='pick'&&play;ITEMS.forEach((_,i)=>{const w=show?waiting(rules(),play.lv,i):-1,d=bubbles[i];d.hidden=w<0;if(w<0)return;if(d.w!==w){d.w=w;d.firstChild.src=IC[w]}V3.set(...top(i,play.lv[i])).project(cam);d.style.transform=`translate(${(V3.x+1)*vw/2}px,${(1-V3.y)*vh/2-8}px) translate(-50%,-100%)`})}

/* ---------- frame loop ---------- */
let shift=1,lob=0,T0=0,last=performance.now(),D=0,cy=0,yaw=0;const TAN=Math.tan(cam.fov*PI/360);
function frame(){requestAnimationFrame(frame);const now=performance.now(),dt=min(.1,(now-last)/1000);last=now;T0+=dt;S.advance();if(S.mode==='client'&&!S.buf.length)return;
 V=view();const g=mine();if(g)playback(g,dt);while(S.events.length)fx(S.events.shift());fit();const menu=!S.playing,port=portrait()&&vw<vh,as=vw/vh,lobbyOn=!menu&&(V.ph==='lobby'||V.ph==='over');shift=lerp(shift,menu?1:0,ease(4,dt));lob=lerp(lob,lobbyOn?1:0,ease(4,dt));
 const lv=play?.lv||Array(N).fill(0),sum=total(lv),up=sum===FULL&&(g?.st==='done'||V.solved&&V.ph!=='play'),picking=g?.st==='pick';
 /* Leave room for the panels below and the notebook on the right. */
 const short=vh<=480,h=menu?port?34:21:port?max(24,20/as):short?19.5:max(17.6,24/as);D=lerp(D||h,h,ease(3,dt));cy=lerp(cy,menu?.6:port?-2.2:short?-1.7:-1.35,ease(3,dt));yaw=calm?0:sin(T0*.13)*.05;const d=D/(2*TAN),e=.56;cam.position.set(sin(yaw)*cos(e)*d,cy+sin(e)*d,cos(yaw)*cos(e)*d);cam.lookAt(0,cy,0);cam.far=d+80;cam.near=max(1,d-60);cam.updateProjectionMatrix();cam.setViewOffset(vw,vh,port?0:-shift*vw*.17+(1-shift)*(1-lob)*(short?0:vw*.035),(port?shift*vh*.25:0)+lob*vh*(port?.08:.06),vw,vh);cam.updateMatrixWorld();
 drawIsle(sum/FULL,up,dt,T0);const aim=picking&&inp.tn===g.tn?inp.v:-1;drawThings(lv,dt,T0,aim>=0?aim:cur>=0&&picking&&!lv[cur]?cur:-1);
 const folk=menu||lobbyOn||!V.race?V.P:V.P.filter(p=>p.id===S.meId),lastPlanted=g?.st==='grow'?g.o.at(-1):-1;
 drawFolk(folk,dt,T0,{meId:S.meId,menu,cheer:up,goal:p=>g?.st==='grow'&&play?.t<1.6?lastPlanted:picking&&V.ph==='play'?p.id===S.meId?aim:p.v:-1});
 drawSparks(dt);drawPuffs(dt);drawPops(dt);drawWaits(g);hud(g);if(up&&random()<dt*9)puff((random()-.5)*12,6+random()*2,(random()-.5)*5,3,COLS[floor(random()*8)],3,.16,.4);R.render(scene,cam)}
S.menu();frame();
Object.defineProperty(window,'__fd',{value:{S,inp,vote,get V(){return V},get play(){return play}}});
