// Czołg gracza i czołgi wroga. Kadłub skręca z oporem, wieża goni cel osobno, a działo ładuje się dwie sekundy.
const TANKHP=20,CANCD=96,TPX=.62;
const turnTo=(a,b,k)=>a+clamp(ang(b-a),-k,k);
const tankOk=(x,y)=>!inWater(x-9,y)&&!inWater(x+9,y)&&!solid(x-13,y)&&!solid(x+13,y)&&!solid(x,y-7)&&!solid(x,y+4);
const tankGoal=o=>o.goal=='armor'||o.goal=='hq';
function placeTank(){for(let k=guest()?4:0;k<90;k++){const x=70+(k%9)*16,y=M.mid+(k/9|0)*(k%2?16:-16);if(tankOk(x,y)&&!M.nests.some(n=>hyp(n.x-x,n.y-y)<90))return{x,y,hp:TANKHP,a:0,ga:0,d:1,v:0,can:0,tk:1}}return{x:60,y:M.mid,hp:TANKHP,a:0,ga:0,d:1,v:0,can:0,tk:1}}
// drzewa pod gąsienicami
function crush(o,n=13){const L=M.trees.filter(t=>Math.abs(t.x-o.x)<n+3&&Math.abs(t.y-o.y)<n);for(const t of L){ev('rm','trees',t.id);M.trees.splice(M.trees.indexOf(t),1);puff(t.x,t.y-12,['#558822','#885522','#443322'],12,2);noise(.14,.16,300)}}
function treadMark(o){if(C3||!M.ground)return;const g=M.ground.getContext('2d'),c=Math.cos(o.a),s=Math.sin(o.a);for(const k of[-8,8]){const x=o.x-s*k-c*12,y=o.y+c*k*.7-s*9;if(!inWater(x,y))R(g,Math.round(x)-1,Math.round(y),3,1,'rgba(20,14,8,.34)')}}
function tankRide(ax,ay){const j=S.ride,b3=chase(),L=lead(),road=paved(j.x,j.y);
 // zza pleców gąsienice skręcają także w miejscu
 if(b3){const m=MS.on&&MS.l,go=m?1:K.u-K.d*.6;j.v=lerp(j.v||0,go*(road?2.4:2),.045);j.a+=(m?clamp((MS.x-160)/90,-1,1):K.r-K.l)*.036;rimJeep(j)}
 else if(S.go&&hyp(S.go.x-j.x,S.go.y-j.y)<14){S.go=null;j.v*=.5}
 else if(ax||ay){const w=Math.atan2(ay,ax),q=ang(w-j.a);j.a+=clamp(q,-.075,.075);j.v=lerp(j.v||0,Math.abs(q)<.7?(road?2.2:1.85):0,.1)}else j.v=lerp(j.v||0,0,.16);
 const c=Math.cos(j.a),s=Math.sin(j.a);j.d=c<0?-1:1;let moved=false;
 if(Math.abs(j.v)>.08){const nx=j.x+c*j.v,ny=j.y+s*j.v;if(tankOk(nx,j.y)){j.x=nx;moved=true}if(tankOk(j.x,ny)){j.y=ny;moved=true}
  if(!moved){j.v*=.3;if(S.go)S.go=null}else{if(S.tick%6==0){noise(.1,.15,95);puff(j.x-c*20,j.y-s*14,['#bbaa88','#887766'],2,.6)}if(S.tick%3==0){treadMark(j);crush(j)}
   for(const e of[...M.foes])if(hyp(e.x-j.x,(e.y-j.y)*1.2)<17)killFoe(e,L);for(const p of[...M.pigs])if(hyp(p.x-j.x,p.y-j.y)<14){M.pigs.splice(M.pigs.indexOf(p),1);ev('rm','pigs',p.id);gain('food',2,p.x,p.y)}}}
 [...alive(),...(S.pow?[S.pow]:[])].forEach(m=>{m.x=j.x;m.y=j.y;m.mv=0;m.dx=c;m.dy=s});
 // wieża: kursor albo najbliższy cel, najpierw twardy
 const hard=nearest(inFront([...M.trucks,...M.nests],j,j.a,b3),j.x,j.y),soft=nearest(inFront(targets(),j,j.a,b3),j.x,j.y),t=hard[0]<220?hard[1]:soft[0]<190?soft[1]:null,q=MS.on?mouseAt():t?{x:t.x,y:t.y-6}:null;
 const want=q?Math.atan2(q.y-(j.y-9),q.x-j.x):j.a;j.ga=turnTo(j.ga??j.a,want,.07);if(j.can>0&&--j.can==0)sfx.clang();if(S.cd>0)S.cd--;if(j.fl>0)j.fl--;
 if((K.f||MS.r)&&Math.abs(ang(want-j.ga))<.2){const gx=Math.cos(j.ga),gy=Math.sin(j.ga),x=j.x+gx*27,y=j.y-9+gy*20;S.firing=12;
  if(j.can<=0){const far=q?clamp(hyp(q.x-x,q.y-y),30,260):230;j.can=CANCD;j.fl=5;S.sh.push({x,y,vx:gx*7,vy:gy*7,l:Math.max(4,Math.round(far/7)),o:L,rk:3.2,ap:1});sfx.boom();S.shake=9;puff(x,y,['#ffffcc','#ffbb55','#bbbbaa','#888880'],18,2);ev('nd',Math.round(x),Math.round(y),Math.round(x+gx*far),Math.round(y+gy*far),1)}
  else if(S.cd<=0){S.cd=6;sfx.shot();S.sh.push({x:j.x+gx*14,y:j.y-11+gy*10,vx:gx*4.8+(Math.random()-.5)*.4,vy:gy*4.8+(Math.random()-.5)*.4,l:38,o:L})}}}
// czołg wroga patroluje, obraca wieżę i strzela tam, gdzie stoisz. Kto się rusza, ten żyje.
function foeTank(t,aim){if(t.h===undefined){t.h=t.d>0?0:3.14;t.hx=t.x;t.hy=t.y;t.w=0;t.go=t.h;t.a=t.h}
 const[d,q]=nearest(aim.filter(a=>!a.sky),t.x,t.y),see=q&&d<(S.ride&&S.ride.tk?235:175)-wxHide();let go=null;t.lk=0;if(t.hf>0)t.hf--;
 if(see){const j=S.ride,k=j&&hyp(j.x-q.x,j.y-q.y)<4?d/4.6*.55*(j.v||0):0,qx=q.x+(k?Math.cos(j.a)*k:0),qy=q.y+(k?Math.sin(j.a)*k:0),a=Math.atan2(qy-t.y,qx-t.x);t.a=turnTo(t.a,a,.034);if(t.cd>0)t.cd--;const on=Math.abs(ang(a-t.a))<.14;t.lk=on&&t.cd<40?1:0;
  if(on&&t.cd<=0){t.cd=150;const v=4.6,x=t.x+Math.cos(a)*24,y=t.y-9+Math.sin(a)*18;eshot({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:Math.max(3,Math.round((d-20)/v)),o:0,hb:1});if(seen2()){sfx.boom();puff(x,y,['#ffffcc','#ffbb55','#999988'],12,1.8)}}
  go=d>150?a:d<80?a+3.14:null}
 else{t.a=turnTo(t.a,t.h,.02);if(--t.w<0){t.w=110+Math.random()*160;const h=hyp(t.hx-t.x,t.hy-t.y);t.go=h>100?Math.atan2(t.hy-t.y,t.hx-t.x):Math.random()*6.28}if(t.w>40)go=t.go}
 if(go===null)return;t.h=turnTo(t.h,go,.03);if(Math.abs(ang(go-t.h))>.6)return;const c=Math.cos(t.h),s=Math.sin(t.h),v=.55;t.d=c<0?-1:1;let ok=false;if(tankOk(t.x+c*v,t.y)){t.x+=c*v;ok=true}if(tankOk(t.x,t.y+s*v)){t.y+=s*v;ok=true}if(!ok){t.w=60;t.go=t.h+1.6+Math.random()}else if(S.tick%5==0){crush(t,11);if(S.tick%15==0)treadMark({x:t.x,y:t.y,a:t.h})}}
// pocisk z działa wroga rani tylko własny oddział tego, kto to widzi
function shellHit(b){const x=b.x,y=b.y+6,near=(o,r)=>hyp(o.x-x,o.y-y)<r;sfx.boom();S.shake=12;puff(x,y-4,FIRE,30,3.2);if(S.mode!='top')return;if(S.jeep&&near(S.jeep,24))jeepHit(3);if(!S.ride)alive().filter(m=>near(m,18)).forEach(m=>hurt(m,m.x,m.y,'pocisk czołgu'));if(M.ally&&near(M.ally,26)&&!guest())allyHit(3)}
// --- rysowanie: ten sam model co w wyborze armii, zmniejszony do punktów gry
const tankYaw=a=>C3?a-C3.yaw-1.5708:a,tankPit=()=>C3?lerp(.86,clamp(C3.p,.22,1.1),C3.k):.86;
function tankDot(x,y,key,pt,h,a,px,hit){const p=tankPit(),n=Math.max(2,Math.round(17*px*Math.sin(p)+3)),q=Math.abs(Math.cos(tankYaw(h)));for(let j=-n;j<=n;j+=2){const w=Math.sqrt(1-(j/(n+1))**2)*px*lerp(26,40,q);R(X,x-w+3,y+j+2,w*2,2,'rgba(0,12,10,.3)')}tankAt(x,y,key,pt,tankYaw(h),tankYaw(a),p,px,hit)}
function tankOwn(x,y,j,on,px=TPX){const id=j.ar||armyId();tankDot(x,y,ARMY[id].t,id,j.a,j.ga??j.a,px,0);if(px>TPX)return;if(j.fl>0){const a=tankYaw(j.ga),c=Math.cos(a)*27,s=Math.sin(a)*20;R(X,x+c-3,y-9+s-3,7,7,'#ffbb44');R(X,x+c-1,y-9+s-1,3,3,'#ffffee')}
 if(!on&&!C3&&S.tick%40<24)arrow(x,y-30,'#77ddff');if(!on||!C3){R(X,x-16,y+19,32,3,'#112');R(X,x-16,y+19,Math.round(32*clamp(j.hp/TANKHP,0,1)),3,j.hp>6?'#77ee77':'#ff5533')}}
function tankSprite(x,y,o){tankDot(x,y,'foe','foe',o.h??(o.d>0?0:3.14),o.a,TPX,o.hf>0);R(X,x-14,y-30,28,2,'#221');R(X,x-14,y-30,Math.round(28*clamp(o.hp/20,0,1)),2,'#ff5533');if(o.lk&&S.tick%6<4&&!C3)for(let i=30;i<170;i+=8)R(X,x+Math.cos(o.a)*i,y-9+Math.sin(o.a)*i,2,1,o.cd<14?'#ffffff':'#ff4422')}
// pancerz i ładowanie działa w miejscu paska amunicji
function tankHud(x,y){const j=S.ride,id=armyId();R(X,x-4,y-30,62,40,'rgba(200,214,230,.34)');R(X,x-4,y-5,62,15,'rgba(0,0,20,.6)');{const c=tankSpr(ARMY[id].t,id,.35,.2,.5,.56,0);X.drawImage(c,x+23-c.width/2,y-20-c.height/2)};R(X,x-1,y-1,54,4,'#334');R(X,x-1,y-1,Math.round(54*clamp(j.hp/TANKHP,0,1)),4,j.hp>6?'#77ee77':'#ff5533');const k=1-j.can/CANCD;R(X,x-1,y+5,54,3,'#334');R(X,x-1,y+5,Math.round(54*k),3,k<1?'#ff9933':'#ffee66')}
