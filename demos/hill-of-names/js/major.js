// Major: wrogi dowódca z nazwiskiem i pamięcią. Patrzy, jak walczycie, i wydaje rozkazy przeciw waszemu nawykowi.
// Zmienicie styl: odwoła rozkaz. Spotkacie go w polu: może zginąć albo uciec z blizną i wrócić.
const MAJN=['Mróz','Siwy','Kostka','Grabarz','Szpak','Zegar','Kulawy','Ćwiek'];
// litera rozkazu jest też literą nawyku: v strzelanie, r granaty, d cisza, a latanie, n noc, m pojazdy
const ORD={v:{n:'Kamizelki',o:'Ludzie w kamizelkach, dwa trafienia na każdego.',w:'Za dużo strzelacie.',c:'Granaty, cisza albo kule przebijające.',q:'Słychać was z drugiego brzegu rzeki.'},
 r:{n:'Rozproszyć się',o:'Piechota ucieka spod granatów.',w:'Lubicie granaty.',c:'Karabin albo dwa granaty naraz.',q:'Znowu granaty? Nauczyłem ich biegać.'},
 d:{n:'Psy i podwójne warty',o:'W bunkrach kamera i strażnik więcej, na mapie więcej psów.',w:'Wchodzicie po cichu.',c:'Zgaś prąd dźwignią albo wejdź z hukiem.',q:'Duchy, co? Dlatego kupiłem psy.'},
 a:{n:'Zasłona ogniowa',o:'Trzy działa więcej, biją częściej.',w:'Lądujecie mi na głowie.',c:'Skok ze spadochronem albo uderzenie w obronę nieba.',q:'Lubicie latać. Ja lubię kaczki.'},
 n:{n:'Łowcy z latarkami',o:'Po zmroku łowcy chodzą dwa razy częściej, z psami.',w:'Chodzicie nocą.',c:'Wracajcie przed zmrokiem.',q:'Noc jest moja.'},
 m:{n:'Miny na drogach',o:'Miny leżą na drodze i przy celu.',w:'Rozbijacie się wozami.',c:'Jedź polem. Pieszo minę można wykopać: to granat.',q:'Wasza droga do domu ma dziury.'}};
const ORDK='vrdanm',majNew=(i,d=1)=>({i,scar:0,or:'',gone:0,met:0,fell:0,from:d}),habNew=()=>({v:0,r:0,d:0,a:0,n:0,m:0}),majName=(m=G.maj)=>'Major '+MAJN[m.i%MAJN.length];
// majora w terenie widać rano; w kwaterze siedzi zawsze, gdy żyje
const majOut=()=>!!G.maj&&!G.maj.gone&&G.mout==G.day,mjOf=o=>o&&o.mj?{i:o.mj/10|0,scar:o.mj%10-1}:null;
// nawyki: liczy je sama walka. killBy mówi, czym teraz zabijacie
let killBy='v';const tly=(k,n=1)=>{if(S.o&&S.o.fr&&!S.raid){S.tl=S.tl||{};S.tl[k]=(S.tl[k]||0)+n}},HABW={v:1,r:1.5,d:2.2,a:2,n:1.6,m:1.4};
const killKind=()=>killBy!='v'?killBy:S.mode=='fly'?'a':S.ride?'m':gun().noi<100?'d':'v';
function habits(){if(!S.tl||!G.maj)return;const T=S.tl,sum=ORDK.split('').reduce((a,k)=>a+(T[k]||0)*HABW[k],0);if(sum<5)return;for(const k of ORDK)G.hab[k]=r2(G.hab[k]*.5+(T[k]||0)*HABW[k]/sum*.5)}
function majorTurn(news){const m=G.maj,H=G.hab;if(m.gone){if(--m.gone)return;news.push(m.dead?`${majName()} znów wydaje rozkazy. W płaszczu nikogo nie było.`:majName()+' wrócił na front. Z blizną i w złym humorze.');m.dead=0;return}
 for(const k of m.or)if(H[k]<.2){m.or=m.or.replace(k,'');news.push(`Przechwycone: ${majName()} odwołuje rozkaz „${ORD[k].n}". Zgubił trop.`)}
 const best=[...ORDK].sort((a,b)=>H[b]-H[a]).find(k=>!m.or.includes(k));if(G.day>2&&best&&H[best]>=.3){const max=G.day>5?2:1;if(m.or.length>=max)m.or=H[m.or[0]]<H[best]?m.or.slice(1):m.or;if(m.or.length<max){m.or+=best;news.push(`Przechwycone: ${majName()} wydał rozkaz „${ORD[best].n}". ${ORD[best].w}`);chron(`${majName()} poznał wasz styl: ${ORD[best].n.toLowerCase()}.`)}}
 if(G.day>3&&G.mout!=G.day-1&&rng(G.seed+G.day*389)()<.38){G.mout=G.day;news.push(majName()+' jest dziś w terenie, przy celu.')}}
function majorResult(news){const m=G.maj;if(!m||!S.o.fr||!S.o.mj||S.o.goal=='hq')return;const N1=MAJN[(S.o.mj/10|0)%MAJN.length];
 if(S.mseen&&S.co!='g')m.met++;if(S.mdead){G.res.part+=2;if(S.co=='g'){news.push(`Major ${N1} padł. Dzielicie się jego skrzynią.`);return}for(const k of PILK)G.front[k]=Math.max(0,G.front[k]-1);chron(`Major ${N1} padł w polu. Ciała nie znaleziono.`);news.push(`Major ${N1} padł. Rozkazy poszły do pieca, cały front słabnie o jeden.`);Object.assign(m,{dead:1,fell:1,scar:m.scar+1,gone:4,or:''})}
 else if(S.mhurt&&S.co!='g'){m.scar++;m.gone=2;chron(`Major ${N1} uciekł ranny. Zapamiętał was.`);news.push(`Major ${N1} uciekł ranny. Wróci z blizną.`)}}
// --- w polu: major stoi przy celu z obstawą
function setupMajor(o){const q=mjOf(o);if(!q||o.goal=='hq'||!M.bs[0])return;qr=rng(o.seed+6);const b=M.bs[0],p=free2(b.x+48+(qr()-.5)*120,clamp(b.base+56+qr()*20,60,MH-40)),e=M.newFoe(p.x,p.y);Object.assign(e,{mj:1,g:0,dog:0,sn:0,v:0,hp:10+q.scar*3,id:M.nid++,ni:q.i,sc:q.scar});e.hp0=e.hp;M.foes.push(e);guards(p,3,60)}
const majSay=(e,t,n=190)=>{say(`Major ${MAJN[(S.o.mj/10|0)%MAJN.length]}: „${t}"`,n)};
function majTaunt(e){if(!S.o.mj)return;if(S.mseen)return;S.mseen=1;const o=S.o.or||'';majSay(e,(S.o.mj%10)>1?'Pamiętam was. Mam po was bliznę.':o?ORD[o[0]].q:'Więc tak wyglądacie z bliska.');beep('sawtooth',160,90,.7,.09)}
function majorTick(e,d,t,H){if(d<190&&!S.mseen){majTaunt(e);ev('mjs')}
 if(!e.run&&e.hp<=e.hp0*.45){e.run=1;S.mhurt=1;ev('mjh');majSay(e,'Jeszcze się policzymy!');puff(e.x,e.y-6,['#ddddcc','#aaaaaa','#ffffff'],40,2.4)}
 if(e.run){const ox=e.x;if(S.tick%9==0)puff(e.x,e.y-6,['#ccccbb','#999988'],4,1);e.dx=1;e.dy=0;step(e,1,0,1.2);if(Math.abs(e.x-ox)<.3)step(e,0,(S.tick>>6)%2?1:-1,1.3);if(e.x>MW-24){M.foes=M.foes.filter(q=>q!=e);M.kd.add(e.id);ev('mjx',e.id);say('Major uciekł. Wróci.',170)}return}
 if(d<H.see+40){e.dx=(t.x-e.x)/d;e.dy=(t.y-e.y)/d;if(d>95)step(e,e.dx,e.dy,.55);else if(d<60)step(e,-e.dx,-e.dy,.5);else step(e,-e.dy*((S.tick>>7)%2?1:-1),e.dx*((S.tick>>7)%2?1:-1),.45);
  if(--e.cd<=0){e.n=(e.n||0)+1;if(e.n%9==0&&d>60){e.cd=80;etoss(e.x,e.y,t.x,t.y)}else{e.cd=e.n%3?7:Math.round(H.wait*.8);eshot({x:e.x,y:e.y-6,vx:e.dx*(H.speed+.2)+(Math.random()-.5)*H.spread,vy:e.dy*(H.speed+.2)+(Math.random()-.5)*H.spread,l:64,o:0})}}}}
function majorDown(){S.mdead=1;S.mhurt=0;S.shake=14;say(`Major ${MAJN[(S.o.mj/10|0)%MAJN.length]} pada! Zostaje płaszcz.`,200);sfx.turn()}
// rozkaz „rozproszyć się": odskakują od miejsca, gdzie spadnie granat
function dodge(e){const n=S.nades.find(n=>n.o&&hyp(n.x1-e.x,n.y1-e.y)<48);if(!n)return false;const h=hyp(e.x-n.x1,e.y-n.y1)||1;step(e,(e.x-n.x1)/h||1,(e.y-n.y1)/h,.68);return true}
// rozkaz „miny na drogach"
function layMines(o){const r=rng(o.seed+77),g=M.bs[0],gx=g.x+48;M.mines=[];const add=(x,y)=>{if(!solid(x,y)&&!inWater(x,y)&&!inWater(x-20,y)&&!inWater(x+20,y)&&!M.mines.some(q=>hyp(q.x-x,q.y-y)<26))M.mines.push({x,y})};for(let i=0;i<14;i++){const x=280+(gx-400)*(i+r()*.8)/14;add(x,M.mid+Math.sin(x/36)*3+3+(r()-.5)*12)}for(let i=0;i<9;i++){const a=r()*6.3,d=90+r()*90;add(gx+Math.cos(a)*d,g.base+Math.sin(a)*d*.7)}M.mines.forEach((q,i)=>q.id=i)}
function mineTick(L){if(!M.mines)return'';const j=S.ride;if(j)for(const q of[...M.mines])if(hyp(q.x-j.x,q.y-j.y)<14){M.mines.splice(M.mines.indexOf(q),1);ev('rm','mines',q.id);boom(q.x,q.y,false);jeepHit(j.tk?7:4);say('Mina! Majora robota.',110);break}
 if(j||S.tower)return'';const[d,q]=nearest(M.mines,L.x,L.y);if(d>16)return'';if(work('mine'+q.id,has(S.men,'saper')?14:40)){M.mines.splice(M.mines.indexOf(q),1);ev('rm','mines',q.id);gain('grenade',1,q.x,q.y)}return'Akcja: wykop minę'}
const mineSprite=(x,y)=>{R(X,x-5,y-2,11,5,'rgba(0,10,0,.45)');R(X,x-4,y-4,9,5,'#3a3f34');R(X,x-4,y-4,9,1,'#7c856c');R(X,x-1,y-6,3,2,'#1c1f18');if(S.tick%50<12)R(X,x,y-6,1,1,'#ff4422')};
const MAJC={h:'#1c1420',l:'#ffcc44',b:'#7a1f34',d:'#2a1420',s:'#e0b08a'};
// --- portret: czapka, epolety, blizny. Twarz ta sama od pierwszego meldunku
const majFaces={};
function majPic(m){const k=m.i+'.'+m.scar;if(majFaces[k])return majFaces[k];const r=rng(7100+m.i*37),dk='#a87450',sk='#d8a47c',hr=['#d8d4c8','#8a8a90','#2a1c14','#5a3018'][r()*4|0];X.save();X.setTransform(1,0,0,1,0,0);R(X,0,0,48,48,'#2a1018');for(let i=0;i<48;i+=4)R(X,0,i,48,1,'#341620');
 const w=11+r()*3,ch=39+r()*3;poly('#7a1f34',[2,48,9,39,39,39,46,48]);poly('#551222',[2,48,9,39,15,42,14,48]);for(const x of[5,36])R(X,x,41,8,3,'#ffcc44');R(X,21,41,6,7,'#1c1420');poly(dk,[18,32,30,32,31,42,17,42]);poly(sk,[24-w,16,24+w,16,24+w-1,30,29,ch,19,ch,24-w+1,30]);poly(dk,[28,16,24+w,16,24+w-1,30,29,ch,27,ch-2,31,28]);
 for(const s of[-1,1]){limb(X,24+s*9-(s<0?0:0),21+(s<0?0:0),24+s*3,23,2,hr);R(X,24+s*6-2,25,4,2,'#eeeedd');R(X,24+s*6-1,25,2,2,'#1c2a44')}poly(dk,[24,24,27,32,22,32]);R(X,20,ch-6,9,1,'#5a2418');const q=r()*3|0;if(q==0){R(X,17,ch-10,6,2,hr);R(X,25,ch-10,6,2,hr)}else if(q==1)poly(hr,[20,ch-3,28,ch-3,26,ch+3,22,ch+3]);else{R(X,26,23,8,1,'#c8a040');R(X,26,29,8,1,'#c8a040');R(X,26,23,1,7,'#c8a040');R(X,33,23,1,7,'#c8a040');limb(X,33,30,36,42,1,'#c8a040')}
 poly('#1c1420',[24-w-4,14,24-w-1,6,24,2,24+w+1,6,24+w+4,14]);R(X,24-w-2,13,w*2+4,3,'#7a1f34');poly('#0c080e',[24-w-1,16,24+w+1,16,24+w-2,19,24-w+2,19]);R(X,22,6,5,5,'#ffcc44');R(X,23,7,3,3,'#a83020');
 for(let i=0;i<Math.min(3,m.scar);i++){const a=[[14,20,19,33],[30,30,36,26],[21,34,27,38]][i];limb(X,...a,1,'#8a2a24');for(let j=0;j<3;j++)R(X,lerp(a[0],a[2],(j+.5)/3)-1,lerp(a[1],a[3],(j+.5)/3),3,1,'#8a2a24')}
 const[c,g]=mk(48,48);g.drawImage(cv,0,0,48,48,0,0,48,48);X.restore();return majFaces[k]=c.toDataURL()}
const majLine=()=>{const m=G.maj;if(!m||m.dead)return'';const L=[...(G.front.r?m.or:'')].map(k=>ORD[k].n.toLowerCase());return(majOut()?` <b>${majName()} jest dziś przy celu.</b>`:'')+(L.length?` Rozkazy majora: ${L.join(' i ')}.`:'')};
function majCard(){const m=G.maj;if(!m||G.day<3)return'';if(m.dead)return`<h3>Major</h3><p>Padł, ale ciała nikt nie widział. Rozkazów brak.</p>`;return`<div class="maj"><img src="${majPic(m)}" alt=""><span><b>${majName()}</b><small>${m.gone?'W szpitalu. Rozkazy zostały.':majOut()?'Dziś w terenie, przy celu.':m.scar?'Ma po was '+(m.scar>1?'blizny':'bliznę')+'.':'Czyta meldunki o was.'}</small></span></div>${m.or?[...m.or].map(k=>`<section><b>${ORD[k].n}</b><small>${ORD[k].o} Rada: ${ORD[k].c}</small></section>`).join('')+(G.front.r?'':'<p>Łączność leży, więc te rozkazy nikogo nie dochodzą.</p>'):'<p>Bez rozkazów. Jeszcze nie poznał waszego stylu.</p>'}`}
