// Telefon: wykrywa dotyk, rozciąga grę na cały ekran i kładzie przyciski na obrazie.
const PH={on:false,asked:0};
const coarse=()=>PH.on;
// ten sam komunikat dla klawiszy i dla palca
const tch=(a,b)=>PH.on?b:a;
function phoneSet(v){if(PH.on==v)return;PH.on=v;document.documentElement.classList.toggle('phone',v);phoneBar();if(typeof S=='undefined'||S.mode!='camp'||!$('main').classList.contains('incamp'))return;if(S.look=='menu')menuUI();else if(!S.look)drawCampUI()}
// palec jako główny wskaźnik znaczy telefon albo tablet; na laptopie z dotykiem decyduje to, czego gracz właśnie używa
const phoneMq=matchMedia('(pointer:coarse)');
phoneMq.addEventListener('change',e=>phoneSet(e.matches));
addEventListener('pointerdown',e=>{if(e.pointerType=='touch')phoneSet(true)},true);
// zgodę na pełny ekran daje dopiero oderwanie palca, nie samo dotknięcie
addEventListener('pointerup',e=>{if(PH.on&&e.pointerType!='mouse')phoneFull()},true);
addEventListener('pointermove',e=>{if(PH.on&&!phoneMq.matches&&e.pointerType=='mouse'&&hyp(e.movementX||0,e.movementY||0)>3)phoneSet(false)});
// pierwszy dotyk prosi o pełny ekran i poziomy układ; iPhone tego nie zna, więc gra i tak wypełnia całe okno
const canFull=()=>!!(document.fullscreenEnabled&&$('main').requestFullscreen);
function phoneFull(force){if(PH.asked>2&&!force||!canFull()||document.fullscreenElement)return;PH.asked++;$('main').requestFullscreen({navigationUI:'hide'}).then(()=>{try{screen.orientation.lock('landscape').catch(()=>{})}catch(e){}PH.asked=9;phoneBar()},()=>phoneBar())}
// klawisz pełnego ekranu widać tylko wtedy, gdy coś zmieni
const phoneBar=()=>{$('phfull').hidden=!PH.on||!canFull()||!!document.fullscreenElement};
document.addEventListener('fullscreenchange',phoneBar);
$('phfull').onclick=()=>phoneFull(1);
// małe klawisze: pauza, mapa, widok, dźwięk, przeładowanie
const pauseGame=()=>{if(S.mi)return say('We dwóch bez pauzy.',80);paused=!paused;if(paused)letGo();say(paused?'Pauza':'',paused?1e9:1)};
const PHCMD={pause:()=>pauseGame(),map:()=>{if(S.scr)scrBack();else if(M&&M.known&&['top','side'].includes(S.mode))openMap();else say('Mapy jeszcze nie macie.',90)},view:()=>toggle3(),snd:()=>$('snd').click(),rel:()=>{if(['top','side','cave'].includes(S.mode)&&!S.scr&&!S.ride)reload()}};
document.querySelectorAll('[data-c]').forEach(b=>b.addEventListener('click',()=>{wake();PHCMD[b.dataset.c]()}));
// przycisk mapy zamyka otwarty ekran
const phoneTick=()=>{const b=document.querySelector('[data-c=map]'),t=S.scr?'Wróć':'Mapa';if(b.textContent!=t)b.textContent=t};
// w jaskini i na wieży palec na obrazie rozgląda się jak mysz
let lookT=null;cv.addEventListener('pointerdown',e=>{if(e.pointerType!='mouse'&&S.mode!='camp'&&firstP()){lookT={id:e.pointerId,x:e.clientX,y:e.clientY};try{cv.setPointerCapture(e.pointerId)}catch(q){}}});
cv.addEventListener('pointermove',e=>{if(!lookT||e.pointerId!=lookT.id)return;if(!firstP()){lookT=null;return}MS.on=0;MS.dx+=(e.clientX-lookT.x)*1.9;MS.dy+=(e.clientY-lookT.y)*1.4;lookT.x=e.clientX;lookT.y=e.clientY;MS.tl=1});
for(const n of['pointerup','pointercancel'])cv.addEventListener(n,e=>{if(lookT&&e.pointerId==lookT.id)lookT=null});
