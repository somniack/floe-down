// Base for a host-run simulation: seats, colours and short-lived events.
import {MAXP,num} from './util.js';
export class BaseWorld{
 constructor(kinds=4){this.kinds=kinds;this.t=0;this.P=[];this.E=[];this.eid=1;this.uid=1}
 /* Events ride along in every snapshot for a moment, so a dropped packet loses nothing. */
 ev(...a){const e=[this.eid++,...a.map(v=>typeof v==='number'?Math.round(v*100)/100:v)];e.t=this.t;this.E.push(e)}
 trimEvents(){this.E=this.E.filter(e=>this.t-e.t<.7).slice(-22)}
 /* The part of a player that every game has, or null when the game is full. */
 seat(o){if(this.P.length>=MAXP)return null;let id=1;while(this.P.some(p=>p.id===id))id++;
  let co=num(o.co,0,7)|0;while(this.P.some(p=>p.co===co))co=(co+1)%8;
  return{id,k:String(o.k||'').slice(0,9),nm:String(o.nm||'Player').slice(0,12),co,ha:num(o.ha,0,this.kinds-1)|0,bot:!!o.bot,score:0}}
 remove(id){this.P=this.P.filter(p=>p.id!==id)}
}
