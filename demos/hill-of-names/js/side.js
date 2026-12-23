// Wnętrze: widok z boku, ciężki krok i chwyt krawędzi.
const CHOP=110,closed=c=>{if(AB.I.off)return 0;const q=(S.tick+c.o)%CHOP;return q<10?q/10:q<22?1:q<40?1-(q-22)/18:0};
function spawn(){S.p={x:DOOR,y:GY,vx:0,vy:0,f:AB.I.flip?1:-1,on:1,st:'',ph:0,cd:0,fl:0,ju:1,hu:0,gone:0};S.hist=[]}
const under=(x,y0,y1)=>AB.I.F.find(s=>x>=s.a-2&&x<=s.b+2&&y0<=s.y&&y1>=s.y);
let goalAskAt='';
function goalHit(p){const I=AB.I,k=AB.kind;I.got=k;if(k==S.o.goal&&AB==M.bs[0]&&!QUESTS.includes(k))S.won=true;
 if(k=='sabotage'||k=='hq'){S.bomb=(has(S.men,'saper')?45:30)*50;sfx.boom();say('Ładunek tyka! Wracaj!',150)}
 if(k=='rescue'){sfx.turn();say('Jeniec wolny. Do wyjścia!',150)}goalAskAt=k;
 if(k=='hangar'){gain('part',2+secOf(),p.x,p.y);gain('scrap',3,p.x,p.y);G.heli=Math.min(5,G.heli+1);say('Części do śmigłowca! Do wyjścia!',150)}
 if(k=='supply'){gain('part',1+secOf(),p.x,p.y);const n=(S.won?4:2)+secOf();for(const q of['scrap','cloth','food','wood','herb'])gain(q,n,p.x,p.y);say('Zapasy nasze. Do wyjścia!',150)}}
function sideTick(){const p=S.p,m=S.who,I=AB.I,H=HARD(S.o.day);if(m.inv>0)m.inv--;if(p.cd>0)p.cd--;if(p.fl>0)p.fl--;
 if(m.hp<=0){hint('');if(++p.gone>70){const n=lead();if(!n)return lost();S.who=n;spawn();n.inv=60;hud();say(n.n+' wchodzi.',110)}}
 else{const ax=K.r-K.l,up=K.u&&!p.ju;p.ju=K.u;
  if(p.st=='hide'){p.vx=0;if(ax||up){p.st='';if(ax)p.f=ax}}else if(p.st=='grab')grabTick(p,m);
  else if(p.st=='hang'){if(up)p.st='pull',p.k=0;else if(K.d)p.st='',p.vy=.5,p.no=20}
  else if(p.st=='pull'){p.k++;p.y=lerp(p.e.y+24,p.e.y,p.k/16);if(p.k>=16){p.x=p.e.x-p.e.s*7;p.y=p.e.y;p.st='';p.on=1;p.vy=p.vx=0;if(I.step.length)G.t3=1}}
  else if(p.st=='lad'){const l=p.l,v=K.d-K.u;p.y=clamp(p.y+v,l.t,l.b);if(v)p.ph+=.22;if((p.y<=l.t&&v<0)||(p.y>=l.b&&v>0)||(ax&&(p.y==l.t||p.y==l.b))){p.st='';p.on=1;p.vy=0}}
  else{if(p.no>0)p.no--;if(p.hu>0)p.hu--;
   const l=I.lad.find(l=>Math.abs(l.x-p.x)<8&&((K.u&&p.y>l.t+1&&p.y<=l.b+1)||(K.d&&!ax&&p.y>=l.t-1&&p.y<l.b-1)));
   if(l&&p.on&&!p.hu){p.st='lad';p.l=l;p.x=l.x;p.vx=0;p.on=0;p.y+=K.u?-1:1}
   else{p.duck=p.on&&K.d;if(!p.hu){if(ax)p.f=ax;p.vx=p.on?lerp(p.vx,ax*(p.duck?.75:1.75),.16):lerp(p.vx,ax*1.75,.05)}
    if(up&&p.on&&!p.hu){p.vy=-3.25;p.on=0;sfx.jump()}
    {const ox=p.x;p.x=clamp(p.x+p.vx,28,292);for(const q of walls(I))if(p.y<=q.y&&p.y>q.y-48&&((ox-q.x)*(p.x-q.x)<=0||Math.abs(p.x-q.x)<6)){p.x=q.x+(ox<q.x?-6:6);p.vx=0}
     // skok w bok stropu: zatrzymuje się na krawędzi i może ją złapać
     if(!p.on)for(const e of I.edge)if(p.y>e.y+3&&p.y-22<e.y&&(ox-e.x)*e.s>=4&&(p.x-e.x)*e.s<4){p.x=e.x+4*e.s;p.vx=0}}if(p.on)p.ph+=Math.abs(p.vx)*.13;
    const oy=p.y;p.vy+=.22;p.y+=p.vy;const s=p.vy>=0&&under(p.x,oy-.01,p.y);if(s){const v=p.vy;p.y=s.y;p.vy=0;p.on=1;if(v>2.6)stomp(p,m,v)}else p.on=0;
    if(!I.off)for(const q of I.beams)if(p.y>q.y-3&&p.y<=q.y&&p.x>q.a-3&&p.x<q.b+3&&!p.hu){hurt(m,p.x,p.y,'laser');const s=p.x<(q.a+q.b)/2?-1:1;p.vx=2.1*s;p.vy=-3.2;p.on=0;p.hu=30}
    if(!p.on&&p.vy>0&&!p.no&&!p.hu)for(const e of I.edge)if(p.f==-e.s&&(p.x-e.x)*e.s>-2&&(p.x-e.x)*e.s<11&&p.y>e.y+6&&p.y<e.y+26){p.st='hang';p.e=e;p.x=e.x+e.s*6;p.y=e.y+24;p.vx=p.vy=0}}
   armTick();if((K.f||MS.r||MS.l)&&p.cd<=0&&!p.st&&trigger()){p.cd=Math.max(4,fireGap(1.55)-rank(m)*2-(m.tr=='strzelec'?4:0)-(m.scar=='oko'?3:0));p.fl=gun().noi<100?1:4;noiseAt(p.x,p.y,gun().noi,gun().noi>90);S.sh.push({x:p.x+p.f*4,y:p.y-(p.duck?6:14),vx:p.f*4.5,o:m,l:60,d:gun().dmg*quirkDmg(m,nearest(I.gs.filter(g=>g.y==p.y),p.x,p.y)[0])})}
   if(hit('g')){if(G.items.grenade>0){G.items.grenade--;hud();S.nades.push({x:p.x+p.f*6,y:p.y-16,vx:p.f*2.4,vy:-2,t:60})}else say('Brak granatów.',60)}}
  for(const c of I.chop)if(closed(c)>.6&&Math.abs(p.x-c.x)<6&&p.y<=c.y&&p.y>c.y-40&&m.inv<=0){hurt(m,p.x,p.y,'ostrza');p.vx=-2.2*p.f;p.vy=-1.5;p.on=0;p.hu=22}
  if(m.hp<=0){p.st='';if(p.g){p.g.held=0;p.g.aw=.9;p.g=null}}
  if(I.gate&&!I.gate.o&&p.y==I.gate.ly&&Math.abs(p.x-I.gate.lx)<9){I.gate.o=.01;sfx.clang();say('Krata otwarta.',90)}
  for(const c of[...I.crumb]){if(p.on&&p.y==c.y&&p.x>c.a&&p.x<c.b)c.cr=c.cr||1;if(c.cr&&++c.cr>24){I.crumb.splice(I.crumb.indexOf(c),1);I.F.splice(I.F.indexOf(c),1);noise(.5,.5,700);for(let x=c.a;x<c.b;x+=6)puff(x,c.y+3,['#776f5c','#ddd2b4'],3,1.2)}}
  if(hit('q')&&p.on)whistle(p);
  if(hit('b')){useBandage(m);hud()}
  I.loot=I.loot.filter(o=>{if(p.y!=o.y||Math.abs(p.x-o.x)>9)return true;gain(o.k,o.n,o.x,o.y);return false});
  if(!I.got&&p.y==I.gy&&Math.abs(p.x-I.goal)<11&&!(AB.kind=='hq'&&I.gs.some(g=>g.boss))){goalHit(p);const k=goalAskAt;goalAskAt='';if(k||AB.kind!='rescue')goalAsk(AB==M.bs[0]&&S.o.goal==AB.kind?AB.kind:'');if(S.scr)return}
  if(AB.kind=='hq'&&faceMajor(p))return;if(m.fl=='klnie'&&S.tick%430==0&&p.st!='hide'&&p.st!='grab'){curse(m,60);noiseAt(p.x,p.y,70)}
  let h=I.gate&&!I.gate.o&&p.y==I.gate.y&&Math.abs(p.x-I.gate.x)<16?`Krata. Dźwignia jest ${whereY(I.gate.ly)}, po ${I.gate.lx<160?'lewej':'prawej'}.`:'';if(!h&&!G.t3)for(const s of I.step){if(p.on&&p.y==s.y)h='W i strzałka w bok: złap krawędź';else if(p.on&&p.y==s.fl&&p.x>s.a-20&&p.x<s.b+20)h='Rusztowanie. Wskocz.'}if(p.on&&p.y==GY&&Math.abs(p.x-DOOR)<9&&I.got)return leave();
  if(!h&&!I.off&&I.beams.some(q=>p.y==q.y&&p.x>q.a-26&&p.x<q.b+26))h='Laser. Przeskocz albo znajdź dźwignię.';
  {const at=(o,d)=>o&&p.on&&p.y==o.y&&Math.abs(p.x-o.x)<d,sa=stealthActs(p,at),q=[...sa.first,[!p.st&&I.lever.on&&at(I.lever,12),'Akcja: dźwignia',()=>leverOff(I)],[!p.st&&at(I.pc,16),'Akcja: komputer',()=>S.bomb>0?say('Nie teraz!',60):openPc(I)],[!p.st&&at(I.board,14),tch('Akcja lub klik: mapa','Akcja: mapa'),openMap],[!p.st&&at({x:DOOR,y:GY},9),'Akcja: wyjdź',leave],...sa.last].find(q=>q[0]);if(q)h=q[1];else if(p.st=='hide')h=`Ukryci. Ruch: wyjdź. ${tch('Q','Zmień')}: gwizd`;hint(h);if(hit('a')&&q)return q[2]()}
  S.hist.unshift({x:p.x,y:p.y,f:p.f,st:p.st,on:p.on,vx:p.vx,ph:p.ph});if(S.hist.length>24)S.hist.length=24}
 if(S.bomb>0){S.bomb--;if(S.bomb%50==0){sfx.bip();$('clock').textContent='Wybuch: '+S.bomb/50}if(S.bomb==0){if(m.hp>0){m.inv=0;m.armor=0;m.hp=1;hurt(m,p.x,p.y,'własny ładunek')}hint('');return leave()}}
 gasTick(p,m);stealthTick(p,m,H);
 const hitG=(g,n,by)=>{g.hp-=n;g.cd=Math.max(g.cd,10);if(g.hp<=0){if(g.held){S.p.g=null;S.p.st=''}tly(killKind());drop(g,by);sfx.die();puff(g.x,g.y-10,BLOOD,20)}else{sfx.hit();if(!g.hunt)alarm(g);g.ix=p.x;g.lost=0;g.f=p.x<g.x?-1:1}};
 S.sh=S.sh.filter(b=>{b.x+=b.vx;if(--b.l<0||b.x<23||b.x>297||I.wl.some(q=>b.y<q.y&&b.y>q.y-48&&Math.abs(q.x-b.x)<5)){puff(b.x,b.y,['#ccc2aa'],3,.8);return false}
  if(b.o){const g=I.gs.find(g=>Math.abs(g.x-b.x)<6&&b.y<g.y&&b.y>g.y-25);if(g){puff(b.x,b.y,BLOOD,7);hitG(g,b.d||1,b.o);return false}}
  else if(m.hp>0&&Math.abs(p.x-b.x)<5&&b.y<p.y&&b.y>p.y-(p.duck?13:25)){hurt(m,p.x,p.y);return false}return true});
 S.nades=S.nades.filter(n=>{const oy=n.y;n.vy+=.2;n.x+=n.vx;n.y+=n.vy;if(n.x<24||n.x>296){n.vx*=-.6;n.x=clamp(n.x,24,296)}for(const q of I.wl)if(n.y<=q.y&&n.y>q.y-48&&Math.abs(n.x-q.x)<6){n.x=q.x+(n.vx>0?-6:6);n.vx*=-.6}const s=n.vy>0&&under(n.x,oy-.01,n.y);if(s){n.y=s.y;n.vy*=-.4;n.vx*=.6}if(--n.t>0)return true;
  sfx.boom();S.shake=16;puff(n.x,n.y-6,FIRE,34,3);killBy='r';[...I.gs].filter(g=>Math.abs(g.x-n.x)<34&&Math.abs(g.y-n.y)<20).forEach(g=>hitG(g,3,m));killBy='v';if(m.hp>0&&Math.abs(p.x-n.x)<20&&Math.abs(p.y-n.y)<20)hurt(m,p.x,p.y,'własny granat');return false})}
function peaceDraw(){for(const g of AB.I.gs)if(AB.I.peace)R(X,g.x+g.f*7-2,g.y-1,9,2,'#111122')}
function leverOff(I){I.lever.on=0;I.off=1;sfx.clang();say('Prąd wyłączony. Lasery i ostrza stoją.',120)}
// klik w mapę działa z każdego miejsca, komputer i dźwignia z bliska
function sideSpot(x,y){const I=AB.I,on=(o,w,t,b)=>o&&Math.abs(x-o.x)<w&&y>o.y-t&&y<o.y-b;return on(I.board,18,46,18)?'map':on(I.pc,16,32,10)?'pc':I.lever.on&&on(I.lever,8,32,14)?'lever':''}
function sideClick(x,y){const I=AB.I,p=S.p,k=sideSpot(x,y);if(S.who.hp<=0||!k)return false;if(k=='map'){openMap();return true}
 const near=o=>p.y==o.y&&Math.abs(p.x-o.x)<44;if(k=='pc'){if(S.bomb>0)return false;near(I.pc)?openPc(I):say('Podejdź do komputera.',70);return true}near(I.lever)?leverOff(I):say('Podejdź do dźwigni.',70);return true}
function actors(){const p=S.p,m=S.who,I=AB.I,gx=I.goal;stealthBack();
 for(const q of I.beams){for(const y of[q.y-7,q.y-3]){if(I.off){R(X,q.a-1,y,1,1,'#552222');continue}R(X,q.a,y-1,q.b-q.a+1,3,'rgba(255,40,20,.3)');R(X,q.a,y,q.b-q.a+1,1,S.tick%6<3?'#ff5533':'#ffbbaa')}}
 {const l=I.lever;R(X,l.x-1,l.y-24,3,3,l.on?'#ff4433':'#66ff66');limb(X,l.x,l.y-22,l.x+(l.on?4:-4),l.y-(l.on?29:16),2,'#ddeeff')}
 if(I.pc){const{x,y}=I.pc;for(let i=0;i<4;i++)R(X,x-5,y-25+i*2,3+(i*7+(S.tick>>4))%9,1,'#66ff88');if(S.tick%40<20)R(X,x+4,y-19,2,1,'#66ff88')}
 if(S.p&&Math.abs(p.x-I.board.x)<60&&S.tick%50<25&&!M.known)R(X,I.board.x-1,I.board.y-49,3,3,'#ffee88');
 for(const c of I.chop){const q=closed(c),d=Math.round(q*20);R(X,c.x-7,c.y-47,14,5,'#444a55');R(X,c.x-7,c.y-3,14,3,'#444a55');for(let i=-6;i<6;i+=4){for(let j=0;j<4;j++){R(X,c.x+i+j/2,c.y-43+d+j,4-j,1,'#ddeeff');R(X,c.x+i+j/2,c.y-4-d-j,4-j,1,'#ddeeff')}}R(X,c.x-6,c.y-43,12,d,'#8899aa');R(X,c.x-6,c.y-3-d,12,d,'#8899aa');R(X,c.x-6,c.y-43,2,d,'#bbccdd');R(X,c.x-6,c.y-3-d,2,d,'#bbccdd')}
 if(I.gate){const q=I.gate;if(q.o&&q.o<1)q.o=Math.min(1,q.o+.02);const h=Math.round(46*(1-q.o));const t=q.y-46,y1=q.ly;R(X,q.x-4,t-1,9,3,'#444a55');for(let i=-3;i<5;i+=3){R(X,q.x+i,t,2,h,'#8899aa');R(X,q.x+i,t,1,h,'#ccd6e0')}for(let y=t+6;y<t+h;y+=10)R(X,q.x-4,y,9,2,'#667788');R(X,q.lx-3,y1-12,7,12,'#445');R(X,q.lx-2,y1-11,5,2,q.o?'#66ff66':'#ff4433');limb(X,q.lx,y1-6,q.lx+(q.o?5:-5),q.o?y1-2:y1-12,2,'#ddeeff')}
 for(const c of I.crumb){const j=c.cr?S.tick%2:0;for(let x=c.a;x<c.b;x+=10){R(X,x,c.y+j,9,4,'#8a7a58');R(X,x,c.y+j,9,1,'#c9b98c');R(X,x+4,c.y+1+j,1,3,'#332d22')}}
 for(const o of I.loot){R(X,o.x-6,o.y-8,12,8,'#553311');R(X,o.x-5,o.y-7,10,6,'#cc8833');R(X,o.x-1,o.y-6,3,3,'#ffee88');ICON[o.k](X,o.x-4,o.y-20+(S.tick>>4)%2)}
 // cel
 const s=I.flip?-1:1,x=gx-16*s,y=I.gy,k=AB.kind;
 if(k=='sabotage'||k=='hq'){R(X,x-8,y-24,20,24,'#445544');R(X,x-6,y-22,16,8,'#112211');for(let i=0;i<14;i++)R(X,x-5+i,y-18+Math.round(Math.sin(i+S.tick/6)*2),1,1,'#66ff66');for(let i=0;i<3;i++)R(X,x-5+i*5,y-11,3,3,(S.tick>>4)%3==i?'#ff5533':'#662211');R(X,x+2,y-38,1,14,'#99aabb');if(I.got){R(X,gx-4,y-8,9,8,'#cc3322');R(X,gx-2,y-6,5,3,S.tick%20<10?'#ffee88':'#331111')}}
 if(k=='hangar'&&!I.got){R(X,x-13,y-5,30,3,'#e0b93a');for(const a of[-11,11])R(X,x+a,y-4,3,4,'#8a6a1c');R(X,x-10,y-17,22,12,'#8a919c');R(X,x-10,y-17,22,3,'#c4ccd6');R(X,x-10,y-8,22,3,'#555b66');for(let i=0;i<4;i++)R(X,x-7+i*5,y-17,1,12,'#555b66');circle('#2a2e36',x+12,y-11,6,10);circle('#c4ccd6',x+12,y-11,2,8)}
 if(k=='supply'&&!I.got){R(X,x-10,y-20,24,20,'#774411');R(X,x-9,y-19,22,18,'#cc8833');R(X,x-2,y-15,8,10,'#fff');R(X,x+1,y-14,2,8,'#cc2222');R(X,x-1,y-11,6,2,'#cc2222')}
 if(k=='rescue'&&!I.got){big(X,gx-4*s,y,s,'stand',0,POW);R(X,gx-14,y-34,24,2,'#889');for(let i=0;i<5;i++)R(X,gx-14+i*5.5,y-34,1,34,'#99a')}
 gasDraw();if(I.peace)peaceDraw();for(const g of I.gs)if(g.zz){sleepDraw(g);big(X,g.x,g.y,g.f,'duck',0,FOE)}else big(X,g.x,g.y,g.f,g.mv?'run':'stand',g.ph*2,g.boss?{h:'#111122',l:'#ffcc44',b:'#772233',d:'#441122',s:'#ddaa77'}:FOE,g.fl>0);
 const pose=p=>p.st=='lad'?'climb':p.st=='hide'||p.st=='grab'?'stand':p.st?'hang':!p.on?'jump':p.duck?'duck':Math.abs(p.vx)>.35?'run':'stand';
 if(I.got=='rescue'&&S.hist.length){const h=S.hist[S.hist.length-1];big(X,h.x,h.y,h.f,pose(h),h.st=='lad'?h.ph*2:h.ph,POW)}
 if(m.hp>0){if(m.inv%6<4)bigQ(m,p.x,p.y,p.f,pose(p),p.st=='lad'?p.ph*2:p.ph,p.st=='hide'?HID:look(m.n),p.fl>0)}
 else{R(X,p.x-11,p.y-4,22,4,look(m.n).b);R(X,p.x+8,p.y-6,6,5,look(m.n).h);R(X,p.x-14,p.y-1,30,1,'#881111')}
 for(const b of S.sh)shotDot(b.x,b.y,b.vx,0,b.o);
 for(const n of S.nades)R(X,n.x-1,n.y-4,4,4,S.tick%8<4?'#ff5533':'#446622');
 for(const f of S.fx)R(X,f.x,f.y,2,2,f.c);shadows(S.mode=='side'?1:clamp((S.t-.72)/.28,0,1));camCone();I.gs.forEach(guardLight);I.gs.forEach(guardMark);if(S.mode=='side')eyeMeter(p);if(!I.got)arrow(gx,y-38,'#ffbb44');floats(x=>x,y=>y)}
// ciemny bunkier: światło ma tylko latarka gracza, drzwi i błysk strzałów
const [shade,sh2]=mk(320,200);
function hole(x,y,r){for(let j=-r;j<r;j+=4){const w=Math.round(Math.sqrt(r*r-j*j)/4)*4;sh2.clearRect(Math.round(x/2)*2-w,Math.round(y/2)*2+j,w*2,4)}}
function side(){skyBack(AB.x*.5);weather();X.drawImage(AB.I.img,0,0);actors();grass()}
