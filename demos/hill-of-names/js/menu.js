// Tytuł i menu: jezioro nocą, wzgórze z krzyżami na tle księżyca, dowódca przy ogniu.
// Tło to malowany pas nieba i jego odbicie z półcieniem, linia po linii; ludzie, ogień i brzeg to bryły jak przy ognisku.
const MN={t:0,hold:0,pg:'',fade:0,then:null,spin:0,dir:1,cam:null,im:0,back:null,fl:0,fx:0,look:0,boom:0,co:0};
const MOODS={noc:{sk:['#05071c','#080a26','#0c0f32','#12143e','#1a1a4a','#262054','#34285c','#463262','#5c3c64','#744a62'],m:'#f4eed8',m2:'#c8bea0',far:'#241c40',far2:'#4a3560',hill:'#101c24',edge:'#4c6a6c',cl:'#3a2a5c',amb:[.17,.19,.32],sky:[.2,.27,.5]},
 zmierzch:{sk:['#0c0a24','#180f2e','#281638','#3c1c40','#562446','#742e46','#943c42','#b4503c','#d46c3c','#f09048'],m:'#ffe0a0',m2:'#f0b868',far:'#4a2038',far2:'#a04a44',hill:'#1c1420',edge:'#8a4a40',cl:'#6a2a44',amb:[.24,.17,.24],sky:[.5,.26,.22]},
 snieg:{sk:['#060c1c','#0a1428','#101e36','#162a44','#1e3650','#28445c','#345268','#426274','#527280','#64828c'],m:'#eef4f4',m2:'#b8c8d0',far:'#24384c',far2:'#a8bcc8',hill:'#1c2c3a',edge:'#c4d4dc',cl:'#3a5268',amb:[.2,.24,.32],sky:[.26,.34,.46],snow:1},
 swit:{sk:['#16285a','#20386c','#2e4a7e','#44608e','#647a9c','#8a92a2','#b4a49c','#d8b490','#f0c88c','#ffe0a4'],m:'#fff4c8',m2:'#ffe8a8',far:'#5a6484',far2:'#c8a494',hill:'#24382c',edge:'#a4a868',cl:'#c89c94',amb:[.36,.36,.42],sky:[.6,.5,.36]}};
// noc zależy od dnia kampanii, świt przychodzi dopiero po wojnie
const menuMood=()=>!G?'noc':G.over=='win'?'swit':['noc','zmierzch','noc','snieg'][G.day%4];
const LAKE=[10,230],LAMP=[42,-52],shoreY=x=>690+Math.sin(x/170)*60+Math.sin(x/61+1)*26,hillM=x=>62-Math.max(0,Math.sin(clamp((x-190)/310,0,1)*3.1416))**.8*37-Math.sin(x/13)*.9|0;
let menuArt=null,menuShore=null;
// malowane warstwy: niebo z gwiazdami, góry, wzgórze z krzyżami i świerki; powstają raz na porę i liczbę krzyży
function menuLayers(){const k=menuMood(),n=G?Math.min(G.dead.length,44):0,old=!G||G.tale.end!='imie',key=k+n+old;if(menuArt&&menuArt.key==key)return menuArt;const D=MOODS[k],r=rng(29),[sky,s]=mk(320,240),[far,f]=mk(640,64),[hil,h]=mk(640,64);
 R(s,0,0,320,240,D.sk[0]);for(let y=0;y<120;y++)R(s,0,239-y,320,1,D.sk[Math.max(0,9-(y/12|0))]);for(let i=1;i<10;i++)for(let x=0;x<320;x+=4){R(s,x+(i%2)*2,120+i*12-1,2,1,D.sk[i]);R(s,x+2-(i%2)*2,120+i*12-3,1,1,D.sk[i])}
 if(k!='swit')for(let i=0;i<210;i++){const x=r()*320|0,y=r()**1.3*200|0,q=r();R(s,x,y,q>.96?2:1,1,q>.75?'#ffffff':q>.4?'#8a90c4':'#4c5288')}
 for(let x=0;x<640;x++){const y=40-Math.abs(Math.sin(x/53+.7))*22-Math.abs(Math.sin(x/21+2))*8-Math.sin(x/5)|0;R(f,x,y,1,64,D.far);R(f,x,y,1,Math.sin(x/53+.7)*Math.cos(x/53+.7)>0?1:3,D.far2)}
 for(let x=0;x<640;x++){const y=hillM(x);R(h,x,y,1,64,D.hill);if(y<60)R(h,x,y,1,1,D.edge)}for(let i=0;i<110;i++){const x=195+r()*300|0,y=hillM(x)+3+r()*30|0;if(y<62)R(h,x,y,2,1,mixc(D.hill,D.edge,.3))}
 const cross=(x,y,q,c,c2)=>{R(h,x,y-q,2,q,c);R(h,x-3,y-q+3,8,2,c);if(c2){R(h,x+1,y-q+5,1,q-5,c2)}},lit=D.snow?'#e4ecf0':'#d8ccb4';
 for(let i=0;i<n;i++){const w=i/11|0,c=i%11,x=346+(c%2?1:-1)*((c+1)>>1)*17+(w%2)*8+(w?0:9),y=hillM(x)+(w?4+w*8:1);w?cross(x,y,8,lit,mixc(lit,D.hill,.6)):cross(x,y,10,'#0a0a16')}
 // pierwszy krzyż stoi od zawsze, trochę krzywy
 if(old){const y=hillM(345);R(h,344,y-8,2,9,'#0a0a16');R(h,345,y-14,2,7,'#0a0a16');R(h,341,y-10,4,2,'#0a0a16');R(h,344,y-11,6,2,'#0a0a16')}
 for(let i=0;i<64;i++){const x=r()*640|0,H=12+r()*20|0;if(x>205&&x<486)continue;for(let j=0;j<H;j++){const w=(j%5)*.7+j*.17|0;R(h,x-w,63-H+j,w*2+1,1,j%5==4&&D.snow?'#8aa0ac':'#0a101c')}}
 return menuArt={key,k,D,sky,far,hil}}
// brzeg: ziemia przycięta do linii wody, kamienie, pnie świerków po bokach
function menuLand(){if(menuShore)return menuShore;const F=fireParts(),f=[],rs=[0,50,95,140,190,250,330,440,600,900,1500],n=40,r=rng(17),GR={...F.GR,k:.24},DR={...F.DR,k:.2},p=(q,a)=>{const x=LAKE[0]+Math.cos(a)*q,y=LAKE[1]+Math.sin(a)*q;return[x,Math.min(y,shoreY(x)),0]};
 for(let i=0;i+1<rs.length;i++)for(let j=0;j<n;j++){const a=j/n*6.2832,b=(j+1)/n*6.2832,m=i<3?DR:GR,q=i?[p(rs[i],a),p(rs[i+1],a),p(rs[i+1],b),p(rs[i],b)]:[p(0,0),p(rs[1],a),p(rs[1],b)];if(q.every(v=>v[1]>=shoreY(v[0])-1))continue;f.push({p:q,m})}
 const st=[],SN=mat('#6c6a6c',{sp:.1}),MS1=mat('#4a5a34');for(const[x,y,q]of[[-250,-20,26],[-214,24,15],[176,-70,19],[205,-40,30],[-330,430,30],[60,600,22],[96,612,13],[-110,640,18],[-470,250,40],[330,480,34]])st.push(...move3([...loft([ell(q*1.1,q*1.25,-3,8),ell(q*1.1,q*1.3,q*.35,8),ell(q*.75,q*.85,q*.8,8)],SN),...loft([ell(q*.78,q*.88,q*.78,8),ell(q*.4,q*.5,q*.95,8)],MS1)],m3m(m3t(x,y,0),m3z(r()*6))));
 const BK=mat('#5e4636'),BD=mat('#463226'),GN=mat('#243a2c'),G3N=mat('#1a2c24'),tr=[];for(const[gi,[x,y,q,h]]of[[232,60,17,900],[330,330,19,900],[-420,330,16,900],[470,520,18,900]].entries()){const t0=tr.length;tr.push(...loft([ell(q*1.7,q*1.7,-2,9),ell(q*1.1,q*1.1,24,9),ell(q,q,120,9),ell(q*.8,q*.8,h*.5,9),ell(q*.5,q*.5,h,9)],[BD,BK,BK,BK]).map(e=>({...e,p:e.p.map(v=>[v[0]+x,v[1]+y,v[2]])})));
  for(let i=0;i<5;i++){const a=r()*6.28,z=190+i*62+r()*30,L=60+r()*60;tr.push(...boneF([x,y,z],[x+Math.cos(a)*L,y+Math.sin(a)*L,z-16-r()*20],[[0,3],[1,1]],BD,[0,0,1],5));// igły: rząd wiszących trójkątów po obu stronach gałęzi
   for(let t=.18,j=0;t<1.08;t+=.085,j++)for(const s of[-1,1]){const X2=Math.cos(a),Y2=Math.sin(a),c=[x+X2*L*t,y+Y2*L*t,z-18*t],l=(30-16*t)*(.8+r()*.5),w=[c[0]+X2*l*.5-Y2*s*l*.8,c[1]+Y2*l*.5+X2*s*l*.8,c[2]-l*.75],q=[c,[c[0]+X2*10,c[1]+Y2*10,c[2]+1],w];tr.push({p:q,m:j%2?GN:G3N},{p:[...q].reverse(),m:j%2?GN:G3N})}}for(let i=t0;i<tr.length;i++)tr[i].g=gi<2?7:0}
 // pomost: deski na palach
 const WD=mat('#5c4a3c'),W2=mat('#483a30'),pr=[];for(let i=0;i<9;i++)pr.push(...pbox(-34+r()*4,34-r()*4,i*22,i*22+19,14,18,i%2?WD:W2));for(const y of[40,110,190])for(const s of[-1,1])pr.push(...pcyl('z',-10,y>150?46:20,4,W2,6,[s*32,y]));
 const IR=mat('#3a3d44',{sp:.4}),lamp=[...lathe('z',[[0,9],[3,9],[4,7]],IR,8),...lathe('z',[[20,8],[22,8],[27,3],[30,3]],IR,8),...[0,1,2,3].flatMap(i=>pcyl('z',3,21,.8,IR,4,[Math.cos(i*1.57+.3)*7.4,Math.sin(i*1.57+.3)*7.4])),...ptube('y',-.7,.7,8.4,7,IR,12,[0,27]).filter(e=>e.p.every(p=>p[2]>24))];
 return menuShore={lamp:pack3(move3(lamp,m3s(1.05))),land:pack3(f),stones:pack3(st),trees:pack3(tr),pier:pack3(move3(pr,m3t(-190,640,0)))}}
const menuPal=()=>['#05071c','#0a0a16','#ffffff','#f0a060','#cc6c38','#a04a24','#ffc890','#e08850','#b05a30','#6e3018','#3c1c14','#d8a050','#a87a44','#7c5a38','#4c3a28','#2c241c','#17191a','#24262a','#3a3d44','#5b616b','#1c2444','#2c3a58','#1a2c24','#3a4a2c',...army().c,'#8a2018','#c9983a','#8890a4'];
// kto stoi przy ogniu: dowódca, a bez kampanii żołnierz z wybranej armii
const menuBoss=()=>G?G.men.find(m=>!m.rest)||G.men[0]||null:mustMen(armyId())[0];
const CAMS={hold:[0,520,210,150],'':[0,-400,80,104],hill:[0,520,210,150],side:[-150,-190,88,104]};
function menuTick(){MN.t+=calm?60:1;if(MN.spin>0)MN.spin=Math.max(0,MN.spin-(calm?1:.045));
 if(MN.fade>0&&++MN.fade>(calm?2:16)){const f=MN.then;MN.fade=0;MN.then=null;if(f)f();return}
 // dalekie działa: błysk za górami, grzmot dochodzi później
 if(!calm){if(MN.fl>0)MN.fl--;if(MN.t%50==0&&Math.random()<.11&&!(G&&G.over)){MN.fl=14;MN.fx=30+Math.random()*260;MN.boom=70+Math.random()*50|0}if(MN.boom>0&&--MN.boom==0)noise(2.2,.16,130);if(MN.t%7==0&&Math.random()<.4)noise(.03+Math.random()*.03,.05+Math.random()*.07,3400)}
 // gamepad
 for(const[k,f]of[['u',()=>menuMove(-1)],['d',()=>menuMove(1)],['l',()=>menuSide(-1)],['r',()=>menuSide(1)],['f',menuHit],['a',menuHit],['q',menuBack],['w',menuBack]])if(K[k]){K[k]=0;f()}
 const E=$('start');if(!MN.hold&&E.classList.contains('soon')&&MN.t>MN.ui){E.classList.remove('soon');menuFocus()}}
function menuDraw(){if(!MN.im||S.tick%2==0){menuScene();MN.im=1}X.drawImage(MN.back,0,0);lensCut();menuLogo();
 menuFade(MN.fade?MN.fade/15:MN.t<14&&!calm?1-MN.t/14:0)}
// przejście gaśnie rastrem, jak na starym ekranie tytułowym
function menuFade(q){if(q<=0)return;const n=Math.min(16,q*17|0);X.fillStyle='#000';for(let y=0;y<4;y++)for(let x=0;x<4;x++)if(BAY[y*4+x]<n)for(let b=y;b<200;b+=4)X.fillRect(x,b,1,1),menuDots(x,b)}
// napis: na początku pośrodku, potem odjeżdża w lewo; ostry także przy dużych pikselach
function menuLogo(){MN.lp=lerp(MN.lp??(MN.hold?0:1),MN.hold?0:1,calm?1:.036);if(!['how','hill','set'].includes(MN.pg)){const a=MN.lp,w1=logoW('HILL OF')*3,w2=logoW('NAMES')*3;logoLine('HILL OF',Math.round(lerp(160-w1/2,14,a)),Math.round(lerp(16,13,a)),3);logoLine('NAMES',Math.round(lerp(160-w2/2,14,a)),Math.round(lerp(44,41,a)),3)}}
const menuDots=(x,y)=>{for(let a=x+4;a<320;a+=4)X.fillRect(a,y,1,1)};
function menuScene(cp=0){const A=menuLayers(),D=A.D,T=S.tick,P=fireParts(),W=menuLand(),B=HI;if(!MN.back){const c=document.createElement('canvas');c.width=320;c.height=200;MN.back=c;MN.g=c.getContext('2d',{willReadFrequently:true});MN.g.imageSmoothingEnabled=false}
 // kamera: z nad jeziora cofa się do ognia
 const w=cp?YCAM[G.over?'hill':campTab]||YCAM['']:CAMS[MN.hold?'hold':MN.pg]||CAMS.side,k=calm?1:.05;if(!MN.cam)MN.cam=[...w];MN.cam=MN.cam.map((v,i)=>lerp(v,w[i],k));const[cx,cy,cz,hy0]=MN.cam,sw=calm?0:Math.sin(T/310),bob=calm?0:Math.sin(T/190)*1.2,hy=Math.round(hy0+bob),yaw=sw*.028,e=[cx+sw*16,cy,cz],dst=1000,C=g3cam(e,[e[0]+Math.sin(yaw)*dst,cy+Math.cos(yaw)*dst,cz+(hy0+bob-100)/320*dst],320);
 const g=MN.g,X0=X,off=-yaw*300-e[0]*.05;X=g;
 g.drawImage(A.sky,0,hy-240);if(hy>240)R(g,0,0,320,hy-240,D.sk[0]);if(A.k!='swit')for(let i=0;i<9;i++)if((T/11+i*13|0)%23<3)R(g,(i*71+19)%320,hy-70-(i*37)%110,1,1,D.sk[4]);
 // błysk artylerii
 if(MN.fl>0){const q=MN.fl/14,x=MN.fx+off*.5;for(const[a,c]of[[46,'#6a3a54'],[30,'#a85a50'],[16,'#ffcc88']])circle(c,x,hy-26,a*(.5+q*.5),14)}
 const mx=Math.round(188+off*.2),my=hy-(A.k=='swit'||A.k=='zmierzch'?34:46),disc=(q,c)=>{for(let j=-q;j<=q;j++){const w=Math.round(Math.sqrt(q*q-j*j));R(g,mx-w,my+j,w*2,1,c)}};disc(27,D.sk[8]);disc(24,D.m);if(A.k!='zmierzch'&&A.k!='swit'){for(const[x,y,a,b]of[[-12,-9,9,5],[-8,-5,4,3],[6,-14,6,3],[5,5,10,6],[9,10,5,3],[-9,9,5,3]])R(g,mx+x,my+y,a,b,D.m2)}
 for(const[n,v,y,q]of[[3,.035,64,1],[2,.06,30,.8]])for(let i=0;i<n;i++){const x=((i*(460/n)+T*v)%460)-80,yy=hy-y-(i*23%26);R(g,x,yy,64*q,2,D.cl);R(g,x+12,yy-2,34*q,2,D.cl);R(g,x-9,yy+2,48*q,2,D.cl);R(g,x+18,yy+4,26*q,1,D.cl)}
 // śmigłowiec wraca co jakiś czas
 {const u=(T+500)%2300;if(u<560&&!calm){const x=350-u*.72,y=hy-78+Math.sin(u/50)*3;heliPoly(x,y,.2,u,'#0a0a16','#1c2444','#2c3a58');if(u%40<6)R(g,x+14,y-4,2,2,'#ff5533')}}
 g.drawImage(A.far,Math.round(-160+off*.5),hy-46);g.drawImage(A.hil,Math.round(-160+off),hy-62);
 // woda: odbicie półcieniem, każda linia faluje osobno
 const im=g.getImageData(0,0,320,200),d=new Uint32Array(im.data.buffer),wb=c32(mixc(D.sk[5],'#000022',.4))>>>2&0x3f3f3f,s8=c32(D.sk[8]),s7=c32(D.sk[7]),dm=c32(D.m);for(let y=hy;y<200;y++){const j=y-hy,s=Math.max(0,hy-2-Math.round(j*1.12+Math.sin(j*.7+T*.05)*1.2)),wob=Math.round(Math.sin(j*.55-T*.09)*(1+j*.06)+Math.sin(j*1.7+T*.05)*.8);for(let x=0;x<320;x++){const c=d[s*320+clamp(x+wob,0,319)];d[y*320+x]=((c>>>1&0x7f7f7f)+wb&0xf0f0f0|0xff000000)>>>0}
  if(j%3==1){const n=3+j*.12;for(let i=0;i<n;i++){const x=(Math.sin(i*91.7+j*37.3)*.5+.5)*340+Math.sin(T*.02+i+j)*6|0,l=2+j*.09|0;if((T>>3)+i*5+j*3&3)continue;for(let q=x;q<x+l&&q<320;q++)if(q>=0)d[y*320+q]=s8}
   const l=Math.round((3+j*.16)*(1+Math.sin(T*.11+j*1.9)));for(let q=mx-l;q<mx+l;q++)if(q>=0&&q<320&&(q+j&3))d[y*320+q]=dm}}
 for(let x=0;x<320;x++)d[hy*320+x]=s7;
 // mgła nad wodą, dwa pasy rastra
 if(!calm)for(const[y,v,c]of[[4,.11,s7],[9,-.07,c32(D.sk[6])]])for(let x=0;x<320;x++){const h=3+Math.sin((x+T*v*4)/41)*2.4+Math.sin((x-T*v*2)/17)*1.4|0;for(let j=0;j<h;j++)if((x+j*2+(y&1))%4==0)d[(hy+y-j)*320+x]=c}g.putImageData(im,0,0);
 // bryły
 const dead=G&&!G.men.length,fl=(calm?1:1+Math.sin(T*.31)*.07+Math.sin(T*.83+1)*.05+Math.sin(T*.13)*.05)*(dead?.55:1),lf=calm?1:1+Math.sin(T*.19)*.03,fp=[LAKE[0],LAKE[1],0],lp=[LAKE[0],LAKE[1],58],I=m3t(0,0,0),Fm=m3t(...fp),L={amb:D.amb,dir:[{d:vn([.25,.85,.45]),c:D.sky},{d:vn([-.35,-.9,.45]),c:D.amb.map(v=>v*1.5)}],pt:[{p:[LAKE[0]+Math.sin(T*.2)*3,LAKE[1]+Math.cos(T*.27)*3,52],c:[2.9*fl,1.56*fl,.62*fl],r:cp?230:190},cp?{p:[LAMP[0],LAMP[1],40],c:[1.3*lf,.9*lf,.46*lf],r:90}:{p:[14,-120,58],c:[1.5*lf,1*lf,.52*lf],r:120}],rim:[16,24,46]};
 usePal('menu'+armyId(),menuPal);g3clear(B);g3mesh(B,C,W.land,I,L,1);g3mesh(B,C,W.pier,I,L,4);g3mesh(B,C,W.trees,I,L,4,cp?{skip:7}:{});g3mesh(B,C,W.stones,I,L,4);g3mesh(B,C,W.lamp,m3t(LAMP[0],LAMP[1],0),L,4);g3mesh(B,C,P.pit,Fm,L,3);g3shade(B,C,W.stones,I,lp,0);
 if(cp)yardDraw(B,C,L,T,lp);const boss=menuBoss(),rest=cp?G.men.slice(0,8):G?G.men.filter(m=>m!=boss).slice(0,5):[],seats=cp?YSEAT:[2.72,1.2,2,.42,3.5],gone=G&&G.dead.at(-1),ghost=dead||gone&&gone.day>=G.day-2&&rest.length<(cp?8:5);
 const seat=i=>m3m(m3t(LAKE[0]+Math.cos(seats[i])*122,LAKE[1]+Math.sin(seats[i])*122,0),m3z(seats[i]+3.1416)),relic=M=>{const q=gunMesh(army().g.kb,{},'stal',0),K1=m3m(M,m3t(6,0,72),m3y(1.5));g3mesh(B,C,q,K1,L,5);g3mesh(B,C,P.helm,m3m(M,m3t(6,0,104)),L,5);g3shade(B,C,q,K1,lp,0)};
 rest.forEach((m,i)=>{const M=seat(i),po=seatPose(m,i),cur=G.arms.cur,F=figure(m,armyId(),po,{gun:po=='sit'||po=='butt'?cur:'',on:G.arms.fit[cur],camo:G.arms.camo[cur],lod:0});g3mesh(B,C,P.log,m3m(M,m3t(-8,0,0)),L,4);g3shade(B,C,P.log,m3m(M,m3t(-8,0,0)),lp,0);figDraw(B,C,F,M,L,20+i,calm?0:T/16+i*2,calm?0:Math.sin(T/70+i*1.9)*.3,Math.sin(T/90+i)*.05);g3shade(B,C,F.b,M,lp,0)});
 if(ghost&&!dead){const M=seat(rest.length);g3mesh(B,C,P.log,m3m(M,m3t(-8,0,0)),L,4);relic(M)}
 // dowódca: głowa idzie za wskazaną pozycją menu
 const bx=96,by=0;if(cp){if(dead)relic(seat(0))}else if(dead)relic(m3m(m3t(bx-30,by,0),m3s(1.1)));else if(boss){const cur=G?G.arms.cur:army().g.kb,F=figure(boss,armyId(),'stand',G?{gun:cur,on:G.arms.fit[cur],camo:G.arms.camo[cur],lod:1}:{gun:cur,lod:1,cap:0}),q=MN.spin*MN.spin*(3-2*MN.spin),M=m3m(m3t(bx,by,0),m3z(-2.02+(calm?0:Math.sin(T/230)*.05)+MN.dir*q*3.1));MN.look=lerp(MN.look,MN.lk||0,.08);
  figDraw(B,C,F,M,L,8,calm?0:T/20,-.12+MN.look+(calm?0:Math.sin(T/120)*.08),calm?0:Math.sin(T/170)*.04);g3shade(B,C,F.b,M,lp,0);g3shade(B,C,F.h,m3m(M,F.hm),lp,0);if(F.G3)g3shade(B,C,F.G3.K,m3m(M,F.G3.M),lp,0)}
 g3ink(B);usePal();flames(B,C,T,fp,dead?.45:1);if(cp){yardGlow(B,C,T);const q=g3at(B,C,[LAKE[0],LAKE[1],40]);CP.fs=q.s;CP.fx=q.x;CP.fy=q.y;CP.hy=hy;CP.hx=-160+off+345;yardEdge(B)}if(!MN.hold)for(const[c,s]of[[[255,136,34],1],[[255,240,150],.55]]){const u=C.Q,q=calm?0:Math.sin(T*.21)*.8,at=(a,z)=>[LAMP[0]+u[0]*a*s,LAMP[1]+u[1]*a*s,5+z*s];g3glow(B,C,[at(-3.4,0),at(3.4,0),at(3.8,5),at(q,14),at(-3.8,5)],c)}g.drawImage(g3show(B),0,0);
 if(D.snow)for(let i=0;i<120;i++){const z=1+i%3,x=((i*53.7+Math.sin(T/60+i)*8-T*.12*z)%330+330)%330-5,y=(i*31.3+(calm?0:T*.22*z))%206-4;R(g,x,y,z>2?2:1,z>2?2:1,z>1?'#ffffff':'#a8b8c8')}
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
const TOUCH=['Dotykiem',[['Kółko','prowadzi oddział'],['Palec','stuknij: idzie albo strzela'],['Ogień','strzela'],['Akcja','drzwi, skrzynki, odlot'],['Granat','rzuca'],['Zmień','inny dowódca']]];
const coarse=()=>matchMedia('(pointer:coarse)').matches,howto=()=>coarse()?[HOWTO[0],TOUCH]:HOWTO;
function menuUI(){const E=$('start'),p=MN.pg,m=menuBoss();if(S.look!='menu')return;
 if(MN.hold){E.innerHTML=`<button id="m-fire" class="press" data-m="fire">${coarse()?'Dotknij ekranu':'Naciśnij ogień'}</button>`;return}
 const back=mBtn('back','Wróć');let h='';
 if(!p)h=`<nav class="mlist" aria-label="Menu">${G?mBtn('go',G.over?'Zobacz koniec':'Kontynuuj',menuNote(),'class="top"')+mBtn('new','Nowa kampania'):mBtn('new','Zacznij kampanię','Wybierz armię i ruszaj','class="top"')}${mBtn('duo','Gra we dwóch')}${G?mBtn('hill','Wzgórze',''):''}${mBtn('set','Ustawienia')}${mBtn('how','Jak grać')}</nav>
 ${G&&m?`<div class="mlead">${G.men.filter(q=>!q.rest).length>1?'<button id="m-prev" data-lead="-1" aria-label="Poprzedni dowódca"></button><button id="m-next" data-lead="1" aria-label="Następny dowódca"></button>':''}<p><b>${m.n}</b><small>${RANK[rank(m)]}, ${m.tr}${QUIRK[m.fl]?', '+QUIRK[m.fl].n.toLowerCase():''}</small></p></div>`:''}<p class="mkeys">Strzałki i Enter${G&&G.men.filter(q=>!q.rest).length>1?'. Lewo, prawo: kto dowodzi':''}</p>`;
 else if(p=='ask')h=`<div class="mlist"><h2>Od nowa?</h2><p>Ta kampania przepadnie: ${menuNote().toLowerCase()}. Krzyże i zeszyt zostają.</p>${mBtn('back','Zostań')}${mBtn('army','Zacznij od nowa')}</div>`;
 else if(p=='duo')h=`<div class="mlist"><h2>Gra we dwóch</h2><p>Jeden generuje klucz, drugi go wpisuje. Każdy prowadzi własny oddział.</p>${G&&!G.over?mBtn('key','Do klucza'):mBtn('keynew','Wybierz armię','Klucz czeka zaraz po starcie.')}${back}</div>`;
 else if(p=='set')h=`<div class="mlist opts2"><h2>Ustawienia</h2>${Object.keys(OPTS).filter(k=>!OPTS[k][3]||OPTS[k][3]()).map(k=>`<button id="o-${k}" data-opt="${k}"><span>${OPTS[k][0]}</span><b><u data-d="-1"></u>${OPTS[k][1]()}<u data-d="1"></u></b></button>`).join('')}${back}</div>`;
 else if(p=='how')h=`<div class="mpan"><div class="mscroll how" tabindex="0">${howto().map(([t,L],i)=>`<section class="h${i}"><h2>${t}</h2><dl>${L.map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></section>`).join('')}</div><div class="mlist">${back}</div></div>`;
 else if(p=='hill')h=`<div class="mpan thin"><h2>Wzgórze</h2><div class="mscroll" tabindex="0"><p><b>${G.tale.z}</b><small>Pierwszy krzyż. Stał tu przed wami.</small></p>${[...G.dead].reverse().map(d=>`<p><b>${d.n}</b><small>Dzień ${d.day}, ${d.how}</small></p>`).join('')||'<p>Reszta jeszcze żyje. Niech tak zostanie.</p>'}</div><div class="mlist">${mBtn('book','Otwórz zeszyt')}${back}</div></div>`;
 E.innerHTML=h;E.dataset.pg=p}
const menuList=()=>[...$('start').querySelectorAll('.mlist button:not(:disabled)')];
function menuFocus(id){const L=menuList(),b=id&&$(id)||L[0];if(b)b.focus({preventScroll:true})}
function menuIn(){const h=MN.hold;Object.assign(MN,{t:0,pg:'',fade:0,then:null,im:0,spin:0,lk:0,ui:calm?0:22,lp:h?0:1,cam:h?null:[0,-300,96,120]});menuUI();$('start').classList.toggle('soon',!h);if(h)menuFocusPress()}
const menuFocusPress=()=>{const b=$('m-fire');if(b)b.focus({preventScroll:true})};
function toMenu(){campLook('menu');scrollTo(0,0)}
// „naciśnij ogień": pierwszy gest budzi dźwięk, kamera zjeżdża znad jeziora do ognia
function menuPress(){if(!MN.hold)return;wake();MN.hold=0;MN.ui=MN.t+(calm?0:52);beep('square',330,335,.08,.09);setTimeout(()=>beep('square',660,665,.2,.09),90);menuUI();$('start').classList.add('soon')}
function menuPage(p,id){MN.pg=p;menuUI();menuFocus(id)}
const menuGo=f=>{if(MN.fade)return;MN.fade=1;MN.then=f;$('start').classList.add('soon')};
const menuArmy=duo=>menuGo(()=>{Object.assign(MU,{start:1,menu:1,duo,id:armyId()});campLook('army')});
const campAt=t=>menuGo(()=>{toCamp();if(!G.over&&S.mode=='camp'){campOpen(t,1)}});
function menuDo(k){if(MN.fade)return;beep('square',440,445,.07,.08);
 if(k=='fire')return menuPress();if(k=='back')return menuBack();if(k=='go')return menuGo(()=>G.raidNow&&G.men.length&&!(N.on&&N.peer)?startRaid():toCamp());
 if(k=='new')return G&&!G.over?menuPage('ask'):menuArmy(0);if(k=='army')return menuArmy(0);if(k=='keynew')return menuArmy(1);if(k=='key')return campAt('net');if(k=='book')return campAt('hill');menuPage(k)}
function menuBack(){if(MN.hold)return menuPress();const p=MN.pg;if(!p||MN.fade)return;menuPage('','m-'+(p=='ask'?'new':p))}
function menuMove(d){if(MN.hold)return menuPress();const L=menuList(),i=L.indexOf(document.activeElement),sc=$('start').querySelector('.mscroll');if(sc&&(sc.scrollHeight>sc.clientHeight+2)&&(d>0?sc.scrollTop+sc.clientHeight<sc.scrollHeight-2:sc.scrollTop>1))return sc.scrollBy(0,d*48);if(!L.length)return;L[i<0?(d>0?0:L.length-1):(i+d+L.length)%L.length].focus({preventScroll:true});beep('triangle',300,300,.03,.07)}
function menuSide(d){if(MN.hold)return menuPress();const a=document.activeElement,k=a&&a.dataset&&a.dataset.opt;if(k)return optStep(k,d);if(!MN.pg)menuLead(d)}
function menuHit(){if(MN.hold)return menuPress();const a=document.activeElement;if(a&&a.tagName=='BUTTON'&&$('start').contains(a))a.click();else menuFocus()}
function optStep(k,d){OPTS[k][2](d);optSave();sndText();beep('square',520,525,.05,.09);menuUI();menuFocus('o-'+k)}
document.addEventListener('fullscreenchange',()=>{if(S.look=='menu'&&MN.pg=='set'){const a=document.activeElement;menuUI();menuFocus(a&&a.id||'o-ful')}});
// zmiana dowódcy: kolejka się obraca, a on robi zwrot przy ogniu
function menuLead(d){if(!G||MN.fade)return;const b=menuBoss();if(G.men.filter(m=>!m.rest).length<2)return;do d>0?G.men.push(G.men.shift()):G.men.unshift(G.men.pop());while(G.men[0].rest||G.men[0]==b);save();MN.spin=1;MN.dir=d;const a=document.activeElement,id=a&&a.id;menuUI();if(id&&$(id))$(id).focus({preventScroll:true});shout(G.men[0].n);beep('triangle',240,300,.05,.08)}
function menuKey(e){const c=e.code;if(MN.hold){if(e.repeat||/^(Shift|Alt|Control|Meta|Tab)/.test(c))return;e.preventDefault();return menuPress()}
 if($('start').classList.contains('soon')){if(!MN.fade&&!e.repeat)MN.ui=0;return}
 const f={ArrowUp:()=>menuMove(-1),KeyW:()=>menuMove(-1),ArrowDown:()=>menuMove(1),KeyS:()=>menuMove(1),ArrowLeft:()=>menuSide(-1),KeyA:()=>menuSide(-1),ArrowRight:()=>menuSide(1),KeyD:()=>menuSide(1),Escape:menuBack,Backspace:menuBack}[c];
 if(f){e.preventDefault();wake();return f()}if((c=='Enter'||c=='Space')&&!(document.activeElement&&$('start').contains(document.activeElement))){e.preventDefault();menuFocus()}}
$('start').addEventListener('click',e=>{const b=e.target.closest('button');if(MN.hold)return menuPress();if(!b||MN.fade)return;wake();const d=b.dataset;if(d.m)return menuDo(d.m);if(d.lead)return menuLead(+d.lead);if(d.opt)optStep(d.opt,e.target.dataset.d?+e.target.dataset.d:e.detail&&/^(mus|sfx|mys)$/.test(d.opt)?optAim(b,e):1)});
// klik w pasek głośności: na lewo od poziomu ciszej, na prawo głośniej
const optAim=(b,e)=>{const l=b.querySelector('.lv'),k=b.dataset.opt;if(!l)return 1;const r=l.getBoundingClientRect(),v=Math.round((e.clientX-r.left)/r.width*10),now=k=='mus'?(sound&&music?OPT.mus:0):sound?OPT.sfx:0;return clamp(v,0,10)-now||0};
$('start').addEventListener('pointermove',e=>{const b=e.target.closest('.mlist button');if(b&&e.pointerType=='mouse'&&(e.movementX||e.movementY)&&b!=document.activeElement)b.focus({preventScroll:true})});
// dowódca patrzy tam, gdzie kursor albo zaznaczona pozycja
addEventListener('pointermove',e=>{if(S.look!='menu'||e.pointerType!='mouse')return;const r=cv.getBoundingClientRect();MN.lk=clamp(((e.clientX-r.left)/r.width-.77)*.9,-.62,.3)});
$('start').addEventListener('focusin',e=>{if(e.target.closest('.mlist'))MN.lk=-.42});
cv.addEventListener('pointerdown',()=>{if(S.look=='menu')menuPress()});
