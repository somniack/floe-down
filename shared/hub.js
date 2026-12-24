// Keeps the phones connected while the menu and the games take turns on the big screen, and remembers who is holding each one.
// The menu page makes one and puts it on window.floeHub. A game inside that page finds it there and uses host() as if it were a network.
const QUIET=5000;
export class Hub{
 constructor(net,clock=()=>performance.now()){Object.assign(this,{net,clock,link:null,code:'',cur:null,game:'',live:new Map(),ids:new Map(),q:0,no:0,home:()=>{}})}
 async open(code){this.link=await this.net.host(code,{join:(pid,h)=>this.join(pid,h),input:(pid,m)=>this.input(pid,m),leave:pid=>{this.live.delete(pid);this.cur?.leave(pid)}});this.code=code}
 who(k){let d=this.ids.get(k);if(!d)this.ids.set(k,d={k,act:0,seat:null,looks:{}});return d}
 join(pid,h){const k=String(h.k||pid).slice(0,16);for(const[q,o]of this.live)if(o.k===k)this.live.delete(q);const o={k,at:this.clock(),room:null};this.live.set(pid,o);this.enter(pid,o)}
 enter(pid,o){if(!this.cur)return;o.room=this.cur;const d=this.who(o.k);this.cur.join(pid,{k:o.k,act:d.act,...d.seat?{seat:{...d.seat,ha:d.looks[this.game]??d.no%4}}:{}})}
 input(pid,m){const o=this.live.get(pid);if(!o||!m)return;o.at=this.clock();if(o.room!==this.cur)this.enter(pid,o);const d=this.who(o.k),a=m.a;
  if(Array.isArray(a)&&a[0]>d.act&&a[0]<1e15){d.act=a[0];if(a[1]==='sit'&&a[2]&&typeof a[2]==='object'){d.no||=++this.no;d.seat={nm:String(a[2].nm||'').trim().slice(0,12)||'Player '+d.no,co:a[2].co};d.looks[this.game]=a[2].ha}}
  this.cur?.input(pid,m)}
 /* Hands the phones to whoever calls start(). People keep the order they arrived in, so the same person stays in charge. */
 async host(_,cb){const room={...cb};return{start:()=>{this.cur=room;const now=this.clock();for(const[pid,o]of[...this.live].sort((a,b)=>(this.who(a[1].k).no||1e9)-(this.who(b[1].k).no||1e9)))if(now-o.at<QUIET)this.enter(pid,o)},
  /* Numbers must keep rising across games, or phones would think a new game's messages were old ones. */
  send:f=>{if(this.cur===room)this.link?.send(pid=>{const m=f(pid);return m?{...m,q:++this.q}:null})},
  close:()=>{if(this.cur===room)this.cur=null}}}
 /* How long since any phone said anything. */
 get idle(){let t=1/0;for(const o of this.live.values())t=Math.min(t,this.clock()-o.at);return t}
}
