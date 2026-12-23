// Generator wnętrza widzianego z boku: 3 piętra, drabiny, dziura, kolce, ostrza.
const GY=184,DOOR=160,FL=[184,132,80];
// Układy wnętrz, x przed odbiciem lustrzanym. goal i pc: [x,y], lad: [x,góra,dół], holes i beams: [y,od,do], step: rusztowanie [od,do,y,podłoga],
// wl: ściana działowa [x,podłoga], gate: [x,podłoga,x dźwigni,jej podłoga], gs: patrole [od,do,podłoga], pierwszy z bs pilnuje celu
const LAYS=[
 {n:'schody',goal:[62,80],lad:[[44,132,184],[280,80,132]],holes:[[132,190,236]],maybe:[80,132,172],beams:[[184,197,230]],gate:[260,132,286,184],lever:[[76,184],[156,132]],pc:[88,132],
  chop:[[222,80],[118,132],[96,184]],gs:[[66,122,184],[70,180,132],[110,264,80]],bs:[[80,120,80],[242,270,132]],lamp:[[110,132],[90,184],[250,184],[130,80],[230,80]],nook:[[134,132,1],[102,184,.65],[196,80,.65]],cam:[[112,80],[150,132]],loot:[[262,184],[130,132],[225,80],[150,80],[252,132]]},
 // wąż: w górę, na drugą stronę i skok do zamurowanego pokoju
 {n:'wąż',goal:[52,132],lad:[[276,132,184],[182,80,132]],holes:[[132,112,142],[80,76,108]],wl:[[158,132]],beams:[[184,206,239]],lever:[[52,184],[242,132]],pc:[46,80],
  chop:[[226,80],[128,80],[92,184]],gs:[[196,262,132],[120,250,80],[40,100,184]],bs:[[40,96,132],[190,196,184]],lamp:[[92,132],[66,184],[262,184],[226,132],[150,80],[250,80]],nook:[[212,132,1],[90,184,.6],[270,80,.7]],cam:[[214,132],[196,80]],loot:[[232,184],[284,132],[284,80],[30,80],[100,132]]},
 // dwie wieże: po lewej droga, po prawej dźwignia i łup, pośrodku przepaść prosto do drzwi
 {n:'wieże',goal:[262,80],lad:[[44,132,184],[104,80,132],[276,132,184]],holes:[[132,126,196],[80,138,178]],beams:[[184,68,101]],gate:[222,80,288,132],lever:[[250,132],[290,184]],pc:[222,132],
  chop:[[74,132],[196,80],[232,184]],gs:[[196,270,184],[56,96,132],[186,250,80]],bs:[[236,286,80],[206,270,132]],lamp:[[74,132],[52,184],[246,184],[240,132],[60,80],[214,80]],nook:[[90,132,.9],[210,184,.7],[70,80,.8]],cam:[[214,80],[84,132]],loot:[[256,184],[216,132],[40,80],[62,80],[284,132]]},
 // rusztowania: bez drabin, trzeba skakać i łapać krawędź
 {n:'rusztowania',goal:[62,80],lad:[],holes:[[132,46,94],[80,210,258]],step:[[56,84,164,184],[220,248,112,132]],beams:[[132,146,179]],lever:[[268,184],[118,132]],pc:[280,80],
  chop:[[150,80],[204,132],[212,184]],gs:[[190,280,184],[100,140,132],[84,196,80]],bs:[[70,130,80],[186,282,132]],lamp:[[110,184],[240,184],[114,132],[270,132],[110,80],[184,80]],nook:[[196,132,.9],[224,184,.6],[166,80,.8]],cam:[[130,80],[234,184]],loot:[[288,184],[284,132],[30,132],[196,80],[34,184]]},
 // skarbiec: krata na środku, a jej dźwignia na samej górze
 {n:'skarbiec',goal:[282,132],lad:[[44,132,184],[232,80,132]],holes:[[132,172,204],[80,116,156]],crumb:1,beams:[[184,206,239]],gate:[254,132,42,80],must:1,lever:[[76,184],[276,184]],pc:[96,132],
  chop:[[190,80],[134,132],[98,184]],gs:[[70,122,184],[70,160,132],[170,276,80]],bs:[[264,290,132],[62,106,80]],lamp:[[92,132],[90,184],[262,184],[224,132],[80,80],[200,80]],nook:[[118,132,1],[108,184,.5],[268,80,.8]],cam:[[196,80],[140,132]],loot:[[288,184],[64,132],[284,80],[66,80],[218,132]]}];
// budynki na jednej mapie mają różne układy; pierwszy dzień zawsze zaczyna się od schodów
function layOf(b,day){if(b.lay!==undefined)return b.lay;if(day==1&&b==M.bs[0])return 0;const r=rng((M.o.seed|0)+919),q=[0,1,2,3,4].map(i=>[r(),i]).sort((a,b)=>a[0]-b[0]).map(q=>q[1]).filter(i=>b.kind=='hangar'?i!=1&&i!=4:b.kind!='hq'||i!=3);return q[M.bs.indexOf(b)%q.length]}
const whereY=y=>y==184?'na dole':y==132?'na środkowym piętrze':'na samej górze';
function makeRoom(b,day){const r=rng(b.seed+77),flip=r()<.5,m=x=>flip?320-x:x,hq=b.kind=='hq',B=BI[M.biome],C=B.room,li=layOf(b,day),A=LAYS[li],mm=(a,e)=>[Math.min(m(a),m(e)),Math.max(m(a),m(e))];
 const I={flip,li,goal:m(A.goal[0]),gy:A.goal[1],lad:A.lad.map(([x,t,b])=>({x:m(x),t,b})),F:[{a:22,b:298,y:184}],edge:[],beams:[],chop:[],crumb:[],wl:(A.wl||[]).map(([x,y])=>({x:m(x),y})),step:[],gate:null,off:0,dark:day>2&&r()<.35,loot:[],gs:[],holes:[]};
 const topGap=A.maybe&&day>1&&r()<.6,H=[...A.holes,...(topGap?[A.maybe]:[])];
 for(const y of[132,80]){let x=22;for(const[a,e]of H.filter(h=>h[0]==y).map(h=>mm(h[1],h[2])).sort((p,q)=>p[0]-q[0])){I.F.push({a:x,b:a,y});I.edge.push({x:a,s:1,y},{x:e,s:-1,y});I.holes.push({a,b:e,y});x=e}I.F.push({a:x,b:298,y})}
 const cr=topGap?A.maybe:A.crumb&&A.holes[1];if(cr&&r()<.5){const[a,e]=mm(cr[1],cr[2]),c={a,b:e,y:cr[0],cr:0};I.F.push(c);I.crumb.push(c)}
 for(const[a,e,y,fl]of A.step||[]){const[x0,x1]=mm(a,e);I.F.push({a:x0,b:x1,y,st:1});I.step.push({a:x0,b:x1,y,fl})}
 if(A.gate&&(A.must||day>1&&b==M.bs[0]&&r()<.55))I.gate={x:m(A.gate[0]),y:A.gate[1],o:0,lx:m(A.gate[2]),ly:A.gate[3]};
 for(const[y,a,e]of A.beams){const[x0,x1]=mm(a,e);I.beams.push({a:x0,b:x1,y})}
 // dźwignia gasi lasery i ostrza; mapa wisi przy drzwiach; komputer bywa
 {const[x,y]=A.lever[r()<.5?0:1];I.lever={x:m(x),y,on:1}}I.board={x:m(125),y:184};{const c=r()<.6;I.pc=hq||c||b==M.bs[0]&&day==1?{x:m(A.pc[0]),y:A.pc[1]}:null}
 const chops=Math.min(3,Math.min(2,(day-1)/2|0)+(hq?1:0));for(let i=0;i<chops;i++)I.chop.push({x:m(A.chop[i][0]),y:A.chop[i][1],o:r()*100|0});
 const guard=(a,e,y)=>{const p=mm(a,e);I.gs.push({x:lerp(...p,r()),y,f:1,a:p[0],b:p[1],hp:HARD(day).hp,cd:HARD(day).alert,ph:0,fl:0,mv:0})};
 A.gs.forEach(([a,e,y],i)=>guard(topGap&&i==2?184:a,e,y));if(day>3)guard(...A.bs[1]);if(ordr('d'))guard(...A.gs[1]);if(day>5||hq||li&&day>2)guard(...A.bs[0]);
 if(hq){const q=I.gs[I.gs.length-1];q.hp=7+(mjOf(M.o)?mjOf(M.o).scar*2:0);q.boss=1}
 makeStealth(I,b,day,m,A);roomTwist(I,b,day,m,A);
 const kinds=['scrap','cloth','food','wood','herb'],put=(i,k,n)=>{let x=m(A.loot[i][0]);const y=A.loot[i][1],h=I.holes.find(h=>h.y==y&&x>h.a-8&&x<h.b+8);if(h)x=x<(h.a+h.b)/2?h.a-12:h.b+12;I.loot.push({x,y,k,n})};
 if(day>2)put(3,'bandage',1);put(0,'scrap',3);put(1,pick(kinds,r),2);put(2,pick(kinds,r),2);if(r()<.5)put(4,'grenade',1);
 // obraz
 const[c,g]=mk(320,200);I.img=c;
 const back=(y,h,q)=>{R(g,16,y,288,h,q[0]);for(let j=0;j<h;j+=8)for(let x=16-(j/8%2)*8;x<304;x+=16){const xx=Math.max(16,x);R(g,xx,y+j,Math.min(15,304-xx),7,r()<.2?q[2]:q[1])}for(let i=0;i<8;i++)R(g,16,y+i,288,1,`rgba(0,0,17,${.6-i*.07})`)};
 const o=[[0,1,2],[2,0,1],[1,2,0]][(li+(flip?1:0))%3];if(b.kind=='hangar')hangarRoom(g,b);else{back(24,56,C[o[0]]);back(80,52,C[o[1]]);back(132,52,C[o[2]])}
 if(b.kind!='hangar')wallArt(g,I,b,r);for(const q of I.wl)partition(g,q,b.kind=='hangar'?STEEL[M.biome]:B.wall);for(const q of I.step)scaffold(g,q);
 for(const f of I.F)if(f.y<184&&!f.st){const a=f.a==22?16:f.a,e=f.b==298?304:f.b;if(b.kind=='hangar'){grate(g,a,f.y,e-a);continue}R(g,a,f.y,e-a,5,'#776f5c');R(g,a,f.y,e-a,1,'#ddd2b4');R(g,a,f.y+4,e-a,1,'#332d22')}
 for(const e of I.edge)R(g,e.x-(e.s>0?2:0),e.y,2,5,'#ffbb44');
 const w=b.kind=='hangar'?STEEL[M.biome]:B.wall;if(b.kind!='hangar')R(g,16,20,288,6,w[0]);if(b.kind!='hangar')R(g,16,20,288,1,w[3]);R(g,16,20,6,164,w[2]);R(g,16,20,2,164,w[3]);R(g,298,20,6,164,w[4]);
 nookArt(g,I);
 for(const l of I.lad){R(g,l.x-6,l.t,12,5,'#1a1510');for(let y=l.t-2;y<l.b;y+=5)R(g,l.x-5,y,10,2,'#cc9955');R(g,l.x-6,l.t-4,2,l.b-l.t+4,'#996633');R(g,l.x+4,l.t-4,2,l.b-l.t+4,'#774411')}
 for(const s of I.beams){for(const x of[s.a-6,s.b+1]){R(g,x,s.y-14,6,14,'#445');R(g,x,s.y-14,6,2,'#99a');R(g,x+1,s.y-8,4,2,'#ff5533');R(g,x+1,s.y-4,4,2,'#ff5533')}for(let x=s.a;x<s.b;x+=8){R(g,x,s.y-1,4,1,'#ffcc33');R(g,x+4,s.y-1,4,1,'#222')}}
 R(g,142,142,36,42,'#665f4e');R(g,146,146,28,38,B.g[0]);R(g,146,146,28,14,'#aaccdd');R(g,146,166,28,3,B.g[3]);R(g,150,136,20,5,'#117733');R(g,153,138,14,1,'#ccffcc');
 // meble
 const props=[(x,y)=>{for(const q of[0,12]){R(g,x+q,y-16,10,16,'#aa3322');R(g,x+q+1,y-16,2,16,'#dd6644');R(g,x+q,y-11,10,1,'#661111')}},
  (x,y)=>{R(g,x,y-14,34,3,'#998866');R(g,x,y-20,8,6,'#ddd2b4');R(g,x,y-22,2,22,'#554433');R(g,x+32,y-18,2,18,'#554433');R(g,x+8,y-17,24,3,'#557733')},
  (x,y)=>{R(g,x,y-13,30,3,'#aa7744');R(g,x+2,y-10,3,10,'#774422');R(g,x+25,y-10,3,10,'#774422');R(g,x+18,y-17,8,4,'#ddccaa');R(g,x+6,y-16,5,3,'#cc4433')},
  (x,y)=>{R(g,x,y-30,26,30,'#556677');R(g,x+1,y-29,11,28,'#667788');R(g,x+14,y-29,11,28,'#667788');R(g,x+9,y-16,2,4,'#223');R(g,x+15,y-16,2,4,'#223')}];
 const set={rescue:[1,1,4,2],supply:[5,5,0,2],sabotage:[6,3,2,6],hq:[2,3,7,6],hangar:[0,5,8,8]}[b.kind]||[0,1,2,3];
 props.push((x,y)=>{R(g,x,y-34,30,34,'#23262e');for(let i=0;i<8;i++)R(g,x+i*4,y-34,1,34,'#8a92a0');R(g,x,y-34,30,2,'#aab2c0');R(g,x+4,y-9,22,3,'#6b6f5c')},
  (x,y)=>{R(g,x,y-34,2,34,'#6a7484');R(g,x+28,y-34,2,34,'#4c5462');for(const q of[33,22,11]){R(g,x,y-q,30,2,'#8b95a4');for(let i=0;i<3;i++){const h=5+(r()*4|0),c=['#8a6a3a','#5b7048','#7a4a3a','#6a7484'][r()*4|0];R(g,x+3+i*9,y-q-h+(q>30?0:0),7,h,c);R(g,x+3+i*9,y-q-h,7,1,'#d0c49a')}}},
  (x,y)=>{R(g,x,y-32,26,32,'#39424e');R(g,x,y-32,26,2,'#6d7a8a');for(let i=0;i<4;i++){R(g,x+3,y-28+i*7,20,5,'#1c222a');for(let k=0;k<5;k++)R(g,x+5+k*4,y-26+i*7,2,1,['#66ff88','#ffbb44','#ff5533','#334'][r()*4|0])}},
  (x,y)=>{R(g,x,y-14,34,3,'#7a4a24');R(g,x+2,y-11,30,11,'#5a3418');R(g,x+4,y-9,12,3,'#7a4a24');R(g,x+18,y-9,12,3,'#7a4a24');R(g,x+5,y-20,3,6,'#c9b98c');R(g,x+3,y-23,7,4,'#2f6a4a');R(g,x+18,y-16,9,2,'#f0ead0')},
  (x,y)=>{R(g,x,y-12,34,3,'#8b95a4');R(g,x+2,y-9,4,9,'#4c5462');R(g,x+28,y-9,4,9,'#4c5462');R(g,x+6,y-17,7,5,'#a02a22');R(g,x+20,y-15,8,3,'#5b616b');R(g,x+10,y-5,14,5,'#c0852f')});
 const busy=(x,y,w)=>I.holes.some(h=>h.y==y&&x+w>h.a&&x<h.b)||y==184&&x+w>138&&x<182||I.beams.some(s=>s.y==y&&x+w>s.a-8&&x<s.b+8)||[I.lever,I.pc,I.board,...I.nook,...I.lad.map(l=>({x:l.x,y:l.b})),...I.wl,I.gate,I.gate&&{x:I.gate.lx,y:I.gate.ly},{x:I.goal,y:I.gy},{x:I.goal-(flip?-16:16),y:I.gy},...I.step.map(s=>({x:(s.a+s.b)/2,y:s.fl}))].some(q=>q&&q.y==y&&q.x>x-16&&q.x<x+w+16);
 for(const y of FL)for(let x=26;x<262;x+=9)if(!busy(x,y,34)&&r()<.5){props[set[r()*set.length|0]](x,y);x+=44+r()*30|0}
 {const{x,y}=I.lever;R(g,x-4,y-28,9,12,'#556');R(g,x-4,y-28,9,2,'#99a');if(y==184&&I.li!=2)props[0](x-11,y)}
 {const x=I.board.x-17,y=184;R(g,x,y-44,34,25,'#553311');R(g,x+2,y-42,30,21,'#ddcc99');R(g,x+5,y-38,10,7,'#779944');R(g,x+20,y-34,9,8,'#779944');limb(g,x+16,y-42,x+18,y-22,1,'#3377bb');limb(g,x+7,y-28,x+26,y-27,1,'#aa7733');R(g,x+24,y-31,3,3,'#cc2222');R(g,x+15,y-43,3,2,'#cc2222')}
 if(I.pc){const{x,y}=I.pc;R(g,x-16,y-13,33,3,'#aa7744');R(g,x-14,y-10,3,10,'#774422');R(g,x+12,y-10,3,10,'#774422');R(g,x-10,y-30,20,17,'#99907c');R(g,x-10,y-30,20,2,'#ccc4aa');R(g,x-7,y-27,14,10,'#112211');R(g,x-12,y-15,24,3,'#bbb29a');R(g,x+12,y-18,4,5,'#cc4433')}
 return b.I=I}

// ściany z historią: rury, kratki, okna, plakaty i numer piętra
function wallArt(g,I,b,r){const B=BI[M.biome],free=(x,y,w)=>![I.pc,I.board,...I.nook].some(q=>q&&q.y==y&&q.x>x-20&&q.x<x+w+20)&&!(y==184&&x+w>134&&x<186)&&!I.lad.some(l=>l.b==y&&l.x>x-8&&l.x<x+w+8)&&!I.lamps.some(l=>l.y==y&&l.x>x-6&&l.x<x+w+6);
 for(const[y,c]of[[80,26],[132,85],[184,137]]){if(r()<.75){const q=c+3+(r()*4|0);R(g,22,q,276,3,'#5c5648');R(g,22,q,276,1,'#8f8772');for(let x=40+r()*30;x<290;x+=46+r()*20|0){R(g,x,q-1,4,5,'#8f8772');R(g,x+3,q-1,1,5,'#3c382e')}}
  for(const x of[24,278])if(r()<.6&&free(x,y,18)){R(g,x,y-40,18,15,'#3a352b');R(g,x+2,y-38,14,11,`rgb(${B.sky[1].map(v=>v*14).join()})`);R(g,x+2,y-31,14,4,B.far[0]);R(g,x+8,y-38,1,11,'#3a352b');R(g,x+2,y-33,14,1,'#3a352b')}
  for(let i=0;i<5;i++){const x=48+r()*220|0;if(!free(x,y,20))continue;const k=r();if(k<.3){R(g,x,y-39,16,9,'#4a4a50');for(let j=0;j<4;j++)R(g,x+1,y-38+j*2,14,1,'#17181d')}else if(k<.55){R(g,x,y-42,11,15,'#d8cfae');R(g,x+1,y-41,9,8,['#aa3322','#33557a','#4a6a3a'][r()*3|0]);R(g,x+4,y-40,3,6,'#f0ead0');R(g,x+1,y-31,9,1,'#5a5344');R(g,x+1,y-29,6,1,'#5a5344')}else if(k<.75){for(let j=0;j<14;j++)R(g,x+r()*14,y-36+r()*20,2,1,'rgba(0,0,0,.4)');for(let j=0;j<4;j++){R(g,x+j*4,y-30+(j*5)%7,2,2,'#11100e');R(g,x+j*4,y-31+(j*5)%7,2,1,'#a09880')}}else{R(g,x,y-34,14,12,'#c8b030');R(g,x+1,y-33,12,10,'#1c1a14');R(g,x+6,y-32,3,5,'#ffcc33');R(g,x+6,y-26,3,2,'#ffcc33')}}}
 // pasy na posadzce i numer przy drabinie
 I.lad.forEach(l=>{const n=l.b==184?1:2,x=l.x+(l.x<160?10:-16),y=l.b-30;R(g,x,y,7,11,'#d8cfae');R(g,x+3,y+2,1,7,'#5a5344');if(n>1)R(g,x+5,y+2,1,7,'#5a5344')})}
function partition(g,q,w){const x=q.x-4,t=q.y-(q.y==80?54:47);R(g,x,t,8,q.y-t,w[2]);for(let y=t;y<q.y;y+=6){R(g,x,y,8,1,w[4]);R(g,x+(y/6%2?2:5),y+1,1,5,w[4])}R(g,x,t,1,q.y-t,w[3]);R(g,x+7,t,1,q.y-t,'#1a1712')}
function scaffold(g,q){const w=q.b-q.a;for(const x of[q.a,q.b-3]){R(g,x,q.y,3,q.fl-q.y,'#7a818c');R(g,x,q.y,1,q.fl-q.y,'#b0b8c4')}limb(g,q.a+1,q.fl-1,q.b-2,q.y+4,1,'#5b616b');limb(g,q.b-2,q.fl-1,q.a+1,q.y+4,1,'#5b616b');R(g,q.a-2,q.y,w+4,3,'#b98c5a');R(g,q.a-2,q.y,w+4,1,'#e0b880');R(g,q.a-2,q.y+3,w+4,1,'#4a2e1a')}
