// Dane gry: krainy, surowce, przepisy, imiona. Tu stroi się balans.
const BI={
 jungle:{name:'Dżungla',g:['#558822','#4c7c20','#66992a','#447018'],d:['#aa8844','#997733','#bb9955'],tuft:'#88bb33',flower:'#ee5533',sh:'#335511',river:1,tr:[0,1],sky:[[2,5,10],[15,13,9]],far:['#6f9a66','#335511'],
  wall:['#aaa088','#b3a98f','#a89e85','#bbb197','#8a8069'],room:[['#2b2f3a','#3c4252','#474f60'],['#33291f','#54412d','#624e38'],['#22302b','#33473d','#3d5448']]},
 desert:{name:'Pustynia',g:['#ddbb77','#d3ae68','#e8cc8e','#c69f5a'],d:['#bb9050','#aa8044','#c79c5c'],tuft:'#aa9944',flower:'#887755',sh:'#aa8044',river:0,tr:[1,2],sky:[[3,8,13],[15,14,10]],far:['#d6b27a','#b98d4e'],
  wall:['#cc9966','#d6a673','#c49160','#dfb280','#99683c'],room:[['#3a2b22','#5c4030','#6e4f3a'],['#33301f','#565030','#66603c'],['#30222b','#4e3444','#5c4052']]},
 snow:{name:'Śnieg',g:['#ddeeff','#cfe2f4','#eef7ff','#bcd3ea'],d:['#aabbcc','#99aabb','#bbccdd'],tuft:'#99b4cc',flower:'#7799bb',sh:'#99b4cc',river:1,tr:[3,4],sky:[[1,2,6],[9,12,14]],far:['#8fb0cc','#5f7f9f'],
  wall:['#8899aa','#92a3b4','#8191a2','#9caec0','#5f6f80'],room:[['#1f2a3a','#2f3f56','#3a4c66'],['#2a2a33','#44444f','#50505e'],['#1f3033','#30484d','#3c575d']],w:['#fff','#8fb0cc','#2266aa','#3377bb','#5599cc','#99ccee','#99ccee','#77aadd','#4488cc','#3377bb']},
 // krainy za zbrojownią: sec mówi, który poziom je otwiera
 swamp:{name:'Bagna',sec:1,g:['#56663a','#4d5c33','#647444','#43512d'],d:['#7a6a46','#6c5d3c','#887852'],tuft:'#93a352',flower:'#d8c860',sh:'#303c22',river:1,tr:[5,6],sky:[[4,6,7],[11,12,9]],far:['#7d8d74','#3c4934'],
  wall:['#7f8874','#8a937e','#747d69','#97a08a','#566049'],room:[['#26302b','#36443c','#435248'],['#332f22','#4a4530','#58523a'],['#22302f','#304644','#3b5552']],w:['#6c5d3c','#4a4028','#3a5548','#476657','#5f8068','#8aa888','#9ab894','#6f9078','#476657','#3c5a4c']},
 ash:{name:'Popielisko',sec:2,g:['#59534f','#504a47','#66605b','#463f3d'],d:['#7a6f67','#6c625b','#877b72'],tuft:'#7d6c60',flower:'#ff7a33',sh:'#2c2726',river:1,tr:[7,8],sky:[[4,2,3],[14,7,4]],far:['#6b5850','#332a2a'],
  wall:['#6e6662','#7a716c','#645c58','#878079','#453e3c'],room:[['#2b2424','#453636','#543f3d'],['#2a2a2e','#3f3f46','#4c4c54'],['#33261d','#54392a','#633f2c']],w:['#2a2221','#8a2c10','#d8481a','#f0702a','#ffb347','#ffe08a','#fff0a8','#ffb347','#f0702a','#e2571f'],lava:1}};
const WAT=['#ccaa66','#886633','#2266aa','#3377bb','#5599cc','#99ccee','#aaddff','#66aadd','#3377bb','#2a6db2'],wat=b=>BI[b].w||WAT;
const RES={wood:'Drewno',scrap:'Złom',herb:'Zioła',cloth:'Szmaty',food:'Jedzenie',part:'Części'};
const ITEM={bandage:'Opatrunki',grenade:'Granaty'};
const RECIPES=[
 {id:'bandage',name:'Opatrunek',note:'Leczy jedną ranę.',cost:{herb:2,cloth:1},make(){G.items.bandage++}},
 {id:'grenade',name:'Dwa granaty',note:'Na gniazda i skrzynie.',cost:{scrap:2,wood:1},make(){G.items.grenade+=2}},
 {id:'stew',name:'Gulasz',note:'Karmi wszystkich, leczy 1.',cost:{food:3,wood:1},ok:()=>!G.fed,make(){G.fed=true;G.men.forEach(m=>m.hp=Math.min(maxHp(m),m.hp+1))}},
 {id:'armor',name:'Blacha na pierś',note:'Zatrzymuje jeden pocisk.',cost:{scrap:3,cloth:2},ok:()=>G.men.some(m=>!m.armor),make(){G.men.find(m=>!m.armor).armor=1}},
 {id:'axe',name:'Siekiera',note:'Rąbie dwa razy szybciej.',cost:{scrap:2,wood:3},ok:()=>!G.axe,make(){G.axe=true}},
 {id:'heli',name:'Naprawa śmigłowca',note:'Dodaje 2 punkty kadłuba.',cost:{scrap:3},ok:()=>G.heli<5,make(){G.heli=Math.min(5,G.heli+2)}},
 {id:'pal',build:1,name:'Palisada',note:'Dwa odcinki. Chroni w nocy.',cost:{wood:3},ok:()=>G.pal<8,make(){G.pal+=2}},
 {id:'trap',build:1,name:'Dwie miny',note:'Wokół obozu, na nocny atak.',cost:{scrap:1,wood:1},ok:()=>G.traps<8,make(){G.traps+=2}},
 {id:'kitchen',build:1,name:'Kuchnia',note:'Noc zjada połowę porcji.',cost:{wood:5,scrap:2},ok:()=>!G.up.kitchen,make(){G.up.kitchen=1}},
 {id:'hospital',build:1,name:'Szpital polowy',note:'Odpoczynek leczy dwie rany.',cost:{wood:4,cloth:4},ok:()=>!G.up.hospital,make(){G.up.hospital=1}},
 {id:'radio',build:1,name:'Radiostacja',note:'Daje trzecią misję do wyboru.',cost:{scrap:5,cloth:1},ok:()=>!G.up.radio,make(){G.up.radio=1;offers()}},
 {id:'tower',build:1,name:'Wieża',note:'Nocą przychodzi o ćwierć mniej wrogów.',cost:{wood:6,scrap:1},ok:()=>!G.up.tower,make(){G.up.tower=1}},
 {id:'pack',max:3,name:'Większe plecaki',note:'8 miejsc więcej na łup.',cost:{cloth:3,wood:1},ok:()=>(G.up.pack||0)<3,make(){G.up.pack=(G.up.pack||0)+1}}];
const NAMES='Bolek Zenek Rysiek Heniek Mietek Czesiek Waldek Stasiek Józek Wiesiek Kazik Romek Leszek Jurek Zbyszek Tadek Franek Olek Gienek Maniek Lolek Witek Edek Janek Benek Felek Jacek Darek Sławek Bogdan Hanka Zośka'.split(' ');
const RANK=['szeregowy','kapral','sierżant','chorąży'];
const rank=m=>Math.min(3,m.runs>>1), maxHp=m=>3+(rank(m)>1?1:0)+(m.tr=='twardziel'?1:0)+(m.fl=='kolos'?1:0);
// cechy: jedna na żołnierza, działa gdy żyje i idzie z oddziałem
const TRAIT={strzelec:'Strzela szybciej i celniej.',medyk:'Opatrunek leczy dwie rany.',saper:'Ładunek tyka 45 sekund, granat bije szerzej.',zwiadowca:'Wróg widzi oddział później.',drwal:'Rąbie dwa razy szybciej.',twardziel:'Znosi jedną ranę więcej.',kucharz:'Noc zjada dwie porcje mniej.','szczęściarz':'Co czwarty pocisk go mija.'};
const has=(list,t)=>list.some(m=>m.hp>0&&m.tr==t);
const TOWN=['z Radomia','z Ełku','z Bytomia','spod Tarnowa','z Gdyni','z Zamościa','z Łodzi','spod Kielc','z Wałbrzycha','z Płocka'],JOB=['naprawiał telewizory','woził węgiel','grał na akordeonie','prowadził kiosk','uczył geografii','łatał dachy','sprzedawał kasety na bazarze','hodował gołębie','piekł chleb','kopał studnie'],WAIT=['mama','narzeczona Ewa','córka Zosia','brat bliźniak','stary pies Azor','babcia Hela','żona Irena','syn Kuba'],DREAM=['otworzyć warsztat','zobaczyć morze','skończyć grę bez kodów','kupić motocykl','nauczyć się pływać','zbudować dom','przespać całą niedzielę'];
const letter=(m,how)=>`${m.n} ${m.from}, ${gw(m.n,'który','która')} ${m.job}, nie wróci. Zabrała ${gw(m.n,'go','ją')} ${how=='kula'?'kula':'wojna ('+how+')'}. ${gw(m.n,'Chciał','Chciała')} ${m.dream}. Czeka ${m.wait}.`;
const GOALS={sabotage:{name:'Sabotaż',do:'Podłóż ładunek w bunkrze.',win:'+1 plan'},rescue:{name:'Ratunek',do:'Wyprowadź jeńca z bunkra.',win:'nowy żołnierz'},supply:{name:'Zapasy',do:'Zabierz skrzynię z bunkra.',win:'dużo surowców'},convoy:{name:'Konwój',do:'Zniszcz trzy ciężarówki na drodze.',win:'złom i granaty'},raid:{name:'Atak',do:'Broń magazynu!',win:''},hq:{name:'Kwatera główna',do:'Wysadź kwaterę. Koniec wojny.',win:'zwycięstwo'}};
// trudność rośnie z dniem kampanii: zasięg, tempo ognia, liczba wrogów
const HARD=d=>({n:Math.min(18,6+Math.round(d*1.4)),see:112+Math.min(6,d)*4,wait:Math.max(50,84-d*5),spread:Math.max(.22,.56-d*.04),speed:Math.min(2.5,2+d*.07),alert:Math.max(28,54-d*3),guard:Math.max(58,100-d*5),hp:d>7?3:d>2?2:1});
const PLANS=3, DAYLEN=50*420;
