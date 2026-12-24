// The house band: a small conga tune, played one eighth-note at a time and kept in step by the game clock.
import {tone,hiss,mute} from '../shared/audio.js';
export const BPM=124;const hz=n=>440*2**((n-69)/12),ROOT=[45,41,43,40],TUNE=[[0,-1,3,5,7,-1,12,-1],[-1,12,10,-1,7,5,-1,3],[0,-1,3,5,7,-1,10,-1],[7,-1,5,-1,3,-1,-1,-1]];let was=-1;
export function band(beat,on,hot){const s=Math.floor(beat*2);if(s===was)return;const skipped=was<0||s-was>3||s<was;was=s;if(!on||mute||skipped)return;const i=s%8,bar=Math.floor(s/8)%4,r=ROOT[bar]+(hot?2:0);
 if(i%2===0)tone(125,42,.13,.17);hiss(i%2?7200:5200,5000,.035,i===6?.07:.035,1.5);if(i===0||i===2||i===4)tone(hz(r),hz(r),.17,.13,'triangle');if(i===5)tone(hz(r+7),hz(r+7),.1,.1,'triangle');
 /* The kick on four. */
 if(i===6){hiss(1700,700,.13,.13,.8);for(const n of[12,15+(bar===1||bar===2||bar===3?1:0),19])tone(hz(r+n),hz(r+n),.15,.045,'square')}
 if(i===3||i===6||i===7)tone(i===7?330:250,i===7?300:215,.07,.07);const m=TUNE[bar][i];if(m>=0&&(hot||Math.floor(s/32)%2))tone(hz(r+24+m),hz(r+24+m),.13,.035,'square')}
