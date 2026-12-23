// Skradanie w budynku: światło i cień, hałas, wzrok straży, wnęki, kamera i cichy chwyt od tyłu.
// Strażnik widzi tylko przed siebie. W świetle daleko, w cieniu blisko, skradającego się prawie wcale.
function makeStealth(I,b,day,m,A){const r=rng(b.seed+4243);
 I.lamps=A.lamp.map(([x,y])=>({x:m(x),y,c:y==80?27:y-47})).filter(l=>!I.holes.some(h=>l.x>h.a-6&&l.x<h.b+6&&h.y<l.c&&h.y>l.c-8));I.lamps.forEach(l=>l.on=I.dark?+(r()<.3):1);
 const busy2=(x,y)=>[...I.chop,I.lever,I.pc,...I.lad.map(l=>({x:l.x,y:l.b}))].some(o=>o&&o.y==y&&Math.abs(o.x-x)<15);
 I.nook=A.nook.map(([x,y,q])=>({x:m(x),y,q:r()<q})).filter(n=>n.q&&!busy2(n.x,n.y));
 I.cam=null;if(day>1&&r()<(ordr('d')?1:[0,.4,.6,.85][pil('r')])){const[x,y]=A.cam[r()<.5?0:1];I.cam={x:m(x),y,c:y==80?26:y-47}}if(I.cam)Object.assign(I.cam,{tx:I.cam.x,t:0,cool:0});
 I.out=[];I.alarm=0;for(const g of I.gs)if(g.y==184){g.f=g.a+g.b<DOOR*2?-1:1;g.x=g.f<0?g.a+8:g.b-8}} // straż przy drzwiach zaczyna plecami do wejścia
// ściany działowe i zamknięta krata na danym piętrze
const walls=I=>I.gate&&!I.gate.o?[...I.wl,I.gate]:I.wl,split=(y,a,b)=>walls(AB.I).some(q=>q.y==y&&(q.x-a)*(q.x-b)<0);
const nookArt=(g,I)=>{for(const{x,y}of I.nook){R(g,x-10,y-36,20,36,'#5a5344');R(g,x-10,y-36,20,2,'#8a8068');R(g,x-8,y-33,16,33,'#0b0b14');R(g,x-8,y-33,3,33,'#1c1a22');R(g,x-8,y-33,16,2,'#000008')}};
const lampAt=(x,y)=>AB.I.lamps.some(l=>l.on&&Math.abs(l.x-x)<22&&y<=l.y&&y>l.y-46);
// hałas: kto usłyszy, idzie sprawdzić
function noiseAt(x,y,r,floors){if(ordr('d'))r*=1.3;for(const g of AB.I.gs)if(!g.hunt&&!g.held&&Math.abs(g.x-x)<r&&(Math.abs(g.y-y)<14||floors&&Math.abs(g.y-y)<60)){if((g.aw||0)<.3)g.th=24;g.aw=Math.max(g.aw||0,.5);g.ix=x}}
function alarm(g){g.hunt=1;g.aw=1;g.cd=12;AB.I.alarm++;beep('square',700,1100,.16,.08);noiseAt(g.x,g.y,130*[.35,.7,1,1.25][pil('r')])}
// ile podłogi ma strażnik: do dziury, laserów albo kraty
function beat(g){const I=AB.I,s=I.F.find(s=>s.y==g.y&&g.x>=s.a-1&&g.x<=s.b+1)||{a:g.a,b:g.b};let a=s.a+7,b=s.b-7;const cut=(l,r)=>{if(g.x<=(l+r)/2)b=Math.min(b,l-6);else a=Math.max(a,r+6)};if(!I.off)for(const q of I.beams)if(q.y==g.y)cut(q.a,q.b);for(const q of walls(I))if(q.y==g.y)cut(q.x,q.x);return[a,b]}
function guardTick(g,p,m,H){const I=AB.I;g.mv=0;if(g.fl>0)g.fl--;if(g.held)return;g.aw=g.aw||0;if(g.zz){if(!g.hunt&&g.aw<.45)return;g.zz=0;g.th=16}
 const d=p.x-g.x,ad=Math.abs(d),wall=split(g.y,g.x,p.x),far=p.lit||g.hunt?120:(p.duck?26:56)*(softStep(m)?.62:1),see=g.see=m.hp>0&&p.st!='hide'&&Math.abs(p.y-g.y)<14&&!wall&&d*g.f>-3&&ad<far;
 if(see){if(g.aw<.3&&!g.hunt)g.th=10;g.ix=p.x;g.lost=0;g.aw=Math.min(1,g.aw+(g.hunt?1:(p.lit?.03:.02)*(1.7-ad/far)))}else{g.lost=(g.lost||0)+1;g.aw=Math.max(0,g.aw-(g.hunt?.004:.0035))}
 if(g.aw>=1&&!g.hunt)alarm(g);if(g.hunt&&g.aw<.3){g.hunt=0;g.ix=null;g.aw=0}
 for(const o of I.out)if(!o.seen&&!o.ty&&!g.hunt&&o.y==g.y&&(o.x-g.x)*g.f>0&&Math.abs(o.x-g.x)<60&&lampAt(o.x,o.y)){o.seen=1;g.aw=.9;g.ix=o.x;g.th=22;noiseAt(g.x,g.y,110)}
 const[a,b]=beat(g),go=(x,v)=>{const s=x<g.x?-1:1;if(Math.abs(x-g.x)<3||(s<0?g.x<=a:g.x>=b))return false;g.f=s;g.x+=s*v;g.ph+=.14*v;g.mv=1;return true};
 if(g.hunt){if(see){g.f=d<0?-1:1;if(--g.cd<=0){g.cd=g.boss?34:H.guard;g.fl=5;sfx.shot();g.low=p.duck&&!g.low;S.sh.push({x:g.x+g.f*4,y:g.y-(g.low?7:15),vx:g.f*(H.speed+.6),o:0,l:80})}}else{g.cd=Math.max(g.cd,14);if(g.lost>24&&!go(g.ix??g.x,.9)&&g.lost%50==0)g.f*=-1}}
 else if(g.ix!=null&&g.aw>.12){if(g.th>0){if(--g.th<12&&Math.abs(g.ix-g.x)>4)g.f=g.ix<g.x?-1:1}else if(!go(g.ix,.55)&&S.tick%45==0)g.f*=-1}
 else{g.ix=null;if(g.wt>0){if(--g.wt==0)g.f=g.x>(g.a+g.b)/2?-1:1}else if(!go(g.f<0?g.a:g.b,.5))g.wt=60+(S.tick*7+g.y)%50}}
function camTick(p,m){const c=AB.I.cam;if(!c)return;if(c.cool>0)c.cool--;if(AB.I.off){c.t=0;return}c.tx=c.x+Math.sin(S.tick/75)*44;const see=m.hp>0&&p.st!='hide'&&p.y<=c.y&&p.y>c.y-30&&Math.abs(p.x-c.tx)<14&&!c.cool;c.t=clamp(c.t+(see?1:-.5),0,40);if(see&&S.tick%10==0)sfx.bip();
 if(c.t>=40){c.t=0;c.cool=420;AB.I.alarm++;say('Kamera! Alarm!',110);beep('square',900,500,.5,.1);for(const g of AB.I.gs)if(!g.held){g.hunt=1;g.aw=1;g.ix=p.x;g.lost=0;g.cd=20}}}
// co tick: światło na graczu, kroki, straż, kamera, spadające ciała
function stealthTick(p,m,H){const I=AB.I;p.age=(p.age||0)+1;p.lit=p.st!='hide'&&(p.fl>0||lampAt(p.x,p.y)||p.y==GY&&Math.abs(p.x-DOOR)<15&&p.age>200||I.dark&&!p.duck);
 if(p.on&&!p.st&&!p.duck&&!softStep(m)&&Math.abs(p.vx)>1.1&&S.tick%14==0)noiseAt(p.x,p.y,44);
 for(const o of I.out)if(o.ty){o.vy=(o.vy||0)+.22;o.y+=o.vy;if(o.y>=o.ty){o.y=o.ty;o.ty=0;noise(.12,.25,300);noiseAt(o.x,o.y,60)}}
 for(const g of I.gs)guardTick(g,p,m,H);camTick(p,m)}
const drop=(g,by,o={})=>{const I=AB.I;I.gs.splice(I.gs.indexOf(g),1);I.out.push({x:g.x,y:g.y,f:g.f,b:g.boss,...o});if(by)by.kills++;if(g.boss){say((mjOf(M.o)?majName():'Oficer')+' z głowy. Podłóż ładunek.',150);if(G.tale&&S.o.fr&&S.co!='g')G.tale.end='kula'}};
// --- cichy chwyt: od tyłu, z wnęki, z krawędzi albo skokiem z góry
const takeable=()=>{const p=S.p,h=p.st=='hide';return p.on&&AB.I.gs.find(g=>!g.held&&!g.hunt&&g.y==p.y&&Math.abs(g.x-p.x)<(h?22:17)&&!split(p.y,g.x,p.x)&&(h||g.zz||(g.x-p.x)*g.f>0))};
function grab(g){const p=S.p;p.f=g.x<p.x?-1:1;p.st='grab';p.k=0;p.g=g;p.vx=0;g.held=1;g.f=p.f;noise(.08,.12,500)}
function grabTick(p,m){const g=p.g;p.k+=perk(m,'chwyt')?2:1;g.x=lerp(g.x,p.x+p.f*7,.25);if(p.k==8||p.k==9)say(whisper(),210);if(p.k>=40){tly('d');drop(g,m);p.g=null;p.st='';p.on=1;noise(.1,.15,260)}}
function whisper(){const I=AB.I,w=[`Szepcze: „Atak na wasz obóz ${G.raidIn<=1?'jest dziś':'za '+G.raidIn+' dni'}".`,'Szepcze: „Ja tu tylko sprzątam".','Szepcze: „Mam żonę i psa. Pies by tęsknił".'];if(I.lever.on)w.unshift(`Szepcze: „Dźwignia jest ${whereY(I.lever.y)}".`);if(I.pc&&!(I.pcd&&I.pcd.open))w.unshift(`Szepcze: „Hasło do sejfu zaczyna się na ${pcData(I).pass[0]}".`);return w[(I.said=(I.said??-1)+1)%w.length]}
const pullable=()=>{const p=S.p;return p.st=='hang'&&AB.I.gs.find(g=>!g.held&&g.y==p.e.y&&Math.abs(g.x-p.e.x)<18)};
function pullDown(g){const p=S.p;g.x=p.e.x+p.e.s*13;sfx.die();tly('d');drop(g,S.who,{ty:p.e.y+52})}
function stomp(p,m,v){const g=v>3.9&&AB.I.gs.find(g=>!g.held&&g.y==p.y&&Math.abs(g.x-p.x)<11);if(g){sfx.hit();puff(g.x,g.y-8,['#ddd2b4'],8);tly('d');drop(g,m);noiseAt(p.x,p.y,50)}else noiseAt(p.x,p.y,56)}
function whistle(p){if(p.wh>S.tick)return;p.wh=S.tick+45;beep('sine',1300,2100,.16,.07);noiseAt(p.x,p.y,150);for(let i=0;i<5;i++)S.fx.push({x:p.x+p.f*(8+i*2),y:p.y-24-i,vx:p.f*.9,vy:-.8-i*.1,l:18,c:'#ffffff'})}
function hide(n){const p=S.p;if(AB.I.gs.some(g=>g.see&&g.hunt))return say('Widzą was! Nie teraz.',70);p.st='hide';p.x=n.x;p.vx=0;p.on=1;p.duck=false;noise(.06,.08,400)}
function lampOff(l){l.on=0;noise(.14,.3,4200);puff(l.x,l.c+4,['#ffeeaa','#ffffff'],10,1.4);noiseAt(l.x,l.y,64)}
// spis akcji pod klawiszem E, od najważniejszej
function stealthActs(p,at){const I=AB.I,t=takeable(),u=pullable(),n=I.nook.find(n=>at(n,9)),l=I.lamps.find(l=>l.on&&at(l,8));return{first:[[t,p.st=='hide'?'Akcja: wciągnij go':'Akcja: obezwładnij',()=>grab(t)],[u,'Akcja: ściągnij go',()=>pullDown(u)]],last:[[!p.st&&n,'Akcja: schowaj się',()=>hide(n)],[!p.st&&l,'Akcja: zgaś lampę',()=>lampOff(l)]]}}
function ghost(b){if(!b.I.got||b.I.alarm||b.I.paid)return;b.I.paid=1;gain('scrap',2,b.x+48,b.base);gain('cloth',2,b.x+48,b.base);G.items.bandage++;hud();say('Jak duchy! Nikt was nie widział. Premia.',170)}
// --- rysunek
const HID={h:'#66752f',l:'#8a9a44',b:'#6b6438',d:'#3a3620',s:'#c08a66'};
function stealthBack(){const I=AB.I;for(const l of I.lamps){R(X,l.x,l.c,2,3,'#222');R(X,l.x-3,l.c+3,8,2,l.on?'#ffeeaa':'#444450');if(l.on)for(let j=0;j<l.y-l.c-5;j++)R(X,l.x-3-(j>>1),l.c+5+j,8+(j>>1)*2,1,'rgba(255,221,136,.13)')}
 for(const o of I.out){const c=o.b?{b:'#772233',h:'#111122'}:FOE,f=o.f>0?1:-1;if(o.ty)big(X,o.x,o.y,o.f,'jump',0,c.s?c:{...FOE,...c});else{R(X,o.x-11,o.y-4,22,4,c.b);R(X,o.x+(f>0?8:-13),o.y-6,6,5,c.h);R(X,o.x+(f>0?-13:9),o.y-3,4,3,'#221810')}}
 const c=I.cam;if(c){const y=c.c,on=!I.off,k=c.t/40;R(X,c.x-2,y,4,3,'#334');R(X,c.x-5+Math.sign(c.tx-c.x)*2,y+3,10,5,'#667788');R(X,c.x-5+Math.sign(c.tx-c.x)*2,y+3,10,1,'#99aabb');R(X,c.x+Math.round((c.tx-c.x)/11),y+7,3,2,on?S.tick%30<15||k>0?'#ff3322':'#661111':'#222')}}
// stożek kamery, zielony albo czerwony, gdy już was widzi
function camCone(){const c=AB.I.cam;if(!c||AB.I.off||c.cool)return;const y=c.c,k=c.t/40;const n=c.y-y-6;X.fillStyle=k>0?`rgba(255,${Math.round(200-160*k)},40,.24)`:'rgba(120,255,140,.15)';for(let j=0;j<n;j++){const q=j/n,x=lerp(c.x,c.tx,q),w=1+q*13;X.fillRect(Math.round(x-w),y+6+j,Math.round(w*2),1)}}
// latarka strażnika pokazuje, gdzie patrzy; kolor mówi, co myśli
function guardLight(g){if(g.held)return;const L=g.hunt?90:56,c=g.hunt?'255,60,30':g.aw>.3?'255,170,40':'255,240,170';for(let i=0;i<L;i+=3){const x=g.x+g.f*(6+i);if(x<23||x>296)break;const h=2+i*.3;R(X,x-(g.f<0?2:0),g.y-19-h*.35+i*.1,3,h,`rgba(${c},${(.2*(1-i/L)+.05).toFixed(2)})`)}}
function guardMark(g){if(g.held)return;const x=Math.round(g.x)-1,y=g.y-38;if(g.hunt){R(X,x-1,y-1,5,11,'#220000');R(X,x,y,3,6,'#ff4422');R(X,x,y+7,3,2,'#ff4422')}else if(g.aw>.3){R(X,x-3,y-1,9,11,'#221a00');R(X,x-2,y,6,2,'#ffcc33');R(X,x+2,y+2,2,2,'#ffcc33');R(X,x,y+4,3,2,'#ffcc33');R(X,x,y+7,3,2,'#ffcc33')}}
// oko w rogu: otwarte w świetle, przymknięte w cieniu, zamknięte we wnęce
function eyeMeter(p){const x=8,y=6,a=AB.I.gs.reduce((q,g)=>Math.max(q,g.hunt?1:g.aw||0),0),c=p.lit?'#ffee88':'#7799cc';R(X,x-3,y-3,46,14,'rgba(0,0,20,.7)');if(p.st=='hide'){R(X,x,y+4,13,1,c);for(let i=0;i<4;i++)R(X,x+1+i*3,y+5,1,2,c)}else{const h=p.lit?3:p.duck?1:2;for(let i=-6;i<=6;i++){const k=Math.round(Math.sqrt(1-i*i/42)*h);R(X,x+6+i,y+4-k,1,1,c);R(X,x+6+i,y+4+k,1,1,c)}R(X,x+5,y+4-(h>2?1:0),3,h>2?3:1,c)}
 R(X,x+18,y+2,22,4,'#223');R(X,x+18,y+2,Math.round(22*a),4,a>=1?'#ff4422':a>.3?'#ffcc33':'#66cc77')}
// cień wszędzie poza stożkami lamp; w ciemnym bunkrze gęstszy
function shadows(a){const I=AB.I,p=S.p,base=I.dark?.55:.36,quiet=p.duck||p.st=='hide';const cut=e=>{for(const l of I.lamps)if(l.on)for(let j=0;j<l.y-l.c-3;j+=2)sh2.clearRect(l.x-3-(j>>1)-e,l.c+4+j,8+(j>>1)*2+e*2,2);hole(DOOR,168,28+e);hole(I.goal,I.gy-14,16+e);hole(I.board.x,152,13+e);if(I.pc)hole(I.pc.x,I.pc.y-22,16+e);for(const b of S.sh)hole(b.x,b.y,12+e);if(p.fl>0)hole(p.x+p.f*14,p.y-13,24+e);if(I.dark)hole(p.x+(quiet?0:p.f*12),p.y-13,(quiet?18:46)+e)};
 X.globalAlpha=a;for(const[e,k]of[[0,.55],[8,.6]]){sh2.clearRect(0,0,320,200);R(sh2,22,26,276,158,`rgba(4,4,26,${(base*k*1.25).toFixed(3)})`);cut(e);X.drawImage(shade,0,0)}X.globalAlpha=1}
