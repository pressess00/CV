// Cała grafika powstaje w kodzie, z paletą 12-bitową jak w Amidze.
const copper=(g,a,b,y0,y1)=>{for(let y=y0;y<y1;y+=4){const t=(y-y0)/(y1-y0);R(g,0,y,320,4,'#'+a.map((v,i)=>Math.round(lerp(v,b[i],t)).toString(16)).join(''))}};
let M=null; // bieżąca mapa
// drzewa: 0 liściaste, 1 palma, 2 kaktus, 3 świerk, 4 suche; kotwica na dole
const gpoly=(g,c,p)=>{g.fillStyle=c;g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.fill()};
const treeImg=[0,1,2,3,4,5,6,7,8].map(k=>{const[c,g]=mk(36,42),r=rng(k+5);
 const sh=k>6?'#2c2726':k>4?'#303c22':k>2?'#99b4cc':k==2?'#aa8044':'#335511';
 if(k==0){R(g,8,37,24,4,sh);R(g,16,26,5,13,'#664422');R(g,16,26,2,13,'#996633');
  [[18,16,14,'#224a11'],[17,14,12,'#336618'],[15,11,8,'#558822'],[13,8,4,'#88bb33']].forEach(([x,y,q,col])=>{for(let i=0;i<q*q*2.4;i++){const a=r()*6.3,d=Math.sqrt(r())*q;R(g,x+Math.cos(a)*d*1.05,y+Math.sin(a)*d*.9,3,2,col)}})}
 if(k==1){R(g,12,39,18,2,'rgba(40,40,0,.4)');for(let i=0;i<24;i++){const x=16+Math.sin(i/12)*3;R(g,x,38-i,4,1,i%4?'#aa7744':'#663311');R(g,x,38-i,1,1,'#ddaa66')}
  for(let a=0;a<8;a++){const an=a/8*6.28+.3;for(let q=0;q<16;q++){const x=18+Math.cos(an)*q,y=13+Math.sin(an)*q*.55+q*q/38;R(g,x,y,3,2,q<5?'#336618':a%2?'#66aa22':'#448811');if(q%3==0)R(g,x,y+2,1,2,'#336618')}}}
 if(k==2){R(g,12,38,20,3,sh);R(g,15,10,7,30,'#447733');R(g,16,9,5,1,'#447733');R(g,15,10,2,30,'#77aa44');R(g,7,18,4,10,'#447733');R(g,7,18,1,10,'#77aa44');R(g,7,26,9,4,'#447733');R(g,26,14,4,10,'#336622');R(g,21,22,9,4,'#336622');for(let i=0;i<14;i++)R(g,16+r()*5,11+r()*26,1,1,'#ddddaa');R(g,17,7,3,2,'#ee4466')}
 if(k==3){R(g,8,38,22,3,sh);R(g,16,32,5,8,'#553322');for(let j=0;j<4;j++){const y=4+j*8,w=8+j*6;for(let i=0;i<11;i++){const q=w*(i/11);R(g,18-q/2,y+i,q+1,1,'#225544');R(g,18-q/2,y+i,q/2.6+1,1,i<6?'#ffffff':'#bbd4ee')}}}
 if(k==4){R(g,10,38,18,2,sh);limb(g,17,39,17,14,3,'#554444');limb(g,17,24,8,14,2,'#554444');limb(g,18,20,27,9,2,'#554444');limb(g,10,17,7,8,1,'#554444');limb(g,18,14,14,4,1,'#554444');limb(g,8,13,17,23,1,'#eef7ff');limb(g,20,17,27,8,1,'#eef7ff')}
 // cyprys bagienny z brodą mchu, pałki i olcha w wodzie
 if(k==5){R(g,7,37,24,4,sh);gpoly(g,'#5d4e38',[11,40,16,28,16,12,21,12,21,28,27,40]);gpoly(g,'#7d6b4c',[11,40,16,28,16,12,18,12,18,30,15,40]);for(let i=0;i<4;i++)R(g,12+i*4,37,1,3,'#3a3022');for(const[x,y,q]of[[17,9,11],[11,15,8],[25,14,8],[18,5,8]])for(let i=0;i<q*q*1.6;i++){const a=r()*6.3,d=Math.sqrt(r())*q;R(g,x+Math.cos(a)*d,y+Math.sin(a)*d*.55,3,1,['#3c5228','#4d6630','#647f3c','#2f4120'][i%4])}for(let i=0;i<15;i++){const x=5+r()*27,l=4+r()*10;R(g,x,12+r()*5,1,l,i%2?'#93a37a':'#78885f')}}
 if(k==6){R(g,8,38,20,3,sh);for(let i=0;i<15;i++){const x=9+r()*19,h=12+r()*20,b2=(r()-.5)*7;limb(g,x,40,x+b2,40-h,1,i%3?'#7d8f45':'#5d6e32');if(i%2){R(g,x+b2-1,36-h,2,6,'#6a4426');R(g,x+b2,34-h,1,2,'#c8b070')}}}
 // spalony pień z żarem i bazaltowe słupy
 if(k==7){R(g,9,38,20,2,sh);limb(g,17,40,18,12,4,'#241f20');limb(g,18,22,8,12,2,'#241f20');limb(g,19,18,28,8,2,'#2e2829');limb(g,10,14,8,6,1,'#241f20');limb(g,18,13,15,3,2,'#2e2829');limb(g,26,10,31,9,1,'#241f20');limb(g,16,39,17,14,1,'#4a4142');for(let i=0;i<7;i++)R(g,16+r()*3,18+r()*20,1,2,i%2?'#ff7a2a':'#c2380f')}
 if(k==8){R(g,6,37,27,4,sh);for(const[x,w,h]of[[6,7,13],[24,8,16],[12,8,25],[18,8,20]]){R(g,x,40-h,w,h,'#3b3536');R(g,x,40-h,3,h,'#5c5353');R(g,x+w-2,40-h,2,h,'#272223');R(g,x,40-h,w,2,'#7a6f6d');for(let i=0;i<3;i++)R(g,x,44-h+r()*h*.8,w,1,'#2c2627')}R(g,15,38,8,2,'#e0561c');R(g,17,38,4,1,'#ffb347')}
 return c});
const roofImg=(b,kind)=>{const[c,g]=mk(96,56),r=rng(9),w=BI[b].wall;R(g,0,0,96,56,w[2]);for(let i=0;i<500;i++)R(g,r()*96,r()*56,2,1,i%2?w[1]:w[4]);R(g,0,0,96,3,w[3]);R(g,0,0,3,56,w[3]);R(g,93,0,3,56,w[4]);R(g,0,53,96,3,w[3]);
 if(kind=='supply'){R(g,24,14,48,26,w[4]);R(g,26,16,44,22,'#665533');for(let i=0;i<5;i++)R(g,28+i*8,16,2,22,'#997744')}
 else{R(g,66,12,18,16,'#444433');R(g,68,14,14,12,'#665533');R(g,14,14,20,14,'#555544');for(let i=0;i<4;i++)R(g,16,16+i*3,16,1,'#222');R(g,46,8,2,34,'#333322');R(g,40,12,14,1,'#333322')}
 if(kind=='hq'){R(g,30,30,36,20,'#cc2222');R(g,40,33,16,14,'#fff');R(g,46,35,4,10,'#cc2222')}
 if(b=='snow')for(let i=0;i<260;i++)R(g,r()*96,r()*56,4,2,'#eef7ff');return c};
const frontImg=(b,kind)=>{const[c,g]=mk(288,160),r=rng(4),w=BI[b].wall;R(g,0,0,288,160,w[0]);for(let y=0;y<160;y+=16)for(let x=(y/16%2)*-16;x<288;x+=32){R(g,x+1,y+1,30,14,w[1+(r()*3|0)]);R(g,x+1,y+14,30,1,w[4]);R(g,x+30,y+1,1,14,w[4])}
 for(let i=0;i<420;i++)R(g,r()*288,r()*160,3,1,w[2]);R(g,0,0,288,7,w[3]);R(g,0,7,288,3,w[4]);
 for(const y of[26,78])for(const x of kind=='supply'?[30,232]:[30,96,166,232]){R(g,x-3,y-3,36,26,w[4]);R(g,x,y,30,20,'#112233');R(g,x,y,30,3,'#000011');for(let k=6;k<30;k+=8)R(g,x+k,y,2,20,'#777766');R(g,x-5,y+22,40,4,b=='snow'?'#fff':w[3])}
 R(g,122,104,44,56,w[4]);R(g,127,110,34,50,'#221810');R(g,116,99,56,6,w[3]);R(g,60,118,28,20,'#cc3322');R(g,62,120,24,16,'#ffeecc');
 if(kind=='supply'){R(g,68,123,12,10,'#aa7733');R(g,96,24,96,40,'#cc8833');R(g,99,27,90,34,'#aa6622');R(g,130,30,28,28,'#ffeecc');R(g,140,33,8,22,'#cc3322');R(g,133,40,22,8,'#cc3322')}
 else{R(g,70,123,8,7,'#111');R(g,72,130,4,3,'#111')}
 if(kind=='hq'){R(g,126,20,36,70,'#cc2222');R(g,132,38,24,24,'#fff');R(g,141,42,6,16,'#cc2222');R(g,136,47,16,6,'#cc2222')}
 if(b=='jungle'||b=='swamp')for(let i=0;i<(b=='swamp'?90:46);i++)R(g,(i%2&&b=='swamp'?0:258)+r()*28,(b=='swamp'?60:0)+r()*100,5,4,b=='swamp'?['#566b34','#455829'][i%2]:i%2?'#447018':'#336618');if(b=='ash')for(let i=0;i<180;i++)R(g,r()*288,r()*r()*160,4+r()*9,2,'rgba(20,14,14,.35)');if(b=='snow')for(let x=0;x<288;x+=6)R(g,x,7,4,4+r()*12,'#ddeeff');return c};
// ikony 9x9 surowców i przedmiotów
const ICON={wood(g,x,y){R(g,x,y+2,9,3,'#aa7733');R(g,x+1,y+5,8,3,'#885522');R(g,x,y+2,2,3,'#eebb77');R(g,x+1,y+5,2,3,'#ddaa66')},
 scrap(g,x,y){R(g,x+1,y+3,7,5,'#778899');R(g,x+3,y+1,3,8,'#99aabb');R(g,x+3,y+4,3,2,'#334455');R(g,x+1,y+3,2,1,'#ddeeff')},
 herb(g,x,y){R(g,x+4,y+3,1,6,'#338833');R(g,x+1,y+4,3,2,'#55bb44');R(g,x+5,y+5,3,2,'#55bb44');R(g,x+3,y,3,3,'#ffffff');R(g,x+4,y+1,1,1,'#ffcc33')},
 cloth(g,x,y){R(g,x+1,y+1,7,7,'#ddccaa');R(g,x+1,y+4,7,1,'#aa9977');R(g,x+5,y+1,1,7,'#aa9977');R(g,x+7,y+7,2,2,'#ddccaa')},
 food(g,x,y){R(g,x+1,y+3,6,5,'#cc4422');R(g,x+2,y+2,4,1,'#ee6644');R(g,x+2,y+4,2,2,'#ff9977');R(g,x+4,y,1,3,'#553311');R(g,x+5,y,3,1,'#55bb44')},
 part(g,x,y){R(g,x+3,y,3,9,'#7a8494');R(g,x,y+3,9,3,'#7a8494');R(g,x+1,y+1,7,7,'#aab4c4');R(g,x+1,y+1,6,1,'#e8eef8');R(g,x+3,y+3,3,3,'#334155');R(g,x+4,y+4,1,1,'#ffb03a')},
 bandage(g,x,y){R(g,x,y+1,9,7,'#fff');R(g,x+3,y+2,3,5,'#dd2222');R(g,x+2,y+3,5,3,'#dd2222')},
 grenade(g,x,y){R(g,x+2,y+3,5,6,'#446622');R(g,x+2,y+3,2,4,'#88aa44');R(g,x+3,y+1,3,2,'#99aabb');R(g,x+6,y+1,2,4,'#ccddee')},
 plan(g,x,y){R(g,x,y+1,9,7,'#3366bb');R(g,x+2,y+3,5,3,'#fff');R(g,x+3,y+4,3,1,'#3366bb')}};
Object.assign(ICON,{heli(g,x,y){R(g,x,y+1,9,1,'#99aabb');R(g,x+3,y+2,1,1,'#99aabb');R(g,x+1,y+3,5,4,'#667744');R(g,x+1,y+3,2,2,'#77bbdd');R(g,x+6,y+4,3,1,'#556633');R(g,x+8,y+2,1,3,'#556633');R(g,x+1,y+8,6,1,'#8899aa')},pal(g,x,y){for(let i=0;i<3;i++){R(g,x+i*3,y+2,2,7,'#aa7744');R(g,x+i*3,y+1,1,1,'#ddaa66');R(g,x+i*3+1,y+2,1,7,'#774422')}R(g,x,y+5,8,1,'#553311')},mine(g,x,y){R(g,x+1,y+4,7,4,'#445544');R(g,x+2,y+3,5,1,'#667766');R(g,x+4,y+1,1,2,'#cc3322');R(g,x+1,y+7,7,1,'#223322')}});
const icons={};const ic=k=>{if(!icons[k]){const[c,g]=mk(9,9);ICON[k](g,0,0);icons[k]=c.toDataURL()}return`<img class="ic" src="${icons[k]}" alt="">`};
// śmigłowiec z góry, 32 kąty obrotu
const heliRot=(()=>{const[c,g]=mk(64,64);R(g,6,30,28,4,'#445533');R(g,6,30,28,1,'#778855');R(g,4,25,4,14,'#334422');R(g,28,25,22,14,'#556633');R(g,30,23,16,18,'#556633');R(g,30,23,16,3,'#889955');R(g,46,26,8,12,'#556633');R(g,46,27,8,10,'#5599cc');R(g,48,27,3,4,'#bbddff');R(g,30,20,18,2,'#222');R(g,30,42,18,2,'#222');R(g,34,29,8,6,'#334422');R(g,28,36,18,3,'#3d4a22');
 return[...Array(32)].map((_,i)=>{const[d,h]=mk(64,64);h.translate(32,32);h.rotate(i/32*6.2832);h.drawImage(c,-32,-32);return d})})();
const shadeOf=heliRot.map(c=>{const[d,g]=mk(64,64);g.drawImage(c,0,0);g.globalCompositeOperation='source-in';R(g,0,0,64,64,'#112200');return d});
function heliSprite(g,x,y,a,h,spin,wreck){const i=((Math.round(a/6.2832*32)%32)+32)%32;x=Math.round(x);y=Math.round(y);g.globalAlpha=.4;g.drawImage(shadeOf[i],x-32+h*14,y-32+4+h*30);g.globalAlpha=1;g.drawImage(heliRot[i],x-32,y-32);
 if(wreck){for(let k=0;k<9;k++)R(g,x-14+(k*17%28),y-10+(k*11%20),6,4,k%2?'#222':'#553322');return}
 for(let k=0;k<4;k++){const q=spin+k*1.5708;limb(g,x,y,x+Math.cos(q)*26,y+Math.sin(q)*26,2,k%2?'#222233':'#555566')}R(g,x-1,y-1,4,4,'#99aabb')}
const OUR={h:'#99aa33',l:'#eedd99',b:'#bbaa66',d:'#665522',s:'#ffbb88'}, FOE={h:'#992222',l:'#dd5533',b:'#445577',d:'#223355',s:'#ddaa77'};
function small(g,m,x,y,c){x=Math.round(x);y=Math.round(y);const wet=M&&inWater(m.x,m.y),f=m.mv?Math.floor(m.ph/5)%2:-1,u=m.fl=='kolos'?3:m.fl=='maly'?-2:0,w=u>0?1:0;
 if(!wet){R(g,x-3,y-1,8,2,'rgba(0,20,0,.4)');R(g,x-2,y-3,2,f==0?2:3,c.d);R(g,x+1,y-3,2,f==1?2:3,c.d)}else R(g,x-4,y-4,9,1,'#99ccee');
 if(u>0&&!wet){R(g,x-3,y-5,2,3,c.d);R(g,x+2,y-5,2,3,c.d)}R(g,x-3-w,y-8-u,7+w*2,u<0?6:5+w,c.b);R(g,x-3-w,y-8-u,2,4,c.l);y-=u;R(g,x-2,y-11,5,3,m.dy<-.5?c.h:c.s);R(g,x-3,y-13,7,3,c.h);R(g,x-2,y-13,3,1,c.l);
 const gx=x+Math.round(m.dx*3),gy=y-6+Math.round(m.dy*2);limb(g,gx,gy,gx+m.dx*5,gy+m.dy*4,1,'#111')}
function big(g,x,y,f,pose,ph,c,flash){x=Math.round(x);y=Math.round(y);const L=(a,b,p,q,w,k)=>limb(g,f>0?x+a:x-a-w+1,y+b,f>0?x+p:x-p-w+1,y+q,w,k), Q=(a,b,w,h,k)=>R(g,f>0?x+a:x-a-w+1,y+b,w,h,k);
 let o=0,lean=0;const s=Math.sin(ph);
 const leg=(a,k)=>{const kx=Math.sin(a)*4,fx=kx+(Math.cos(a)>0?Math.sin(a)*3:-3.5),ly=Math.max(0,Math.cos(a+1.2))*-2;L(-1,-10+o,-1+kx,-6,3,k);L(-1+kx,-6,-1+fx,-3+ly,3,k);Q(-1+fx,-2+ly,5,2,'#221810')};
 if(pose=='run'){lean=1;o=Math.abs(s)>.6?1:0;leg(ph+3.14,c.d);leg(ph,c.b)}
 else if(pose=='jump'){L(-1,-10,4,-8,3,c.d);L(4,-8,6,-4,3,c.d);L(-1,-10,-4,-6,3,c.b);L(-4,-6,-8,-5,3,c.b);Q(6,-2,4,2,'#221810')}
 else if(pose=='climb'||pose=='hang'){const k=pose=='climb'?Math.round(s*2):1;L(-3,-10,-3,-4-k,3,c.d);L(1,-10,1,-4+k,3,c.b);Q(-3,-2-k,4,2,'#221810');Q(1,-2+k,4,2,'#221810')}
 else if(pose=='duck'){o=8;const k=Math.round(s*2);L(-2,-4,3+k,-6,3,c.b);L(3+k,-5,3+k,-2,3,c.d);Q(2+k,-2,5,2,'#221810');Q(-5-k,-3,6,3,c.d)}
 else{L(-2,-10,-3,-3,3,c.d);L(1,-10,2,-3,3,c.b);Q(-3,-2,4,2,'#221810');Q(2,-2,5,2,'#221810')}
 Q(-3+lean,-18+o,7,9,c.b);Q(-3+lean,-18+o,2,9,c.d);Q(2+lean,-17+o,2,5,c.l);Q(-3+lean,-10+o,7,1,'#221810');Q(-5+lean,-17+o,2,6,'#665533');
 Q(-1+lean,-22+o,5,4,c.s);Q(3+lean,-21+o,1,1,'#221');Q(-3+lean,-25+o,7,4,c.h);Q(-2+lean,-25+o,4,1,c.l);Q(3+lean,-22+o,2,1,c.h);
 if(pose=='climb'||pose=='hang'){const k=pose=='climb'?Math.round(s*3):0;L(-3,-17,-4,-23-k,2,c.l);L(3,-17,4,-23+k,2,c.l)}
 else{Q(1+lean,-14+o,10,2,'#111122');Q(9+lean,-15+o,1,1,'#111122');Q(-3+lean,-14+o,4,2,'#664422');L(0+lean,-16+o,4+lean,-13+o,2,c.l);Q(4+lean,-13+o,2,2,c.s);
  if(flash){Q(11+lean,-15+o,4,4,'#ffee88');Q(12+lean,-14+o,5,2,'#fff')}}}

