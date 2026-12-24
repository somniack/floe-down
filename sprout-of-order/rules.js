// The growing puzzle: eight things, eight turns, and who helps or hurts whom. No players in here.
export const N=8,MAX=5,FULL=N*MAX;
/* Names of the five stages, small to grown. */
export const ITEMS=[{nm:'Tree',st:['Sprout','Sapling','Young tree','Fruit tree','Treehouse']},{nm:'Cloud',st:['Wisp','Fluffy cloud','Rain cloud','Storm cloud','Rainbow']},
 {nm:'Pond',st:['Puddle','Little pond','Lily pond','Fish pond','Whale']},{nm:'Egg',st:['Egg','Cracked egg','Chick','Little dragon','Dragon']},{nm:'House',st:['Tent','Hut','Cottage','Tower','Castle']},
 {nm:'Rock',st:['Pebble','Boulder','Hill','Snowy peak','Volcano']},{nm:'Flowers',st:['Seedlings','Daisies','Tulips','Flower bed','Giant sunflower']},{nm:'Engine',st:['Cog','Motor','Steam engine','Rocket frame','Rocket']}];
/* HELP[b][a]: how a helps b. */
const HELP=[{1:'rains on the tree',2:'waters the roots',4:'sends out someone to prune',5:'feeds the soil',6:'bring the bees'},
 {0:'breathes out mist',2:'steams up into the sky',5:'puffs up warm air',7:'blows out steam'},
 {0:'keeps the water cool',1:'fills it with rain',5:'sends down a stream',7:'pumps in water'},
 {0:'makes a cosy nest',4:'keeps it warm',5:'heats the ground',6:'drop tasty seeds',7:'works as an incubator'},
 {0:'gives timber',2:'supplies fish suppers',5:'gives stone',6:'give thatch for the roof',7:'works the crane'},
 {0:'pushes it up with its roots',1:'covers it in snow',3:'warms it from inside',7:'drills down deep'},
 {0:'drops leaf mulch',1:'gives a gentle shower',2:'waters the beds',3:'leaves some fertiliser',4:'sends out a gardener'},
 {0:'gives rubber for the hoses',1:'charges it with lightning',2:'cools it down',3:'welds the seams',4:'sends over an engineer',5:'gives iron ore'}];
/* [who, at which stage, victim, what happens]. Nothing that hurts can itself be hurt, so nothing loops. */
const HARM=[[3,3,6,'pecks up the flowers'],[3,4,4,'sets fire to the house'],[5,2,6,'rolls over the flowers'],[5,5,0,'scorches the tree'],[5,4,2,'buries the pond'],[1,3,4,'washes away the house'],[1,4,0,'strikes the tree'],[7,3,0,'chokes the tree with smoke'],[7,4,2,'drinks the pond dry']];
const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
/* An island's rules. need[i][l]=[helper,level]: i only gets past level l once the helper is that grown.
   harm[a]=[[level,victim,safe]]: when a reaches that level, a victim below the safe level falls back to 1. */
export function makeRules(seed,hard){const r=rng(seed*3+hard+1),R=n=>Math.floor(r()*n),need=[],harm=Array.from({length:N},()=>[]),list=[],pairs=new Set();
 for(const[a,at,b,tx]of[...HARM].sort((x,y)=>x[0]*9+x[1]-y[0]*9-y[1]).map(h=>[r(),h]).sort((x,y)=>x[0]-y[0]).map(h=>h[1]).slice(0,hard+2)){if(pairs.has(a*8+b))continue;const safe=3+R(2);pairs.add(a*8+b);harm[a].push([at,b,safe]);list.push({k:1,a,at,b,to:safe,tx})}
 for(let i=0;i<N;i++){need[i]=[0,0,0,0,0,0];const H=Object.keys(HELP[i]).map(Number).filter(a=>!pairs.has(a*8+i)),q=Math.min(H.length,1+R(4)),L=[1,2,3,4];for(let j=0;j<q;j++){const a=H.splice(R(H.length),1)[0],l=L.splice(R(L.length),1)[0],at=2+R(l>2?4:3);need[i][l]=[a,at];list.push({k:0,a,at,b:i,to:l+1,tx:HELP[i][a]})}}
 return{need,harm,list}}
/* Play one turn: plant x, then everything grows. lv is changed. log gets [kind,item,other,new level]:
   0 planted, 1 helped by other, 2 grew alone, 3 hurt by other. */
export function turn(rl,lv,x,log){const{need,harm}=rl;let hurt=0;const set=(i,k,a)=>{lv[i]++;log?.push([k,i,a,lv[i]]);for(const h of harm[i])if(h[0]===lv[i]&&lv[h[1]]>1&&lv[h[1]]<h[2]){lv[h[1]]=1;hurt|=1<<h[1];log?.push([3,h[1],i,1])}};
 const chain=()=>{for(let go=1;go;){go=0;for(let i=0;i<N;i++){const l=lv[i];if(!l||l>=MAX||hurt>>i&1)continue;const n=need[i][l];if(n&&lv[n[0]]>=n[1]){set(i,1,n[0]);go=1}}}};
 const old=[];for(let i=0;i<N;i++)if(lv[i])old.push(i);set(x,0,x);chain();
 for(const i of old)if(lv[i]<MAX&&!(hurt>>i&1)&&!need[i][lv[i]])set(i,2,i);chain()}
/* Who is item i waiting for, or -1. */
export const waiting=(rl,lv,i)=>{const n=lv[i]&&lv[i]<MAX&&rl.need[i][lv[i]];return n&&lv[n[0]]<n[1]?n[0]:-1};
export const total=lv=>lv.reduce((a,b)=>a+b,0);
/* Every perfect order, by trying them all. Used by the tools, not during play. */
export function solve(rl,most=1e9){const out=[],go=(lv,o)=>{if(o.length===N){if(total(lv)===FULL)out.push(o.join(''));return}for(let x=0;x<N&&out.length<most;x++)if(!lv[x]){const l=lv.slice();turn(rl,l,x);go(l,[...o,x])}};go(Array(N).fill(0),[]);return out}
/* When each thing in a turn's log happens, in seconds. Lone growers all go together. */
const LEN=[.95,.8,0,1.15];
export function plan(log){let t=0,solo=0;const at=log.map(e=>{if(e[0]===2){if(!solo){solo=1;t+=.1}else t-=.7;const r=t;t+=.7;return r}solo=0;const r=t;t+=LEN[e[0]];return r});const f=Math.min(1,5.8/t);return{at:at.map(a=>a*f),len:t*f+.35}}
