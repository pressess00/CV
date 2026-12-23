// Żołnierze dojrzewają: awans to wybór, rana zostawia ślad, wspólne wyprawy robią z ludzi przyjaciół.
const PERK={cichy:{n:'Cichy krok',t:'W budynku nie słychać go i trudniej go dojrzeć w cieniu.'},chwyt:{n:'Żelazny chwyt',t:'Obezwładnia dwa razy szybciej.'},oko:{n:'Orle oko',t:'Wrogowie w pobliżu świecą na mapce.'},zbieracz:{n:'Zbieracz',t:'Z każdej skrzyni i krzaka bierze o jedno więcej.'},
 pilot:{n:'Pilot',t:'Co drugi pocisk przeciwlotniczy mija śmigłowiec.'},kierowca:{n:'Kierowca',t:'Dżip i czołg jadą szybciej, znoszą o jedną trzecią więcej.'},opiekun:{n:'Opiekun',t:'Ranni czekają na pomoc dwa razy dłużej.'},miotacz:{n:'Miotacz',t:'Granaty lecą dalej i biją szerzej.'},
 dowodca:{n:'Dowódca',t:'Gdy prowadzi, wszyscy strzelają dużo celniej.'},biegacz:{n:'Biegacz',t:'Gdy prowadzi, oddział biegnie szybciej.'},lacznik:{n:'Łącznik',t:'Trzy próby hasła więcej, fałszywy rozkaz daje dwie noce.'},uparty:{n:'Uparty',t:'Raz na wyprawę wstaje po śmiertelnej kuli.'},rece:{n:'Szybkie ręce',t:'Oddział przeładowuje o jedną czwartą szybciej.'}};
// blizna zawsze coś zabiera i coś daje
const SCAR={noga:{n:'Kulawa noga',t:'Prowadzi wolniej, za to po budynkach chodzi bezgłośnie.'},reka:{n:'Drżąca ręka',t:'Strzela mniej celnie, za to opatruje rannych dwa razy szybciej.'},ucho:{n:'Głuche ucho',t:'Gdy prowadzi, wróg widzi was wcześniej. Za to co drugi wybuch go nie rusza.'},oko:{n:'Stracone oko',t:'Z daleka pudłuje, za to w budynkach strzela szybciej.'}};
const perk=(m,k)=>!!m&&!!m.pk&&m.pk.includes(k),hasP=(list,k)=>list.some(m=>m.hp>0&&perk(m,k)),hasS=(list,k)=>list.some(m=>m.hp>0&&m.scar==k);
const nameNum=n=>{let h=5;for(const c of n)h=(h*31+c.charCodeAt(0))%9999991;return h};
const promoDue=m=>rank(m)>(m.pk||[]).length;
function perkPair(m){const own=m.pk||[],r=rng(nameNum(m.n)+own.length*977+(G.seed%9973)),L=Object.keys(PERK).filter(k=>!own.includes(k)),a=L.splice(r()*L.length|0,1)[0];return[a,L[r()*L.length|0]]}
function perkTake(i,k){const m=G.men[i];if(!m||!promoDue(m)||!perkPair(m).includes(k))return;(m.pk=m.pk||[]).push(k);sfx.turn();say(`${m.n}: ${PERK[k].n.toLowerCase()}.`,130);if(rank(m)==3)chron(`${m.n} ${gw(m.n,'został chorążym','została chorążym')}.`);save()}
const promoHtml=(m,i,p='')=>promoDue(m)?`<div class="promo"><p>Awans: ${RANK[(m.pk||[]).length+1]}. Wybierz jedno:</p><div class="row">${perkPair(m).map(k=>`<button id="${p}pk-${i}-${k}" data-pk="${i}:${k}">${PERK[k].n}<small>${PERK[k].t}</small></button>`).join('')}</div></div>`:'';
// --- przyjaźń: trzy wspólne wyprawy wystarczą
const palOf=m=>{let b=null,n=2;for(const k in m.pals||{})if(m.pals[k]>n&&G.men.some(q=>q.n==k&&q!=m)){n=m.pals[k];b=k}return b},palHere=m=>{const p=palOf(m);return!!p&&S.men.some(q=>q.n==p&&q.hp>0)};
function bond(men){for(const a of men)for(const b of men)if(a!=b){a.pals=a.pals||{};a.pals[b.n]=(a.pals[b.n]||0)+1;if(a.pals[b.n]==3&&a.n<b.n)S.newPal=[a.n,b.n]}}
// strata: przyjaciel przez trzy dni bije mocniej, ale nie śpi i pudłuje
function mourn(m){for(const q of G.men)if(q!=m&&q.hp>0&&(q.pals||{})[m.n]>2){q.grief={n:m.n,d:3};S.mourn=q.n}}
const griefDmg=m=>m.grief?1.35:1;
function shotSpread(m,L){let s=m.tr=='strzelec'?.05:.4-rank(m)*.1;if(m.scar=='reka')s+=.2;if(m.scar=='oko')s+=.28;if(m.grief)s+=.14;if(perk(L,'dowodca'))s*=.55;if(palHere(m))s*=.75;return s}
const leadPace=m=>(perk(m,'biegacz')?.2:0)-(m.scar=='noga'?.16:0),softStep=m=>perk(m,'cichy')||m.scar=='noga';
function scarred(m){if(m.scar||Math.random()>.6)return;m.scar=pick(Object.keys(SCAR));S.scarNews=(S.scarNews||[]).concat([[m.n,m.scar]])}
function vetNews(news){for(const[n,s]of S.scarNews||[])if(G.men.some(m=>m.n==n))news.push(`${n} przeżył${gw(n,'','a')}. Zostaje ślad: ${SCAR[s].n.toLowerCase()}.`);if(S.newPal&&S.newPal.every(n=>G.men.some(m=>m.n==n)))news.push(`${S.newPal[0]} i ${S.newPal[1]} trzymają się razem.`);const L=G.men.filter(promoDue).map(m=>m.n);if(L.length)news.push(`Awans: ${L.join(', ')}. Wybierz w zakładce Oddział.`);if(S.mourn&&G.men.some(m=>m.n==S.mourn))news.push(`${S.mourn} z nikim nie rozmawia.`)}
const vetNight=()=>{for(const m of G.men){m.up=0;if(m.grief&&--m.grief.d<=0)delete m.grief}};
// linijka pod nazwiskiem i pełny opis w „Kto to?"
const vetTags=m=>[...(m.pk||[]).map(k=>PERK[k].n),...(m.scar?[SCAR[m.scar].n]:[]),...(m.grief?['żałoba']:[])].join(', ');
const vetText=m=>(m.pk||[]).map(k=>` ${PERK[k].n}: ${PERK[k].t}`).join('')+(m.scar?` ${SCAR[m.scar].n}: ${SCAR[m.scar].t}`:'')+(palOf(m)?` Przyjaźń: ${palOf(m)}. Razem strzelają celniej.`:'')+(m.grief?` Żałoba po: ${m.grief.n}. Bije mocniej, pudłuje częściej, odpoczynek nie leczy.`:'');
function vetLines(m){const L=[],p=palOf(m);if(m.grief)L.push(`${m.grief.n}. Ciągle zostawiam mu miejsce.`.replace('mu',gw(m.grief.n,'mu','jej')));if(p)L.push(`${p} idzie, to i ja idę.`);if(m.scar)L.push({noga:'Noga pamięta każdą pogodę.',reka:'Ręka drży tylko przed. W trakcie nie ma czasu.',ucho:'Mów do lewego. Prawe zostało w bunkrze.',oko:'Jednym okiem też widać, kto ucieka.'}[m.scar]);if(G.maj&&G.maj.scar&&!G.maj.dead)L.push(majName()+'. To nazwisko mi się śni.');return L}
