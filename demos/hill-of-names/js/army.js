// Armie: mundury, broń i czołgi z arkusza autora gry. Kolory to jego odcienie HEX, nazwy też jego.
// k: wzór plam [f lecik, b łaty, g geometria, d cyfrowy, m multi], g: modele [karabin, pistolet, km, wyborowy, ppanc.], t: czołg, v: wóz bojowy
const armyRow=(n,a,fl,k,kn,c,g,gn,t,tn,v,names,towns)=>({n,a,fl,k,kn,c:c.split(' ').map(h=>'#'+h.toLowerCase()),g:Object.fromEntries(['kb','pm','lk','sw','pp'].map((q,i)=>[q,g.split(' ')[i]])),gn:Object.fromEntries(['kb','pm','lk','sw','pp'].map((q,i)=>[q,gn.split('|')[i]])),t,tn,v,names:names.split(' '),towns:towns.split(',')});
const ARMY={
pl:armyRow('Polska','Wojsko Polskie','h ffffff dc143c','b','wz. 93 Pantera','8A8C5A 3F4F2F 5C4630 1F1F1C','grot vis ukm bor javelin','FB MSBS Grot|FB VIS 100|UKM-2000|Bor|Javelin','k2','K2','Borsuk','','' ),
de:armyRow('Niemcy','Bundeswehr','h 111111 dd0000 ffce00','f','Flecktarn','8C8F66 4A5A38 5A4632 7A4A35 1E201C','g95 usp mg5 g22 pzf3','G95A1 (HK416A8)|P8 (HK USP)|MG5|G22|Panzerfaust 3','leo7','Leopard 2','Puma','Jonas Lukas Felix Paul Max Emil Otto Karl Lena Anna','Köln,Bremen,Leipzig,Kassel'),
at:armyRow('Austria','Bundesheer','h ed2939 ffffff ed2939','m','Tarnanzug (2017)','A89F7C 6F7A4C 46523A 5B4A38','aug glock mg74 ssg69 gustaf','StG 77 (Steyr AUG A1)|P80 (Glock 17)|MG 74|SSG 69|Carl Gustaf','leo4','Leopard 2A4','Ulan','Tobias Florian Hannes Stefan Georg Matthias Franz Alois Eva Klara','Graz,Linz,Salzburg,Wels'),
ch:armyRow('Szwajcaria','Schweizer Armee','swiss','f','TAZ 90','A3936A 6B4A34 4C5B3A 1D1D1B','sig550 glock lmg05 trg rgw','Stgw 90 (SIG 550)|Glock 17|LMG 05 (FN Minimi)|Sako TRG-42|RGW 90','leo4','Leopard 2A4 (Pz 87 WE)','CV9030CH','Reto Urs Beat Luca Marco Noah Nico Andri Sara Lea','Bern,Luzern,Chur,Thun'),
fr:armyRow('Francja','Armée de Terre','v 0055a4 ffffff ef4135','b','CCE','3D4A30 8B8F62 6A4B33 1C1C1A','hk416f glock minimi scarh akeron','HK416F|Glock 17 Gen 5|FN Minimi|FN SCAR-H PR|Akeron MP','leclerc','Leclerc','VBCI','Louis Hugo Jules Léo Marcel Luc Rémi Yves Camille Manon','Lyon,Nantes,Lille,Brest'),
gb:armyRow('W. Brytania','British Army','uk','m','MTP','B3A581 8A8B62 5C6643 6A5238','l85 glock mag l115 nlaw','L85A3|L131A1 (Glock 17)|L7A2 (FN MAG)|L115A3|NLAW','chal','Challenger 2','Warrior','Harry Jack George Alfie Tom Ollie Sam Ben Emma Grace','Leeds,York,Bristol,Derby'),
ie:armyRow('Irlandia','Óglaigh na hÉireann','v 169b62 ffffff ff883e','b','DPM Paddyflage','8F9266 55603A 75472F 1C1D1A','aug14 usp mag awm at4','Steyr AUG Mod 14|HK USP|FN MAG|AI AWM|AT4','piranha','Piranha III','Piranha III','Sean Conor Liam Cian Oisin Declan Brian Finn Aoife Niamh','Cork,Galway,Sligo,Ennis'),
it:armyRow('Włochy','Esercito Italiano','v 009246 ffffff ce2b37','m','M04 Vegetata','A59A6E 5E6A40 80563A 45352A','arx apx minimi pugio pzf3','ARX160|Beretta APX|FN Minimi|Victrix Pugio|Panzerfaust 3','ariete','Ariete','Freccia','Marco Luca Matteo Paolo Enzo Dario Aldo Piero Giulia Chiara','Torino,Parma,Bari,Udine'),
es:armyRow('Hiszpania','Ejército de Tierra','spain','d','M09 pixelado','A59B78 66734A 3F4B34 5D4835','g36 usp mg4 aw c90','HK G36E|HK USP|HK MG4|AI AW|C90','leo6','Leopard 2E','Pizarro','Pablo Diego Javier Hugo Mateo Iker Raul Sergio Lucia Carmen','Burgos,Vigo,Murcia,Toledo'),
pt:armyRow('Portugalia','Exército Português','portugal','m','M18 multiterreno','B0A27E 85875C 545F3E 755A3E 3E3329','scar glock minimi3 axmc gustaf','FN SCAR-L|Glock 17 Gen 5|FN Minimi Mk3|AI AXMC|Carl Gustaf','leo6','Leopard 2A6','Pandur II','Tiago Rui Nuno Duarte Miguel Vasco Pedro Jorge Marta Ines','Porto,Braga,Evora,Faro'),
nl:armyRow('Holandia','Koninklijke Landmacht','h ae1c28 ffffff 21468b','d','NFP-Green','9A9670 6A744A 414C35 5E4B37','c8 glock minimi hk417 pzf3','Colt C7/C8|Glock 17|FN Minimi|HK417|Panzerfaust 3','leo6','Leopard 2A6','CV9035NL','Daan Sem Bram Lars Thijs Ruben Joost Pim Sanne Femke','Breda,Zwolle,Arnhem,Delft'),
se:armyRow('Szwecja','Försvarsmakten','x 006aa7 fecc00','g','M90','8E9A6B 556B42 2F4433 1B1F1D','ak5c glock minimi psg90 gustaf','Ak 5C|Pist 88 (Glock 17)|Ksp 90 (Minimi)|Psg 90B|Carl Gustaf','strv','Strv 122','Strf 90','Erik Lars Nils Axel Oskar Gustav Olle Sven Elsa Maja','Boden,Lund,Karlstad,Umeå'),
no:armyRow('Norwegia','Forsvaret','x ba0c2f ffffff 00205b','b','M/98','8D9166 4B5C3B 63503A 33402F','hk416n glock minimi hk417 m72','HK416N|Glock 17|FN Minimi|HK417|M72 LAW','leo4','Leopard 2A4NO','CV9030N','Ola Henrik Magnus Jonas Sindre Eirik Tor Leif Ingrid Nora','Bergen,Bodø,Narvik,Hamar'),
dk:armyRow('Dania','Hæren','x c8102e ffffff','m','M/11','B2A47F 82855A 58633F 6B533A','c8mrr p320 m60 trg at4','Gv M/25 (Colt C8 MRR)|SIG P320|M60E6|Sako TRG-42|AT4','leo7','Leopard 2A7DK','CV9035DK','Mads Rasmus Soren Anders Jens Emil Kasper Bo Freja Ida','Aarhus,Odense,Aalborg,Vejle'),
fi:armyRow('Finlandia','Puolustusvoimat','x ffffff 003580','d','M05','5D6F45 5A4735 1E211D A3A595','rk62 glock pkm trg apilas','RK 62M|Glock 17|PKM|Sako TRG-42|APILAS','leo6','Leopard 2A6','CV9030FIN','Mikko Antti Jukka Ville Eero Timo Pekka Aki Aino Helmi','Oulu,Turku,Lahti,Kuopio'),
ee:armyRow('Estonia','Kaitsevägi','h 0072ce 111111 ffffff','d','ESTDCU','6E7B50 465438 5C4936 1E1F1C','r20 usp negev trg javelin','LMT R-20 Rahe|HK USP|IWI Negev|Sako TRG-42|Javelin','cv90','CV9035EE','CV9035EE','Mart Tanel Rasmus Priit Kristjan Jaan Siim Toomas Liis Kadri','Tartu,Narva,Parnu,Valga'),
lt:armyRow('Litwa','Lietuvos kariuomenė','h fdb913 006a44 c1272d','d','Miškas','858A5E 4F5D3B 634C36 20211E','g36 glock mag m14 gustaf','HK G36|Glock 17|FN MAG|M14|Carl Gustaf','leo8','Leopard 2A8','Vilkas (Boxer)','Jonas Tomas Mantas Lukas Paulius Vytas Darius Rokas Ieva Ruta','Kaunas,Alytus,Utena,Klaipeda'),
cz:armyRow('Czechy','Armáda České republiky','czech','b','vz. 95','8A8E60 47573A 6A4C33 1E1E1B','bren2 cz10 minimi trg gustaf','CZ Bren 2|CZ P-10|FN Minimi|Sako TRG|Carl Gustaf','t72cz','T-72M4 CZ','Pandur II','Honza Pavel Tomas Jirka Petr Ondra Vojta Karel Tereza Jana','Brno,Plzen,Opava,Olomouc'),
hu:armyRow('Węgry','Magyar Honvédség','h ce2939 ffffff 477050','m','2015M','B1A37D 868A5E 56623F 76583C 3B3229','bren2 cz07 pkm m24 rpg7','CZ Bren 2|CZ P-07|PKM|M24|RPG-7','leo7','Leopard 2A7HU','Lynx KF41','Bence Mate Gabor Laszlo Istvan Zoltan Andras Tamas Reka Eszter','Szeged,Pecs,Eger,Debrecen'),
ro:armyRow('Rumunia','Armata Română','v 002b7f fcd116 ce1126','m','M2017','A89D78 6C784C 434E36 624B36','md86 md2000 md66 psl ag7','PA md. 86|Pistol model 2000|md. 66|PSL|AG-7 (RPG-7)','tr85','TR-85M1','MLI-84M','Andrei Mihai Ion Radu Vlad Stefan Cosmin Doru Ioana Elena','Cluj,Iasi,Sibiu,Arad'),
hr:armyRow('Chorwacja','Hrvatska vojska','croatia','d','CROPAT','A79C76 56643F 654D37 20201D','vhs2 hs2000 minimi trgm10 rgw','VHS-2|HS2000|FN Minimi|Sako TRG M10|RGW 90','m84a4','M-84A4','Patria AMV','Ivan Marko Luka Ante Josip Tomislav Dino Mate Ana Petra','Split,Osijek,Zadar,Sisak'),
rs:armyRow('Serbia','Vojska Srbije','serbia','d','M10','9F9871 65724A 3E4A33 5F4A36','m19 cz99 m84mg m91 osa','Zastava M19|Zastava CZ99|Zastava M84|Zastava M91|M79 Osa','m84','M-84','M-80A','Milos Nikola Stefan Dragan Goran Vuk Marko Jovan Milica Jelena','Nisz,Kragujevac,Sombor,Uzice'),
gr:armyRow('Grecja','Ellinikós Stratós','greece','z','Jaszczurka','8F9A66 566B40 6B4F36','g3 m1911 mg3 ssg08 gustaf','HK G3A3|Colt M1911|MG3|SSG 08|Carl Gustaf','leo6','Leopard 2A6 HEL','BMP-1A1','Nikos Giorgos Kostas Yannis Petros Alexis Stavros Manos Eleni Maria','Patras,Larisa,Volos,Chania'),
ua:armyRow('Ukraina','Zbrojni Syły Ukrajiny','h 0057b7 ffd700','d','MM-14','B5AA84 868A60 9A8A62 5F5140','ak74 makarov pkm svd nlaw','AK-74|Makarow PM|PKM|SVD|NLAW','t64','T-64BV','BMP-2','Taras Andrij Bohdan Oleh Petro Danylo Ostap Myron Olena Sofia','Lwów,Połtawa,Sumy,Odessa')};
// w każdej liście dwa ostatnie imiona są kobiece; od tego zależą końcówki i twarz
let WOMEN=null;const fem=n=>(WOMEN=WOMEN||new Set([...Object.values(ARMY).map(a=>a.names),NAMES].flatMap(l=>l.slice(-2)))).has(n),gw=(n,a,b)=>fem(n)?b:a;
const armyId=()=>G&&ARMY[G.army]?G.army:'pl',army=()=>ARMY[armyId()];
const gunName=id=>army().gn[id],mdlOf=id=>army().g[id]||id;
// flagi 24x16, rysowane z pasów i krzyży
const flagImg={};
function flag(id){if(flagImg[id])return flagImg[id];const[c,g]=mk(24,16),q=ARMY[id].fl.split(' '),C=q.slice(1).map(h=>'#'+h),r=(x,y,w,h,k)=>R(g,x,y,w,h,k),k=q[0];
 if(k=='h')C.forEach((v,i)=>r(0,Math.round(i*16/C.length),24,Math.ceil(16/C.length)+1,v));if(k=='v')C.forEach((v,i)=>r(i*8,0,8,16,v));
 if(k=='x'){r(0,0,24,16,C[0]);r(7,0,4,16,C[1]);r(0,6,24,4,C[1]);if(C[2]){r(8,0,2,16,C[2]);r(0,7,24,2,C[2])}}
 if(k=='swiss'){r(0,0,24,16,'#d52b1e');r(10,3,4,10,'#fff');r(7,6,10,4,'#fff')}
 if(k=='uk'){r(0,0,24,16,'#012169');for(let i=0;i<24;i++){const y=i*15/23|0;r(i,y-1,1,4,'#fff');r(i,14-y,1,4,'#fff');r(i,y,1,2,'#c8102e');r(i,15-y,1,2,'#c8102e')}r(9,0,6,16,'#fff');r(0,5,24,6,'#fff');r(10,0,4,16,'#c8102e');r(0,6,24,4,'#c8102e')}
 if(k=='spain'){r(0,0,24,16,'#aa151b');r(0,4,24,8,'#f1bf00');r(5,6,4,5,'#aa151b');r(6,5,2,1,'#c8962a')}
 if(k=='portugal'){r(0,0,24,16,'#da291c');r(0,0,10,16,'#046a38');r(7,5,6,6,'#ffe900');r(8,6,4,4,'#da291c');r(9,7,2,2,'#fff')}
 if(k=='czech'){r(0,0,24,8,'#fff');r(0,8,24,8,'#d7141a');for(let i=0;i<8;i++)r(0,i,12-Math.abs(8-i)*1.5+1,1,'#11457e');for(let i=8;i<16;i++)r(0,i,12-Math.abs(8-i)*1.5+1,1,'#11457e')}
 if(k=='croatia'){r(0,0,24,6,'#e4002b');r(0,5,24,6,'#fff');r(0,11,24,5,'#171796');for(let i=0;i<25;i++)r(9+i%5*1.2,3+(i/5|0)*2,1.2,2,i%2?'#fff':'#e4002b')}
 if(k=='serbia'){r(0,0,24,6,'#c6363c');r(0,5,24,6,'#0c4076');r(0,11,24,5,'#fff');r(6,3,5,8,'#c6363c');r(7,5,3,4,'#fff');r(7,2,3,1,'#e8b93a')}
 if(k=='greece'){for(let i=0;i<9;i++)r(0,i*16/9,24,2,i%2?'#fff':'#0d5eaf');r(0,0,9,9,'#0d5eaf');r(4,0,2,9,'#fff');r(0,4,9,2,'#fff')}
 return flagImg[id]=c}
const flagUrl=id=>flag(id).toDataURL();
// materiał munduru: łaty wzoru w kolorach armii, 64x64, składa się bez szwu
const clothTx={};
function cloth(id){if(clothTx[id])return clothTx[id];const A=ARMY[id],C=A.c;return clothTx[id]=g3tex(64,64,(g,w,h)=>{const r=rng(id.charCodeAt(0)*31+id.charCodeAt(1)),wrap=(x,y,a,b,c)=>{for(const ox of[-w,0,w])for(const oy of[-h,0,h])R(g,x+ox,y+oy,a,b,c)};R(g,0,0,w,h,C[0]);
 const spots=(c,n,k,q,sx,sy,st=1)=>{for(let i=0;i<n;i++){let x=r()*w,y=r()*h;for(let j=0;j<k;j++){const a=Math.max(st,Math.round(q*(.5+r())*sx/st)*st),b=Math.max(st,Math.round(q*(.5+r())*sy/st)*st);wrap(Math.round(x/st)*st,Math.round(y/st)*st,a,b,c);x+=(r()-.5)*q*2.4*sx;y+=(r()-.5)*q*2.4*sy}}};
 if(A.k=='f'){for(let c=1;c<C.length;c++)spots(C[c],c<2?22:20,7,2,1,1)}
 else if(A.k=='d'){spots(C[1],10,8,6,1.2,.7,2);spots(C[2],8,7,5,1.2,.7,2);if(C[3])spots(C[3],9,5,3,1.1,.8,2);for(let i=0;i<70;i++)wrap((r()*32|0)*2,(r()*32|0)*2,2,2,C[r()*C.length|0])}
 else if(A.k=='g'){for(let c=1;c<C.length;c++)for(let i=0;i<(c<3?6:5);i++){const x=r()*w,y=r()*h,q=(c<3?17:11)*(.7+r()*.6),t=r()*6.3;for(const ox of[-w,0,w])for(const oy of[-h,0,h]){g.fillStyle=C[c];g.beginPath();for(let j=0;j<4;j++){const a=t+j*1.57+(j%2?.35:0),l=q*(j%2?.95:.5);g.lineTo(x+ox+Math.cos(a)*l,y+oy+Math.sin(a)*l)}g.fill()}}}
 else if(A.k=='z'){spots(C[1],8,9,4.5,2.4,.5);spots(C[2],7,8,3.6,2.4,.45)}
 else if(A.k=='m'){spots(C[1],9,8,5,1.8,.8);spots(C[2],8,7,4.4,1.7,.7);spots(C[3],7,5,3,1.7,.6);if(C[4])spots(C[4],7,4,1.8,1.4,.7);for(let i=0;i<26;i++)wrap(r()*w,r()*h,3,1,C[0])}
 else{spots(C[1],8,8,6.5,1.25,.85);spots(C[2],7,7,5.2,1.25,.8);if(C[3])spots(C[3],7,5,3,1.3,.7)}},1)}
// na małych postaciach mundur musi odcinać się od trawy: te same barwy, jaśniejsze, z ciemnym spodem
const lift3=(c,k,s=1.12)=>{const a=hx(c),m=(a[0]+a[1]+a[2])/3;return'#'+a.map(v=>Math.round(clamp((m+(v-m)*s)*k,0,255)).toString(16).padStart(2,'0')).join('')},lumOf=c=>{const a=hx(c);return a[0]*.3+a[1]*.6+a[2]*.1};
const kitOf={};
function kit(id){if(kitOf[id])return kitOf[id];const s=[...ARMY[id].c].sort((a,b)=>lumOf(b)-lumOf(a)),n=s.length,fit=(c,l)=>lift3(c,l/Math.max(20,lumOf(c)));return kitOf[id]={l:fit(s[0],196),b:fit(s[1],138),d:fit(s[2],72),h:fit(s[1],118),p:[fit(s[0],176),fit(s[2],96),fit(s[n-1],46)]}}
// zmiana armii: nowe twarze przychodzą już z tego kraju, starzy zostają
function setArmy(id){if(!ARMY[id]||!G)return;G.army=id;for(const k in looks)delete looks[k];for(const k in faces)delete faces[k];poseImg.clear();save()}
