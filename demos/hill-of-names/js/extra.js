// Dżip, czołg, samouczek i portrety.
// --- dżip: oddział wsiada, jedzie szybko i strzela z karabinu; w grze we dwóch wyłączony
function placeJeep(){for(let k=guest()?5:0;k<80;k++){const x=90+(k%10)*14,y=M.mid+(k/10|0)*(k%2?14:-14);if(!solid(x,y)&&!solid(x-12,y)&&!solid(x+12,y)&&!inWater(x,y)&&!M.nests.some(n=>hyp(n.x-x,n.y-y)<90))return{x,y,hp:8,a:0,d:1}}return null}
const jeepFree=(x,y)=>!inWater(x,y)&&!solid(x-9,y)&&!solid(x+9,y)&&!solid(x,y-4);
function board(){S.ride=S.jeep;S.go=null;S.trail=[];sfx.clang();say(S.ride.tk?'Do wozu! Prawy przycisk: działo.':'Wsiadamy! E: wysiądź.',110)}
function unboard(){const j=S.ride;S.ride=null;S.trail=[];alive().forEach((m,i)=>{for(let k=0;k<40;k++){const a=1.6+i*1.3+k*.5,r=(j.tk?25:18)+k;m.x=j.x+Math.cos(a)*r;m.y=j.y+Math.sin(a)*r*.7;if(!solid(m.x,m.y)&&!inWater(m.x,m.y))break}})}
// zza pleców strzela się do tego, co z przodu
const inFront=(list,o,a,on)=>on?list.filter(t=>Math.abs(ang(Math.atan2(t.y-o.y,t.x-o.x)-a))<1):list;
function rideTick(ax,ay){if(S.ride.tk)return tankRide(ax,ay);const j=S.ride,b3=chase();const kr=hasP(S.men,'kierowca')?1.16:1;let v=(paved(j.x,j.y)?2.9:2.5)*kr;
 // zza pleców: lewo i prawo skręca, góra dodaje gazu, mysz prowadzi kierownicę
 if(b3){const m=MS.on&&MS.l,go=m?1:K.u-K.d*.6;j.v=lerp(j.v||0,go*(paved(j.x,j.y)?3.3:2.8)*kr,.06);v=Math.abs(j.v);j.a+=(m?clamp((MS.x-160)/90,-1,1):K.r-K.l)*.05*clamp(v,.2,1)*(j.v<0?-1:1);const s=j.v<0?-1:1;ax=v<.06?0:Math.cos(j.a)*s;ay=v<.06?0:Math.sin(j.a)*s}else j.v=ax||ay?2:0;
 if(b3)rimJeep(j);
 if(ax||ay){const h=hyp(ax,ay),dx=ax/h,dy=ay/h;if(!b3)j.a=Math.atan2(dy,dx);if(dx)j.d=dx>0?1:-1;let moved=false;if(jeepFree(j.x+dx*v,j.y)){j.x+=dx*v;moved=true}if(jeepFree(j.x,j.y+dy*v)){j.y+=dy*v;moved=true}
  if(!moved)j.v*=.4;if(moved){if(S.tick%5==0){noise(.07,.12,220);puff(j.x-dx*16,j.y,['#bbaa88','#998866'],2,.6)}for(const e of[...M.foes])if(hyp(e.x-j.x,e.y-j.y)<13)killFoe(e,lead());for(const p of[...M.pigs])if(hyp(p.x-j.x,p.y-j.y)<13){M.pigs.splice(M.pigs.indexOf(p),1);gain('food',2,p.x,p.y)}}}
 [...alive(),...(S.pow?[S.pow]:[])].forEach(m=>{m.x=j.x;m.y=j.y;m.mv=0;if(ax||ay){m.dx=Math.cos(j.a);m.dy=Math.sin(j.a)}});
 if(S.cd>0)S.cd--;const[d,t]=nearest(inFront(targets(),j,j.a,b3),j.x,j.y);if((K.f||MS.r)&&S.cd<=0){S.cd=5;sfx.shot();const q=MS.r?mouseAt():d<150?{x:t.x,y:t.y-6}:{x:j.x+Math.cos(j.a)*50,y:j.y-6+Math.sin(j.a)*50},a=Math.atan2(q.y-(j.y-12),q.x-j.x);S.sh.push({x:j.x+Math.cos(a)*12,y:j.y-12+Math.sin(a)*12,vx:Math.cos(a)*4.6+(Math.random()-.5)*.5,vy:Math.sin(a)*4.6+(Math.random()-.5)*.5,l:36,o:lead()});j.ga=a}}
function jeepHit(n){const j=S.jeep;if(!j)return;j.hp-=(j.tk&&n<1?.1:n)*(hasP(S.men,'kierowca')?.66:1);sfx.clang();puff(j.x,j.y-8,['#ffee88','#99aabb'],4);if(j.hp>0)return;const riding=S.ride;if(riding)unboard();S.jeep=null;boom(j.x,j.y,false);if(riding)alive().forEach(m=>{m.inv=0;hurt(m,m.x,m.y,j.tk?'wybuch czołgu':'wybuch dżipa')});say(j.tk?'Wóz stracony!':'Dżip stracony!',120)}
function jeepSprite(x,y,j,riding){if(j.tk)return tankOwn(x,y,j,riding);const f=j.d,q=(a,b,w,h,c)=>R(X,f>0?x+a:x-a-w,y+b,w,h,c);R(X,x-14,y-1,30,4,'rgba(0,20,0,.4)');q(-14,-9,28,8,'#667744');q(-14,-9,28,2,'#99aa66');q(6,-12,9,4,'#556633');q(3,-16,2,7,'#99ccee');q(-15,-12,3,9,'#221a10');for(const w of[-11,7]){q(w,-3,7,6,'#1a1a1a');q(w+2,-1,3,2,'#888')}
 if(riding){const men=j.men||alive();men.slice(0,3).forEach((m,i)=>{const c=look(m.n);q(-10+i*5,-14,4,6,c.b);q(-10+i*5,-17,4,3,c.s);q(-11+i*5,-19,6,3,c.h)})}const a=riding?j.ga??j.a:j.a;R(X,x-2,y-20,4,4,'#334455');limb(X,x,y-18,x+Math.cos(a)*11,y-18+Math.sin(a)*8,2,'#111')
 if(!riding&&!C3&&S.tick%40<24)arrow(x,y-24,'#77ddff');R(X,x-10,y+5,j.hp*2.5,2,j.hp>3?'#77ee77':'#ff5533')}
// --- samouczek: jedno zdanie o tym, co teraz zrobić
function tutorial(){const el=$('tut');let s='';if(G&&!G.tut&&!Cine.on&&S.mode!='camp'&&!S.raid){const touch=matchMedia('(pointer:coarse)').matches;
  if(S.mode=='fly')s=touch?'Leć padem. Przycisk Akcja ląduje.':chase()?'W: naprzód. A i D: skręt. E: ląduj. V: widok.':'Leć: WASD lub lewy przycisk. E: ląduj. Q: skok.';
  else if(S.mode=='top'){const L=lead();if(!L)s='';else if(S.tower)s='Mysz celuje. Lewy: luneta. Prawy: strzał.';else if(S.ride&&S.ride.tk)s=touch?'Ogień: działo, potem karabin.':'Prawy przycisk: działo, potem karabin. Wieża idzie za myszą.';else if(S.ride)s=chase()?'W: gaz. A i D: skręt. Prawy przycisk: ogień. V: widok.':'Dżip: jedź i strzelaj. E: wysiądź.';else if(S.won)s='Zielona strzałka to droga do domu. E przy śmigłowcu: odlot.';
   else if(S.jeep&&hyp(S.jeep.x-L.x,S.jeep.y-L.y)<60)s='Dżip! Podejdź i wciśnij E.';else if(M.foes.some(e=>hyp(e.x-L.x,e.y-L.y)<130))s=touch?'Wróg! Trzymaj Ogień.':'Wróg! Prawy przycisk strzela.';else if(M.bs.some(b=>!b.done&&hyp(b.x+48-L.x,b.base-L.y)<120))s='Drzwi są na dole budynku. Wejdź w nie od dołu.';else s=touch?'Stuknij, dokąd iść. Żółta strzałka to cel.':'Lewy przycisk prowadzi. Żółta strzałka to cel.'}
  else if(S.mode=='side')s=AB.I.got?'Wracaj do zielonych drzwi na dole.':S.p.st=='hang'?'Wciśnij w górę, żeby się podciągnąć.':['A i D: chodzisz. W: drabina i skok. S: kucnij pod kulą.','Skradanie: S razem z A lub D. Unikaj światła lamp.','Podejdź strażnika od tyłu i wciśnij E.','Kliknij mapę na ścianie. E przy komputerze: szukaj.'][(S.tick/300|0)%4];}
 if(el.textContent!=s)el.textContent=s}
function tutorialEnd(){if(G&&!G.tut){G.tut=1;save()}}
// --- portrety z wielokątów: ta sama twarz przez całe życie żołnierza
const faces={};
function portrait(n,sc){if(sc===undefined&&G){const q=G.men.find(m=>m.n==n);sc=q&&q.scar}const key=n+(sc||'');if(faces[key])return faces[key];let h=11;for(const c of n)h=(h*37+c.charCodeAt(0))%100003;const r=rng(h),l=look(n),dim=c=>'#'+c.slice(1).split('').map(d=>Math.round(parseInt(d,16)*.72).toString(16)).join('');
 X.save();X.setTransform(1,0,0,1,0,0);R(X,0,0,48,48,pick(['#223355','#442233','#224433','#443322','#332255'],r));const w=11+r()*4,ch=38+r()*5,hair=pick(['#221a10','#553311','#aa7733','#888888','#aa3311'],r);
 poly(l.b,[4,48,12,38,36,38,44,48]);poly(l.d,[4,48,9,41,14,43,12,48]);poly(l.d,[26,39,33,38,38,44,30,48,27,45]);if(fem(n))poly(hair,[24-w-3,15,24+w+3,15,24+w+4,39,24-w-4,39]);poly(dim(l.s),[19,32,29,32,30,42,18,42]);poly(l.s,[24-w,16,24+w,16,24+w-1,29,29,ch,19,ch,24-w+1,29]);poly(dim(l.s),[27,16,24+w,16,24+w-1,29,29,ch,26,ch-2,31,27]);
 for(const s of[-1,1]){R(X,24+s*6-3,22,6,2,hair);R(X,24+s*6-2,25,4,2,'#eeeedd');R(X,24+s*6-1+(r()>.5?1:0),25,2,2,'#223355')}poly(dim(l.s),[24,24,27,31,22,31]);R(X,20,ch-6,9,2,'#663322');
 let extra=r()*5|0;if(fem(n)&&extra<2)extra=4;if(extra==0)R(X,18,ch-9,13,3,hair);if(extra==1)poly(hair,[24-w+1,28,24-w+3,ch-3,19,ch+1,29,ch+1,24+w-3,ch-3,24+w-1,28,30,ch-7,18,ch-7]);if(extra==2){R(X,13,24,9,4,'#111122');R(X,27,24,9,4,'#111122');R(X,22,25,5,1,'#111122')}if(extra==3)limb(X,30,19,34,32,1,'#aa4433');
 const cap=r()*3|0;if(cap==0){poly(l.h,[24-w-1,18,24-w+2,9,24,6,24+w-2,9,24+w+1,18]);R(X,24-w-3,17,w*2+7,3,dim(l.h))}else if(cap==1){poly(l.h,[24-w,17,24-w+1,10,26,7,24+w+2,12,24+w,17]);R(X,24-w,16,w*2,2,'#cc2222')}else{poly(hair,[24-w,19,24-w,11,20,8,30,9,24+w,13,24+w,19,28,14,18,15]);R(X,24-w,15,w*2,3,'#aa2222')}
 if(sc=='oko'){poly('#14100e',[25,22,35,22,34,30,27,30]);limb(X,24-w,18,35,24,1,'#14100e')}if(sc=='ucho'){poly('#e8e4d8',[24-w-1,14,24+w+1,12,24+w+1,18,24-w-1,20]);R(X,24-w-2,20,4,9,'#e8e4d8');R(X,24-w-1,23,2,3,'#c03030')}if(sc=='noga')limb(X,16,30,21,37,1,'#a03a30');if(sc=='reka'){R(X,27,32,7,3,'#ecd8b0');R(X,29,30,3,7,'#ecd8b0')}
 const[c,g]=mk(48,48);g.drawImage(cv,0,0,48,48,0,0,48,48);X.restore();return faces[key]=c.toDataURL()}
