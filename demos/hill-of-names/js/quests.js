// Pięć misji: most, pilot, eskorta, zwiad i obrona wzgórza.
// We dwóch: mapę i cele obaj budują z ziarna, wrogów, ciężarówkę i fale liczy host, resztę niosą zdarzenia.
const QUESTS=['bridge','pilot','escort','recon','hill','sniper','chase','river','cave','armor'];
Object.assign(GOALS,{bridge:{name:'Most',do:'Załóż ładunek na moście i uciekaj.',win:'3 noce spokoju'},pilot:{name:'Pilot',do:'Znajdź pilota przed nocą i wróć z nim.',win:'żołnierz i naprawa'},
 escort:{name:'Eskorta',do:'Doprowadź ciężarówkę. Idź blisko niej.',win:'zapasy'},recon:{name:'Zwiad',do:'Sfotografuj trzy anteny bez alarmu.',win:'plan, gdy po cichu'},hill:{name:'Wzgórze',do:'Obroń groby przed trzema falami.',win:'ochotnik i otucha'},
 sniper:{name:'Snajper',do:'Zdejmij oficera. Najlepiej z wieży.',win:'pancerze dla ludzi'},chase:{name:'Pościg',do:'Dogoń dżipem kuriera na drodze.',win:'dwie spokojne noce'},
 river:{name:'Spływ',do:'Płyń łodzią i zatop kanonierkę.',win:'zapasy i kadłub'},cave:{name:'Jaskinia',do:'Znajdź w jaskini mapy wroga.',win:'+1 plan'},armor:{name:'Pancerny szpic',do:'Czołgiem rozbij trzy czołgi wroga.',win:'części i złom'}});
Object.assign(WHY,{bridge:['Tędy idą posiłki. Koniec z tym.','Stary most, świeży dynamit.'],pilot:['Spadł w dzień. O zmroku go znajdą.','Pilot nadaje ostatkiem baterii.'],
 escort:['W ciężarówce jest wszystko, co mamy.','Kierowca boi się sam jechać.'],recon:['Żadnych strzałów. Tylko zdjęcia.','Zobaczą was, wezwą wszystkich.'],hill:['Idą zaorać wzgórze. Nie damy.','Oni leżą. My stoimy.'],
 sniper:['Jeden człowiek. Jeden strzał.','To on podpisał rozkaz.'],chase:['Wiezie datę ataku. Nie dojedzie.','Ma teczkę i ciężką nogę.'],river:['Kanonierka blokuje rzekę.','Rzeka jest szybsza niż droga.'],cave:['Schowali mapy tam, gdzie ciemno.','Pochodnia, karabin i nerwy.'],armor:['Trzy ich, jeden nasz. Jedziemy.','Zatkali drogę stalą. Przepchnąć.']});
let qr=Math.random;
const spot=(x0,x1)=>{for(let k=0;k<200;k++){const x=x0+qr()*(x1-x0),y=120+qr()*(MH-240);if(!solid(x,y)&&!inWater(x,y))return{x,y}}return{x:x0,y:M.mid}};
const guards=(o,n,r=60)=>{for(let i=0;i<n;i++){const x=o.x+(qr()-.5)*r*2,y=o.y+(qr()-.5)*r;if(!solid(x,y)&&!inWater(x,y)){const e=M.newFoe(x,y);e.id=M.nid++;M.foes.push(e)}}};
function setupQuest(o){qr=rng(o.seed+5);if(COOPS.includes(o.goal))return setupCoop(o);const g=o.goal,gx=M.bs[0].x+48;
 if(g=='bridge'){const x=river(M.mid)+RW/2;M.bridge={x,y:M.mid};M.fuse=-1;guards({x:x+60,y:M.mid-30},4);guards({x:x-50,y:M.mid+40},2)}
 if(g=='pilot'){const p=spot(700,MW-200);M.pilot={x:p.x,y:p.y,dx:0,dy:1,ph:0,mv:0,inv:0};M.zone={x:clamp(p.x+(qr()-.5)*220,150,MW-150),y:clamp(p.y+(qr()-.5)*160,100,MH-100),r:170};guards(p,4,110)}
 if(g=='escort'){M.ally={x:150,y:M.mid,hp:24,d:1,ally:1,end:gx-130};for(let i=1;i<4;i++)guards({x:150+i*(gx-280)/4,y:M.mid+(i%2?-80:80)},3,50)}
 if(g=='sniper'){const q=free2(M.bs[0].x+20+qr()*60,M.bs[0].base+34);M.trees=M.trees.filter(t=>hyp(t.x-q.x,t.y-q.y)>74);const e=M.newFoe(q.x,q.y);Object.assign(e,{off:1,g:0,dog:0,sn:0,id:M.nid++});M.foes.push(e);guards(q,3,50)}
 if(g=='chase')M.trucks=[{id:900,x:900,y:M.mid,d:1,hp:5,cd:80,a:0,cour:1,v:1.2}];
 if(g=='armor'){M.trucks=[];M.trees=M.trees.filter(t=>!(t.x<150&&Math.abs(t.y-M.mid)<40));for(let i=0;i<3;i++){let p={x:gx-60,y:M.mid};for(let k=0;k<200;k++){const x=[560,980,1350][i]+qr()*240,y=clamp(M.mid+(qr()-.5)*420,110,MH-110);if(tankOk(x,y)&&!inCave(x,y,30)){p={x,y};break}}M.trucks.push({...p,id:900+i,d:-1,hp:20,cd:45+i*15,a:3.14,tank:1})}}
 if(g=='recon'){M.ants=[[gx-150,-120],[gx+90,40],[gx-60,170]].map(([x,dy])=>{let y=clamp(M.mid+dy,90,MH-90);for(let k=0;k<60&&(solid(x,y)||inWater(x,y)||paved(x,y,16)||inCave(x,y,20));k++){x-=12;y+=6}guards({x,y},2,80);return{x,y,done:false}})}}
// akcja misji w widoku z góry; zwraca podpowiedź, gdy to ona ma pierwszeństwo
function questTick(L){const g=S.o.goal;let h='';if(COOPS.includes(g)){coopState();return M?coopTick(L):''}
 if(g=='bridge'&&M.bridge){const d=hyp(M.bridge.x-L.x,M.bridge.y-L.y);if(M.fuse<0&&!S.won&&d<30){h='Akcja: załóż ładunek';if(work('fuse',50)){M.fuse=8*50;ev('fuse');say('Ładunek założony! Uciekaj!',140)}}
  if(M.fuse>0){if(M.fuse%50==0){sfx.bip();say('Wybuch za '+M.fuse/50,45)}if(--M.fuse==0){blowBridge();ev('bridge')}}}
 if(g=='pilot'&&M.pilot){const d=hyp(M.pilot.x-L.x,M.pilot.y-L.y);if(!S.pow){if(S.tick%90==0)puff(M.pilot.x,M.pilot.y-8,['#ff5533','#ffaa77','#ddcccc'],14,1);
    if(d<22){S.pow=M.pilot;S.won=true;ev('pilot');say('Pilot: nareszcie! Prowadźcie.',160);shout('Pilot')}else if(S.light<=0){M.pilot=M.zone=null;say('Za późno. Pilota zabrali.',180)}}}
 if(g=='escort'&&M.ally){const t=M.ally,near=hyp(t.x-L.x,t.y-L.y)<110,stop=M.foes.some(e=>hyp(e.x-t.x,e.y-t.y)<90);
  if(!S.won)h=stop?'Ciężarówka stoi: wróg przed maską.':near?'':'Wróć do ciężarówki.'}
 if(g=='recon'&&M.ants){const a=M.ants.find(a=>!a.done&&hyp(a.x-L.x,a.y-L.y)<34);if(a){h='Akcja: zdjęcie';if(work('ant'+M.ants.indexOf(a),45)){a.done=true;ev('ant',M.ants.indexOf(a));sfx.clang();S.fx.push({x:a.x,y:a.y-20,vx:0,vy:-.3,c:'#ffffff',l:30});photoCount()}}
  if(!S.alarm&&((S.firing||0)>0&&gun().noi>100||M.foes.some(e=>alive().some(m=>hyp(e.x-m.x,e.y-m.y)<HARD(S.o.day).see*.55)))){ev('alarm');raiseAlarm(L)}}
 if(g=='sniper'&&!S.won&&!S.alarm&&!guest()){const e=M.foes.find(e=>e.off);if(e&&((S.miss||0)>=2||everyone().some(m=>hyp(m.x-e.x,m.y-e.y)<150)&&!S.tower)){S.alarm=true;ev('alarm');say('Oficer ucieka na wschód!',160)}}
 return h}
function officerDown(){if(S.o.goal!='sniper'||S.won)return;S.won=true;S.told=1;say('Oficer nie żyje. Wracamy!',180)}
function officerGone(){if(!S.won)say('Oficer uciekł. Cel stracony.',200);M.lostOff=1}
// kurier ucieka drogą i rzuca granaty za siebie
function courier(t,aim){const[d,q]=nearest(aim,t.x,t.y),far=M.bs[0].x+30,near2=Math.max(230,far-1150);t.v=lerp(t.v||1.2,d<300?2.25:1.2,.03);t.x+=t.d*t.v;if(t.x<near2)t.d=1;if(t.x>far)t.d=-1;t.y=M.mid+Math.sin(t.x/36)*3+3;t.a=t.d>0?0:3.14;if(d<190&&!q.sky&&(q.x-t.x)*t.d<0&&--t.cd<=0){t.cd=120;etoss(t.x-t.d*14,t.y-8,t.x-t.d*70,t.y)}}
function photoCount(){const n=M.ants.filter(a=>a.done).length;say('Zdjęcie '+n+' z 3.',100);if(n==3){S.won=true;say(S.alarm?'Mamy zdjęcia. Wracamy!':'Po cichu i komplet. Wracamy!',180)}}
// posiłki wysyła tylko host: gość przyjmie je razem z resztą wrogów
function raiseAlarm(L){S.alarm=true;if(S.o.goal=='sniper'){say('Oficer ucieka na wschód!',160);return}sfx.turn();say('Alarm! Idą posiłki.',160);if(guest()||!L)return;for(let i=0;i<[2,5,8,11][pil('r')];i++){const e=M.newFoe(clamp(L.x+(i%2?260:-200)+Math.random()*60,20,MW-20),clamp(L.y+(Math.random()-.5)*240,30,MH-30));if(!solid(e.x,e.y)){e.hunt=1;e.id=M.nid++;M.foes.push(e)}}}
// ciężarówka jedzie, gdy przy niej jest ktokolwiek z obu oddziałów
function allyTick(){const t=M.ally;if(!t||S.won)return;const p=mate(),men=[...(S.mode=='top'?alive():[]),...(p&&p.md=='top'?p.men:[])];
 if(men.some(m=>hyp(t.x-m.x,t.y-m.y)<110)&&!M.foes.some(e=>hyp(e.x-t.x,e.y-t.y)<90)){t.x+=.45;t.y=M.mid+Math.sin(t.x/36)*3+3;if(S.tick%12==0)noise(.06,.08,200)}
 if(t.x>=t.end){S.won=true;ev('won');say('Ciężarówka na miejscu!',180)}}
function allyHit(n){const t=M.ally;if(!t||S.won||guest())return;t.hp-=n;sfx.clang();puff(t.x,t.y-8,['#ffee88','#99aabb'],4);if(t.hp<=0){M.ally=null;ev('allyx');boom(t.x,t.y,false);say('Ciężarówka przepadła.',180)}}
function blowBridge(rem){if(!M.bridge)return;M.mip=null;const bx=river(M.mid)-12,near=S.mode=='top'?alive().filter(m=>hyp(m.x-M.bridge.x,m.y-M.bridge.y)<60):[];for(let i=0;i<5;i++){const x=bx+10+i*11,y=M.mid+(i%3-1)*8;if(rem){sfx.boom();puff(x,y-4,FIRE,34,3.4)}else boom(x,y,false)}near.forEach(m=>{m.inv=0;hurt(m,m.x,m.y,'wybuch',2)});
 const g=M.ground.getContext('2d');for(const b of M.br){for(let y=b.y-1;y<b.y+b.h+6;y++){const x=river(y);R(g,bx-2,y,x-bx+2,1,BI[M.biome].g[0]);R(g,x+RW,y,bx+RW+26-x-RW,1,BI[M.biome].g[0]);R(g,x,y,RW,1,wat(M.biome)[2]);R(g,x+3,y,RW-9,1,wat(M.biome)[3])}for(const dx of[0,RW+14])for(let i=0;i<4;i++)R(g,bx+dx+i*3,b.y+i*6,4,8,'#553311')}
 M.br=[];M.water=undefined;M.bridge=null;S.shake=40;S.won=true;say('Most w wodzie. Wracamy!',180)}
// --- rysowanie ---
function mast(x,y,done){limb(X,x-8,y,x,y-30,2,'#556');limb(X,x+8,y,x,y-30,2,'#556');for(let i=8;i<28;i+=8)R(X,x-6+i/5,y-i,12-i/2.5,1,'#778');R(X,x-1,y-36,2,7,'#99a');R(X,x-1,y-38,3,3,!done&&S.tick%40<20?'#ff3322':done?'#77ee77':'#661111')}
function allyTruck(x,y,t){R(X,x-24,y-1,50,5,'rgba(0,20,0,.4)');R(X,x-22,y-18,30,15,'#667744');R(X,x-22,y-18,30,4,'#99aa66');for(let i=0;i<4;i++)R(X,x-20+i*7,y-14,1,9,'#445533');R(X,x+9,y-14,14,11,'#556633');R(X,x+15,y-12,7,5,'#99ccee');for(const w of[-18,-6,13]){R(X,x+w,y-4,7,6,'#1a1a1a');R(X,x+w+2,y-2,3,2,'#888')}R(X,x-18,y-24,t.hp*1.5,2,t.hp>8?'#77ee77':'#ff5533')}
function graveStore(x,y){R(X,x-30,y-2,60,6,'#3a5a2a');for(let i=0;i<5;i++){const gx=x-24+i*12,gy=y-(i%2)*7;R(X,gx-3,gy,9,2,'#16331f');R(X,gx,gy-13,2,13,'#ffeedd');R(X,gx-3,gy-10,8,2,'#ffeedd')}}
function drawQuest(flat,man){drawCoop(flat);if(M.ants)for(const a of M.ants)flat(a,0,0,(x,y)=>mast(x,y,a.done));if(M.ally)flat(M.ally,0,0,(x,y)=>allyTruck(x,y,M.ally));if(M.pilot&&!S.pow){man(M.pilot,POW);flat({x:M.pilot.x,y:M.pilot.y+1},0,0,(x,y)=>{if(S.tick%40<24)arrow(x,y-24,'#77ddff')})}}
function questArrows(){if(S.mode!='top'||!M||S.won)return;const a=(o,d)=>mark(o,d,'#ffbb44');coopMarks().forEach(o=>a(o,44));for(const[o,d]of viewGoals())a(o,d);if(M.bridge)a(M.bridge,30);if(M.ally)a(M.ally,32);if(M.ants)M.ants.forEach(o=>!o.done&&a(o,44))}
// cele misji z nowymi widokami
function viewGoals(){const g=S.o.goal;if(S.won)return[];if(g=='cave'&&M.cave)return[[M.cave,46]];if(g=='river'&&M.boat&&!M.boat.used)return[[M.boat,26]];if(g=='chase'||g=='armor')return M.trucks.map(t=>[t,g=='armor'?34:22]);if(g=='sniper'){const e=M.foes.find(e=>e.off);return[...(e?[[e,20]]:[]),...(M.wt&&!S.tower?[[M.wt,66]]:[])]}return[]}
function questDots(dot){for(const[o]of viewGoals())dot(o,'#ffbb44',4);if(M.wt&&!S.raid)dot(M.wt,'#cc88ff',2);if(M.cave&&!M.cave.done)dot(M.cave,'#ddaaff',2);if(M.boat&&!M.boat.used)dot(M.boat,'#99ddff',2);for(const w of S.wounded||[])dot(w,'#ffffff',3);coopMarks().forEach(o=>dot(o,'#ffbb44',4));if(M.zone&&!S.pow){const k=64/MW,x=320-68+M.zone.x*k,y=4+M.zone.y*k,r=M.zone.r*k;for(let i=0;i<20;i++)R(X,x+Math.cos(i/3.2)*r,y+Math.sin(i/3.2)*r,1,1,'#ffbb44')}if(M.bridge)dot(M.bridge,'#ffbb44',4);if(M.ally)dot(M.ally,'#99ee55',4);if(M.ants)M.ants.forEach(o=>!o.done&&dot(o,'#ffbb44',3))}
// obrona wzgórza: nocny atak na groby, bez obozowych umocnień
function startHill(o,mi=0){startRaid(mi?o.seed:undefined);M.wt=null;M.walls=[];M.traps=[];M.store={x:480,y:298,hp:30,graves:true};S.o=o;S.mi=mi;S.co=mi?(N.host?'h':'g'):'';S.raid.hill=1;S.raid.left=Math.round((12+o.day*2)*(mi?1.5:1));S.light=-2;if(guest())S.men.forEach(m=>m.x+=50);say('Trzy fale. Brońcie grobów.',220)}
function hillEnd(){S.won=!!M.store;if(S.won)for(const w of[...(S.wounded||[])])rise(w,1);ev('hill',S.won?1:0);for(const k in S.bag)G.res[k]+=S.bag[k];S.bag={};S.raid=null;home()}
function questReward(g,news){if(g=='bridge'){G.raidIn=Math.max(G.raidIn,0)+3;G.res.scrap+=4;news.push('Most padł. Przez trzy noce spokój.')}
 if(g=='pilot'){const m=newMan();G.men.push(m);G.heli=Math.min(5,G.heli+2);news.push('Pilot '+m.n+' zostaje. Łata śmigłowiec.')}
 if(g=='escort'){G.res.food+=6;G.res.wood+=4;G.res.cloth+=3;news.push('Ładunek w magazynie. Jemy do syta.')}
 if(g=='recon'){if(!S.alarm){G.plans++;news.push('Zwiad po cichu. Macie plan.')}else{G.res.scrap+=4;news.push('Zdjęcia są, ale było głośno. Tylko złom.')}}
 if(g=='sniper'){G.men.forEach(m=>m.armor=1);G.res.scrap+=2;news.push('Bez oficera pilnują się słabo. Macie ich pancerze.');if(S.o.fr&&G.maj.or){G.maj.or='';news.push('W jego torbie były rozkazy majora. Już nie obowiązują.')}}
 if(g=='chase'){G.raidIn=Math.max(G.raidIn,0)+2;G.res.scrap+=3;news.push('W teczce była data ataku. Dwie noce spokoju.')}
 if(g=='armor'){G.res.part+=2;G.res.scrap+=6;news.push('Trzy wraki do rozbiórki. Zbrojownia ma części.')}
 if(g=='river'){G.res.food+=5;G.res.wood+=4;G.heli=Math.min(5,G.heli+1);news.push('Rzeka wolna. Zapasy i blacha płyną do obozu.')}
 if(g=='cave'){G.plans++;news.push('Mapy z jaskini to nowy plan.')}
 if(g=='hill'){G.men.forEach(m=>m.hp=Math.min(maxHp(m),m.hp+1));const m=newMan();G.men.push(m);G.res.herb+=3;G.res.cloth+=3;news.push('Wzgórze stoi. Dołącza '+m.n+'.')}}
