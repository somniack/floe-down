// Menu, lobby and in-game text shared by every game. Wording and options come from the game's config.
import {$,COLS,CNAME,MAXP,store} from './util.js';
import {audio,mute,setMute} from './audio.js';
import {GAMES,ROOT} from './games.js';
export const el=(tag,props={},...kids)=>{const e=Object.assign(document.createElement(tag),props);e.append(...kids);return e};
document.body.insertAdjacentHTML('beforeend',`<div id="hud"><div id="names"></div><ul id="scores" hidden></ul><div id="feed" aria-live="polite"></div>
<div id="tools"><button id="mute"></button><button id="leave" hidden>Leave</button></div><div id="big" aria-live="assertive"></div><div id="hint" hidden><span></span></div><div id="stick"><i></i></div><div id="dash"></div>
<div id="lobby" class="slab" hidden><div id="code"></div><div class="row"><button id="copy"></button><div id="bots"><button id="less" aria-label="Remove a bot">−</button><span id="nbots"></span><button id="more" aria-label="Add a bot">+</button></div><button id="start" class="go"></button></div><div id="extra"></div><p id="ltext"></p></div></div>
<main id="menu"><h1></h1><p id="tag"></p><div class="slab"><label>Your name<input id="name" maxlength="12" autocomplete="off" spellcheck="false" placeholder="Pick a name"></label><div class="pick cols" id="cols" role="group" aria-label="Colour"></div><div class="pick" id="opts" role="group"></div>
<button class="go" id="host">Start a game with friends</button><form class="join" id="jf"><input id="jc" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="Game code" aria-label="Game code"><button id="jb">Join</button></form><button id="solo">Play against bots</button><div id="msg" role="status"></div><div id="more-games"></div></div></main>`);
export function busy(t,done){$('msg').textContent=t;for(const b of['host','solo','jb'])$(b).disabled=!done}
export function say(t){const f=$('feed'),d=el('div',{textContent:t});f.append(d);while(f.children.length>4)f.firstChild.remove();setTimeout(()=>d.remove(),3500)}
let bigKey='',scoreKey='',hintKey='',lobKey='';
export const resetHud=()=>{bigKey=scoreKey=hintKey=lobKey=''};
/* Returns true when the words changed, so the game can play a sound. */
export function big(a,b=''){const k=a+'\n'+b;if(k===bigKey)return false;bigKey=k;const g=$('big');g.replaceChildren(a,el('small',{textContent:b}));g.classList.remove('pop');void g.offsetWidth;g.classList.add('pop');return true}
export function hint(h){if(h===hintKey)return;hintKey=h;$('hint').hidden=!h;$('hint').firstChild.textContent=h}
/* rows: [{co,nm,val,dim}] in display order */
export function scores(rows){const k=JSON.stringify(rows);if(k===scoreKey)return;scoreKey=k;$('scores').hidden=!rows.length;$('scores').replaceChildren(...rows.map(r=>{const i=el('i');i.style.setProperty('--k',COLS[r.co]);return el('li',{className:(r.dim?'out ':'')+(r.me?'me':'')},i,r.nm,el('b',{textContent:r.val}))}))}
export function lobby(S,{show,n,bots,start,ready=true,wait}){const k=[show,S.mode,n,bots,start,ready,S.code].join();if(k===lobKey)return;lobKey=k;const solo=S.mode==='solo',hum=n-bots;
 $('lobby').hidden=!show||S.tv;document.body.classList.toggle('inlobby',show);$('code').textContent=solo?'Practice':S.code;$('copy').hidden=solo;$('copy').textContent='Copy invite link';$('start').hidden=$('bots').hidden=$('extra').hidden=!S.isHost;
 $('start').disabled=!ready;$('start').textContent=start;$('nbots').textContent=bots+(bots===1?' bot':' bots');$('less').disabled=!bots;$('more').disabled=n>=MAXP;
 $('ltext').textContent=solo?'Add as many bots as you like, then start.':!S.isHost?wait:hum<2?'Friends join with this code. Warm up while you wait, or add bots.':hum+' players here. Keep this tab open: the game runs on it.'}
/* Badge, item pill, minimap and results table, for games that want them. */
export function hudKit(S,onNext){document.body.classList.add('kit');const map=el('canvas',{id:'map',width:260,height:160}),pos=el('div',{id:'pos'},el('b'),el('span')),item=el('div',{id:'item',hidden:true}),res=el('div',{id:'results',className:'slab',hidden:true}),next=el('button',{className:'go'});let key='';
 $('hud').append(map,pos,item,res);next.onclick=()=>{next.blur();if(S.isHost)onNext()};
 return{map,badge(a,b){pos.hidden=!a;if(a){pos.firstChild.textContent=a;pos.lastChild.textContent=b}},
  /* it: what is being carried, or ''. On touch it goes on the button instead. */
  item(it,idle,touch){item.hidden=!it||touch;item.textContent='Space: '+it;$('dash').textContent=it||idle;$('dash').classList.toggle('idle',!it)},
  /* rows: [{co,nm,me,cells:[..]}], or null to hide */
  results(title,rows,button){res.hidden=!rows;if(!rows)return;const k=JSON.stringify([title,rows,button,S.isHost]);if(k===key)return;key=k;const tb=el('table');rows.forEach((r,n)=>{const i=el('i'),t=tb.insertRow();i.style.setProperty('--k',COLS[r.co]);if(r.me)t.className='me';t.append(el('td',{textContent:n+1}),el('td',{},i,r.nm),...r.cells.map(c=>el('td',{textContent:c})))});next.textContent=button;res.replaceChildren(el('h2',{textContent:title}),tb,S.tv?el('p',{textContent:`Press “${button}” on the first player’s phone, or wait a few seconds.`}):S.isHost?next:el('p',{textContent:'The host moves on, or wait a few seconds.'}))}}}
/* cfg: {id,title:[..],tagline,optKey,opts,optLabel,touch,onPick(key,i),onStart()} */
export function initShell(S,cfg){const me=S.me;$('menu').querySelector('h1').append(...cfg.title.map(t=>el('span',{textContent:t})));$('tag').textContent=cfg.tagline;$('dash').textContent=cfg.touch;$('opts').ariaLabel=cfg.optLabel;
 const draw=()=>{const mk=(id,arr,key,save,f)=>$(id).replaceChildren(...arr.map((n,i)=>{const b=el('button',{type:'button'});b.setAttribute('aria-pressed',me[key]===i);f(b,n,i);b.onclick=()=>{me[key]=i;store.set(save,i);draw();cfg.onPick(key,i)};return b}));
  mk('cols',COLS,'co','co',(b,c,i)=>{b.style.setProperty('--k',c);b.ariaLabel=CNAME[i]});mk('opts',cfg.opts,'ha',cfg.optKey,(b,n)=>b.textContent=n)};draw();
 $('more-games').append('Also play:',...GAMES.filter(g=>g.id!==cfg.id).map(g=>el('a',{href:ROOT+g.path,textContent:g.name})));
 $('name').value=me.nm;$('name').oninput=e=>{me.nm=e.target.value.trim();store.set('nm',me.nm)};
 $('host').onclick=()=>{audio();S.host()};$('jf').onsubmit=e=>{e.preventDefault();audio();S.join($('jc').value)};$('solo').onclick=()=>{audio();S.solo()};$('leave').onclick=()=>S.menu();
 $('more').onclick=e=>{S.addBots(1);e.target.blur()};$('less').onclick=e=>{S.dropBot();e.target.blur()};$('start').onclick=e=>{e.target.blur();cfg.onStart()};
 const snd=()=>{$('mute').textContent=mute?'Sound off':'Sound on'};snd();$('mute').onclick=e=>{setMute(!mute);snd();audio();e.target.blur()};
 $('copy').onclick=async e=>{const b=e.currentTarget;try{await navigator.clipboard.writeText(location.href.split('#')[0]+'#'+S.code);b.textContent='Copied'}catch{b.textContent='Copy the address bar'}b.blur();setTimeout(()=>lobKey='',1600)};
 const hash=()=>{const h=location.hash.slice(1).toUpperCase();if(/^[A-Z]{4}$/.test(h)&&!S.playing)$('jc').value=h};addEventListener('hashchange',hash);hash()}
const mode=g=>{$('menu').hidden=g;$('leave').hidden=!g;document.body.classList.toggle('playing',g);resetHud()};
/* Session hooks every game wants; reset clears the game's own models. */
export const hooks=reset=>({busy,say,reset(){resetHud();reset()},enter(){mode(true);busy('',1);document.activeElement?.blur()},menu(m){history.replaceState(null,'',location.pathname+location.search);mode(false);busy(m,1)}});
/* n: how many options the game's picker has. */
export const profile=(optKey,n=4)=>({nm:store.get('nm')||'',co:Math.min(7,Math.max(0,(store.get('co')??Math.floor(Math.random()*8))|0)),ha:Math.min(n-1,Math.max(0,store.get(optKey)|0)),k:Math.random().toString(36).slice(2,9)});
