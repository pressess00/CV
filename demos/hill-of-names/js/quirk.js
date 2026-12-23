// Wady i dziwactwa: każdy coś ma, i każda wada coś daje. Obraz zależy od tego, kto prowadzi.
// FATE=0 wyłącza losowanie wad i samoczynne rozmowy (używają tego testy).
let FATE=1;
const QUIRK={dalton:{n:'Daltonista',t:'Widzi świat w szarości, za to kamuflaż go nie oszuka: zaznacza każdego wroga w pobliżu.',s:'Który to czerwony? Aha. Ten, co strzela.'},
 krotko:{n:'Krótkowidz',t:'Z daleka widzi plamy, za to z bliska bije o połowę mocniej.',s:'Tam ktoś stoi. Albo krzak.'},
 daleko:{n:'Dalekowidz',t:'Pod nogami widzi mgłę, za to sięga wzrokiem i kulą dalej.',s:'Mapę potrzymaj mi dalej.'},
 luneta:{n:'Widzi jak przez rurę',t:'Po bokach czerń, za to w środku trafia bez pudła.',s:'Boki mi pilnujcie.'},
 kurza:{n:'Kurza ślepota',t:'Po zmroku nie widzi prawie nic, za to za dnia strzela najcelniej.',s:'Zgaście światło, a mnie nie ma.'},
 sepia:{n:'Nostalgik',t:'Widzi wszystko jak na starym zdjęciu, za to przyjaźnie przy nim rosną dwa razy szybciej.',s:'Dawniej i błoto było lepsze.'},
 zwidy:{n:'Miewa zwidy',t:'Widzi wrogów, których nie ma, za to jest czujny: ci prawdziwi widzą was później.',s:'Ich było dwunastu. Dobrze, sześciu.'},
 zapomina:{n:'Zapominalski',t:'Prowadzi bez mapki i zegara, za to znajduje rzeczy, których nie szukał.',s:'Gdzie my to... O, konserwa!'},
 bolu:{n:'Nie czuje bólu',t:'Nie wiadomo, ile mu zostało, za to cios go nie zatrzymuje.',s:'Krwawię? Skąd wiesz?'},
 kolos:{n:'Wielkolud',t:'Łatwo w niego trafić, za to znosi ranę więcej i dźwiga za dwóch.',s:'Nie ma hełmu w moim rozmiarze.'},
 maly:{n:'Mikrus',t:'Uniesie mniej, za to kule przechodzą mu nad głową.',s:'Schylać się? Po co?'},
 wierci:{n:'Wiercipięta',t:'Każda robota trwa u niego dłużej, za to biega najszybciej.',s:'Idziemy? Idziemy już?'},
 klnie:{n:'Klnie jak szewc',t:'W budynku go słychać, za to psy wolą go omijać.',s:'#@%&! Znaczy: dzień dobry.'},
 hipo:{n:'Hipochondryk',t:'Ciągle umiera, więc na każdą wyprawę zabiera własny opatrunek.',s:'To koniec. Czuję w łokciu.'},
 pacyf:{n:'Nie strzela do ludzi',t:'Nie odda strzału, za to ranny przy nim wstaje szybko i bez opatrunku.',s:'Noszę karabin, bo mi kazali.'},
 kolysze:{n:'Zawroty głowy',t:'W powietrzu i na wieży świat mu faluje, za to przyklejony do ziemi rzadziej obrywa.',s:'Ziemia. Kocham ziemię.'},
 lunatyk:{n:'Lunatyk',t:'Odpoczynek go nie leczy, za to rano wraca z czymś w kieszeni.',s:'Dlaczego mam mokre buty?'}};
const quirkRoll=n=>{const r=rng(nameNum(n)+7),k=Object.keys(QUIRK);return r()<.75?k[r()*k.length|0]:''};
const isQ=(m,k)=>!!m&&m.fl==k,hasQ=k=>!!S.men&&S.men.some(m=>m.hp>0&&m.fl==k),leadQ=k=>isQ(lead(),k);
// czyimi oczami patrzymy
const eyesOf=()=>['side','in','out'].includes(S.mode)?S.who:['top','fly','jump','cave','boat','lift','emb'].includes(S.mode)?lead():null;
const packBonus=()=>(S.men||[]).reduce((a,m)=>a+(m.hp>0?m.fl=='kolos'?6:m.fl=='maly'?-3:0:0),0),hitW=m=>m.fl=='kolos'?6:m.fl=='maly'?2.6:4,hitH=m=>m.fl=='kolos'?8:m.fl=='maly'?4.4:6;
const quirkDmg=(m,d)=>(m.fl=='krotko'&&d<80?1.5:1)*griefDmg(m),quirkSpread=m=>m.fl=='luneta'?.55:m.fl=='kurza'&&S.light>1500?.65:1;
// kto prowadzi, ten się przedstawia: za pierwszym razem całym zdaniem
function quirkSay(m){const q=QUIRK[m.fl];if(!q)return say(m.n+' prowadzi.',60);if(m.qs)return say(`${m.n} prowadzi. ${q.n}.`,90);m.qs=1;say(`${m.n}: „${q.s}"`,170)}
// --- obraz
const[blurC,blurG]=mk(80,50),[waveC,waveG]=mk(320,200);
function eyeAt(m){if(S.mode=='side')return S.p?{x:S.p.x,y:S.p.y-14}:{x:160,y:100};if(S.mode=='top'&&!S.tower){const q=S.ride||m;if(C3){const p=proj(q.x,q.y,10);return p.d<16?{x:160,y:120}:{x:p.x,y:p.y}}return{x:PX(q.x),y:PY(q.y-6)}}if(S.mode=='fly'&&!C3&&S.fly)return{x:PX(S.fly.x),y:PY(S.fly.y-6)};return{x:160,y:104}}
// klocki 4x4 poza kołem albo w kole: tak Amiga udawała rozmycie
function blur4(p,r0,inside){blurG.imageSmoothingEnabled=true;blurG.clearRect(0,0,80,50);blurG.drawImage(cv,0,0,80,50);const cx=Math.round(p.x/4),cy=p.y/4,q=r0/4;for(let j=0;j<50;j++){const d=Math.abs(j+.5-cy),w=d<q?Math.round(Math.sqrt(q*q-d*d)):0,a=clamp(cx-w,0,80),b=clamp(cx+w,0,80);if(inside){if(b>a)X.drawImage(blurC,a,j,b-a,1,a*4,j*4,(b-a)*4,4)}else{if(a>0)X.drawImage(blurC,0,j,a,1,0,j*4,a*4,4);if(b<80)X.drawImage(blurC,b,j,80-b,1,b*4,j*4,(80-b)*4,4)}}}
function outside(p,r0,c){X.fillStyle=c;for(let y=0;y<200;y+=2){const d=Math.abs(y+1-p.y),w=d<r0?Math.round(Math.sqrt(r0*r0-d*d)*1.25/2)*2:0,a=Math.round(p.x-w),b=Math.round(p.x+w);if(!w){X.fillRect(0,y,320,2);continue}if(a>0)X.fillRect(0,y,a,2);if(b<320)X.fillRect(b,y,320-b,2)}}
const tint=(op,c,a)=>{X.globalCompositeOperation=op;X.globalAlpha=a;X.fillStyle=c;X.fillRect(0,0,320,200);X.globalAlpha=1;X.globalCompositeOperation='source-over'};
function brackets(x,y,w,h,c){x=Math.round(x);y=Math.round(y);for(const[a,b,s,t]of[[-w,-h,1,1],[w,-h,-1,1],[-w,h,1,-1],[w,h,-1,-1]]){R(X,x+a-(s<0?2:0),y+b,3,1,c);R(X,x+a,y+b-(t<0?2:0),1,3,c)}}
function quirkView(){const m=eyesOf(),k=m&&m.hp>0&&m.fl||'';if(S.qk!=k){S.qk=k;S.qt=S.tick}if(!k||!FATE&&!m.show)return;const a=calm?1:clamp((S.tick-S.qt+1)/22,0,1),e=eyeAt(m);
 if(k=='dalton'){tint('saturation','#808080',a);if(S.mode=='top'&&S.tick%50<40){for(const o of[...M.foes,...M.nests,...(M.mines||[])]){if(hyp(o.x-m.x,o.y-m.y)>270)continue;const p=C3?proj(o.x,o.y,7):{x:PX(o.x),y:PY(o.y-6),d:99};if(p.d>16&&p.x>0&&p.x<320&&p.y>0&&p.y<200)brackets(p.x,p.y,C3?clamp(900/p.d,3,16):7,C3?clamp(1300/p.d,4,22):9,'#ffffff')}}if(S.mode=='side')for(const g of AB.I.gs)if(S.tick%50<40)brackets(g.x,g.y-13,9,15,'#ffffff')}
 if(k=='sepia')tint('color','#b08040',a*.88);
 if(k=='krotko')blur4(e,lerp(240,S.mode=='side'?64:74,a));if(k=='daleko')blur4(e,30*a,1);
 if(k=='luneta'){const r0=lerp(230,S.mode=='side'?72:80,a);outside(e,r0+10,'rgba(0,0,8,.55)');outside(e,r0,'rgba(0,0,8,.9)')}
 if(k=='kurza'){const d=S.mode=='side'?AB.I.dark?.6:.3:S.light===undefined||S.raid?.6:clamp((5200-S.light)/3600,0,1)*.72;if(d>.03){outside(e,64,`rgba(0,0,12,${(d*.6*a).toFixed(2)})`);outside(e,42,`rgba(0,0,12,${(d*.6*a).toFixed(2)})`)}}
 if(k=='kolysze'&&(['fly','jump','lift','boat'].includes(S.mode)||S.tower||S.landed&&S.tick-S.landed<120)&&!calm){waveG.clearRect(0,0,320,200);waveG.drawImage(cv,0,0);for(let y=0;y<200;y+=4)X.drawImage(waveC,0,y,320,4,Math.round(Math.sin(y/21+S.tick/16)*6*a),y,320,4)}}
// zwidy: stoją, mierzą, a gdy podejdziesz, nikogo nie ma
function ghostTick(L){if(!isQ(L,'zwidy')||S.raid){S.gh=null;return}S.gh=S.gh||[];S.gh=S.gh.filter(q=>{q.dx=(L.x-q.x)/(hyp(L.x-q.x,L.y-q.y)||1);q.dy=(L.y-q.y)/(hyp(L.x-q.x,L.y-q.y)||1);if(--q.t>0&&hyp(q.x-L.x,q.y-L.y)>62)return true;puff(q.x,q.y-6,['#ccddee','#8899bb'],10,1);return false});
 if(S.tick%170==0&&S.gh.length<3){const a=Math.random()*6.3,d=95+Math.random()*60,x=L.x+Math.cos(a)*d,y=L.y+Math.sin(a)*d*.75;if(!solid(x,y)&&!inWater(x,y)&&x>20&&x<MW-20&&y>40&&y<MH-20)S.gh.push({x,y,dx:0,dy:1,ph:0,mv:0,t:300})}}
// przekleństwa w dymku
const BUB=['.#.#. ##### .#.#. ##### .#.#.','.###. #.#.# #.### #.... .###.','..#.. ..#.. ..#.. ..... ..#..','##..# ##.#. ..#.. .#.## #..##'].map(s=>s.split(' '));
function curse(m,n=46){if(m&&m.fl=='klnie')S.bub={m,t:n}}
function bubble(){const b=S.bub;if(!b)return;if(--b.t<=0||b.m.hp<=0){S.bub=null;return}const p=S.mode=='side'?{x:S.p.x,y:S.p.y-32}:S.mode=='top'?C3?proj(b.m.x,b.m.y,22):{x:PX(b.m.x),y:PY(b.m.y)-18}:null;if(!p)return;const x=clamp(Math.round(p.x)-15,2,288),y=clamp(Math.round(p.y)-13,2,180);R(X,x-1,y,32,11,'#000022');R(X,x,y-1,30,13,'#000022');R(X,x,y,30,11,'#ffffff');R(X,x+12,y+11,4,2,'#ffffff');BUB.forEach((g,i)=>g.forEach((s,j)=>[...s].forEach((c,q)=>{if(c=='#')R(X,x+3+i*7+q,y+3+j,1,1,i%2?'#cc2222':'#222244')})))}
// wielkolud i mikrus z boku: ten sam rysunek, inna skala, dalej twarde piksele
const[szv,szg]=mk(64,64);function bigQ(m,x,y,f,pose,ph,c,flash){const s=m.fl=='kolos'?1.25:m.fl=='maly'?.8:1;if(s==1)return big(X,x,y,f,pose,ph,c,flash);szg.clearRect(0,0,64,64);big(szg,32,54,f,pose,ph,c,flash);X.drawImage(szv,Math.round(x-32*s),Math.round(y-54*s),Math.round(64*s),Math.round(64*s))}
const quirkLine=m=>QUIRK[m.fl]?` <i class="qk">${QUIRK[m.fl].n}</i>`:'';
