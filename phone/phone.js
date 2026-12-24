// A phone as a game controller. It knows nothing about any game: the big screen says what to show (see shared/pads.js).
import {$,COLS,CNAME,store} from '../shared/util.js';
import {makeNet} from '../shared/net.js';
const net=makeNet('floetv-'),q=new URLSearchParams(location.search),wait=ms=>new Promise(r=>setTimeout(r,ms));
/* Who this phone is, kept between visits so it can take its seat back. ?as=name pretends to be another phone, for testing. */
const k=q.get('as')||store.get('phone')||Math.random().toString(36).slice(2,12);if(!q.has('as'))store.set('phone',k);
const me={nm:store.get('nm')||'',co:Number(store.get('co')??Math.floor(Math.random()*8))&7,ha:Number(store.get('ph.ha'))|0};
let code='',link=null,gen=0,v=null,heard=0,lastQ=0,seated=false,editing=false,buzz=-1,seq=0,n=0,x=0,z=0,ask=null,sentAt=0,was='';
const say=t=>{$('msg').hidden=!t;$('msg').textContent=t||''};
const show=id=>{for(const s of['enter','sit','pad'])$(s).hidden=s!==id};
const paint=c=>{const r=document.documentElement.style,[R,G,B]=[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)/255),dark=.3*R+.59*G+.11*B<.52;r.setProperty('--k',c);r.setProperty('--t',dark?'#ffffff':'#1b2230');r.setProperty('--u',dark?'#1b2230':'#ffffff');document.querySelector('meta[name=theme-color]').content=c};
/* ---------- connection ---------- */
async function connect(){const g=++gen;link?.close();link=null;lastQ=0;say(seated?'Reconnecting…':'Connecting…');
 for(let i=0;;i++){try{const l=await net.join(code,{pad:1,k},{snap:s=>{if(g===gen)got(s)},lost:()=>{if(g===gen)connect()}});if(g!==gen)return l.close();link=l;heard=performance.now();flush();return}
  catch(e){if(g!==gen)return;if(!v&&i>0){show('enter');return say(e.message||'Could not connect. Try again.')}say(v?'Waiting for the big screen…':'Connecting…');await wait(1200);if(g!==gen)return}}}
function open(c){code=c.toUpperCase().replace(/[^A-Z]/g,'');if(code.length!==4)return say('Codes are four letters.');v=null;seated=false;if(location.hash.slice(1)!==code)history.replaceState(null,'','#'+code);connect()}
/* The whole state goes every time, so a lost message costs nothing. A request repeats until the big screen has seen it. */
function flush(){sentAt=performance.now();was=[x,z,n,ask?.[0]].join();link?.send({s:++seq,x,z,n,...ask?{a:ask}:{}})}
const request=(what,val)=>{ask=[Math.max(Date.now(),(ask?.[0]||0)+1),what,val];flush()};
setInterval(()=>{const now=performance.now();if(!link||document.hidden)return;if([x,z,n,ask?.[0]].join()!==was||now-sentAt>250)flush();if(now-heard>4000)connect()},25);
document.addEventListener('visibilitychange',()=>{if(document.hidden){release();flush()}else{heard=Math.max(heard,performance.now()-2500);awake()}});
/* ---------- what the big screen says ---------- */
function got(s){if(!s||!(s.q>lastQ))return;lastQ=s.q;heard=performance.now();const first=!v;v=s;if(ask&&s.ack>=ask[0])ask=null;
 if(s.me&&!seated){seated=true;editing=false}
 if(!s.me&&seated&&!ask)seated=false;
 if(first)Object.assign(me,s.me?{nm:s.me.nm,co:s.me.co,ha:s.me.ha}:{});
 if(!s.me&&s.used.includes(me.co)&&s.used.length<8)me.co=COLS.findIndex((_,i)=>!s.used.includes(i));
 if(s.ph!=='lobby')editing=false;
 say(s.full?'The game is full. You can join when someone leaves.':'');draw();
 if(buzz>=0&&s.buzz[0]>buzz){try{navigator.vibrate?.(s.buzz[1])}catch{}if(s.buzz[1]>200){document.body.classList.remove('hit');void document.body.offsetWidth;document.body.classList.add('hit')}}buzz=s.buzz[0]}
let picks='';function draw(){const s=v,p=s.me;if(!p||editing){show('sit');paint(COLS[me.co]);$('game').textContent=s.g;$('ol').textContent=s.ol;$('in').textContent=p?'Done':'Join';$('in').disabled=s.full;if(document.activeElement!==$('name'))$('name').value=me.nm;
  const key=JSON.stringify([s.opts,s.used,me.co,me.ha]);if(key!==picks){picks=key;
   $('cols').replaceChildren(...COLS.map((c,i)=>{const b=Object.assign(document.createElement('button'),{type:'button',ariaLabel:CNAME[i],disabled:s.used.includes(i)});b.style.setProperty('--c',c);b.setAttribute('aria-pressed',i===me.co);b.onclick=()=>{me.co=i;draw()};return b}));
   $('opts').replaceChildren(...s.opts.map((t,i)=>{const b=Object.assign(document.createElement('button'),{type:'button',textContent:t});b.setAttribute('aria-pressed',i===me.ha);b.onclick=()=>{me.ha=i;draw()};return b}))}return}
 show('pad');paint(COLS[p.co]);const lobby=s.ph==='lobby',set=(e,t)=>{if(e.textContent!==t)e.textContent=t};
 set($('me').firstChild,p.nm);set($('me').lastChild,p.score+(p.score===1?' point':' points'));$('look').hidden=!lobby;$('bots').hidden=!(lobby&&s.lead);set($('bots').children[1],s.bots+(s.bots===1?' bot':' bots'));$('less').disabled=!s.bots;$('more').disabled=s.n>=8;
 $('go').hidden=!(s.lead&&s.go);set($('go'),s.go||'');set($('note'),p.note||(!s.lead&&s.go&&s.who?`${s.who} moves the game on.`:''));
 const st=p.stats.map(([a,b])=>a+(b===''?'':' '+b)).join('\n');if($('stats').dataset.k!==st){$('stats').dataset.k=st;$('stats').replaceChildren(...st.split('\n').filter(Boolean).map(t=>Object.assign(document.createElement('span'),{textContent:t})))}
 set($('act').firstChild,p.act);$('act').classList.toggle('wait',!p.ready)}
/* ---------- controls ---------- */
const R=58,move=$('move'),base=$('base'),knob=base.firstChild;let sid=null,ox=0,oy=0,did=null;
const place=()=>{const r=move.getBoundingClientRect();base.style.left=ox-r.left+'px';base.style.top=oy-r.top+'px'};
/* The base follows a thumb that runs past its edge, so turning round is always one short push. */
move.addEventListener('pointerdown',e=>{e.preventDefault();if(sid!==null)return;sid=e.pointerId;try{move.setPointerCapture(sid)}catch{}ox=e.clientX;oy=e.clientY;place()});
move.addEventListener('pointermove',e=>{if(e.pointerId!==sid)return;let a=(e.clientX-ox)/R,b=(e.clientY-oy)/R;const m=Math.hypot(a,b);if(m>1){a/=m;b/=m;ox=e.clientX-a*R;oy=e.clientY-b*R;place()}knob.style.transform=`translate(${a*42}px,${b*42}px)`;const live=m>.16;x=live?Math.round(a*100)/100:0;z=live?Math.round(b*100)/100:0});
function release(){sid=null;x=z=0;knob.style.transform='';base.style.left=base.style.top='';did=null;$('act').classList.remove('down')}
const up=e=>{if(e.pointerId===sid){sid=null;x=z=0;knob.style.transform='';base.style.left=base.style.top='';flush()}};for(const t of['pointerup','pointercancel'])move.addEventListener(t,up);
$('act').addEventListener('pointerdown',e=>{e.preventDefault();if(did!==null)return;did=e.pointerId;try{$('act').setPointerCapture(did)}catch{}n++;$('act').classList.add('down');try{navigator.vibrate?.(10)}catch{}flush()});
for(const t of['pointerup','pointercancel'])$('act').addEventListener(t,e=>{if(e.pointerId===did){did=null;$('act').classList.remove('down')}});
document.addEventListener('contextmenu',e=>e.preventDefault());document.addEventListener('gesturestart',e=>e.preventDefault());
/* ---------- forms ---------- */
let lock=null;async function awake(){try{if(seated&&(!lock||lock.released))lock=await navigator.wakeLock.request('screen')}catch{}}
$('cf').onsubmit=e=>{e.preventDefault();$('code').blur();open($('code').value)};
$('name').oninput=()=>me.nm=$('name').value.trim();
$('sf').onsubmit=e=>{e.preventDefault();$('name').blur();store.set('nm',me.nm);store.set('co',me.co);store.set('ph.ha',me.ha);editing=false;request('sit',{nm:me.nm,co:me.co,ha:me.ha});if(v?.me)draw();
 if(matchMedia('(pointer:coarse)').matches)document.documentElement.requestFullscreen?.().catch(()=>{});setTimeout(awake,600)};
$('look').onclick=()=>{Object.assign(me,{nm:v.me.nm,co:v.me.co,ha:v.me.ha});release();editing=true;draw()};
$('go').onclick=()=>request('go');$('less').onclick=()=>request('bot',-1);$('more').onclick=()=>request('bot',1);
addEventListener('hashchange',()=>{const h=location.hash.slice(1).toUpperCase();if(/^[A-Z]{4}$/.test(h)&&h!==code)open(h)});
const h=location.hash.slice(1).toUpperCase();if(/^[A-Z]{4}$/.test(h)){show('');open(h)}else $('code').focus();
