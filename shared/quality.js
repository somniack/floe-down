// Keeps a game smooth on slower computers: when frames come late it draws fewer pixels, then simpler shadows.
// Nothing here touches the page, so tools/check-quality.mjs can test it with pretend computers.
export const SLOW=21,FAST=18.5; // Milliseconds a frame. Between the two, leave things alone.
/* From best to plainest. sh: 2 full shadows, 1 coarse shadows, 0 none. */
export const levels=pr=>[{pr,sh:2},...[1.5,1.25,1].filter(p=>p<pr-.1).map(p=>({pr:p,sh:2})),{pr:Math.min(pr,1),sh:1},{pr:Math.min(pr,1)*.8,sh:1},{pr:Math.min(pr,1)*.8,sh:0},{pr:Math.min(pr,1)*.62,sh:0}];
export class Quality{
 constructor(pr,was){this.L=levels(pr);this.at=Math.min(this.L.length-1,was?.at||0);this.stuck=!!was?.stuck;this.top=this.at;this.from=0;this.wait=20000;this.good=0;this.tried=false;this.rest(1500)}
 get level(){return this.L[this.at]}
 get state(){return{at:this.at,stuck:this.stuck}}
 /* Frames right after a change, or while loading, say nothing about how fast this computer is. */
 rest(ms){this.quiet=ms;this.f=[];this.sum=0}
 go(to){this.at=to;this.good=0;this.rest(300);return true}
 /* dt: milliseconds since the last frame. True when the level has changed. */
 frame(dt){
  if(dt>1000){this.rest(500);return false} // The window was hidden, or the computer slept.
  if(this.quiet>0){this.quiet-=Math.min(dt,250);return false}
  this.f.push(dt);this.sum+=dt;if(this.sum<800||this.f.length<6)return false;
  /* Leave out the slowest tenth, so one hitch does not count as a slow computer. */
  const s=this.f.sort((a,b)=>a-b),n=Math.max(1,Math.floor(s.length*.9)),ms=s.slice(0,n).reduce((a,b)=>a+b,0)/n,all=this.sum;this.f=[];this.sum=0;
  if(this.stuck)return false;
  if(ms>SLOW){this.good=0;
   if(this.tried){this.tried=false;this.wait*=3;return this.go(this.at+1)} // It was better a step lower. Ask again much later.
   if(!this.from){this.from=ms;this.top=this.at}
   if(this.at<this.L.length-1)return this.go(Math.min(this.L.length-1,this.at+(ms>45?2:1)));
   /* Plainest already. If that hardly helped, the drawing was not the problem (a screen that runs at 30, or a busy computer), so have the good picture back. */
   if(this.top<this.at&&ms>this.from*.85){this.stuck=true;return this.go(this.top)}
   return false}
  this.from=0;if(ms>FAST){this.good=0;return false}
  this.good+=all;if(this.tried&&this.good>5000)this.tried=false;
  if(this.at&&this.good>this.wait){this.tried=true;return this.go(this.at-1)}
  return false}
}
