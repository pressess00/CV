// Pomocnicze: płótno, losowość, matematyka.
// Każde płótno żyje w pamięci procesora. Gra stale czyta i skleja małe obrazki, a odczyt z karty graficznej wstrzymuje klatkę nawet na sekundę.
const SOFT={willReadFrequently:true};
const $=i=>document.getElementById(i), cv=$("c");let X=cv.getContext("2d",SOFT); // X bywa podmieniane na małe płótno, patrz blit()
X.imageSmoothingEnabled=false;
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d',SOFT);g.imageSmoothingEnabled=false;return[c,g]};
const R=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x|0,y|0,w,h)};
const lerp=(a,b,t)=>a+(b-a)*t, clamp=(v,a,b)=>v<a?a:v>b?b:v, ease=t=>t*t*(3-2*t), hyp=Math.hypot;
const rng=s=>{s=(s*48271+11)%2147483647||1;return()=>(s=(s*16807)%2147483647)/2147483647};
const pick=(a,r=Math.random)=>a[r()*a.length|0];
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
function limb(g,x0,y0,x1,y1,w,c){g.fillStyle=c;const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0),1);for(let i=0;i<=n;i++)g.fillRect(Math.round(lerp(x0,x1,i/n)),Math.round(lerp(y0,y1,i/n)),w,w)}
// mysz w punktach ekranu gry 320x200
const MS={x:160,y:100,l:0,r:0,on:0,dx:0,dy:0,sp:1,lock:0,out:1}, mouseAt=()=>C3?under3(MS.x,MS.y):({x:S.cam.x+MS.x/zoom(),y:S.cam.y+MS.y/zoom()});
// Celownik w pierwszej osobie. Mysz chwycona: celownik na środku, a obraz idzie z ręką jeden do jednego.
// Mysz niechwycona: celownik jest dokładnie pod kursorem, obraz skręca dopiero przy brzegu.
// F: ogniskowa w punktach, F0: ogniskowa bez zbliżenia, z: patrzy przez przyrządy; zwraca obrót w radianach
const eye={x:160,y:100};
function eyeTick(F,F0,z,mx=160,my=100){let a=0,p=0;if(!MS.on||MS.lock||z){const ox=eye.x-mx,oy=eye.y-my,nx=Math.abs(ox)<1?0:ox*.5,ny=Math.abs(oy)<1?0:oy*.5;a=Math.atan(ox/F)-Math.atan(nx/F);p=Math.atan(oy/F)-Math.atan(ny/F);eye.x=mx+nx;eye.y=my+ny;
  if(MS.on||MS.tl){const k=.0027*MS.sp*F0/F;a+=MS.dx*k;p+=MS.dy*k;MS.tl=0;if(MS.on&&!MS.lock&&(MS.x<6||MS.x>314))a+=(MS.x<6?-.05:.05)*F0/F}}
 else{eye.x=MS.x;eye.y=MS.y;const q=(MS.x-mx)/160,v=(MS.y-my)/100;if(Math.abs(q)>.5)a=Math.sign(q)*((Math.abs(q)-.5)*2)**1.4*.075*MS.sp;if(Math.abs(v)>.65)p=Math.sign(v)*(Math.abs(v)-.65)*.05}
 MS.dx=MS.dy=0;return[a,p]}
function eyeCross(hot){const x=Math.round(eye.x),y=Math.round(eye.y),c=hot?'#ff4422':'#ffffff';for(const[a,b,w,h]of[[-8,0,5,1],[4,0,5,1],[0,-8,1,5],[0,4,1,5]]){R(X,x+a-1,y+b-1,w+2,h+2,'#000022')}for(const[a,b,w,h]of[[-8,0,5,1],[4,0,5,1],[0,-8,1,5],[0,4,1,5],[0,0,1,1]])R(X,x+a,y+b,w,h,c)}
const nearest=(list,x,y)=>{let b=null,d=1e9;for(const e of list){const h=hyp(e.x-x,e.y-y);if(h<d){d=h;b=e}}return[d,b]};
