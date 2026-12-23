// Misje tylko we dwóch: jeden oddział otwiera drogę, drugi z niej korzysta.
const COOPS=['gate','masts','siren'];
Object.assign(GOALS,{gate:{name:'Brama',do:'Jeden stoi na płycie, drugi zabiera teczkę.',win:'+1 plan'},masts:{name:'Przekaźniki',do:'Dwa ładunki w 8 sekund. Rozdzielcie się.',win:'+1 plan'},
 siren:{name:'Syrena',do:'Jeden włącza syrenę, drugi rabuje skład.',win:'zapasy i granaty'}});
Object.assign(WHY,{gate:['Brama trzyma, póki ktoś trzyma płytę.'],masts:['Padnie jeden, drugi wezwie pomoc.'],siren:['Syrena ściąga straże i gasi zamek.']});
const FUSE=8*50;
const free2=(x,y)=>{for(let k=0;k<60&&(solid(x,y)||inWater(x,y));k++){x+=17;y+=(k%2?1:-1)*k*3}return{x,y}};
const clearAround=(o,r)=>{M.trees=M.trees.filter(t=>hyp(t.x-o.x,t.y-o.y)>r);M.nests=M.nests.filter(n=>hyp(n.x-o.x,n.y-o.y)>r+60);M.foes=M.foes.filter(e=>hyp(e.x-o.x,e.y-o.y)>r+40);M.crates=M.crates.filter(c=>hyp(c.x-o.x,c.y-o.y)>r)};
const roomSide=()=>M.mid>MH/2?-1:1; // po tej stronie drogi jest więcej miejsca
function setupCoop(o){const g=o.goal,side1=roomSide();
 if(g=='gate'){const c={x:1130,y:clamp(M.mid+side1*330,150,MH-150)};if(M.rx&&Math.abs(c.x-M.rx)<170)c.x=M.rx+230;clearAround(c,150);M.vault=c;M.noland=c;
  const w=[],add=(x,y,gate)=>w.push({x,y,hp:999,gate});for(let x=-96;x<=96;x+=32){add(c.x+x,c.y-66);add(c.x+x,c.y+66,Math.abs(x)<=32)}for(let y=-55;y<=55;y+=11){add(c.x-96,c.y+y);add(c.x+96,c.y+y)}
  M.walls=w;M.door=w.filter(q=>q.gate);M.open=false;const p=free2(c.x-60,clamp(c.y-side1*300,100,MH-100));clearAround(p,40);M.plate=p;guards(p,4,120);guards({x:c.x,y:c.y-20},3,40)}
 if(g=='masts'){M.masts=[130,MH-130].map(y=>{const p=free2(1000+qr()*120,y);clearAround(p,50);guards(p,4,90);return{x:p.x,y:p.y,t:0}})}
 if(g=='siren'){const s=free2(860,clamp(M.mid-side1*360,110,MH-110)),d=free2(1180,clamp(M.mid+side1*330,130,MH-130));clearAround(s,50);clearAround(d,80);M.siren=s;M.depot2=d;M.noland=d;guards(d,9,80);M.guardIds=M.foes.slice(-9).map(e=>e.id)}
 tagExtra()}
const tagExtra=()=>{M.walls&&(M.door||[]).forEach(q=>q.gate=true)};
// wszyscy żołnierze obu oddziałów w widoku z góry
const everyone=()=>{const p=mate();return[...(S.mode=='top'?alive():[]),...(p&&p.md=='top'?p.men:[])]};
const onSpot=(o,r=22)=>everyone().some(m=>hyp(m.x-o.x,m.y-o.y)<r);
// obaj liczą stan z pozycji obu oddziałów, więc nie trzeba go przesyłać
function coopState(){if(M.plate){const want=onSpot(M.plate),inGap=everyone().some(m=>M.door.some(q=>Math.abs(q.x-m.x)<19&&Math.abs(q.y-m.y)<9));
  if(want&&!M.open){M.open=true;M.walls=M.walls.filter(q=>!q.gate);sfx.clang()}else if(!want&&M.open&&!inGap){M.open=false;M.walls.push(...M.door);sfx.clang()}}
 if(M.siren){const on=onSpot(M.siren);if(on&&!M.wail){say('Syrena wyje! Skład otwarty.',120)}M.wail=on;if(on&&S.tick%40==0)beep('sawtooth',500,900,.7,.09);
  if(on&&!guest())for(const e of M.foes)if(M.guardIds.includes(e.id)){const h=hyp(M.siren.x-e.x,M.siren.y-e.y);if(h>50)step(e,(M.siren.x-e.x)/h,(M.siren.y-e.y)/h,.9)}}
 if(M.masts)for(const a of M.masts)if(a.t>0&&!a.down){if(--a.t==0)say('Ładunek zgasł. Razem!',140)}
 if(M.masts&&!S.won&&M.masts.every(a=>a.t>0)){M.masts.forEach(a=>{a.down=true;a.t=0;boom(a.x,a.y,false)});S.won=true;say('Oba przekaźniki w drzazgach. Wracamy!',200)}}
function take(msg){S.won=true;ev('loot');say(msg,180);sfx.turn()}
function coopTick(L){const g=S.o.goal;let h='';
 if(g=='gate'&&!S.won){if(hyp(M.plate.x-L.x,M.plate.y-L.y)<24)h='Stój tu: brama otwarta.';if(hyp(M.vault.x-L.x,M.vault.y-L.y)<24){h='Akcja: teczka';if(work('vault',40))take('Teczka nasza. Wychodzimy!')}}
 if(g=='masts'&&!S.won){const i=M.masts.findIndex(a=>!a.down&&hyp(a.x-L.x,a.y-L.y)<34);if(i>=0&&M.masts[i].t<=0){h='Akcja: ładunek';if(work('mast'+i,40)){M.masts[i].t=FUSE;ev('mast',i);say('Ładunek tyka. Kolega ma 8 sekund!',140)}}else if(i>=0)h='Czekaj na drugi ładunek.'}
 if(g=='siren'&&!S.won){if(hyp(M.siren.x-L.x,M.siren.y-L.y)<24)h='Stój tu: syrena wyje.';if(hyp(M.depot2.x-L.x,M.depot2.y-L.y)<30){if(!M.wail)h='Zamek pod prądem. Potrzebna syrena.';else{h='Akcja: rabuj';if(work('depot',60))take('Skład wyczyszczony. Wracamy!')}}}
 return h}
function coopEvent(k,a){if(k=='loot'&&!S.won){S.won=true;say('Kolega ma łup. Wracamy!',180)}
 if(k=='mast'&&M.masts&&M.masts[a|0]){M.masts[a|0].t=FUSE;say('Kolega założył ładunek. 8 sekund!',140)}}
// --- rysowanie ---
function plateSprite(x,y,on){R(X,x-18,y-10,36,20,'#445');R(X,x-15,y-8,30,16,on?'#77ee77':'#99a');R(X,x-10,y-4,20,8,on?'#bbffbb':'#667')}
function chestSprite(x,y,done){R(X,x-9,y-1,20,3,'rgba(0,20,0,.4)');R(X,x-8,y-12,16,12,done?'#555':'#aa7733');R(X,x-8,y-12,16,3,'#ddaa66');R(X,x-2,y-9,4,5,'#ffee88')}
function sirenSprite(x,y,on){plateSprite(x,y,on);R(X,x-1,y-26,3,26,'#778');R(X,x-7,y-32,14,8,on&&S.tick%20<10?'#ff3322':'#aa2222');if(on)for(let i=1;i<4;i++){const r=(S.tick*2+i*20)%60;R(X,x-r,y-28,2,4,'#ffee88');R(X,x+r,y-28,2,4,'#ffee88')}}
function drawCoop(flat){if(M.plate){flat(M.plate,0,0,(x,y)=>plateSprite(x,y,M.open));flat(M.vault,0,0,(x,y)=>chestSprite(x,y,S.won))}
 if(M.masts)for(const a of M.masts)if(!a.down)flat(a,0,0,(x,y)=>{mast(x,y,a.t>0);if(a.t>0)R(X,x-14,y-46,a.t/FUSE*28,3,'#ffcc33')});
 if(M.siren){flat(M.siren,0,0,(x,y)=>sirenSprite(x,y,M.wail));flat(M.depot2,0,0,(x,y)=>{depot(x,y);if(!M.wail&&!S.won&&S.tick%10<5)R(X,x-20,y-24,40,1,'#88ddff')})}}
const coopMarks=()=>S.won?[]:M.plate?[M.plate,M.vault]:M.masts?M.masts.filter(a=>!a.down&&a.t<=0):M.siren?[M.siren,M.depot2]:[];
function coopReward(g,news){if(g=='gate'||g=='masts'){G.plans++;news.push('Wspólna robota dała plan.')}if(g=='siren'){G.res.food+=5;G.res.scrap+=4;G.res.cloth+=3;G.items.grenade+=2;news.push('Skład wyniesiony. Zapasy i granaty.')}}
