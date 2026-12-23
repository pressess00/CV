// G: kampania (zapisywana). S: bieżąca scena.
const K={l:0,r:0,u:0,d:0,f:0,a:0,g:0,b:0,q:0};let S={mode:'camp',tick:0,men:[],fx:[],fl:[],sh:[],nades:[],shake:0},G=null;
const KEYSAVE='boothill93';
// nowi przychodzą z kraju wybranej armii; gdy zabraknie imion, dołącza ochotnik z innego
const newMan=nm=>{const used=[...(G?G.men:[]),...(G?G.dead.slice(-20):[])].map(m=>m.n),own=id=>ARMY[id].names.length>1?ARMY[id].names:NAMES;let id=armyId(),f=own(id).filter(n=>!used.includes(n));if(!f.length){id=pick(Object.keys(ARMY));f=own(id).filter(n=>!used.includes(n));if(!f.length)f=own(id)}const n=nm||pick(f),A=ARMY[id],tr=pick(Object.keys(TRAIT)),fl=FATE?quirkRoll(n+(G?G.gen:'')):'',man={n,tr,fl,pk:[],pals:{},bio:[],from:A.towns.length>1?'z miasta '+pick(A.towns):pick(TOWN),job:pick(JOB).replace(/^(\S+ł)(?= )/,(q)=>gw(n,q,q+'a')),wait:pick(WAIT),dream:pick(DREAM),hp:3,armor:0,runs:0,kills:0,rest:false,x:0,y:0,dx:1,dy:0,ph:0,mv:0,inv:0};man.hp=maxHp(man);bio(man,gw(n,'Przyszedł ','Przyszła ')+man.from+'.');return kinTry(man)};
function newGame(id=armyId()){const old=G?G.dead:[],gen=(G&&G.gen||0)+(!G||G.day>1||old.length?1:0)||1;G=null;for(const k in looks)delete looks[k];for(const k in faces)delete faces[k];G={v:1,army:id,seed:Math.random()*1e9|0,day:1,res:{wood:2,scrap:2,herb:2,cloth:2,food:6,part:1},arms:armsNew(),sec:0,items:{bandage:1,grenade:2},men:[],dead:old,heli:4,plans:0,axe:false,fed:false,news:'',over:'',up:{},pal:0,traps:0,raidIn:3,raidNow:false,letters:[],gen,...warNew(old,id)};
 // wzgórze pamięta: polegli z dawnych kampanii dają złom na start
 G.res.scrap+=Math.min(6,old.length/3|0);for(let i=0;i<3;i++)G.men.push(newMan());G.news='Radio milczy. Zbierz trzy plany i zniszcz kwaterę. Każda misja osłabia jeden filar frontu.';offers();save()}
function save(){try{localStorage.setItem(KEYSAVE,JSON.stringify(G))}catch(e){}}
function load(){try{const g=JSON.parse(localStorage.getItem(KEYSAVE));if(g&&g.v==1&&Array.isArray(g.men)){G=Object.assign({army:'pl',up:{},pal:0,traps:0,raidIn:3,raidNow:false,letters:[],gen:1,...warNew(g.dead||[],g.army||'pl')},g);armsLoad(G);G.men=G.men.map(m=>{const q=m.tr?m:{...newMan(),...m};q.pk=q.pk||[];q.pals=q.pals||{};q.bio=q.bio||[];if(q.fl===undefined)q.fl=FATE?quirkRoll(q.n):'';return q})}}catch(e){}}
// pola wojny, której dawne zapisy jeszcze nie znały
const warNew=(old,id)=>({front:frontNew(),plan:'s',block:0,maj:majNew(old.length%MAJN.length),hab:habNew(),log:[],later:[],mercy:0,kase:null,kseen:[],tale:taleNew(old,id)});
function offers(){const r=rng(G.seed+G.day*101),b=Object.keys(BI).filter(k=>!BI[k].sec),one=goal=>({goal,biome:pick(b,r),day:G.day,seed:r()*1e8|0});
 // sabotaż zawsze; reszta losowana bez powtórek
 const pool=['rescue','supply','convoy',...QUESTS],take=()=>one(pool.splice(r()*pool.length|0,1)[0]);G.offers=[one('sabotage'),take(),take(),take()];if(G.day==2&&!G.offers.some(o=>o.goal=='armor'))G.offers[3]=one('armor');if(G.men.length<4&&!G.offers.some(o=>o.goal=='rescue'))G.offers[1]=one('rescue');if(G.tale.need&&!G.tale.page&&!G.offers.some(o=>o.goal=='cave'))G.offers[2]=one('cave');if(G.up.radio)G.offers.push(take());if(G.plans>=PLANS)G.offers.unshift(one('hq'))}
const lead=()=>S.men.find(m=>m.hp>0), alive=()=>S.men.filter(m=>m.hp>0);
let sayT=0;function say(s,t=150){$('msg').textContent=s;sayT=t}
let hintS='';function hint(s){if(s!=hintS)$('hint').textContent=hintS=s}
const hearts=m=>S.mode!='camp'&&m.hp>0&&m.fl=='bolu'?' ???':[...Array(maxHp(m))].map((_,i)=>`<u class="${(S.mode!='camp'&&m.fl=='hipo'&&m.hp>0?1:m.hp)<=i?'no':''}"></u>`).join('')+(m.armor?'<u class="ar"></u>':'');
function hud(){const L=lead();$('men').innerHTML=S.men.map(m=>m.hp>0?`<b class="${m==L?'on':''}">${m.n}${hearts(m)}</b>`:isDown(m)?`<b class="dn">${m.n} ${gw(m.n,'ranny','ranna')}</b>`:`<s>${m.n}</s>`).join('');
 {const p=mate();$('pal').textContent=p?'Kolega: '+(p.men.map(m=>m.n+' '+m.hp).join(', ')||'poza polem'):''}
 $('bag').innerHTML=Object.keys(ITEM).map(k=>`<span title="${ITEM[k]}">${ic(k)}${G.items[k]}</span>`).join('')+packHtml()+Object.keys(RES).filter(k=>S.bag[k]).map(k=>`<span title="${RES[k]}">${ic(k)}${S.bag[k]}</span>`).join('')}
const puff=(x,y,c,n=8,v=1.6)=>{for(let i=0;i<n;i++)S.fx.push({x,y,vx:(Math.random()-.5)*v*2,vy:-Math.random()*v*1.4,c:c[i%c.length],l:16+Math.random()*16})};
const BLOOD=['#cc2222','#ee5544','#881111'],FIRE=['#ffee88','#ff8800','#cc3311','#444433'];
function gain(k,n,x,y){if(k in ITEM)G.items[k]+=n;else if(!(n=stow(k,n)))return hud();for(let i=0;i<Math.min(n,4);i++)S.fl.push({x:x-4+i*8-(n-1)*4,y,k,l:50});sfx.pick();hud()}
function hurt(m,x,y,how='kula',n=1){if(m.inv>0||m.hp<=0)return;if(S.ride&&(how=='pies'||how=='kula'))return;if(how=='kula'&&m.tr=='szczęściarz'&&Math.random()<.25||how.startsWith('wybuch')&&m.scar=='ucho'&&Math.random()<.5){m.inv=20;sfx.clang();return}curse(m);m.inv=m.fl=='bolu'?110:50;puff(x,y-10,m.armor?['#ddeeff','#99aabb']:BLOOD);if(m.armor){m.armor=0;sfx.clang()}else{m.hp-=n;sfx.hit()}
 if(m.hp<=0&&perk(m,'uparty')&&!m.up){m.up=1;m.hp=1;m.inv=90;say(m.n+' wstaje. Jeszcze nie dziś.',130)}if(m.hp<=0){m.hp=0;if(S.tower&&S.tower.man==m)S.tower=null;if(S.mode=='top'&&(alive().length||helper()))fall(m,x,y,how);else die(m,x,y,how)}hud()}
function useBandage(m){m=m||alive().filter(m=>m.hp<maxHp(m)).sort((a,b)=>a.hp-b.hp)[0];if(!m||m.hp>=maxHp(m)||m.hp<=0)return false;if(!G.items.bandage){say('Brak opatrunków.',60);return false}G.items.bandage--;m.hp=Math.min(maxHp(m),m.hp+(has(S.mode=='camp'?G.men:S.men,'medyk')?2:1));sfx.craft();return true}
function startMission(o,mi=0){campLook('');if(o.goal=='hill')return startHill(o,mi);const men=G.men.filter(m=>!m.rest);men.forEach(m=>m.up=0);makeMap(o);men.forEach((m,i)=>Object.assign(m,{x:20-i*3,y:M.mid+(i%2?8:-8)*(i>0),dx:1,dy:0,inv:0,mv:0}));
 S={mode:'top',tick:0,t:0,h:0,men,bag:{},trail:[],cam:{x:0,y:0},go:null,cd:0,sh:[],fx:[],fl:[],nades:[],shake:0,light:DAYLEN,won:false,end:0,bomb:-1,heli:null,act:0,o,night:0,mi,co:mi?(N.host?'h':'g'):'',wx:''};
 $('camp').hidden=true;$('hud').hidden=$('ctl').hidden=false;$('main').className='';
 if(G.heli>0&&o.goal!='armor'){S.mode='fly';S.h=1;S.fly={x:40,y:M.mid+(guest()?44:0),vx:1.5,vy:0,a:0,fuel:120*50,cd:0,down:0}}
 S.brief='Operacja '+opName(o)+'. '+briefing(o);if(QUESTS.includes(o.goal)||COOPS.includes(o.goal))setupQuest(o);if(o.mj)setupMajor(o);placeMeet(o);if(o.fr&&FATE){if(hasQ('hipo'))G.items.bandage++;if(G.late==G.day){S.light-=2500;G.late=0}}if(o.goal=='chase'||!['escort','recon'].includes(o.goal)&&(o.seed%3!=1||G.day==1))S.jeep=placeJeep();if(tankGoal(o)){S.jeep=placeTank();if(o.goal=='armor'){S.men.forEach(m=>{m.x=S.jeep.x;m.y=S.jeep.y});board()}}snapCam();say(S.brief,260);hud();scrollTo(0,0)}
// nocny atak na obóz: bronią się wszyscy, także ci, którzy odpoczywali
function startRaid(seed,c){campLook('');makeRaid(seed,c);const men=G.men;men.forEach((m,i)=>Object.assign(m,{x:480+[0,-24,24,-44,44,0][i%6],y:350+(i%2)*10,dx:0,dy:1,inv:0,mv:0}));men.forEach(m=>m.up=0);const n=Math.round((7+G.day*2)*(G.up.tower?.75:1)*raidCut({fr:frontStr()})*(G.dog?.88:1)*(G.watch?.75:1));
 S={mode:'top',raid:{left:n,cd:120,end:0},tick:0,t:0,h:0,men,bag:{},trail:[],cam:{x:0,y:0},go:null,cd:0,sh:[],fx:[],fl:[],nades:[],shake:0,light:-2,warn:1,won:false,end:0,bomb:-1,heli:null,act:0,o:M.o,night:0,wx:''};
 $('camp').hidden=true;$('hud').hidden=$('ctl').hidden=false;$('main').className='';snapCam();say('Nocny atak! Broń magazynu.',220);hud();scrollTo(0,0)}
// we dwóch: obaj bronią jednego obozu, palisady i miny się sumują
function startNight(o,mi){startRaid(o.seed,o);S.mi=mi;S.co=N.host?'h':'g';S.raid.co=1;M.store.hp=30;S.raid.left=Math.round((8+o.day*2)*1.6*(o.tw?.75:1)*raidCut(o));if(guest())S.men.forEach(m=>m.x+=50);say('Nocny atak! Bronicie obozu razem.',220)}
function raidDone(held=!!M.store){const q=S.raid;if(q.hill)return hillEnd();if(q.co){if(N.host)ev('raid',held?1:0);else if(!held&&S.mi)burnt();G.pal=Math.min(G.pal,M.walls.length);G.traps=Math.min(G.traps,M.traps.length)}
 for(const w of[...(S.wounded||[])])rise(w,1);for(const k in S.bag)G.res[k]+=S.bag[k];S.bag={};G.men=G.men.filter(m=>m.hp>0);G.news+=q.co?' Atak odparty we dwóch.':' Atak odparty.';
 if(q.co&&!G.raidNow&&G.men.length){G.res.food+=2;G.res.scrap+=2;G.news+=' Kolega dzieli się zapasami.';save();return toCamp()}nightfall()}
function burnt(){for(const k in G.res)if(k!='part')G.res[k]=G.res[k]>>1;G.news+=' Magazyn spłonął, przepadła połowa zapasów.'}
function raidTick(){const q=S.raid;if(guest())return; // fale, groby i wynik liczy host
 if(q.left>0&&--q.cd<=0){q.cd=Math.max(70,150-G.day*8);const a=Math.random()*6.3;for(let i=0;i<Math.min(q.left,1+(Math.random()*3|0));i++){q.left--;const e=M.newFoe(clamp(480+Math.cos(a)*250+i*14,12,MW-12),clamp(320+Math.sin(a)*190+i*8,30,MH-12));e.hunt=1;e.id=M.nid++;M.foes.push(e)}}
 for(const t of[...M.traps])if(M.foes.some(e=>hyp(e.x-t.x,e.y-t.y)<11)){M.traps.splice(M.traps.indexOf(t),1);if(!q.co)G.traps=M.traps.length;boom(t.x,t.y,false)}
 for(const e of M.foes){const w=M.walls.find(w=>Math.abs(w.x-e.x)<22&&Math.abs(w.y-e.y)<13);if(w){w.hp-=.04;if(w.hp<=0){M.walls.splice(M.walls.indexOf(w),1);if(!q.co)G.pal=M.walls.length;puff(w.x,w.y,['#aa7733','#774411'],18)}}
  if(M.store&&hyp(e.x-M.store.x,e.y-M.store.y)<46&&S.tick%25==0){M.store.hp--;puff(M.store.x,M.store.y-10,FIRE,5);if(M.store.hp<=0){const s=M.store;M.store=null;if(s.graves){G.news+=' Groby zaorane.';say('Groby zaorane...',150)}else{burnt();say('Magazyn płonie!',150)}sfx.boom();S.shake=30;puff(s.x,s.y-8,FIRE,50,4)}}}
 if(S.tick%25==0)$('clock').textContent='Wrogów '+(q.left+M.foes.length)+(M.store?(M.store.graves?', groby ':', magazyn ')+M.store.hp:'');
 if(!q.left&&M.foes.length&&(q.late=(q.late||0)+1)>3000){M.foes=[];G.news+=' Reszta uciekła o świcie.'}
 if(!q.left&&!M.foes.length&&++q.end==1)say('Odparci. Świta.',150);if(q.end>150)raidDone()}
// powrót do obozu: łup, noc, głód, wieści
function home(){if(S.wounded&&S.wounded.length)bleedOut('zostawiony');if(coWait())return;if(S.won)tutorialEnd();if(N.host)N.mis=null;const live=alive(),won=S.won;for(const k in S.bag)G.res[k]+=S.bag[k];if(S.homeAir)for(const k in S.hold||{})G.res[k]+=S.hold[k];live.forEach(m=>{m.runs++;m.inv=0});if(live.length>1)bond(live);if(S.newPal)G.palNew=S.newPal;G.men=G.men.filter(m=>m.hp>0);
 const news=[];
 if(won){if(S.o.goal=='sabotage'&&S.alt)news.push('Radiostacja spłonęła razem z planami.');else if(S.o.goal=='sabotage'){G.plans++;news.push('Masz plan. Razem '+Math.min(G.plans,PLANS)+' z '+PLANS+'.')}
  if(S.o.goal=='rescue'){const m=newMan();G.men.push(m);news.push(m.n+' dołącza do oddziału.')}
  if(S.o.goal=='supply'){news.push(S.alt?'Skład płonął do rana.':'Skrzynia pełna. Magazyn rośnie.')}
  if(S.o.goal=='convoy'){G.res.scrap+=5;G.items.grenade+=2;news.push('Konwój spalony. Złom i granaty nasze.')}
  if(S.o.goal=='hq'){if(S.co=='g'&&G.plans<PLANS){G.res.scrap+=6;G.plans++;news.push('Kwatera hosta padła. Dostajesz złom i plan do swojej.')}else G.over='win'}}
 else news.push(S.o.goal=='hill'?'Groby zaorane.':'Cel nie wykonany.');if(won){questReward(S.o.goal,news);coopReward(S.o.goal,news);const q=S.o.sec|0;if(q){G.res.part+=q;G.res.scrap+=q*2;news.push(q>1?'Z Popieliska: dwie części broni i złom.':'Z bagien: część broni i złom.')}}dayNews(news);frontResult(news);majorResult(news);if(FATE)habits();vetNews(news);if(won&&S.o.goal=='cave'&&S.o.fr&&!G.tale.page){G.tale.page=1;news.push('Między mapami leżała wyrwana kartka z zeszytu.')}
 G.news=news.join(' ');if(G.over)return nightfall();
 if(--G.raidIn<=0&&G.men.length){G.raidNow=true;save();if(N.on&&N.peer){G.news+=' Nocny atak! Kolega biegnie na pomoc.';return toCamp()}return startRaid()}
 nightfall()}
function nightfall(){const news=[G.news];
 G.men.forEach(m=>{if(m.rest){if(!m.grief&&m.fl!='lunatyk')m.hp=Math.min(maxHp(m),m.hp+(G.up.hospital?2:1));m.rest=false}});
 if(!G.fed){let hungry=0,free=has(G.men,'kucharz')?2:0;G.men.forEach((m,i)=>{if(free>0||G.up.kitchen&&i%2){free--;return}if(G.res.food>0)G.res.food--;else{hungry++;if(m.hp>1)m.hp--}});if(hungry)news.push('Głodni: '+hungry+'. Głód odbiera siły.')}
 G.fed=false;G.day++;if(G.raidNow){G.raidNow=false;G.raidIn=3}else if(G.raidIn==1&&!G.over)news.push('Uwaga: dziś w nocy atak na obóz!');
 if(G.men.length&&G.men.length<3&&G.day%2==0){const m=newMan();G.men.push(m);news.push('Przyszedł ochotnik: '+m.n+'.')}
 if(!G.men.length)G.over='lose';vetNight();if(!G.over){enemyTurn(news);meetNight(news);for(const m of G.men)if(m.fl=='lunatyk'&&FATE&&Math.random()<.4){const k=pick(['scrap','cloth','herb','wood','food']);G.res[k]+=2;news.push(`${m.n} wraca rano w cudzych butach. W kieszeniach: ${RES[k].toLowerCase()}.`)}}
 G.news=news.join(' ');offers();save();toCamp()}
function campSet(){const was=S.look;campLook('');campTab='';campCam(was);for(const k in K)K[k]=0;CP.foc=0;S={mode:'camp',tick:0,men:G?G.men:[],fx:[],fl:[],sh:[],nades:[],shake:0,bag:{}};M=null;$('hud').hidden=$('ctl').hidden=true;$('camp').hidden=false;$('main').className='incamp';$('clock').textContent='';say('',1);hint('')}
function toCamp(){campSet();if(!G)return campLook('menu');drawCampUI();campScenes()}
// po powrocie: finał, klęska albo pożegnanie poległego
function campScenes(){if(!G)return;const seen=G.seenDead||0,D=G.dead;if(G.over){if(!G.endShown){G.endShown=1;G.seenDead=D.length;save();Cine.play(G.over=='win'?G.tale.end=='imie'?'peace':'win':'lose',G.over=='win'?G.men.map(m=>m.n).join(', '):D.length)}return}
 if(D.length>seen){G.seenDead=D.length;save();Cine.play('death',D[D.length-1].n,G.letters[0]||'')}}
