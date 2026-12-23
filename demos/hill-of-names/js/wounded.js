// Ranni: kto pada w polu, żyje jeszcze chwilę. Opatrunek przyspiesza, medyk też. We dwóch ratuje także kolega.
const BLEED=1300;
const isDown=m=>!!S.wounded&&S.wounded.some(w=>w.m==m);
function die(m,x,y,how){G.dead.push({n:m.n,day:G.day,runs:m.runs,how,g:G.gen,from:m.from,tr:m.tr,fl:m.fl,scar:m.scar,bio:(m.bio||[]).slice(-6)});mourn(m);chron(m.n+gw(m.n,' poległ.',' poległa.'));G.letters.unshift(letter(m,how));G.letters.length=Math.min(G.letters.length,12);ev('dead',m.n);if(S.mode=='top'){corpse(x,y,look(m.n));shout(m.n)}S.fallen=S.fallen||[];S.fallen.push(m.n);sfx.die();puff(x,y-8,BLOOD,22);say(m.n+' poległ.',130)}
const helper=()=>{const p=mate();return p&&['top','in','out','side'].includes(p.md)&&p.men.length};
function fall(m,x,y,how){(S.wounded=S.wounded||[]).push({m,x,y,t:Math.round(BLEED*(hasP(S.men,'opiekun')?2:1)),how});sfx.die();puff(x,y-8,BLOOD,14);shout(m.n);say(m.n+gw(m.n,' ranny',' ranna')+'! Podejdź i opatrz.',150)}
function rise(w,hp){S.wounded.splice(S.wounded.indexOf(w),1);Object.assign(w.m,{hp:Math.min(maxHp(w.m),hp),x:w.x,y:w.y,inv:70,mv:0});sfx.craft();const L=lead();if(L&&L!=w.m)bio(w.m,`Ranny pod ogniem. Opatrzył: ${L.n}.`.replace('Ranny',gw(w.m.n,'Ranny','Ranna')).replace('Opatrzył',gw(L.n,'Opatrzył','Opatrzyła')));scarred(w.m);say(w.m.n+' wstaje.'+(w.m.scar?' Zostanie ślad.':''),110);hud()}
function bleedOut(how){for(const w of S.wounded||[])die(w.m,w.x,w.y,how||w.how);S.wounded=[]}
function woundTick(){for(const w of[...(S.wounded||[])])if(--w.t<=0){S.wounded.splice(S.wounded.indexOf(w),1);die(w.m,w.x,w.y,w.how);hud()}}
// zwraca podpowiedź, gdy przy dowódcy leży ranny
function woundAct(L){const near=l=>(l||[]).find(w=>hyp(w.x-L.x,w.y-L.y)<20),w=near(S.wounded),p=mate(),q=!w&&p&&near(p.wn);if(!w&&!q)return'';const n=w?w.m.n:q.n,soft=hasQ('pacyf'),kit=G.items.bandage>0||soft;
 if(work('w'+n,Math.round((has(S.men,'medyk')||soft?30:kit?60:140)*(hasS(S.men,'reka')?.5:1)*(w&&palOf(L)==n?.6:1)))){if(kit&&!soft){G.items.bandage--;hud()}if(w)rise(w,kit?2:1);else{ev('heal',n,kit?2:1);p.wn=p.wn.filter(o=>o!=q);say(n+' uratowany.',110)}}return'Akcja: opatrz, '+n+(kit?'':' (bez opatrunku dłużej)')}
function downSprite(x,y,c,t){const a=S.tick>>4&1;R(X,x-9,y-1,19,3,'rgba(110,10,10,.6)');R(X,x-6,y-4,10,4,c.b);R(X,x+4,y-5,4,4,c.s);R(X,x+6,y-6,4,5,c.h);R(X,x-10,y-3,5,3,c.d);limb(X,x+1,y-4,x+1+a,y-10-a,1,c.s);const v=y-20;R(X,x-4,v-4,9,9,'#ffffff');R(X,x-1,v-3,3,7,'#dd2222');R(X,x-3,v-1,7,3,'#dd2222');R(X,x-10,v+7,20,3,'#000022');R(X,x-9,v+8,18*clamp(t/BLEED,0,1),1,t>400?'#ffee88':'#ff5533')}
function woundedDraw(flat){for(const w of S.wounded||[])flat(w,40,34,(x,y)=>downSprite(x,y,look(w.m.n),w.t));const p=mate();if(p)for(const w of p.wn||[])flat(w,40,34,(x,y)=>downSprite(x,y,ALLY,w.t))}
