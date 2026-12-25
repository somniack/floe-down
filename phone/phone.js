// A phone as a game controller. It knows nothing about any game: the big screen says what to show (see shared/pads.js).
import {$,COLS,CNAME,store} from '../shared/util.js';
import {makeNet} from '../shared/net.js';
const net=makeNet('floetv-'),q=new URLSearchParams(location.search),wait=ms=>new Promise(r=>setTimeout(r,ms));
/* Who this phone is, kept between visits so it can take its seat back. ?as=name pretends to be another phone, for testing. */
const k=q.get('as')||store.get('phone')||Math.random().toString(36).slice(2,12);if(!q.has('as'))store.set('phone',k);
const me={nm:store.get('nm')||'',co:Number(store.get('co')??Math.floor(Math.random()*8))&7,ha:Number(store.get('ph.ha'))|0};
let code='',link=null,gen=0,v=null,heard=0,lastQ=0,seated=false,editing=false,buzz=-1,seq=0,n=0,n2=0,h=0,x=0,z=0,tell='',tellTo=0,ask=null,pick=null,sentAt=0,was='';
const say=t=>{$('msg').hidden=!t;$('msg').textContent=t||''};
const show=id=>{for(const s of['enter','sit','pad'])$(s).hidden=s!==id};
const paint=c=>{const r=document.documentElement.style,[R,G,B]=[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)/255),dark=.3*R+.59*G+.11*B<.52;r.setProperty('--k',c);r.setProperty('--t',dark?'#ffffff':'#1b2230');r.setProperty('--u',dark?'#1b2230':'#ffffff');document.querySelector('meta[name=theme-color]').content=c};
/* ---------- connection ---------- */
async function connect(){const g=++gen;link?.close();link=null;lastQ=0;say(seated?'Reconnecting…':'Connecting…');
 for(let i=0;;i++){try{const l=await net.join(code,{pad:1,k},{snap:s=>{if(g===gen)got(s)},lost:()=>{if(g===gen)connect()}});if(g!==gen)return l.close();link=l;heard=performance.now();flush();return}
  catch(e){if(g!==gen)return;if(!v&&i>0){show('enter');return say(e.message||'Could not connect. Try again.')}say(v?'Waiting for the big screen…':'Connecting…');await wait(1200);if(g!==gen)return}}}
function open(c){code=c.toUpperCase().replace(/[^A-Z]/g,'');if(code.length!==4)return say('Codes are four letters.');v=null;seated=false;if(location.hash.slice(1)!==code)history.replaceState(null,'','#'+code);connect()}
/* The whole state goes every time, so a lost message costs nothing. A request repeats until the big screen has seen it. */
function flush(){sentAt=performance.now();was=[x,z,n,h,n2,pick,ask?.[0]].join();link?.send({s:++seq,x,z,n,h,m:n2,...pick?{p:pick}:{},...ask?{a:ask}:{}})}
const request=(what,val)=>{ask=[Math.max(Date.now(),(ask?.[0]||0)+1),what,val];flush()};
setInterval(()=>{const now=performance.now();if(!link||document.hidden)return;if([x,z,n,h,n2,pick,ask?.[0]].join()!==was||now-sentAt>250)flush();if(now-heard>4000)connect()},25);
document.addEventListener('visibilitychange',()=>{if(document.hidden){release();flush()}else{heard=Math.max(heard,performance.now()-2500);awake()}});
/* ---------- what the big screen says ---------- */
function got(s){if(!s||!(s.q>lastQ))return;lastQ=s.q;heard=performance.now();const first=!v;v=s;if(ask&&s.ack>=ask[0])ask=null;
 if(s.me&&!seated){seated=true;editing=false}
 if(!s.me&&seated&&!ask)seated=false;
 if(first)Object.assign(me,s.me?{nm:s.me.nm,co:s.me.co,ha:s.me.ha}:{});
 if(!s.me&&s.used.includes(me.co)&&s.used.length<8)me.co=COLS.findIndex((_,i)=>!s.used.includes(i));
 if(s.ph!=='lobby')editing=false;
 say(s.full?'The game is full. You can join when someone leaves.':performance.now()<tellTo?tell:'');draw();
 if(buzz>=0&&s.buzz[0]>buzz){try{navigator.vibrate?.(s.buzz[1])}catch{}if(s.buzz[1]>200){document.body.classList.remove('hit');void document.body.offsetWidth;document.body.classList.add('hit')}}buzz=s.buzz[0]}
let picks='',sure=0;function draw(){const s=v,p=s.me;if(!p||editing){show('sit');paint(COLS[me.co]);$('game').textContent=s.g;$('ol').textContent=s.ol;$('of').hidden=!s.opts.length;if(s.opts.length&&me.ha>=s.opts.length)me.ha=0;$('in').textContent=p?'Done':'Join';$('in').disabled=s.full;if(document.activeElement!==$('name'))$('name').value=me.nm;
  const key=JSON.stringify([s.opts,s.used,me.co,me.ha]);if(key!==picks){picks=key;
   $('cols').replaceChildren(...COLS.map((c,i)=>{const b=Object.assign(document.createElement('button'),{type:'button',ariaLabel:CNAME[i],disabled:s.used.includes(i)});b.style.setProperty('--c',c);b.setAttribute('aria-pressed',i===me.co);b.onclick=()=>{me.co=i;draw()};return b}));
   $('opts').replaceChildren(...s.opts.map((t,i)=>{const b=Object.assign(document.createElement('button'),{type:'button',textContent:t});b.setAttribute('aria-pressed',i===me.ha);b.onclick=()=>{me.ha=i;draw()};return b}))}return}
 show('pad');paint(COLS[p.co]);const lobby=s.ph==='lobby',set=(e,t)=>{if(e.textContent!==t)e.textContent=t};
 set($('me').firstChild,p.nm);set($('me').lastChild,p.score==null?'':p.score+(p.score===1?' point':' points'));$('look').hidden=!lobby;$('bots').hidden=!(lobby&&s.lead&&s.bots>=0);set($('bots').children[1],s.bots+(s.bots===1?' bot':' bots'));$('less').disabled=!s.bots;$('more').disabled=s.n>=8;
 $('home').hidden=!(s.lead&&s.hub);set($('home'),performance.now()<sure?'End this game?':'All games');$('go').hidden=!(s.lead&&s.go);set($('go'),s.go||'');const B=p.board;$('board').hidden=!B;$('move').hidden=$('act').hidden=!!B;$('pad').classList.toggle('read',!!B);if(B)board(B);const tip=!B&&lobby&&!full.can&&innerHeight>innerWidth?'Turn your phone sideways for more room. ':'';set($('note'),tip+p.note||(!s.lead&&s.go&&s.who?`${s.who} moves the game on.`:''));
 const st=p.stats.map(([a,b])=>a+(b===''?'':' '+b)).join('\n');if($('stats').dataset.k!==st){$('stats').dataset.k=st;$('stats').replaceChildren(...st.split('\n').filter(Boolean).map(t=>Object.assign(document.createElement('span'),{textContent:t})))}
 set($('act').firstChild,p.act);$('act').classList.toggle('wait',!p.ready);const b=$('act2');b.hidden=!p.act2;set(b,p.act2||'');b.classList.toggle('wait',!p.ready2);b.classList.toggle('hot',!!p.hot2)}
/* ---------- a board: tiles to choose from, and notes only this phone shows ---------- */
const make=(t,o,...k)=>{const e=Object.assign(document.createElement(t),o);e.append(...k);return e};let notesWas='',pics='';
function board(B){const set=(e,t)=>{if(e.textContent!==t)e.textContent=t},T=$('tiles');if(pick&&pick[0]!==B.key)pick=null;const sel=pick?pick[1]:B.sel;
 if(/^[a-z-]+\/pics\/$/.test(B.pics)&&pics!==B.pics){pics=B.pics;notesWas='';T.replaceChildren()}const src=i=>new URL(`../${pics}${i|0}.webp`,import.meta.url).href;
 /* The buttons stay the same ones, so a tap is never lost to a redraw. */
 while(T.children.length>B.tiles.length)T.lastChild.remove();while(T.children.length<B.tiles.length){const i=T.children.length,b=make('button',{type:'button'},make('img',{src:src(i),alt:'',draggable:false}),make('span'),make('b'));b.onclick=()=>{const B=v?.me?.board;if(!B?.open||B.tiles[i][2])return;pick=[B.key,i];try{navigator.vibrate?.(10)}catch{}flush();draw()};T.append(b)}
 B.tiles.forEach(([nm,lab,used],i)=>{const b=T.children[i],on=B.open&&i===sel&&!used;set(b.children[1],nm);set(b.children[2],lab);b.disabled=!B.open||!!used;b.classList.toggle('used',!!used);b.setAttribute('aria-pressed',on)});T.classList.toggle('shut',!B.open);
 $('ready').hidden=!B.btn;set($('ready'),B.btn);$('ready').disabled=!!B.off;
 const k=JSON.stringify(B.notes);if(k===notesWas)return;const more=k.length>notesWas.length;notesWas=k;
 $('clues').replaceChildren(...B.notes.flatMap(([h,rows])=>[make('h2',{textContent:h}),make('ul',{},...rows.map(([a,b,line,more,share])=>{const li=make('li',{},make('span',{},make('img',{src:src(a),alt:''}),make('img',{src:src(b),alt:''})),make('p',{},make('b',{textContent:line}),more));
  if(share>=0){const s=make('button',{type:'button',textContent:'Tell all'});s.onclick=()=>{s.disabled=true;request('share',share)};li.append(s)}return li}))]));if(more)$('clues').scrollTop=0}
$('ready').onclick=()=>request('ready');
/* ---------- controls ---------- */
const R=58,move=$('move'),base=$('base'),knob=base.firstChild;let sid=null,ox=0,oy=0,did=null,tid=null;
const place=()=>{const r=move.getBoundingClientRect();base.style.left=ox-r.left+'px';base.style.top=oy-r.top+'px'};
/* The base follows a thumb that runs past its edge, so turning round is always one short push. */
move.addEventListener('pointerdown',e=>{e.preventDefault();if(sid!==null)return;sid=e.pointerId;try{move.setPointerCapture(sid)}catch{}ox=e.clientX;oy=e.clientY;place()});
move.addEventListener('pointermove',e=>{if(e.pointerId!==sid)return;let a=(e.clientX-ox)/R,b=(e.clientY-oy)/R;const m=Math.hypot(a,b);if(m>1){a/=m;b/=m;ox=e.clientX-a*R;oy=e.clientY-b*R;place()}knob.style.transform=`translate(${a*42}px,${b*42}px)`;const live=m>.16;x=live?Math.round(a*100)/100:0;z=live?Math.round(b*100)/100:0});
function release(){sid=tid=null;h=0;$('act2').classList.remove('down');x=z=0;knob.style.transform='';base.style.left=base.style.top='';did=null;$('act').classList.remove('down')}
const up=e=>{if(e.pointerId===sid){sid=null;x=z=0;knob.style.transform='';base.style.left=base.style.top='';flush()}};for(const t of['pointerup','pointercancel'])move.addEventListener(t,up);
$('act').addEventListener('pointerdown',e=>{e.preventDefault();if(did!==null)return;did=e.pointerId;try{$('act').setPointerCapture(did)}catch{}n++;h=1;$('act').classList.add('down');try{navigator.vibrate?.(10)}catch{}flush()});
for(const t of['pointerup','pointercancel'])$('act').addEventListener(t,e=>{if(e.pointerId===did){did=null;h=0;$('act').classList.remove('down');flush();full()}});
const two=$('act2');two.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(tid!==null)return;tid=e.pointerId;try{two.setPointerCapture(tid)}catch{}n2++;two.classList.add('down');try{navigator.vibrate?.(10)}catch{}flush()});
for(const t of['pointerup','pointercancel'])two.addEventListener(t,e=>{if(e.pointerId===tid){e.stopPropagation();tid=null;two.classList.remove('down')}});
/* ---------- keep the page still ----------
   Two thumbs look like a pinch and quick taps look like a double tap, and iPhones zoom for both whatever the viewport tag says.
   Cancelling the touches themselves stops it. Pointer events above still arrive. Buttons keep their touches, or they would not click. */
const playing=()=>!$('pad').hidden,HARD={passive:false};
for(const t of['contextmenu','gesturestart','gesturechange','gestureend','dblclick'])document.addEventListener(t,e=>e.preventDefault(),HARD);
document.addEventListener('touchstart',e=>{if(playing()&&!e.target.closest?.('button,#clues'))e.preventDefault()},HARD);
document.addEventListener('touchmove',e=>{if(playing()&&!e.target.closest?.('#clues')||e.touches.length>1)e.preventDefault()},HARD);
/* If something moved or zoomed the page anyway (the keyboard, a turn of the phone), put it back. */
const vv=window.visualViewport,tag=document.querySelector('meta[name=viewport]'),fixed=tag.content;let fixing=0;
function settle(){if(!playing())return;if(scrollX||scrollY||vv&&(vv.offsetTop||vv.offsetLeft))scrollTo(0,0);if(vv&&Math.abs(vv.scale-1)>.01&&!fixing){tag.content=fixed.replace('initial-scale=1,','initial-scale=1.0001,');fixing=setTimeout(()=>{tag.content=fixed;fixing=0},60)}}
for(const t of['resize','scroll'])vv?.addEventListener(t,settle);for(const t of['orientationchange','resize','scroll'])addEventListener(t,()=>setTimeout(settle,80));
/* Full screen hides the browser's bars where the phone allows it, and comes back if a swipe closed it. */
const full=()=>{if(seated&&!document.fullscreenElement&&matchMedia('(pointer:coarse)').matches)document.documentElement.requestFullscreen?.({navigationUI:'hide'}).then(()=>setTimeout(settle,200)).catch(()=>{})};
/* A swipe from the edge means "back" on many phones. It takes two to leave. */
full.can=!!document.documentElement.requestFullscreen;let back=0;function guard(){if(!history.state?.pad)history.pushState({pad:1},'')}
addEventListener('popstate',()=>{if(!seated||performance.now()-back<2500){if(seated)history.back();return}back=performance.now();release();tell='Go back once more to leave the game.';tellTo=back+2500;say(tell);guard()});
/* ---------- forms ---------- */
let lock=null;async function awake(){try{if(seated&&(!lock||lock.released))lock=await navigator.wakeLock.request('screen')}catch{}}
$('cf').onsubmit=e=>{e.preventDefault();$('code').blur();open($('code').value)};
$('name').oninput=()=>me.nm=$('name').value.trim();
$('sf').onsubmit=e=>{e.preventDefault();$('name').blur();store.set('nm',me.nm);store.set('co',me.co);store.set('ph.ha',me.ha);editing=false;request('sit',{nm:me.nm,co:me.co,ha:me.ha});if(v?.me)draw();
 guard();/* Wait for the keyboard to go first. */setTimeout(()=>{full();settle()},350);setTimeout(()=>{awake();settle()},700)};
$('look').onclick=()=>{Object.assign(me,{nm:v.me.nm,co:v.me.co,ha:v.me.ha});release();editing=true;draw()};
/* Leaving a match for the menu ends it for everyone, so that takes a second press. */
$('home').onclick=()=>{const now=performance.now();if(v.ph==='lobby'||v.ph==='over'||now<sure){sure=0;request('menu')}else{sure=now+3000;setTimeout(()=>v&&draw(),3050)}draw()};
$('go').onclick=()=>request('go');$('less').onclick=()=>request('bot',-1);$('more').onclick=()=>request('bot',1);
addEventListener('hashchange',()=>{const h=location.hash.slice(1).toUpperCase();if(/^[A-Z]{4}$/.test(h)&&h!==code)open(h)});
const start=location.hash.slice(1).toUpperCase();if(/^[A-Z]{4}$/.test(start)){show('');open(start)}else $('code').focus();
