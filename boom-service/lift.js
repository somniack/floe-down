// Lift music: a small bossa nova, played one eighth-note at a time and kept in step by the game clock.
import {tone,hiss,mute} from '../shared/audio.js';
export const BPM=[122,168];const hz=n=>440*2**((n-69)/12),BASS=[38,43,36,45],CH=[[53,57,60,64],[53,57,59,65],[52,55,59,64],[55,59,61,65]],HIT=[1,0,0,1,0,0,1,0,0,0,1,0,0,1,0,0],TUNE=[[69,-1,-1,72,-1,71,69,-1],[67,-1,65,-1,-1,-1,62,-1],[64,-1,-1,67,-1,71,-1,72],[73,-1,71,-1,67,-1,-1,-1]];let was=-1;
export function lift(beat,on){const s=Math.floor(beat*2);if(s===was)return;const skip=was<0||s-was>3||s<was;was=s;if(!on||mute||skip)return;const i=s%8,bar=Math.floor(s/8)%4,b=BASS[bar];
 if(i===0||i===3||i===4||i===7){const n=i===3||i===4?b+7:b;tone(hz(n),hz(n),i%4===3?.12:.24,.14,'triangle')}hiss(6800,5200,.03,i%2?.022:.035,1.5);
 if(HIT[s%16]){tone(1500,1300,.025,.05);for(const n of CH[bar])tone(hz(n),hz(n),.13,.028,'triangle')}
 if(Math.floor(s/32)%2){const n=TUNE[bar][i];if(n>=0){tone(hz(n+12),hz(n+12),.24,.045);tone(hz(n+24),hz(n+24),.1,.012)}}}
