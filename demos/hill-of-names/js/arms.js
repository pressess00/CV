// Broń oddziału: co zamontowane, ile to daje i które krainy otwiera. Cały oddział nosi ten sam model.
// Druga połowa pliku: plecaki, ładownia śmigłowca i słońce, które goni do domu.
const GUNS={kb:{n:'Karabin',note:'Do wszystkiego.',lv:1,s:{dmg:1,cd:9,spr:1,rng:36,aim:135,mag:30,rel:60,noi:190,mov:0,veh:1}},
 pm:{n:'Pistolet',note:'Zawsze przy boku. Lekki i cichszy.',lv:1,s:{dmg:.8,cd:8,spr:.9,rng:26,aim:105,mag:17,rel:32,noi:130,mov:.14,veh:.3}},
 lk:{n:'Karabin maszynowy',note:'Ściana ognia. Ciężki.',lv:1,cost:{scrap:6,part:3},s:{dmg:1,cd:5.5,spr:1.25,rng:40,aim:145,mag:100,rel:130,noi:220,mov:-.12,veh:1.4}},
 sw:{n:'Wyborowy',note:'Jeden strzał, daleko.',lv:2,cost:{wood:3,scrap:5,part:3},s:{dmg:3,cd:25,spr:.25,rng:54,aim:195,mag:6,rel:80,noi:230,mov:-.04,veh:2.2}},
 pp:{n:'Przeciwpancerny',note:'Rakieta na pojazdy. Zużywa granat.',lv:2,cost:{scrap:6,part:4},s:{dmg:4.5,cd:20,spr:.1,rng:62,aim:200,mag:1,rel:120,noi:260,mov:-.06,veh:1}}};
// główna broń oddziału to jedna z trzech; pistolet jest zawsze, wyrzutnia dochodzi po zakupie
const MAINS=['kb','lk','sw'];
// drobne różnice między wzorami: mnożniki i dodatki jak przy częściach
const BULL={m:{rel:1.12},a:{mov:.03}},M762={m:{dmg:1.36,cd:1.15,mag:.67,rng:1.12,noi:1.08}},K762={m:{dmg:1.12,cd:1.08,spr:1.08}},MG5={m:{cd:1.03},a:{mov:.04}},MG7={m:{dmg:1.15,cd:1.06}},MG42={m:{cd:.86,spr:1.2,mag:1.2,rel:1.1}},LAP={m:{dmg:1.15,rel:1.12,rng:1.06}},SAUTO={m:{dmg:.72,cd:.7,spr:1.25,mag:1.7}};
const MODL={aug:BULL,aug14:BULL,l85:BULL,vhs2:BULL,g3:M762,rk62:K762,m19:K762,sig550:{m:{spr:.85,mag:.67}},c8:{a:{mov:.02}},ak74:{m:{cd:.96,spr:1.05}},md86:{m:{cd:.96,spr:1.05}},
 minimi:MG5,minimi3:MG5,lmg05:MG5,mg4:MG5,negev:MG5,ukm:MG7,pkm:MG7,md66:MG7,m84mg:MG7,mag:MG7,mg5:MG7,m60:MG7,mg3:MG42,mg74:MG42,trg:LAP,trgm10:LAP,awm:LAP,l115:LAP,axmc:LAP,svd:SAUTO,psl:SAUTO,m14:SAUTO,hk417:SAUTO,scarh:SAUTO,
 m1911:{m:{dmg:1.4,mag:.42}},makarov:{m:{mag:.58,noi:.8,cd:.94}},usp:{m:{mag:.89,spr:.92}},javelin:{m:{rel:1.35},a:{lock:1}},akeron:{m:{rel:1.35},a:{lock:1}},nlaw:{m:{rel:1.2},a:{lock:1}},gustaf:{m:{rel:.85}},m72:{m:{rel:.75,dmg:.8}}};
// m: mnożniki, a: dodatki do statystyk broni
const PARTS={dot:{s:'sight',n:'Kolimator',note:'Celniej. Czerwona kropka.',cost:{scrap:2,part:1},m:{spr:.65},a:{aim:12}},
 scope:{s:'sight',n:'Luneta',note:'Widzisz i bijesz dalej.',cost:{scrap:3,part:2},m:{rng:1.3,aim:1.3,spr:.8}},
 term:{s:'sight',n:'Termowizor',note:'Wróg świeci w mroku.',cost:{scrap:4,part:4},lv:2,m:{spr:.7,aim:1.12}},
 brake:{s:'muzzle',n:'Hamulec',note:'Mniej szarpie, szybciej bije.',cost:{scrap:3},m:{spr:.8,cd:.9,noi:1.15}},
 supp:{s:'muzzle',n:'Tłumik',note:'Trzy razy ciszej.',cost:{scrap:2,cloth:2,part:1},m:{noi:.33,rng:.92}},
 long:{s:'barrel',n:'Długa lufa',note:'Dalej i mocniej w pancerz.',cost:{scrap:4},m:{rng:1.22,aim:1.12,veh:1.4},a:{mov:-.02}},
 short:{s:'barrel',n:'Krótka lufa',note:'Zwinnie i szybko.',cost:{scrap:2},m:{cd:.86,rng:.84},a:{mov:.07}},
 heavy:{s:'barrel',n:'Ciężka lufa',note:'Mocniejszy strzał.',cost:{scrap:5,part:2},m:{dmg:1.4,veh:1.3},a:{mov:-.05}},
 grip:{s:'under',n:'Chwyt',note:'Trzyma serię w miejscu.',cost:{wood:2,scrap:1},m:{spr:.72}},
 laser:{s:'under',n:'Laser',note:'Wskazuje cel promieniem.',cost:{scrap:2,part:2},m:{spr:.8},a:{aim:24}},
 gl:{s:'under',n:'Granatnik',note:'Granat leci dwa razy dalej.',cost:{scrap:4,part:3},lv:2,a:{gl:1,mov:-.03}},
 big:{s:'mag',n:'Długi magazynek',note:'Półtora raza więcej kul.',cost:{scrap:2},m:{mag:1.5}},
 twin:{s:'mag',n:'Podwójny',note:'Przeładunek o połowę krótszy.',cost:{scrap:1,cloth:2},m:{rel:.5}},
 drum:{s:'mag',n:'Bęben',note:'Ponad dwa razy więcej kul.',cost:{scrap:5,part:1},m:{mag:2.4,rel:1.15},a:{mov:-.05}},
 ap:{s:'mag',n:'Przebijające',note:'Kule idą przez kamizelkę.',cost:{scrap:3,part:3},lv:2,m:{dmg:1.6,veh:1.5}},
 light:{s:'stock',n:'Kolba lekka',note:'Oddział biegnie szybciej.',cost:{scrap:2},a:{mov:.09},m:{spr:1.08}},
 tact:{s:'stock',n:'Kolba składana',note:'Celniej, szybszy przeładunek.',cost:{wood:2,scrap:3},m:{spr:.76,rel:.85}}};
const SLOTN={sight:'Celownik',muzzle:'Wylot',barrel:'Lufa',under:'Pod lufą',mag:'Magazynek',stock:'Kolba',camo:'Malowanie'};
const STDN={sight:'Muszka',muzzle:'Bez nakładki',barrel:'Zwykła',under:'Nic',mag:'Zwykły',stock:'Zwykła'};
const armsNew=()=>({cur:'kb',own:['kb','pm'],parts:[],paint:['stal','mundur','oliwka','drewno'],fit:{kb:{},pm:{},lk:{},sw:{},pp:{}},camo:{kb:'stal',pm:'stal',lk:'stal',sw:'stal',pp:'stal'}});
const PAINT={dzungla:{cloth:1,herb:1},pustynia:{cloth:1,wood:1},zima:{cloth:2},tygrys:{cloth:1,scrap:2},zloto:{part:6}};
function armsLoad(g){const n=armsNew(),a=g.arms;g.arms=a&&MAINS.includes(a.cur)?{...n,...a,fit:{...n.fit,...a.fit},camo:{...n.camo,...a.camo}}:n;g.sec=g.sec|0;for(const k in RES)g.res[k]=g.res[k]||0;return g}
let gunMemo={k:''};
function statsOf(id,fit){const s={gl:0,lock:0,...GUNS[id].s},put=p=>{if(!p)return;for(const k in p.m)s[k]*=p.m[k];for(const k in p.a)s[k]+=p.a[k]};put(MODL[mdlOf(id)]);for(const q of SLOTS)put(PARTS[fit[q]]);s.mag=Math.max(1,Math.round(s.mag));s.rel=Math.round(s.rel);return s}
// statystyki broni w rękach; pamiętane, bo pyta o nie każdy strzał
function gun(){const a=G&&G.arms;if(!a)return gunMemo.k=='-'?gunMemo.s:(gunMemo={k:'-',s:statsOf('kb',{})}).s;const c=curGun(),f=a.fit[c],k=armyId()+c+SLOTS.map(s=>f[s]||'').join();if(gunMemo.k!=k)gunMemo={k,s:statsOf(c,f)};return gunMemo.s}
// co oddział trzyma teraz: w obozie broń na stole, w polu wybrana klawiszem. Rakiet nie odpala się pod dachem ani z wieży
let viewGun='';
function curGun(){if(!G||!G.arms)return'kb';if(S.mode=='camp')return viewGun||G.arms.cur;const g=S.gn;return!g||g=='pp'&&(S.mode!='top'||S.tower)?G.arms.cur:g}
const fitted=()=>G&&G.arms?G.arms.fit[curGun()]:{},curCamo=()=>G&&G.arms?G.arms.camo[curGun()]:'stal';
const arsenal=()=>[G.arms.cur,'pm',...(G.arms.own.includes('pp')?['pp']:[])];
function swapGun(i){const L=arsenal();let g=i===undefined?L[(L.indexOf(S.gn||L[0])+1)%L.length]:L[i];if(!g){say('Nie masz wyrzutni. Kup ją w zbrojowni.',90);return}if(g=='pp'&&(S.mode!='top'||S.tower)){if(i!==undefined){say('Tu nie wolno odpalać rakiet.',80);return}g=L[0]}if(g==(S.gn||L[0]))return;S.gn=g;S.rl=0;S.cd=Math.max(S.cd||0,8);sfx.ready();say(gunName(g)+'.',70)}
// kreski w zbrojowni, 0-1
const barsOf=s=>[['Siła',s.dmg/4.5],['Tempo',5/s.cd],['Celność',.62/(s.spr+.4)],['Zasięg',s.rng/80],['Cisza',1-s.noi/265],['Magazynek',Math.sqrt(s.mag/240)],['Zwinność',.5+s.mov*2.2]].map(([n,v])=>[n,clamp(v,.03,1)]);
// poziom zbrojowni liczy każde ulepszenie; od niego zależy, dokąd oddział sięga
const LVN=[0,0,4,9],SEC=[{n:'Pogranicze',lv:1,note:'Dżungla, pustynia i śnieg.'},{n:'Bagna',lv:2,b:'swamp',note:'Wróg w kamizelkach. Dwa razy więcej łupu.'},{n:'Popielisko',lv:3,b:'ash',note:'Lawa, pancerze i kwatera wroga. Trzy razy więcej łupu.'}];
const armPts=()=>G.arms.own.length-2+G.arms.parts.length,armLv=()=>armPts()>=LVN[3]?3:armPts()>=LVN[2]?2:1;
const odm=(n,a,b,c)=>n==1?a:n%10>1&&n%10<5&&(n%100<10||n%100>20)?b:c;
function lvText(){const l=armLv();if(l>2)return'Zbrojownia 3. Wszystkie krainy otwarte.';const n=LVN[l+1]-armPts();return`Zbrojownia ${l}. Do krainy ${SEC[l].n}: jeszcze ${n} ${odm(n,'ulepszenie','ulepszenia','ulepszeń')}.`}
// oferta przeniesiona do wybranej krainy: ta sama robota, trudniejszy teren
function secOffer(o){if(o.goal=='hill')return o;const s=o.goal=='hq'?2:Math.min(G.sec|0,armLv()-1);if(!s)return o;let g=o.goal;if(s==2&&(g=='bridge'||g=='river'))g='convoy';return{...o,goal:g,sec:s,biome:SEC[s].b,day:Math.min(99,G.day+s*2)}}
const secOf=()=>M&&M.o&&M.o.sec|0;
const canPay=c=>Object.keys(c||{}).every(k=>G.res[k]>=c[k]),pay=c=>{for(const k in c||{})G.res[k]-=c[k]};
// kupno i montaż; zwraca opis dla gracza
function armBuy(slot,id){const a=G.arms,lv=armLv(),g=slot=='gun'?id:curGun();let cost,have,need=1;if(slot=='gun'){cost=GUNS[id].cost;have=a.own.includes(id);need=GUNS[id].lv}else if(slot=='camo'){cost=PAINT[id];have=a.paint.includes(id)}else{if(id&&!fits(g,id))return'';const p=PARTS[id];have=!p||a.parts.includes(id);cost=p&&p.cost;need=p&&p.lv||1}
 if(!have){if(lv<need||!canPay(cost))return'';pay(cost);(slot=='gun'?a.own:slot=='camo'?a.paint:a.parts).push(id)}
 if(slot=='gun'){viewGun=id;if(MAINS.includes(id))a.cur=id}else if(slot=='camo')a.camo[g]=id;else if(id)a.fit[g][slot]=id;else delete a.fit[g][slot];save();return have?'fit':armLv()>lv?'level':'buy'}

// --- strzał: magazynek i przeładowanie wspólne dla całego oddziału
Object.assign(sfx,{gun(){const s=gun(),q=s.noi<100;if(curGun()=='pp'){noise(.9,.5,700);beep('sawtooth',90,300,.4,.2)}else if(q){noise(.07,.16,1100);beep('triangle',240,120,.05,.05)}else if(s.dmg>=3&&s.cd>18){noise(.42,.42,1500);beep('sine',150,42,.24,.22)}else{noise(s.mag>70?.14:.1,.22+s.dmg*.03,s.cd<7?3200:2400);if(s.dmg>1.4)beep('sine',130,60,.09,.12)}},
 reload(){beep('square',240,180,.05,.05);setTimeout(()=>beep('square',330,420,.05,.05),160)},ready(){beep('square',600,300,.05,.06);noise(.05,.12,2600)}});
// każda broń ma własny magazynek; rakiety schodzą z zapasu granatów
const magNow=()=>{const g=curGun(),m=S.mags||(S.mags={});return m[g]===undefined?gun().mag:Math.min(m[g],gun().mag)},magSet=n=>{magNow();S.mags[curGun()]=n};
function trigger(){if(S.rl>0)return false;{const q=eyesOf();if(isQ(q,'pacyf')&&(S.mode!='top'||S.tower||alive().every(m=>m.fl=='pacyf'))){if(S.tick%40<2)say(q.n+gw(q.n,': ja nie strzelam. Zmień mnie.',': ja nie strzelam. Zmień mnie.'),90);return false}}const n=magNow();if(n<=0){reload();return false}if(curGun()=='pp'){if(G.items.grenade<1){if(S.tick%50<2)say('Brak granatów do wyrzutni.',80);return false}G.items.grenade--;hud()}magSet(n-1);sfx.gun();if(n<=1)reload();return true}
function reload(){const g=gun();if(S.rl>0||magNow()>=g.mag)return;S.rl=Math.max(1,Math.round(g.rel*(S.men&&S.men[0]&&S.men[0].tr=='strzelec'?.8:1)*(S.men&&hasP(S.men,'rece')?.75:1)));S.rl0=S.rl;sfx.reload()}
function armTick(){if(S.rl>0&&--S.rl==0){magSet(gun().mag);sfx.ready()}for(const i of[0,1,2])if(hit('w'+i))swapGun(i);if(hit('w'))swapGun()}
// rakieta: leci prosto albo skręca za pojazdem, wybucha o pierwszą przeszkodę
function rocket(m,dx,dy,t){const g=gun();S.sh.push({x:m.x+dx*10,y:m.y-7+dy*8,vx:dx*2.2,vy:dy*2.2,l:g.rng,o:m,rk:g.dmg*g.veh,lk:g.lock&&t&&(M.trucks.includes(t)||M.nests.includes(t))?t:null});puff(m.x-dx*10,m.y-7-dy*8,['#ddddcc','#aaaaaa','#ffbb55'],16,1.6);S.shake=6;ev('nd',Math.round(m.x),Math.round(m.y),Math.round(m.x+dx*g.rng*4),Math.round(m.y+dy*g.rng*4),1)}
function rocketStep(b){const v=b.ap?7:Math.min(5.4,hyp(b.vx,b.vy)+.22),t=b.lk;let a=Math.atan2(b.vy,b.vx);if(t&&t.hp>0)a+=clamp(ang(Math.atan2(t.y-6-b.y,t.x-b.x)-a),-.09,.09);b.vx=Math.cos(a)*v;b.vy=Math.sin(a)*v;if(!b.ap||S.tick%2)S.fx.push({x:b.x-b.vx,y:b.y-b.vy,vx:(Math.random()-.5)*.3,vy:-.25,c:S.tick%3?'#ccccbb':'#ff9933',l:20+Math.random()*12});b.x+=b.vx;b.y+=b.vy;const near=(o,r,k=6)=>hyp(o.x-b.x,o.y-k-b.y)<r;
 const on=--b.l<0||M.trucks.some(t=>near(t,16))||M.nests.some(n=>near(n,11))||M.foes.some(e=>near(e,8))||M.bs.some(q=>!q.ruin&&b.x>q.x&&b.x<q.x+BW&&b.y>q.base-BD-10&&b.y<q.base-6)||inCave(b.x,b.y+8,-6)||M.props.some(p=>!p.z&&p.w&&inProp(p,b.x,b.y+6,-1));if(!on)return true;
 const T=M.trucks.filter(t=>near(t,24));boom(b.x,b.y+6);for(const t of T)if(M.trucks.includes(t))hitTruck(t,b.rk);return false}
// co ile klatek wolno strzelać w widokach, które mierzą czas inaczej
const fireGap=k=>Math.max(3,Math.round(gun().cd*k));
// zapas kul: rządek kresek, w czasie przeładowania pasek
const gunIcons={};let icoB=null;
function gunIcon(id,on,camo){const k=gunKey(id,on,camo);if(gunIcons[k])return gunIcons[k];icoB=icoB||g3new(64,26);const[x0,x1]=gunSpan(id,on),L=x1-x0+2,C=g3cam([(x0+x1)/2,-900,-4],[(x0+x1)/2,0,-4],900*Math.min(1.1,60/L)),B=icoB;g3clear(B);g3mesh(B,C,gunMesh(id,on,camo,0),m3t(0,0,0),{amb:[.95,.95,1],dir:[{d:vn([-.2,-.7,.9]),c:[1.1,1,.85]}],pt:[]});const[c,g]=mk(64,26);g.drawImage(g3show(B),0,0);g.globalCompositeOperation='destination-over';for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const[d,h]=mk(64,26);h.drawImage(B.c,0,0);h.globalCompositeOperation='source-in';R(h,0,0,64,26,'#0a0a16');g.drawImage(d,a,b)}return gunIcons[k]=c}
function ammoBar(x,y){const g=gun(),n=magNow(),w=46;X.drawImage(gunIcon(curGun(),fitted(),curCamo()),x-6,y-27);R(X,x-2,y-2,w+4,8,'rgba(0,0,20,.62)');if(S.rl>0){R(X,x,y,w,4,'#334');R(X,x,y,Math.round(w*(1-S.rl/S.rl0)),4,'#ff9933');return}const k=Math.min(23,g.mag),f=Math.ceil(n/g.mag*k);for(let i=0;i<k;i++)R(X,x+i*w/k,y,Math.max(1,w/k-1),4,i<f?n<=g.mag*.2?'#ff5533':'#ffdd66':'#445')}
// trafienie wroga: kamizelka i pancerz biorą na siebie część strzałów
function hitFoe(e,q,by,rem){if(!rem&&e.hp-q>0)dmg('f',e.id,q);e.hp-=q;if(e.hp>.01){sfx.clang();puff(e.x,e.y-6,['#ddeeff','#99aabb','#ffee88'],5,1.2);e.hit=8;return}if(!rem)killFoe(e,by)}
// huk ściąga tych, którzy go usłyszą; liczy go właściciel wrogów
function gunNoise(x,y){if(guest()||S.tick%3)return;const n=gun().noi*.8;for(const e of M.foes)if(!e.dog&&!e.off&&!e.mj&&hyp(e.x-x,e.y-y)<n){e.hr=150;e.nx=x;e.ny=y}}

// --- plecaki: ile udźwignie oddział, reszta zostaje na ziemi w worku
const WORTH={food:1,wood:1,cloth:2,herb:2,scrap:3,part:9},HOLD=24;
const packCap=()=>S.raid?999:Math.max(6,8+S.men.filter(m=>m.hp>0).length*6+(G.up.pack||0)*8+packBonus()),packLoad=(b=S.bag)=>Object.values(b).reduce((a,n)=>a+n,0);
const cheapest=k=>Object.keys(S.bag).filter(q=>S.bag[q]>0&&WORTH[q]<WORTH[k]).sort((a,b)=>WORTH[a]-WORTH[b])[0];
const canTake=k=>k in ITEM||packLoad()<packCap()||!!cheapest(k);
// wkłada do plecaka; gdy brak miejsca, wyrzuca coś tańszego. Zwraca, ile się zmieściło
function stow(k,n){let got=0;const over=q=>{S.over=S.over||{};S.over[q]=(S.over[q]||0)+1};for(let i=0;i<n;i++){if(packLoad()>=packCap()){const c=cheapest(k);if(!c){over(k);continue}S.bag[c]--;over(c)}S.bag[k]=(S.bag[k]||0)+1;got++}return got}
let fullT=0;const packFull=()=>{if(S.tick-fullT>150||S.tick<fullT){fullT=S.tick;say('Plecaki pełne. Zanieś łup do domu.',110);beep('square',260,180,.12,.06)}};
// worki na ziemi i ładownia przy śmigłowcu; tylko w widoku z góry
function packTick(L){if(S.over){const b=S.over,n=packLoad(b);S.over=null;if(n){M.sacks=M.sacks||[];let s=M.sacks.find(s=>hyp(s.x-L.x,s.y-L.y)<30);if(!s){s={x:clamp(L.x-L.dx*14,10,MW-10),y:clamp(L.y-L.dy*12+5,20,MH-6),bag:{},w:1};M.sacks.push(s)}for(const k in b)s.bag[k]=(s.bag[k]||0)+b[k];packFull()}}
 for(const s of M.sacks||[]){const d=hyp(s.x-L.x,s.y-L.y);if(d>34)s.w=0;if(s.w||d>13||packLoad()>=packCap())continue;for(const k of Object.keys(s.bag).sort((a,b)=>WORTH[b]-WORTH[a])){const n=Math.min(s.bag[k],packCap()-packLoad());if(n>0){s.bag[k]-=n;gain(k,n,s.x,s.y)}}if(!packLoad(s.bag))M.sacks=M.sacks.filter(q=>q!=s)}
 if(S.heli&&S.heli.ok&&packLoad()&&hyp(S.heli.x-L.x,S.heli.y-L.y)<30){S.hold=S.hold||{};let n=0;for(const k of Object.keys(S.bag).sort((a,b)=>WORTH[b]-WORTH[a]))while(S.bag[k]>0&&packLoad(S.hold)<HOLD){S.bag[k]--;S.hold[k]=(S.hold[k]||0)+1;n++}if(n){sfx.craft();say('Łup w ładowni: '+packLoad(S.hold)+' z '+HOLD+'.',110);hud()}}}
function sackSprite(x,y){R(X,x-8,y,17,2,'rgba(0,20,0,.35)');R(X,x-7,y-8,14,9,'#8a7a4a');R(X,x-6,y-9,12,2,'#b09c62');R(X,x-3,y-12,6,4,'#8a7a4a');R(X,x-4,y-10,8,1,'#553311');R(X,x+3,y-7,3,7,'#6a5c34');if(S.tick%40<24&&!C3)arrow(x,y-16,'#ddcc88')}
const packHtml=()=>S.raid||!G?'':`<span class="${packLoad()>=packCap()?'full':''}" title="Miejsce w plecakach">Plecaki ${packLoad()}/${packCap()}</span>`+(S.hold&&packLoad(S.hold)?`<span title="Łup w śmigłowcu">Ładownia ${packLoad(S.hold)}/${HOLD}</span>`:'');

// --- pora dnia: słońce idzie po łuku nad ekranem, po zmroku ruszają łowcy, coraz liczniejsi
function sunDial(){const x=8,y=8,w=44,q=clamp(1-S.light/DAYLEN,0,1),n=S.light<=0;R(X,x-3,y-4,w+7,21,'rgba(0,0,20,.55)');for(let i=0;i<=w;i+=2){const h=Math.sin(i/w*3.14)*11;R(X,x+i,y+13-h,1,1,i/w>.78?'#ff6633':'#7788aa')}R(X,x-1,y+14,w+3,1,'#99aacc');
 if(n){R(X,x+w/2-3,y+3,7,7,'#ddeeff');R(X,x+w/2-1,y+2,6,6,'#101428');if(S.tick%40<26)R(X,x+w/2+8,y+5,2,5,'#ff5533');return}const i=q*w,sy=y+13-Math.sin(q*3.14)*11,c=q>.78?S.tick%30<20?'#ff5522':'#ffcc66':'#ffee77';R(X,x+i-2,sy-3,5,5,c);R(X,x+i-3,sy-2,7,3,c);R(X,x+i-1,sy-2,2,2,'#fffbe0')}
function dayTick(L){if(S.light==4600)say('Słońce schodzi. Pora wracać.',170);if(S.light==1500)say('Pół minuty do nocy!',150);
 if(--S.light>0||--S.night>0)return;if(S.light==-1||!S.warn){S.warn=1;say('Noc. Łowcy wychodzą.',170);beep('sawtooth',200,90,1.1,.1)}S.wave=(S.wave||0)+1;S.night=Math.round(Math.max(240,440-S.wave*25)*(ordr('n')?.55:1)*[1.7,1.25,1,.85][pil('r')]);
 if(guest()||M.foes.length>=48)return;for(let i=0;i<Math.min(6,1+S.wave);i++){const e=M.newFoe(clamp(L.x+(Math.random()<.5?-190:190),12,MW-12),clamp(L.y+(Math.random()-.5)*160,30,MH-20));if(!solid(e.x,e.y)){e.hunt=1;if((S.wave>2||ordr('n'))&&i==0){e.dog=1;e.g=e.sn=e.v=0;e.hp=1}e.id=M.nid++;M.foes.push(e)}}}
// powrót: za dnia zdążą coś upolować, po nocy prowadzą wroga pod obóz
function dayNews(news){if(S.o.goal=='hill'||S.light===undefined)return;if(S.light>DAYLEN*.2&&S.won){G.res.food+=2;news.push('Wrócili za dnia i zdążyli coś upolować.')}else if(S.light<=0&&G.raidIn>1&&!S.nightOk){G.raidIn--;news.push('Wracali nocą. Wróg poszedł po śladach: atak o noc wcześniej.')}}
// wróg w ciepłych barwach dla termowizora; działa w mroku i we mgle
function heatView(at){if(fitted().sight!='term'||!(dark()>.12||S.W&&S.W.fog>.2))return;for(const e of M.foes){const q=at(e);if(!q||q.x<-8||q.x>328||q.y<-10||q.y>212)continue;const s=q.s,h=(e.dog?6:12)*s,w=(e.dog?9:6)*s;R(X,q.x-w/2-1,q.y-h-1,w+2,h+2,'rgba(255,80,20,.45)');R(X,q.x-w/2,q.y-h,w,h,'#ff8822');R(X,q.x-w/4,q.y-h*.9,w/2,h*.6,'#ffee99')}}
// promień lasera od dowódcy do miejsca, w które celuje
function laserLine(px,py){if(fitted().under!='laser'||S.ride||S.tower||S.mode!='top')return;const L=lead();if(!L)return;let dx=L.dx,dy=L.dy;if(MS.on){const a=mouseAt();dx=a.x-L.x;dy=a.y+6-L.y;const h=hyp(dx,dy)||1;dx/=h;dy/=h}const n=gun().aim;for(let i=10;i<n;i+=3){const x=L.x+dx*i,y=L.y+dy*i;if((i+S.tick)%9<6)R(X,px(x),py(y-6),1,1,i>n-12?'#ffaa99':'#ff2233');if(M.foes.some(e=>Math.abs(e.x-x)<5&&Math.abs(e.y-y)<8)){R(X,px(x)-1,py(y-6)-1,3,3,'#ff5555');break}}}
