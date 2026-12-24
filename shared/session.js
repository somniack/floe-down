// Runs a game as a menu backdrop, solo, host or guest, and hides which one from the game.
// A game supplies: id, makeWorld(mode), unpack(snapshot), inp, packIn(inp), readIn(array), botNames, menuBots, soloBots.
import {num,clamp,lerp,angLerp,ease} from './util.js';
import {makeNet} from './net.js';
import {Pads} from './pads.js';
export class Session{
 constructor(game,me,hooks){Object.assign(this,{game,me,hooks,net:makeNet(game.id+'-'),mode:'menu',W:null,link:null,code:'',meId:0,buf:[],offset:null,events:[],pred:null,lastEv:0,gen:0,seq:0,tv:false,pads:null,sentAt:0,acc:0,pids:new Map()});
  const tick=()=>{if(this.mode!=='menu')this.advance()};
  /* A worker timer keeps the host's game running while its tab is in the background. */
  try{const w=new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),16)'],{type:'text/javascript'})));w.onmessage=tick}catch{setInterval(tick,16)}
  addEventListener('pagehide',()=>this.link?.close())}
 get isHost(){return this.mode==='host'||this.mode==='solo'}
 get playing(){return this.mode!=='menu'}
 addBots(n){for(let j=0;j<n;j++){const nm=this.game.botNames.find(b=>!this.W.P.some(p=>p.nm===b));this.W.add({nm,co:Math.floor(Math.random()*8),ha:Math.floor(Math.random()*this.W.kinds),bot:1})}}
 dropBot(){const b=this.W.P.findLast(p=>p.bot);if(b)this.W.remove(b.id);return!!b}
 fresh(bots){this.W=this.game.makeWorld(this.mode);this.pids.clear();const inp=this.game.inp,p=this.tv?{}:this.W.add({...this.me,nm:this.me.nm||(this.mode==='host'?'Host':'You')});p.i=inp;p.n=inp.n;this.meId=p.id||0;this.addBots(bots);
  this.simAt=performance.now();this.acc=0;this.lastEv=0;this.events.length=0;this.pred=null;this.hooks.reset()}
 menu(msg){this.gen++;this.link?.close();this.link=null;this.tv=false;this.pads=null;this.mode='menu';this.fresh(this.game.menuBots);this.hooks.menu(msg||'')}
 solo(){this.gen++;this.mode='solo';this.fresh(this.game.soloBots);this.hooks.enter()}
 async host(){const g=++this.gen;this.hooks.busy('Opening your game…');const A='ABCDEFGHJKMNPQRSTUVWXYZ',code=Array.from({length:4},()=>A[Math.floor(Math.random()*A.length)]).join('');
  const who=pid=>this.W.P.find(q=>q.id===this.pids.get(pid));
  try{const l=await this.net.host(code,{
    join:(pid,h)=>{const o={nm:h.nm,co:h.co,ha:h.ha,k:h.k},p=this.W.add(o)||(this.dropBot()&&this.W.add(o));if(p){this.pids.set(pid,p.id);this.hooks.say(p.nm+' joined')}},
    input:(pid,i)=>{const p=who(pid);if(p&&Array.isArray(i)){const v=this.game.readIn(i);if(p.n<0)p.n=v.n;p.i=v}},
    leave:pid=>{const p=who(pid);this.pids.delete(pid);if(p){this.hooks.say(p.nm+' left');this.W.remove(p.id)}}});
   if(g!==this.gen)return l.close();this.link=l;this.code=code;this.mode='host';this.fresh(0);location.hash=code;this.hooks.enter()}
  catch(e){if(g===this.gen)this.hooks.busy(e.message||'Could not open a game. Try again.',1)}}
 /* A big screen: the game runs here with nobody playing on it, and phones are the controllers. Reloading keeps the same code if it can. */
 async hostTv(want=''){const g=++this.gen;this.hooks.busy('Opening the big screen…');const A='ABCDEFGHJKMNPQRSTUVWXYZ',net=this.hub||makeNet('floetv-');
  for(let n=0;n<4;n++){const code=n<2&&/^[A-Z]{4}$/.test(want)?want:Array.from({length:4},()=>A[Math.floor(Math.random()*A.length)]).join('');
   try{const l=await net.host(code,{join:(pid,h)=>this.pads?.join(pid,h),input:(pid,m)=>this.pads?.input(pid,m),leave:pid=>this.pads?.leave(pid)});
    if(g!==this.gen)return l.close();this.link=l;this.code=code;this.mode='host';this.tv=true;this.pads=new Pads(this,this.tvCfg);this.fresh(0);location.hash=code;this.hooks.enter();return l.start?.()}
   catch(e){if(g!==this.gen)return;if(e?.type!=='unavailable-id')return this.hooks.busy(e.message||'Could not open the big screen. Try again.',1);if(want)await new Promise(r=>setTimeout(r,1500))}}
  this.hooks.busy('Could not open the big screen. Try again.',1)}
 buzz(id,ms){this.pads?.buzz(id,ms)}
 async join(c){c=c.toUpperCase().replace(/[^A-Z]/g,'');if(c.length!==4)return this.hooks.busy('Codes are four letters.',1);
  const g=++this.gen;this.hooks.busy('Joining '+c+'…');this.buf=[];this.offset=null;this.pred=null;this.lastSnap=0;let up=false;
  try{const l=await this.net.join(c,{nm:this.me.nm||'Player',co:this.me.co,ha:this.me.ha,k:this.me.k},{snap:s=>{if(g===this.gen)this.gotSnap(s)},lost:()=>{if(up&&g===this.gen)this.menu('The host closed the game.')}});
   up=true;if(g!==this.gen)return l.close();this.link=l;this.code=c;this.mode='client';this.lastEv=this.buf.at(-1)?.E.at(-1)?.[0]||0;this.events.length=0;this.hooks.reset();location.hash=c;this.hooks.enter()}
  catch(e){if(g===this.gen)this.hooks.busy(e.message||'Could not join. Try again.',1)}}
 gotSnap(s){let u;try{if(s.q<=(this.buf.at(-1)?.q??0))return;u=this.game.unpack(s);u.q=s.q}catch{return}
  this.lastSnap=performance.now();const o=u.t-this.lastSnap/1000;this.offset=this.offset===null||Math.abs(o-this.offset)>1?o:lerp(this.offset,o,o>this.offset?.2:.03);
  this.buf.push(u);if(this.buf.length>30)this.buf.shift();this.meId=u.P.find(p=>p.k===this.me.k)?.id||0;if(this.mode==='client')this.collect(u.E)}
 collect(E){for(const e of E)if(e[0]>this.lastEv){this.lastEv=e[0];this.events.push(e)}}
 advance(){const now=performance.now();
  if(this.mode==='client'){if(this.link&&now-(this.inAt||0)>=33){const a=this.game.packIn(this.game.inp),s=''+a;if(s!==this.inWas||now-this.inAt>250){this.inWas=s;this.inAt=now;this.link.send(a)}}
   if(this.lastSnap&&now-this.lastSnap>8000)this.menu('Lost the connection to the host.');return}
  this.acc+=Math.min(.25,(now-this.simAt)/1000);this.simAt=now;this.pads?.tick();while(this.acc>=1/60){this.W.step(1/60);this.acc-=1/60}
  if(this.link&&now-this.sentAt>48){this.sentAt=now;if(this.pads)this.link.send(pid=>this.pads.news(pid));else{const s=this.W.snap(++this.seq);
   /* A world with secrets has priv(playerId): each guest gets only their own answer, as s.me. */
   this.link.send(this.W.priv?pid=>({...s,me:this.W.priv(this.pids.get(pid))}):s)}}
  if(this.playing||!document.hidden)this.collect(this.W.E)}
 /* Guests: the two snapshots around "100 ms ago", how far between them we are, and the newest. */
 window(){const b=this.buf,L=b.at(-1),t=performance.now()/1000+this.offset-.1;let A=b[0],B=L;for(let i=b.length-1;i>0;i--)if(b[i-1].t<=t){A=b[i-1];B=b[i];break}
  return{A,B,L,k:clamp((t-A.t)/(B.t-A.t||1),0,1.4)}}
 /* Guests: move our own piece at once, then ease onto the host's answer. step() may set pred.kick
    for sudden moves the host has not seen yet. s is the newest state from the host. */
 predict(s,dt,make,step,{far=3.5,rate=7,turn=0}={}){let p=this.pred;if(!p||Math.hypot(p.x-s.x,p.z-s.z)>far)p=this.pred={...make(s),x:s.x,z:s.z,vx:s.vx,vz:s.vz,h:s.h,free:0};
  let left=Math.min(dt,.1);while(left>0){const h=Math.min(left,1/60);step(p,h);left-=h}
  if(p.kick){p.free=.25;p.kick=0}p.free=Math.max(0,p.free-dt);
  const age=clamp(performance.now()/1000+this.offset-this.buf.at(-1).t,0,.15),r=ease(p.free>0?1.5:s.stun?16:rate,dt);
  p.x=lerp(p.x,s.x+s.vx*age,r);p.z=lerp(p.z,s.z+s.vz*age,r);p.vx=lerp(p.vx,s.vx,r);p.vz=lerp(p.vz,s.vz,r);if(turn)p.h=angLerp(p.h,s.h,ease(turn,dt));return p}
}
