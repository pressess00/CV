// Muzyka jak z modułu MOD: cztery kanały, krótkie 8-bitowe próbki, nuty zapisane tekstem.
// Do tego mowa syntetyczna w duchu amigowego "narratora": krzyczy imiona.
const RATE=11025;
function sample(sec,fn,loop){const n=sec*RATE|0,b=ac.createBuffer(1,n,RATE),a=b.getChannelData(0),r=rng(n);for(let i=0;i<n;i++)a[i]=Math.round(clamp(fn(i/RATE,i/n,r),-1,1)*127)/127;return{b,loop}}
let INS=null;
function instruments(){const T=6.2832,saw=(f,t)=>2*((f*t)%1)-1,sq=(f,t,d=.5)=>(f*t)%1<d?1:-1;let lp=0;
 INS={B:sample(.5,(t,p)=>{const v=saw(130.8,t)*.6+sq(65.4,t)*.4;lp+=(v-lp)*.18;return lp*(1-p*.7)}),
 L:sample(.7,(t,p)=>(sq(261.6,t,.25+Math.sin(t*9)*.08)*.5+sq(263,t)*.25)*(1-p)**1.3),
 S:sample(1.6,(t,p)=>(saw(261.6,t)+saw(263.4,t)+saw(392,t)*.6)*.22*Math.min(1,p*6)*(1-p)**.7),
 F:sample(.9,(t,p)=>Math.sin(T*523.2*t+Math.sin(T*5*t)*2)*.55*Math.min(1,p*12)*(1-p)),
 K:sample(.22,(t,p)=>Math.sin(T*(40*t-55*Math.exp(-t*30)/30*1.6))*(1-p)**2),
 N:sample(.2,(t,p,r)=>(r()*2-1)*(1-p)**2.4*.8+Math.sin(T*180*t)*(1-p)**6*.5),
 H:sample(.06,(t,p,r)=>(r()*2-1)*(1-p)**3*.5)}}
// nuta: litera, opcjonalny krzyżyk, oktawa; "." cisza
const SEMI={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
const freq=s=>{const o=+s.at(-1),n=SEMI[s[0]]+(s[1]=='#'?1:0)+(o-4)*12;return 2**(n/12)};
const row=s=>s.trim().split(/\s+/);
// utwory: [tempo w klatkach na wiersz, kolejność wzorców, wzorce, głośność]; wzorzec to cztery kanały [instrument, głośność, wiersze]
// krótszy kanał powtarza się w obrębie wzorca; litera m lub M po nucie: szybkie arpeggio, akord z jednego kanału
const K1='C4 . . . . . C4 . . . C4 . . . . .',N1='. . . . C4 . . . . . . . C4 . . C4';
const SONGS={
 title:[9,'AABCBCDEAC',{A:[['B',.34,'A1 . . . . . . . . . . . E2 . . . F1 . . . . . . . . . . . C2 . . .'],['S',.2,'A3 . . . . . . . . . . . . . . . F3 . . . . . . . . . . . . . . .'],['L',.1,'A3 . E4 . A4 . E4 . C5 . A4 . E4 . A4 . F3 . C4 . F4 . C4 . A4 . F4 . C4 . F4 .'],['F',.12,'. . . . . . . . . . . . E5 . . . . . . . . . . . C5 . . . . . . .']],
  B:[['B',.34,'A1 . . . E2 . . . F1 . . . C2 . . . C2 . . . G2 . . . G1 . . . D2 . . .'],['S',.2,'E3 . . . . . . . F3 . . . . . . . G3 . . . . . . . D3 . . . . . . .'],['F',.22,'A4 . . . . . B4 . C5 . . . A4 . . . G4 . . . E4 . G4 . B4 . . . . . A4 G4'],['L',.08,'A3 . C4 . E4 . C4 . F3 . A3 . C4 . A3 . E3 . G3 . C4 . G3 . D3 . G3 . B3 . G3 .']],
  C:[['B',.34,'D2 . . . A1 . . . A1 . . . E2 . . . E1 . . . B1 . . . A1 . . . E1 . G1 .'],['S',.2,'F3 . . . . . . . E3 . . . . . . . G#3 . . . . . . . A3 . . . . . . .'],['F',.22,'F4 . . . A4 . D5 . C5 . . . . . B4 A4 B4 . . . G#4 . E4 . A4 . . . . . . .'],['L',.08,'D3 . F3 . A3 . F3 . A3 . C4 . E4 . C4 . E3 . G#3 . B3 . G#3 . A3 . C4 . E4 . C4 .']],
  D:[['B',.36,'A1 . A1 . E2 . A1 . F1 . F1 . C2 . F1 . C2 . C2 . G2 . C2 . G1 . G1 . D2 . G1 .'],['S',.22,'E3 . . . . . . . F3 . . . . . . . G3 . . . . . . . D3 . . . . . . .'],['L',.14,'A4 . . . E5 . D5 . C5 . . . A4 . C5 . G4 . . . C5 . E5 . D5 . . . B4 . . .'],['N',.12,'C4 . . C4 C4 . C4 . C4 . . C4 C4 . C4 C4']],
  E:[['B',.36,'D2 . D2 . A1 . D2 . A1 . A1 . E2 . A1 . E1 . E1 . B1 . E1 . A1 . . . . . . .'],['S',.22,'F3 . . . . . . . E3 . . . . . . . G#3 . . . . . . . A3 . . . . . . .'],['L',.14,'F5 . . . D5 . A4 . C5 . . . E5 . . . B4 . . . E5 . D5 . C5 . . . A4 . . .'],['N',.12,'C4 . . C4 C4 . C4 . C4 . . C4 C4 C4 C4 C4']]}],
 camp:[9,'AABACCAB',{A:[['B',.34,'A2 . . . E2 . . . F2 . . . C2 . . . D2 . . . A2 . . . E2 . . . E2 . G2 .'],['S',.2,'A3 . . . . . . . F3 . . . . . . . D3 . . . . . . . E3 . . . . . . .'],['F',.2,'E4 . . . A4 . G4 . F4 . . . . . E4 . D4 . . . F4 . A4 . G#4 . . . . . . .'],['H',.12,'C4 . . . C4 . . . C4 . . . C4 . C4 .']],
  B:[['B',.34,'F2 . . . C2 . . . G2 . . . D2 . . . C2 . . . G2 . . . A2 . . . E2 . G2 .'],['S',.2,'F3 . . . . . . . G3 . . . . . . . C3 . . . . . . . A3 . . . . . . .'],['F',.2,'A4 . . . C5 . . . B4 . . . G4 . A4 . G4 . . . E4 . . . A4 . . . . . . .'],['H',.12,'C4 . . . C4 . C4 . C4 . . . C4 . C4 .']],
  C:[['B',.32,'A1 . . . . . . . F1 . . . . . . . G1 . . . . . . . E1 . . . . . . .'],['L',.09,'A3 . E4 . C4 . E4 . F3 . C4 . A3 . C4 . G3 . D4 . B3 . D4 . E3 . B3 . G#3 . B3 .'],['F',.15,'. . . . . . . . . . . . E4 . D4 . B3 . . . . . . . . . . . . . . .']]}],
 jungle:[7,'ABBACCAB',{A:[['B',.32,'E2 . E2 . . G2 . E2 A2 . . . G2 . D2 . E2 . E2 . . G2 . E2 C2 . . . D2 . D#2 .'],['K',.42,K1],['N',.18,N1],['L',.13,'. . . . . . . . . . . . . . . . E4 . G4 . A4 . . G4 E4 . . . D4 . . . . . . . . . . . . . . . . . . . B3 . D4 . E4 . . . . . . . . . . .']],
  B:[['B',.32,'A2 . A2 . . C3 . A2 D3 . . . C3 . G2 . A2 . A2 . . C3 . A2 G2 . . . F#2 . F2 .'],['K',.42,K1],['N',.18,'. . . . C4 . . . . . . . C4 . . C4 . . . . C4 . . . . . . C4 C4 . C4 C4'],['L',.13,'A4 . . . C5 . A4 . G4 . . . E4 . . . A4 . . . C5 . D5 . E5 . . . . . . .']],
  C:[['B',.3,'E2 . . . . . . . E2 . . . . . D2 . C2 . . . . . . . B1 . . . . . D2 .'],['K',.38,'C4 . . . . . . . . . C4 . . . . .'],['H',.12,'C4 . . C4 . . C4 . C4 . . C4 . C4 . .'],['F',.18,'B4 . . . . . A4 . G4 . . . . . . . E4 . . . . . G4 . F#4 . . . . . . .']]}],
 desert:[8,'AABAACBB',{A:[['B',.32,'D2 . . D2 . . D#2 . D2 . . . A1 . C2 . D2 . . D2 . . F2 . D#2 . . . D2 . . .'],['K',.4,'C4 . . C4 . . C4 . C4 . . C4 . . . .'],['F',.2,'D4 . D#4 F#4 . . G4 . F#4 . D#4 . D4 . . . . . . . A4 . A#4 . A4 G4 F#4 . D#4 . D4 .'],['H',.14,'C4 . C4 C4 C4 . C4 . C4 . C4 C4 C4 . C4 .']],
  B:[['B',.32,'G2 . . G2 . . G#2 . G2 . . . D2 . F2 . G2 . . G2 . . A#2 . G2 . . . D#2 . . .'],['K',.4,'C4 . . C4 . . C4 . C4 . . C4 . . C4 .'],['F',.2,'G4 . . A#4 . . A4 . G4 . F#4 . D#4 . . . D4 . . D#4 . F#4 . . G4 . F#4 . D4 . . .'],['H',.14,'C4 . C4 C4 C4 . C4 . C4 . C4 C4 C4 . C4 .']],
  C:[['B',.32,'D2 . . . . . . . . . . . . . . . D#2 . . . . . . . . . . . . . . .'],['K',.4,'C4 . . C4 . . C4 . . C4 . . C4 . C4 .'],['L',.1,'D4 D#4 F#4 D#4 D4 . . . . . . . . . . . F#4 G4 A4 G4 F#4 . . . . . . . . . . .'],['N',.12,'. . . . C4 . . . . . . . C4 . C4 C4']]}],
 snow:[10,'ABACAB',{A:[['B',.3,'C2 . . . . . . . A#1 . . . . . . . G#1 . . . . . . . G1 . . . . . . .'],['S',.22,'G3 . . . . . . . F3 . . . . . . . D#3 . . . . . . . D3 . . . . . . .'],['F',.2,'C5 . . G4 . . D#4 . . . . . D4 . . . D#4 . . F4 . . G4 . . . . . . . . .'],['H',.08,'C4 . . . . . . . C4 . . . . . . .']],
  B:[['B',.3,'F1 . . . . . . . G1 . . . . . . . G#1 . . . . . . . A#1 . . . . . . .'],['S',.22,'C3 . . . . . . . D3 . . . . . . . D#3 . . . . . . . F3 . . . . . . .'],['F',.2,'G#4 . . . G4 . F4 . . . D#4 . D4 . . . C4 . . . D#4 . G4 . F4 . . . . . . .'],['H',.08,'C4 . . . C4 . . . C4 . . . . . . .']],
  C:[['S',.24,'C3 . . . . . . . . . . . . . . . G#2 . . . . . . . . . . . . . . .'],['F',.13,'. . . . . . . . G5 . . . . . D#5 . . . . . . . . . F5 . . . D5 . . .'],['B',.24,'C2 . . . . . . . . . . . . . . . G#1 . . . . . . . . . . . G1 . . .']]}],
 swamp:[10,'ABACBA',{A:[['B',.34,'D2 . . . . . A1 . D2 . . . . . F2 . C2 . . . . . G1 . A1 . . . . . C2 .'],['K',.3,'C4 . . . . . . . . . . C4 . . . .'],['S',.2,'D3 . . . . . . . F3 . . . . . . . C3 . . . . . . . A2 . . . . . . .'],['F',.17,'. . . . A4 . . G4 . . F4 . . . . . . . . . E4 . . F4 . . D4 . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . .']],
  B:[['B',.34,'A#1 . . . . . F2 . A#1 . . . . . D2 . G1 . . . . . D2 . A1 . . . . . C#2 .'],['K',.3,'C4 . . . . . . . . . . C4 . . C4 .'],['S',.2,'A#2 . . . . . . . D3 . . . . . . . G2 . . . . . . . A2 . . . . . . .'],['F',.17,'D5 . . C5 . . A#4 . . . A4 . . . . . A#4 . . A4 . . G4 . . . E4 . . . . .']],
  C:[['B',.32,'D2 . . . . . . . . . . . . . A1 . D2 . . . . . . . . . . . . . . .'],['K',.3,'C4 . . . . . . C4 . . . . . . . .'],['L',.09,'. . D4 . . . . F4 . . . . . A3 . . . . C4 . . . . . . D4 . . . . . .'],['H',.1,'. . . C4 . . . . . C4 . . . . C4 .']]}],
 ash:[7,'AABACCAB',{A:[['B',.36,'E1 . . E1 . . E2 . E1 . . E1 . . F2 . D1 . . D1 . . D2 . E1 . . E1 . G1 F#1 .'],['K',.46,K1],['N',.2,'. . . . C4 . . . . . . . C4 . . .'],['S',.2,'E3 . . . . . . . G3 . . . . . . . D3 . . . . . . . D#3 . . . . . . .']],
  B:[['B',.36,'C2 . . C2 . . C3 . C2 . . C2 . . B1 . A1 . . A1 . . A2 . B1 . . B1 . D2 D#2 .'],['K',.46,K1],['N',.2,'. . . . C4 . . . . . . . C4 . C4 .'],['S',.2,'C3 . . . . . . . E3 . . . . . . . A2 . . . . . . . B2 . . . . . . .']],
  C:[['B',.36,'E1 . . . . . . . . . . . . . . . F1 . . . . . . . . . . . . . . .'],['K',.46,'C4 . . . . . . . . . . . . . . .'],['N',.2,'. . . . . . . . C4 . . . . . . .'],['L',.12,'E3 . . F3 . . E3 . D3 . . . . . . . E3 . . G3 . . F#3 . F3 . . . . . . .']]}],
 action:[5,'AABBAACBAADC',{A:[['B',.36,'E2 . E2 E3 . E2 G2 A2 E2 . E2 E3 . D2 D#2 .'],['K',.46,'C4 . . . C4 . . . C4 . . . C4 . . C4'],['N',.24,'. . . . C4 . . . . . . . C4 . C4 .'],['L',.13,'E4 . B4 . . . A4 . G4 . . . F#4 . D4 . E4 . . . . . . . . . . . B3 . D4 .']],
  B:[['B',.36,'C2 . C2 C3 . C2 D2 E2 C2 . C2 C3 . B1 C2 . D2 . D2 D3 . D2 E2 F#2 D2 . D2 D3 . E2 F#2 .'],['K',.46,'C4 . . . C4 . . . C4 . . . C4 . C4 .'],['N',.24,'. . . . C4 . . . . . . . C4 . . C4'],['L',.13,'G4 . E5 . . . D5 . C5 . . . B4 . G4 . A4 . F#5 . . . E5 . D5 . . . A4 . B4 .']],
  C:[['B',.36,'A2 . A2 A3 . A2 C3 D3 A2 . A2 A3 . G2 A2 . B2 . B2 B3 . B2 D3 E3 B2 . B2 B3 . A2 G2 F#2'],['K',.46,'C4 . . . C4 . . . C4 . . . C4 . . .'],['N',.24,'. . . . C4 . . C4 . . . . C4 . C4 C4'],['L',.1,'A3m . . . A3m . . . . . A3m . . . . . B3m . . . B3m . . . . . B3m . . . . .']],
  D:[['B',.36,'E1 . . . . . . . . . . . . . . . E1 . . . . . . . . . . . D#2 . D2 .'],['K',.46,'C4 . . C4 . . C4 . . C4 . . C4 . C4 .'],['N',.24,'. . . . C4 . . . . . . . C4 . . . . . . . C4 . . . C4 . C4 . C4 C4 C4 C4'],['H',.14,'C4 . C4 . C4 . C4 C4']]}],
 intro:[9,'AB',{A:[['B',.34,'A1 . . . . . . . A1 . . . . . G1 . F1 . . . . . . . E1 . . . . . . .'],['S',.24,'A2 . . . . . . . C3 . . . . . . . F2 . . . . . . . E2 . . . . . . .'],['F',.2,'. . . . . . . . E4 . . . A4 . . . C5 . . . B4 . . . G#4 . . . . . . .'],['K',.34,'C4 . . . . . . . . . C4 . . . . .']],
  B:[['B',.34,'D2 . . . . . . . D2 . . . . . C2 . A1 . . . . . . . E1 . . . . . G1 .'],['S',.24,'D3 . . . . . . . F3 . . . . . . . C3 . . . . . . . B2 . . . . . . .'],['F',.2,'D5 . . . . . C5 . A4 . . . . . . . E4 . . . A4 . . . B4 . . . G#4 . . .'],['K',.34,'C4 . . . . . . . . . C4 . . C4 . .']]}],
 death:[13,'AB',{A:[['B',.3,'A1 . . . . . . . F1 . . . . . . . D1 . . . . . . . E1 . . . . . . .'],['S',.24,'C3 . . . . . . . A2 . . . . . . . F2 . . . . . . . G#2 . . . . . . .'],['F',.24,'E4 . . . C4 . . . D4 . . . . . . . F4 . . . D4 . . . E4 . . . . . . .']],
  B:[['B',.3,'F1 . . . . . . . C2 . . . . . . . D1 . . . . . . . A1 . . . . . . .'],['S',.24,'A2 . . . . . . . G2 . . . . . . . F2 . . . . . . . E2 . . . . . . .'],['F',.22,'A4 . . . . . F4 . G4 . . . E4 . . . F4 . . . D4 . . . C4 . . . . . . .']]}],
 win:[7,'AB',{A:[['B',.34,'C2 . . C2 G2 . . . F2 . . F2 G2 . . .'],['L',.18,'C4 . E4 . G4 . C5 . . . A4 . G4 . . . F4 . A4 . C5 . F5 . E5 . D5 . C5 . . .'],['K',.4,'C4 . . . C4 . . . C4 . . . C4 . . .'],['N',.18,'. . . . C4 . . . . . . . C4 . . C4']],
  B:[['B',.34,'A1 . . A1 E2 . . . F2 . . F2 G2 . G2 .'],['L',.18,'A4 . C5 . E5 . . . D5 . C5 . A4 . . . G4 . A4 . C5 . E5 . D5 . . . G4 . . .'],['K',.4,'C4 . . . C4 . . . C4 . . . C4 . C4 .'],['N',.18,'. . . . C4 . . . . . . . C4 . C4 C4']]}]};
const songData=k=>{const[v,ord,P,g=1]=SONGS[k],q={};for(const p in P){const c=P[p].map(([i,w,t])=>[i,w,row(t)]);q[p]={c,n:Math.max(...c.map(c=>c[2].length))}}return{v,g:g*(GAIN[k]||1),seq:[...ord].map(p=>q[p])}};
// wyrównanie głośności utworów, zmierzone w tests/sound.js
const GAIN={jungle:.92,desert:.87,snow:1.19,ash:.8,action:.9,intro:.95,death:1.15,win:.82};
let music=true;
const Mod={song:null,pos:0,rows:0,next:0,chan:[],data:null,
 update(want){if(!ac||!sound||!music){this.stop();return}if(!INS)instruments();
  if(want!=this.song){this.stop();this.song=want;this.rows=this.pos=0;this.next=ac.currentTime+.05;this.data=SONGS[want]?songData(want):null}
  if(!this.data)return;const d=this.data.v*(S.bomb>0?.75:1)/50;if(this.next<ac.currentTime-.3)this.next=ac.currentTime;
  while(this.next<ac.currentTime+.15){this.line(this.next,d);this.next+=d}},
 // jeden wiersz wszystkich kanałów
 line(at,d){const D=this.data,p=D.seq[this.pos];p.c.forEach(([i,v,notes],ch)=>{const n=notes[this.rows%notes.length];if(n!='.')this.note(ch,i,n,v*D.g,at,d)});if(++this.rows>=p.n){this.rows=0;this.pos=(this.pos+1)%D.seq.length}},
 note(ch,i,n,v,at,d){let c=this.chan[ch];if(!c||c.ac!=ac){const g=ac.createGain(),p=ac.createStereoPanner();p.pan.value=[-.45,.45,.45,-.45][ch%4];g.connect(p).connect(bus('mod'));c=this.chan[ch]={g,ac}}
  if(c.s)try{c.s.stop(at)}catch(e){}const s=ac.createBufferSource(),arp=/[mM]$/.test(n)?n.at(-1):'',f=freq(arp?n.slice(0,-1):n);s.buffer=INS[i].b;s.playbackRate.value=f;if(arp)for(let k=0;k<18;k++)s.playbackRate.setValueAtTime(f*2**([0,arp=='m'?3:4,7][k%3]/12),at+k/50);c.g.gain.setValueAtTime(v*.55,at);s.connect(c.g);s.start(at);c.s=s},
 stop(){for(const c of this.chan)if(c&&c.s)try{c.s.stop()}catch(e){}this.song=null;this.data=null}};
// --- mowa ---
const VOW={a:[800,1200],e:[520,1800],i:[300,2300],o:[500,900],u:[320,700],y:[380,1900]};
const phon=w=>w.toLowerCase().replace(/ą/g,'o').replace(/ę/g,'e').replace(/ó/g,'u').match(/sz|cz|rz|ch|dż|dź|ni|si|ci|zi|./g).flatMap(p=>({sz:['S'],cz:['t','S'],rz:['Z'],ż:['Z'],ch:['h'],ś:['S'],si:['S','i'],ć:['t','S'],ci:['t','S','i'],ź:['Z'],zi:['Z','i'],ń:['n'],ni:['n','i'],'dż':['d','Z'],'dź':['d','Z'],c:['t','s'],ł:['u'],w:['v']})[p]||[p]);
function speech(word){const out=[],r=rng(word.length*97+word.charCodeAt(0)),f0=118+r()*46,all=phon(word);let ph=0;const y=[[0,0],[0,0],[0,0]];
 const res=(k,x,f,bw)=>{const q=Math.exp(-3.14*bw/RATE),c=2*q*Math.cos(6.283*f/RATE),v=x*(1-q)+c*y[k][0]-q*q*y[k][1];y[k][1]=y[k][0];y[k][0]=v;return v};
 all.forEach((p,i)=>{const stress=i/all.length,add=(ms,fn)=>{const n=ms*RATE/1000|0;for(let j=0;j<n;j++){const env=Math.min(1,j/60,(n-j)/60),pitch=f0*(1.35-stress*.5);ph=(ph+pitch/RATE)%1;out.push(fn((1-ph*2)*(ph<.6?1:.2),r()*2-1,j/n)*env)}};
  if(VOW[p])add(135,v=>res(0,v,VOW[p][0],90)*3.4+res(1,v,VOW[p][1],130)*2.4);
  else if('mnlrj'.includes(p))add(p=='r'?70:65,(v,n,k)=>(res(0,v,p=='j'?300:p=='l'?400:270,110)*2.6+res(1,v,p=='j'?2200:p=='m'?1000:1500,200))*(p=='r'?.4+.6*Math.abs(Math.sin(k*18)):1));
  else if('ptkbdg'.includes(p)){add(35,()=>0);add(28,(v,n,k)=>(res(2,n,'pb'.includes(p)?700:'td'.includes(p)?3200:1700,500)*3+('bdg'.includes(p)?v*.25:0))*(1-k))}
  else{const f={s:4600,S:2600,z:4300,Z:2400,f:3600,v:1500,h:1100}[p]||2000;add(95,(v,n)=>res(2,n,f,700)*2+('zZv'.includes(p)?res(0,v,300,120)*1.6:0))}});
 const peak=Math.max(.001,...out.map(Math.abs)),b=ac.createBuffer(1,out.length,RATE),a=b.getChannelData(0);out.forEach((v,i)=>a[i]=Math.round(v/peak*63)/63);return b}
const voices={};let lastShout=0;
function shout(word){if(!ac||!sound||!/^\p{L}+$/u.test(word))return;if(ac.currentTime-lastShout<.5)return;lastShout=ac.currentTime;const s=ac.createBufferSource(),g=ac.createGain();s.buffer=voices[word]||(voices[word]=speech(word));g.gain.value=.5;s.connect(g).connect(bus('sfx'));s.start()}
function score(){if(Cine.on)return Cine.cur.song;if(S.mode=='camp')return S.look=='menu'||MU.start?'title':'camp';if(S.bomb>0||S.raid||S.mode=='boat'||S.scr&&S.scr.k!='map'&&S.scr.k!='pc'||S.o&&['chase','armor'].includes(S.o.goal)&&S.ride)return'action';if(S.mode=='cave')return'snow';return M?M.biome:'camp'}
