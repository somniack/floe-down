// The big screen's own furniture: a button on the menu, and a card with the QR code that phones scan.
// Open a game with ?tv to go straight there. ?phone=address points the code at a different copy of the phone page.
import {$,COLS} from './util.js';
import {audio} from './audio.js';
import {ROOT} from './games.js';
import {el} from './shell.js';
const q=new URLSearchParams(location.search),had=location.hash.slice(1).toUpperCase(),base=q.get('phone')||ROOT+'phone/';
let lib;const load=()=>lib??=new Promise((ok,no)=>{const s=el('script',{src:'https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js'});s.onload=()=>ok(window.qrcode);s.onerror=()=>{lib=null;no()};document.head.append(s)});
async function draw(c,text){const make=await load(),r=make(0,'M');r.addData(text);r.make();const n=r.getModuleCount(),k=8,m=3;c.width=c.height=(n+m*2)*k;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.fillStyle='#000';for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(r.isDark(i,j))x.fillRect((j+m)*k,(i+m)*k,k,k)}
export function initTv(S,tv){S.tvCfg=tv;const b=el('button',{type:'button',textContent:'Play on a TV'}),solo=$('solo'),duo=el('div',{className:'duo'});solo.before(duo);duo.append(solo,b);b.onclick=()=>{audio();S.hostTv()};
 const pic=el('canvas',{ariaLabel:'QR code to join'}),code=el('b'),who=el('ul'),line=el('p'),card=el('div',{id:'tv',hidden:true},pic,el('div',{},el('h2',{textContent:'Scan to play'}),el('p',{id:'tvurl'}),code,who,line));$('hud').append(card);$('tvurl').textContent=base.replace(/^https?:\/\/|\/$/g,'')+', code';let was='',key='';
 /* Keep the big screen awake while a game is up. */
 let lock=null;const wake=async()=>{try{if(S.tv&&!document.hidden&&(!lock||lock.released))lock=await navigator.wakeLock.request('screen')}catch{}};document.addEventListener('visibilitychange',wake);
 if(q.has('tv'))setTimeout(()=>S.hostTv(had)); // After the game has shown its menu.
 return{update(open){document.body.classList.toggle('tv',S.tv);card.hidden=!S.tv;if(!S.tv){was='';return}card.classList.toggle('small',!open);
  if(S.code!==was){was=S.code;code.textContent=S.code;wake();draw(pic,base+'#'+S.code).catch(()=>pic.remove())}
  const L=S.pads.lead(),l=L&&S.pads.player(L),P=S.W.P.map(p=>[p.nm,p.co,p.bot?1:0]),k=JSON.stringify([P,l?.nm,S.W.ph]);if(k===key)return;key=k;
  who.replaceChildren(...P.map(([nm,co,bot])=>{const i=el('i');i.style.setProperty('--k',COLS[co]);return el('li',{className:bot?'bot':''},i,nm)}));
  line.textContent=l?`${l.nm}, press “${S.tvCfg.label()}” on your phone when everyone is in.`:'Point your phone’s camera at the code. The first one in starts the game.'}}}
