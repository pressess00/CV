// Pętla 50 Hz (PAL) i sterowanie.
let paused=false;
function tick(){S.tick++;if(PH.on&&S.tick%8==0)phoneTick();if(MS.lock&&(!firstP()||Cine.on))letGo();netTick();wxTick();if(M&&['top','fly','jump','wait'].includes(S.mode))jetTick();if(!S.scr)tutorial();if(sayT>0&&--sayT==0)$('msg').textContent='';if(S.shake>0)S.shake--;
 S.fx=S.fx.filter(f=>{f.x+=f.vx;f.y+=f.vy;f.vy+=.12;return--f.l>0});S.fl=S.fl.filter(f=>--f.l>0);
 if(S.scr){scrTick();if(co()&&S.mode=='top'){if(!guest())worldTick();shots();S.nades=S.nades.filter(nadeStep)}return}
 if(S.mode=='camp'&&S.look)({gun:smithTick,fire:fireTick,army:armyTick,menu:menuTick,war(){}})[S.look]();if(S.mode=='camp'&&G&&S.look!='menu'){campPad();if(S.mode=='camp'&&!S.look)campTick()}if(S.mode=='camp'&&!S.look&&S.tick>24)taleCheck();
 if(['top','fly','emb'].includes(S.mode))v3Tick();else if(S.mode!='jump')C3=null;
 if(S.mode=='top')topTick();else if(S.mode=='jump')jumpTick();else if(S.mode=='emb')embTick();else if(S.mode=='cave')caveTick();else if(S.mode=='boat')boatTick();else if(S.mode=='side')sideTick();else if(S.mode=='fly')flyTick();else if(S.mode=='lift')liftTick();else if(S.mode=='wait')waitTick();
 else if(S.mode=='in'){S.t+=1/(calm?30:140);if(S.t>=1){S.t=1;S.mode='side';if(!AB.I.seen){AB.I.seen=1;say(SITS[AB.I.sit]||(AB==M.bs[0]&&S.o.goal==AB.kind?'Cel na górze.':AB.kind=='hangar'?'Hangar. Części na górze.':'Magazyn. Skrzynia na górze.'),AB.I.sit?200:150)}}}
 else if(S.mode=='out'){S.t-=1/(calm?30:110);if(S.t<=0){S.t=0;S.mode='top';if(S.won&&!S.told){S.told=1;say(S.heli&&S.heli.ok?'Cel wykonany. Do śmigłowca!':'Cel wykonany. Na zachód!',200)}}}}
function draw(){LN.cut=0;const pop=S.scr&&S.scr.k!='ask';X.setTransform(1,0,0,1,0,0);if(S.shake&&!calm&&OPT.shk)X.translate((S.tick%2?1:-1)*(S.shake>>3),S.tick%3-1);
 if(pop)scrDraw();else if(S.mode=='camp'){if(!S.look)campDraw();else({gun:smithDraw,fire:fireDraw,army:armyDraw,war:warDraw,menu:menuDraw})[S.look]()}else if(S.mode=='side'){side();quirkView()}else if(S.mode=='cave'){caveDraw();quirkView()}else if(S.mode=='boat'){boatDraw();quirkView()}else if(S.mode=='jump'||C3)world3();else world(S.mode=='in'||S.mode=='out'?S.t:0);if(!pop&&S.mode!='camp'){lensCut();if(!Cine.on)bubble()}if(S.mode=='top'&&!S.scr&&!Cine.on){if(!S.raid&&!leadQ('zapomina'))sunDial();if(!S.ride&&!S.tower)ammoBar(8,190);if(S.ride&&S.ride.tk)tankHud(8,186)}if(S.mode=='side'&&!S.scr)ammoBar(8,190);if(MS.on&&!firstP()&&S.mode!='camp'&&(S.mode!='side'||S.scr||sideSpot(MS.x,MS.y))&&!(S.scr&&S.scr.k!='map')){const x=Math.round(MS.x),y=Math.round(MS.y),c=MS.r?'#ff5533':'#ffffff';for(const[a,b,w,h]of[[-7,0,4,1],[4,0,4,1],[0,-7,1,4],[0,4,1,4]]){R(X,x+a,y+b+1,w,h,'#000022');R(X,x+a,y+b,w,h,c)}}}
let last=0,acc=0;function frame(t){acc=Math.min(acc+t-last,120);last=t;let n=0;gamepad();if(Cine.on&&gpPrev.f)Cine.end();while(acc>=20){if(Cine.on)Cine.tick();else if(!paused||S.mi)tick();else S.idle=1;acc-=20;n=1}if(n){Cine.on?Cine.draw():draw();lens();Mod.update(paused&&!Cine.on?null:score())}requestAnimationFrame(frame)}
const KEY={ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r',ArrowUp:'u',KeyW:'u',ArrowDown:'d',KeyS:'d',Space:'f',ControlLeft:'f',KeyE:'a',Enter:'a',KeyG:'g',KeyB:'b',KeyQ:'q',Digit1:'w0',Digit2:'w1',Digit3:'w2',KeyX:'w'};
const reloadKey=e=>{if(e.code!='KeyR'||e.repeat||!['top','side','cave'].includes(S.mode)||S.scr||S.ride)return false;reload();return true};
// strzałki obracają widok z pierwszej osoby, mysz przejmuje go po ruchu
const firstP=()=>S.tower||S.mode=='cave'||S.scr&&S.scr.k=='zg';
const wake=()=>{try{ac=ac||new(window.AudioContext||webkitAudioContext)();ac.resume()}catch(e){}};
addEventListener('keydown',e=>{if(e.code=='KeyF'&&!e.repeat&&e.target.tagName!='INPUT'&&!e.ctrlKey&&!e.metaKey){full();return}if(S.mode=='camp')return campKey(e);if(S.scr&&scrKey(e))return;if(e.code=='KeyM'&&!e.repeat&&M&&M.known&&['top','side'].includes(S.mode)){S.scr?closeScr():openMap();return}if(e.code=='KeyP'&&!e.repeat){pauseGame();return}if(firstP()&&['Minus','Equal','NumpadSubtract','NumpadAdd'].includes(e.code)){mouseSpeed(/Minus|Subtract/.test(e.code)?-.1:.1);return}if(e.code=='KeyV'&&!e.repeat)return toggle3();if(reloadKey(e))return;const k=KEY[e.code];if((e.code=='ArrowLeft'||e.code=='ArrowRight')&&firstP())MS.on=0;if(!k||e.ctrlKey&&e.code!='ControlLeft'||e.metaKey)return;if(e.target.tagName=='BUTTON'){if(e.code=='Space'||e.code=='Enter')return}e.preventDefault();wake();if(!e.repeat)K[k]=1});
addEventListener('keyup',e=>{const k=KEY[e.code];if(k)K[k]=0});
addEventListener('blur',()=>{for(const k in K)K[k]=0;MS.l=MS.r=0});
// Mysz: lewy przycisk prowadzi, prawy strzela w celownik. Dotyk: stuknięcie prowadzi albo strzela.
const place=e=>{if(held()&&(document.pointerLockElement||e.type=='pointermove')){const a=e.movementX||0,b=e.movementY||0;if(document.pointerLockElement&&e.type=='pointermove'&&performance.now()>lockAt&&Math.abs(a)+Math.abs(b)<420){MS.dx+=a;MS.dy+=b}return}const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*320,y=(e.clientY-r.top)/r.height*200;if(!MS.out){MS.dx+=(x-MS.x)*r.width/320;MS.dy+=(y-MS.y)*r.width/320}MS.out=0;MS.x=x;MS.y=y};
// (skok o setki punktów to usterka przeglądarki, nie ręka)
// chwytanie myszy w pierwszej osobie; gdy przeglądarka odmówi, celownik zostaje pod kursorem
let lockT=0,lockAt=0,lockW=0;const held=()=>document.pointerLockElement||performance.now()<lockW,lockMouse=()=>{if(MS.lock||performance.now()<lockT||!cv.requestPointerLock)return;lockW=performance.now()+400;try{const p=cv.requestPointerLock();if(p&&p.catch)p.catch(()=>{})}catch(e){}},letGo=()=>{if(document.pointerLockElement)document.exitPointerLock()};
document.addEventListener('pointerlockchange',()=>{MS.lock=document.pointerLockElement==cv?1:0;lockAt=performance.now()+90;lockW=0;if(MS.lock)say('Mysz chwycona. Esc puszcza. Klawisze - i +: szybkość.',170);else{MS.l=MS.r=0;MS.out=1}MS.dx=MS.dy=0});document.addEventListener('pointerlockerror',()=>{lockT=performance.now()+1500;lockW=0});
// chwycona mysz: przyciski liczą się tylko z wciśnięcia i puszczenia
for(const[t,v]of[['mousedown',1],['mouseup',0]])addEventListener(t,e=>{if(held()&&(e.target==cv||!v)){if(e.button==0)MS.l=v;if(e.button==2)MS.r=v}});
cv.addEventListener('pointerleave',()=>MS.out=1);
try{MS.sp=clamp(+localStorage.mysz||1,.3,3)}catch(e){}
const mouseSpeed=d=>{MS.sp=clamp(Math.round((MS.sp+d)*10)/10,.3,3);try{localStorage.mysz=MS.sp}catch(e){}say('Mysz '+Math.round(MS.sp*100)+'%',60)};
function mouseGo(){if(S.tower||S.ride&&chase()||S.mode!='top')return;const{x,y}=mouseAt(),b=M.bs.find(b=>!b.done&&x>b.x&&x<b.x+BW&&y<b.base+6&&y>b.base-BD-BF);const L=lead(),g=b?{x:b.x+48,y:b.base+1}:{x,y};if(!L||S.ride){S.go=g;return}
 // trzymany przycisk nie liczy drogi od nowa w każdej klatce
 if(S.go&&(hyp(S.go.x-g.x,S.go.y-g.y)<4||S.go.w&&S.tick-S.rt<10))return;S.go=route(L,g.x,g.y)}
// dotknięcie paska z bronią zmienia broń
const onAmmo=()=>MS.x<62&&MS.y>164&&!S.scr&&!Cine.on&&(S.mode=='side'||S.mode=='top'&&!S.ride&&!S.tower);
cv.onpointerdown=e=>{wake();if(S.mode=='camp')return;place(e);if(onAmmo()){swapGun();e.stopImmediatePropagation();return}if(e.pointerType!='mouse'){if(S.scr){if(S.scr.k=='map')closeScr();else if(S.scr.k!='zg'){MS.on=1;MS.l=1}return}if(S.mode=='side')sideClick(MS.x,MS.y);if(S.mode!='top')return;const a=mouseAt();if(targets().some(q=>hyp(q.x-a.x,q.y-6-a.y)<14)){K.f=1;S.go=null}else mouseGo();return}};
const buttons=e=>{if(e.pointerType!='mouse'||S.mode=='camp'){MS.l=MS.r=0;return}MS.on=1;place(e);if(held()&&e.type=='pointermove')return;MS.l=e.buttons&1;MS.r=e.buttons&2?1:0};
cv.addEventListener('pointerdown',e=>{buttons(e);if(e.pointerType=='mouse'&&firstP()&&!paused)lockMouse();if(MS.l&&S.mode=='side'&&!S.scr&&sideClick(MS.x,MS.y))MS.l=0;if(MS.l&&S.mode=='top'&&!S.scr)mouseGo();if(e.button==1){e.preventDefault();K.g=1}});
cv.addEventListener('mousedown',e=>{if(S.scr&&S.scr.k=='pc')e.preventDefault()}); // klik w komputer nie zabiera kursora wyszukiwarce
addEventListener('pointermove',e=>{if(e.pointerType!='mouse'&&S.scr&&e.target==cv){if(S.scr.k!='zg'){place(e);MS.on=1}}else if(e.target==cv||MS.l||MS.r)buttons(e)});
addEventListener('pointerup',e=>{if(e.pointerType=='mouse'){MS.l=e.buttons&1?MS.l:0;MS.r=e.buttons&2?MS.r:0;if(e.button==1)K.g=0}else if(e.target==cv){K.f=0;MS.l=0}});
cv.oncontextmenu=e=>e.preventDefault();
// pełny ekran
const full=()=>{const w=$('main');if(document.fullscreenElement)document.exitFullscreen();else if(w.requestFullscreen)w.requestFullscreen().catch(()=>say('Przeglądarka odmówiła pełnego ekranu.',120))};
$('view3').onclick=e=>{toggle3();e.target.blur()};
$('full').onclick=e=>{full();e.target.blur()};
const pad=$('pad'),nub=pad.firstElementChild;
const steer=e=>{const r=pad.getBoundingClientRect(),x=e.clientX-r.left-70,y=e.clientY-r.top-70,h=hyp(x,y)||1,c=h>14;K.l=+(c&&x/h<-.4);K.r=+(c&&x/h>.4);K.u=+(c&&y/h<-.4);K.d=+(c&&y/h>.4);const q=Math.min(h,44)/h;nub.style.transform=`translate(${x*q}px,${y*q}px)`};
pad.onpointerdown=e=>{wake();pad.setPointerCapture(e.pointerId);steer(e)};pad.onpointermove=e=>{if(pad.hasPointerCapture(e.pointerId))steer(e)};
pad.onpointerup=pad.onpointercancel=()=>{K.l=K.r=K.u=K.d=0;nub.style.transform=''};
// krótkie stuknięcie trwa krócej niż klatka, więc klawisz trzyma się co najmniej 70 ms
document.querySelectorAll('[data-k]').forEach(b=>{const k=b.dataset.k;let t0=0,n=0;b.onpointerdown=e=>{wake();b.setPointerCapture(e.pointerId);K[k]=1;t0=performance.now();n++};
 b.onpointerup=b.onpointercancel=()=>{const m=n,w=70-(performance.now()-t0);if(w>0)setTimeout(()=>{if(m==n)K[k]=0},w);else K[k]=0};b.oncontextmenu=e=>e.preventDefault()});
$('snd').onclick=e=>{if(sound&&music)music=false;else if(sound)sound=false;else sound=music=true;wake();sndText();e.target.blur()};
const sndText=()=>$('snd').textContent=!sound?'Cisza':music?'Dźwięk':'Bez muzyki';
// gamepad: krzyżak lub gałka, A ogień, B skok, X akcja, Y granat, LB opatrunek, RB zmiana
const gpPrev={};function gamepad(){const p=navigator.getGamepads&&[...navigator.getGamepads()].find(p=>p);if(!p)return;const b=i=>!!(p.buttons[i]&&p.buttons[i].pressed),x=p.axes[0]||0,y=p.axes[1]||0,n={l:b(14)||x<-.4,r:b(15)||x>.4,u:b(12)||y<-.5||b(1),d:b(13)||y>.5,f:b(0),a:b(2),g:b(3),b:b(4),q:b(5),w:b(6)};for(const k in n)if(n[k]!=!!gpPrev[k]){gpPrev[k]=n[k];K[k]=+n[k]}}
phoneSet(phoneMq.matches);load();campSet();MN.hold=1;crtSet();campLook('menu');requestAnimationFrame(t=>{last=t;frame(t)});
// karta w tle: przeglądarka wstrzymuje obraz, więc w grze we dwóch zegar bije z Workera
try{const w=new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),100)'],{type:'text/javascript'})));let was=performance.now();w.onmessage=()=>{const t=performance.now();if(document.hidden&&N.on)for(let i=Math.min(50,(t-was)/20|0);i-->0;)tick();was=t}}catch(e){}
