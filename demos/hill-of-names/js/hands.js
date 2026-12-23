// Broń w rękach, z oczu żołnierza: ten sam model co w zbrojowni, więc widać każdą część.
// Obraz liczy się raz na pozę i potem jest zwykłą bitmapą, więc strzelanie nic nie kosztuje.
const HB=g3new(320,200),poseImg=new Map();
const sightZ=(id,on)=>geo(id).rail+.65+({dot:2.5,scope:3.1,term:2.9}[on.sight]||0);
const eyeZ=(id,on)=>['dot','scope','term'].includes(on.sight)?sightZ(id,on):geo(id).eye;
const SIGHTZOOM={dot:1.35,scope:2.7,term:2};
const adsZoom=()=>SIGHTZOOM[fitted().sight]||1.22,scoped=()=>['scope','term'].includes(fitted().sight);
// dłonie i rękawy w kolorach żołnierza; left: druga ręka pod lufą
const handKs={};
function handMesh(id,on,n,left){const k=id+n+left+(on.under||'');if(handKs[k])return handKs[k];const l=look(n),sk=mat(l.s,{sp:.08}),sd=mat(mixc(l.s,'#55281a',.3)),sl=mat(l.b),sd2=mat(l.d),o=[],E=geo(id),arm=(a,b,r0,r1)=>move3(lathe('z',[[0,r0],[.08,r0*1.12],[.1,r0*1.2],[1,r1]],[sk,sd2,sl],8),m3b(a,b,[0,0,1],hyp(...vs(b,a))));
 // prawa dłoń na chwycie, palec przy spuście
 o.push(...pbox(-9.8,-2.6,-2.9,2.4,-9.6,-4.2,sk,[.5,.4]));for(let i=0;i<3;i++)o.push(...pbox(-3.4+i*-.5,-1.2+i*-.5,-2.6,2.5,-5.9-i*1.5,-4.7-i*1.5,i%2?sk:sd,[.2,.2]));o.push(...pbox(-3,1.4,-2.7,-1.7,-4.7,-3.6,sk,[.2,.2]),...arm([-9,-1.4,-8.4],[-34,-9,-21],2.6,4.6));
 if(left){const g=on.under=='grip',x=E.ux-(g?0:3),z=E.uz-(g?4.6:1.2);if(g)o.push(...pbox(x-2.6,x+2.6,-2.4,2.6,z-3,z+2.6,sk,[.3,.3]));else o.push(...pbox(x-4.2,x+4.2,-3.2,3,z-2.4,z+1,sk,[.4,.3]));for(let i=0;i<4;i++)o.push(...pbox(x-4+i*2.1,x-2.4+i*2.1,g?-2.7:-3.3,g?-1.9:-2.2,g?z-2.4+i*1.2:z-1,g?z-1.4+i*1.2:z+2.4,i%2?sk:sd,[.2,.1]));o.push(...arm([x-3,1.6,z-2],[-10,20,-26],2.6,5))}
 return handKs[k]=pack3(o)}
// t: 0 z biodra, 1 przy oku; r: odrzut 0-1; mode: 'cave' albo 'tower'
function gunPose(n,t,r,mode){const id=curGun(),on=fitted(),q=Math.round(t*8),z=Math.round(r*4),k=gunKey(id,on,curCamo())+n+q+z+mode;let P=poseImg.get(k);if(P)return P;if(poseImg.size>60)poseImg.clear();const e=ease(q/8),ez=eyeZ(id,on),tw=mode=='tower',hip=tw?[-31,3.4,13.5]:[-29,10.5,13],ads=[on.sight=='scope'?-34:-26,0,ez],R1=z/4*(1-e*.55),eye=vl(hip,ads,e),far=vl([420,tw?1:0,tw?-14:-6],[420,0,ez],e);
 const C=g3cam(va(eye,[R1*4.2,0,-R1*.5]),va(far,[0,0,-R1*24]),lerp(215,300,e),3),L=tw?{amb:[.5,.52,.56],dir:[{d:vn([-.3,.5,.9]),c:[.85,.8,.66]}],pt:[]}:{amb:[.34,.34,.4],dir:[{d:vn([-.1,.8,.55]),c:[.95,.82,.66]},{d:vn([.5,-.7,.5]),c:[.2,.24,.34]}],pt:[]},I=m3t(0,0,0);
 usePal('gun'+armyId(),gunPal);g3clear(HB);g3mesh(HB,C,gunMesh(id,on,curCamo()),I,L);g3mesh(HB,C,handMesh(id,on,n,tw||e>.4?1:0),I,L);usePal();g3ink(HB);const[c,g]=mk(320,200);g.drawImage(g3show(HB),0,0);const m=g3at(HB,C,[muzEnd(id,on)+1,0,0]);P={c,mx:m.x,my:m.y,ms:clamp(m.s,2,9)};poseImg.set(k,P);return P}
// błysk przy wylocie; tłumik prawie go gasi
function flash(x,y,s){const q=fitted().muzzle;if(q=='supp'){circle('rgba(190,190,200,.35)',x,y,s*2.4);return}const a=S.tick*1.7,n=q=='brake'?4:7,P=[];for(let i=0;i<n*2;i++){const b=i/n*3.1416+a,r=s*(i%2?2.2:5.4+Math.sin(i*9+a)*1.6);P.push(x+Math.cos(b)*r*(q=='brake'?1.5:1),y+Math.sin(b)*r)}poly('#ff9922',P);circle('#ffee77',x,y,s*2);circle('#ffffff',x,y,s)}
// celownik przy oku: kropka, siatka lunety albo obraz ciepła
function scopeOver(t){const s=fitted().sight,x=160,y=100;if(s=='dot'&&t>.55){R(X,x-1,y-1,3,3,'#ff2222');R(X,x,y,1,1,'#ffaaaa');return}if(!scoped()||t<.9)return;sh2.clearRect(0,0,320,200);R(sh2,0,0,320,200,'#020206');
 if(s=='scope'){for(let j=-88;j<88;j++){const w=Math.sqrt(88*88-j*j);sh2.clearRect(160-w,100+j,w*2,1)}X.drawImage(shade,0,0);for(let i=0;i<3;i++){const q=86-i*2;for(let a=0;a<120;a++){const b=a/120*6.2832;R(X,x+Math.cos(b)*q,y+Math.sin(b)*q,2,2,`rgba(${i?40:120},${i?60:150},${i?80:190},.35)`)}}const c='#05060c';R(X,x-84,y,74,1,c);R(X,x+11,y,74,1,c);R(X,x,y-84,1,74,c);R(X,x,y+11,1,74,c);R(X,x-84,y-1,44,3,c);R(X,x+41,y-1,44,3,c);R(X,x-1,y+41,3,44,c);for(let i=1;i<5;i++){R(X,x-2,y+11+i*8,5,1,c);R(X,x-10-i*8,y-2,1,5,c);R(X,x+10+i*8,y-2,1,5,c)}R(X,x-1,y-1,3,3,'#ff3322')}
 else{sh2.clearRect(44,30,232,140);X.drawImage(shade,0,0);const c='#ffcc66';for(const[a,b]of[[50,36],[256,36],[50,150],[256,150]]){R(X,a,b+(b>99?13:0),14,1,c);R(X,a+(a>99?13:0),b,1,14,c)}R(X,x-8,y,6,1,'#fff');R(X,x+3,y,6,1,'#fff');R(X,x,y-8,1,6,'#fff');R(X,x,y+3,1,6,'#fff');for(let i=0;i<9;i++)R(X,58,58+i*9,i%4?4:8,1,c)}}
// cała broń na ekranie jednym wywołaniem
function drawHands(n,t,r,fl,bx,by,mode){if(scoped()&&t>=.93){scopeOver(t);if(fl>0){X.globalAlpha=.25;R(X,0,0,320,200,'#ffcc66');X.globalAlpha=1}return}const P=gunPose(n,t,r,mode),k=1-t*.85,dx=Math.round(bx*k),dy=Math.round(by*k);if(fl>0)flash(P.mx+dx,P.my+dy,P.ms*(1-t*.4));X.drawImage(P.c,dx,dy);scopeOver(t);if(S.rl>0&&S.rl0){const q=Math.sin((1-S.rl/S.rl0)*3.1416);R(X,140,150,40,3,'#223');R(X,140,150,40*(1-S.rl/S.rl0),3,'#ff9933')}}
const reloadDip=()=>S.rl>0&&S.rl0?Math.sin((1-S.rl/S.rl0)*3.1416)*26:0;
// obraz ciepła: ciała od purpury do bieli, skały w zimnych błękitach. Przezroczystość 254 znaczy ciepły punkt
const HOTP=[[60,10,90],[170,20,80],[240,90,20],[255,190,50],[255,250,220]],hotC=(()=>{const T=[...Array(256)].map((_,i)=>{const t=i/255*3.99,a=t|0,c=vl(HOTP[a],HOTP[a+1],t-a);return(0xfe000000|c[2]<<16|c[1]<<8|c[0])>>>0});return s=>T[Math.min(255,60+s*.42|0)]})();
const coolC=c=>{const l=((c&255)+(c>>8&255)+(c>>16&255))*.2+8|0;return(0xff000000|Math.min(150,l*1.25+14)<<16|Math.min(110,l*.7)<<8|Math.min(80,l*.4))>>>0};
