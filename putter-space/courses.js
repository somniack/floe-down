// The courses. The field is 44 wide and 26 tall, centre at 0,0, with z pointing down the screen.
// planets: [x,z,radius,kind,orbit?]; the first is the tee. orbit: [centre x, centre z, distance, turns per second, start turn]
// kinds: cheese melon candy orange cookie berry are ordinary ground; jelly bounces; rock is small and bouncy; sun burns.
export const X2=22,Z2=13;
const ring=(n,x,z,d,s,r=.8)=>Array.from({length:n},(_,i)=>[x,z,r,'rock',[x,z,d,s,i/n]]);
export const COURSES=[
 {nm:'Snack time',tee:-.9,hole:[14,-3],planets:[[-14,4,3,'cheese'],[1,7.5,2.6,'melon']],stars:[[0,-4],[8,-7]]},
 {nm:'Behind the melon',tee:-1.2,hole:[15,0],planets:[[-15,0,2.2,'cookie'],[0,0,4.4,'melon']],stars:[[0,-8],[0,8]]},
 {nm:'Moon cheese',tee:-.8,hole:[15,5],planets:[[-15,4,2.4,'orange'],[1,0,3.2,'candy'],[1,0,1.2,'cheese',[1,0,7,.09,.3]]],stars:[[1,-10],[8,9]]},
 {nm:'Mind the sun',tee:-1.2,hole:[15,0],planets:[[-15,0,2.2,'berry'],[0,0,2.7,'sun'],[-1,-9,1.9,'candy'],[2,9,1.9,'orange']],stars:[[6,-6],[7,5]]},
 {nm:'Jelly bank',tee:-.7,hole:[-13,-8],planets:[[-14,6,2.4,'cookie'],[14,2,3.2,'jelly'],[5,-9,2.2,'jelly'],[-2,0,2.4,'cheese']],stars:[[7,7],[10,-7]]},
 {nm:'Asteroid belt',tee:-.4,hole:[9,0],planets:[[-15,2,2.6,'orange'],[-3,-8,2,'berry'],[-1,8.5,1.9,'cheese'],...ring(6,9,0,6,.035)],stars:[[9,-9.5],[18,0]]},
 {nm:'Two of a kind',tee:-1,hole:[16,-5],planets:[[-15,5,2.3,'melon'],[0,0,2.2,'candy',[0,0,4.6,.06,0]],[0,0,2.2,'berry',[0,0,4.6,.06,.5]],[10,4,1.8,'cookie']],stars:[[0,0],[8,-7]]},
 {nm:'Shortcut',tee:-.6,hole:[15,7],planets:[[-15,5,2.5,'cheese'],[1,-10.5,1.5,'rock'],[1,-7,1.5,'rock'],[1,-3.5,1.5,'rock'],[1,0,1.5,'rock'],[1,3.5,1.5,'rock'],[1,7,1.5,'rock'],[1,10.5,1.5,'rock'],[11,-6,2.2,'cookie']],worm:[[-8,-7],[7,3]],stars:[[-13,-8],[16,-9]]},
 {nm:'The long way',tee:-1.4,hole:[16,-8],planets:[[-16,-6,2.2,'berry'],[-9,5,2.6,'orange'],[1,-4,2.8,'melon'],[9,6,2.4,'cheese'],[10,-3,1.4,'sun']],stars:[[-4,9],[17,2]]}];
