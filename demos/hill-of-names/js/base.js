// Baza wojskowa przy głównym budynku: asfaltowe ulice, płyta, hangary i pas startowy albo plac z kontenerami.
// Osobne ziarno. Baza stoi zawsze po drugiej stronie drogi niż główny budynek, na wschód od x=1264.
const HCAP=10, archU=u=>1-(2*u-1)**2, STEEL={jungle:['#6f7d5c','#7f8e69','#5b684a','#93a37c','#414b34'],desert:['#b39a6a','#c4ac7c','#9a8358','#d8c294','#6f5d3c'],snow:['#8c9aa8','#9eacba','#76838f','#c4d2de','#4f5a66'],swamp:['#66705a','#767f68','#545d4a','#8b957b','#3b4234'],ash:['#6a6260','#7a7270','#585150','#938a86','#3b3535']};
const paved=(x,y,m=0)=>!!M.pave&&M.pave.some(q=>x>q.x-m&&x<q.x+q.w+m&&y>q.y-m&&y<q.y+q.h+m);
function makeBase(o){const r=rng(o.seed+211),g0=M.bs[0],gx=g0.x+48,mid=M.mid,down=g0.base<mid,air=r()<.72,flip=r()<.5,j=r()*36|0,x0=1290,x1=1872,hy=down?mid+132+j:mid-168-j,ry=hy+100,fx=(x,w=0)=>flip?x0+x1-x-w:x;
 const P=M.pave=[],pave=(k,x,y,w,h)=>P.push({k,x:Math.round(x),y:Math.round(y),w:Math.round(w),h:Math.round(h)}),prop=(k,x,y,a=0,w=10,h=10,hp=99)=>M.props.push({k,x,y,a,w,h,hp,z:0,up:0}),deco=(k,x,y,q)=>M.deco.push({k,x,y,q});
 const B=M.base={x0,x1,hy,ry,air,down,flip,n:2+(r()<.55)};
 // ulice: aleja od bramy, dojazd pod drzwi, ulica do płyty
 pave('road',1184,mid-12,gx+12-1184,24);if(mid<g0.base){pave('road',g0.x-38,mid,24,g0.base+34-mid);pave('road',g0.x-38,g0.base+10,gx+12-g0.x+38,24)}else pave('road',gx-12,g0.base+2,24,mid-g0.base);
 pave('road',1266,down?mid:hy+8,24,down?hy+32-mid:mid-hy-8);
 pave('apron',x0,hy-6,x1-x0,66);if(air){pave('run',x0,ry-24,x1-x0,48);pave('taxi',fx(1330,22),hy+60,22,17);pave('taxi',fx(1800,22),hy+60,22,17)}else pave('yard',x0,hy+60,x1-x0,64);
 // hangary to zwykłe budynki: mają drzwi, wnętrze i straż
 for(let i=0;i<B.n;i++){const x=fx(1304+i*134,BW);M.bs.push({kind:'hangar',no:i+1,x,base:hy,w:BW,d:BD,front:BF,seed:o.seed+x*3+i,done:false,ruin:false,I:null})}
 if(down)pave('road',fx(1405,24),mid,24,hy-mid);
 const rx=B.n==3?1720:1610;prop('ctl',fx(rx),hy-4,0,17,24);if(B.n==2)prop('booth',fx(1700),hy-8,0,11,16);
 for(let i=0;i<(air?2:3);i++)prop('tank',fx(1772+(i%2)*32),hy-(i<2?6:34),0,12,12,2);B.pad=[fx(1838),hy+26];
 if(air){prop('jet',fx(1322),ry,flip?Math.PI:0,24,6,4);B.run=M.props[M.props.length-1];if(B.n==3)prop('jet',fx(1552),hy+40,flip?2.2:.9,20,6,4);prop(r()<.6?'cargo':'jet',fx(1690),hy+42,flip?Math.PI:0,28,7,r()<.6?6:4);
  for(let x=x0+12;x<x1;x+=56){deco('rl',x,ry-25);deco('rl',x,ry+25)}deco('sock',fx(1850),hy+68)}
 else for(let i=0;i<9;i++){const x=1318+(i%5)*112+(i>4?56:0),y=hy+80+(i>4?34:0);if(r()<.25)continue;if(r()<.62)prop('cont'+(r()*3|0),fx(x),y,0,17,7);else deco('lorry',fx(x),y+2,r()<.5?-1:1)}
 // brama, znaki, latarnie
 prop('booth',1204,mid-22,0,11,16);deco('bar',1222,mid-14);deco('bar2',1222,mid+18);deco('sign',1170,mid-18);for(let x=1240;x<gx-20;x+=86)if(Math.abs(x-1278)>18)deco('lamp',x,mid+(x/86%2<1?-15:18));for(let x=x0+16;x<x1;x+=118)deco('lamp',x,hy+63);
 for(let i=0;i<5;i++){const x=fx(1660+r()*40),y=hy-16-r()*30;deco('barrel',x,y,r()<.5)}}

// model kontenera w trzech kolorach
[['#a8452f','#cc6a4a','#6f2a1c'],['#3f6a8a','#6a98b8','#26465e'],['#6a7a3f','#93a35f','#454f28']].forEach(([c,l,d],i)=>{mdl['cont'+i]=boxF(-17,17,-7,7,0,14,(g,w,h,s)=>{R(g,0,0,w,h,c);for(let x=1;x<w;x+=3)R(g,x,0,1,h,s=='r'?l:d);R(g,0,0,w,1,l);R(g,0,h-1,w,1,d);if(s=='s'){R(g,w/2,1,1,h-2,d);R(g,w/2-3,4,1,5,l);R(g,w/2+3,4,1,5,l)}})});
// uderzenia: punkt we współrzędnych modelu
const inProp=(p,x,y,m=0)=>{const a=x-p.x,b=y-p.y;if(p.k=='ctl'||p.k=='booth')return Math.abs(a)<p.w+m&&b>-p.h-m&&b<2+m;const c=Math.cos(p.a),s=Math.sin(p.a);return Math.abs(a*c+b*s)<p.w+m&&Math.abs(b*c-a*s)<p.h+m};
const solidProp=(x,y)=>M.props.some(p=>!p.z&&inProp(p,x,y));
function hitProp(p,n){if(p.hp>90||!M.props.includes(p))return;p.hp-=n;if(p.hp<=0)blastProp(p)}
function blastProp(p,rem){M.props=M.props.filter(q=>q!=p);const big2=p.k=='tank';scorch(p.x,p.y,big2?34:24);S.shake=24;for(let i=0;i<(big2?5:3);i++)puff(p.x+(i-1)*11,p.y-6-(i%2)*8,FIRE,30,4);if(rem){sfx.boom();return}
 ev('rm','props',p.id);boom(p.x,p.y);if(big2){M.foes.filter(e=>hyp(e.x-p.x,e.y-p.y)<62).forEach(e=>killFoe(e,lead()));for(const q of[...M.props])if(hyp(q.x-p.x,q.y-p.y)<44)hitProp(q,3);if(S.mode=='top'&&!S.ride)alive().filter(m=>hyp(m.x-p.x,m.y-p.y)<38).forEach(m=>hurt(m,m.x,m.y,'wybuch'));say('Paliwo poszło w górę!',90)}
 else{gain('scrap',p.k=='cargo'?5:4,p.x,p.y);say(p.k=='cargo'?'Transportowiec płonie!':'Myśliwiec nie wystartuje.',110)}}
function scorch(x,y,q){const g=M.ground.getContext('2d');for(let i=0;i<q*14;i++){const a=Math.random()*6.3,d=Math.random()**.7*q;R(g,x+Math.cos(a)*d*1.2,y+Math.sin(a)*d*.8,3,2,['#1c1a18','#2b2724','#3a342e'][i%3])}mipFix(x,y,q*1.2+4,q*.8+4)}

// --- malowanie nawierzchni
const DIG={0:[7,5,5,5,7],1:[2,6,2,2,7],2:[7,1,7,4,7],3:[7,1,3,1,7],7:[7,1,1,2,2],9:[7,5,7,1,7]};
const digit=(g,n,x,y,s,c,rot)=>DIG[n].forEach((b,j)=>{for(let i=0;i<3;i++)if(b>>(2-i)&1)rot?R(g,x+(rot>0?4-j:j)*s,y+(rot>0?i:2-i)*s,s,s,c):R(g,x+i*s,y+j*s,s,s,c)});
function paveBase(g){if(!M.pave)return;const b=M.biome,r=rng(M.o.seed+3),B=BI[b],S1=M.base,A=b=='desert'?['#675f52','#706859','#5c5548']:b=='snow'?['#5f666f','#69717a','#555b64']:['#4b4c52','#54555c','#424349'],C=b=='desert'?['#a89c82','#b3a78c','#9a8e75']:b=='snow'?['#9aa2ab','#a5adb6','#8c949d']:['#8b8b84','#96968f','#7e7e77'],W=b=='snow'?'#f4f8ff':'#e8e6da',Y='#e0b93a';
 const fill=(q,c)=>{R(g,q.x,q.y,q.w,q.h,c[0]);for(let i=0;i<q.w*q.h/26;i++)R(g,q.x+r()*(q.w-3),q.y+r()*(q.h-1),2+r()*2,1,c[1+(r()*2|0)]);for(let i=0;i<q.w*q.h/2600;i++){let x=q.x+r()*q.w,y=q.y+r()*q.h;for(let k=0;k<14;k++){if(x>q.x&&x<q.x+q.w-1&&y>q.y&&y<q.y+q.h)R(g,x,y,1,1,'#2c2c30');x+=1-r()*.6;y+=(r()-.5)*2.4}}},R2=(x,y,w,h,c)=>R(g,Math.round(x),Math.round(y),w,h,c);
 for(const q of M.pave){if(q.k!='road')continue;const v=q.h>q.w;R(g,q.x-2,q.y-2,q.w+4,q.h+4,B.d[1]);R(g,q.x-1,q.y-1,q.w+2,q.h+2,'#9d998a')}
 for(const q of M.pave){if(q.k=='road'||q.k=='taxi')fill(q,A);if(q.k=='apron'||q.k=='yard'){fill(q,C);for(let x=q.x+18;x<q.x+q.w;x+=20)R(g,x,q.y,1,q.h,C[2]);for(let y=q.y+16;y<q.y+q.h;y+=18)R(g,q.x,y,q.w,1,C[2]);for(let i=0;i<14;i++){const x=q.x+20+r()*(q.w-40),y=q.y+10+r()*(q.h-20);for(let k=0;k<26;k++)R(g,x+(r()-.5)*14,y+(r()-.5)*7,2,1,'rgba(20,20,24,.35)')}}}
 for(const q of M.pave){if(q.k!='road')continue;if(q.h>q.w)for(let y=q.y+16;y<q.y+q.h-16;y+=22)R2(q.x+11,y,2,12,Y);else for(let x=q.x+8;x<q.x+q.w-14;x+=22)R2(x,q.y+11,12,2,Y)}
 // przejście, linia zatrzymania, napis przy bramie
 const y=M.mid,gx=M.bs[0].x+48;for(let i=0;i<6;i++)R2(gx-44,y-10+i*4,13,2,W);R2(1234,y+1,3,10,W);for(let i=0;i<4;i++)R2(1262,y-10+i*6,3,3,W);
 // płyta: żółte linie od wrót do pasa
 for(const h of M.bs)if(h.kind=='hangar'){const x=h.x+48;R2(x-1,S1.hy+2,2,36,Y);for(let i=0;i<9;i++)R2(h.x+6+i*10,S1.hy+3,5,3,i%2?'#222':Y)}R2(S1.x0+8,S1.hy+38,S1.x1-S1.x0-16,2,Y);
 {const[px,py]=S1.pad;for(let a=0;a<120;a++)R2(px+Math.cos(a/19.1)*20,py+Math.sin(a/19.1)*17,2,2,W);R2(px-7,py-9,4,18,W);R2(px+4,py-9,4,18,W);R2(px-4,py-2,9,4,W)}
 for(const q of M.pave){if(q.k=='taxi')R2(q.x+10,q.y-22,2,q.h+30,Y);if(q.k=='yard')for(let x=q.x+24;x<q.x+q.w-20;x+=38)R2(x,q.y+6,2,q.h-14,W);
  if(q.k!='run')continue;const c=q.y+q.h/2;fill(q,['#3d3e44','#464750','#35363b']);for(let i=0;i<9;i++){const x=q.x+70+r()*110+(i%2?300:0),yy=c-9+r()*18;for(let k=0;k<30;k++)R(g,x+k*2,yy+(r()<.2?1:0),2,1,'#1f1f23')}
  for(const yy of[q.y+2,q.y+q.h-4])R2(q.x,yy,q.w,2,W);for(let x=q.x+76;x<q.x+q.w-80;x+=34)R2(x,c-1,20,2,W);for(const e of[q.x+8,q.x+q.w-32])for(let i=0;i<6;i++)R2(e,q.y+7+i*6,24,3,W);digit(g,0,q.x+38,c-9,3,W,1);digit(g,9,q.x+38,c+2,3,W,1);digit(g,2,q.x+q.w-54,c+2,3,W,-1);digit(g,7,q.x+q.w-54,c-9,3,W,-1)}
 // przyroda wraca na krawędzie: trawa, piach, śnieg
 const E=b=='jungle'||BI[b].sec?[B.g[0],B.tuft,B.g[3]]:b=='desert'?[B.g[0],B.g[2],B.d[2]]:['#ffffff','#eef7ff','#ddeeff'];for(const q of M.pave)for(let i=0;i<(q.w+q.h)*(b=='snow'?.8:.45);i++){const t=r()*2*(q.w+q.h),k=r()*5,on=t<q.w?[q.x+t,q.y+k-2]:t<2*q.w?[q.x+t-q.w,q.y+q.h-k]:t<2*q.w+q.h?[q.x+k-2,q.y+t-2*q.w]:[q.x+q.w-k,q.y+t-2*q.w-q.h];if(M.pave.some(o=>o!=q&&on[0]>o.x&&on[0]<o.x+o.w&&on[1]>o.y&&on[1]<o.y+o.h))continue;R(g,on[0],on[1],2+r()*3,1+r()*2,E[i%3])}
 // cienie stojących rzeczy
 for(const p of M.props){const w=p.k=='ctl'?40:p.k=='booth'?14:p.k=='tank'?16:p.k.startsWith('cont')?10:0;if(!w)continue;g.fillStyle='rgba(0,0,20,.3)';const a=p.k=='tank'?12:p.w-1,y0=p.k=='ctl'||p.k=='booth'?p.y-p.h+4:p.y-p.h,y1=p.k=='ctl'||p.k=='booth'?p.y:p.y+p.h-1;g.beginPath();g.moveTo(p.x+a,y0);g.lineTo(p.x+a+w,y0+w*.45);g.lineTo(p.x+a+w,y1+3);g.lineTo(p.x-a+6,y1+3);g.lineTo(p.x-a,y1);g.fill()}}

// --- hangar: ściana z blachy, łukowy dach, z góry i w 3D z tych samych obrazków
function dressHangar(b){const C=STEEL[M.biome],r=rng(b.seed),[w,g]=mk(288,160),[t,h]=mk(288,30),[f,k]=mk(96,BD),[o,q]=mk(96,BD+HCAP);
 const rib=(g,w,h)=>{R(g,0,0,w,h,C[0]);for(let x=0;x<w;x+=6){R(g,x,0,2,h,C[1]);R(g,x+4,0,1,h,C[2])}};rib(g,288,160);for(let i=0;i<60;i++)R(g,r()*288,r()*160,1+r()*2,3+r()*12,i%3?C[2]:'#8a5a3a');R(g,0,0,288,4,C[3]);R(g,0,4,288,2,C[4]);R(g,0,150,288,10,C[2]);
 R(g,36,28,216,132,C[4]);for(let i=0;i<4;i++)for(const s of[0,1]){const x=s?166+i*21:40+i*21;R(g,x,32,20,128,C[1+i%2]);R(g,x,32,1,128,C[3]);R(g,x+19,32,1,128,C[4]);R(g,x+3,44,14,12,'#24384a');R(g,x+3,44,14,2,'#7fa8c0');for(let y=70;y<150;y+=22)R(g,x+2,y,16,1,C[4])}
 R(g,124,32,42,128,'#0d1014');R(g,124,32,42,30,'#07090c');R(g,128,118,34,42,'#1a2026');poly2(g,'#39423a',[134,150,145,128,156,150]);R(g,143,120,4,12,'#4a5548');R(g,130,34,30,2,'#55606a');for(let i=0;i<18;i++){R(g,36+i*12,154,6,6,i%2?'#222':'#e0b93a')}R(g,124,154,42,6,'#0d1014');
 digit(g,b.no,60,78,9,'#e8e6da');digit(g,b.no,204,78,9,'#e8e6da');R(g,30,20,228,6,C[4]);R(g,30,20,228,1,C[3]);if(M.biome=='snow')for(let x=0;x<288;x+=5)R(g,x,6,4,3+r()*9,'#eef7ff');
 for(let x=0;x<288;x++){const y=Math.round(30-30*archU((x+.5)/288));R(h,x,y,1,30-y,x%6<2?C[1]:x%6==4?C[2]:C[0]);R(h,x,y,1,3,C[3])}R(h,132,8,24,14,C[4]);for(let i=0;i<4;i++)R(h,134,10+i*3,20,1,C[3]);
 for(let x=0;x<96;x++){const s=(x/96-.5)*2;R(k,x,0,1,BD,s<-.45?C[3]:s<.1?C[1]:s<.55?C[0]:C[2])}for(let y=3;y<BD;y+=6){R(k,0,y,96,1,C[2]);R(k,0,y+1,96,1,C[3])}for(const y of[12,30])for(const x of[22,66]){R(k,x,y,10,9,'#5f8ea8');R(k,x,y,10,2,'#b7dcec')}digit(k,b.no,41,19,4,'#e8e6da');for(let i=0;i<40;i++)R(k,r()*96,r()*BD,2,3,'rgba(120,70,40,.5)');
 if(M.biome=='snow')for(let i=0;i<420;i++){const x=r()*96;if(Math.abs(x-48)<40)R(k,x,r()*BD,4,2,'#eef7ff')}if(M.biome=='jungle')for(let i=0;i<120;i++)R(k,r()*14,r()*BD,4,2,['#4c7c20','#335511'][i%2]);if(M.biome=='desert')for(let i=0;i<160;i++)R(k,80+r()*14,r()*BD,4,1,'#d3ae68');R(k,0,BD-2,96,2,C[3]);
 for(let x=0;x<96;x++)q.drawImage(f,x,0,1,BD,x,Math.round(HCAP-HCAP*archU((x+.5)/96)),1,BD);b.wall=w;b.gable=t;b.flat=f;b.roof=o;b.cap=HCAP}
const poly2=(g,c,p)=>{g.fillStyle=c;g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.fill()};
function hangar3(b){const t=b.tx||(b.tx={f:tex(b.wall,0,0,288,160,144,80),s:tex(b.wall,0,0,34,160,64,80,.24),n:tex(b.wall,0,0,34,160,96,80,.4),g:tex(b.gable,0,0,288,30,144,15),r:[...Array(8)].map((_,i)=>tex(b.flat,i*12,0,12,BD,12,BD))}),x0=b.x,x1=b.x+BW,y1=b.base,y0=b.base-BD,h=BF,H=HCAP;if(!sprOn)qb=null;
 quad3(t.n,[x1,y0,h],[x0,y0,h],[x1,y0,0]);quad3(t.g,[x1,y0,h+H],[x0,y0,h+H],[x1,y0,h]);quad3(t.s,[x1,y1,h],[x1,y0,h],[x1,y1,0]);quad3(t.s,[x0,y0,h],[x0,y1,h],[x0,y0,0]);
 for(let i=0;i<8;i++){const u=i/8,v=(i+1)/8;quad3(t.r[i],[x0+u*BW,y0,h+H*archU(u)],[x0+v*BW,y0,h+H*archU(v)],[x0+u*BW,y1,h+H*archU(u)])}quad3(t.f,[x0,y1,h],[x1,y1,h],[x0,y1,0]);quad3(t.g,[x0,y1,h+H],[x1,y1,h+H],[x0,y1,h]);flush3()}
// wnętrze: jedna wysoka hala, samolot na podnośnikach, piętra to pomosty z kraty
function hangarRoom(g,b){const C=STEEL[M.biome],r=rng(b.seed+5),k=(a,q)=>mixc(a,'#0a0e16',q);R(g,16,24,288,160,k(C[0],.3));for(let x=16;x<304;x+=8){R(g,x,24,3,160,k(C[1],.3));R(g,x+6,24,1,160,k(C[2],.42))}
 for(let x=16;x<304;x++){const y=Math.round(24-30*archU((x-15.5)/288));R(g,x,y,1,24-y,k(C[0],.62));R(g,x,y,1,2,C[3])}for(const y of[24,30]){R(g,16,y,288,2,k(C[3],.35))}for(let x=16;x<304;x+=16)limb(g,x,x/16%2?25:30,x+15,x/16%2?30:25,1,k(C[3],.45));
 for(const x of[34,112,206,284]){R(g,x,30,7,154,k(C[3],.55));R(g,x,30,1,154,k(C[3],.3));R(g,x+5,30,2,154,k(C[4],.5))}
 // kadłub w remoncie
 const a=k('#a3b39c',.16),l=k('#ccd9c4',.1),d=k('#6d7a64',.24);poly2(g,a,[60,112,84,98,214,96,262,104,286,112,262,120,214,126,90,126]);poly2(g,l,[84,98,214,96,262,104,286,112,214,102,84,103]);poly2(g,d,[90,126,214,126,262,120,286,112,214,119,84,119]);poly2(g,a,[66,110,58,58,80,58,108,98]);poly2(g,d,[58,58,80,58,82,63,59,63]);poly2(g,k('#5599cc',.1),[196,97,206,86,226,86,240,100]);poly2(g,k('#bbddff',.1),[200,95,207,88,216,88,208,95]);poly2(g,d,[118,116,176,116,150,134,96,134]);R(g,122,104,10,8,k('#cc2222',.15));for(let x=92;x<250;x+=17)R(g,x,99,1,24,d);
 for(const x of[104,190,240]){R(g,x,124,3,60,k('#e0b93a',.25));limb(g,x-8,183,x+1,150,2,k('#e0b93a',.3));limb(g,x+10,183,x+1,150,2,k('#e0b93a',.3))}for(const x of[132,226]){for(let y=26;y<96;y+=5)R(g,x,y,1,3,k('#c4ccd6',.4));R(g,x-3,94,7,4,k('#e0b93a',.4))}
 for(let i=0;i<6;i++)R(g,16,24+i,288,1,`rgba(0,0,17,${.5-i*.08})`)}
const grate=(g,a,y,w)=>{R(g,a,y,w,5,'#4a525c');R(g,a,y,w,1,'#c4ccd6');R(g,a,y+4,w,1,'#1c2026');for(let x=2;x<w-2;x+=5)R(g,a+x,y+2,3,1,'#14181d')};

// --- drobiazgi: płaskie obrazki
const decoS={lamp(x,y){R(X,x-1,y-34,2,34,'#4a4e57');R(X,x-1,y-34,1,34,'#7a808c');R(X,x-1,y-35,9,2,'#4a4e57');R(X,x+4,y-34,5,3,dark()>.1?'#fff2b0':'#9a9684');R(X,x-3,y-1,6,2,'#2f3238')},
 rl(x,y){R(X,x,y-2,2,2,'#333');R(X,x,y-3,2,1,dark()>.05||S.W&&S.W.grey>.6?((S.tick>>3)+x)%9<2?'#ffffff':'#88ccff':'#aab')},
 sock(x,y){R(X,x-1,y-30,2,30,'#c4ccd6');const w=S.W?S.W.wind:0,l=16;for(let i=0;i<l;i+=1){const q=i/l;R(X,x+i*(.35+.65*w),y-30+i*(1-w)*.9+Math.sin(S.tick/6+i*.5)*w*1.3,2,Math.max(2,5-i*.2),(i>>2)%2?'#eeeedd':'#ee6622')}},
 sign(x,y){R(X,x,y-18,2,18,'#7a808c');circle('#eeeedd',x+1,y-22,6,8);circle('#cc2222',x+1,y-22,5,8);R(X,x-2,y-23,7,2,'#ffffff')},
 bar(x,y){R(X,x-3,y-9,6,9,'#55585f');R(X,x-3,y-9,6,2,'#8a8f98');for(let i=0;i<9;i++)R(X,x-1+i*.9,y-13-i*4,3,4,i%2?'#eeeedd':'#cc2222')},
 bar2(x,y){for(const a of[-9,0,9]){R(X,x+a-4,y-5,7,5,'#a5a294');R(X,x+a-4,y-5,7,1,'#d0cdbf');R(X,x+a-2,y-4,2,3,'#cc2222')}},
 barrel(x,y,o){R(X,x-4,y,10,2,'rgba(0,0,20,.3)');R(X,x-4,y-9,8,9,o.q?'#a8452f':'#3f6a8a');R(X,x-4,y-9,2,9,o.q?'#dd7755':'#6a98b8');R(X,x-4,y-6,8,1,'#222');R(X,x-4,y-10,8,2,'#22262c')},
 lorry(x,y,o){truckAny(x,y,{d:o.q,a:0})}};
const shadowAt=(x,y,w,h)=>{for(let j=-2;j<3;j++){const q=Math.sqrt(1-j*j/7)*w;R(X,x-q,y+j*h/2.5,q*2,Math.ceil(h/2.5),'rgba(0,0,20,.28)')}};
function propSprite(x,y,p){if(p.k!='ctl'&&p.k!='booth'&&p.k!='tank'&&!p.k.startsWith('cont'))shadowAt(x+(p.z?p.z*.5:3),y+(p.z?p.z*.35:3),p.k=='cargo'?28:20,p.k=='cart'?6:12);const m=cabOf(p.k,p.a,p.up);X.drawImage(m.c,x+m.x,y+m.y-Math.round(p.z));if(p.k=='ctl'){const a=S.tick/20,w=Math.round(Math.cos(a)*9);R(X,x-Math.abs(w),y-83,Math.abs(w)*2+1,3,'#c4ccd6');if(S.tick%50<8)R(X,x-1,y-86,3,3,'#ff3322')}}
function prop3(p,q){if(p.k!='ctl'&&p.k!='booth'&&p.k!='tank'&&!p.k.startsWith('cont')){const g=proj(p.x,p.y);if(g.d>16)shadowAt(g.x,g.y,18*g.s,8*g.s*Math.max(.2,C3.p))}
 solid3(p.a||p.up?turnF(model(p.k),p.a,p.up):model(p.k),p.x,p.y,p.z);if(p.k=='ctl'){const t=proj(p.x,p.y-11,72);if(t.d>20){const w=Math.abs(Math.cos(S.tick/20))*9*t.s;R(X,t.x-w,t.y-2*t.s,w*2+1,Math.max(1,3*t.s),'#c4ccd6');if(S.tick%50<8)R(X,t.x-1,t.y-4*t.s,Math.ceil(2*t.s),Math.ceil(2*t.s),'#ff3322')}}}

// --- myśliwiec: startuje w połowie wyprawy, a od trzeciego dnia wraca z bombami. Zniszczony na ziemi nie wróci
function jetTick(){const B=M.base;if(!B||S.raid)return;const p=B.run,at=2600+M.o.seed%1700;
 if(p&&M.props.includes(p)&&S.tick>at){const f=Math.cos(p.a)<0?-1:1;if(!p.t){p.t=0;p.v=0;if(S.mode=='top'&&hyp(focus().x-p.x,focus().y-p.y)<700)say('Myśliwiec startuje!',110);noise(2.2,.35,900)}p.t++;p.v=Math.min(5,p.v+.021);p.x+=f*p.v;if(p.t%26==0)noise(.6,.22,700);if(p.v>2.7){p.up=Math.min(.24,p.up+.01);p.z+=p.up*p.v}
  if(S.tick%2==0&&p.t<400&&S.fx.length<160)S.fx.push({x:p.x-f*25,y:p.y-7-p.z,vx:-f*.8,vy:-.1,c:S.tick%4?'#ffaa44':'#ddeeff',l:9});if(!p.z&&S.mode=='top'&&!S.ride)for(const m of alive())if(Math.abs(m.x-p.x)<24&&Math.abs(m.y-p.y)<8)hurt(m,m.x,m.y,'samolot');
  if(p.x<-400||p.x>MW+400){M.props=M.props.filter(q=>q!=p);if(M.o.day>2)M.air={t:-900}}}
 const a=M.air;if(!a)return;if(a.t<0){if(S.mode!='top'||S.tower)return;if(++a.t==0){a.y=focus().y;a.tx=focus().x;say('Nalot! Uciekajcie na bok!',150);sfx.turn()}return}
 if(++a.t<110)return;if(!a.p){a.p={k:'jet',x:a.tx-700,y:a.y+4,a:0,w:0,h:0,hp:99,z:78,up:0};M.props.push(a.p);noise(2.4,.4,800)}a.p.x+=7;if(!guest()&&!a.done&&a.p.x>a.tx-190){a.n=(a.n||0)+1;if(a.n%7==1){const i=a.n/7|0;etoss(a.p.x,a.y-60,a.tx-75+i*50,a.y+(i%2?9:-9));if(i==3)a.done=1}}
 if(a.p.x>a.tx+800){M.props=M.props.filter(q=>q!=a.p);M.air=null}}
