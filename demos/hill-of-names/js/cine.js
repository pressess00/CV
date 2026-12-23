// Scenki z płaskich wielokątów, jak w Another World: mało kolorów, twarde krawędzie, duże plany.
// Gra stoi, dopóki scenka trwa. Spacja, Enter, Esc lub kliknięcie pomija.
function poly(c,pts,dx=0,dy=0,s=1){ // wypełnianie liniami, bez wygładzania
 const P=[];for(let i=0;i<pts.length;i+=2)P.push([pts[i]*s+dx,pts[i+1]*s+dy]);let y0=1e9,y1=-1e9;for(const p of P){y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1])}
 X.fillStyle=c;for(let y=Math.max(-200,Math.round(y0));y<Math.min(200,Math.round(y1));y++){const xs=[],m=y+.5;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>m)!=(b[1]>m))xs.push(a[0]+(m-a[1])/(b[1]-a[1])*(b[0]-a[0]))}
  xs.sort((a,b)=>a-b);for(let i=0;i+1<xs.length;i+=2){const l=Math.round(xs[i]),r=Math.round(xs[i+1]);if(r>l)X.fillRect(l,y,r-l,1)}}}
const circle=(c,x,y,r,n=18)=>poly(c,[...Array(n)].flatMap((_,i)=>[x+Math.cos(i/n*6.2832)*r,y+Math.sin(i/n*6.2832)*r]));
const bands=(cols,y0,y1)=>{const h=(y1-y0)/cols.length;cols.forEach((c,i)=>R(X,0,y0+i*h,320,Math.ceil(h),c))};
// grzbiet wzgórz jako jeden wielokąt, przewijany w poziomie
function ridge(c,y,amp,off,seed,step=34){const r=rng(seed),h=[...Array(16)].map(()=>r()*amp),pts=[];const o=off%step,k=Math.floor(off/step);for(let i=-1;i*step-o<360;i++)pts.push(i*step-o,y-h[((i+k)%16+16)%16]);pts.push(360,201,-40,201);poly(c,pts)}
function palm(c,x,y,h,sway){poly(c,[x-3,y,x+4,y,x+1+sway,y-h,x-2+sway,y-h]);for(let a=0;a<6;a++){const an=a/6*5-4.1,l=h*.42,tx=x+sway+Math.cos(an)*l,ty=y-h+Math.sin(an)*l*.6+l*.35,mx=x+sway+Math.cos(an)*l*.55,my=y-h+Math.sin(an)*l*.6-4;poly(c,[x+sway,y-h-2,mx,my,tx,ty,mx,my+7,x+sway,y-h+3])}}
// żołnierz z kilku wielokątów; s: skala, w: faza kroku
function trooper(x,y,s,w,body,edge){const a=Math.sin(w),b=Math.cos(w);const P=(c,p)=>poly(c,p,x,y,s);
 P(body,[-3,-16,2,-16,4+a*7,-8,8+a*9,0,4+a*9,0,1+a*5,-7,-2,-11]);P(body,[-3,-16,2,-16,-2-a*7,-8,-4-a*9,0,-8-a*9,0,-6-a*6,-8,-4,-12]);
 P(body,[-5,-31+b,5,-32+b,6,-17,-5,-15]);P(body,[-9,-29+b,-5,-30+b,-4,-18,-9,-19]);P(body,[-2,-33+b,4,-33+b,5,-38+b,-1,-40+b]);P(body,[-4,-37+b,0,-42+b,6,-40+b,9,-36+b,-3,-35+b]);
 P(body,[3,-27+b,17,-24+b,18,-22+b,3,-23+b]);P(edge,[4,-31+b,6,-30+b,7,-18,5,-18]);P(edge,[2,-41+b,6,-40+b,8,-37+b,3,-38+b])}
// śmigłowiec z nosem w lewo; w scence lotu w prawo rysuje go lustro
function heliPoly(x,y,s,t,body,edge,glass){const P=(c,p)=>poly(c,p,x,y,s);
 P(body,[-34,-6,-20,-16,10,-16,26,-6,70,-4,72,0,26,4,14,12,-22,12,-34,4]);P(body,[64,-4,74,-22,80,-22,76,2]);P(glass,[-32,-4,-20,-13,-10,-13,-10,0,-32,2]);P(edge,[-20,-16,10,-16,26,-6,22,-6,8,-13,-20,-13]);
 P(body,[-4,-22,2,-22,2,-16,-4,-16]);P(body,[-28,18,24,18,28,15,30,17,25,21,-28,21]);P(body,[-18,12,-15,12,-17,19,-20,19]);P(body,[10,12,13,12,15,19,12,19]);
 const q=Math.abs(Math.cos(t*.9))*70+6;P(edge,[-q,-24,q,-24,q,-22,-q,-22]);const a=t*1.3,c=Math.cos(a)*14,d=Math.sin(a)*14;P(edge,[77-c,-10-d,79-c,-10-d,77+c,-8+d,75+c,-8+d])}
const moon=(x,y)=>{circle('#334477',x,y,27);circle('#ddeedd',x,y,21);circle('#bbccbb',x-7,y-4,5);circle('#bbccbb',x+6,y+7,3)};
const crossAt=(x,y,s,c='#eeeedd')=>{poly(c,[-1.5,0,1.5,0,1.5,-18,-1.5,-18],x,y,s);poly(c,[-6,-14,6,-14,6,-11,-6,-11],x,y,s)};
const helmet=(x,y,s,a)=>{const c=Math.cos(a),d=Math.sin(a),r=p=>{const o=[];for(let i=0;i<p.length;i+=2)o.push(p[i]*c-p[i+1]*d,p[i]*d+p[i+1]*c);return o};poly('#667733',r([-10,2,-8,-6,-2,-10,5,-9,9,-4,11,2]),x,y,s);poly('#99aa55',r([-6,-5,-2,-8,4,-7,1,-6]),x,y,s);poly('#44551f',r([-13,2,14,2,14,4,-13,4]),x,y,s)};

// każda scenka: długość w klatkach, rysunek f(klatka), napisy [od której klatki, tekst]
const SCENES={
 intro:()=>({len:620,song:'intro',text:[[20,`Rok ${G?yearOf():1993}. Radio milczy od trzech dni.`],[230,'Zostało was trzech. I jeden śmigłowiec.'],[440,'Wzgórze pamięta każde imię.']],
  f(t){const pan=ease(clamp((t-240)/200,0,1));bands(['#000022','#001133','#112244','#223355','#334466','#556677'],0,170);moon(250-t*.03,44+pan*18);const r=rng(2);for(let i=0;i<60;i++){const x=r()*320,y=r()*90;if((t/9+i|0)%7)R(X,x,y,1,1,'#8899cc')}
   ridge('#223344',140+pan*26,44,t*.08,5,42);ridge('#152a2e',158+pan*22,30,t*.18,9,30);
   if(t<430){for(let i=0;i<6;i++)palm('#0a1a14',(i*67-t*.5+400)%390-30,196+pan*20,70+i%3*18,Math.sin(t/40+i)*3);poly('#06120c',[0,176,90,168,190,180,320,170,320,200,0,200]);
    for(let i=0;i<3;i++)trooper(-30+t*.55-i*38,184+(i%2)*3,1.25,t/8+i*2,'#000a06','#556655')}
   else{const u=t-430;poly('#102a20',[0,200,0,178,90,150,170,126,240,148,320,172,320,200]);for(let i=0;i<9;i++){const x=104+i*17,y=176-Math.sin(clamp((x-70)/220,0,1)*3.14)*44;if(u>i*8)crossAt(x,y,.9)}heliPoly(330-u*1.5,60+Math.sin(u/20)*4,.8,u,'#0a1410','#667766','#335577')}}}),
 takeoff:()=>({len:230,song:'intro',text:[[10,'Start. Trzymajcie się burt.']],
  f(t){bands(['#112266','#334488','#664488','#aa5566','#dd7744','#ffaa55','#ffcc77'],0,150);circle('#ffee99',226,140-t*.14,24);ridge('#774455',142,40,t*.5,4,38);ridge('#442f44',162,30,t*1.4,7,30);
   for(let i=0;i<8;i++)palm('#1d1a22',(i*61-t*4+4000)%500-60,206,58+i%3*20,Math.sin(t/20+i)*2);
   const y=96-ease(clamp(t/90,0,1))*26+Math.sin(t/13)*3,x=150+Math.sin(t/37)*8;X.save();X.translate(Math.round(2*x),0);X.scale(-1,1);heliPoly(x,y,1.35,t,'#1a2414','#99aa77','#55aadd');poly('#000000',[x-10,y-2,x-4,y-7,x+2,y-2,x+1,y+12,x-9,y+12]);circle('#000000',x-4,y-8,3,8);X.restore()}}),
 death:(who,line)=>({len:470,song:'death',text:[[20,who+gw(who,' poległ.',' poległa.')],[190,line]],
  f(t){if(t<170){const k=ease(clamp(t/170,0,1));bands(['#000011','#110022','#220022','#330022'],0,200);
     // zbliżenie twarzy: płaskie plamy światła i cienia
     const s=1+k*.18,dx=160-60*s,dy=108-70*s+k*14,P=(c,p)=>poly(c,p,dx,dy,s);
     P('#2a1a22',[0,200,8,142,42,118,82,118,118,146,126,200]);P('#995544',[36,100,84,100,86,126,60,140,36,126]);P('#cc8866',[24,42,94,42,96,82,82,108,60,120,40,108,26,82]);P('#995544',[60,46,94,42,96,82,82,108,62,120,74,92,66,66]);
     P('#44221c',[32,62,52,59,52,64,33,67]);P('#44221c',[68,59,88,62,87,67,68,64]);const shut=t>120;if(!shut){P('#eeddcc',[35,69,50,68,49,73,36,73]);P('#223355',[41,68,46,68,46,73,41,73]);P('#eeddcc',[70,68,85,69,84,73,71,73]);P('#223355',[74,68,79,68,79,73,74,73])}else{P('#44221c',[35,71,50,71,50,73,35,73]);P('#44221c',[70,71,85,71,85,73,70,73])}
     P('#aa6650',[58,66,66,88,56,90]);P('#66332c',[46,100,74,100,70,104,50,104]);P('#aa1122',[74,48,80,52,78,70,75,64]);
     helmet(dx+60*s+k*k*30,dy+38*s-k*k*26,5*s,k*k*.9)}
   else{const u=t-170;bands(['#000022','#111133','#222244','#443355','#664455'],0,160);moon(62,46);ridge('#1a2030',150,30,0,11,44);poly('#14261c',[0,200,0,178,70,152,160,136,250,154,320,176,320,200]);
     crossAt(160,160,3.4-ease(clamp(u/300,0,1))*.4);const fall=clamp(u/60,0,1);helmet(160,lerp(30,101+ease(clamp(u/300,0,1))*5,fall*fall),1.6,fall<1?fall*.5:.12);trooper(86,192,1.5,0,'#05080a','#334455');trooper(56,196,1.4,.6,'#05080a','#334455')}
   const r=rng(5);for(let i=0;i<70;i++){const x=(r()*340+t)%340-10,y=(r()*220+t*5)%220-10;R(X,x,y,1,4,'#6677aa')}}}),
 win:names=>({len:520,song:'win',text:[[30,'Kwatera płonie. Wojna skończona.'],[260,'Do domu wracają: '+names+'.']],
  f(t){bands(['#2244aa','#5577bb','#99aacc','#ddbb99','#ffcc88','#ffeeaa'],0,160);circle('#ffffcc',160,150-t*.1,30);for(let i=0;i<12;i++){const a=i/12*6.28+t/300;poly('#ffeebb',[160,150-t*.1,160+Math.cos(a)*210,150-t*.1+Math.sin(a)*210,160+Math.cos(a+.09)*210,150-t*.1+Math.sin(a+.09)*210])}
   circle('#ffffdd',160,150-t*.1,30);ridge('#997788',152,34,t*.1,4,40);poly('#335522',[0,168,120,160,320,172,320,200,0,200]);for(let i=0;i<3;i++)trooper(40+t*.3+i*34,186,1.35,t/10+i*2,'#14200c','#ffdd88');
   const k=ease(clamp((t-200)/220,0,1));heliPoly(360-k*150,60+k*20,1,t,'#22301a','#ffeeaa','#77bbee');for(let i=0;i<5;i++){const x=20+i*11,h=20+(t*3+i*31)%26;poly(i%2?'#ff8822':'#ffcc33',[x,166,x+9,166,x+4+Math.sin(t/6+i)*3,166-h])}}}),
 lose:n=>({len:430,song:'death',text:[[30,'Nikt nie wrócił.'],[200,'Na wzgórzu stoi '+n+' krzyży.']],
  f(t){const k=ease(clamp(t/380,0,1));bands(['#110022','#330033','#661133','#993322','#cc5522','#ee8833'],0,160);circle('#ffbb44',160,96+t*.16,34);ridge('#441a2a',150,30,0,8,40);poly('#160a10',[0,200,0,172,60,140,160,112,260,140,320,170,320,200]);
   const r=rng(6);for(let i=0;i<Math.min(n,26);i++){const x=40+r()*240,y=136+r()*52+Math.abs(x-160)*.18;if(t>i*9)crossAt(x,y,.6+y/240,'#000000')}poly('#000000',[0,200-k*8,320,200-k*8,320,200,0,200])}})};
const Cine={on:false,cur:null,t:0,sub:'',
 play(name,...a){if(calm)return;const s=SCENES[name](...a);this.cur=s;this.t=0;this.on=true;this.sub='';for(const k in K)K[k]=0;MS.l=MS.r=0;$('msg').textContent='';hint('');$('main').classList.add('cine');scrollTo(0,0)},
 end(){if(!this.on)return;this.on=false;this.cur=null;$('main').classList.remove('cine');hint('');for(const k in K)K[k]=0;if(S.mode!='camp'&&S.o)say(S.brief||GOALS[S.o.goal].do,220)},
 tick(){if(!this.on)return;if(++this.t>=this.cur.len)return this.end();let s='';for(const[at,txt]of this.cur.text)if(this.t>=at)s=txt;hint(s)},
 draw(){if(!this.on)return;X.setTransform(1,0,0,1,0,0);this.cur.f(this.t);R(X,0,0,320,16,'#000000');R(X,0,184,320,16,'#000000');
  const e=Math.min(this.t,this.cur.len-this.t);if(e<16){X.globalAlpha=1-e/16;R(X,0,0,320,200,'#000000');X.globalAlpha=1}}};
addEventListener('pointerdown',e=>{if(Cine.on&&e.target==cv){e.stopImmediatePropagation();e.preventDefault();wake();Cine.end()}},true);
addEventListener('keydown',e=>{if(Cine.on&&['Space','Enter','Escape'].includes(e.code)){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)Cine.end()}},true);
