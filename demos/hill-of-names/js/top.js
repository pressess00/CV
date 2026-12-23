// Marsz: widok z góry.
const POW={h:'#885533',l:'#ffffff',b:'#ddddcc',d:'#777766',s:'#ffbb88'};
const targets=()=>[...M.foes,...M.nests,...M.trucks];
// Jedno stuknięcie wystarcza: praca trwa sama, dopóki jesteś przy celu. Przytrzymanie też działa.
function busy(id,n){if(leadQ('wierci'))n=Math.round(n*1.4);if(S.wid!=id||!(S.wt>=S.tick-1)){S.wid=id;S.act=0;S.on=0}S.wt=S.tick;S.wn=n;if(K.a)S.on=1;return S.on}
function work(id,n){if(!busy(id,n)||++S.act<=S.wn)return false;S.act=S.on=0;return true}
const press={};const hit=k=>{const p=K[k]&&!press[k];press[k]=K[k];return p};
// lawa jest jak ściana, chyba że ktoś już w niej stoi; rozlewisko tylko spowalnia
const hot=(x,y)=>!!BI[M.biome].lava&&inWater(x,y);
function step(m,dx,dy,v){if(inWater(m.x,m.y))v*=.5;else if(M.pool&&inPool(m.x,m.y))v*=.68;const h=!hot(m.x,m.y);if(!solid(m.x+dx*v,m.y)&&!(h&&hot(m.x+dx*v,m.y)))m.x+=dx*v;else if(h&&m==lead()&&hot(m.x+dx*v,m.y)&&sayT<=0)say('Lawa! Poszukajcie mostu.',90);if(!solid(m.x,m.y+dy*v)&&!(h&&hot(m.x,m.y+dy*v)))m.y+=dy*v;m.ph++;m.mv=1}
function killFoe(e,by){if(e.off)officerDown();if(e.mj)majorDown();if(by){tly(killKind());if(by.kills==24)bio(by,'Dwadzieścia pięć trafień. Nie chce o tym mówić.')}ev('kf',e.id);M.kd.add(e.id);if(!e.dog)corpse(e.x,e.y,FOE);M.foes.splice(M.foes.indexOf(e),1);sfx.die();puff(e.x,e.y-6,BLOOD,18);if(by)by.kills++;if(Math.random()<.3)gain(Math.random()<.5?'cloth':'scrap',1,e.x,e.y)}
function boom(x,y,own=true){const wide=(has(S.men,'saper')?10:0)+(hasP(S.men,'miotacz')?8:0),was=killBy;killBy='r';sfx.boom();S.shake=16;puff(x,y-4,FIRE,34,3.4);const near=(o,r)=>hyp(o.x-x,o.y-y)<r;
 M.foes.filter(e=>near(e,30+wide)).forEach(e=>e.mj?hitFoe(e,5,lead()):killFoe(e,lead()));killBy=was;M.nests.filter(n=>near(n,32)).forEach(n=>hitNest(n,99));
 M.trucks.filter(t=>near(t,36+wide)).forEach(t=>hitTruck(t,4));M.crates.filter(c=>near(c,26)).forEach(openCrate);for(const p of M.props.filter(p=>!p.z&&near(p,p.k=='tank'?32:38)))hitProp(p,4);M.trees=M.trees.filter(t=>{if(!near(t,20))return true;ev('rm','trees',t.id);return false});M.pigs=M.pigs.filter(p=>{if(near(p,26)){ev('rm','pigs',p.id);gain('food',1,p.x,p.y);return false}return true});
 if(S.jeep&&own&&S.mode=='top'&&near(S.jeep,22))jeepHit(3);if(M.ally&&near(M.ally,28)){if(guest())ev('al',4);else allyHit(4)}if(own&&S.mode=='top'&&!S.ride)alive().filter(m=>near(m,17)).forEach(m=>hurt(m,m.x,m.y,'wybuch'))}
function hitNest(n,q,rem){if(!rem)dmg('n',n.id,q);n.hp-=q;if(n.hp>0||!M.nests.includes(n))return;M.nests.splice(M.nests.indexOf(n),1);puff(n.x,n.y,FIRE,24,3);sfx.boom();if(!rem)gain('scrap',2,n.x,n.y)}
function hitTruck(t,n,rem){if(!rem)dmg('t',t.id,n);t.hp-=n;t.hf=5;if(t.hp>0||!M.trucks.includes(t))return;M.trucks.splice(M.trucks.indexOf(t),1);puff(t.x,t.y-6,FIRE,34,3.5);S.shake=16;sfx.boom();if(t.tank){say('Czołg płonie!',150);if(!rem)gain('scrap',5,t.x,t.y)}if(!rem)gain('scrap',2,t.x,t.y);if(!M.trucks.length&&['convoy','chase','armor'].includes(S.o.goal)){S.won=true;S.told=1;say(S.o.goal=='chase'?'Kurier ma dość. Teczka nasza!':S.o.goal=='armor'?'Trzy wraki. Droga wolna. Wracamy!':'Konwój zniszczony. Wracamy!',200)}}
// ciężarówki kursują drogą i strzelają z wieżyczki
function truckTick(aim){for(const t of M.trucks){if(t.cour){courier(t,aim);continue}if(t.tank){foeTank(t,aim);continue}t.x+=t.d*.55;if(t.x<M.bs[0].x-420)t.d=1;if(t.x>M.bs[0].x+30)t.d=-1;t.y=M.mid+Math.sin(t.x/36)*3+3;const[d,q]=nearest(aim,t.x,t.y);if(d<120){t.a=Math.atan2(q.y-t.y,q.x-t.x);if(--t.cd<=0){t.cd=70;eshot({x:t.x,y:t.y-12,vx:Math.cos(t.a)*2.6,vy:Math.sin(t.a)*2.6,l:55,o:0,aa:q.sky})}}}}
function openCrate(c){ev('rm','crates',c.id);M.crates.splice(M.crates.indexOf(c),1);puff(c.x,c.y-4,['#aa7733','#774411'],10);const more=hasQ('zapomina')&&Math.random()<.3;gain(c.k,(c.n+(hasP(S.men,'zbieracz')&&c.k!='part'?1:0))*(more?2:1),c.x,c.y);if(more)say('Nie tego szukał. Ale dobre.',90)}
function topTick(){const L=lead();if(S.raid)raidTick();if(S.mode!='top'||!M)return;woundTick();
 if(L&&!S.tower&&hit('q')&&alive().length>1){const a=alive();S.men=[...a.slice(1),a[0],...S.men.filter(m=>m.hp<=0)];S.trail=[];quirkSay(a[1]);shout(a[1].n);hud();return}
 if(L){packTick(L);if(!S.tower)armTick();dogTick(L);ghostTick(L);sideTick2()}
 if(!L){if(!guest())worldTick();if(S.wounded&&S.wounded.length&&helper())hint('Kolega może was uratować.');else if(++S.end>110)lost();return}
 let ax=K.r-K.l,ay=K.d-K.u;if(S.tower)ax=ay=0;if(MS.l&&S.tick%4==0)mouseGo();S.firing=Math.max(0,(S.firing||0)-1);if(ax||ay)S.go=null;else if(S.go){const w=S.go.w;while(w&&w.length&&hyp(w[0].x-L.x,w[0].y-L.y)<1.9)w.shift();const t=w&&w[0]||S.go;ax=t.x-L.x;ay=t.y-L.y;if(t==S.go&&hyp(ax,ay)<3){S.go=null;ax=ay=0}}
 S.men.forEach(m=>{m.mv=0;if(m.inv>0)m.inv--});
 const ridePress=hit('a');
 if(S.tower){towerTick(L,ridePress);ax=ay=0}
 else if(S.ride){rideTick(ax,ay);if(ridePress&&S.ride){unboard();K.a=0}ax=ay=0}
 else if(ridePress&&S.jeep&&hyp(S.jeep.x-L.x,S.jeep.y-L.y)<26){board();K.a=0}
 else if(ridePress){const g=gateAt(L);if(g){K.a=0;g[1](L);if(S.mode!='top')return}}
 if(ax||ay){const h=hyp(ax,ay);L.dx=ax/h;L.dy=ay/h;const ox=L.x,oy=L.y;step(L,L.dx,L.dy,1.3+gun().mov+leadPace(L)+(L.fl=='wierci'?.25:0));if(hyp(L.x-ox,L.y-oy)>.3)S.trail.unshift({x:L.x,y:L.y});else{const g=S.go;S.go=g&&!S.ride&&g.n<6&&(g.w||g.n)&&hyp(g.x-L.x,g.y-L.y)>14?route(L,g.x,g.y,g.n+1):null;if(beyond(L.x,L.y)>-9&&!S.won&&sayT<=0)say('Granica. Dalej nie wolno.',90)}if(S.trail.length>90)S.trail.length=90}
 if(!S.ride)[...alive().slice(1),...(S.pow?[S.pow]:[])].forEach((m,i)=>{m.mv=0;const q=S.trail[(i+1)*11];if(q){const dx=q.x-m.x,dy=q.y-m.y,h=hyp(dx,dy);if(h>2){m.dx=dx/h;m.dy=dy/h;const v=Math.min(1.5+gun().mov+Math.max(0,leadPace(L)+(L.fl=='wierci'?.25:0)),h);m.x+=m.dx*v;m.y+=m.dy*v;m.mv=1;m.ph++}}});
 // ogień
 if(!S.ride&&!S.tower&&S.cd>0)S.cd=Math.max(S.cd-1,-.9);let[fd,ft]=nearest(targets(),L.x,L.y);const gs=gun(),far2=leadQ('daleko')?1.3:1,aimR=gs.aim*far2;if(fd>aimR){const p=nearest(M.pigs,L.x,L.y);if(p[0]<80){fd=p[0];ft=p[1]}}
 if(MS.r){const a=mouseAt();ft={x:a.x,y:a.y+6};fd=0}
 if(!S.ride&&!S.tower&&(K.f||MS.r)&&S.cd<=0&&!inWater(L.x,L.y)&&trigger()){S.cd+=gs.cd;S.firing=12;gunNoise(L.x,L.y);if(L.fl=='klnie'&&S.tick%5==0)curse(L);const nd=ft?hyp(ft.x-L.x,ft.y-L.y):999;(curGun()=='pp'?[L]:alive()).forEach(m=>{if(m.fl=='pacyf')return;let dx=m.dx,dy=m.dy;if(ft&&fd<aimR){dx=ft.x-m.x;dy=ft.y-m.y;const h=hyp(dx,dy)||1;dx/=h;dy/=h;m.dx=dx;m.dy=dy}if(curGun()=='pp')return rocket(m,dx,dy,ft);const s=(shotSpread(m,L)+(G.drunk==G.day?.22:0))*quirkSpread(m)*gs.spr;S.sh.push({x:m.x+dx*8,y:m.y-6+dy*6,vx:dx*4+(Math.random()-.5)*s,vy:dy*4+(Math.random()-.5)*s,l:gs.rng*far2,o:m,d:gs.dmg*quirkDmg(m,nd),v:gs.veh})})}
 if(hit('g')&&!S.ride&&!S.tower){if(G.items.grenade>0){G.items.grenade--;const nr=hasP(S.men,'miotacz')?170:119;const[d,t]=MS.on?(a=>[Math.min(gs.gl?230:nr,hyp(a.x-L.x,a.y-L.y)),{x:a.x,y:a.y}])(mouseAt()):nearest(targets(),L.x,L.y),far=d<(gs.gl?231:nr+1)?d:gs.gl?140:70,dx=MS.on?(t.x-L.x)/(hyp(t.x-L.x,t.y-L.y)||1):d<120?(t.x-L.x)/d:L.dx,dy=MS.on?(t.y-L.y)/(hyp(t.x-L.x,t.y-L.y)||1):d<120?(t.y-L.y)/d:L.dy;toss(L.x,L.y,L.x+dx*far,L.y+dy*far,1);ev('nd',Math.round(L.x),Math.round(L.y),Math.round(L.x+dx*far),Math.round(L.y+dy*far),1);hud()}else say('Brak granatów.',60)}
 if(hit('b')){useBandage();hud()}
 S.nades=S.nades.filter(nadeStep);
 if(!guest()){worldTick();allyTick()}
 for(const p of M.pigs){const d=hyp(p.x-L.x,p.y-L.y);p.mv=0;if(d<55){p.dx=(p.x-L.x)/d;p.dy=(p.y-L.y)/d;step(p,p.dx,p.dy,1)}else if(--p.w<0){p.w=90+Math.random()*90;const a=Math.random()*6.3;p.dx=Math.cos(a);p.dy=Math.sin(a)}else if(p.w>70)step(p,p.dx,p.dy,.4)}
 shots();boomTick();if(!lead())return;
 // zbieranie
 for(const b of[...M.bush])if(hyp(b.x-L.x,b.y-L.y)<11){if(!canTake(b.k)){packFull();continue}ev('rm','bush',b.id);M.bush.splice(M.bush.indexOf(b),1);gain(b.k,(b.k=='herb'?1:2)+(hasP(S.men,'zbieracz')?1:0),b.x,b.y)}
 const[td,tr]=nearest(M.trees,L.x,L.y),[cd,cr]=nearest(M.crates,L.x,L.y);let h='';M.trees.forEach(t=>t.shake=0);
 let qh=questTick(L);if(!M||S.mode!='top')return;const mh=meetTick(L)||mineTick(L);if(S.scr||S.mode!='top')return hint('');qh=mh||qh;findTick(L);const wh=!S.ride&&!S.tower&&woundAct(L),gt=!S.ride&&!S.tower&&gateAt(L);
 if(S.ride&&S.won&&!S.raid&&(!S.heli||!S.heli.ok)&&L.x<36)return home();if(S.tower)h='';else if(S.ride)h=S.tick%400<120?'V: zmień widok':'Akcja: wysiądź';else if(wh)h=wh;else if(S.jeep&&hyp(S.jeep.x-L.x,S.jeep.y-L.y)<26)h='Akcja: wsiądź';
 else if(gt)h=gt[0];
 else if(qh)h=qh;
 else if(cd<17){h='Akcja: przeszukaj';if(work('crate'+cr.id,14))openCrate(cr)}
 else if(S.heli&&S.heli.ok&&hyp(S.heli.x-L.x,S.heli.y-L.y)<24){h=S.won?'Akcja: odlot':'Akcja: odlot bez celu';if(goHome(ax||ay))return lift()}
 else if(!S.raid&&(!S.heli||!S.heli.ok)&&L.x<26){h=S.won?'Akcja: marsz do obozu':'Akcja: odwrót';if(goHome(ax||ay))return home()}
 else if(td<13){h='Akcja: rąb drzewo';if(busy('tree'+tr.id,40)){S.act=40-tr.hp;tr.shake=1;if(S.tick%14==0)sfx.chop();tr.hp-=(G.axe?1:.5)*(has(S.men,'drwal')?2:1);if(tr.hp<=0){ev('rm','trees',tr.id);M.trees.splice(M.trees.indexOf(tr),1);puff(tr.x,tr.y-14,['#558822','#88bb33','#885522'],20,2.4);gain('wood',tr.k==2?1:2,tr.x,tr.y)}}}
 hint(h);
 // dzień i noc
 if(!S.raid)dayTick(L);
 if(!S.raid&&S.tick%25==0)$('clock').textContent=leadQ('zapomina')?'Która godzina?':S.light>0?'Do zmroku '+(S.light/3000|0)+':'+String((S.light/50|0)%60).padStart(2,'0'):'Noc';
 for(const b of M.bs){const p=mate();
  if(!S.ride&&!S.tower&&!b.done&&!b.ruin&&Math.abs(L.x-(b.x+48))<9&&L.y<b.base+8&&L.y>b.base&&(L.dy<-.3)){if(p&&p.b==M.bs.indexOf(b)){hint('Kolega jest w środku. Pilnuj wejścia.');continue}return enter(L,b)}}
 follow(.12)}
// Wrogowie. W grze we dwóch liczy ich tylko host, także gdy sam siedzi w bunkrze.
function worldTick(){if(M.calm)return;const H=HARD(S.o.day),A=aims(),Y=skyAims(),L0=lead(),duck3=ordr('r');H.see-=(has(S.men,'zwiadowca')?22:0)+wxHide()+(hasQ('zwidy')?14:0)-(L0&&L0.scar=='ucho'?14:0);truckTick([...A,...Y]);
 for(const e of M.foes){e.mv=0;if(e.hr>0)e.hr--;const[d,t]=nearest(A,e.x,e.y);if(!t)break;
  if(e.mj){if(!dodge(e))majorTick(e,d,t,H);continue}if(duck3&&!e.dog&&dodge(e))continue;
  if(e.off&&S.alarm){const ox=e.x;e.dx=1;e.dy=0;step(e,1,0,1.15);if(Math.abs(e.x-ox)<.3)step(e,0,(S.tick>>6)%2?1:-1,1.3);if(e.x>MW-24){M.foes=M.foes.filter(q=>q!=e);M.kd.add(e.id);ev('offx');officerGone();break}continue}
  if(e.dog){if(e.cd>0)e.cd--;if(L0&&L0.fl=='klnie'&&S.mode=='top'&&hyp(L0.x-e.x,L0.y-e.y)<120){step(e,(e.x-L0.x)/d,(e.y-L0.y)/d,1.2);continue}if(d<150||e.hunt){e.dx=(t.x-e.x)/d;e.dy=(t.y-e.y)/d;const ox=e.x,oy=e.y;if(e.cd<=0)step(e,e.dx,e.dy,1.55);if(hyp(e.x-ox,e.y-oy)<.3)step(e,-e.dy,e.dx,1.5);if(d<9&&e.cd<=0){e.cd=55;t.rem?ev('bite',t.i):t.ally?allyHit(1):hurt(t,t.x,t.y,'pies')}}continue}
  if(e.sn){if(d<(S.raid?120:H.see+55)){if(e.cd>16){e.dx=(t.x-e.x)/d;e.dy=(t.y-e.y)/d}e.aim=e.cd<55;if(--e.cd<=0){e.cd=170;e.aim=false;eshot({x:e.x,y:e.y-6,vx:e.dx*6,vy:e.dy*6,l:34,o:0})}}else{e.cd=Math.max(e.cd,70);e.aim=false;if(e.hunt)step(e,(t.x-e.x)/d,(t.y-e.y)/d,.7)}continue}
  if(d<H.see){e.dx=(t.x-e.x)/d;e.dy=(t.y-e.y)/d;if(d>70)step(e,e.dx,e.dy,.4);if(--e.cd<=0){e.cd=H.wait+Math.random()*40;if(e.g&&d>45){e.cd+=60;etoss(e.x,e.y,t.x,t.y)}else{eshot({x:e.x,y:e.y-6,vx:e.dx*H.speed+(Math.random()-.5)*H.spread,vy:e.dy*H.speed+(Math.random()-.5)*H.spread,l:64,o:0})}}}
  else if(e.hunt){const g=M.store||t,h=hyp(g.x-e.x,g.y-e.y),ox=e.x,oy=e.y;if(h>38||g==t)step(e,(g.x-e.x)/h,(g.y-e.y)/h,.8);if(e.side>0){e.side--;step(e,-(g.y-e.y)/h*e.sd,(g.x-e.x)/h*e.sd,1)}else if(h>38&&hyp(e.x-ox,e.y-oy)<.25){e.side=40;e.sd=Math.random()<.5?-1:1}}
  else if(e.hr>0){const h=hyp(e.nx-e.x,e.ny-e.y)||1;if(h>30)step(e,(e.nx-e.x)/h,(e.ny-e.y)/h,.65);e.dx=(e.nx-e.x)/h;e.dy=(e.ny-e.y)/h}
  else if(--e.w<0){e.w=60+Math.random()*80;const a=Math.random()*6.3;e.dx=Math.cos(a);e.dy=Math.sin(a);const h=hyp(e.x-e.hx,e.y-e.hy);if(h>18){e.dx=(e.hx-e.x)/h;e.dy=(e.hy-e.y)/h}}else if(e.w>45)step(e,e.dx,e.dy,.4)}
 for(const n of M.nests){const[d,t]=nearest([...A,...Y],n.x,n.y);if(!t)continue;
  if(t.sky)flak(n,t,d);
  else if(d<125){n.a=Math.atan2(t.y-n.y,t.x-n.x);if(--n.cd<=0){n.cd=n.cd<-8?90:n.cd;if(n.cd%4==0)eshot({x:n.x+Math.cos(n.a)*10,y:n.y-8+Math.sin(n.a)*6,vx:Math.cos(n.a)*2.3+(Math.random()-.5)*.6,vy:Math.sin(n.a)*2.3+(Math.random()-.5)*.6,l:56,o:0})}}}}
function boomTick(){for(const b of M.bs)if(b.boom>0&&--b.boom==0){b.ruin=true;S.shake=40;sfx.boom();for(let i=0;i<6;i++)puff(b.x+10+i*15,b.base-20-(i%3)*14,FIRE,26,4)}}
// granat kolegi jest tylko obrazem; granat wroga u gościa rani jego ludzi
function nadeStep(n){n.t++;const q=n.t/n.n;n.x=lerp(n.x0,n.x1,q);n.y=lerp(n.y0,n.y1,q);n.h=Math.sin(q*3.14)*26+5;if(q<1)return true;if(!n.rem)boom(n.x,n.y);else{sfx.boom();S.shake=10;puff(n.x,n.y-4,FIRE,34,3.4);if(!n.o&&S.jeep&&hyp(S.jeep.x-n.x,S.jeep.y-n.y)<20)jeepHit(3);if(!n.o&&S.mode=='top'&&!S.ride)alive().filter(m=>hyp(m.x-n.x,m.y-n.y)<17).forEach(m=>hurt(m,m.x,m.y,'wybuch'))}return false}
function flak(n,t,d){if(d<170){n.a=Math.atan2(t.y-n.y,t.x-n.x);if(--n.cd<=0){n.cd=Math.round(70*[1.6,1.35,1,.8][pil('a')]*(ordr('a')?.72:1));const q=d/3,a=Math.atan2(t.y+t.vy*q*.6-n.y,t.x+t.vx*q*.6-n.x);eshot({x:n.x,y:n.y-8,vx:Math.cos(a)*3,vy:Math.sin(a)*3,l:64,o:0,aa:1})}}}
function skyNests(){for(const n of M.nests){const[d,t]=nearest(skyAims(),n.x,n.y);if(t)flak(n,t,d)}}
function toss(x0,y0,x1,y1,o,rem){sfx.jump();const d=hyp(x1-x0,y1-y0);S.nades.push({x0,y0,x1,y1,x:x0,y:y0,h:0,t:0,n:24+d*.25|0,o,rem})}
function shots(){S.sh=S.sh.filter(b=>{if(b.rk)return rocketStep(b);if(b.hb&&(b.l<=1||S.ride&&hyp(b.x-S.ride.x,b.y+6-S.ride.y)<18||solid(b.x,b.y+8))){shellHit(b);return false}b.x+=b.vx;b.y+=b.vy;if(--b.l<0)return false;for(const q of M.bs)if(!q.ruin&&b.x>q.x&&b.x<q.x+BW&&b.y>q.base-BD-10&&b.y<q.base-6){puff(b.x,b.y,['#ccc2aa'],3,.8);return false}
  if(!b.aa&&inCave(b.x,b.y+8,-6)){puff(b.x,b.y,['#998f82','#554d46'],3,.8);return false}{const q=!b.aa&&M.props.find(p=>!p.z&&p.w&&inProp(p,b.x,b.y+6,-1));if(q){puff(b.x,b.y,['#ddeeff','#ffee88'],3,.9);if(b.o)hitProp(q,.2*(b.v||1));return false}}
  if(b.cos)return true;if(b.o){const e=M.foes.find(e=>Math.abs(e.x-b.x)<6&&Math.abs(e.y-6-b.y)<8);if(e){hitFoe(e,b.d||1,b.o);return false}
   const p=M.pigs.find(e=>Math.abs(e.x-b.x)<7&&Math.abs(e.y-4-b.y)<7);if(p){ev('rm','pigs',p.id);M.pigs.splice(M.pigs.indexOf(p),1);puff(p.x,p.y-4,BLOOD,8);gain('food',2,p.x,p.y);return false}
   const u=M.trucks.find(e=>Math.abs(e.x-b.x)<13&&Math.abs(e.y-6-b.y)<9);if(u){puff(b.x,b.y,['#ddeeff','#ffee88'],3);hitTruck(u,(u.tank?.09:S.fly?.35:.12)*(b.v||1)*(b.d||1));return false}
   const n=M.nests.find(e=>Math.abs(e.x-b.x)<10&&Math.abs(e.y-5-b.y)<8);if(n){puff(b.x,b.y,['#ddcc99'],3);hitNest(n,.12*(b.d||1));return false}}
  else if(M.walls&&M.walls.some(w=>Math.abs(w.x-b.x)<17&&Math.abs(w.y-6-b.y)<8)){puff(b.x,b.y,['#aa7733'],3,.8);return false}
  else if(S.ride&&hyp(b.x-S.ride.x,b.y-S.ride.y+8)<(S.ride.tk?17:12)){jeepHit(.5);return false}
  else if(M.ally&&Math.abs(b.x-M.ally.x)<22&&Math.abs(b.y-M.ally.y+9)<9){allyHit(.5);return false}
  else if(S.mode=='top'&&!b.aa){const m=alive().find(m=>Math.abs(m.x-b.x)<hitW(m)&&Math.abs(m.y-6-b.y)<hitH(m)&&!(m.fl=='kolysze'&&Math.random()<.35));if(m&&!(S.tower&&S.tower.man==m&&Math.random()<.65)){hurt(m,m.x,m.y);return false}}return true})}
// odwrót bez celu trwa dłużej i ruch go przerywa
function goHome(moved){const left=!!(S.wounded&&S.wounded.length),safe=S.won&&!left;if(!safe&&moved&&!K.a){S.on=S.act=0;return false}const was=S.on&&S.wid=='home',done=work('home',safe?20:90);if(!safe&&S.on&&!was)say(left?'Ranny zostaje! Rusz się, żeby wrócić.':'Odwrót bez celu. Rusz się, żeby zostać.',90);return done}
// wejścia do innych widoków: wieża, jaskinia, łódź
function gateAt(L){const at=(o,dy,r)=>o&&hyp(o.x-L.x,o.y+dy-L.y)<r;if(at(M.wt,6,20))return['Akcja: wejdź na wieżę',climb];const p=mate(),busy2=k=>p&&(p.md==k||p.md=='emb');if(M.cave&&!M.cave.done&&at(M.cave,8,24)&&!busy2('cave'))return['Akcja: wejdź do jaskini',caveIn];if(M.boat&&!M.boat.used&&at(M.boat,0,30)&&!busy2('boat'))return['Akcja: wsiądź do łodzi',boatIn];return null}
// znaleziska z wrogiego komputera: zaginiony i skrytka
function findTick(L){if(M.lost&&hyp(M.lost.x-L.x,M.lost.y-L.y)<20){const m=Object.assign(M.lost.man,{x:M.lost.x,y:M.lost.y,inv:0});M.lost=null;G.men.push(m);if(S.men!=G.men)S.men.push(m);say(m.n+': myślałem, że nikt nie przyjdzie.',170);shout(m.n);hud()}
 if(M.stash&&hyp(M.stash.x-L.x,M.stash.y-L.y)<17){const{x,y}=M.stash;M.stash=null;gain('grenade',2,x,y);gain('bandage',2,x,y);gain('scrap',4,x,y);say('Skrytka! Pełna.',110)}}
function lost(){bleedOut();if(S.raid&&S.raid.co&&coWait())return;if(S.raid&&!S.raid.hill){G.men=G.men.filter(m=>m.hp>0);return nightfall()}G.men=G.men.filter(m=>m.hp>0);S.bag={};S.won=false;home()}
function enter(L,b){AB=b;if(!b.I)makeRoom(b,S.o.day);S.mode='in';S.t=0;S.sh=[];S.nades=[];S.go=null;S.who=L;spawn();hint('');say('',1);$('clock').textContent='';sfx.turn()}
function leave(){const b=AB;S.mode='out';S.t=1;S.sh=[];S.fx=[];S.nades=[];S.trail=[];if(S.bomb>=0){b.done=true;b.boom=230;S.bomb=-1;ev('bd',M.bs.indexOf(b),1);say('Biegiem!',90)}else if(b.I.got){b.done=true;ev('bd',M.bs.indexOf(b),0)}if(S.won)ev('won');ghost(b);
 alive().forEach((m,i)=>{m.x=b.x+48+[0,-16,16,-8,8][i%5];m.y=Math.min(MH-6,b.base+[42,50,50,58,58][i%5]);m.dx=0;m.dy=1;m.mv=0});if(b.I.got=='rescue')S.pow={x:b.x+48,y:b.base+30,dx:0,dy:1,ph:0,mv:0,inv:0};S.c=null;follow(1);sfx.turn()}
