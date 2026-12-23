// Krąg: menu bez napisów. Kamera stoi na środku obozu, kursor przy krawędzi ją obraca, a każda rzecz dookoła to pozycja menu.
// Wskazana rzecz świeci i dostaje dymek. Te same pozycje są w dokumencie jako przyciski: dla klawiszy, pada i czytnika ekranu.
const PN={y:0,v:0,mx:0,px:-1,py:0,to:null,over:'',sub:'',sel:'',kb:0,far:0,drag:null,ms:12,C:null,tip:'',w:0,h:0};
// kąt, wysokość dymku, numery w obrazie; kolejność w tablicy to kolejność w kręgu
const HOT={new:{at:'flag',z:236,ids:[50]},set:{at:'set',z:142,ids:[51]},build:{at:'planks',z:158,ids:[43,45,46,47,48,57]},work:{at:'bench',z:128,ids:[41]},stock:{at:'stock',z:88,ids:[52]},gun:{at:'rack',z:140,ids:[40]},kase:{at:'guest',z:186,ids:[53]},raid:{at:'siren',z:164,ids:[54]},
 men:{az:0,z:128,ids:[20,21,22,23,24,25,26,27]},fire:{az:0,z:92,ids:[3]},hill:{at:'book',z:96,ids:[49]},war:{at:'easel',z:152,ids:[55]},go:{at:'heli',z:236,ids:[42]},net:{at:'rset',z:128,ids:[44]},how:{at:'sign',z:182,ids:[56]}};
const hotAz=k=>HOT[k].at?YP[HOT[k].at][0]*RAD:0,hotOf={};for(const k in HOT)for(const i of HOT[k].ids)hotOf[i]=k;
const ringLive=()=>G&&!G.over,ringRoot=()=>S.look=='menu'&&!MN.hold,ringOn=()=>S.mode=='camp'&&!Cine.on&&(!S.look&&!(G&&G.over)||ringRoot())&&!ringPg();
// otwarta strona: kamera ustawia swoją rzecz obok tekstu
const PGHOT={set:'set',how:'how',ask:'new',duo:'net'},ringPg=()=>S.look=='menu'?PGHOT[MN.pg]||'':!S.look&&G&&!G.over?campTab:'';
const ringWant=()=>{if(MN.hold&&S.look=='menu')return CAMS.hold;const k=ringPg();if(!S.look&&G&&(G.over||k=='hill'))return CAMS.hill;if(!k)return[...RC,100];const a=hotAz(k),q=k=='go'||k=='build'?120:k=='men'?90:50;return[RC[0]+Math.sin(a)*q,RC[1]+Math.cos(a)*q,RC[2]-8,100]};
// kto istnieje w tej chwili i co mówi dymek
const hotName={new:'Nowa kampania',set:'Ustawienia',build:'Budowa',work:'Warsztat',stock:'Zapasy',gun:'Zbrojownia',kase:'Sprawa na rano',raid:'Alarm!',men:'Oddział',fire:'Ognisko',hill:'Zeszyt',war:'Mapa frontu',go:'Wyprawa',net:'Gra we dwóch',how:'Jak grać'};
const ringKeys=()=>Object.keys(HOT).filter(k=>ringLive()?k!='kase'&&k!='raid'||k=='raid'&&G.raidNow||k=='kase'&&G.kase&&!G.raidNow:['new','set','net','how'].includes(k)||k=='hill'&&G);
const canDo=b=>RECIPES.filter(r=>!!r.build==b&&canMake(r)).length;
const hurtN=()=>G.men.filter(m=>m.hp<maxHp(m)).length;
const YBUILD={43:'tower',45:'hospital',46:'kitchen',47:'pal',57:'radio'};
function hotText(k,sub){const n=ringLive();
 if(!n){if(k=='hill'&&G)return['Wzgórze','Krzyże i kronika tej kampanii.'];if(['set','how'].includes(k));else if(k=='net')return[hotName.net,'Najpierw armia, potem klucz dla kolegi.'];else return[G?'Nowa kampania':'Zacznij kampanię','Wybierz armię i ruszaj.']}
 if(k=='men'&&sub!==''){const m=G.men[sub];if(m)return[m.n,`${RANK[rank(m)][0].toUpperCase()+RANK[rank(m)].slice(1)}, ${m.tr}. ${m.hp<maxHp(m)?'Ranny, trzeba go opatrzyć.':m.rest?'Odpoczywa.':+sub?'Gotowy.':'Prowadzi oddział.'}`.replace('Ranny, trzeba go',fem(m.n)?'Ranna, trzeba ją':'Ranny, trzeba go').replace('Gotowy',fem(m.n)?'Gotowa':'Gotowy')]}
 if(k=='build'&&YBUILD[sub]){const r=RECIPES.find(r=>r.id==YBUILD[sub]);if(r)return[r.name,YBUILD[sub]=='pal'?`Odcinki: ${G.pal}/8.`:r.note]}
 const q=n?G.offers.length:0;return[hotName[k],({new:()=>'Inna armia, wszystko od zera.',set:()=>'Dźwięk, piksele, wygładzanie, mysz.',how:()=>coarse()?'Dotyk i pierwszy dzień.':'Klawisze, mysz, pierwszy dzień.',net:()=>N.peer?'Kolega jest połączony.':'Klucz łączy dwa oddziały.',build:()=>canDo(true)?`Możecie postawić: ${canDo(true)}.`:'Brakuje materiału.',work:()=>canDo(false)?`Możecie zrobić: ${canDo(false)}.`:'Brakuje materiału.',stock:()=>stockHtml(),gun:()=>`${gunName(G.arms.cur)}. Części i nowa broń.`,kase:()=>G.kase.r?'Załatwione.':'Ktoś czeka na decyzję.',raid:()=>'Wróg pod obozem. Do broni!',men:()=>`${menOf(G.men.length)[0].toUpperCase()+menOf(G.men.length).slice(1)}${hurtN()?', ranni: '+hurtN():''}.`,fire:()=>'Usiądź z nimi i pogadaj.',hill:()=>`Kronika i krzyże: ${G.dead.length}.`,war:()=>'Gdzie wróg jest silny, a gdzie słaby.',go:()=>`${q} ${odm(q,'cel czeka','cele czekają','celów czeka')}. ${G.heli>0?`Kadłub ${G.heli}/5.`:'Śmigłowiec rozbity, idziecie pieszo.'}`})[k]()]}
// wykrzyknik nad rzeczą, która naprawdę czeka
const hotAsk=k=>ringLive()&&(k=='raid'||k=='kase'&&!G.kase.r||k=='men'&&(G.men.some(promoDue)||hurtN()&&G.items.bandage>0));
function hotGo(k,f,sub=''){if(!k)return;wake();if(!ringLive()){if(k=='set'||k=='how')return menuPage(k,'',f);if(k=='net')return menuPage('duo','',f);if(k=='hill'&&G)return menuGo(()=>toCamp());return menuArmy(0)}
 if(k=='raid')return startRaid();if(k=='new')return menuAsk('ask');if(k=='set'||k=='how')return menuAsk(k);if(k=='fire'){PN.y=0;PN.to=null}if(k=='fire'||k=='gun'||k=='war')return campLook(k);campOpen(k=='stock'?'work':k,f);
 if(k=='men'&&sub!==''){const e=document.querySelectorAll('#p-men .man')[sub],q=$('pane');if(e&&q)q.scrollTop=e.offsetTop-q.offsetTop-6}}
// --- przyciski ukryte pod obrazem
const NID={go:'tab-go',men:'tab-men',work:'tab-work',build:'tab-build',hill:'tab-hill',net:'tab-net',kase:'tab-kase',raid:'craid',fire:'view-fire',gun:'view-gun',war:'view-war'},MID={new:'m-new',set:'m-set',how:'m-how',net:'m-duo',hill:'m-hill'};
const ringNav=()=>`<nav class="hots" aria-label="${ringLive()?'Obóz':'Menu'}">${ringKeys().map(k=>{const[n,t]=hotText(k,'');return`<button id="${ringLive()?NID[k]||'ho-'+k:MID[k]}" data-h="${k}">${n}${k=='stock'?'':`<small>${t}</small>`}</button>`}).join('')}</nav>`;
const ringBtns=()=>[...document.querySelectorAll((S.look=='menu'?'#start':'#camp')+' .hots button')];
function ringAim(k){PN.sel=k;PN.kb=1;PN.to=hotAz(k);PN.mx=0}
function ringStep(d){const L=ringBtns();if(!L.length)return;let i=PN.kb?L.findIndex(b=>b.dataset.h==PN.sel):-1;const off=b=>Math.abs(wrapA(hotAz(b.dataset.h)-PN.y));if(i<0){i=0;L.forEach((b,j)=>{if(off(b)<off(L[i])-1e-6)i=j})}else i=(i+d+L.length)%L.length;ringAim(L[i].dataset.h);L[i].focus({preventScroll:true});beep('triangle',300,300,.03,.06)}
// --- co jest pod kursorem; małe rzeczy łapią z zapasem kilku punktów
function ringHit(x,y){x|=0;y|=0;if(!PN.C||x<0||y<0||x>319||y>199)return null;const s=HI.s,at=(a,b)=>a<0||b<0||a>319||b>199?0:s[b*320+a],ok=i=>{const k=hotOf[i];return k&&k!='fire'?{k,sub:k=='men'?i-20:YBUILD[i]?i:''}:null},f=Math.abs(wrapA(PN.y))<1&&hyp((x-CP.fx)/(46*CP.fs),(y-CP.fy)/(62*CP.fs))<1,e=ok(at(x,y));if(e&&(e.k!='men'||!f))return e;if(f)return ringLive()||!G?{k:'fire',sub:''}:null;
 for(const r of[3,6])for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1],[.7,.7],[-.7,.7],[.7,-.7],[-.7,-.7]]){const q=ok(at(Math.round(x+a*r),Math.round(y+b*r)));if(q)return q}
 return y<CP.hy&&y>CP.hy-40&&Math.abs(x-CP.hx)<70&&at(x,y)==0&&G?{k:'hill',sub:''}:null}
function ringTick(){const hold=MN.hold&&S.look=='menu',w=ringWant(),k=calm?1:.034;if(!MN.cam)MN.cam=[...w];MN.cam=MN.cam.map((v,i)=>lerp(v,w[i],k));if(hold){PN.y=PN.v=0;ringTip();return}
 const p=ringPg();if(p||G&&G.over&&!S.look){const a=!p||p=='hill'?0:hotAz(p)+(S.look=='menu'?-.25:.31),d=wrapA(a-PN.y);PN.y+=calm?d:d*.075;PN.v=0;PN.to=null}
 else if(PN.to!=null){const d=wrapA(PN.to-PN.y);PN.v=calm?d:clamp(d*.09,-.05,.05);PN.y+=PN.v;if(Math.abs(d)<.004)PN.to=null}
 else if(!PN.drag){const q=clamp((Math.abs(PN.mx)-.44)/.5,0,1),v=Math.sign(PN.mx)*q**1.3*.03*(PN.over?.5:1);PN.v=Math.abs(PN.v)>Math.abs(v)?lerp(PN.v,v,.07):lerp(PN.v,v,.12);if(Math.abs(PN.v)<.0002)PN.v=0;PN.y+=PN.v}
 PN.far+=Math.abs(PN.v);PN.y=wrapA(PN.y);if(PN.far>2.4&&S.tick%25==0){const h=document.querySelector('#camp>.mkeys');if(h)h.remove()}
 // na dotyku mówi rzecz stojąca na środku
 let o=null;if(ringOn()){if(PN.kb)o={k:PN.sel,sub:''};else if(PN.px>=0)o=ringHit(PN.px,PN.py);else if(coarse()&&Math.abs(PN.v)<.012){let b=.3;for(const q of ringKeys()){const d=Math.abs(wrapA(hotAz(q)-PN.y));if(d<b){b=d;o={k:q,sub:''}}}}}
 if(o&&!ringLive()&&!ringKeys().includes(o.k)&&['kase','raid'].includes(o.k))o=null;PN.over=o?o.k:'';PN.sub=o?o.sub:'';ringTip();
 const E=$('camp'),a=Math.abs(PN.y)>.75;if(E&&E.classList.contains('aside')!=a)E.classList.toggle('aside',a);if(ringOn()&&!PN.kb)cv.style.cursor=PN.over?'pointer':''}
// świeci to, na co patrzysz: jaśniejsze punkty i złoty obrys
function ringLit(B){const k=PN.over;if(!k||!HOT[k])return;const ids=k=='men'&&PN.sub!==''?[20+ +PN.sub]:k=='build'&&PN.sub?[+PN.sub]:HOT[k].ids,m=new Uint8Array(256),{p,s}=B;for(const i of ids)m[i]=1;for(let i=0;i<64000;i++)if(m[s[i]]){const c=p[i];p[i]=(c+((0xffffff-(c&0xffffff))>>>2&0x1f3f3f)|0xff000000)>>>0}for(const i of ids)g3edge(B,i,'#ffcc55')}
function hotXY(k,sub){const C=PN.C;let p;if(k=='men'&&sub!==''){const a=YSEAT[sub];p=[LAKE[0]+Math.cos(a)*122,LAKE[1]+Math.sin(a)*122,112]}else if(k=='men'||k=='fire')p=[LAKE[0],LAKE[1],HOT[k].z];else if(k=='build'&&sub){const n={43:'tower',45:'hosp',46:'kitchen',57:'radio'}[sub];p=n?[...yardXY(n),{43:300,45:190,46:200,57:320}[sub]]:null}else p=[...yardXY(HOT[k].at),HOT[k].z];if(!p)return{x:PN.px,y:PN.py-8,z:9};return g3at(HI,C,p)}
// dymek: imię rzeczy i jedno zdanie, ogonek zawsze celuje w rzecz
function ringTip(){const E=$('tip'),k=PN.over;if(!k||!PN.C){if(!E.hidden){E.hidden=true;PN.tip=''}return}const t=hotText(k,PN.sub),h=`<b>${t[0]}</b><span>${t[1]}</span>`;if(PN.tip!=h){E.innerHTML=PN.tip=h;E.hidden=false;const r=$('ring').getBoundingClientRect(),q=E.getBoundingClientRect(),c=320/(r.width||1);PN.w=q.width*c;PN.h=q.height*c}
 let q=hotXY(k,PN.sub);if(k=='hill'&&PN.px>=0&&!PN.kb&&HI.s[(PN.py|0)*320+(PN.px|0)]!=49&&PN.py<CP.hy)q={x:CP.hx,y:CP.hy-44,z:9};if(q.z<20&&q.z!=9){E.style.visibility='hidden';return}E.style.visibility='';const x=clamp(q.x,PN.w/2+3,317-PN.w/2),y=clamp(q.y-6,PN.h+7,190);E.style.left=x/3.2+'%';E.style.top=y/2+'%';E.style.setProperty('--t',clamp(50+(q.x-x)/PN.w*100,7,93)+'%')}
// znaki na obrazie: strzałki przy krawędziach i wykrzykniki
function ringMarks(){if(!ringOn()||Cine.on)return;const T=S.tick,ask=ringKeys().filter(hotAsk);let L=0,R1=0;for(const k of ask){const q=hotXY(k,''),d=wrapA(hotAz(k)-PN.y);if(Math.abs(d)>.46)d<0?L=1:R1=1;else if(k!=PN.over&&q.z>20){const x=Math.round(q.x),y=Math.round(clamp(q.y-10,14,180)+(calm?0:Math.sin(T/9)*1.5));R(X,x-3,y-9,6,13,'#05071c');R(X,x-1,y-8,3,7,'#ffc040');R(X,x-1,y+1,3,2,'#ffc040')}}
 for(const[s,a]of[[-1,L],[1,R1]]){const on=PN.v*s>.002,b=a&&T%50<32,x0=s<0?6:313,c=on?'#ffffff':b?'#ffc040':'#8a90c4',n=calm||!on&&!b?0:(T>>3)%2;for(let i=-1;i<6;i++){const h=Math.min(5,i)+1;R(X,x0-s*(i-n)-(s<0?1:0),100-h-1,2,h*2+3,'#05071c')}for(let i=0;i<5;i++)R(X,x0-s*(i-n),100-i,1,i*2+1,c)}}
// mysz: przy krawędzi okna obrót, w środku spokój
addEventListener('pointermove',e=>{if(S.mode!='camp'||e.pointerType!='mouse')return;const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;if(!e.movementX&&!e.movementY&&PN.kb)return;PN.kb=0;PN.to=ringPg()?PN.to:null;const inY=y>=-.02&&y<=1.02;PN.mx=inY&&ringOn()?clamp(x*2-1,-1,1):0;const on=e.target==cv&&x>=0&&x<=1&&y>=0&&y<=1;PN.px=on?x*320:-1;PN.py=y*200});
document.documentElement.addEventListener('pointerleave',()=>{PN.mx=0;PN.px=-1});addEventListener('blur',()=>{PN.mx=0});
// klik i dotyk: palec przeciąga kamerę, stuknięcie wybiera
function ringDown(e,x,y){wake();if(S.look=='menu'&&MN.hold)return menuPress();if(MN.fade)return;if(ringPg())return S.look=='menu'?menuBack():campOpen('');if(!ringOn())return;if(e.pointerType!='mouse'){PN.kb=0;PN.to=null;PN.v=0;PN.drag={x:e.clientX,m:0,px:x,py:y};try{cv.setPointerCapture(e.pointerId)}catch(q){}return}if(e.button)return;const h=ringHit(x,y);if(h){PN.sel=h.k;PN.kb=0;hotGo(h.k,0,h.sub)}}
cv.addEventListener('pointermove',e=>{const d=PN.drag;if(!d)return;const r=cv.getBoundingClientRect(),dx=(e.clientX-d.x)/r.width;d.x=e.clientX;d.m+=Math.abs(dx)*r.width;PN.v=-dx*1.25;PN.y=wrapA(PN.y+PN.v);PN.far+=Math.abs(PN.v)});
for(const n of['pointerup','pointercancel'])cv.addEventListener(n,()=>{const d=PN.drag;PN.drag=null;if(d&&d.m<9&&n=='pointerup'){PN.v=0;const h=ringHit(d.px,d.py);if(h)hotGo(h.k,0,h.sub)}});
document.addEventListener('focusin',e=>{const b=e.target.closest&&e.target.closest('.hots button');if(b&&!PN.kb&&b.matches(':focus-visible')&&ringOn()&&!coarse())ringAim(b.dataset.h)});
// --- obóz: bez niczego otwartego to sam krąg
function campTick(){ringTick();MN.t+=calm?60:1;if(MN.fl>0)MN.fl--;if(!calm&&MN.t%50==0&&Math.random()<.07&&!G.over){MN.fl=14;MN.fx=30+Math.random()*260;MN.boom=70+Math.random()*50|0}if(MN.boom>0&&--MN.boom==0)noise(2.2,.12,130)}
function campDraw(){sceneDraw();X.drawImage(MN.back,0,0);if(!S.look){lensCut();ringMarks()}if(S.tick<14&&!calm&&!S.look)menuFade(1-S.tick/14)}
// skąd zaczyna kamera: z tytułu zjeżdża znad jeziora, po misji z góry
const campCam=was=>{if(was!='menu')MN.cam=[-20,-1150,430,46];Object.assign(PN,{y:0,v:0,mx:0,to:null,kb:0,over:'',drag:null});MN.im=0};
