// Obóz: ten sam brzeg jeziora co w menu, tylko kamera stoi dalej i widać namiot, śmigłowiec i wszystko, co zbudowane.
// Każda pozycja listy ma w obrazie swoją rzecz: wskazana dostaje obrys, a klik w nią działa jak klik w listę.
const CP={over:'',id:'',was:[]};
const YCAM={'':[-196,-600,176,74],go:[420,-120,150,72],men:[58,-230,122,82],kase:[-60,-330,130,80],work:[-150,-330,130,76],build:[130,-900,400,50],hill:[120,820,190,124],net:[40,-470,96,92]};
// numery w obrazie: czego dotyczą i dokąd prowadzą
const YID={40:'gun',41:'work',42:'go',43:'build',44:'build',45:'build',46:'build',47:'build',48:'build'},YTAG={gun:'Zbrojownia',work:'Warsztat',go:'Wyprawa',build:'Budowa',fire:'Ognisko',hill:'Zeszyt'};
let yardSet=null;
function yardParts(){if(yardSet)return yardSet;const OL=mat('#4c5634',{sp:.12}),OD=mat('#3a4a2c'),OB=mat('#5e6a40'),GL=mat('#2c3a58',{sp:.35,sm:1}),IR=mat('#3a3d44',{sp:.4}),ST=mat('#5b616b',{sp:.4}),DK=mat('#17191a'),WD=mat('#7c5a38'),W2=mat('#5e4636'),W3=mat('#a87a44'),WH=mat('#d8ccb4'),WG=mat('#a89a84'),RD=mat('#c8242a'),EM=mat('#ffc890',{em:1}),r=rng(61);
 const heli=pack3([...lathe('x',[[-168,3],[-158,26],[-128,52],[-84,66],[-60,71],[50,71],[104,58],[140,30],[152,20]],[GL,GL,GL,OL,OL,OL,OD,OD],12,[0,108]),...pcyl('x',138,452,19,OL,8,[0,124],8),...pbox(424,470,-4,4,112,214,OD,[14,1]),...pbox(400,436,-46,46,122,127,OD),...pbox(-34,46,-73.5,-60,66,146,DK),...pbox(-34,46,60,73.5,66,146,DK),...pbox(-60,90,-26,26,166,200,OD,[24,8]),...pcyl('z',196,232,7,IR,8),
   ...[-1,1].flatMap(s=>[...pcyl('x',-138,118,4.4,IR,6,[s*66,5]),...boneF([-70,s*44,52],[-70,s*66,6],[[0,3.6],[1,3.6]],IR,[1,0,0],5),...boneF([60,s*44,52],[60,s*66,6],[[0,3.6],[1,3.6]],IR,[1,0,0],5)])]),
  rotor=pack3([...pbox(-400,400,-10,10,0,4,IR),...pbox(-20,20,-14,14,-3,8,ST)]),burn=pack3([...pbox(-14,14,-2,2,-12,12,DK)]);
 // wieża: nogi na krzyż, pomost, worki i daszek
 const leg=(x,y)=>boneF([x*84,y*84,0],[x*52,y*52,470],[[0,7],[1,6]],W2,[1,0,0],6),tw=[...leg(-1,-1),...leg(1,-1),...leg(-1,1),...leg(1,1)];for(const y of[-1,1])for(const[a,b,z0,z1]of[[-1,1,20,190],[1,-1,20,190],[-1,1,200,360],[1,-1,200,360]]){const q=z=>84-32*z/470;tw.push(...boneF([a*q(z0),y*q(z0),z0],[b*q(z1),y*q(z1),z1],[[0,3.4],[1,3.4]],WD,[0,1,0],5))}
 tw.push(...pbox(-78,78,-78,78,330,342,W3));for(const[x0,x1,y0,y1]of[[-78,78,-80,-68],[-78,78,68,80],[-80,-68,-68,68],[68,80,-68,68]])tw.push(...pbox(x0,x1,y0,y1,342,384,WD),...pbox(x0-2,x1+2,y0-2,y1+2,378,388,W3));tw.push(...pbox(-96,96,-96,96,470,512,OB,[74,74]));for(let i=0;i<13;i++)tw.push(...pbox(-16,16,-92+i*1.6,-88+i*1.6,12+i*25,17+i*25,W3));
 // radiostacja: maszt z odciągami, skrzynia z zielonym oczkiem
 const rd=[...pcyl('z',0,520,4.4,ST,6,[0,0],2.4)];for(let i=0;i<6;i++)rd.push(...pbox(-44+i*6,44-i*6,-1.6,1.6,250+i*46,254+i*46,ST));for(const a of[.5,2.6,4.7])rd.push(...boneF([Math.cos(a)*150,Math.sin(a)*150,0],[0,0,430],[[0,1.2],[1,1.2]],ST,[0,0,1],4));rd.push(...pbox(20,84,-52,-12,0,54,OL),...pbox(28,58,-53,-51,20,44,mat('#66dd77',{em:.9})),...pbox(64,78,-53,-51,30,40,DK));
 // szpital: jasny namiot i tablica z krzyżem
 const hs=[...[-1,1].map(s=>({p:s>0?[[-150,130,0],[-150,0,176],[150,0,176],[150,130,0]].reverse():[[-150,-130,0],[-150,0,176],[150,0,176],[150,-130,0]],m:WH})).flatMap(f=>[f,{p:[...f.p].reverse(),m:WG}]),{p:[[150,-130,0],[150,130,0],[150,0,176]],m:WG},{p:[[-150,130,0],[-150,-130,0],[-150,0,176]],m:WG},{p:[[150.6,-40,0],[150.6,40,0],[150.6,0,124]],m:mat('#ffc890',{em:.55})}];
 {const M=m3m(m3t(186,-96,0),m3z(-.2));hs.push(...move3([...pcyl('z',0,120,3,W2,5),...pbox(-3,3,-30,30,72,132,WH),...pbox(3,4.4,-6,6,78,126,RD),...pbox(3,4.4,-23,23,96,108,RD)],M))}
 // kuchnia polowa
 const kt=[...pbox(-46,46,-28,28,26,74,ST),...pbox(-40,40,-29.4,-28,34,60,DK),...pbox(-30,30,-30.4,-29,36,46,mat('#ff6a20',{em:.9})),...pcyl('z',74,216,8,IR,7,[34,10]),...pcyl('z',74,104,23,ST,12,[-14,0]),...pcyl('z',104,109,25,IR,12,[-14,0]),...[-34,34].flatMap(x=>pcyl('y',-34,-28,24,W2,10,[x,24])),...[-34,34].flatMap(x=>pcyl('y',28,34,24,W2,10,[x,24]))];
 // częstokół: jeden odcinek to siedem pali
 const pa=[];for(let i=0;i<7;i++){const h=128+r()*22,q=11+r()*2;pa.push(...loft([ell(q,q,-4,7),ell(q,q,h,7),ell(1.5,1.5,h+26,7)],[i%2?WD:W2,W3]).map(e=>({...e,p:e.p.map(v=>[v[0]+i*25-75,v[1]+(r()*0),v[2]])})))}pa.push(...pbox(-90,90,10,17,46,58,W2),...pbox(-90,90,10,17,98,110,W2));
 // warsztat: stół, imadło, pieniek z siekierą
 const wk=[...pbox(-78,78,-30,30,74,84,W3),...[-1,1].flatMap(x=>[-1,1].flatMap(y=>pbox(x*68-6,x*68+6,y*22-6,y*22+6,0,74,W2))),...pbox(-70,70,-24,24,18,24,WD),...pbox(34,62,-22,-2,84,104,IR),...pbox(28,68,-14,-10,92,108,ST),...pbox(-62,-14,-14,14,84,104,mat('#8a3a24')),...pbox(-62,-14,-1,1,104,112,IR),...pbox(2,22,-8,20,84,88,ST)];
 // deski i kozły: tu powstaje reszta
 const pl=[];for(let i=0;i<11;i++){const z=(i/4|0)*11,x=(i%4)*24-40+(z?6:0);pl.push(...pbox(x,x+21,-110+r()*16,104+r()*18,z,z+9,[W3,WD,W2][i%3]))}pl.push(...pcyl('y',-60,60,9,W2,8,[58,9]),...pcyl('y',-66,50,9,WD,8,[78,9]));
 const mn=pack3([...pcyl('z',0,74,2.6,W2,5),{p:[[-26,-3,44],[26,-3,44],[0,-3,88]],m:mat('#d8a050')},{p:[[-3,-3.6,54],[3,-3.6,54],[3,-3.6,72],[-3,-3.6,72]],m:RD}]);
 return yardSet={heli,rotor,burn,tower:pack3(tw),radio:pack3(rd),hosp:pack3(hs),kitchen:pack3(kt),pal:pack3(pa),bench:pack3(wk),planks:pack3(pl),mine:mn}}
const YP={tent:[-262,310,.86,-.72],bench:[-262,60,.9,.25],heli:[250,600,.94,.3],tower:[352,500,1,.2],radio:[64,640,1,0],hosp:[-70,600,1,-1.15],kitchen:[196,96,.86,-.3],planks:[116,-150,.8,1.25]};
// osiem odcinków częstokołu: na przemian z obu stron obozu
const YPAL=[[530,300,1.35],[-560,330,1.75],[560,120,1.45],[-580,150,1.7],[480,480,1.1],[-520,510,1.4],[590,-60,1.5],[-590,-30,1.65]];
const yardAt=k=>{const[x,y,s,a]=YP[k];return m3m(m3t(x,y,0),m3z(a),m3s(s))};
function yardDraw(B,C,L,T,lp){const Y=yardParts(),P=fireParts(),u=G.up,put=(K,M,id,sh=1)=>{g3mesh(B,C,K,M,L,id);if(sh)g3shade(B,C,K,M,lp,0)};
 put(P.tent,yardAt('tent'),40);put(Y.bench,yardAt('bench'),41);{const n=clamp(Object.values(G.res).reduce((a,b)=>a+b,0)/14|0,1,4);for(let i=0;i<n;i++)put(i%2?P.ammo:P.crate,m3m(m3t(...[[-112,214,0],[-58,236,0],[-110,214,24],[-160,176,0]][i]),m3z([.4,.9,.7,.2][i])),41)}
 put(Y.planks,yardAt('planks'),48);
 // śmigłowiec: dziury po kulach, a rozbity leży na boku
 {const w=!(G.heli>0),M=w?m3m(yardAt('heli'),m3t(0,0,-34),m3x(.42),m3y(.05)):yardAt('heli');put(Y.heli,M,42);if(!w){g3mesh(B,C,Y.rotor,m3m(M,m3t(0,0,232),m3z(.5)),L,42);for(let i=0;i<5-G.heli;i++)g3mesh(B,C,Y.burn,m3m(M,m3t([-52,74,20,100][i%4],-70+(i%4>2?14:0),[92,120,150,96][i%4])),L,42)}else g3mesh(B,C,Y.rotor,m3m(M,m3t(120,-60,150),m3y(.5),m3z(1.1)),L,42)}
 if(u.tower){put(Y.tower,yardAt('tower'),43)}if(u.radio)put(Y.radio,yardAt('radio'),44,0);if(u.hospital)put(Y.hosp,yardAt('hosp'),45);if(u.kitchen)put(Y.kitchen,yardAt('kitchen'),46);
 for(let i=0;i<Math.min(8,G.pal);i++){const[x,y,a]=YPAL[i];g3mesh(B,C,Y.pal,m3m(m3t(x,y,0),m3z(a)),L,47)}for(let i=0;i<Math.min(4,Math.ceil(G.traps/2));i++)g3mesh(B,C,Y.mine,m3m(m3t(...[[-470,60,0],[380,20,0],[-430,250,0],[420,190,0]][i]),m3z(i*.3-.4)),L,47)}
// świecące i ruchome: snop z wieży, lampka na maszcie, dym
function yardGlow(B,C,T){const u=G.up,Q=C.Q,U=C.U,box=(p,s,c,al)=>g3glow(B,C,[[-.5,-1],[.5,-1],[1,-.5],[1,.5],[.5,1],[-.5,1],[-1,.5],[-1,-.5]].map(([a,b])=>va(p,va(vk(Q,a*s),vk(U,b*s)))),c,al);
 if(u.radio&&T%60<30)box([YP.radio[0],YP.radio[1],524],7,[255,68,51]);
 if(u.tower){const[x,y]=YP.tower,a=calm?1.4:1.4+Math.sin(T/210)*.24,p=[x,y,410],c=[x+Math.cos(a)*3200,y+Math.sin(a)*3200,300],e=k=>va(c,vk(U,k));g3glow(B,C,[va(p,vk(U,-8)),e(-290),e(290),va(p,vk(U,8))],[216,204,160],2);box(p,11,[255,240,190])}
 const puff=(x,y,z,n)=>{for(let i=0;i<n;i++){const q=calm?i/n:(T*.006+i/n)%1;box([x+q*34+Math.sin(q*6+i)*7,y,z+q*130],6+q*15,q<.5?[124,118,120]:[84,80,90],Math.round(9*(1-q))+1)}};if(u.kitchen)puff(YP.kitchen[0]+34,YP.kitchen[1],222,5);if(!(G.heli>0))puff(YP.heli[0]+30,YP.heli[1],150,7)}
// siedzą wszyscy; miejsce przy ogniu zależy od kolejki
const YSEAT=[2.62,1.2,1.92,.42,3.36,5.72,4.16,.02];
function campTick(){MN.t+=calm?60:1;if(!CP.foc&&S.tick>8){CP.foc=1;if(document.activeElement==document.body&&!coarse()){const b=$('craid')||$(campTab?'tab-'+campTab:'tab-go')||$('cnew');if(b)b.focus({preventScroll:true})}}if(MN.fl>0)MN.fl--;if(!calm&&MN.t%50==0&&Math.random()<.07&&!G.over){MN.fl=14;MN.fx=30+Math.random()*260;MN.boom=70+Math.random()*50|0}if(MN.boom>0&&--MN.boom==0)noise(2.2,.12,130)}
function campDraw(){if(!MN.im||S.tick%2==0){menuScene(1);MN.im=1}X.drawImage(MN.back,0,0);if(S.tick<14&&!calm&&!S.look)menuFade(1-S.tick/14)}
// kamera obozu: skąd zaczyna; z menu rusza spod tytułu, po misji zjeżdża z góry
const campCam=was=>{MN.cam=was=='menu'?[0,-400,80,104]:[-20,-1150,430,46];MN.im=0};
function campSpot(x,y){if(S.look||!G||G.over||x<0||y<0||x>319||y>199)return'';const i=HI.s[(y|0)*320+(x|0)];if(i>=20&&i<30||hyp((x-CP.fx)/(138*CP.fs),(y-CP.fy)/(74*CP.fs))<1)return'fire';if(YID[i])return YID[i];return i==0&&y<CP.hy&&y>CP.hy-40&&Math.abs(x-CP.hx)<70?'hill':''}
function campOver(k,x,y){const E=$('ctag');CP.over=k;if(!E)return;E.hidden=!k;if(k){E.textContent=YTAG[k]||'';E.style.left=clamp(x/3.2,10,90)+'%';E.style.top=clamp(y/2-4,6,94)+'%'}}
const yardEdge=B=>{const k=CP.over;if(!k)return;if(k=='men')for(let i=0;i<8;i++)g3edge(B,20+i,'#ffcc55');else if(k=='fire')g3edge(B,3,'#ffcc55');else for(const i in YID)if(YID[i]==k)g3edge(B,+i,'#ffcc55')};
