// Bot przechodzi całe misje bez grafiki czasu rzeczywistego. Uruchom: node tests/bot.js [katalog_na_zrzuty] [część/ile]
// Części można puścić obok siebie: node tests/bot.js - 0/3 & node tests/bot.js - 1/3 & node tests/bot.js - 2/3
// Trzeci argument „los" włącza losowe wady i rozmowy.
const {chromium}=require('playwright'),path=require('path'),fs=require('fs');const OUT=process.argv[2]!='-'&&process.argv[2],PART=(process.argv[3]||'0/1').split('/').map(Number),LOS=process.argv[4]=='los';
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1000,height:820}});let bad=0;const errs=[];p.on('pageerror',e=>{errs.push(e.message);console.log('ERR',e.message)});
await p.route(/googleapis/,r=>r.abort());await p.goto('file://'+path.resolve(__dirname,'../index.html'));await p.waitForTimeout(300);
if(OUT)await p.screenshot({path:OUT+'/title.png'});
await p.evaluate(()=>{FATE=0;requestAnimationFrame=()=>0});await p.waitForTimeout(60);
// z losem: wady, spotkania i pytania jak w prawdziwej grze, bot odpowiada na chybił trafił; liczy się brak błędów
if(LOS)await p.evaluate(()=>{FATE=1;const o=askOpen;askOpen=q=>{o(q);window.pytan=(window.pytan||0)+1;askDo(Math.random()*2|0);if(S.scr&&S.scr.k=='ask')closeScr()}});
await p.addScriptTag({path:path.resolve(__dirname,'room.js')});
await p.evaluate(()=>{window.pics=[];window.snap=n=>{draw();pics.push([n,cv.toDataURL()])};
 const clr=()=>{for(const k in K)K[k]=0};
 const run=(mode,f,max)=>{let k=0;while(k++<max&&S.mode==mode&&!f())tick();clr();return k<=max};
 // marsz do punktu; drzewa omija bokiem
 window.walk=(tx,ty,max=5000)=>{let st=0,px=0,py=0,dod=0;return run('top',()=>{const L=lead();if(!L)return true;const dx=tx-L.x,dy=ty-L.y;if(hyp(dx,dy)<5)return true;clr();if(M.foes.some(e=>hyp(e.x-L.x,e.y-L.y)<125)||M.nests.some(e=>hyp(e.x-L.x,e.y-L.y)<120))K.f=1;
  if(S.tick%10==0){if(hyp(L.x-px,L.y-py)<3)st=18+Math.random()*20,dod=Math.random()*8|0;px=L.x;py=L.y}if(st>0){st--;const a=dod*.785;K.r=+(Math.cos(a)>.4);K.l=+(Math.cos(a)<-.4);K.d=+(Math.sin(a)>.4);K.u=+(Math.sin(a)<-.4)}else{K.r=+(dx>2);K.l=+(dx<-2);K.d=+(dy>2);K.u=+(dy<-2)}},max)};
 // wnętrze: tests/room.js sam szuka drogi
 window.inside=()=>Room.inside();
 window.trans=()=>{while(S.mode=='in'||S.mode=='out')tick()}});
const res=await p.evaluate(PART=>{const out=[];for(let i=PART[0];i<36;i+=PART[1]){G=null;newGame();{const z=G.men.findIndex(m=>m.fl!='pacyf');if(z>0)G.men.unshift(...G.men.splice(z,1))}/* pacyfista nie strzela, a bot nie zna innej drogi */G.pv={jeep:0,fly:0};toCamp();const day=1+i%9,goal=['sabotage','rescue','supply','hq'][i%4],biome=['jungle','desert','snow'][i%3];G.day=day;G.men.forEach(m=>{m.runs=8;m.hp=4});startMission({goal,biome,day,fr:'2222',seed:1000+i*7919});
  G.men.forEach(m=>m.hp=99); // test przechodniości, nie trudności
  const log={i,goal,biome,day};if(i<3)snap('lot '+biome);const f=S.fly;let n=0;const b=M.bs[0];
  while(S.mode=='fly'&&n++<2500){const tx=b.x-60-(n>600?n%200:0),ty=b.base+40;for(const k in K)K[k]=0;if(!f.down){G.heli=5;K.f=1;K.r=+(f.x<tx-8);K.l=+(f.x>tx+8);K.d=+(f.y<ty-8);K.u=+(f.y>ty+8);if(canLand(f.x,f.y)&&hyp(f.x-tx,f.y-ty)<70)K.a=n%2}tick();if(i<3&&n==110)snap('nad mapą');if(i<3&&f.down&&!log.d&&S.h<.5){log.d=1;snap('lądowanie')}}
  for(const k in K)K[k]=0;log.land=S.mode=='top';if(i<3){for(let q=0;q<20;q++)tick();snap('marsz '+biome)}
  walk(b.x+48,b.base+24,9000);G.men.forEach(m=>m.hp=99);walk(b.x+48,b.base+2,600);log.ent=S.mode=='in';if(!log.ent){log.at=[lead().x|0,lead().y|0,b.x+48,b.base];out.push(log);continue}
  if(i<3){while(S.t<.45)tick();snap('przechył');while(S.t<.85)tick();snap('ściana')}trans();if(AB.I.dark||AB.I.gate&&i<20)snap('wnętrze '+goal+' dz.'+day);log.in=inside();log.won=S.won;log.mode=S.mode;if(!log.in){log.p=[S.p.x|0,S.p.y,S.p.st];snap('KLOPS '+i)}trans();
  if(S.mode=='top'){for(let q=0;q<250;q++)tick();G.men.forEach(m=>m.hp=99);if(i==0)snap('ruina');const h=S.heli&&S.heli.ok?S.heli:{x:14,y:M.mid};walk(h.x,h.y+14,9000);K.a=1;let q=0;while(S.mode!='camp'&&q++<400)tick();K.a=0;log.home=S.mode=='camp'}
  log.res=G.res;out.push(log)}return out},PART);
for(const r of res){const ok=r.land&&r.ent&&r.in&&r.won&&r.home;if(!ok){bad++;console.log('ŹLE',JSON.stringify(r))}}
console.log(`misje: ${res.length-bad}/${res.length}`);
// obóz: wytwarzanie i zapis
const camp=await p.evaluate(()=>{G=null;newGame();toCamp();const b0=G.items.bandage;document.querySelector('[data-rec="0"]').click();const made=G.items.bandage==b0+1&&G.res.herb==0;G.dead=[...Array(17)].map((_,i)=>({n:NAMES[i],day:i,runs:1,how:'kula'}));save();const s=JSON.stringify(G);G=null;load();const flat=o=>JSON.stringify(Object.keys(o).sort().map(k=>[k,o[k]]));const saved=flat(G)==flat(JSON.parse(s));toCamp();for(let i=0;i<30;i++)tick();snap('obóz');startMission(G.offers[0]);S.men.forEach(m=>{m.hp=0;G.dead.push({n:m.n,day:1,runs:0,how:'test'})});S.mode='top';S.h=0;S.fly=null;for(let i=0;i<200;i++)tick();return{made,saved,over:G.over}});
console.log(camp);if(!camp.made||!camp.saved||camp.over!='lose')bad++;
// konwój z powietrza i nocny atak
const extra=PART[0]?{}:await p.evaluate(()=>{const o={};for(let j=0;j<4;j++){G=null;newGame();G.pv={jeep:0,fly:0};toCamp();G.day=2+j;startMission({goal:'convoy',biome:['jungle','desert','snow'][j%3],day:2+j,seed:77+j*31});if(j<3){for(let i=0;i<40;i++)tick()}let n=0;while(S.mode=='fly'&&n++<2900){G.heli=5;S.fly.fuel=2000;S.fly.down=0;const t=M.trucks[0],f=S.fly;for(const k in K)K[k]=0;if(t){K.f=1;K.r=+(f.x<t.x-50);K.l=+(f.x>t.x+50);K.d=+(f.y<t.y-60);K.u=+(f.y>t.y-40);if(n==260)snap('konwój')}else K.l=1;tick()}o['konwoj'+j]=S.mode}
 for(let j=0;j<4;j++){G=null;newGame();G.day=2+j*2;G.pal=8;G.traps=6;for(let i=0;i<1;i++)G.men.push(newMan());startRaid();let n=0;while(S.mode=='top'&&n++<9000){G.men.forEach(m=>m.hp=9);K.f=1;K.l=+(n%300<40);K.r=+(n%300>150&&n%300<190);if(!S.raid.left&&M.foes[0]){const e=M.foes[0],L=lead(),w=(n/60|0)%4==3;K.r=+(e.x>L.x+20);K.l=+(e.x<L.x-20);K.d=+(e.y>L.y+20||w);K.u=+(e.y<L.y-20&&!w)}if(n==(j?700:300))snap('atak dz.'+G.day);tick()}for(const k in K)K[k]=0;o['atak'+j]=S.mode+' '+n}
 G.up={kitchen:1,hospital:1,radio:1,tower:1};G.pal=8;toCamp();snap('rozbudowa');return o});
console.log(extra);if(Object.values(extra).some(v=>!v.startsWith('camp')))bad++;
if(errs.length){bad++;console.log('BŁĘDY',[...new Set(errs)])}
if(OUT){const shots=await p.evaluate(()=>pics);await p.evaluate(()=>{newGame();G.res={wood:6,scrap:7,herb:5,cloth:5,food:9};G.men[1].hp=2;G.raidIn=1;G.letters=[letter(newMan(),'kula')];toCamp();draw()});await p.screenshot({path:OUT+'/camp.png',fullPage:true});
 const q=await b.newPage({viewport:{width:1320,height:900}});await q.setContent('<body style="margin:0;display:grid;grid-template-columns:repeat(4,1fr);gap:4px">'+shots.map(([n,d])=>`<div style="font:12px sans-serif">${n}<img src="${d}" style="width:100%;image-rendering:pixelated"></div>`).join(''));await q.screenshot({path:OUT+'/sheet.png',fullPage:true});
 const c=await b.newContext({viewport:{width:390,height:760},hasTouch:true,isMobile:true}),m=await c.newPage();await m.goto('file://'+path.resolve(__dirname,'../index.html'));await m.waitForTimeout(400);await m.tap('#m-fire');await m.waitForFunction(()=>!$('start').classList.contains('soon'));await m.tap('#m-new');await m.waitForFunction(()=>S.look=='army');await m.tap('#arok');await m.waitForTimeout(200);await m.evaluate(()=>{FATE=0;Cine.end()});await m.tap('#tab-go');await m.tap('#go0');await m.evaluate(()=>Cine.end());await m.waitForTimeout(600);await m.screenshot({path:OUT+'/mob.png'});console.log('szerokość',await m.evaluate(()=>document.documentElement.scrollWidth))}
await b.close();process.exit(bad?1:0)})();
