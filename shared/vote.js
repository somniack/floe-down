// The menu's rules, with no drawing. It looks like a game's world, so shared/pads.js can seat phones in it.
// Everyone has a counter lying on one of the games. The stick moves it, the button votes, and the button again takes the vote back.
import {BaseWorld} from './world.js';
export const WAIT=30,SOON=3,DRAW=2.4;
export class Wall extends BaseWorld{
 constructor(n,cols=4,rnd=Math.random){super(1);Object.assign(this,{n,cols,rnd,ph:'lobby',left:null,soon:null,pt:0,tied:[],pick:-1})}
 add(o){const p=this.seat(o);if(!p)return null;Object.assign(p,{i:{n:0},n:0,at:0,on:false,away:false,moved:false,dir:0,wait:0});/* Start on the game with the fewest counters, so they do not pile up. */
  const c=this.count(()=>true);p.at=c.indexOf(Math.min(...c));this.P.push(p);this.ev('j',p.id);return p}
 count(f){const c=Array(this.n).fill(0);for(const p of this.P)if(f(p))c[p.at]++;return c}
 go(at,dir){const c=this.cols,x=at%c;if(dir===1)return x<c-1&&at+1<this.n?at+1:at;if(dir===-1)return x?at-1:at;if(dir<0)return at-c>=0?at-c:at;
  return at+c<this.n?at+c:Math.floor(at/c)<Math.floor((this.n-1)/c)?this.n-1:at}
 /* pad: {x,z,n:presses,on:phone is there} */
 drive(p,k,dt){p.away=!k.on;if(this.ph!=='lobby')return;
  if(k.n&1){p.on=!p.on;p.moved=true;this.ev(p.on?'v':'u',p.id)}
  const m=Math.hypot(k.x,k.z),d=m<.45?0:Math.abs(k.x)>Math.abs(k.z)?Math.sign(k.x):Math.sign(k.z)*this.cols;
  if(!d||p.on){p.dir=0;return}const same=d===p.dir;p.wait-=dt;if(same&&p.wait>0)return;p.wait=same?.2:.4;p.dir=d;const to=this.go(p.at,d);if(to!==p.at){p.at=to;p.moved=true;this.ev('m',p.id)}}
 /* Seconds until the choice is made, or null while nobody has voted. */
 get clock(){return this.left===null?null:Math.max(0,Math.min(this.left,this.soon??1/0))}
 step(dt){this.t+=dt;this.trimEvents();
  if(this.ph==='lobby'){const here=this.P.filter(p=>!p.away),votes=this.P.some(p=>p.on);if(!votes||!here.length){this.left=this.soon=null;return}
   this.left=(this.left??WAIT)-dt;this.soon=here.every(p=>p.on)?(this.soon??SOON)-dt:null;if(this.clock>0)return;
   const c=this.count(p=>p.on),top=Math.max(...c);this.tied=c.flatMap((v,i)=>v===top?[i]:[]);this.pick=this.tied[Math.floor(this.rnd()*this.tied.length)];
   if(this.tied.length>1){this.ph='draw';this.pt=DRAW;this.ev('t')}else this.choose(this.pick)}
  else if(this.ph==='draw'&&(this.pt-=dt)<=0)this.choose(this.pick)}
 choose(i){this.pick=i;this.ph='go';this.ev('g',i)}
 /* During a draw the light hops between the tied games, slows down, and stops on the winner. */
 get lit(){if(this.ph==='go')return this.pick;if(this.ph!=='draw')return -1;const n=this.tied.length,k=this.tied.indexOf(this.pick),back=Math.floor(14*(Math.max(0,this.pt-.5)/DRAW)**1.6);return this.tied[((k-back)%n+n)%n]}
}
