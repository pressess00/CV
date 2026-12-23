// Front: wojna pamięta, co zniszczyliście. Wróg stoi na czterech filarach, każdy ma siłę 0-3 (2 to zwykły dzień).
// Misja osłabia jeden filar, nocą wróg odbudowuje jeden. Zamiar widać dzień wcześniej: uderzenie w to miejsce przerywa odbudowę.
const PILK='rsaz',PIL={
 r:{n:'Łączność',b:'łączność',e:['Cisza w eterze. Alarm nikogo nie ściąga, rozkazy majora nie dochodzą.','Słychać trzaski. Połowa posiłków, mniej kamer.','Działa. Alarm ściąga posiłki, w bunkrach są kamery. Od siódmego dnia odbudowują dwa filary naraz.','Gęsta sieć. Więcej posiłków, łowców i kamer.']},
 s:{n:'Zaopatrzenie',b:'zaopatrzenie',e:['Puste magazyny. Bez granatów i kamizelek, nocny atak słabszy o 40%. Nic nie odbudują do pełna.','Brakuje wszystkiego. Granatników mniej, atak słabszy o 20%. Nic nie odbudują do pełna.','Dowożą na czas. Granatniki i zwykły nocny atak.','Zapasy po dach. Więcej granatników, atak silniejszy o 20%.']},
 a:{n:'Obrona nieba',b:'obrona nieba',e:['Niebo jest wasze. Ani jednego działa.','Ostatnie działa. Strzelają rzadko.','Działa pilnują nieba.','Las luf. Więcej dział, biją częściej.']},
 z:{n:'Załoga',b:'załoga',e:['Puste koszary. Prawie połowa ludzi mniej.','Braki kadrowe. O jedną piątą ludzi mniej.','Pełne warty.','Przyszły posiłki. O jedną piątą ludzi więcej.']}};
// w który filar bije dana misja
const PHIT={sabotage:'r',chase:'r',masts:'r',supply:'s',convoy:'s',bridge:'s',cave:'s',siren:'s',pilot:'a',recon:'a',river:'a',gate:'a',rescue:'z',hill:'z',sniper:'z',armor:'z'},PBLOCK={bridge:2,escort:1},hitN=(g,alt)=>alt||g=='masts'?3:2;
const frontNew=()=>({r:2,s:2,a:2,z:2}),frontStr=()=>[...PILK].map(k=>G.front[k]).join('');
// stan frontu jedzie w opisie misji: obaj gracze budują z niego tę samą mapę. Misja bez opisu to zwykły dzień
const pil=(k,o=M&&M.o)=>o&&o.fr?+o.fr[PILK.indexOf(k)]:2,ordr=(k,o=M&&M.o)=>!!(o&&o.or&&o.or.includes(k)),PMEN=[.55,.8,1,1.2],PRAID=[.6,.8,1,1.2],raidCut=o=>PRAID[pil('s',o)];
function warOffer(o){return{...o,fr:frontStr(),or:G.front.r>0?G.maj.or:'',mj:majOut()?1+Math.min(8,G.maj.scar)+10*G.maj.i:0}}
const validWar=o=>(o.fr===undefined||typeof o.fr=='string'&&/^[0-3]{4}$/.test(o.fr))&&(o.or===undefined||typeof o.or=='string'&&/^[vrdanm]{0,3}$/.test(o.or))&&(o.mj===undefined||Number.isInteger(o.mj)&&o.mj>=0&&o.mj<100),warPart=o=>({fr:o.fr,or:o.or,mj:o.mj|0});
// kronika: to, o czym będzie się mówić po wojnie
const chron=t=>{G.log.push([G.day,t]);if(G.log.length>60)G.log.shift()};
function pilHit(k,n,news,why){const F=G.front,was=F[k];F[k]=Math.max(0,was-n);const cut=G.plan.includes(k);if(cut)G.plan=G.plan.replace(k,'');if(F[k]<was)news.push(`${why} ${PIL[k].n}: ${was} na ${F[k]}.${cut?' Odbudowa przerwana.':''}`);else if(cut)news.push(why+' Odbudowa przerwana.');if(was>0&&!F[k])chron(PIL[k].n+' wroga przestała istnieć.')}
// w polu: co zniszczone po drodze, tego jutro nie ma. S.sd: działa, magazyny, ludzie
function sideMark(k){if(!S.o||!S.o.fr||S.raid||S.sd&&S.sd[k])return;(S.sd=S.sd||{})[k]=1;say({a:'Działa milczą. Front to poczuje.',s:'Drugi magazyn pusty. Front to poczuje.',z:'Nie ma kto stać na warcie. Front to poczuje.'}[k],170)}
function sideTick2(){if(!M||S.tick%50||!S.o.fr||S.raid)return;if(!M.n0){M.n0={a:M.nests.length,z:M.foes.length};return}
 if(M.n0.a>2&&M.nests.length<=M.n0.a*.4)sideMark('a');if(M.n0.z>9&&M.kd.size>=M.n0.z*.8)sideMark('z');if(M.bs.filter((b,i)=>i&&b.done).length>1)sideMark('s')}
function frontResult(news){if(!G.front||!S.o.fr)return;const g=S.o.goal;if(S.won){const k=PHIT[g];if(k)pilHit(k,hitN(g,S.alt),news,'Cios w cel.');if(PBLOCK[g]){G.block=Math.max(G.block,PBLOCK[g]);if(g=='escort')news.push('Droga jest wasza: tej nocy wróg nic nie odbuduje.')}}
 for(const k in S.sd||{})pilHit(k,1,news,{a:'Rozbite działa.',s:'Ograbione magazyny.',z:'Przetrzebione warty.'}[k])}
// noc wroga: wykonuje zapowiedziany ruch i planuje następny. Bez zaopatrzenia nie odbuduje nic ponad dwa,
// z dobrą łącznością robi dwie rzeczy naraz, a przyciśnięty rzuca rezerwy
function enemyTurn(news){const F=G.front,r=rng(G.seed+G.day*733);if(G.block>0){G.block--;if(G.plan)news.push('Droga zamknięta, wróg nic nie odbudował.')}else for(const k of G.plan)if(F[k]<(F.s>1?3:2)){F[k]++;news.push('Wróg odbudował: '+PIL[k].b+'.')}
 G.plan='';const top=F.s>1?3:2,sum=[...PILK].reduce((a,k)=>a+F[k],0);for(let i=(G.day>6&&F.r>1?1:0)+(sum<4?1:0);i>=0;i--){const L=[...PILK].filter(k=>F[k]<top&&!G.plan.includes(k)).sort((a,b)=>F[a]-F[b]+(r()-.5)*2.6);if(L[0])G.plan+=L[0]}
 majorTurn(news)}
const pips=n=>`<span class="pips" aria-label="siła ${n} z 3">${[0,1,2].map(i=>`<i class="${i<n?'lit':''}${n>2?' hot':''}"></i>`).join('')}</span>`;
const planText=()=>G.block>0?'Droga zamknięta: tej nocy nic nie odbudują.':G.plan?`Tej nocy odbudują: ${[...G.plan].map(k=>PIL[k].b).join(' i ')}. Uderz tam, a nie zdążą.`:'Wróg nic nie planuje.';
// co misja zrobi z frontem: dopisek pod wyborem wyprawy
function frontNote(o){const k=PHIT[o.goal],L=[];if(k)L.push(PIL[k].n+(G.front[k]?` ${G.front[k]} na ${Math.max(0,G.front[k]-hitN(o.goal))}`:' już leży')+(G.plan.includes(k)&&!G.block?', przerywa odbudowę':''));if(PBLOCK[o.goal])L.push(PBLOCK[o.goal]>1?'dwie noce bez odbudowy':'noc bez odbudowy');if(o.goal=='hq')L.push('Siła kwatery '+[...PILK].reduce((a,k)=>a+G.front[k],0)+' z 12');const t=L.join(', ');return t&&t[0].toUpperCase()+t.slice(1)}
const frontStrip=()=>`<div class="front">${[...PILK].map(k=>`<span title="${PIL[k].e[G.front[k]]}">${PIL[k].n} ${pips(G.front[k])}</span>`).join('')}</div><p class="plan">${planText()}${majLine()}</p>`;
// --- widok „Front": mapa sztabowa na stole
const WN={r:[116,68],s:[150,122],a:[46,94],z:[136,164],hq:[164,44],camp:[24,172]};let warBg=null;
function warMap(){if(warBg)return warBg;const[c,g]=mk(320,200),r=rng(93);R(g,0,0,320,200,'#4a3020');for(let y=0;y<200;y+=13){R(g,0,y,320,1,'#2c1a10');for(let i=0;i<26;i++)R(g,r()*320,y+2+r()*10,8+r()*26,1,r()<.5?'#553826':'#40281a')}
 R(g,9,9,190,186,'#24140c');R(g,6,6,190,186,'#d8c89a');for(let i=0;i<500;i++)R(g,7+r()*187,7+r()*183,2+r()*3,1,r()<.5?'#cfbd8c':'#e2d4aa');R(g,6,6,190,1,'#f2e8c8');R(g,6,191,190,1,'#a8966a');for(const x of[68,131])R(g,x,7,1,184,'#c2b080');for(const y of[68,130])R(g,7,y,188,1,'#c2b080');
 for(let y=7;y<191;y++){const x=74+Math.sin(y/19)*9+y*.12|0;R(g,x,y,5,1,'#5f93b8');R(g,x,y,1,1,'#3f6f94');R(g,x+5,y,1,1,'#3f6f94')}
 for(let i=0;i<120;i++){const x=10+r()*180|0,y=12+r()*174|0,n=Object.values(WN).some(p=>hyp(p[0]-x,p[1]-y)<20),v=74+Math.sin(y/19)*9+y*.12;if(n||Math.abs(x-v-2)<9||hyp(x-60,y-30)>70&&hyp(x-150,y-160)>52)continue;R(g,x-2,y-3,5,4,'#6f8a4a');R(g,x-1,y-4,3,2,'#8aa35c');R(g,x,y+1,1,2,'#5a4428')}
 for(let i=0;i<5;i++){const x=112+i*9,y=96-(i%2)*4;for(let j=0;j<6;j++)R(g,x-j,y+j,1,1,'#8a744a');for(let j=0;j<6;j++)R(g,x+j,y+j,1,1,'#8a744a')}
 for(const k of[...PILK,'camp'])road(WN[k],WN.hq,(x,y,i)=>{if(i%3)R(g,x,y,2,1,'#9a4a34')});for(const[x,y]of[[10,10],[190,10],[10,186],[190,186]]){R(g,x-1,y,4,4,'#5a1010');R(g,x-1,y-1,3,3,'#d83a28');R(g,x-1,y-1,1,1,'#ffb0a0')}
 return warBg=c}
function road(a,b,f){const n=hyp(b[0]-a[0],b[1]-a[1])|0;for(let i=0;i<=n;i++){const q=i/n;f(lerp(a[0],b[0],q)+Math.sin(q*3.14)*((a[1]%7)-3)*2|0,lerp(a[1],b[1],q)+Math.sin(q*6.28)*4|0,i)}}
// każdy filar ma swój budynek; im słabszy, tym mniej z niego zostaje
const WART={r(x,y,n){if(!n){limb(X,x-9,y-2,x+6,y-6,2,'#554');limb(X,x-2,y-2,x+9,y,2,'#554');return}const h=12+n*5;limb(X,x-6,y,x,y-h,1,'#223');limb(X,x+6,y,x,y-h,1,'#223');for(let i=6;i<h;i+=6)R(X,x-5+i/5,y-i,11-i/2.4,1,'#334');if(S.tick%40<20)R(X,x-1,y-h-2,3,3,'#ff3322');if(n>1){R(X,x+8,y-9,11,9,'#8a8f98');R(X,x+8,y-9,11,2,'#c4c8d0');R(X,x+12,y-5,3,5,'#223')}if(n>2){limb(X,x-14,y,x-14,y-15,1,'#223');R(X,x-17,y-13,7,1,'#223')}},
 s(x,y,n){if(!n){R(X,x-10,y-3,9,3,'#443');R(X,x+2,y-4,8,4,'#332');return}for(let i=0;i<n;i++){const a=x-14+i*11,b=y-(i%2)*4;R(X,a,b-9,10,9,'#a8763c');R(X,a,b-9,10,2,'#d8a860');R(X,a+4,b-9,1,9,'#6a4420');R(X,a,b-1,10,1,'#4a2c14')}if(n>2){R(X,x-9,y-18,10,8,'#5a6a3a');R(X,x-9,y-18,10,2,'#8a9a5a')}},
 a(x,y,n){if(!n){R(X,x-8,y-3,12,3,'#443');limb(X,x+3,y-1,x+10,y-3,2,'#554');return}for(let i=0;i<n;i++){const a=x-13+i*13,b=y-(i%2)*5;R(X,a-5,b-4,11,4,'#8a7a50');R(X,a-5,b-4,11,1,'#b8a874');const q=S.tick/60+i;limb(X,a,b-5,a+Math.cos(q)*3+3,b-14,2,'#2a2e36');R(X,a-1,b-6,4,3,'#4a525e')}},
 z(x,y,n){if(!n){R(X,x-12,y-2,8,2,'#443');R(X,x+1,y-3,10,3,'#443');return}for(let i=0;i<n;i++){const a=x-15+i*11,b=y-(i%2)*3;for(let j=0;j<8;j++)R(X,a+4-j*.6,b-8+j,j*1.2+2,1,j<2?'#b06a5a':'#8a3a34');R(X,a+3,b-4,3,4,'#2a1010')}}};
function warDraw(){X.drawImage(warMap(),0,0);const F=G.front,T=S.tick;
 // zamiar wroga: ciężarówki jadą z kwatery do odbudowywanego filaru
 if(!G.block)for(const k of G.plan)for(let i=0;i<3;i++){const q=1-((T/170+i*.12)%1);const a=WN[k],b=WN.hq,x=lerp(a[0],b[0],q)+Math.sin(q*3.14)*((a[1]%7)-3)*2|0,y=lerp(a[1],b[1],q)+Math.sin(q*6.28)*4|0;R(X,x-4,y-5,8,5,'#1c1014');R(X,x-3,y-4,4,3,'#d83a28');R(X,x+1,y-3,2,2,'#ffcc66')}
 for(const k of PILK){const[x,y]=WN[k],n=F[k];circleFlat(x,y+1,18,7,'rgba(60,40,20,.22)');WART[k](x,y,n);if(!n)for(let i=0;i<4;i++)R(X,x-2+Math.sin(T/14+i)*3,y-8-i*5-(T>>2)%5,4,3,['#5a5248','#6e665a','#857c6e','#9c9382'][i]);
  R(X,x-13,y+5,27,7,'#24140c');for(let i=0;i<3;i++)R(X,x-12+i*9,y+6,7,5,i<n?n>2?'#ff5533':'#e0a030':'#5a4632');if(G.plan.includes(k)&&!G.block&&T%50<34){R(X,x+16,y+4,9,9,'#24140c');R(X,x+19,y+5,3,7,'#ff5533');R(X,x+17,y+7,7,3,'#ff5533')}}
 // kwatera i obóz
 {const[x,y]=WN.hq,s=[...PILK].reduce((a,k)=>a+F[k],0);R(X,x-15,y-14,31,16,'#3a3f48');R(X,x-15,y-14,31,3,'#6a717e');R(X,x-10,y-20,9,7,'#3a3f48');R(X,x+3,y-23,8,10,'#3a3f48');for(let i=0;i<4;i++)R(X,x-12+i*7,y-8,4,3,T%90<70?'#ffcc55':'#7a5a22');R(X,x-1,y-6,5,8,'#14161c');limb(X,x+7,y-23,x+7,y-34,1,'#223');R(X,x+8,y-34+(T>>4)%2,9,5,'#a02222');R(X,x-15,y+5,31,4,'#24140c');R(X,x-14,y+6,Math.round(29*s/12),2,'#ff5533')}
 {const[x,y]=WN.camp;for(let i=0;i<12;i++)R(X,x-i*.7,y-12+i,i*1.4+1,1,'#5a7038');for(let i=0;i<7;i++)R(X,x-i*.35,y-7+i,i*.7+1,1,'#1c140c');limb(X,x+9,y,x+9,y-18,1,'#332');X.drawImage(flag(armyId()),0,0,24,16,x+10,y-18+(T>>4)%2,12,8)}}
const circleFlat=(x,y,a,b,c)=>{for(let j=-b;j<=b;j++){const w=Math.round(Math.sqrt(1-j*j/b/b)*a);R(X,x-w,y+j,w*2,1,c)}};
function warUI(){const E=$('circle');if(!G||S.look!='war')return;const m=G.maj;
 E.innerHTML=`<div class="kitlist war"><h3>Front</h3><p>${planText()}</p>${[...PILK].map(k=>`<section><b>${PIL[k].n}</b> ${pips(G.front[k])}<small>${PIL[k].e[G.front[k]]}</small></section>`).join('')}${majCard()}${G.log.length?`<details id="chr"><summary>Kronika wojny</summary>${chronHtml(14)}</details>`:''}<button id="wback" data-look="">Do obozu</button></div>`}
const chronHtml=n=>G.log.slice(-n).reverse().map(([d,t])=>`<small>Dzień ${d}. ${t}</small>`).join('');
