/* Generator motywów na ekran 3,5" (RP2040). Podgląd liczy ten sam silnik, który działa na płytce. */
{
const C=self.CTP,$=C.$,clamp=C.clamp,mk=C.mk;
const KOL=['Tło','Akcent','Alarm','Tekst','Opisy','Puste paski'],SK=[['Postać',[]],['Deszcz kodu',['Znaki','','Czoło kropli']],['Gwiazdy',['Gwiazdy','Dalekie']],['Siatka',['Siatka','Słońce','Gwiazdy','Niebo']],['Śnieg',['Płatki','Zaspy']],['Wykres',['Temperatura','CPU']],['Własny plik',[]],['Bez tła',[]]];
const NAST=['spokój','radość','skupienie','zawrót','upał','sen','głaskanie','głód'],MK=['spokoj','radosc','skupienie','zawrot','upal','sen','glaskanie','glod'];
const POK=[['Zegar',1],['Temperatura',2],['CPU',4],['GPU',8],['RAM',16],['Bateria',32],['Program',64]];
const MAXZ=0xEF000;/* tyle miejsca ma płytka na własny obraz */
let W=null,T=null,Z=null,zrodlo=null,poziom=false,ready=null,gal=[],moje=0;const D={temp:58,cpu:43,nast:2,jest:1};
const hx=b=>[...b].map(v=>v.toString(16).padStart(2,'0')).join(''),unhx=s=>Uint8Array.from(s.match(/../g)||[],v=>parseInt(v,16));
const b64=b=>{let s='';for(let i=0;i<b.length;i+=8192)s+=String.fromCharCode(...b.subarray(i,i+8192));return btoa(s)},ub64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt());
const mem=()=>new Uint8Array(W.memory.buffer),dv=()=>new DataView(W.memory.buffer),kopia=o=>({...o,kol:o.kol.map(k=>[...k])});
/* --- motyw <-> 88 bajtów jak na płytce --- */
const POLA=['scena','postac','uklad','font','glify','predkosc','gestosc','rozmiar','smuga','efekt','pokaz','alarm'];
function czytaj(b){const o={kol:[]};POLA.forEach((k,i)=>o[k]=b[4+i]);for(let i=0;i<10;i++)o.kol.push([...b.subarray(20+i*3,23+i*3)]);const n=b.subarray(50,82);o.nazwa=new TextDecoder().decode(n.subarray(0,(n.indexOf(0)+33)%33));return o}
function pisz(o,z){const b=new Uint8Array(88);b.set([77,84,49,0]);POLA.forEach((k,i)=>b[4+i]=o[k]);o.kol.forEach((k,i)=>b.set(k,20+i*3));let n=o.nazwa;while(new TextEncoder().encode(n).length>31)n=[...n].slice(0,-1).join('');b.set(new TextEncoder().encode(n),50);new DataView(b.buffer).setUint32(84,z?C.crc(z):0,true);return b}
async function start(){W=(await WebAssembly.instantiate(ub64(self.SILNIK),{})).instance.exports;self.SILNIK=null;for(let i=0,p;p=W.wbud(i);i++){const g=czytaj(mem().slice(p,p+88));if(g.nazwa==='Matrix')g.nazwa='Deszcz kodu';gal.push(g)}}
function dane(jest=D.jest,nast=D.nast){const p=W.dane(),d=dv(),n=new Date;[jest,nast,D.temp,D.cpu,Math.round(D.cpu*.4),63,81,n.getHours(),n.getMinutes()].forEach((v,i)=>d.setInt32(p+i*4,v,true));const a=new TextEncoder().encode('PRZEGLADARKA');mem().fill(0,p+36,p+100);mem().set(a,p+36)}
function ustaw(o,z){if(z){const p=W.zasob(z.length);mem().set(z,p)}else W.zasob(0);mem().set(pisz(o,z),W.motyw());W.ustaw()}
function klatka(cx,ms){W.rysuj(ms);const w=poziom?480:320,h=poziom?320:480;if(cx.canvas.width!==w||cx.canvas.height!==h){cx.canvas.width=w;cx.canvas.height=h}cx.putImageData(new ImageData(new Uint8ClampedArray(W.memory.buffer,W.obraz(),w*h*4).slice(),w,h),0,0)}
const wlasny=()=>T.scena===6||T.scena===0&&T.postac===2;
/* --- własny obraz: paleta do 96 kolorów, RLE --- */
function rle(ix){const o=[],n=ix.length;let i=0,s=0;const lit=e=>{while(s<e){const k=Math.min(128,e-s);o.push(k-1);for(let j=0;j<k;j++)o.push(ix[s+j]);s+=k}};while(i<n){let r=1;while(i+r<n&&r<129&&ix[i+r]===ix[i])r++;if(r>=3||(r===2&&s===i)){lit(i);o.push(r+126,ix[i]);i+=r;s=i}else i+=r}lit(n);return o}
function pa2(w,h,sk,stan,op){/* stan: [{pal:[[r,g,b]],kl:[Uint8Array]}] */
 const H=12+stan.length*12,o=[],G=new DataView(new ArrayBuffer(H));let at=H;[80,65,50,0].forEach((v,i)=>G.setUint8(i,v));G.setUint16(4,w,true);G.setUint16(6,h,true);[sk,stan.length,op,1].forEach((v,i)=>G.setUint8(8+i,v));
 stan.forEach((s,i)=>{const q=12+i*12;G.setUint16(q,s.kl.length,true);G.setUint16(q+2,s.pal.length,true);G.setUint32(q+4,at,true);const p=new Uint8Array(s.pal.length*2);s.pal.forEach((c,j)=>{const v=(c[0]&248)<<8|(c[1]&252)<<3|c[2]>>3;p[j*2]=v&255;p[j*2+1]=v>>8});o.push(p);at+=p.length;while(at&3){o.push(new Uint8Array(1));at++}
  G.setUint32(q+8,at,true);const t=new DataView(new ArrayBuffer(s.kl.length*4));o.push(new Uint8Array(t.buffer));at+=s.kl.length*4;s.kl.forEach((k,j)=>{t.setUint32(j*4,at,true);const b=Uint8Array.from(rle(k));o.push(b);at+=b.length});while(at&3){o.push(new Uint8Array(1));at++}});
 const r=new Uint8Array(at);r.set(new Uint8Array(G.buffer));let p=H;for(const b of o){r.set(b,p);p+=b.length}return r}
function pracownia(j){const n=j.rozmiar,sk=Math.max(1,Math.min(3,Math.floor(320/n))),stan=MK.map(m=>{const kl=j.klatki[m]||j.klatki.spokoj,ix=new Map,F=kl.map(f=>{const a=new Uint8Array(n*n);let p=0;for(const c of f.split(',')){const[k,b]=c.split('*');if(!ix.has(b))ix.set(b,ix.size);a.fill(ix.get(b),p,p+=+k)}if(p!==n*n)throw Error('Zły rozmiar klatki w pliku postaci.');return a}),pal=[...ix.keys()].map(c=>{const v=c==='-'?0x080814:parseInt(c,16);return[v>>16&255,v>>8&255,v&255]});if(pal.length>96)throw Error('Postać ma za dużo kolorów.');return{pal,kl:F}});return pa2(n,n,sk,stan,10)}
const BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5],P={od:0,dl:4,fps:5,pow:1,cx:.5,cy:.5,ost:0,wyp:1};let praca=0;
async function zrob(){if(!zrodlo)return;const id=++praca,s=zrodlo,film=s.dur>0;info('Liczę obraz…');
 const pion=T.uklad===1&&!poziom,lez=T.uklad===1&&poziom,PW=lez?480:320,PH=pion?480:320;let sk=P.ost===2?1:P.ost===1?2:film?2:1,kol=film?48:96,fps=film?P.fps:1;const dl=film?Math.min(P.dl,s.dur-P.od):0;
 for(;;){const w=PW/sk,h=PH/sk,n=film?clamp(Math.round(dl*fps),1,240):1,c=mk(w,h,true),x=c.x,kl=[],raw=[];let sum=0,za=0;
  const rys=async i=>{const v=await s.at(P.od+dl*i/n),vw=s.w,vh=s.h,k=(P.wyp?Math.max(w/vw,h/vh):Math.min(w/vw,h/vh))*P.pow,a=vw*k,b=vh*k,X=a>w?clamp(w/2-P.cx*a,w-a,0):(w-a)/2,Y=b>h?clamp(h/2-P.cy*b,h-b,0):(h-b)/2;x.fillStyle=`rgb(${T.kol[0]})`;x.fillRect(0,0,w,h);x.imageSmoothingQuality='high';x.drawImage(v,X,Y,a,b);return x.getImageData(0,0,w,h).data};
  const px=[],st=Math.max(1,Math.floor(n/8)),kr=Math.max(1,Math.floor(w*h*Math.ceil(n/st)/30000));for(let i=0;i<n;i+=st){const d=await rys(i);if(id!==praca)return;for(let j=i%kr;j<w*h;j+=kr)px.push(d[j*4],d[j*4+1],d[j*4+2])}
  const pal=C.palette(Float32Array.from(px),kol),lut=new Int16Array(32768).fill(-1),naj=(r,g,b)=>{const q=r>>3<<10|g>>3<<5|b>>3;if(lut[q]>=0)return lut[q];let m=1e9,k=0;for(let j=0;j<pal.length;j++){const e=pal[j],a=r-e[0],c=g-e[1],f=b-e[2],z=a*a*.9+c*c*1.6+f*f*.6;if(z<m){m=z;k=j}}return lut[q]=k};
  let ref=null,ip=null;for(let i=0;i<n;i++){const d=await rys(i);if(id!==praca)return;const ix=new Uint8Array(w*h);if(!ref)ref=new Uint8ClampedArray(d);
   for(let j=0;j<w*h;j++){const q=j*4;if(ip&&Math.abs(d[q]-ref[q])+Math.abs(d[q+1]-ref[q+1])+Math.abs(d[q+2]-ref[q+2])<36){ix[j]=ip[j];continue}ref[q]=d[q];ref[q+1]=d[q+1];ref[q+2]=d[q+2];const u=film?0:(BAY[(j/w&3)*4+(j%w&3)]-7.5)*1.6;ix[j]=naj(clamp(d[q]+u,0,255),clamp(d[q+1]+u,0,255),clamp(d[q+2]+u,0,255))}
   ip=ix;kl.push(ix);if(i%6===5){info(`Liczę obraz… ${Math.round(100*(i+1)/n)}%`);await C.sleep(0);if(id!==praca)return}}
  const z=pa2(w,h,sk,[{pal,kl}],clamp(Math.round(film?100/fps:100),2,255));
  if(z.length<=MAXZ){Z=z;T.scena=6;s.pal=pal;const ruch=film?` · ${n} klatek · ${C.pl(dl)} s`:'';info(`${w}×${h} · ${pal.length} kolorów${ruch} · ${Math.ceil(z.length/1000)} KB`+(film?'. Na ekranie film płynie wolniej niż tutaj, bo kabelki SPI mają swój limit.':''));stosuj();return}
  if(film&&kol>16)kol=kol>24?24:16;else if(film&&fps>2)fps=Math.max(2,fps*.7);else if(sk<3&&PW%3===0||sk<2)sk++;else if(kol>8)kol=8;else{info('Za duży plik. Skróć film.',1);return}}}
const info=(t,e)=>{$('mi').textContent=t;$('mi').className=e?'err':''};
async function wez(f){try{info('Wczytuję…');
  if(/json/i.test(f.type)||/\.json$/i.test(f.name)){const j=JSON.parse(await f.text());if(j.typ==='preses-motyw'){otworz(j);return}if(j.klatki&&j.rozmiar){Z=pracownia(j);zrodlo=null;if(Z.length>MAXZ){Z=null;throw Error('Ta postać jest za duża na płytkę.')}T.scena=0;T.postac=2;T.nazwa=(j.nazwa||'Postać').slice(0,20);info(`Postać z Pracowni · ${Math.ceil(Z.length/1000)} KB`);stosuj();return}throw Error('Nie znam tego pliku JSON.')}
  zrodlo?.end?.();if(/^image\//.test(f.type)&&!/gif|webp/.test(f.type)||/\.(png|jpe?g|bmp)$/i.test(f.name)){const b=await createImageBitmap(f);zrodlo={dur:0,w:b.width,h:b.height,at:async()=>b}}else{zrodlo=/^image\//.test(f.type)||/\.(gif|webp)$/i.test(f.name)?await C.fromImage(f):await C.fromVideo(f);if(zrodlo.dur<.06)zrodlo.dur=0}
  Object.assign(P,{od:0,dl:Math.min(6,zrodlo.dur||1),pow:1,cx:.5,cy:.5});T.nazwa=f.name.replace(/\.[^.]*$/,'').slice(0,20)||'Własny';T.scena=6;ui();await zrob()}catch(e){info(e.message||'Nie udało się wczytać pliku.',1)}}
function zFilmu(){const s=C.src();if(!s)return;zrodlo=s;Object.assign(P,{od:C.S.a,dl:clamp(C.S.b-C.S.a,.5,20),pow:1,cx:C.S.cx,cy:C.S.cy});T.nazwa=(C.name()||'Film').slice(0,20);T.scena=6;ui();zrob()}
/* --- zapis --- */
const paczka=()=>({typ:'preses-motyw',wersja:1,nazwa:T.nazwa,bin:hx(pisz(T,wlasny()?Z:null)),zasob:wlasny()&&Z?b64(Z):''});
function otworz(j){const b=unhx(j.bin||'');if(b.length!==88||b[0]!==77||b[1]!==84)throw Error('To nie jest motyw na ten ekran.');T=czytaj(b);Z=j.zasob?ub64(j.zasob):null;zrodlo=null;info('Motyw wczytany.');stosuj()}
const plik=()=>'motyw_'+(T.nazwa.normalize('NFD').replace(/ł/g,'l').replace(/[^A-Za-z0-9]+/g,'_').replace(/^_|_$/g,'')||'moj')+'.json';
const powiedz=t=>$('mstat').textContent=t;
async function wyslij(){const b=$('mwyslij');b.disabled=true;powiedz('Wysyłam na ekran…');try{const r=await fetch('/motyw',{method:'POST',headers:{'Content-Type':'application/json','X-Preses':self.PRESES.token},body:JSON.stringify(paczka())}),t=await r.text();powiedz(r.ok?t:'Nie poszło: '+t)}catch{powiedz('Program Preses nie odpowiada. Uruchom go i otwórz stronę z jego menu.')}b.disabled=false}
/* --- kolory --- */
const hsl=(h,s,l)=>{h=(h%360+360)%360;const f=n=>{const k=(n+h/30)%12;return Math.round(255*(l-s*Math.min(l,1-l)*Math.max(-1,Math.min(k-3,9-k,1))))};return[f(0),f(8),f(4)]},R=(a,b)=>a+Math.random()*(b-a);
function losuj(){const h=R(0,360),h2=h+[30,150,180,210][Math.random()*4|0],s=R(.7,1);T.kol=[hsl(h,.5,R(.02,.07)),hsl(h,s,.6),hsl(Math.abs((h+360)%360-8)<40?48:4,1,.62),hsl(h,.5,.93),hsl(h,.35,.66),hsl(h,.5,.17),hsl(h,s,.52),hsl(h2,s,.55),hsl(h2,.7,.88),hsl(h2,.6,.25)];stosuj()}
function zObrazu(){const p=[...zrodlo.pal],L=c=>c[0]*.3+c[1]*.59+c[2]*.11,N=c=>(Math.max(...c)-Math.min(...c))*(.4+L(c)/255);p.sort((a,b)=>L(a)-L(b));const c=p[0].map(v=>v*.5|0),j=p[p.length-1].map(v=>255-(255-v)*.4|0),z=[...p].sort((a,b)=>N(b)-N(a)),mix=(a,b,t)=>a.map((v,i)=>Math.round(v+(b[i]-v)*t)),a=L(z[0])<110?mix(z[0],[255,255,255],.35):z[0];T.kol=[c,a,L(a)<255&&a[0]>a[1]*1.6&&a[0]>a[2]*1.6?[255,225,77]:[255,75,60],j,mix(c,j,.62),mix(c,j,.18),a,z[Math.min(3,z.length-1)],j,mix(c,z[1]||a,.4)];stosuj()}
/* --- strona --- */
const css=c=>'#'+hx(Uint8Array.from(c)),bt=(t,on,d)=>`<button data-v="${d}" aria-pressed="${!!on}">${t}</button>`,su=(i,l,a,b,s,v,j='')=>`<label class="s" for="${i}">${l}<input id="${i}" type="range" min="${a}" max="${b}" step="${s}" value="${v}"><output>${String(v).replace('.',',')}${j}</output></label>`;
const JED={mtemp:'°',mcpu:'%',alarm:'°',od:' s',dl:' s',pow:'×'},NUM={predkosc:1,gestosc:1,smuga:1,alarm:1};
function ui(){const f=document.activeElement?.id,sc=T.scena,wl=sc===6;
 $('mgal').querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',gal[i].nazwa===T.nazwa));
 $('mscena').innerHTML=SK.map((s,i)=>bt(s[0],i===sc,i)).join('');$('mpost').innerHTML=sc?'':[['Preses',0],['Akwarium',1],['Z Pracowni',2]].map(([t,v])=>bt(t,T.postac===v,v)).join('');
 $('mplik').hidden=!(wl||sc===0&&T.postac===2);$('mfilm').hidden=!wl||C.src()?.demo;const z=zrodlo;$('msuw').innerHTML=!wl||!z?'':(z.dur?su('od','Początek',0,Math.max(0,z.dur-.5).toFixed(1),.1,+P.od.toFixed(1),' s')+su('dl','Długość',.5,Math.min(20,z.dur).toFixed(1),.5,P.dl,' s')+su('fps','Klatki/s',2,10,1,P.fps):'')+su('pow','Powiększ',1,5,.05,P.pow,'×')+su('px','Lewo, prawo',0,1,.01,P.cx)+su('py','Góra, dół',0,1,.01,P.cy)+`<div class="row" id="most">${bt('Auto',P.ost===0,0)+bt('Duże piksele',P.ost===1,1)+bt('Ostro',P.ost===2,2)}</div>`;
 $('mruch').hidden=![1,2,3,4].includes(sc);$('mrs').innerHTML=su('predkosc','Prędkość',1,10,1,T.predkosc)+(sc===3?'':su('gestosc','Gęstość',1,10,1,T.gestosc))+(sc===1?su('smuga','Ogon',1,10,1,T.smuga):'');
 $('mgl').innerHTML=sc===1?[['Katakana',0],['Cyfry',1],['0 i 1',2],['Hex',3]].map(([t,v])=>bt(t,T.glify===v,'g'+v)).join('')+bt('Duże znaki',T.rozmiar,'r'):'';$('mef').innerHTML=bt('Szybciej przy obciążeniu',T.efekt&2,2)+(sc===1||sc>1&&sc<5?bt('Kolor alarmu przy gorącu',T.efekt&4,4):'');
 $('mkol').innerHTML=[...KOL,...SK[sc][1]].map((n,i)=>n&&`<label>${n}<input type="color" id="k${i}" value="${css(T.kol[i])}"></label>`).join('');$('mobr').hidden=!(wl&&z?.pal);
 $('muk').innerHTML=sc===0?'':bt('Pełny ekran',T.uklad===1,1)+bt('Obraz i pasek',T.uklad===0,0);$('mfont').innerHTML=['Piksele','Terminal','Prosta'].map((t,i)=>bt(t,T.font===i,i)).join('');$('mpok').innerHTML=POK.map(([t,v])=>bt(t,T.pokaz&v,v)).join('');$('mal').innerHTML=su('alarm','Alarm od',50,100,1,T.alarm,'°');$('mlin').setAttribute('aria-pressed',!!(T.efekt&1));
 if($('mnazwa')!==document.activeElement)$('mnazwa').value=T.nazwa;$('mpion').setAttribute('aria-pressed',!poziom);$('mpoz').setAttribute('aria-pressed',poziom);$('mbrak').setAttribute('aria-pressed',!D.jest);if(f&&document.activeElement?.id!==f)$(f)?.focus({preventScroll:true})}
let zt;function stosuj(zostaw){W.uloz(poziom);dane();W.historia(110);ustaw(T,wlasny()?Z:null);if(!zostaw)ui();if(wlasny()&&!Z&&!zrodlo)info(T.scena?'Wgraj zdjęcie, GIF albo film.':'Wgraj plik JSON z Pracowni postaci.');clearTimeout(zt);zt=setTimeout(()=>{try{localStorage.setItem('mt35',JSON.stringify({p:poziom,m:paczka()}))}catch{try{localStorage.setItem('mt35',JSON.stringify({p:poziom,m:{...paczka(),zasob:''}}))}catch{}}},400)}
function galeria(){const pp=poziom;poziom=false;W.uloz(0);const s=D.temp;D.temp=58;$('mgal').replaceChildren(...gal.map((g,i)=>{const b=document.createElement('button'),c=mk(320,480);dane(1,2);W.historia(110);ustaw(g,null);for(let t=0;t<30;t++)W.rysuj(5e4+t*400);klatka(c.x,62500);const m=mk(160,240);m.x.imageSmoothingQuality='high';m.x.drawImage(c,0,0,160,240);b.dataset.i=i;b.append(m,g.nazwa);return b}));poziom=pp;D.temp=s}
let ost=0;const petla=t=>{if(!$('temat').hidden&&T&&t-ost>=64){ost=t;dane();if(D.glask>t)dane(1,6);klatka($('mekran').getContext('2d'),t|0)}requestAnimationFrame(petla)};
const klik=(id,f)=>$(id).addEventListener('click',e=>{const b=e.target.closest('button');if(b)f(b.dataset.v,b)});
function podepnij(){
 $('mgal').onclick=e=>{const b=e.target.closest('button');if(b){T=kopia(gal[b.dataset.i]);info('');stosuj()}};
 klik('mscena',v=>{T.scena=+v;if(T.scena===6&&zrodlo&&!Z)zrob();if(T.scena&&T.scena!==6&&T.postac===2)Z=Z&&zrodlo?Z:null;if(gal.some(g=>g.nazwa===T.nazwa))T.nazwa='Mój motyw';info('');stosuj()});klik('mpost',v=>{T.postac=+v;if(+v===2&&zrodlo){Z=null;zrodlo=null}info('');stosuj()});
 klik('mgl',v=>{if(v==='r')T.rozmiar=T.rozmiar?0:1;else T.glify=+v[1];stosuj()});klik('mef',v=>{T.efekt^=+v;stosuj()});klik('mfont',v=>{T.font=+v;stosuj()});klik('mpok',v=>{T.pokaz^=+v;stosuj()});klik('muk',v=>{T.uklad=+v;stosuj();if(T.scena===6)zrob()});
 $('mlin').onclick=()=>{T.efekt^=1;stosuj()};$('mlos').onclick=losuj;$('mobr').onclick=zObrazu;$('mfilm').onclick=zFilmu;
 const pp=v=>{poziom=v;stosuj();if(T.scena===6&&T.uklad===1&&zrodlo)zrob()};$('mpion').onclick=()=>pp(false);$('mpoz').onclick=()=>pp(true);$('mbrak').onclick=()=>{D.jest=D.jest?0:1;ui()};
 $('mkol').oninput=e=>{const i=+e.target.id.slice(1);T.kol[i]=[...unhx(e.target.value.slice(1))];stosuj(1)};
 let pt;$('temat').addEventListener('input',e=>{const i=e.target.id,v=+e.target.value;if(e.target.type!=='range')return;e.target.nextElementSibling.textContent=String(v).replace('.',',')+(JED[i]||'');if(NUM[i]){T[i]=v;stosuj(1)}else if(i==='mtemp')D.temp=v;else if(i==='mcpu')D.cpu=v;else{P[{px:'cx',py:'cy'}[i]||i]=v;if(zrodlo?.dur)P.dl=Math.min(P.dl,Math.max(.5,zrodlo.dur-P.od));clearTimeout(pt);pt=setTimeout(zrob,250)}});
 klik('msuw',v=>{P.ost=+v;ui();zrob()});$('mnast').onchange=e=>{D.nast=+e.target.value};$('mnazwa').oninput=e=>{T.nazwa=e.target.value.trim()||'Mój motyw';stosuj(1)};
 $('mekran').onclick=()=>{D.glask=performance.now()+2000};$('mplikin').onchange=e=>{const f=e.target.files[0];if(f)wez(f);e.target.value=''};
 $('mzapisz').onclick=()=>{if(wlasny()&&!Z)return powiedz('Najpierw wgraj plik na tło.');C.give(plik(),new Blob([JSON.stringify(paczka())],{type:'application/json'}),t=>powiedz(t==='Zapisane.'?'Zapisane. W Presesie: Motyw → Wczytaj z pliku.':t))};
 if(self.PRESES){$('mwyslij').hidden=false;$('mwyslij').onclick=()=>wlasny()&&!Z?powiedz('Najpierw wgraj plik na tło.'):wyslij();powiedz('Połączone z programem Preses.')}}
self.MOTYW={wez,async pokaz(){ready??=(async()=>{await start();$('mnast').innerHTML=NAST.map((n,i)=>`<option value="${i}"${i===2?' selected':''}>${n}</option>`).join('');galeria();T=kopia(gal[0]);podepnij();info('');try{const s=JSON.parse(localStorage.getItem('mt35')||'0');if(s?.m){poziom=!!s.p;otworz(s.m);info('')}}catch{}stosuj();requestAnimationFrame(petla)})();return ready}};
}
