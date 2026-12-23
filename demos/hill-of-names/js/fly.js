// Lot: ten sam świat, kamera wyżej. Lądowanie płynnie przybliża mapę.
const canLand=(x,y)=>!(M.noland&&hyp(M.noland.x-x,M.noland.y-y)<170)&&x>24&&x<MW-24&&y>40&&y<MH-30&&!inWater(x-14,y)&&!inWater(x+14,y)&&!M.trees.some(t=>hyp(t.x-x,t.y-8-y)<20)&&!M.nests.some(n=>hyp(n.x-x,n.y-y)<26)&&!inCave(x,y,26)&&!M.props.some(p=>!p.z&&hyp(p.x-x,p.y-y)<(p.k=='cargo'?52:36))&&!M.bs.some(b=>x>b.x-26&&x<b.x+BW+26&&y>b.base-BD-46&&y<b.base+26);
function flyTick(){const f=S.fly,b3=chase();if(S.tick%7==0)sfx.rotor();
 if((!f.down||f.crash)&&S.h>.4&&hit('q'))return jump();
 if(f.down){S.h=Math.max(0,S.h-(f.crash?.014:.02));if(f.crash){f.x=lerp(f.x,clamp(f.x,40,MW-40),.08);f.y=lerp(f.y,clamp(f.y,50,MH-40),.08);f.a+=.25;puff(f.x,f.y,FIRE,2,1.5)}else{f.x=lerp(f.x,f.lx,.12);f.y=lerp(f.y,f.ly,.12)}follow(.2);if(S.h<=0)land();return}
 let ax=K.r-K.l,ay=K.d-K.u;const bk=rimFly(f);if(bk)[ax,ay]=bk;else if(b3){const m=MS.on&&MS.l,go=m?1:K.u-K.d*.7;f.a+=(m?clamp((MS.x-160)/90,-1,1):ax)*.042;ax=Math.cos(f.a)*go;ay=Math.sin(f.a)*go}else if(MS.l){const a=mouseAt(),dx=a.x-f.x,dy=a.y-f.y,h=hyp(dx,dy);if(h>18){ax=dx/h;ay=dy/h}}S.firing=Math.max(0,(S.firing||0)-1);f.vx=(f.vx+ax*.11)*.955;f.vy=(f.vy+ay*.11)*.955;f.x=clamp(f.x+f.vx,-340,MW+340);f.y=clamp(f.y+f.vy,-340,MH+340);
 if((ax||ay)&&!b3&&!bk){let d=Math.atan2(ay,ax)-f.a;d=Math.atan2(Math.sin(d),Math.cos(d));f.a+=d*.12}
 if(f.cd>0)f.cd--;if((K.f||MS.r)&&f.cd<=0){f.cd=7;S.firing=12;sfx.shot();const[d,t]=nearest(MS.r?[mouseAt()]:inFront(targets(),f,f.a,b3),f.x,f.y),a=MS.r||d<150?Math.atan2(t.y-f.y,t.x-f.x):f.a;S.sh.push({x:f.x+Math.cos(a)*22,y:f.y+Math.sin(a)*22,vx:Math.cos(a)*5+(Math.random()-.5)*.6,vy:Math.sin(a)*5+(Math.random()-.5)*.6,l:34,o:lead()})}
 if(!guest())co()?worldTick():(truckTick(skyAims()),skyNests());if(S.nades.length)S.nades=S.nades.filter(nadeStep);boomTick();
 shots();if(S.won&&f.x<20){hint('');return home()}
 S.sh=S.sh.filter(b=>{if(b.o||!b.aa||hyp(b.x-f.x,b.y-f.y)>14)return true;if(hasP(S.men,'pilot')&&Math.random()<.5){sfx.clang();return false}G.heli--;sfx.clang();puff(f.x,f.y,FIRE,12,2.5);S.shake=10;if(G.heli<=0){f.down=1;f.crash=1;say(`Spadamy! ${tch('Q','Zmień')}: skaczcie!`,120);sfx.boom()}return false});
 if(--f.fuel<=0&&!f.down){f.down=1;f.crash=1;G.heli=0;say('Koniec paliwa!',120)}
 const ok=canLand(f.x,f.y);hint(f.back?'Pilot zawraca':f.far?'Granica! Zawracajcie':S.won?'Na zachód, do obozu':ok?`Akcja: ląduj. ${tch('Q','Zmień')}: skok`:tch('Q: skok. V: widok','Zmień: skok'));if(hit('a')){if(ok){f.down=1;f.lx=f.x;f.ly=f.y;S.sh=[];say('',1)}else say('Tu nie siądziesz.',70)}
 hit('g');hit('b');if(S.tick%10==0)$('clock').textContent='Kadłub '+G.heli+', paliwo '+Math.ceil(f.fuel/50);
 follow(.12)}
function land(){const f=S.fly;hint('');if(M.bs[0]&&hyp(f.x-M.bs[0].x-48,f.y-M.bs[0].base)<430)tly('a',3);S.mode='top';S.h=0;S.sh=[];S.heli={x:f.x,y:f.y+6,a:f.a,ok:!f.crash};S.fly=null;let i=0;
 for(const m of S.men){for(let k=0;k<60;k++){const a=i*1.3+k*.7,r=26+k*2;m.x=clamp(f.x+Math.cos(a)*r,10,MW-10);m.y=clamp(f.y+6+Math.sin(a)*r*.7,20,MH-8);if(!solid(m.x,m.y))break}i++}
 if(f.crash){sfx.boom();S.shake=40;puff(f.x,f.y,FIRE,50,4);S.men.forEach(m=>{if(m.hp>1){m.inv=0;hurt(m,m.x,m.y,'kraksa')}});gain('scrap',2,f.x,f.y);say('Śmigłowiec stracony. Wracacie pieszo na zachód.',260)}
 else say(GOALS[S.o.goal].do,170);S.c=null;follow(1)}
function lift(){hint('');S.homeAir=1;S.act=0;S.mode='lift';S.fly={x:S.heli.x,y:S.heli.y-6,a:S.heli.a};S.heli=null;S.pow=null;S.h=0;S.sh=[]}
function liftTick(){if(S.tick%7==0)sfx.rotor();S.h+=.014;if(S.h>.5){S.fly.x-=(S.h-.5)*6;let d=Math.PI-S.fly.a;S.fly.a+=Math.atan2(Math.sin(d),Math.cos(d))*.08}follow(.2);if(S.h>=1.5)home()}
