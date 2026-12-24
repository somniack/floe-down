// Browser-to-browser play over WebRTC. PeerJS only introduces the players.
//   host(code,{join,input,leave}) -> {send(snapshot, or peer id => snapshot),close()}
//   join(code,hello,{snap,lost})  -> {send(input),close()}
const within=(p,ms,m)=>Promise.race([p,new Promise((_,r)=>setTimeout(()=>r(new Error(m)),ms))]);
const NOONE='No game has that code. Check it with your host.',FAR='Could not reach the host. Try another network.';
let lib;
const load=()=>lib??=new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js';s.onload=ok;
 s.onerror=()=>{lib=null;no(new Error('Could not load the connection library. Check your internet.'))};document.head.append(s)});
async function open(id){await load();const p=id?new Peer(id):new Peer();
 try{await within(new Promise((ok,no)=>{p.on('open',ok);p.on('error',no)}),12000,'The matchmaking server did not answer. Try again.')}catch(e){p.destroy();throw e}return p}
export const makeNet=prefix=>({
 async host(code,cb){const p=await open(prefix+code),cs=new Map();
  p.on('connection',c=>{const bye=()=>{if(cs.get(c.peer)===c){cs.delete(c.peer);cb.leave(c.peer)}};
   c.on('data',m=>{if(!m||typeof m!=='object')return;if(m.j&&!cs.has(c.peer)){cs.set(c.peer,c);cb.join(c.peer,m)}else if(m.i)cb.input(c.peer,m.i)});
   c.on('close',bye);c.on('error',bye);c.on('iceStateChanged',s=>{if(s==='failed'||s==='closed')bye()})});
  p.on('disconnected',()=>{if(!p.destroyed)setTimeout(()=>{try{p.reconnect()}catch{}},1500)});
  return{send(s){for(const[pid,c]of cs)if(c.open&&(c.dataChannel?.bufferedAmount||0)<30000){const m=typeof s==='function'?s(pid):s;if(m)c.send(m)}},close:()=>p.destroy()}},
 async join(code,hello,cb){const p=await open(),c=p.connect(prefix+code,{serialization:'json',reliable:false});
  const got=new Promise((ok,no)=>{c.on('open',()=>c.send({j:1,...hello}));c.on('data',s=>{cb.snap(s);ok()});p.on('error',e=>no(new Error(e.type==='peer-unavailable'?NOONE:FAR)))});
  try{await within(got,15000,FAR)}catch(e){p.destroy();throw e}
  c.on('close',cb.lost);return{send(i){if(c.open)c.send({i})},close:()=>p.destroy()}}});
