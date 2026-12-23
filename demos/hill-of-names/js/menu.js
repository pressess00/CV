// Tytuł i menu: jezioro nocą, wzgórze z krzyżami na tle księżyca, dowódca przy ogniu.
// Tło to malowany pas nieba i jego odbicie z półcieniem, linia po linii; ludzie, ogień i brzeg to bryły jak przy ognisku.
const MN={t:0,hold:0,pg:'',want:'',fade:0,then:null,cam:null,im:0,back:null,fl:0,fx:0,boom:0};
const MOODS={noc:{sk:['#05071c','#080a26','#0c0f32','#12143e','#1a1a4a','#262054','#34285c','#463262','#5c3c64','#744a62'],m:'#f4eed8',m2:'#c8bea0',far:'#241c40',far2:'#4a3560',hill:'#101c24',edge:'#4c6a6c',cl:'#3a2a5c',amb:[.17,.19,.32],sky:[.2,.27,.5]},
 zmierzch:{sk:['#0c0a24','#180f2e','#281638','#3c1c40','#562446','#742e46','#943c42','#b4503c','#d46c3c','#f09048'],m:'#ffe0a0',m2:'#f0b868',far:'#4a2038',far2:'#a04a44',hill:'#1c1420',edge:'#8a4a40',cl:'#6a2a44',amb:[.24,.17,.24],sky:[.5,.26,.22]},
 snieg:{sk:['#060c1c','#0a1428','#101e36','#162a44','#1e3650','#28445c','#345268','#426274','#527280','#64828c'],m:'#eef4f4',m2:'#b8c8d0',far:'#24384c',far2:'#a8bcc8',hill:'#1c2c3a',edge:'#c4d4dc',cl:'#3a5268',amb:[.2,.24,.32],sky:[.26,.34,.46],snow:1},
 swit:{sk:['#16285a','#20386c','#2e4a7e','#44608e','#647a9c','#8a92a2','#b4a49c','#d8b490','#f0c88c','#ffe0a4'],m:'#fff4c8',m2:'#ffe8a8',far:'#5a6484',far2:'#c8a494',hill:'#24382c',edge:'#a4a868',cl:'#c89c94',amb:[.36,.36,.42],sky:[.6,.5,.36]}};
// noc zależy od dnia kampanii, świt przychodzi dopiero po wojnie
const menuMood=()=>!G?'noc':G.over=='win'?'swit':['noc','zmierzch','noc','snieg'][G.day%4];
const LAKE=[10,230],shoreY=x=>690+Math.sin(x/170)*60+Math.sin(x/61+1)*26,hillM=x=>62-Math.max(0,Math.sin(clamp((x-190)/310,0,1)*3.1416))**.8*37-Math.sin(x/13)*.9|0;
let menuArt=null,menuShore=null;
// malowane warstwy: niebo z gwiazdami, góry, wzgórze z krzyżami i świerki; powstają raz na porę i liczbę krzyży
function menuLayers(){const k=menuMood(),n=G?Math.min(G.dead.length,44):0,old=!G||G.tale.end!='imie',key=k+n+old;if(menuArt&&menuArt.key==key)return menuArt;const D=MOODS[k],r=rng(29),[sky,s]=mk(320,240),[far,f]=mk(2012,64),[hil,h]=mk(2012,64),[wood,o]=mk(2012,64),HX=686;
 R(s,0,0,320,240,D.sk[0]);for(let y=0;y<120;y++)R(s,0,239-y,320,1,D.sk[Math.max(0,9-(y/12|0))]);for(let i=1;i<10;i++)for(let x=0;x<320;x+=4){R(s,x+(i%2)*2,120+i*12-1,2,1,D.sk[i]);R(s,x+2-(i%2)*2,120+i*12-3,1,1,D.sk[i])}
 if(k!='swit')for(let i=0;i<210;i++){const x=r()*320|0,y=r()**1.3*200|0,q=r();R(s,x,y,q>.96?2:1,1,q>.75?'#ffffff':q>.4?'#8a90c4':'#4c5288')}
 // pasy na pełny obrót: okresy dobrane tak, żeby końce się schodziły
 for(let x=0;x<2012;x++){const w=x*6.28318/2012,y=40-Math.abs(Math.sin(w*6+.7))*22-Math.abs(Math.sin(w*15+2))*8-Math.sin(w*64)|0;R(f,x,y,1,64,D.far);R(f,x,y,1,Math.sin(w*6+.7)*Math.cos(w*6+.7)>0?1:3,D.far2)}
 for(let x=0;x<2012;x++){const y=hillM(x-HX);R(h,x,y,1,64,D.hill);if(y<60)R(h,x,y,1,1,D.edge)}for(let i=0;i<110;i++){const x=195+r()*300|0,y=hillM(x)+3+r()*30|0;if(y<62)R(h,x+HX,y,2,1,mixc(D.hill,D.edge,.3))}h.translate(HX,0);
 const cross=(x,y,q,c,c2)=>{R(h,x,y-q,2,q,c);R(h,x-3,y-q+3,8,2,c);if(c2){R(h,x+1,y-q+5,1,q-5,c2)}},lit=D.snow?'#e4ecf0':'#d8ccb4';
 for(let i=0;i<n;i++){const w=i/11|0,c=i%11,x=346+(c%2?1:-1)*((c+1)>>1)*17+(w%2)*8+(w?0:9),y=hillM(x)+(w?4+w*8:1);w?cross(x,y,8,lit,mixc(lit,D.hill,.6)):cross(x,y,10,'#0a0a16')}
 // pierwszy krzyż stoi od zawsze, trochę krzywy
 if(old){const y=hillM(345);R(h,344,y-8,2,9,'#0a0a16');R(h,345,y-14,2,7,'#0a0a16');R(h,341,y-10,4,2,'#0a0a16');R(h,344,y-11,6,2,'#0a0a16')}
 h.setTransform(1,0,0,1,0,0);const spruce=(g,x,y,H,c)=>{for(let j=0;j<H;j++){const w=(j%5)*.7+j*.17|0;R(g,x-w,y-H+j,w*2+1,1,j%5==4&&D.snow?'#8aa0ac':c)}};
 for(let i=0;i<190;i++){const x=r()*2012|0;if(x>HX+205&&x<HX+486)continue;spruce(h,x,63,12+r()*20|0,'#0a101c')}
 // za plecami las stoi blisko, od strony jeziora go nie ma
 for(const[n,y,q,c]of[[230,56,20,mixc('#0a101c',D.far,.45)],[210,64,26,'#0a101c']])for(let i=0;i<n;i++){const x=r()*2012|0,e=Math.abs(x-1006);if(e<430)continue;spruce(o,x,y,q*.6+r()*q*Math.min(1,(e-400)/160)|0,c)}for(let x=0;x<2012;x++)if(Math.abs(x-1006)>=430)R(o,x,54+Math.sin(x/9)*2,1,12,'#0a101c');
 return menuArt={key,k,D,sky,far,hil,wood}}
// brzeg: ziemia przycięta do linii wody, kamienie, pnie świerków po bokach
function menuLand(){if(menuShore)return menuShore;const F=fireParts(),f=[],rs=[0,50,95,140,190,250,330,440,600,900,1500,3000,7000],n=48,r=rng(17),GR={...F.GR,k:.24},DR={...F.DR,k:.2},p=(q,a)=>{const x=LAKE[0]+Math.cos(a)*q,y=LAKE[1]+Math.sin(a)*q;return[x,Math.min(y,shoreY(x)),0]};
 for(let i=0;i+1<rs.length;i++)for(let j=0;j<n;j++){const a=j/n*6.2832,b=(j+1)/n*6.2832,m=i<3?DR:GR,q=i?[p(rs[i],a),p(rs[i+1],a),p(rs[i+1],b),p(rs[i],b)]:[p(0,0),p(rs[1],a),p(rs[1],b)];if(q.every(v=>v[1]>=shoreY(v[0])-1))continue;f.push({p:q,m})}
 const st=[],SN=mat('#6c6a6c',{sp:.1}),MS1=mat('#4a5a34');for(const[x,y,q]of[[-330,-20,26],[-304,24,15],[205,30,19],[236,56,28],[-120,-560,24],[-90,-590,14],[380,-430,22],[-420,-380,26],[-330,430,30],[60,600,22],[96,612,13],[-110,640,18],[-470,250,40],[330,480,34]])st.push(...move3([...loft([ell(q*1.1,q*1.25,-3,8),ell(q*1.1,q*1.3,q*.35,8),ell(q*.75,q*.85,q*.8,8)],SN),...loft([ell(q*.78,q*.88,q*.78,8),ell(q*.4,q*.5,q*.95,8)],MS1)],m3m(m3t(x,y,0),m3z(r()*6))));
 const BK=mat('#5e4636'),BD=mat('#463226'),GN=mat('#243a2c'),G3N=mat('#1a2c24'),tr=[],trs=[];for(const[x,y,q,h]of[[-560,420,17,900],[560,470,18,900],[330,-820,17,900],[-250,-900,19,900],[-690,-560,17,900],[700,-520,18,900]]){const t0=tr.length;tr.push(...loft([ell(q*1.7,q*1.7,-2,9),ell(q*1.1,q*1.1,24,9),ell(q,q,120,9),ell(q*.8,q*.8,h*.5,9),ell(q*.5,q*.5,h,9)],[BD,BK,BK,BK]).map(e=>({...e,p:e.p.map(v=>[v[0]+x,v[1]+y,v[2]])})));
  for(let i=0;i<5;i++){const a=r()*6.28,z=190+i*62+r()*30,L=60+r()*60;tr.push(...boneF([x,y,z],[x+Math.cos(a)*L,y+Math.sin(a)*L,z-16-r()*20],[[0,3],[1,1]],BD,[0,0,1],5));// igły: rząd wiszących trójkątów po obu stronach gałęzi
   for(let t=.18,j=0;t<1.08;t+=.085,j++)for(const s of[-1,1]){const X2=Math.cos(a),Y2=Math.sin(a),c=[x+X2*L*t,y+Y2*L*t,z-18*t],l=(30-16*t)*(.8+r()*.5),w=[c[0]+X2*l*.5-Y2*s*l*.8,c[1]+Y2*l*.5+X2*s*l*.8,c[2]-l*.75],q=[c,[c[0]+X2*10,c[1]+Y2*10,c[2]+1],w];tr.push({p:q,m:j%2?GN:G3N},{p:[...q].reverse(),m:j%2?GN:G3N})}}trs.push([x,y,pack3(tr.splice(t0))])}
 // pomost: deski na palach
 const WD=mat('#5c4a3c'),W2=mat('#483a30'),pr=[];for(let i=0;i<9;i++)pr.push(...pbox(-34+r()*4,34-r()*4,i*22,i*22+19,14,18,i%2?WD:W2));for(const y of[40,110,190])for(const s of[-1,1])pr.push(...pcyl('z',-10,y>150?46:20,4,W2,6,[s*32,y]));
 const IR=mat('#3a3d44',{sp:.4}),lamp=[...lathe('z',[[0,9],[3,9],[4,7]],IR,8),...lathe('z',[[20,8],[22,8],[27,3],[30,3]],IR,8),...[0,1,2,3].flatMap(i=>pcyl('z',3,21,.8,IR,4,[Math.cos(i*1.57+.3)*7.4,Math.sin(i*1.57+.3)*7.4])),...ptube('y',-.7,.7,8.4,7,IR,12,[0,27]).filter(e=>e.p.every(p=>p[2]>24))];
 return menuShore={lamp:pack3(move3(lamp,m3s(1.05))),land:pack3(f),stones:pack3(st),trees:trs,pier:pack3(move3(pr,m3t(-190,640,0)))}}
const menuPal=()=>['#05071c','#0a0a16','#ffffff','#f0a060','#cc6c38','#a04a24','#ffc890','#e08850','#b05a30','#6e3018','#3c1c14','#d8a050','#a87a44','#7c5a38','#4c3a28','#2c241c','#17191a','#d8ccb4','#3a3d44','#5b616b','#1c2444','#2c3a58','#1a2c24','#3a4a2c',...army().c,'#8a2018','#c9983a','#8890a4'];
const CAMS={hold:[0,520,210,150],hill:[120,820,190,124]};
function menuTick(){MN.t+=calm?60:1;ringTick();
 if(MN.fade>0&&++MN.fade>(calm?2:16)){const f=MN.then;MN.fade=0;MN.then=null;if(f)f();return}
 // dalekie działa: błysk za górami, grzmot dochodzi później
 if(!calm){if(MN.fl>0)MN.fl--;if(MN.t%50==0&&Math.random()<.11&&!(G&&G.over)){MN.fl=14;MN.fx=30+Math.random()*260;MN.boom=70+Math.random()*50|0}if(MN.boom>0&&--MN.boom==0)noise(2.2,.16,130);if(MN.t%7==0&&Math.random()<.4)noise(.03+Math.random()*.03,.05+Math.random()*.07,3400)}
 // gamepad
 for(const[k,f]of[['u',()=>menuMove(-1)],['d',()=>menuMove(1)],['l',()=>menuSide(-1)],['r',()=>menuSide(1)],['f',menuHit],['a',menuHit],['q',menuBack],['w',menuBack]])if(K[k]){K[k]=0;f()}
 const E=$('start');if(!MN.hold&&E.classList.contains('soon')&&MN.t>MN.ui)E.classList.remove('soon')}
function menuDraw(){sceneDraw();X.drawImage(MN.back,0,0);lensCut();ringMarks();menuLogo();
 menuFade(MN.fade?MN.fade/15:MN.t<14&&!calm?1-MN.t/14:0)}
// przejście gaśnie rastrem, jak na starym ekranie tytułowym
function menuFade(q){if(q<=0)return;const n=Math.min(16,q*17|0);X.fillStyle='#000';for(let y=0;y<4;y++)for(let x=0;x<4;x++)if(BAY[y*4+x]<n)for(let b=y;b<200;b+=4)X.fillRect(x,b,1,1),menuDots(x,b)}
// napis: na początku pośrodku, potem odjeżdża w lewo, a gdy kamera się odwraca, ucieka w górę; ostry także przy dużych pikselach
function menuLogo(){MN.ly=lerp(MN.ly||0,!MN.hold&&Math.abs(PN.y)>.6?1:0,calm?1:.09);const up=Math.round(MN.ly*90);MN.lp=lerp(MN.lp??(MN.hold?0:1),MN.hold?0:1,calm?1:.036);if(!['how','hill','set'].includes(MN.pg)){const a=MN.lp,w1=logoW('HILL OF')*3,w2=logoW('NAMES')*3;logoLine('HILL OF',Math.round(lerp(160-w1/2,14,a)),Math.round(lerp(16,13,a))-up,3);logoLine('NAMES',Math.round(lerp(160-w2/2,14,a)),Math.round(lerp(44,41,a))-up,3)}}
const menuDots=(x,y)=>{for(let a=x+4;a<320;a+=4)X.fillRect(a,y,1,1)};
// scena liczy się co drugi krok gry, a podczas obrotu w każdym, jeśli komputer nadąża; na słabym rzadziej, żeby reszta szła płynnie
function sceneDraw(){const turn=Math.abs(PN.v)>.002;if(!MN.im||S.tick-(MN.at||0)>=g3pace(PN.ms,turn)||S.tick<MN.at){const t=performance.now();menuScene();PN.ms=lerp(PN.ms,performance.now()-t,.1);MN.im=1;MN.at=S.tick}}
function menuScene(){const A=menuLayers(),D=A.D,T=S.tick,P=fireParts(),W=menuLand(),B=HI;if(!MN.back){[MN.back,MN.g]=mk(320,200);[MN.far,MN.fg]=mk(320,200)}
 if(!MN.cam)MN.cam=[...ringWant()];const[cx,cy,cz,hy0]=MN.cam,bob=calm?0:Math.sin(T/190)*1.2,hy=Math.round(hy0+bob),yaw=Math.round((PN.y+(calm?0:Math.sin(T/310)*.014))*320.2)/320.2,e=[cx,cy,cz],dst=1000,C=PN.C=g3cam(e,[e[0]+Math.sin(yaw)*dst,cy+Math.cos(yaw)*dst,cz+(hy-100)/320*dst],320);
 // tło to pasy przesuwane o kąt kamery: cały obrót ma 2012 punktów
 const X0=X,pan=yaw*320.2,wx=v=>v-Math.round(v/2012)*2012,front=Math.abs(wx(pan))<620,strip=(im,y)=>{const w=im.width;let x=(160-w/2-Math.round(pan))%w;if(x>0)x-=w;for(;x<320;x+=w)if(x+w>0)MN.fg.drawImage(im,x,y)};
 // niebo i woda same w sobie co drugi obraz, chyba że kamera się ruszyła
 const fk=[Math.round(pan),hy,A.k,A.D.sk[0]].join();if(!MN.im||MN.fk!=fk||(MN.fn=(MN.fn||0)+1)%2==0){const g=X=MN.fg;MN.fk=fk;
 {const s=((-Math.round(pan))%320+320)%320;g.drawImage(A.sky,s,hy-240);if(s)g.drawImage(A.sky,s-320,hy-240)}if(hy>240)R(g,0,0,320,hy-240,D.sk[0]);if(A.k!='swit')for(let i=0;i<9;i++)if((T/11+i*13|0)%23<3)R(g,(((i*71+19-pan)%320)+320)%320,hy-70-(i*37)%110,1,1,D.sk[4]);
 // błysk artylerii
 if(MN.fl>0){const q=MN.fl/14,x=wx(MN.fx-pan);for(const[a,c]of[[46,'#6a3a54'],[30,'#a85a50'],[16,'#ffcc88']])circle(c,x,hy-26,a*(.5+q*.5),14)}
 const mx=Math.round(160+wx(28-pan)),moon=mx>-60&&mx<380,my=hy-(A.k=='swit'||A.k=='zmierzch'?34:46),disc=(q,c)=>{for(let j=-q;j<=q;j++){const w=Math.round(Math.sqrt(q*q-j*j));R(g,mx-w,my+j,w*2,1,c)}};if(moon){disc(27,D.sk[8]);disc(24,D.m);if(A.k!='zmierzch'&&A.k!='swit'){for(const[x,y,a,b]of[[-12,-9,9,5],[-8,-5,4,3],[6,-14,6,3],[5,5,10,6],[9,10,5,3],[-9,9,5,3]])R(g,mx+x,my+y,a,b,D.m2)}}
 for(const[n,v,y,q]of[[9,.035,64,1],[7,.06,30,.8]])for(let i=0;i<n;i++){const x=((i*(2012/n)+i*i*37+T*v-pan)%2012+4024)%2012-80,yy=hy-y-(i*23%26);if(x>330)continue;R(g,x,yy,64*q,2,D.cl);R(g,x+12,yy-2,34*q,2,D.cl);R(g,x-9,yy+2,48*q,2,D.cl);R(g,x+18,yy+4,26*q,1,D.cl)}
 // śmigłowiec wraca co jakiś czas
 {const u=(T+500)%2300;if(u<560&&!calm&&front){const x=350-u*.72-wx(pan),y=hy-78+Math.sin(u/50)*3;heliPoly(x,y,.2,u,'#0a0a16','#1c2444','#2c3a58');if(u%40<6)R(g,x+14,y-4,2,2,'#ff5533')}}
 strip(A.far,hy-46);strip(A.hil,hy-62);
 // woda: odbicie półcieniem, każda linia faluje osobno; za plecami jest tylko ziemia
 const yb=front?200:Math.min(200,hy+16),im=g.getImageData(0,0,320,200),d=new Uint32Array(im.data.buffer),wb=c32(mixc(D.sk[5],'#000022',.4))>>>2&0x3f3f3f,s8=c32(D.sk[8]),s7=c32(D.sk[7]),dm=c32(D.m);for(let y=hy;y<yb;y++){const j=y-hy,s=Math.max(0,hy-2-Math.round(j*1.12+Math.sin(j*.7+T*.05)*1.2)),wob=Math.round(Math.sin(j*.55-T*.09)*(1+j*.06)+Math.sin(j*1.7+T*.05)*.8);for(let x=0;x<320;x++){const c=d[s*320+clamp(x+wob,0,319)];d[y*320+x]=((c>>>1&0x7f7f7f)+wb&0xf0f0f0|0xff000000)>>>0}
  if(j%3==1){const n=3+j*.12;for(let i=0;i<n;i++){const x=(Math.sin(i*91.7+j*37.3)*.5+.5)*340+Math.sin(T*.02+i+j)*6|0,l=2+j*.09|0;if((T>>3)+i*5+j*3&3)continue;for(let q=x;q<x+l&&q<320;q++)if(q>=0)d[y*320+q]=s8}
   if(moon){const l=Math.round((3+j*.16)*(1+Math.sin(T*.11+j*1.9)));for(let q=mx-l;q<mx+l;q++)if(q>=0&&q<320&&(q+j&3))d[y*320+q]=dm}}}
 for(let x=0;x<320;x++)d[hy*320+x]=s7;
 // mgła nad wodą, dwa pasy rastra
 if(!calm&&front)for(const[y,v,c]of[[4,.11,s7],[9,-.07,c32(D.sk[6])]])for(let x=0;x<320;x++){const q=x+Math.round(pan),h=3+Math.sin((q+T*v*4)/41)*2.4+Math.sin((q-T*v*2)/17)*1.4|0;for(let j=0;j<h;j++)if((x+j*2+(y&1))%4==0)d[(hy+y-j)*320+x]=c}g.putImageData(im,0,0);strip(A.wood,hy-56)}
 const g=X=MN.g;g.drawImage(MN.far,0,0);
 // bryły
 const dead=G&&!G.men.length,fl=(calm?1:1+Math.sin(T*.31)*.07+Math.sin(T*.83+1)*.05+Math.sin(T*.13)*.05)*(dead?.55:1),lf=calm?1:1+Math.sin(T*.19)*.03,fp=[LAKE[0],LAKE[1],0],lp=[LAKE[0],LAKE[1],58],I=m3t(0,0,0),Fm=m3t(...fp),L={amb:D.amb,dir:[{d:vn([.25,.85,.45]),c:D.sky},{d:vn([-.35,-.9,.45]),c:D.amb.map(v=>v*1.5)}],pt:[{p:[LAKE[0]+Math.sin(T*.2)*3,LAKE[1]+Math.cos(T*.27)*3,52],c:[2.9*fl,1.56*fl,.62*fl],r:220},...yardLights(C,lf)],rim:[16,24,46]},atFire=yardSee(C,LAKE[0],LAKE[1],190);
 const men=!atFire?[]:G?G.men.slice(0,8):mustMen(armyId()),gone=G&&G.dead.at(-1),ghost=atFire&&(dead||gone&&gone.day>=G.day-2&&men.length<8),cur=G?G.arms.cur:army().g.kb,on=G?G.arms.fit[cur]:{},camo=G?G.arms.camo[cur]:'stal',
  seat=i=>m3m(m3t(LAKE[0]+Math.cos(YSEAT[i])*122,LAKE[1]+Math.sin(YSEAT[i])*122,0),m3z(YSEAT[i]+3.1416)),logAt=M=>{const K1=m3m(M,m3t(-8,0,0));g3mesh(B,C,P.log,K1,L,4);g3shade(B,C,P.log,K1,lp,0)},figs=men.map((m,i)=>{const po=seatPose(m,i);return figure(m,armyId(),po,{gun:po=='sit'||po=='butt'?cur:'',on,camo,lod:0})});
 usePal('menu'+armyId(),menuPal);g3base(B,MN,C,()=>{if(front){g3mesh(B,C,W.pier,I,L,4)}for(const[x,y,K]of W.trees)if(yardSee(C,x,y,90))g3mesh(B,C,K,I,L,4);g3mesh(B,C,W.stones,I,L,4);if(atFire){g3mesh(B,C,P.pit,Fm,L,3);g3shade(B,C,W.stones,I,lp,0)}
 yardDraw(B,C,L,T,lp);
  men.forEach((m,i)=>{const M=seat(i);logAt(M);g3shade(B,C,figs[i].b,M,lp,0)});
  // pusta kłoda po poległym: hełm na karabinie
  if(ghost){const M=seat(men.length),q=gunMesh(army().g.kb,{},'stal',0),K1=m3m(M,m3t(6,0,72),m3y(1.5));if(!dead)logAt(M);g3mesh(B,C,q,K1,L,5);g3mesh(B,C,P.helm,m3m(M,m3t(6,0,104)),L,5);g3shade(B,C,q,K1,lp,0)}
  g3land(B,C,W.land,I,L)});
 men.forEach((m,i)=>{const M=seat(i);g3snap(B,MN,C,i,figs[i],m3p(M,[0,0,60]),D2=>figDraw(D2,C,figs[i],M,L,20+i,calm?0:T/16+i*2,calm?0:Math.sin(T/70+i*1.9)*.3,Math.sin(T/90+i)*.05))});
 g3ink(B);usePal();ringLit(B);if(atFire)flames(B,C,T,fp,dead?.45:1);yardGlow(B,C,T);{const q=g3at(B,C,[LAKE[0],LAKE[1],40]);if(q.z>20){CP.fs=q.s;CP.fx=q.x;CP.fy=q.y}CP.hy=hy;CP.hx=160+wx(-1006+686+345-pan)}g.drawImage(g3show(B),0,0);
 if(D.snow)for(let i=0;i<120;i++){const z=1+i%3,x=((i*53.7+Math.sin(T/60+i)*8-T*.12*z-pan*(.4+z*.3))%330+330)%330-5,y=(i*31.3+(calm?0:T*.22*z))%206-4;R(g,x,y,z>2?2:1,z>2?2:1,z>1?'#ffffff':'#a8b8c8')}
 X=X0}

// --- lista i podstrony; tekst leży na obrazie, bez ramek
const crtSet=()=>document.querySelector('.scr').classList.toggle('crt',!!OPT.crt);
const menOf=n=>n==1?'jeden żołnierz':n+' '+odm(n,'żołnierz','żołnierzy','żołnierzy');
const menuNote=()=>G.over=='win'?'Wojna skończona. Kronika czeka.':G.over?'Oddział leży na wzgórzu.':G.raidNow?'Nocny atak! Broń obozu.':`Dzień ${G.day}, ${menOf(G.men.length)}`;
const mBtn=(id,t,s='',x='')=>`<button id="m-${id}" data-m="${id}" ${x}>${t}${s?`<small>${s}</small>`:''}</button>`;
const lvl=v=>`<i class="lv" style="--v:${v}"></i>`,yesNo=v=>v?'tak':'nie';
// wiersze ustawień: nazwa, wartość do pokazania, zmiana o krok
const OPTS={mus:['Muzyka',()=>lvl(sound&&music?OPT.mus:0),d=>{if(!sound||!music){if(d<0)return;sound=music=true;if(OPT.mus)return}OPT.mus=clamp(OPT.mus+d,0,10)}],
 sfx:['Efekty',()=>lvl(sound?OPT.sfx:0),d=>{if(!sound){if(d<0)return;sound=true;if(OPT.sfx)return}OPT.sfx=clamp(OPT.sfx+d,0,10)}],
 mys:['Mysz w jaskini',()=>Math.round(MS.sp*100)+'%',d=>{mouseSpeed(d*.1);say('',1)}],
 pix:['Wielkość pikseli',()=>PIXN[OPT.pix],d=>{OPT.pix=(OPT.pix+d+4)%4}],
 gl:['Wygładzanie',()=>GLN[OPT.gl],d=>{OPT.gl=(OPT.gl+d+3)%3}],
 crt:['Linie kineskopu',()=>yesNo(OPT.crt),()=>{OPT.crt^=1;crtSet()}],
 shk:['Wstrząsy obrazu',()=>yesNo(OPT.shk),()=>{OPT.shk^=1}],
 tut:['Samouczek',()=>yesNo(!G.tut),()=>{G.tut=G.tut?0:1;save()},()=>!!G],
 ful:['Pełny ekran',()=>yesNo(document.fullscreenElement),()=>full()]};
const HOWTO=[['Pierwszy dzień',[['1','W obozie wybierz misję'],['2','Wejdź do bunkra i zrób swoje'],['3','Wróć do śmigłowca albo idź na zachód'],['4','Wytwarzaj, lecz, śpij'],['5','Trzy plany otwierają kwaterę']]],
 ['W polu',[['Lewy','prowadzi oddział'],['Prawy','strzela'],['G','granat'],['E','akcja'],['B','opatrunek'],['X','inna broń'],['R','przeładuj'],['Q','inny dowódca'],['V','widok'],['M','mapa, gdy ją znacie'],['P','pauza']]],
 ['W bunkrze',[['A D','chodzi'],['W','skok i drabina'],['S','kuca, z A lub D się skrada'],['E','drzwi, dźwignia, cios od tyłu'],['Q','gwizd wabi wartownika']]],
 ['W jaskini',[['Klik','chwyta mysz'],['Esc','puszcza mysz'],['Prawy','celuje'],['- +','szybkość myszy']]]];
const TOUCH=['Dotykiem',[['Kółko','prowadzi oddział'],['Palec','stuknij: idzie albo strzela'],['Ogień','strzela'],['Akcja','drzwi, skrzynki, odlot'],['Granat','rzuca'],['Opatrz','leczy rannego'],['Zmień','inny dowódca, w bunkrze gwizd'],['Broń','inna broń'],['Ładuj','nowy magazynek']]],TOUCH2=['W jaskini',[['Kółko','chodzi'],['Palec','przeciągnij obraz: rozglądanie']]],TOUCH3=['W obozie',[['Palec','przeciągnij: obrót'],['Stuknij','wybiera rzecz']]];
const howto=()=>coarse()?[HOWTO[0],TOUCH,TOUCH2,TOUCH3]:HOWTO;
function menuUI(){const E=$('start'),p=MN.pg;if(S.look!='menu')return;
 if(MN.hold){E.innerHTML=`<button id="m-fire" class="press" data-m="fire">${coarse()?'Dotknij ekranu':'Naciśnij ogień'}</button>`;E.dataset.pg='';return}
 const back=mBtn('back','Wróć');let h='';
 if(!p)h=ringNav();
 else if(p=='ask')h=`<div class="mlist"><h2>Od nowa?</h2><p>Ta kampania przepadnie: ${menuNote().toLowerCase()}. Krzyże i zeszyt zostają.</p>${mBtn('back','Zostań')}${mBtn('army','Zacznij od nowa')}</div>`;
 else if(p=='duo')h=`<div class="mlist"><h2>Gra we dwóch</h2><p>Jeden generuje klucz, drugi go wpisuje. Każdy prowadzi własny oddział.</p>${mBtn('keynew','Wybierz armię','Klucz czeka zaraz po starcie.')}${back}</div>`;
 else if(p=='set')h=`<div class="mlist opts2"><h2>Ustawienia</h2>${Object.keys(OPTS).filter(k=>!OPTS[k][3]||OPTS[k][3]()).map(k=>`<button id="o-${k}" data-opt="${k}"><span>${OPTS[k][0]}</span><b><u data-d="-1"></u>${OPTS[k][1]()}<u data-d="1"></u></b></button>`).join('')}${back}</div>`;
 else if(p=='how')h=`<div class="mpan"><div class="mscroll how" tabindex="0">${howto().map(([t,L],i)=>`<section class="h${i}"><h2>${t}</h2><dl>${L.map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></section>`).join('')}</div><div class="mlist">${back}</div></div>`;
 E.innerHTML=h;E.dataset.pg=p}
const menuList=()=>[...$('start').querySelectorAll('.mlist button:not(:disabled)')];
function menuFocus(id){const L=menuList(),b=id&&$(id)||L[0];if(b)b.focus({preventScroll:true})}
function menuIn(){const h=MN.hold,p=h?'':MN.want;MN.want='';Object.assign(MN,{t:0,pg:p,fade:0,then:null,im:0,ui:calm||p?0:22,lp:h?0:1});if(h)MN.cam=null;Object.assign(PN,{kb:0,over:'',mx:0,to:null});menuUI();$('start').classList.toggle('soon',!h&&!p);if(h)menuFocusPress();else if(p)menuFocus()}
const menuFocusPress=()=>{const b=$('m-fire');if(b)b.focus({preventScroll:true})};
// w trwającej kampanii menu to sam obóz, więc powrót prowadzi na ekran tytułowy
function toMenu(){MN.hold=G&&!G.over?1:0;campLook('menu');scrollTo(0,0)}
// strona menu otwarta z obozu: ustawienia, sterowanie, nowa kampania
function menuAsk(p){MN.hold=0;MN.want=p;beep('square',440,445,.05,.06);campLook('menu')}
// „naciśnij ogień": pierwszy gest budzi dźwięk, kamera zjeżdża znad jeziora do ognia
function menuPress(){if(!MN.hold)return;wake();MN.hold=0;MN.ui=MN.t+(calm?0:52);beep('square',330,335,.08,.09);setTimeout(()=>beep('square',660,665,.2,.09),90);if(ringLive())return toCamp();menuUI();$('start').classList.add('soon')}
function menuPage(p,id,f=1){MN.pg=p;PN.mx=0;PN.kb=0;menuUI();if(p||f)menuFocus(id)}
const menuGo=f=>{if(MN.fade)return;MN.fade=1;MN.then=f;$('start').classList.add('soon')};
const menuArmy=duo=>menuGo(()=>{Object.assign(MU,{start:1,menu:1,duo,id:armyId()});campLook('army')});
function menuDo(k){if(MN.fade)return;beep('square',440,445,.07,.08);
 if(k=='fire')return menuPress();if(k=='back')return menuBack();if(k=='new')return menuArmy(0);if(k=='army')return menuArmy(0);if(k=='keynew')return menuArmy(1);menuPage(k)}
function menuBack(){if(MN.hold)return menuPress();const p=MN.pg;if(!p||MN.fade)return;if(ringLive()){campLook('');const b=$('ho-'+(p=='ask'?'new':p));if(b)b.focus({preventScroll:true});return}menuPage('','m-'+p)}
function menuMove(d){if(MN.hold)return menuPress();if(!MN.pg)return ringStep(d);const L=menuList(),i=L.indexOf(document.activeElement),sc=$('start').querySelector('.mscroll');if(sc&&(sc.scrollHeight>sc.clientHeight+2)&&(d>0?sc.scrollTop+sc.clientHeight<sc.scrollHeight-2:sc.scrollTop>1))return sc.scrollBy(0,d*48);if(!L.length)return;L[i<0?(d>0?0:L.length-1):(i+d+L.length)%L.length].focus({preventScroll:true});beep('triangle',300,300,.03,.07)}
function menuSide(d){if(MN.hold)return menuPress();const a=document.activeElement,k=a&&a.dataset&&a.dataset.opt;if(k)return optStep(k,d);if(!MN.pg)ringStep(d)}
function menuHit(){if(MN.hold)return menuPress();const a=document.activeElement;if(a&&a.tagName=='BUTTON'&&$('start').contains(a))a.click();else MN.pg?menuFocus():ringStep(0)}
function optStep(k,d){OPTS[k][2](d);optSave();sndText();beep('square',520,525,.05,.09);menuUI();menuFocus('o-'+k)}
document.addEventListener('fullscreenchange',()=>{if(S.look=='menu'&&MN.pg=='set'){const a=document.activeElement;menuUI();menuFocus(a&&a.id||'o-ful')}});
function menuKey(e){const c=e.code;if(MN.hold){if(e.repeat||/^(Shift|Alt|Control|Meta|Tab)/.test(c))return;e.preventDefault();return menuPress()}
 if($('start').classList.contains('soon')){if(!MN.fade&&!e.repeat)MN.ui=0;return}
 const f={ArrowUp:()=>menuMove(-1),KeyW:()=>menuMove(-1),ArrowDown:()=>menuMove(1),KeyS:()=>menuMove(1),ArrowLeft:()=>menuSide(-1),KeyA:()=>menuSide(-1),ArrowRight:()=>menuSide(1),KeyD:()=>menuSide(1),Escape:menuBack,Backspace:menuBack}[c];
 if(f){e.preventDefault();wake();return f()}if((c=='Enter'||c=='Space')&&!(document.activeElement&&$('start').contains(document.activeElement))){e.preventDefault();MN.pg?menuFocus():ringStep(0)}}
$('start').addEventListener('click',e=>{const b=e.target.closest('button');if(MN.hold)return menuPress();if(!b||MN.fade)return;wake();const d=b.dataset;if(d.h)return hotGo(d.h,1);if(d.m)return menuDo(d.m);if(d.opt)optStep(d.opt,e.target.dataset.d?+e.target.dataset.d:e.detail&&/^(mus|sfx|mys)$/.test(d.opt)?optAim(b,e):1)});
// klik w pasek głośności: na lewo od poziomu ciszej, na prawo głośniej
const optAim=(b,e)=>{const l=b.querySelector('.lv'),k=b.dataset.opt;if(!l)return 1;const r=l.getBoundingClientRect(),v=Math.round((e.clientX-r.left)/r.width*10),now=k=='mus'?(sound&&music?OPT.mus:0):sound?OPT.sfx:0;return clamp(v,0,10)-now||0};
$('start').addEventListener('pointermove',e=>{const b=e.target.closest('.mlist button');if(b&&e.pointerType=='mouse'&&(e.movementX||e.movementY)&&b!=document.activeElement)b.focus({preventScroll:true})});
