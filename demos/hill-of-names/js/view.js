// Jedna kamera na trzy widoki. V.k=0: pion, V.k=1: bok. V.z: przybliżenie.
// pocisk: ciemna obwódka i smuga, żeby było go widać na śniegu, piasku i w nocy
function shotDot(x,y,vx,vy,own){const n=hyp(vx,vy)||1,a=vx/n,b=vy/n;x=Math.round(x);y=Math.round(y);for(let i=6;i>0;i-=2)R(X,Math.round(x-a*i),Math.round(y-b*i),2,2,own?'#aa4400':'#880011');R(X,x-1,y-1,4,4,'#1a0508');R(X,x,y,2,2,own?'#ffee33':'#ff4422')}
let V={},AB=null; // AB: budynek, wokół którego kamera się przechyla
function snapCam(){C3=null;follow(1)}
function zoom(){return S.mode=='fly'||S.h>0?lerp(1,.5,ease(clamp(S.h,0,1))):1}
function focus(){if(S.fly&&(S.mode=='fly'||S.mode=='lift'))return S.fly;if(S.jp)return S.jp;if(S.mode=='wait'){const p=mate();if(p)return p.md=='fly'&&p.fly||(p.b>=0&&M.bs[p.b]?{x:M.bs[p.b].x+48,y:M.bs[p.b].base}:p.men[0])||S.last}return lead()||S.last||{x:0,y:0}}
function follow(k){const p=focus(),z=zoom(),w=320/z,h=200/z;S.last={x:p.x,y:p.y};S.c=S.c||{x:p.x,y:p.y};S.c.x=lerp(S.c.x,p.x,k);S.c.y=lerp(S.c.y,p.y,k);S.cam.x=clamp(S.c.x-w/2,-OVER,MW+OVER-w);S.cam.y=clamp(S.c.y-h*.54,-OVER,MH+OVER-h)}
function setView(t){const k=ease(clamp(t/.72,0,1)),cx=Math.round(S.cam.x*2)/2,cy=Math.round(S.cam.y*2)/2;
 if(k>0&&AB)V={k,z:lerp(1,3,k),c:1-k,ax:AB.x,ay:AB.base,ox:lerp(AB.x-Math.round(cx),16,k),oy:lerp(AB.base-Math.round(cy),GY,k)};
 else{const z=zoom();V={k:0,z,c:1,ax:0,ay:0,ox:-Math.round(cx*z),oy:-Math.round(cy*z)}}}
const PX=x=>V.ox+(x-V.ax)*V.z, PY=y=>V.oy+(y-V.ay)*V.z*(y<V.ay?V.c:1);
// wszystko, co stoi na mapie; ten sam spis dla widoku z góry i dla perspektywy
function scene(flat,man){
 if(C3||S.cam.x<20||S.cam.y<40||S.cam.x>MW-660||S.cam.y>MH-440)for(const o of M.rim)flat(o,36,42,(x,y)=>X.drawImage(o.im,x-18,y-42),o.im);
 for(const o of M.trees)flat(o,36,42,(x,y)=>X.drawImage(treeImg[o.k],x-18+(o.shake>0&&S.tick%4<2?1:0),y-42),treeImg[o.k]);
 for(const o of M.bush)flat(o,0,0,(x,y)=>bush(x,y,o.k),null,'krzak'+o.k);
 if(!C3)puddles(flat);devil(flat);for(const o of M.deco)if(!C3||o.k!='rl')flat(o,44,46,(x,y)=>decoS[o.k](x,y,o));if(!C3)for(const o of M.props){flat(o,0,0,(x,y)=>propSprite(x,y,o))}
 for(const o of M.sacks||[])flat(o,0,0,sackSprite);
 for(const o of M.crates)flat(o,0,0,(x,y)=>crate(x,y,o.k),null,'skrzynia'+o.k);
 for(const o of M.nests)flat(o,0,0,(x,y)=>nest(x,y,o),null,'gniazdo'+Math.round(o.a*20));
 for(const o of M.trucks)flat(o,0,0,(x,y)=>truckAny(x,y,o));if(S.jeep&&!(C3&&S.ride))flat(S.jeep,0,0,(x,y)=>jeepSprite(x,y,S.jeep,!!S.ride));if(M.wt&&!(S.tower&&C3&&S.v3.k>.5))flat(M.wt,0,0,towerSprite);if(M.cave&&!C3)flat(M.cave,0,0,caveSprite);if(M.boat)flat(M.boat,0,0,boatSprite);if(M.stash)flat(M.stash,0,0,(x,y)=>chestSprite(x,y,false));if(M.lost){man(M.lost,look(M.lost.man.n));flat({x:M.lost.x,y:M.lost.y+1},0,0,(x,y)=>{if(S.tick%40<24)arrow(x,y-24,'#66ffff')})}woundedDraw(flat);drawQuest(flat,man);if(M.walls)for(const o of M.walls)flat(o,0,0,(x,y)=>palis(x,y,o));if(M.mines)for(const o of M.mines)flat(o,20,20,mineSprite);meetDraw(flat,man);dogDraw(flat);for(const o of S.gh||[])man(o,FOE);if(M.traps)for(const o of M.traps)flat(C3?o:{x:o.x,y:o.y-30},0,0,(x,y)=>{if(C3)y-=28;R(X,x-4,y+28,9,4,'#443322');R(X,x-2,y+27,5,2,S.tick%40<8?'#ff5533':'#998866')});if(M.store){flat(M.store,0,0,(x,y)=>(M.store.graves?graveStore:depot)(x,y));flat(M.fire,0,0,(x,y)=>{for(let i=0;i<8;i++)R(X,x-6+i*1.5,y-5-((S.tick>>2)*7+i*5)%9,2,9,['#ff5511','#ffaa22','#ffee88'][i%3]);R(X,x-8,y,16,3,'#553311')})}
 for(const o of M.pigs)flat(o,0,0,(x,y)=>pig(x,y,o),null,pigKey(o,'dzik'));
 const pal=mate();if(pal){if(['top','out'].includes(pal.md)&&!(pal.jeep&&pal.jeep.on))pal.men.forEach(m=>man(m,pal.kit));if(pal.jeep)flat(pal.jeep,0,0,(x,y)=>jeepSprite(x,y,pal.jeep,pal.jeep.on));if(pal.pow)man(pal.pow,POW);if(pal.heli)flat(pal.heli,0,0,(x,y)=>heliSprite(X,x,y-6,pal.heli.a,0,pal.heli.ok?S.tick*.12:0,!pal.heli.ok))}
 if(!['fly','lift','wait'].includes(S.mode))if(!S.ride)alive().forEach(m=>{if(!(S.mode=='in'&&m==S.who)&&!(S.tower&&S.tower.man==m&&S.v3&&S.v3.k>.3))man(m,look(m.n))});M.foes.forEach(e=>{if(e.dog)flat(e,0,0,(x,y)=>pig(x,y,e,1),null,pigKey(e,'pies'));else man(e,e.mj?MAJC:e.off?OFFI:e.v?VEST[e.v]:e.g?GREN:e.sn?SNIP:FOE)});if(S.pow&&S.mode=='top')man(S.pow,POW);
 if(S.heli)flat(S.heli,0,0,(x,y)=>heliSprite(X,x,y-6,S.heli.a,0,S.heli.ok?S.tick*.12:0,!S.heli.ok));}
function world(t){setView(t);const{k,z,c}=V,q=clamp((t-.72)/.28,0,1);skyBack(S.cam.x*.5);
 rimGround(z);const x0=PX(0);if(V.ay>0&&c>0)X.drawImage(M.ground,0,0,MW,V.ay,x0,PY(0),MW*z,V.oy-PY(0));X.drawImage(M.ground,0,V.ay,MW,MH-V.ay,x0,V.oy,MW*z,(MH-V.ay)*z);water();
 if(k<.6&&M.corpses)for(const o of M.corpses)if(z==1)body(PX(o.x)|0,PY(o.y)|0,o);
 const list=[],vis=(x,y,m)=>x>-m&&x<320+m&&y>-m&&y<200+m*2;
 const flat=(o,w,h,f)=>{const x=PX(o.x),y=PY(o.y);if(vis(x,y,50*z)&&!(o.y<V.ay&&k>.93))list.push({y:o.y,f(){if(z==1)f(x|0,y|0);else{X.save();X.translate(Math.round(x),Math.round(y));X.scale(z,z);f(0,0);X.restore()}}})};
 const man=(m,col)=>{if(k>=.6||m.inv%6>3)return;flat(m,0,0,(x,y)=>small(X,z==1?m:{...m,mv:z<1?m.mv:0},x,y,col))};
 scene(flat,man);
 for(const b of M.bs)list.push({y:b.base,f(){building(b,q)}});
 list.sort((a,b)=>a.y-b.y).forEach(o=>o.f());
 if(k<.02){for(const b of S.sh){shotDot(PX(b.x),PY(b.y),b.vx,b.vy,b.o)}
  for(const n of S.nades){const x=PX(n.x),y=PY(n.y);if(!n.o)for(let i=0;i<12;i++){const u=PX(n.x1)+Math.cos(i*.524)*17,v=PY(n.y1)+Math.sin(i*.524)*10;R(X,u,v+1,3,2,'#220a14');R(X,u,v,3,2,S.tick%8<4?'#ff3322':'#ffcc44')}R(X,x-1,y,3,1,'rgba(0,0,0,.4)');R(X,x-1,y-n.h,3,3,'#223311')}
  for(const f of S.fx)R(X,PX(f.x),PY(f.y),2,2,f.c);
  if(S.go){const x=PX(S.go.x),y=PY(S.go.y);R(X,x-4,y,3,1,'#fff');R(X,x+2,y,3,1,'#fff');R(X,x,y-4,1,3,'#fff');R(X,x,y+2,1,3,'#fff')}
  if(S.fly&&(S.mode=='fly'||S.mode=='lift'))heliSprite(X,PX(S.fly.x),PY(S.fly.y)-6,S.fly.a,S.h,S.tick*.8,false);
  if(pal&&pal.fly)heliSprite(X,PX(pal.fly.x),PY(pal.fly.y)-6,pal.fly.a,pal.fly.h,S.tick*.8,false);
  for(const e of M.foes)if(e.aim&&S.tick%4<3){const x=PX(e.x),y=PY(e.y-6);for(let i=10;i<170;i+=5)R(X,x+e.dx*i*z,y+e.dy*i*z,1,1,e.cd<17?'#ffffff':'#ff2222')}
  laserLine(PX,PY);clouds();dusk();night();heatView(e=>({x:PX(e.x),y:PY(e.y),s:z}));weather();lensCut();marks();
  workBar();
  quirkView();if(S.mode!='out'&&!S.raid&&!Cine.on)minimap();
  floats(PX,PY)}}
// strzałki do celów, wspólne dla obu widoków
function marks(){questArrows();{const e=M.foes.find(e=>e.mj);if(e&&S.mseen&&S.tick%40<30)mark(e,19,'#ff4488')}if(S.o.goal=='convoy')for(const t of M.trucks)mark(t,20,'#ffbb44');
  const bunk=['sabotage','rescue','supply','hq'].includes(S.o.goal);for(const b of M.bs)if(!b.done&&!b.ruin&&!(b.kind=='hangar'&&hyp(focus().x-b.x-48,focus().y-b.base)>330))mark({x:b.x+48,y:b.base},34,b==M.bs[0]&&bunk?'#ffbb44':'#99ddff');
  if(S.mode=='top'&&S.won&&!S.raid){const h=S.heli&&S.heli.ok?S.heli:{x:16,y:M.mid};mark(h,26,'#77ee77')}
  if(S.raid&&!S.raid.left&&M.foes.length<5)for(const e of M.foes)mark(e,18,'#ff7755');
  const pal=mate();if(pal){const q=pal.fly||(pal.b>=0?null:pal.men[0]);if(q)mark(q,pal.fly?24:18,'#55bbff')}}
// mapka: budynki żółte, śmigłowiec zielony, dżip biały, kolega niebieski, wy czerwoni
function minimap(){if(leadQ('zapomina')&&S.mode=='top'){R(X,251,3,66,45,'#ffffff');R(X,252,4,64,43,'#33241a');for(const[a,b]of[[281,14],[285,13],[288,16],[287,20],[284,23],[283,26],[283,32]])R(X,a,b,4,4,'#ddcc99');return}const w=64,h=Math.round(64*MH/MW),x=320-w-4,y=4,k=w/MW,dot=(o,c,s=2)=>R(X,x+o.x*k-s/2,y+o.y*k-s/2,s,s,c);R(X,x-1,y-1,w+2,h+2,'#ffffff');R(X,x,y,w,h,'#112233');R(X,x,y+M.mid*k,(M.bs[0].x+48)*k,1,'#554433');if(M.base&&M.base.air)R(X,x+M.base.x0*k,y+M.base.ry*k-1,(M.base.x1-M.base.x0)*k,2,'#8a8f98');if(M.rx)for(let q=0;q<h;q++)R(X,x+river(q/k)*k,y+q,2,1,wat(M.biome)[3]);
 for(const b of M.bs)dot({x:b.x+48,y:b.base-20},b.done?'#667755':b==M.bs[0]?'#ffcc33':b.kind=='hangar'?'#99a8b8':'#aa8844',b==M.bs[0]?4:b.kind=='hangar'?2:3);for(const t of M.trucks)dot(t,'#ff7755');if(S.heli&&S.heli.ok)dot(S.heli,'#77ee77',3);if(S.jeep)dot(S.jeep,'#ffffff');if(M.known){for(const c of M.crates)dot(c,'#ddddcc',1);for(const n of M.nests)dot(n,'#ff2211')}if(M.stash)dot(M.stash,'#ff66cc',3);if(M.lost)dot(M.lost,'#66ffff',3);questDots(dot);{const e=M.foes.find(e=>e.mj);if(e&&S.mseen)dot(e,'#ff4488',3);const L=lead();if(L&&hasP(S.men,'oko'))for(const e of M.foes)if(hyp(e.x-L.x,e.y-L.y)<430)dot(e,'#ff7755',1)}const p=mate();if(p){const q=p.fly||p.men[0];if(q)dot({x:clamp(q.x,0,MW),y:clamp(q.y,0,MH)},'#55bbff',3)}
 const me=S.fly&&S.mode!='top'?S.fly:alive()[0];if(me&&S.tick%30<22)dot({x:clamp(me.x,0,MW),y:clamp(me.y,0,MH)},'#ff3322',3)}
function arrow(x,y,c){const o=x<8||x>312||y<14||y>192;x=clamp(x,8,312);y=clamp(y,14,190)+(S.tick%30>14?1:0);R(X,x-2,y-7,5,7,'#000022');R(X,x-4,y-2,9,3,'#000022');if(o){R(X,x-3,y-5,7,7,'#000022');R(X,x-2,y-4,5,5,c)}else{R(X,x-1,y-6,3,5,c);for(let i=0;i<4;i++)R(X,x-3+i,y-1+i,7-i*2,1,c)}}
// pasek trwającej pracy nad dowódcą
function workBar(){const L=lead();if(!L||!S.on||!(S.wt>=S.tick-1))return;const q=C3?proj(L.x,L.y,20):{x:PX(L.x),y:PY(L.y)-20},x=q.x-10,y=q.y;R(X,x-1,y-1,22,4,'#000022');R(X,x,y,20*clamp(S.act/S.wn,0,1),2,'#ffee88')}
function floats(px,py){for(const f of S.fl)ICON[f.k](X,Math.round(px(f.x))-4,Math.round(py(f.y)-24-(50-f.l)*.4))}
// latarnie bazy w zasięgu kamery
const lampsAt=()=>M.deco.filter(o=>o.k=='lamp'&&Math.abs(o.x-S.cam.x-160/V.z)<240/V.z&&Math.abs(o.y-S.cam.y-100/V.z)<170/V.z).map(o=>[o.x+5,o.y-4,30]);
const dark=()=>S.light>0?clamp((1500-S.light)/1500,0,1)*.5:.5;
function night(){const a=Math.round(dark()*12)/12;if(a<=0)return;sh2.clearRect(0,0,320,200);const ls=S.fly?[[S.fly.x,S.fly.y,40],...lampsAt()]:(S.mode=='wait'?[]:alive()).map(m=>[m.x,m.y-6,34]);if(!S.fly)ls.push(...lampsAt());{const p=mate();if(p)for(const m of p.fly?[p.fly]:p.men)ls.push([m.x,m.y-6,34])}if(M.fire)ls.push([M.fire.x,M.fire.y,74+(S.tick>>3)%2*4]);for(const b of S.sh)ls.push([b.x,b.y,10]);
 for(const[add,al]of[[0,a*.55],[16,a*.75]]){R(sh2,0,0,320,200,`rgba(6,0,60,${al})`);ls.forEach(l=>hole(PX(l[0]),PY(l[1]),l[2]+add));X.drawImage(shade,0,0);sh2.clearRect(0,0,320,200)}}
function bush(x,y,k){R(X,x-7,y-1,15,3,'rgba(0,20,0,.3)');R(X,x-7,y-7,14,7,'#2f6a22');R(X,x-5,y-9,10,4,'#3f8a2a');R(X,x-5,y-9,5,2,'#6cb840');for(const[a,b]of[[-5,-5],[0,-7],[4,-4],[-1,-3]])R(X,x+a,y+b,2,2,k=='food'?'#ff4433':'#ffffff')}
function crate(x,y,k){R(X,x-7,y,16,2,'rgba(0,20,0,.35)');if(k=='scrap'){R(X,x-7,y-7,13,7,'#667788');R(X,x-4,y-11,7,5,'#8899aa');R(X,x-7,y-7,13,1,'#bbccdd');R(X,x-5,y-3,4,3,'#222');R(X,x+2,y-3,4,3,'#222');R(X,x+4,y-9,5,2,'#aa5533')}else if(k=='part'){R(X,x-8,y-8,16,8,'#33402a');R(X,x-7,y-7,14,6,'#5d7044');R(X,x-7,y-7,14,2,'#8aa062');R(X,x-1,y-5,3,3,'#ffcc33');R(X,x-3,y-10,6,2,'#222')}else{R(X,x-6,y-10,12,10,'#774411');R(X,x-5,y-9,10,8,'#aa7733');limb(X,x-4,y-8,x+3,y-3,2,'#774411');R(X,x-3,y-12,7,3,'#ddccaa')}}
function nest(x,y,o){R(X,x-12,y-3,25,5,'rgba(0,20,0,.35)');for(let i=0;i<8;i++){const a=i/8*6.28;R(X,x-3+Math.cos(a)*9,y-5+Math.sin(a)*5,7,4,i%2?'#bbaa77':'#998855')}const dx=Math.cos(o.a),dy=Math.sin(o.a);limb(X,x-2,y-7,x-2+dx*12,y-9+dy*7,2,'#222');limb(X,x+2,y-7,x+2+dx*12,y-9+dy*7,2,'#222');R(X,x-3,y-10,6,5,'#556677');R(X,x-3,y-10,6,1,'#99aabb')}
const GREN={h:'#774499',l:'#bb77dd',b:'#554466',d:'#332244',s:'#ddaa77'},SNIP={h:'#eeeedd',l:'#ffffff',b:'#777766',d:'#444433',s:'#ddaa77'},OFFI={h:'#111122',l:'#ffcc44',b:'#772233',d:'#441122',s:'#ddaa77'};
// kamizelka i pełny pancerz: stal widać z daleka
const VEST=[null,{h:'#5b6a55',l:'#c9d2bd',b:'#7f8a72',d:'#3f4a3a',s:'#ddaa77'},{h:'#30343c',l:'#e6ecf4',b:'#8f98a6',d:'#22262e',s:'#ff7744'}];
function truck(x,y,o){R(X,x-15,y-1,32,4,'rgba(0,20,0,.4)');const f=o.d>0?1:-1,q=(a,b,w,h,c)=>R(X,f>0?x+a:x-a-w,y+b,w,h,c);q(-14,-13,19,12,'#667744');q(-14,-13,19,3,'#889955');for(let i=0;i<3;i++)q(-11+i*6,-10,1,9,'#4d5a30');q(6,-10,9,9,'#556633');q(10,-9,4,4,'#99ccee');q(14,-4,2,2,'#ffee88');for(const w of[-11,-3,9])q(w,-2,5,4,'#1a1a1a');limb(X,x-3,y-15,x-3+Math.cos(o.a)*9,y-15+Math.sin(o.a)*6,2,'#222')}
function palis(x,y,o){R(X,x-17,y,35,2,'rgba(0,20,0,.4)');for(let i=0;i<7;i++){const h=13+(i*5%3)-(o.hp<5?(i*7%5):0);R(X,x-17+i*5,y-h,4,h,'#885522');R(X,x-17+i*5,y-h,1,h,'#cc9955');R(X,x-16+i*5,y-h-2,2,2,'#cc9955')}R(X,x-17,y-6,34,2,'#553311')}
function depot(x,y){R(X,x-20,y-1,42,4,'rgba(0,20,0,.4)');R(X,x-18,y-20,36,20,'#889955');R(X,x-18,y-20,36,4,'#aabb77');R(X,x-18,y-3,36,3,'#556633');R(X,x-5,y-12,10,12,'#332211');R(X,x-14,y-14,6,6,'#fff');R(X,x-12,y-13,2,4,'#cc2222');R(X,x-13,y-12,4,2,'#cc2222');R(X,x-18,y-26,Math.round(36*M.store.hp/20),2,'#77ee77')}
const pigKey=(o,n)=>n+(o.dx>0)+(o.mv&&(o.ph>>2)%2)+(o.ph>>2)%2;
function pig(x,y,o,dog){if(dog){const f=o.dx>0?1:-1,l=(o.ph>>2)%2;R(X,x-5,y,11,1,'rgba(0,20,0,.35)');R(X,x-5,y-6,9,3,'#332b2b');R(X,x-5,y-6,9,1,'#665555');R(X,f>0?x+3:x-7,y-9,4,4,'#332b2b');R(X,f>0?x+6:x-9,y-7,3,2,'#885544');R(X,f>0?x-7:x+5,y-8,2,3,'#332b2b');R(X,x-5+l*2,y-3,2,3,'#221a1a');R(X,x+2-l*2,y-3,2,3,'#221a1a');return}const f=o.dx>0?1:-1,l=o.mv&&(o.ph>>2)%2;R(X,x-5,y,11,1,'rgba(0,20,0,.35)');R(X,x-5,y-6,10,4,'#774433');R(X,x-5,y-6,10,1,'#aa6644');R(X,f>0?x+4:x-8,y-6,4,4,'#885544');R(X,f>0?x+7:x-9,y-4,2,1,'#ffddcc');R(X,x-4+l,y-2,2,2,'#442211');R(X,x+2-l,y-2,2,2,'#442211')}
// rozsypywanie ściany wzorem Bayera
const BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5],[tmp,tg]=mk(288,160),holes=[...Array(17)].map((_,n)=>{const[c,g]=mk(8,8);BAY.forEach((b,i)=>{if(b<n)R(g,i%4*2,(i>>2)*2,2,2,'#000')});return tg.createPattern(c,'repeat')});
function wall(img,q){tg.globalCompositeOperation='source-over';tg.clearRect(0,0,288,160);tg.drawImage(img,0,0);if(q>0){tg.globalCompositeOperation='destination-out';tg.fillStyle=holes[Math.round(q*16)];tg.fillRect(0,0,288,160)}}
function building(b,q){const{k,z,c}=V,w=BW*z,fh=lerp(BF*Math.min(1,z),160,k),rh=BD*z*c,x=Math.round(PX(b.x)),by=PY(b.base),y=Math.round(by-fh);if(x>330||x+w<-10||y-rh>210||(b!=AB&&k>.9))return;
 if(b.ruin){for(let i=0;i<24;i++){const h=(8+(i*37%23))*z;R(X,x+i*4*z,by-h,4*z+.5,h,i%3?'#776f5c':'#998f77');R(X,x+i*4*z,by-h,4*z+.5,2*z,'#332d22')}for(let i=0;i<30;i++)R(X,x+(i*53%92)*z,by-(4+(i*29%50))*z,7*z,4*z,i%2?'#443e31':'#665f4e');return}
 const cap=(b.cap||0)*lerp(Math.min(1,z),3,k);if(rh>.5)X.drawImage(b.roof,x,Math.round(y-rh-cap),Math.round(w),Math.ceil(rh+cap));if(cap)X.drawImage(b.gable,x,Math.round(y-cap),Math.round(w),Math.ceil(cap));
 const me=b==AB&&k>0;if(me&&q>0){X.drawImage(b.I.img,0,0);actors()}
 if(!me||q<1){wall(b.wall,me?q:0);X.drawImage(tmp,0,0,288,160,x,y,Math.round(w),Math.round(fh))}
 if(me&&q>0)grass()}
const grass=()=>X.drawImage(M.ground,0,AB.base,MW,16/3,16-AB.x*3,GY,MW*3,16);
