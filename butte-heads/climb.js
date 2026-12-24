// Butte Heads: the towers, and how a goat moves on one. Used by the host and by guests moving their own goat early.
// The tower's face is unrolled flat: x runs round it (and never wraps, so x can pass C), z is height.
export const RG=8,C=Math.PI*2*RG,H=84,RUN=7.6,JUMP=14.6,GRAV=32,SPRING=23,CHILI=27,DASH=.2,DASH_V=16,DASH_CD=1,SHAKE=.55,GONE=4;
const{abs,min,max,sin,cos,round,PI,sign,exp}=Math,rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
/* Shortest way round from b to a. */
export const gap=(a,b)=>{const d=a-b;return d-C*round(d/C)};
/* Ledge kinds: 0 rock, 1 crumbles, 2 drum that throws you up, 3 ice, 4 slides from side to side. */
export const BUTTES=[{nm:'Butte Camp',mix:[.88,0,.12,0,0]},{nm:'Cute Butte',mix:[.45,.3,.25,0,0]},{nm:'Cool Butte',mix:[.2,.12,.1,.58,0]},{nm:'Kick Butte',mix:[.36,.2,.14,0,.3]}];
export function build(bi,seed){const r=rng(seed*7+bi+1),B=BUTTES[bi],L=[{id:0,x:0,z:0,w:C+9,k:0,a:0}],I=[],kind=()=>{let u=r();for(let k=0;k<5;k++)if((u-=B.mix[k])<0)return k;return 0};
 const clash=n=>L.find(l=>l.id&&abs(l.z-n.z)<1.45&&abs(gap(l.x,n.x))<(l.w+n.w)/2+l.a+n.a+.7);
 const reach=(a,b)=>{const z=b.z-a.z;return z>.5&&z<2.9&&(b.id===0||b.top||abs(gap(a.x,b.x))-(a.w+b.w)/2<2.9)};
 for(let s=0;s<4;s++){let c={x:s*C/4+r()*3,z:0,w:6,a:0,k:0},d=r()<.5?-1:1,low=1;
  while(H-c.z>2.7){let n,hit;for(let t=0;t<14;t++){if(r()<.28)d=-d;const k=low?0:kind(),w=(k===2?2.1:2.7)+r()*1.7*(1-c.z/H*.45),a=k===4?1+r()*1.1:0;n={x:c.x+d*(2.3+r()*2.5),z:min(H-1.9,c.z+1.9+r()*.75),w,k,a,p:r()*6.28};if(n.z-c.z<1.3)n.z=c.z+1.3;hit=clash(n);if(!hit)break}
   if(hit&&!(reach(c,hit)&&hit.z>c.z+.6))break;
   /* No room: carry on from whatever is in the way, if it is higher up. */
   if(hit){c=hit;low=0;continue}n.id=L.length;L.push(n);if(!low&&n.k<4){const u=r();if(u<.42)I.push({on:n,k:u<.32?0:u<.38?1:2,x:n.x+(n.k===2?0:(r()-.5)*n.w*.4),z:n.z+(n.k===2?2.6:.75)})}c=n;low=0}}
 L.push({id:L.length,x:0,z:H,w:C+9,k:0,a:0,top:1});
 /* How many hops to the top from each ledge, for the bots. A ledge that leads nowhere is taken out. */
 for(const l of L){l.up=L.filter(m=>reach(l,m));l.d=l.top?0:99}for(let go=1;go;){go=0;for(const l of L)for(const u of l.up)if(u.d+1<l.d){l.d=u.d+1;go=1}}
 if(L[0].d>90)return build(bi,seed+10007);const K=L.filter(l=>l.d<90);K.forEach((l,i)=>l.id=i);for(const l of K)l.up=l.up.filter(m=>m.d<90).map(m=>m.id);
 return{bi,seed,L:K,I:I.filter(i=>i.on.d<90).map((i,id)=>({id,k:i.k,x:i.x,z:i.z})),n:K.length-1}}
export const at=(l,rt)=>l.a?l.x+sin(rt*1.15+l.p)*l.a:l.x;
const vel=(l,rt)=>l.a?cos(rt*1.15+l.p)*l.a*1.15:0;
/* One goat, one tick. i:{x,j,jn,n}. e:{T:tower,rt,gone:Set}. Returns what happened: 'jump','land','spring','dash' or ''. */
export function hop(p,i,dt,e){let did='';p.cd=max(0,p.cd-dt);p.stun=max(0,p.stun-dt);p.buf=max(0,(p.buf||0)-dt);p.coy=max(0,(p.coy||0)-dt);const L=e.T.L;
 let g=p.on>=0?L[p.on]:null;if(g&&(e.gone.has(g.id)||abs(gap(p.x,at(g,e.rt)))>g.w/2+.3)){g=null;p.on=-1;p.coy=.1}
 if(i.jn!==p.jn){if(p.jn>=0)p.buf=.14;p.jn=i.jn}if(i.j)p.buf=max(p.buf,.02);
 if(i.n!==p.n){const ok=p.n>=0&&!p.cd&&!p.stun&&!p.fin;p.n=i.n;if(ok){p.dash=DASH;p.cd=DASH_CD;if(i.x)p.f=sign(i.x);p.kick=1;did='dash'}}
 if(p.stun){p.dash=0;p.vx*=exp(-(g?5:1.2)*dt)}
 else if(p.dash>0){p.dash=max(0,p.dash-dt);p.vx=p.f*DASH_V;p.vz=0;if(!p.dash)p.vx*=.5}
 else{const to=i.x*RUN,k=1-exp(-(g?g.k===3?2.4:14:7)*dt);p.vx+=(to-p.vx)*k;if(abs(i.x)>.2)p.f=sign(i.x);
  if(p.buf>0&&(g||p.coy>0)){p.vz=JUMP;p.on=-1;g=null;p.buf=p.coy=0;p.kick=1;did='jump'}}
 if(g){p.vz=0;p.z=g.z;p.x+=vel(g,e.rt)*dt}else if(!(p.dash>0)){p.vz=max(-21,p.vz-GRAV*dt*(p.vz>4&&!i.j&&!p.up?1.7:1))}
 if(p.vz<=0)p.up=0;const oz=p.z;p.x+=p.vx*dt;p.z+=p.vz*dt;
 if(p.vz<=0&&!g)for(const l of L)if(oz>=l.z-.02&&p.z<=l.z&&!e.gone.has(l.id)&&abs(gap(p.x,at(l,e.rt)))<l.w/2+.3){p.z=l.z;if(l.k===2){p.vz=SPRING;p.up=1;p.on=-1;p.kick=1;p.spr=l.id;return'spring'}p.vz=0;p.on=l.id;p.coy=.1;return did||'land'}
 if(g)p.coy=.1;return did}
