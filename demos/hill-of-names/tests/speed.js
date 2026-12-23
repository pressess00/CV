// Płynność: gra nie może czekać na kartę graficzną ani liczyć od nowa tego, co stoi. Liczy pracę, nie milisekundy, więc wynik nie zależy od komputera. Uruchom: node tests/speed.js
const {chromium}=require('playwright'),path=require('path');
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1000,height:820}});const errs=[];let bad=0;p.on('pageerror',e=>errs.push(e.message+' '+(e.stack||'').split('\n')[1]));await p.route(/googleapis/,r=>r.abort());
const ok=(n,c,d='')=>{console.log((c?'ok   ':'ŹLE  ')+n+(d===''?'':'  '+d));if(!c)bad++};
await p.addInitScript(()=>{window.CTX=new Set();const o=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(k,a){const g=o.call(this,k,a);if(k=='2d')CTX.add(g);return g}});
await p.goto('file://'+path.resolve(__dirname,'../index.html'));await p.waitForTimeout(300);
await p.evaluate(()=>{const o=requestAnimationFrame;requestAnimationFrame=()=>0;return new Promise(r=>o(()=>o(r)))});
await p.evaluate(()=>{FATE=0;MN.hold=0;window.run=n=>{for(let i=0;i<n;i++){tick();draw();lens()}};window.camp=()=>{G=null;newGame('pl');toCamp();Cine.on=false;S.taled=1;G.day=3;G.raidIn=9;while(G.men.length<5)G.men.push(newMan())};
 window.begin=(goal,biome='jungle')=>{camp();startMission({goal,biome,day:4,seed:4242,fr:'2222',or:'',mj:0});Cine.on=false};
 // ile razy na klatkę wywołano daną metodę płótna
 window.calls=(m,n)=>{const P=CanvasRenderingContext2D.prototype,o=P[m];let k=0;P[m]=function(...a){k++;return o.apply(this,a)};run(n);P[m]=o;return k/n}});

// 1. obchód wszystkich widoków: żadne płótno nie może leżeć na karcie
const gpu=await p.evaluate(()=>{campLook('menu');run(30);camp();run(30);for(const l of['fire','gun','war']){campLook(l);run(70)}campLook('menu');menuArmy(0);run(20);OPT.px=2;begin('supply');run(130);S.mode='top';S.fly=S.heli=null;S.h=0;run(20);enter(lead(),M.bs[0]);run(60);begin('armor');run(80);begin('river');boatStart();run(30);begin('supply','desert');S.mode='top';S.who=lead();caveStart();run(30);OPT.px=0;const L=[...CTX].filter(g=>!g.getContextAttributes().willReadFrequently);return[CTX.size,L.length,L.slice(0,4).map(g=>g.canvas.width+'x'+g.canvas.height+' '+(g.canvas.id||'')).join(', ')]});
ok('żadne płótno nie czeka na kartę graficzną',!gpu[1]&&gpu[0]>50,`${gpu[0]} płócien, na karcie ${gpu[1]} ${gpu[2]}`);

// 2. obóz i ognisko: ludzie i ziemia liczą się na raty, a obraz zostaje ten sam
for(const[n,look]of[['obóz',''],['ognisko','fire']]){const q=await p.evaluate(look=>{camp();if(look)campLook(look);run(160);const O=look?FI:MN,f=look?fire3:menuScene,gm=g3poly;let k=0;g3poly=function(...a){k++;return gm(...a)};O.im=0;f();const all=k;O.im=1;k=0;for(let i=0;i<30;i++){tick();O.im=1;f()}const part=k/30;g3poly=gm;let d=0,c=0;for(let j=0;j<4;j++){for(let i=0;i<7+j;i++){tick();O.im=1;f()}const a=HI.p.slice();O.im=0;f();O.im=1;for(let i=0;i<64000;i++){if(HI.p[i])c++;if(HI.p[i]!=a[i]){const x=a[i],y=HI.p[i];if(Math.abs((x&255)-(y&255))+Math.abs((x>>8&255)-(y>>8&255))+Math.abs((x>>16&255)-(y>>16&255))>90)d++}}}return[all,part,d/c]},look);
 ok(n+': sceny liczone na raty',q[1]<q[0]*.62,`${Math.round(q[1])} z ${q[0]} ścian na obraz`);ok(n+': raty wyglądają jak całość',q[2]<.05,(q[2]*100).toFixed(1)+' % innych punktów')}
const turn=await p.evaluate(()=>{camp();run(60);let w=0;for(let i=0;i<20;i++){PN.y+=.015;tick();MN.im=1;menuScene();const a=HI.s.slice();MN.im=0;menuScene();MN.im=1;for(let m=20;m<25;m++){let x0=0,n0=0,x1=0,n1=0;for(let j=0;j<64000;j++){if(a[j]==m){x0+=j%320;n0++}if(HI.s[j]==m){x1+=j%320;n1++}}if(n0>150&&n1>150)w=Math.max(w,Math.abs(x0/n0-x1/n1))}}return w});
ok('przy obrocie ludzie nie zostają za kamerą',turn<2.5,turn.toFixed(1)+' punktu');
const pace=await p.evaluate(()=>[g3pace(5,true),g3pace(8),g3pace(30),g3pace(80)].join());ok('na słabym komputerze scena liczy się rzadziej',pace=='1,2,3,4',pace);

// 3. las w perspektywie idzie na ekran jedną warstwą
const wood=await p.evaluate(()=>{begin('supply');pref().fly=1;run(170);const n=M.trees.length+M.rim.length;return[calls('drawImage',40),S.v3.k,n]});
ok('las w locie to kilka obrazków, nie setki',wood[0]<60&&wood[1]==1,`${wood[0].toFixed(0)} na klatkę, drzew na mapie ${wood[2]}`);

// 4. lej po wybuchu nie przelicza całej mapy
const mip=await p.evaluate(()=>{begin('supply');mips();const P=CanvasRenderingContext2D.prototype,o=P.getImageData;let area=0;P.getImageData=function(x,y,w,h){area+=w*h;return o.call(this,x,y,w,h)};for(const[x,y]of[[100,100],[3,5],[MW-5,MH-5],[960.7,640.2]])scorch(x,y,24);const A=mips();P.getImageData=o;M.mip=null;const B=mips();let n=0;for(let l=0;l<4;l++)for(let i=0;i<A[l].d.length;i++)if(A[l].d[i]!=B[l].d[i])n++;return[n,area/(MW*MH)]});
ok('leje zmieniają tylko swój kawałek mapy',!mip[0]&&mip[1]<.02,`różnic ${mip[0]}, odczytano ${(mip[1]*100).toFixed(2)} % mapy`);
ok('bez błędów na stronie',!errs.length,errs.slice(0,3).join(' | '));
await b.close();console.log(bad?`Nie przeszło: ${bad}`:'Wszystko przeszło');process.exit(bad?1:0)})()
