// Gra we dwóch. Host liczy wrogów u siebie, każdy liczy własny oddział.
// Transport: pokój strony (room). Cały stan idzie w "presence", 10 razy na sekundę;
// zdarzenia są ponawiane, aż druga strona potwierdzi ich numer.
const N={on:false,host:false,room:null,code:'',st:'',peer:null,out:[],seq:0,seen:0,pid:null,me:Math.random().toString(36).slice(2,8),dm:{},mi:0,mis:null,n:0,busy:false};
const WORDS='WILK RYSIEK SOKOL DZIK LIS ZUBR BOBR SOWA ORZEL JELEN KRUK BORSUK'.split(' ').filter(w=>w!='RYSIEK');
const ALLY={h:'#3377bb',l:'#cceeff',b:'#6699bb',d:'#334466',s:'#ffbb88'};
const num=(v,a,b)=>typeof v=='number'&&isFinite(v)?clamp(v,a,b):a, r1=v=>Math.round(v*10)/10, r2=v=>Math.round(v*100)/100;
const nameOk=s=>typeof s=='string'&&/^\p{L}{2,12}$/u.test(s)?s:'Ktoś';
const co=()=>N.on&&!!N.peer&&!!S.mi, guest=()=>co()&&!N.host, mate=()=>co()&&N.peer.mi==S.mi?N.peer:null;
const ev=(...a)=>{if(co())N.out.push([++N.seq,S.mi,...a])};
const dmg=(k,id,n)=>{if(co())N.dm[k+id]=(N.dm[k+id]||0)+n};

async function netOpen(host,code){if(N.busy)return;netClose('');N.busy=true;N.host=host;N.code=code||pick(WORDS)+'-'+(1000+Math.random()*9000|0);N.st='Łączę...';drawCampUI();
 try{const lobby=window.claude&&claude.use?await Promise.race([claude.use('room'),new Promise(r=>setTimeout(r,20000,null))]):null;if(!lobby)throw{code:'none'};
  const room=await lobby.join(N.code.toLowerCase());N.room=room;N.on=true;N.st=host?'Podaj klucz koledze.':'Szukam hosta...';
  room.onPeers(c=>{for(const p of c.left)if(p.peer===N.pid)netLost();for(const p of c.peers)if(!p.sameTab&&p.kind=='viewer'&&p.presence&&p.presence.d)netHear(p.peer,p.presence.d)},()=>netClose('Połączenie zerwane.'));
 }catch(e){N.on=false;N.st=e&&e.code=='none'?'Ta kopia gry nie ma sieci. Wejdź przez stronę na claude.ai, zalogowany.':e&&e.code=='not_permitted'?'Brak dostępu do gry sieciowej na tej stronie.':'Nie udało się połączyć. Spróbuj ponownie.'}
 N.busy=false;netSend();if(S.mode=='camp')drawCampUI()}
function netReset(){N.peer=null;N.pid=null;N.out=[];N.seen=0;N.dm={};N.mis=null}
function netClose(st){const r=N.room;N.room=null;N.on=false;netReset();N.st=st;if(r)r.leave().catch(()=>{});if(S.mode=='camp')drawCampUI()}
// utrata kolegi: misja toczy się dalej jak dla jednego gracza
function netLost(){if(!N.peer)return;const was=S.mi;netReset();N.st=N.host?'Kolega wyszedł. Klucz nadal działa.':'Host wyszedł.';S.mi=0;if(was)say('Kolega się rozłączył. Grasz dalej sam.',200);if(S.mode=='wait')home();else if(S.mode=='camp')drawCampUI()}
const ready=()=>S.mode=='camp'&&!!G&&!G.over&&G.men.some(m=>!m.rest);

function netSend(){if(!N.on||!N.room)return;for(const k in N.dm){N.out.push([++N.seq,S.mi,{t:'ht',n:'hn',f:'hf'}[k[0]],+k.slice(1),r2(N.dm[k])])}N.dm={};
 const d={ar:armyId(),r:N.host?'h':'g',id:N.me,to:N.peer?N.peer.id:'',n:++N.n,ack:N.seen,md:S.mode,rd:ready()?1:0,mi:S.mi||0};if(N.host&&N.mis)d.m=N.mis;if(S.mode=='camp'&&G)d.cp=[G.pal,G.traps,G.up.tower?1:0,G.raidNow&&!G.over?1:0,G.day,N.night>0?1:0];
 if(S.mi&&M){d.p=(S.mode=='wait'?[]:S.men.filter(m=>m.hp>0)).map(m=>[m.n,Math.round(m.x),Math.round(m.y),Math.round(m.dx*9),Math.round(m.dy*9),m.mv?1:0,m.hp]);if(S.fly)d.f=[r1(S.fly.x),r1(S.fly.y),r2(S.fly.a),r2(S.h),r1(S.fly.vx||0),r1(S.fly.vy||0)];if(S.jeep)d.j=[Math.round(S.jeep.x),Math.round(S.jeep.y),r2(S.jeep.a),r1(S.jeep.hp),S.ride?1:0,S.jeep.tk?1:0,r2(ang(S.jeep.ga||0))];if(S.wounded&&S.wounded.length)d.wn=S.wounded.map(w=>[w.m.n,Math.round(w.x),Math.round(w.y),w.t]);if(S.heli)d.he=[Math.round(S.heli.x),Math.round(S.heli.y),r2(S.heli.a),S.heli.ok?1:0];
  d.b=['in','side'].includes(S.mode)?M.bs.indexOf(AB):-1;d.fi=(S.firing||0)>0?1:0;
  if(N.host){d.w=M.foes.map(e=>[e.id,Math.round(e.x),Math.round(e.y),Math.round(e.dx*9),Math.round(e.dy*9),(e.g?1:0)|(e.dog?2:0)|(e.sn?4:0)|(e.aim?8:0)|(e.cd<17?16:0)|(e.off?32:0)|(e.mj?36:0)|(e.v?64*e.v:0)]);d.t=M.trucks.map(t=>[t.id,r1(t.x),r1(t.y),t.d,r1(ang(t.a)),r1(ang(t.h||0)),t.lk?1:0]);d.q=M.nests.map(n=>[n.id,r1(n.a)]);if(M.ally)d.al=[r1(M.ally.x),r1(M.ally.hp)];if(S.raid&&(S.raid.hill||S.raid.co)){const bits=l=>l.reduce((a,w)=>a|1<<w.i,0);d.hl=[M.store?M.store.hp:0,S.raid.left,bits(M.walls),bits(M.traps)]}}if(S.pow&&S.mode=='top')d.pw=[Math.round(S.pow.x),Math.round(S.pow.y)]}
 // limit pokoju to 4 KiB: nadmiar zdarzeń czeka na następną kolejkę
 const left=3700-new TextEncoder().encode(JSON.stringify(d)).length;let u=0;d.e=[];for(const e of N.out){u+=JSON.stringify(e).length+1;if(u>left)break;d.e.push(e)}
 N.room.presence({d}).catch(()=>{})}

const small8=v=>Number.isInteger(v)&&v>=0&&v<=8,validMission=o=>o&&GOALS[o.goal]&&(o.goal!='raid'||small8(o.pal)&&small8(o.tr)&&small8(o.tw))&&Object.hasOwn(GOALS,o.goal)&&Object.hasOwn(BI,o.biome)&&Number.isInteger(o.day)&&o.day>0&&o.day<100&&Number.isInteger(o.seed)&&o.seed>=0&&o.seed<1e9&&(o.sec===undefined||Number.isInteger(o.sec)&&o.sec>=0&&o.sec<3)&&validWar(o);
function netHear(pid,d){if(typeof d!='object'||!d||d.r!=(N.host?'g':'h')||typeof d.id!='string')return;if(N.pid&&N.pid!=pid)return;
 if(d.to&&d.to!=N.me)return; // host ma już innego kolegę
 const fresh=!N.pid;if(fresh){N.pid=pid;N.st='';N.seen=0}if(N.peer&&d.n<=N.peer.n)return;
 const A=v=>Array.isArray(v)?v:[],o=N.peer,p={id:d.id.slice(0,12),n:num(d.n,0,1e12),at:performance.now(),md:String(d.md),rd:!!d.rd,mi:num(d.mi,0,1e9),b:num(d.b,-1,9),fi:!!d.fi,ar:Object.hasOwn(ARMY,String(d.ar))?String(d.ar):'pl',men:[],fly:null,heli:null};
 p.kit={...kit(p.ar),h:ALLY.h,s:ALLY.s};
 p.pow=Array.isArray(d.pw)?{x:num(d.pw[0],0,MW),y:num(d.pw[1],0,MH),dx:0,dy:1,ph:0,mv:0}:null;
 p.cp=Array.isArray(d.cp)?d.cp.map(v=>num(v,0,99)|0):null;p.wn=A(d.wn).slice(0,6).filter(Array.isArray).map(q=>({n:nameOk(q[0]),x:num(q[1],0,MW),y:num(q[2],0,MH),t:num(q[3],0,9999)}));
 if(Array.isArray(d.j)){const w=o&&o.jeep,j=d.j;p.jeep={tx:num(j[0],0,MW),ty:num(j[1],0,MH),a:num(j[2],-999,999),hp:num(j[3],0,TANKHP),on:!!j[4],tk:!!j[5],ga:num(j[6],-9,9),ar:p.ar};p.jeep.x=w?w.x:p.jeep.tx;p.jeep.y=w?w.y:p.jeep.ty;p.jeep.d=Math.cos(p.jeep.a)<0?-1:1}
 p.men=A(d.p).slice(0,6).map((q,i)=>{const w=o&&o.men[i],x=num(q[1],0,MW),y=num(q[2],0,MH),near=w&&hyp(w.x-x,w.y-y)<60;return{n:nameOk(q[0]),tx:x,ty:y,x:near?w.x:x,y:near?w.y:y,dx:num(q[3],-9,9)/9,dy:num(q[4],-9,9)/9,mv:!!q[5],hp:num(q[6],0,9),ph:w?w.ph:0,inv:0,i,rem:1}});
 if(p.jeep)p.jeep.men=p.jeep.on?p.men:[];
 if(Array.isArray(d.f)){const w=o&&o.fly,f=d.f;p.fly={tx:num(f[0],-400,MW+400),ty:num(f[1],-400,MH+400),a:num(f[2],-99,99),h:num(f[3],0,2),vx:num(f[4],-9,9),vy:num(f[5],-9,9)};p.fly.x=w?w.x:p.fly.tx;p.fly.y=w?w.y:p.fly.ty}
 if(Array.isArray(d.he))p.heli={x:num(d.he[0],0,MW),y:num(d.he[1],0,MH),a:num(d.he[2],-99,99),ok:!!d.he[3]};
 N.peer=p;const ack=num(d.ack,0,1e12);N.out=N.out.filter(e=>e[0]>ack);
 if(!N.host&&d.m&&validMission(d.m.o)&&Number.isInteger(d.m.i)&&d.m.i>N.mi&&ready()){N.mi=d.m.i;if(d.m.o.goal=='raid')startNight({day:d.m.o.day,seed:d.m.o.seed,pal:d.m.o.pal,tr:d.m.o.tr,tw:d.m.o.tw,fr:d.m.o.fr},d.m.i);else startMission({goal:d.m.o.goal,biome:d.m.o.biome,day:d.m.o.day,seed:d.m.o.seed,sec:d.m.o.sec|0,co:1,...warPart(d.m.o)},d.m.i)}
 for(const e of A(d.e)){if(!Array.isArray(e)||!(e[0]>N.seen))continue;N.seen=e[0];if(S.mi&&M&&e[1]==S.mi)try{netEvent(e.slice(2))}catch(x){console.warn('zdarzenie',x)}}
 if(guest()&&M&&d.mi==S.mi&&Array.isArray(d.w))netWorld(d);
 if(S.mode=='camp'&&(fresh||!o||o.rd!=p.rd))drawCampUI();else if(S.mode!='camp'&&(!o||o.men.map(m=>m.hp)+''!=p.men.map(m=>m.hp)+''))hud()}

function netWorld(d){if(M.ally&&Array.isArray(d.al)){M.ally.tx=num(d.al[0],0,MW);M.ally.hp=num(d.al[1],0,99)}
 if(S.raid&&S.raid.co&&Array.isArray(d.hl)){M.walls=M.walls.filter(w=>d.hl[2]>>w.i&1);M.traps=M.traps.filter(w=>{if(d.hl[3]>>w.i&1)return true;sfx.boom();puff(w.x,w.y-4,FIRE,34,3.4);return false})}
 if(S.raid&&(S.raid.hill||S.raid.co)&&M.store&&Array.isArray(d.hl)){const h=num(d.hl[0],0,99);if(h>0)M.store.hp=h;else M.store=null;S.raid.left=num(d.hl[1],0,999);if(S.tick%5==0)$('clock').textContent='Wrogów '+(S.raid.left+M.foes.length)+(M.store?(S.raid.co?', magazyn ':', groby ')+h:'')}
 const live=new Set();for(const q of d.w.slice(0,60)){if(!Array.isArray(q))continue;const id=num(q[0],0,1e6);if(M.kd.has(id))continue;live.add(id);let e=M.foes.find(e=>e.id==id);const x=num(q[1],0,MW),y=num(q[2],0,MH),f=num(q[5],0,255),mj=(f&36)==36;if(!e)M.foes.push(e={id,x,y,ph:0,mv:0,hp:mj?99:1+(f>>6),v:f>>6,w:0,hx:x,hy:y,g:f&1,dog:f&2,sn:mj?0:f&4,off:mj?0:f&32,mj:mj?1:0});e.tx=x;e.ty=y;e.dx=num(q[3],-9,9)/9;e.dy=num(q[4],-9,9)/9;e.aim=!!(f&8);e.cd=f&16?10:60}
 M.foes=M.foes.filter(e=>live.has(e.id));
 for(const q of Array.isArray(d.t)?d.t:[]){const t=M.trucks.find(t=>t.id==q[0]);if(t){t.tx=num(q[1],0,MW);t.ty=num(q[2],0,MH);t.d=q[3]<0?-1:1;t.a=num(q[4],-9,9);if(t.tank){t.h=num(q[5],-9,9);t.lk=q[6]?1:0}}}
 for(const q of Array.isArray(d.q)?d.q:[]){const n=M.nests.find(n=>n.id==q[0]);if(n)n.a=num(q[1],-9,9)}}

const seen2=()=>S.mode=='top'||S.mode=='fly'||S.mode=='wait';
function netEvent([k,a,b,c,d,e,f]){const take=(list,id)=>{const o=M[list].find(o=>o.id==id);if(o)M[list].splice(M[list].indexOf(o),1);return o};
 if(k=='rm'&&['trees','bush','crates','pigs','mines'].includes(a)&&M[a]){const o=take(a,b);if(o)puff(o.x,o.y-6,['#558822','#885522'],8)}
 if(k=='rm'&&a=='props'){const p=M.props.find(p=>p.id==b);if(p)blastProp(p,1)}
 if(k=='kf'){M.kd.add(a);const o=take('foes',a);if(o){puff(o.x,o.y-6,BLOOD,18);if(seen2())sfx.die();if(o.off)officerDown();if(o.mj)majorDown()}}
 if(k=='ht'){const t=M.trucks.find(t=>t.id==a);if(t)hitTruck(t,num(b,0,99),true)}
 if(k=='hf'){const e=M.foes.find(e=>e.id==a);if(e&&e.mj&&num(b,0,99)>=e.hp)killFoe(e,null);else if(e)hitFoe(e,Math.min(num(b,0,99),e.hp-.02),null,1)}
 if(k=='hn'){const n=M.nests.find(n=>n.id==a);if(n)hitNest(n,num(b,0,99),true)}
 if(k=='sh'&&seen2()){S.sh.push({x:num(a,0,MW),y:num(b,0,MH),vx:num(c,-7,7),vy:num(d,-7,7),l:num(e,0,80),o:0,aa:f==1?1:0,hb:f==2?1:0});sfx.shot()}
 if(k=='nd'&&seen2())toss(num(a,0,MW),num(b,0,MH),num(c,0,MW),num(d,0,MH),e?1:0,1);
 if(k=='bite'){const m=S.men[a|0];if(m&&S.mode=='top')hurt(m,m.x,m.y,'pies')}
 if(k=='bd'){const q=M.bs[a|0];if(q){q.done=true;if(b)q.boom=230}}
 if(k=='heal'){const w=(S.wounded||[]).find(w=>w.m.n==a);if(w)rise(w,num(b,1,2))}
 if(k=='miss')S.miss=(S.miss||0)+1;
 if(k=='mjs'&&!S.mseen)majTaunt();if(k=='mjh')S.mhurt=1;if(k=='mjx'){M.foes=M.foes.filter(e=>e.id!=a);M.kd.add(a)}if(k=='calm')M.calm=1;
 if(k=='offx'){M.foes=M.foes.filter(e=>!e.off);officerGone()}
 if(k=='raid'&&S.raid&&S.raid.co)setTimeout(()=>S.raid&&raidDone(!!a));
 if(k=='fuse')say('Kolega założył ładunek! Uciekaj!',140)
 if(k=='bridge')blowBridge(true)
 if(k=='pilot'&&!S.pow){M.pilot=M.zone=null;S.won=true;say('Kolega ma pilota. Wracamy!',180)}
 if(k=='ant'&&M.ants&&M.ants[a|0]&&!M.ants[a|0].done){M.ants[a|0].done=true;photoCount()}
 if(k=='alarm'&&!S.alarm)raiseAlarm(mate()&&mate().men[0]||lead())
 if(k=='al'&&!guest())allyHit(num(a,0,9))
 if(k=='allyx'&&M.ally){puff(M.ally.x,M.ally.y-8,FIRE,40,4);sfx.boom();M.ally=null;say('Ciężarówka przepadła.',180)}
 if(k=='hill'&&S.raid){for(const i in S.bag)G.res[i]+=S.bag[i];S.bag={};S.raid=null;S.won=!!a;setTimeout(home)}
 coopEvent(k,a)
 if(k=='won'&&!S.won){S.won=true;S.told=1;say('Kolega wykonał cel. Wracamy!',200)}
 if(k=='dead'){const n=nameOk(a);G.dead.push({n,day:G.day,runs:0,how:'oddział kolegi'});say('Kolega stracił żołnierza: '+n+'.',130)}}

// strzał wroga: widzi go host, a kolega dostaje zdarzenie
function eshot(s){if(!co()||seen2()){S.sh.push(s);sfx.shot()}if(co()&&N.host)ev('sh',Math.round(s.x),Math.round(s.y),r2(s.vx),r2(s.vy),s.l,s.aa?1:s.hb?2:0)}
function etoss(x0,y0,x1,y1){if(!co()||seen2())toss(x0,y0,x1,y1,0);if(co()&&N.host)ev('nd',Math.round(x0),Math.round(y0),Math.round(x1),Math.round(y1),0)}
// na kogo wróg może patrzeć
function aims(){const a=S.mode=='top'?alive():[],p=mate();if(S.mode=='top'&&M.ally)a.push(M.ally);return p&&p.md=='top'?[...a,...p.men]:a}
function skyAims(){const a=S.mode=='fly'&&!S.fly.down?[{x:S.fly.x,y:S.fly.y,vx:S.fly.vx,vy:S.fly.vy,sky:1}]:[],p=mate();if(p&&p.md=='fly'&&p.fly)a.push({...p.fly,sky:1});return a}

// noc we dwóch: gdy atak dotyczy któregoś obozu i obaj są gotowi, host odlicza i zaczyna
function nightCheck(){const p=N.peer,due=G&&G.raidNow||p&&p.cp&&p.cp[3];if(!N.host||!p||!due||!p.rd||!ready()){N.night=0;return}if(!N.night){N.night=9;return}if(--N.night>1){say('Nocny atak za '+N.night+'.',40);return}
 N.night=0;const c=p.cp||[0,0,0,0,1],i=Math.max(Date.now()%1e9,N.mi+1),o={goal:'raid',biome:'jungle',day:clamp(Math.max(G.day,c[4]),1,99),seed:Math.random()*1e8|0,pal:Math.min(8,G.pal+c[0]),tr:Math.min(8,G.traps+c[1]),tw:G.up.tower||c[2]?1:0,fr:frontStr()};N.mi=i;N.mis={i,o};startNight(o,i);netSend()}
function netTick(){if(!N.on)return;if(S.mode=='camp'){if(S.tick%50==0)nightCheck();else if(!N.host&&N.peer&&N.peer.cp&&N.peer.cp[5]&&S.tick%50==25)say('Nocny atak! Zaraz ruszacie.',60)}if(S.tick%(S.mode=='camp'?20:5)==0)netSend();if(!N.peer)return;
 if(performance.now()-N.peer.at>20000)return netLost();
 const p=mate();if(!p||!M)return;const go=(o,k)=>{const x=o.x,y=o.y;o.x=lerp(o.x,o.tx,k);o.y=lerp(o.y,o.ty,k);return hyp(o.x-x,o.y-y)>.15};
 for(const m of p.men){go(m,.25);if(m.mv)m.ph++}if(p.fly)go(p.fly,.25);if(p.jeep)go(p.jeep,.25);if(guest()&&M.ally&&M.ally.tx!==undefined){M.ally.x=lerp(M.ally.x,M.ally.tx,.3);M.ally.y=M.mid+Math.sin(M.ally.x/36)*3+3}
 if(p.fi&&S.tick%9==0&&(p.md=='top'||p.md=='fly'))for(const m of p.md=='fly'&&p.fly?[{x:p.fly.x,y:p.fly.y,dx:Math.cos(p.fly.a),dy:Math.sin(p.fly.a)}]:p.men)S.sh.push({x:m.x+m.dx*8,y:m.y-6+m.dy*6,vx:m.dx*4,vy:m.dy*4,l:30,o:1,cos:1});
 if(guest()){for(const e of M.foes)if(e.tx!==undefined){e.mv=go(e,.25);if(e.mv)e.ph++}for(const t of M.trucks)if(t.tx!==undefined)go(t,.25)}
 else if(S.mode!='top'&&S.mode!='fly')worldTick();
 if(S.mode!='top'&&(M.plate||M.siren||M.masts))coopState()}
// host skończył, kolega jeszcze walczy: świat musi biec dalej
function coWait(){const p=mate();if(!p||!N.host||p.md=='camp')return false;if(S.mode!='wait'){S.mode='wait';S.fly=S.heli=S.pow=S.go=null;S.h=0;S.act=0;$('clock').textContent='';hint('Kolega jeszcze walczy. Patrzysz jego oczami.')}return true}
function waitTick(){if(S.raid){raidTick();if(!S.raid||S.mode!='wait')return}if(M.ally&&!guest())allyTick();shots();S.nades=S.nades.filter(nadeStep);boomTick();if(!coWait())return S.raid&&S.raid.co?raidDone():home();follow(.1)}
