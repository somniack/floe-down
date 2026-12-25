// Phones as controllers for a game on a big screen. This is the big screen's side: who is connected, who sits where, and what each phone shows.
// A phone sends {s:count,x,z,n:presses,h:held,m:presses of the second button,p:[turn,tile],a:[number,action,value]} and gets back what to show. No drawing in here.
// The game supplies tv: {name,opts,optLabel,go(),label(),view(player) => {act,ready,note,stats, act2,ready2,hot2 for a second button}}, and, when it needs them,
// board in the view, for games that are chosen and read instead of steered: {key:turn,pics:folder,open,sel:tile,tiles:[[name,label,used]],notes:[[heading,[[pic,pic,line,detail,share]]]],btn,off}.
// It replaces the stick and button. The choice arrives in put as pad.pick, and do(player,what,value) gets 'ready' and 'share'.
// aim(player,x,z) => the stick as the game wants it, and put(player,pad,dt) => the player's input. pad is {x,z,n,m,h,on,pick}; n and m are presses since last time.
import {num} from './util.js';
export const QUIET=1500,AWAY=8000,GONE=45000,GONE_LOBBY=15000,PHONES=16;
export class Pads{
 constructor(S,tv,clock=()=>performance.now()){Object.assign(this,{S,tv,clock,m:new Map(),q:0,n:0})}
 player(d){return d.id?this.S.W.P.find(p=>p.id===d.id&&p.pad===d.k):null}
 /* A phone that locked, reloaded or changed network keeps its seat: it is known by k, not by its connection. */
 join(pid,h){const k=String(h.k||pid).slice(0,16);let d;for(const[q,o]of this.m)if(o.k===k){d=o;this.m.delete(q)}if(!d&&this.m.size>=PHONES)return;
  d??={k,id:0,act:Number(h.act)||0,buzz:[0,0],no:++this.n,sat:0};Object.assign(d,{x:0,z:0,h:0,n:0,m:0,pick:null,seen:-1,seen2:0,seq:-1,on:true,at:this.clock(),sent:'',sentAt:0});this.m.set(pid,d);
  /* Someone the menu already knows sits straight down. */
  if(h.seat&&!this.player(d))this.run(d,'sit',h.seat,true)}
 leave(pid){const d=this.m.get(pid);if(d)Object.assign(d,{on:false,x:0,z:0,h:0})}
 input(pid,m){const d=this.m.get(pid);if(!d||!m||!(m.s>d.seq))return;d.seq=m.s;d.on=true;d.at=this.clock();d.x=num(m.x,-1,1);d.z=num(m.z,-1,1);d.h=m.h?1:0;d.n=num(m.n,0,1e9)|0;d.m=num(m.m,0,1e9)|0;d.pick=Array.isArray(m.p)?[num(m.p[0],0,1e9)|0,num(m.p[1],-1,99)|0]:null;/* What was pressed before we met does not count. */if(d.seen<0){d.seen=d.n;d.seen2=d.m}
  if(Array.isArray(m.a)&&m.a[0]>d.act&&m.a[0]<1e15){d.act=m.a[0];this.run(d,m.a[1],m.a[2])}}
 lead(){let b=null;for(const d of this.m.values())if(d.on&&this.player(d)&&(!b||d.sat<b.sat))b=d;return b}
 run(d,what,v,quiet){const{S}=this,W=S.W,p=this.player(d),lobby=W.ph==='lobby';
  if(what==='sit'&&v&&typeof v==='object'){const nm=String(v.nm||'').trim().slice(0,12)||'Player '+d.no,ha=num(v.ha,0,W.kinds-1)|0,co=num(v.co,0,7)|0;
   if(!p){const o={nm,co,ha},q=W.add(o)||(S.dropBot()&&W.add(o));if(!q)return;q.pad=d.k;q.n=q.i.n|0;d.id=q.id;d.sat=++this.n;if(!quiet)S.hooks.say(q.nm+' joined')}
   else{p.nm=nm;p.ha=ha;const o=W.P.find(q=>q!==p&&q.co===co);if(!o)p.co=co;else if(o.bot){o.co=p.co;p.co=co}}}
  else if(p&&(what==='ready'||what==='share'))this.tv.do?.(p,what,v);
  else if(p&&d===this.lead()){if(what==='go'){if(lobby&&W.P.length<2)S.addBots(3);this.tv.go()}else if(what==='menu')S.hub?.home();else if(what==='bot'&&lobby&&!this.tv.menu){if(v>0)S.addBots(1);else S.dropBot()}}}
 buzz(id,ms){for(const d of this.m.values())if(d.id===id)d.buzz=[d.buzz[0]+1,ms]}
 /* Before each step: turn every phone's stick into its player's input, and let go of phones that went away. */
 tick(){const now=this.clock(),W=this.S.W,dt=Math.min(.1,(now-(this.was??now))/1000);this.was=now;for(const[pid,d]of this.m){const p=this.player(d),idle=now-d.at;if(idle>QUIET)d.x=d.z=d.h=0;if(idle>AWAY)d.on=false;
   if(!d.on&&idle>(p&&W.ph!=='lobby'?GONE:GONE_LOBBY)){this.m.delete(pid);if(p){this.S.hooks.say(p.nm+' left');W.remove(p.id)}continue}
   const met=d.seen>=0,n=met?Math.max(0,d.n-d.seen):0,m=met?Math.max(0,d.m-d.seen2):0;if(met){d.seen=d.n;d.seen2=d.m}
   if(p){const[x,z]=!d.x&&!d.z?[0,0]:this.tv.aim?this.tv.aim(p,d.x,d.z):[d.x,d.z];p.i=this.tv.put?this.tv.put(p,{x,z,n,m,h:d.h,on:d.on&&idle<=QUIET,pick:d.pick},dt):{x,z,n:(p.i.n|0)+n}}}}
 show(d){const W=this.S.W,p=this.player(d),L=this.lead(),l=L&&this.player(L),tv=this.tv;
  return{g:tv.name,opts:tv.opts,ol:tv.optLabel,used:W.P.filter(q=>!q.bot&&q!==p).map(q=>q.co),full:!p&&W.P.length>=8&&!W.P.some(q=>q.bot),ph:W.ph,go:tv.label(),lead:L===d,who:l?.nm||'',hub:this.S.hub?1:0,bots:tv.menu?-1:W.P.filter(q=>q.bot).length,n:W.P.length,ack:d.act,buzz:d.buzz,me:p?{nm:p.nm,co:p.co,ha:p.ha,score:p.score,...tv.view(p)}:null}}
 /* What to send one phone now, or null when it already knows. */
 news(pid){const d=this.m.get(pid);if(!d)return null;const v=this.show(d),s=JSON.stringify(v),now=this.clock();if(s===d.sent&&now-d.sentAt<500)return null;d.sent=s;d.sentAt=now;return{...v,q:++this.q}}
}
