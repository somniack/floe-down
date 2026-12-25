// Plays Boom Service with pretend phones, without a network. Run: node tools/check-pads.mjs
import {Pads,AWAY,GONE,GONE_LOBBY} from '../shared/pads.js';
import {World} from '../boom-service/world.js';
let now=0;const ok=(c,m)=>{if(!c)throw Error(m)},W=new World(),log=[];
const S={W,hooks:{say:t=>log.push(t)},addBots(n){while(n--)W.add({nm:'Bot',co:0,bot:1})},dropBot(){const b=W.P.findLast(p=>p.bot);if(b)W.remove(b.id);return!!b}};
const tv={name:'Boom Service',opts:['Pug','Cat','Bunny','Frog'],optLabel:'Animal',aim:(p,x,z)=>[x,z],go(){W.ph==='lobby'?W.start():W.next()},label:()=>'Start',view:()=>({act:'Serve',ready:true,note:'',stats:[]})};
const P=new Pads(S,tv,()=>now),q={},send=(id,m)=>P.input(id,{s:q[id]=(q[id]||0)+1,x:0,z:0,n:0,...m});let act=1;
const run=(s,f)=>{for(let i=0;i<s*60;i++){now+=1000/60;f?.();P.tick();W.step(1/60)}};
P.join('a',{k:'ka'});P.join('b',{k:'kb'});ok(P.news('a').me===null,'not seated yet');ok(P.news('a')===null,'says nothing twice');
send('b',{a:[act,'go']});ok(W.ph==='lobby','someone without a seat started the game');
P.join('early',{k:'ke'});send('a',{a:[++act,'sit',{nm:'Ana',co:2,ha:1}]});send('b',{a:[++act,'sit',{nm:'Ben',co:2,ha:9}]});send('early',{a:[1,'sit',{nm:'Late',co:0,ha:0}]});ok(P.lead().k==='ka','first to sit leads');W.remove(W.P[2].id);P.m.delete('early');ok(W.P.length===2,'seats');ok(W.P[0].co===2&&W.P[1].co!==2&&W.P[1].ha===3,'colours and limits');
let v=P.news('a');ok(v.lead&&v.me.nm==='Ana'&&!P.news('b').lead,'leader');ok(v.ack===2,'ack');
send('b',{a:[++act,'go']});ok(W.ph==='lobby','only the leader starts');send('a',{a:[++act,'bot',1]});send('a',{a:[act,'bot',1]});ok(W.P.length===3,'a repeated request counts once');
for(let i=0;i<7;i++){P.join('x'+i,{k:'kx'+i});send('x'+i,{a:[++act,'sit',{nm:'X'+i,co:i,ha:0}]})}ok(W.P.length===8&&!W.P.some(p=>p.bot),'phones replace bots');ok(P.show(P.m.get('x6')).full,'full');
send('a',{a:[++act,'go']});ok(W.ph==='count','start');const alive=()=>{for(const id of P.m.keys())send(id,{})};run(4,alive);ok(W.ph==='play','play');
const a=W.P[0],x0=a.x;W.C.fill(0);W.safe=1;for(const p of W.P)p.safe=99;run(.5,()=>{alive();send('a',{x:a.x<6?1:-1})});ok(Math.abs(a.x-x0)>.5,'stick moves');
const b0=W.B.length;send('a',{n:1});run(.05);ok(W.B.length===b0+1,'button');send('a',{n:1});run(.05);ok(W.B.length===b0+1,'one press is one press');
P.input('a',{s:1,x:1,z:0,n:5});ok(P.m.get('a').n===1,'late messages are ignored');P.input('a',{s:'x',x:NaN,z:1e9,n:-4});P.input('a',null);P.input('nobody',{s:1});
/* A phone that drops keeps its seat, and comes back on a new connection. */
P.leave('a');run(5,()=>{for(const id of P.m.keys())if(id!=='a')send(id,{})});ok(W.P.includes(a),'kept');ok(P.lead().k==='kb','next leader');P.join('a2',{k:'ka'});ok(P.m.size===9&&P.player(P.m.get('a2'))===a&&P.lead().k==='ka','came back');
const n1=W.B.filter(b=>b.o===a.id).length;send('a2',{n:7});run(.05);ok(W.B.filter(b=>b.o===a.id).length<=n1,'coming back is not a press');
P.join('t',{k:'thief'});ok(!P.show(P.m.get('t')).me,'no seat for strangers');
run((AWAY+GONE)/1000+2,()=>send('b',{}));ok(W.P.length===1&&W.P[0].nm==='Ben','silent phones leave in the end '+W.P.map(p=>p.nm));
const size=JSON.stringify(P.news('b')||P.show(P.m.get('b'))).length;ok(size<900,'message size '+size);console.log('phones: ok, message about '+size+' bytes');
/* A board game: a choice arrives whole, survives a lost message, and only seated phones can act. */
{const did=[],W=new World(),S={W,hooks:{say(){}},addBots(){},dropBot:()=>false};let got=null;const P=new Pads(S,{name:'B',opts:[],go(){},label:()=>'',view:()=>({}),put(p,k){got=k.pick;return p.i},do:(p,...a)=>did.push([p.nm,...a].join())},()=>now);
 P.join('a',{k:'a'});P.input('a',{s:1,a:[1,'share',3]});ok(!did.length,'no seat, no say');P.input('a',{s:2,a:[2,'sit',{nm:'Ana',co:1}]});P.input('a',{s:3,p:[7,4]});P.tick();ok(''+got==='7,4','pick');P.input('a',{s:4,p:['x',1e9]});P.tick();ok(got[0]===0&&got[1]===99,'pick limits '+got);P.input('a',{s:5});P.tick();ok(got===null,'no pick');
 P.input('a',{s:6,a:[3,'ready']});P.input('a',{s:7,a:[3,'ready']});P.input('a',{s:8,a:[4,'share',5]});ok(did.join('|')==='Ana,ready,|Ana,share,5','requests '+did.join('|'));console.log('boards: ok')}
