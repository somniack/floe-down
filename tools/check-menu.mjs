// Plays the TV menu with pretend phones: voting, ties, and carrying players into a game and back. Run: node tools/check-menu.mjs
import {existsSync} from 'node:fs';
import {Wall,WAIT,SOON,DRAW} from '../shared/vote.js';
import {Hub} from '../shared/hub.js';
import {Pads} from '../shared/pads.js';
import {World} from '../boom-service/world.js';
import {World as Kung} from '../kung-food/world.js';
import {GAMES} from '../shared/games.js';
const ok=(c,m)=>{if(!c)throw Error(m)},D=1/60;
const L=GAMES.filter(g=>g.tv);for(const g of L)for(const x of['mp4','jpg'])ok(existsSync(new URL(`../tv/clips/${g.id}.${x}`,import.meta.url)),'no clip for '+g.id);
/* Moving: seven games in rows of four. */
{const w=new Wall(7);const p=w.add({nm:'A',co:0});const go=(x,z)=>{w.drive(p,{x,z,n:0,on:true},D);w.drive(p,{x:0,z:0,n:0,on:true},D);return p.at};
 ok(p.at===0&&go(-1,0)===0&&go(0,-1)===0,'edges');ok(go(1,0)===1&&go(1,0)===2&&go(1,0)===3&&go(1,0)===3,'right');ok(go(0,1)===6,'down past the end lands on the last game');ok(go(1,0)===6&&go(0,-1)===2,'up');
 let n=0,at=p.at;for(let i=0;i<30;i++){w.drive(p,{x:-1,z:0,n:0,on:true},D);if(p.at!==at){n++;at=p.at}}ok(n===2,'holding the stick repeats, '+n);
 w.drive(p,{x:0,z:0,n:1,on:true},D);ok(p.on,'vote');w.drive(p,{x:1,z:0,n:0,on:true},D);ok(p.at===0,'a vote stays put');w.drive(p,{x:0,z:0,n:1,on:true},D);ok(!p.on,'take it back');
 const q=w.add({nm:'B',co:0});ok(q.at!==p.at&&q.co!==p.co,'new counters spread out')}
/* Counting. votes: which game each player votes for, or null. Returns [seconds, pick, tied]. */
const poll=(votes,rnd=Math.random,away=[])=>{const w=new Wall(7,4,rnd);votes.forEach((v,i)=>{const p=w.add({nm:'P'+i,co:i});if(v!==null){p.at=v;p.on=true}if(away.includes(i))p.away=true});let t=0;while(w.ph!=='go'&&t<99){w.step(D);t+=D;if(w.ph==='draw')ok(w.tied.includes(w.lit),'light stays on the tied games');}return[t,w.pick,w.tied,w.lit]};
{let r=poll([3,3,1]);ok(r[1]===3&&Math.abs(r[0]-SOON)<.1,'all in is quick');r=poll([2,null]);ok(r[1]===2&&Math.abs(r[0]-WAIT)<.1,'a slow voter does not block');r=poll([5,null],undefined,[1]);ok(r[0]<SOON+.1,'a missing phone does not block');ok(poll([null,null])[0]>90,'no votes, no game');
 const c={};for(let i=0;i<3000;i++){const r=poll([1,4,4,1,2]);c[r[1]]=(c[r[1]]||0)+1;ok(r[3]===r[1],'light ends on the winner');if(i<1)ok(Math.abs(r[0]-SOON-DRAW)<.1,'draw length')}ok(!c[2]&&c[1]>1350&&c[4]>1350,'ties are fair '+JSON.stringify(c))}
/* Handover, with real seats. */
let now=0,cb,out={};const net={async host(_,c){cb=c;return{send:f=>{for(const id of ids)if((out[id]=f(id)||out[id])&&0);},close(){}}}},ids=[],hub=new Hub(net,()=>now);await hub.open('TEST');
const room=async(W,tv)=>{const S={W,hub:tv.menu?undefined:hub,hooks:{say(){}},addBots(n){while(n--)W.add({nm:'Bot',co:0,bot:1})},dropBot(){const b=W.P.findLast(p=>p.bot);if(b)W.remove(b.id);return!!b}};const P=S.pads=new Pads(S,tv,()=>now),l=await hub.host('',{join:(a,h)=>P.join(a,h),input:(a,m)=>P.input(a,m),leave:a=>P.leave(a)});l.start();return{S,P,l,W}};
const Tm={menu:true,name:'',opts:[],go(){},label:()=>'',view:()=>({score:null})},T=n=>({name:n,opts:['a','b','c','d'],go(){},label:()=>'Start game',view:()=>({act:'x',ready:true,stats:[]})});
const s={},send=(id,m={})=>cb.input(id,{s:s[id]=(s[id]||0)+1,x:0,z:0,n:0,h:0,m:0,...m});let a=0,homes=0;hub.home=()=>homes++;
let M=await room(new Wall(7),Tm);for(const id of['a','b','c']){ids.push(id);cb.join(id,{k:'k'+id})}
send('b',{a:[++a,'sit',{nm:'Ben',co:2}]});send('a',{a:[++a,'sit',{nm:'Ana',co:4}]});ok(M.W.P.map(p=>p.nm).join()==='Ben,Ana','menu seats');M.l.send(i=>M.P.news(i));const q0=out.b.q;ok(out.b.bots===-1&&out.b.me.score===null&&!out.b.hub,'menu view');
/* Sitting down is not a press, even before the phone has spoken. */
M=await room(new Wall(7),{...Tm,put(p,k){M.W.drive(p,k,D);return p.i}});now+=16;M.P.tick();now+=16;send('a',{n:4});send('b',{n:9});M.P.tick();ok(!M.W.P.some(p=>p.on),'phantom vote');send('a',{n:5});M.P.tick();ok(M.W.P.find(p=>p.nm==='Ana').on,'a real vote');
hub.game='boomservice';let G=await room(new World(),T('Boom'));ok(G.W.P.map(p=>p.nm+p.co).join()==='Ben2,Ana4','seated in the game without asking');ok(G.P.lead().k==='kb','the first to arrive leads');G.l.send(i=>G.P.news(i));ok(out.b.q>q0&&out.b.hub===1&&out.b.lead&&out.c.me===null,'numbers keep rising');M.l.send(()=>({bad:1}));ok(!out.b.bad,'the old room is quiet');
send('c',{a:[++a,'sit',{nm:'Cy',co:1,ha:3}]});ok(G.W.P.length===3,'late joiner');send('b',{a:[++a,'sit',{nm:'Ben',co:2,ha:2}]});send('c',{a:[++a,'menu']});ok(!homes,'only the leader leaves');send('b',{a:[++a,'menu']});send('b',{a:[a,'menu']});ok(homes===1,'leader leaves once');
/* Ana's phone is asleep during the change, then wakes up. */
now+=9000;send('b');send('c');hub.game='kungfood';G=await room(new Kung(),T('Kung'));ok(G.W.P.map(p=>p.nm).join()==='Ben,Cy','asleep: not seated');send('b',{a:[a-1,'menu']});ok(homes===1,'an old request is not repeated');send('a');ok(G.W.P.at(-1).nm==='Ana','awake: seated again');
hub.game='boomservice';G=await room(new World(),T('Boom'));ok(G.W.P.find(p=>p.nm==='Ben').ha===2&&G.W.P.find(p=>p.nm==='Cy').ha===3,'looks are remembered for each game');
cb.join('a2',{k:'ka'});ok(G.P.m.size===3&&G.W.P.length===3,'reconnecting keeps the seat');cb.input('zz',{s:1});cb.input('a2',null);send('b',{a:[1e14,'sit',null]});
console.log('menu: ok, '+L.length+' games');
