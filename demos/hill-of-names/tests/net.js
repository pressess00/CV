// Dwie osobne przeglądarki i udawany pokój sieciowy z opóźnieniem. Uruchom: node tests/net.js [katalog_na_zrzuty] [część]
// Bez numeru idą wszystkie części po kolei. Szybciej obok siebie: for i in 1 2 3 4 5 6; do node tests/net.js - $i & done; wait
const {chromium}=require('playwright'),path=require('path');const OUT=process.argv[2]!='-'&&process.argv[2],part=n=>!process.argv[3]||+process.argv[3]==n;
(async()=>{const br=await chromium.launch(),pages=[],errs=[];let max=0,sent=0,bad=0;const pres={},wait=ms=>new Promise(r=>setTimeout(r,ms));
const ok=(n,v,x='')=>{console.log(v?'ok  ':'ŹLE ',n,x);if(!v)bad++};
for(const id of['p0','p1']){const c=await br.newContext({viewport:{width:1000,height:820}}),p=await c.newPage();pages.push(p);p.on('pageerror',e=>errs.push(id+' '+e.message));p.on('console',m=>{if(m.type()=='warning')errs.push(id+' '+m.text())});await p.route(/googleapis/,r=>r.abort());
 await p.exposeFunction('relay',async(room,json)=>{max=Math.max(max,Buffer.byteLength(json));sent++;pres[id]=json;await wait(80);const o=pages[id=='p0'?1:0];if(o&&!o.isClosed())await o.evaluate(([i,r,j])=>window.__in&&__in(i,r,j),[id,room,json]).catch(()=>{})});
 await p.addInitScript(id=>{window.claude={use:async n=>n!='room'?null:{join:async name=>{const hs=[],peers={};let timer=0,cur=null;window.__in=(i,r,j)=>{if(r!=name)return;peers[i]={peer:i,kind:'viewer',sameTab:false,presence:JSON.parse(j)};fire([])};window.__left=i=>{const q=peers[i];delete peers[i];if(q)fire([q])};const fire=left=>hs.forEach(h=>h({peers:Object.values(peers),left,joined:[],updated:[]}));
  return{presence:async d=>{cur=JSON.stringify(d);if(!timer)timer=setTimeout(()=>{timer=0;relay(name,cur)},33)},onPeers:h=>{hs.push(h)},leave:async()=>{hs.length=0}}}}}},id);
 await p.goto('file://'+path.resolve(__dirname,'../index.html'));await p.evaluate(()=>{FATE=0;const o=requestAnimationFrame;requestAnimationFrame=()=>0;newGame();G.men.forEach(m=>m.tr='drwal');toCamp()})}
const[A,B]=pages,ev=(p,f,a)=>p.evaluate(f,a);
// krok obu gier w tempie zbliżonym do prawdziwego
const run=async n=>{for(let i=0;i<n;i+=5){await Promise.all(pages.map(p=>ev(p,()=>{for(let j=0;j<5;j++)tick()})));await wait(40)}};
for(const p of pages){await p.focus('#tab-net');await p.keyboard.press('Enter')}await A.click('[data-net=host]');await wait(100);const code=await A.textContent('output');ok('klucz',/^[A-Z]+-\d{4}$/.test(code),code);
await B.fill('#key','zły');await B.click('[data-net=join]');ok('zły klucz odrzucony',(await B.textContent('.net')).includes('WILK-1234'));
await B.fill('#key',code.toLowerCase());await B.click('[data-net=join]');await run(60);
ok('połączeni',(await A.textContent('.net')).includes('Kolega gotowy')&&(await B.textContent('.net')).includes('Host wybiera'));
if(OUT)await A.screenshot({path:OUT+'/lobby.png',fullPage:true});
const start=async o=>{await ev(A,o=>{G.offers[0]=o;drawCampUI();document.querySelector('[data-go="0"]').click()},o);await run(20)};
if(part(1)){await start({goal:'sabotage',biome:'desert',day:3,seed:4242});
const sig=()=>JSON.stringify([M.trees,M.bush,M.crates,M.nests.map(n=>[n.id,n.x|0]),M.bs.map(b=>[b.x,b.base,b.kind]),M.props.map(p=>[p.k,p.x,p.y])]);const[sa,sb]=[await ev(A,sig),await ev(B,sig)];ok('ta sama mapa',sa==sb&&await ev(B,()=>guest()));
const land=(p,x,y)=>ev(p,([x,y])=>{Object.assign(S.fly,{x,y,down:1,lx:x,ly:y});M.nests=[]},[x,y]);
await land(A,80,300);await land(B,140,300);await run(90);
ok('oddziały widzą się',await ev(A,()=>S.mode=='top'&&mate().men.length==3)&&await ev(B,()=>mate().men.length==3));
const d=await ev(B,()=>[S.men[0].x,S.men[0].y]),da=await ev(A,()=>[mate().men[0].x,mate().men[0].y]);ok('pozycja kolegi',Math.hypot(d[0]-da[0],d[1]-da[1])<4,[...d,...da].map(Math.round)+'');
const n0=await ev(A,()=>M.foes.length);await ev(B,()=>{killFoe(M.foes[0],S.men[0])});await ev(A,()=>{const t=M.trees[0];ev('rm','trees',t.id);M.trees.shift()});await run(30);
await ev(B,()=>{const t=M.props.find(p=>p.k=='tank');window.tid=t.id;blastProp(t)});await run(30);ok('zbiornik wybucha u obu',await ev(A,id=>!M.props.some(p=>p.id==id),await ev(B,()=>tid)));const wA=await ev(A,()=>JSON.stringify(S.plan)),wB=await ev(B,()=>JSON.stringify(S.plan));ok('ta sama pogoda',wA==wB);
ok('zabity wróg znika u obu',await ev(A,()=>M.foes.length)==n0-1&&await ev(B,()=>M.foes.length)==n0-1);ok('ścięte drzewo znika u obu',await ev(B,()=>M.trees.length)==await ev(A,()=>M.trees.length));
// host wchodzi do bunkra, kolega dalej walczy
await ev(A,()=>{S.men.forEach(m=>m.hp=9);enter(lead(),M.bs[0])});await ev(B,()=>{const f=M.foes.find(e=>!e.dog&&!e.sn&&!e.g);S.men.forEach((m,i)=>{m.hp=9;m.x=f.x-40-i*8;m.y=f.y+20})});await run(30);
if(OUT){await ev(B,()=>draw());await B.screenshot({path:OUT+'/co1.png'})}
const hp0=await ev(B,()=>S.men.reduce((a,m)=>a+m.hp,0));await run(300);const hp1=await ev(B,()=>S.men.reduce((a,m)=>a+m.hp,0));ok('wrogowie hosta ranią oddział kolegi',hp1<hp0,hp0+' -> '+hp1);
ok('bunkier zajęty',await ev(B,()=>mate().b)==0);
await ev(A,()=>{while(S.mode=='in')tick();S.who.hp=9;AB.I.gs=[];S.sh=[];goalHit(S.p);leave()});await run(30);ok('wygrana u obu',await ev(B,()=>S.won&&M.bs[0].done));await run(330);ok('ruina u obu',await ev(A,()=>M.bs[0].ruin)&&await ev(B,()=>M.bs[0].ruin));
// obaj obok siebie, zdjęcie
await ev(A,()=>{M.foes=M.foes.slice(0,3);S.men.forEach((m,i)=>{m.hp=3;m.x=300+i*10;m.y=300})});await ev(B,()=>{S.men.forEach((m,i)=>{m.hp=3;m.x=340+i*10;m.y=310})});await run(20);if(OUT){await ev(A,()=>draw());await A.screenshot({path:OUT+'/co2.png'})}
// host wraca pierwszy i czeka
await ev(A,()=>{M.foes=[];S.men.forEach((m,i)=>{m.x=S.heli.x+i;m.y=S.heli.y});lift()});await run(160);ok('host czeka na kolegę',await ev(A,()=>S.mode)=='wait');
await ev(B,()=>lift());await run(160);const end=[await ev(A,()=>[S.mode,G.plans,S.mi||0]),await ev(B,()=>[S.mode,G.plans,S.mi||0])];ok('obaj w obozie z planem',end.every(e=>e[0]=='camp'&&e[1]==1),JSON.stringify(end));
// konwój: obrażenia sumują się; potem kolega znika
await start({goal:'convoy',biome:'jungle',day:4,seed:777});await ev(A,()=>M.trucks.slice().forEach(t=>hitTruck(t,4)));await ev(B,()=>M.trucks.slice().forEach(t=>hitTruck(t,4)));await run(30);ok('konwój zniszczony razem',await ev(A,()=>S.won&&!M.trucks.length)&&await ev(B,()=>S.won&&!M.trucks.length));
}
// dalsze misje we dwóch
const back=async()=>{await ev(A,()=>{M.foes=[];if(!S.raid)home()});await run(10);await ev(B,()=>{if(M&&!S.raid)home()});await run(40)};
const go=async(goal,seed)=>{await ev(A,()=>{if(S.mi){M.foes=[];S.raid=null;home()}});await run(10);await ev(B,()=>{if(S.mi)home()});await run(40);for(const p of pages)await ev(p,()=>{G.men.forEach(m=>{m.hp=4;m.rest=false});G.raidIn=9;Cine.end();drawCampUI()});await run(30);await start({goal,biome:'jungle',day:3,seed});
 for(const p of pages)await ev(p,()=>{Cine.end();if(!S.raid){S.mode='top';S.h=0;S.fly=S.heli=S.jeep=null;M.nests=[]}S.men.forEach(m=>m.hp=9)});await run(10)};
const put=(p,x,y)=>ev(p,([x,y])=>{S.men.forEach((m,i)=>{m.x=x-i*3;m.y=y;m.hp=9});S.trail=[]},[x,y]);
const calm=()=>ev(A,()=>{M.foes=[]});const at=(p,f)=>ev(p,f);
if(part(2)){await go('bridge',11);let m=await at(A,()=>({x:M.bridge.x,y:M.bridge.y}));await calm();await put(A,100,m.y);await put(B,m.x-14,m.y);await run(10);await ev(B,()=>{K.a=1});await run(80);await ev(B,()=>{K.a=0});await put(B,m.x-200,m.y);await run(450);
ok('most we dwóch',await at(A,()=>S.won&&!M.bridge&&!M.br.length)&&await at(B,()=>S.won&&!M.br.length));await back();
await go('pilot',12);const q=await at(A,()=>({x:M.pilot.x,y:M.pilot.y}));ok('pilot w tym samym miejscu',await at(B,q=>0,0)!==null&&JSON.stringify(q)==JSON.stringify(await at(B,()=>({x:M.pilot.x,y:M.pilot.y}))));await calm();await put(A,100,200);await put(B,q.x-10,q.y);await run(30);
ok('pilot we dwóch',await at(B,()=>!!S.pow&&S.won)&&await at(A,()=>S.won&&!M.pilot&&!!mate().pow));await back();
await go('escort',13);const x0=await at(A,()=>M.ally.x);await calm();await put(A,2000,100);for(let i=0;i<6;i++){const t=await at(A,()=>({x:M.ally.x,y:M.ally.y}));await calm();await put(B,t.x-30,t.y+25);await run(15)}
const [ax,bx]=[await at(A,()=>M.ally.x),await at(B,()=>M.ally.x)];ok('kolega popycha ciężarówkę hosta',ax>x0+5&&Math.abs(ax-bx)<12,[x0,ax,bx].map(Math.round)+'');await ev(A,()=>allyHit(3));await run(20);ok('szkody ciężarówki widać u obu',await at(B,()=>M.ally.hp)==21);
await ev(A,()=>{M.ally.x=M.ally.end-.2});await calm();await put(B,await at(A,()=>M.ally.x-30),await at(A,()=>M.ally.y+25));await run(30);ok('eskorta we dwóch',await at(A,()=>S.won)&&await at(B,()=>S.won));await back();
await go('recon',14);const an=await at(A,()=>M.ants.map(a=>[a.x,a.y]));await put(A,100,200);await put(B,100,260);
for(let i=0;i<3;i++){const p=pages[i%2];await calm();await run(10);await put(p,an[i][0]-6,an[i][1]+8);await ev(p,()=>{K.a=1});await run(75);await ev(p,()=>{K.a=0});await put(p,100,200+i*30);await run(10)}
ok('zwiad we dwóch',await at(A,()=>S.won&&M.ants.every(a=>a.done))&&await at(B,()=>S.won&&M.ants.every(a=>a.done)),JSON.stringify([await at(A,()=>[!!S.alarm,M.ants.map(a=>a.done)]),await at(B,()=>[!!S.alarm,M.ants.map(a=>a.done)])]));await back();
}
// misje tylko dla dwóch
if(part(3)){await go('gate',21);let v=await at(A,()=>({c:M.vault,p:M.plate}));await calm();await put(A,200,200);await put(B,v.c.x,v.c.y+100);await run(20);
ok('brama zamknięta bez płyty',await at(B,c=>0,0)!==null&&await at(B,()=>solid(M.vault.x,M.vault.y+66)));await put(A,v.p.x,v.p.y);await run(30);ok('płyta otwiera bramę u kolegi',await at(B,()=>M.open&&!solid(M.vault.x,M.vault.y+66)));
if(OUT){await ev(B,()=>{S.c=null;follow(1);draw()});await B.screenshot({path:OUT+'/gate.png'})}
await calm();await put(B,v.c.x,v.c.y);await ev(B,()=>{K.a=1});await run(60);await ev(B,()=>{K.a=0});await run(10);ok('brama we dwóch',await at(A,()=>S.won)&&await at(B,()=>S.won));await back();
await go('masts',22);const ms=await at(A,()=>M.masts.map(a=>[a.x,a.y]));const plant=async(p,i)=>{await calm();await run(5);await put(p,ms[i][0]-8,ms[i][1]+4);await ev(p,()=>{K.a=1});await run(60);await ev(p,()=>{K.a=0});await run(10)};
await put(B,300,600);await plant(A,0);await run(450);ok('sam ładunek gaśnie',await at(A,()=>!S.won&&M.masts[0].t==0)&&await at(B,()=>!S.won));await plant(A,0);await plant(B,1);await run(20);
ok('przekaźniki we dwóch',await at(A,()=>S.won&&M.masts.every(a=>a.down))&&await at(B,()=>S.won&&M.masts.every(a=>a.down)));await back();
await go('siren',23);const sd=await at(A,()=>({s:M.siren,d:M.depot2}));await calm();await put(A,200,200);await put(B,sd.d.x,sd.d.y+10);await ev(B,()=>{K.a=1});await run(100);ok('bez syreny skład zamknięty',await at(B,()=>!S.won));await ev(B,()=>{K.a=0});
await ev(A,()=>{const i=M.guardIds;M.newFoe(M.depot2.x+40,M.depot2.y);const e=M.newFoe(M.depot2.x+60,M.depot2.y);e.id=i[0];M.foes.push(e)});const h0=await at(A,()=>{const e=M.foes.find(e=>e.id==M.guardIds[0]);return hyp(e.x-M.siren.x,e.y-M.siren.y)});await put(A,sd.s.x,sd.s.y);await run(60);
const h1=await at(A,()=>{const e=M.foes.find(e=>e.id==M.guardIds[0]);return e?hyp(e.x-M.siren.x,e.y-M.siren.y):-1});ok('syrena ściąga strażnika',h1<h0-10,[h0,h1].map(Math.round)+' wyje '+await at(A,()=>M.wail));await calm();await ev(B,()=>{K.a=1});await run(100);await ev(B,()=>{K.a=0});await run(10);
ok('syrena we dwóch',await at(A,()=>S.won)&&await at(B,()=>S.won));await back();
}
if(part(5)){
// ranny kolega: opatruje go drugi oddział
await go('supply',31);await calm();await put(A,300,300);await put(B,330,300);await ev(A,()=>{const m=S.men[1];Object.assign(m,{x:420,y:300,hp:1,inv:0});hurt(m,m.x,m.y)});await run(15);ok('kolega widzi rannego',await at(B,()=>mate().wn.length==1));await calm();await put(B,414,300);await ev(B,()=>{G.items.bandage=1;K.a=1});await run(80);await ev(B,()=>{K.a=0});await run(15);ok('kolega ratuje rannego',await at(A,()=>S.men[1].hp==2&&!S.wounded.length&&!G.dead.some(d=>d.n==S.men[1].n)));await back();
// jaskinia: wchodzi jeden, wygrywają obaj
await go('cave',32);const cv=await at(A,()=>({x:M.cave.x,y:M.cave.y}));await calm();await put(A,200,300);await put(B,cv.x,cv.y+12);await run(5);await ev(B,()=>{K.a=1});await run(5);await ev(B,()=>{K.a=0});await run(150);ok('kolega w jaskini',await at(B,()=>S.mode)=='cave'&&await at(A,()=>mate().md)=='cave');await put(A,cv.x,cv.y+12);await run(5);ok('jaskinia zajęta',await at(A,()=>!gateAt(lead())));await ev(B,()=>{const W=S.cv.W;W.foes=[];W.px=W.goal.x;W.py=W.goal.y;K.a=1});await run(40);await ev(B,()=>{K.a=0});await run(15);ok('jaskinia we dwóch',await at(A,()=>S.won)&&await at(B,()=>S.won&&S.mode=='top'));await back();
// dżipy: każdy ma swój i widzi cudzy
await ev(A,()=>{G.raidIn=9});await start({goal:'supply',biome:'jungle',day:1,seed:4242});for(const p of pages)await ev(p,()=>{S.mode='top';S.h=0;S.fly=null;S.heli=null;M.foes=[]});await run(15);ok('dwa dżipy',await at(A,()=>!!S.jeep&&!!mate().jeep&&hyp(S.jeep.x-mate().jeep.x,S.jeep.y-mate().jeep.y)>30));await ev(B,()=>{S.men.forEach(m=>{m.x=S.jeep.x;m.y=S.jeep.y+12});K.a=1});await run(5);await ev(B,()=>{K.a=0;K.r=1});await run(40);await ev(B,()=>{K.r=0});await calm();await run(20);const jx=[await at(A,()=>mate().jeep.x),await at(B,()=>S.ride?S.ride.x:0)];ok('jazda kolegi widoczna',await at(A,()=>mate().jeep.on)&&Math.abs(jx[0]-jx[1])<8,jx.map(Math.round)+'');await back();
// wspólna noc: atak należy się hostowi, kolega przychodzi z pomocą
await go('supply',33);await calm();for(const p of pages)await ev(p,()=>{G.pal=2;G.traps=1;G.res.food=20});await ev(A,()=>{G.raidIn=1;home()});await run(20);const waits=await at(A,()=>[S.mode,G.raidNow]);await ev(B,()=>{G.raidIn=9;home()});await run(60);const d0=[await at(A,()=>G.day),await at(B,()=>G.day)];ok('host czeka z nocą na kolegę',await at(A,()=>S.mode=='camp'&&G.raidNow),JSON.stringify(waits));await run(520);ok('wspólna noc startuje u obu',await at(A,()=>!!S.raid&&!!S.raid.co)&&await at(B,()=>!!S.raid&&!!S.raid.co));ok('palisady i miny się sumują',await at(B,()=>M.walls.length==4&&M.traps.length==2));for(const p of pages)await ev(p,()=>S.men.forEach(m=>m.hp=9));await run(100);ok('ci sami wrogowie w nocy',await at(A,()=>M.foes.length)>0&&Math.abs(await at(A,()=>M.foes.length)-await at(B,()=>M.foes.length))<=1);await ev(A,()=>{M.walls.shift();M.store.hp=17});await run(20);ok('szkody w obozie widać u obu',await at(B,()=>M.walls.length==3&&M.store.hp<=17));if(OUT){await ev(B,()=>draw());await B.screenshot({path:OUT+'/noc2.png'})}await ev(A,()=>{S.raid.left=0;M.foes=[];S.men.forEach(m=>m.hp=9)});await ev(B,()=>S.men.forEach(m=>m.hp=9));await run(200);const d1=[await at(A,()=>[S.mode,G.day,G.raidNow]),await at(B,()=>[S.mode,G.day,G.raidNow])];ok('noc kończy się u obu, dzień mija tylko hostowi',d1.every(q=>q[0]=='camp'&&!q[2])&&d1[0][1]==d0[0]+1&&d1[1][1]==d0[1],JSON.stringify([d0,d1]));
}
if(part(4)){await go('hill',15);await run(200);ok('wzgórze: ci sami wrogowie',await at(A,()=>M.foes.length>0&&!!S.raid)&&await at(B,()=>!!S.raid&&M.foes.length>0&&guest()),(await at(A,()=>M.foes.length))+'/'+(await at(B,()=>M.foes.length)));
ok('wzgórze: te same drzewa',await at(A,()=>JSON.stringify(M.trees))==await at(B,()=>JSON.stringify(M.trees)));
const n=[await at(A,()=>G.men.length),await at(B,()=>G.men.length)];await ev(A,()=>{S.raid.left=0;M.foes=[];S.men.forEach(m=>m.hp=9)});await run(260);
ok('wzgórze we dwóch',await at(A,()=>S.mode=='camp'||S.raid&&!S.raid.hill)&&await at(B,()=>S.mode=='camp'||S.raid&&!S.raid.hill),JSON.stringify([await at(A,()=>[S.mode,G.men.length]),await at(B,()=>[S.mode,G.men.length]),n]));
// host ginie na wzgórzu, kolega broni dalej i wynik dochodzi do obu
await go('hill',16);await run(60);await ev(A,()=>{S.men.forEach(m=>m.hp=0)});await run(170);ok('host padł i patrzy',await at(A,()=>S.mode)=='wait'&&await at(B,()=>S.mode=='top'&&!!S.raid));
await ev(A,()=>{S.raid.left=0;M.foes=[]});for(let i=0;i<8;i++){await ev(B,()=>S.men.forEach(m=>m.hp=9));await run(40)}
ok('obrona bez hosta kończy się u obu',await at(A,()=>S.mode=='camp'||S.raid&&!S.raid.hill)&&await at(B,()=>S.mode=='camp'||S.raid&&!S.raid.hill),JSON.stringify([await at(A,()=>S.mode),await at(B,()=>S.mode)]));
for(const p of pages)await ev(p,()=>{if(!G.men.length)G.men=[newMan(),newMan(),newMan()]});
await ev(A,()=>{if(S.mode!='camp'){M.foes=[];S.raid=null;home()}});await ev(B,()=>{if(S.mode!='camp'){S.raid=null;home()}});await run(40);await start({goal:'sabotage',biome:'desert',day:3,seed:99});await run(20);
await ev(A,()=>{netHear('p1',{r:'g',id:'x',n:1e11,p:[['<img src=x onerror=alert(1)>','a',NaN,null]],e:[[1e9,S.mi,'rm','__proto__',1],[1e9+1,S.mi,'sh','x'],[1e9+2,S.mi,'ht',{},[]],null,'q'],f:'z',he:3})});await run(5);ok('śmieci z sieci nie psują gry',await ev(A,()=>!document.querySelector('#hud img[onerror]')&&!!M));
await ev(A,()=>netClose(''));await wait(200);await ev(B,()=>__left('p0'));await run(20);ok('kolega znika, gra trwa',await ev(B,()=>!N.peer&&S.mode=='fly'&&!guest()));
}
// front hosta jedzie do kolegi: te same mapy, ten sam major, te same miny; padnięcie majora widzą obaj
if(part(6)){await ev(A,()=>{G.day=5;G.front={r:3,s:1,a:3,z:3};G.maj.or='vm';G.maj.scar=1;G.mout=5});await start({goal:'supply',biome:'desert',day:5,seed:4242});
const w=()=>JSON.stringify([S.o.fr,S.o.or,S.o.mj,M.nests.map(n=>n.x|0),M.mines.map(m=>[m.x|0,m.y|0]),M.foes.filter(e=>e.mj).length]);const[a,b]=[await ev(A,w),await ev(B,w)];ok('ten sam front u obu',a==b&&a.includes('3133'),a.slice(0,60));
for(const p of pages)await ev(p,()=>{M.nests=[];const e=M.foes.find(e=>e.mj);S.mode='top';S.h=0;S.fly=S.heli=null;S.men.forEach((m,i)=>{m.x=e.x-150-i*6;m.y=e.y+(guest()?30:0);m.hp=9})});
await ev(A,()=>{M.foes=M.foes.filter(e=>e.mj)});for(let i=0;i<6;i++){for(const p of pages)await ev(p,()=>S.men.forEach(m=>m.hp=9));await run(20)}
ok('kolega widzi majora',await ev(B,()=>M.foes.some(e=>e.mj&&!e.sn&&!e.off)&&S.mseen==1));
await ev(B,()=>{const e=M.foes.find(e=>e.mj);hitFoe(e,30,lead())});await run(40);ok('major pada u obu',await ev(A,()=>S.mdead==1)&&await ev(B,()=>S.mdead==1),JSON.stringify([await ev(A,()=>[S.mdead,M.foes.length]),await ev(B,()=>[S.mdead,M.foes.length])]));
await ev(A,()=>{const q=M.mines[0];S.men.forEach(m=>{m.x=q.x;m.y=q.y;m.hp=9});K.a=1});const n=await ev(B,()=>M.mines.length);await run(70);await ev(A,()=>{K.a=0});await run(20);ok('wykopana mina znika u obu',await ev(B,()=>M.mines.length)<n);
}
ok('limit 4 KiB',max<4096,max+' B, wysłań '+sent);ok('bez błędów',!errs.length,[...new Set(errs)].join(' | '));
await br.close();process.exit(bad?1:0)})().catch(e=>{console.log('WYJĄTEK',e.message);process.exit(1)});
