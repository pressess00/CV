// Generator mapy widzianej z góry. To samo ziarno daje tę samą mapę.
// wyprawa ma dużą mapę, obóz przy nocnym ataku małą
let MW=1920,MH=1280;
const RW=36,BW=96,BD=56,BF=26;
const river=y=>M.rx+Math.round(Math.sin(y/38+M.rp)*14+Math.sin(y/17)*4);
const inWater=(x,y)=>!!M.rx&&x>river(y)&&x<river(y)+RW&&!M.br.some(b=>y>b.y&&y<b.y+b.h);
function makeMap(o){MW=1920;MH=1280;const r=rng(o.seed),B=BI[o.biome];
 M={o,biome:o.biome,rx:B.river||o.goal=='bridge'?860+(r()*160|0):0,rp:r()*6,br:[],bs:[],trees:[],bush:[],crates:[],nests:[],foes:[],pigs:[],trucks:[],props:[],deco:[]};
 const mid=500+(r()*320|0);if(M.rx)M.br=[{y:mid-13,h:26}];
 const add=(kind,x,base)=>M.bs.push({kind,x,base,w:BW,d:BD,front:BF,seed:o.seed+x,done:false,ruin:false,I:null});
 add(['sabotage','rescue','hq'].includes(o.goal)?o.goal:'supply',1380+(r()*300|0),clamp(mid+(r()<.5?-1:1)*(60+r()*260|0),130,1160));
 if(o.goal!='hq'&&r()<.75)add('supply',430+(r()*220|0),clamp(mid+(r()<.5?-220:240),130,1180));
 // dalekie magazyny: warto zboczyć z drogi
 for(const up of[true,false])if(r()<.7&&!['gate','siren'].includes(o.goal))add('supply',1000+(r()*180|0),clamp(mid+(up?-1:1)*(300+r()*180),130,1180));
 // ścieżki
 const path=[];const line=(x0,y0,x1,y1)=>{const n=hyp(x1-x0,y1-y0)/3;for(let i=0;i<=n;i++)path.push([lerp(x0,x1,i/n),lerp(y0,y1,i/n)+Math.sin(i/12)*3])};
 M.mid=mid;const g0=M.bs[0],gx=g0.x+48;line(0,mid,gx,mid);line(gx,mid,gx,mid<g0.base?g0.base+4:g0.base+20);
 if(mid<g0.base){line(g0.x-26,mid,g0.x-26,g0.base+22);line(g0.x-26,g0.base+22,gx,g0.base+22);path.splice(0,path.length,...path.filter(p=>!(p[0]>g0.x-8&&p[1]>g0.base-60&&p[1]<g0.base-2)))}
 for(const b of M.bs.slice(1))line(b.x+48,b.base+4,b.x+48,b.base<mid?mid:b.base+6);if(M.bs.length>1)line(0,mid,gx,mid);makeBase(o);
 const wet=(x,y,m)=>M.rx&&x>river(y)-m&&x<river(y)+RW+m, onB=(x,y,m)=>M.bs.some(b=>x>b.x-m&&x<b.x+BW+m&&y>b.base-70-m&&y<b.base+m+22);
 const free=(x,y,m)=>!wet(x,y,m)&&!onB(x,y,m)&&!paved(x,y,m)&&!path.some((p,i)=>i%4==0&&hyp(p[0]-x,p[1]-y)<m+8);
 const put=(n,list,m,gap,f,x0=20,x1=MW-20)=>{for(let i=0;i<n*14&&n>0;i++){const x=x0+r()*(x1-x0),y=40+r()*(MH-60);if(!free(x,y,m)||list.some(q=>hyp(q.x-x,q.y-y)<gap))continue;list.push(f(x,y));n--}};
 put(o.biome=='desert'?280:620,M.trees,12,21,(x,y)=>({x,y,k:B.tr[r()<.5?0:1],hp:40}));
 const clearOf=(x,y,g)=>!M.trees.some(t=>hyp(t.x-x,t.y-y)<g);
 const put2=(n,list,gap,f,x0,x1)=>{for(let i=0;i<n*30&&n>0;i++){const x=x0+r()*(x1-x0),y=50+r()*(MH-80);if(wet(x,y,14)||onB(x,y,8)||paved(x,y,10)||!clearOf(x,y,12)||list.some(q=>hyp(q.x-x,q.y-y)<gap))continue;list.push(f(x,y));n--}};
 put2(26,M.bush,40,(x,y)=>({x,y,k:'herb'}),30,MW-30);put2(22,M.bush,30,(x,y)=>({x,y,k:'food'}),30,MW-30);
 put2(22,M.crates,50,(x,y)=>({x,y,k:r()<.6?'scrap':'cloth',n:1+(r()*3|0)}),120,MW-30);
 put2(pil('a',o)?Math.max(1,3+Math.min(4,o.day/2|0)+[0,-2,0,2][pil('a',o)]+(ordr('a',o)?3:0)):0,M.nests,150,(x,y)=>({x,y,hp:3,cd:60,a:0}),520,MW-40);
 put2(14,M.pigs,40,(x,y)=>({x,y,dx:1,dy:0,ph:0,mv:0,w:0}),60,MW-60);
 const foe=(x,y)=>mkFoe(x,y,o.day,r);if(o.goal=='convoy')for(let i=0;i<3;i++)M.trucks.push({x:gx-40-i*60,y:mid,d:-1,hp:7,cd:80+i*30,a:3.14});
 const n=Math.round(HARD(o.day).n*PMEN[pil('z',o)])+(o.goal=='hq'?4:0)+(o.co?5+o.day/2|0:0);for(let i=0;i<n;i++){const b=i%3?M.bs[0]:pick(M.bs,r);let x,y,t=0;do{const a=r()*6.3,d=60+r()*110;x=b.x+48+Math.cos(a)*d;y=b.base+Math.sin(a)*d}while((solid(x,y)||wet(x,y,4)||x<180)&&t++<40);if(t<40)M.foes.push(foe(x,y))}
 {const q=o.sec|0;M.crates.forEach((c,i)=>{c.n+=q+(c.x>1100?1:0);if(i%(q?6:9)==4){c.k='part';c.n=1+(q>1?1:0)}})}
 // posterunki po drodze
 for(let c=0;c<4;c++){const cx=560+c*240+r()*120,cy=clamp(mid+(r()-.5)*760,100,MH-100);for(let i=0;i<[1,2,3,3][pil('z',o)];i++){const x=cx+(r()-.5)*70,y=cy+(r()-.5)*50;if(!solid(x,y)&&!wet(x,y,4))M.foes.push(foe(x,y))}}
 if(o.goal=='hq'&&pil('s',o))M.trucks.push({x:gx-90,y:mid,d:-1,hp:20,cd:90,a:3.14,tank:1});
 extras(o,free);M.newFoe=foe;if(ordr('m',o))layMines(o);tag();
 const g=paint(path,r);caveGround(g);
 for(const b of M.bs){g.fillStyle=B.sh;g.beginPath();g.moveTo(b.x+BW,b.base-50);g.lineTo(b.x+BW+18,b.base-34);g.lineTo(b.x+BW+18,b.base+6);g.lineTo(b.x+10,b.base+6);g.lineTo(b.x,b.base);g.lineTo(b.x+BW,b.base);g.fill();if(b.kind=='hangar')dressHangar(b);else{b.roof=roofImg(o.biome,b.kind);b.wall=frontImg(o.biome,b.kind)}}
 return M}
// wieża, jaskinia i łódź: wejścia do innych widoków. Osobne ziarno, więc reszta mapy się nie zmienia.
function extras(o,free){const r=rng(o.seed+31),g=M.bs[0],put=(n,x0,x1,y0,y1,q)=>{for(let i=0;i<n;i++){const x=x0+r()*(x1-x0),y=clamp(y0+r()*(y1-y0),90,MH-90);if(free(x,y,q)&&(q<40||free(x-40,y-40,30)&&free(x+40,y-40,30)&&free(x,y-50,30))&&!M.nests.some(n=>hyp(n.x-x,n.y-y)<110)&&!(M.wt&&hyp(M.wt.x-x,M.wt.y-y)<90)){M.trees=M.trees.filter(t=>hyp(t.x-x,t.y-y)>q+10);return{x,y}}}return null};
 M.wt=put(90,g.x-380,g.x-190,g.base-190,g.base+190,16);if(o.goal=='sniper'&&!M.wt)M.wt=put(400,g.x-520,g.x-150,g.base-300,g.base+300,8);
 if(o.goal=='cave'||r()<.6){const far=o.goal=='cave';M.cave=put(90,far?1000:320,far?MW-160:1350,150,MH-120,62)||(far?put(900,300,MW-100,130,MH-100,48):null);if(M.cave){const{x,y}=M.cave,off=(o,m)=>!(Math.abs(o.x-x)<74+m&&o.y>y-88-m&&o.y<y+44+m);for(const k of['trees','bush','crates','foes'])M[k]=M[k].filter(o=>off(o,0));M.nests=M.nests.filter(o=>off(o,40));M.props.push({k:'cart',x:x+33,y:y+17,a:.3,w:0,h:0,hp:99,z:0,up:0})}}
 if(M.rx&&(o.goal=='river'||r()<.5)){const y=130+r()*60;M.boat={x:river(y)+7,y};M.trees=M.trees.filter(t=>hyp(t.x-M.boat.x,t.y-y)>44)}}
// rozlewiska na bagnach i żarzące się pęknięcia na popielisku
const inPool=(x,y)=>!!M.pool&&M.pool.some(p=>((x-p.x)/p.q)**2+((y-p.y)/p.q/.6)**2<1);
function wildGround(g,r0){const B=BI[M.biome],r=rng((M.o.seed|0)+808),dry=(x,y,q)=>!onRoad(x,y,q)&&!M.bs.some(b=>x>b.x-q&&x<b.x+BW+q&&y>b.base-90-q&&y<b.base+30+q)&&!paved(x,y,q);
 if(M.biome=='swamp'){M.pool=[];const H=wat('swamp');for(let i=0;i<260&&M.pool.length<70;i++){const x=r()*MW,y=40+r()*(MH-80),q=16+r()*34;if(dry(x,y,q+6)&&(!M.rx||Math.abs(x-river(y)-RW/2)>RW/2+q+8)&&!M.pool.some(p=>hyp(p.x-x,(p.y-y)*1.5)<(p.q+q)*.8))M.pool.push({x,y,q})}
  for(const p of M.pool){const e=r()*9;for(const[k,c]of[[1.16,B.d[1]],[1.06,B.sh],[1,H[2]],[.86,H[3]]])for(let j=-p.q*.6*k;j<p.q*.6*k;j++){const w=Math.sqrt(1-(j/(p.q*.6*k))**2)*p.q*k+Math.sin(j/3+e)*2;R(g,p.x-w,p.y+j,w*2,1,c)}for(let i=0;i<p.q*.7;i++){const a=r()*6.3,d=Math.sqrt(r())*.8;R(g,p.x+Math.cos(a)*d*p.q,p.y+Math.sin(a)*d*p.q*.6,3+r()*4,1,i%3?H[4]:H[5])}
   for(let i=0;i<p.q/4;i++){const a=r()*6.3,x=p.x+Math.cos(a)*p.q*.7,y=p.y+Math.sin(a)*p.q*.4;R(g,x,y,5,3,'#5f8a3a');R(g,x+1,y,3,1,'#86b04e');if(i%4==0)R(g,x+2,y-1,2,2,'#f0d8e8')}for(let i=0;i<p.q/3;i++){const a=r()*6.3,x=p.x+Math.cos(a)*p.q*1.1,y=p.y+Math.sin(a)*p.q*.66;R(g,x,y-7,1,8,B.tuft);R(g,x,y-9,1,3,'#6a4a2a')}}}
 if(M.biome=='ash')for(let i=0;i<150;i++){let x=r()*MW,y=r()*MH,a=r()*6.3;if(!dry(x,y,20))continue;for(let k=0,n=8+r()*22;k<n;k++){a+=(r()-.5)*1.3;x+=Math.cos(a)*3;y+=Math.sin(a)*2;const t=1-k/n;R(g,x-2,y-1,6,4,'#241d1c');R(g,x-1,y,t>.5?4:3,2,t>.6?'#ff8a30':'#c23a14');if(t>.8)R(g,x,y,2,1,'#ffd070')}}}
let roadP=[];const onRoad=(x,y,q)=>roadP.some(p=>hyp(p[0]-x,p[1]-y)<q+8);
function paint(path,r){roadP=path.filter((_,i)=>i%6==0);const B=BI[M.biome],H=wat(M.biome);
 const[c,g]=mk(MW,MH);M.ground=c;R(g,0,0,MW,MH,B.g[0]);
 for(let i=0;i<MW*MH/2400;i++){const x=r()*MW,y=r()*MH,q=8+r()*22;for(let k=0;k<q*5;k++){const a=r()*6.3,d=Math.sqrt(r())*q;R(g,x+Math.cos(a)*d*1.4,y+Math.sin(a)*d*.8,2,1,B.g[1+i%3])}}
 wildGround(g,r);rimStrip(g);
 path.forEach(([x,y])=>{for(let k=0;k<20;k++)R(g,x-9+r()*18,y-7+r()*14,3,2,B.d[k%3])});
 paveBase(g);
 if(M.rx){for(let y=0;y<MH;y++){const x=river(y);R(g,x-4,y,RW+8,1,H[0]);R(g,x-1,y,RW+2,1,H[1]);R(g,x,y,RW,1,H[2]);R(g,x+3,y,RW-9,1,H[3])}
  for(let i=0;i<MH*.44;i++){const y=r()*MH;R(g,river(y)+4+r()*(RW-12),y,3+r()*5,1,i%3?H[4]:H[5])}
  for(const b of M.br){const bx=river(M.mid)-12;R(g,bx,b.y+b.h,RW+24,4,'#224466');for(let x=0;x<RW+24;x+=5){R(g,bx+x,b.y,4,b.h,x%2?'#aa7733':'#996622');R(g,bx+x+4,b.y,1,b.h,'#553311')}R(g,bx,b.y,RW+24,2,'#ddaa66');R(g,bx,b.y+b.h-2,RW+24,2,'#774411')}}
 for(let i=0;i<MW*MH/1600;i++){const x=r()*MW,y=r()*MH;if((M.rx&&x>river(y)-5&&x<river(y)+RW+5)||paved(x,y,1)||path.some((p,j)=>j%5==0&&hyp(p[0]-x,p[1]-y)<10))continue;R(g,x,y,1,3,B.tuft);R(g,x+2,y+1,1,2,B.tuft);if(i%6==0)R(g,x,y-1,2,2,B.flower)}
 makeRim(M.o.seed|0,path);return g}
// Obóz z góry na nocny atak: magazyn, ogień, palisada, miny.
function makeRaid(seed,c={pal:G.pal,tr:G.traps,tw:G.up.tower,day:G.day,fr:frontStr()}){MW=960;MH=640;const r=rng(seed??G.seed+G.day*7),cx=480,cy=320;M={o:{day:c.day,goal:'raid',fr:c.fr},biome:'jungle',rx:0,rp:0,br:[],bs:[],trees:[],bush:[],crates:[],nests:[],foes:[],pigs:[],trucks:[],props:[],deco:[],mid:cy,walls:[],traps:[],store:{x:cx,y:cy-22,hp:20},fire:{x:cx,y:cy+14}};
 for(let i=0;i<900&&M.trees.length<130;i++){const x=20+r()*(MW-40),y=40+r()*(MH-60);if(hyp(x-cx,(y-cy)*1.3)<165||M.trees.some(t=>hyp(t.x-x,t.y-y)<24))continue;M.trees.push({x,y,k:r()<.5?0:1,hp:40})}
 if(c.tw)M.wt={x:cx+66,y:cy-6};for(let i=0;i<c.pal;i++){const a=(i*3%8)*.785+.39;M.walls.push({i,x:cx+Math.cos(a)*104,y:cy+Math.sin(a)*76,hp:10})}
 for(let i=0;i<c.tr;i++){const a=(i*3%8)*.785;M.traps.push({i,x:cx+Math.cos(a)*138,y:cy+Math.sin(a)*100})}
 M.newFoe=(x,y)=>mkFoe(x,y,c.day,r);const path=[];for(let a=0;a<6.28;a+=.05)for(const q of[6,16,26,36,46,56,64])path.push([cx+Math.cos(a)*q*1.3,cy+Math.sin(a)*q]);paint(path,r);tag();return M}
// stałe numery obiektów: obaj gracze budują tę samą mapę z ziarna
function tag(){for(const k of['trees','bush','crates','nests','foes','pigs','trucks','props'])M[k].forEach((o,i)=>o.id=i);M.nid=M.foes.length;M.kd=new Set()}
function mkFoe(x,y,day,r){const q=r(),f={x,y,hx:x,hy:y,dx:-1,dy:0,ph:0,mv:0,cd:12+r()*40,w:0,hp:1};const gr=[0,.1,.22,.3][pil('s')],dg=ordr('d')?.5:.38;if(day>2&&q<gr)f.g=1;else if(day>1&&(q>=.22||day<3)&&q<dg)f.dog=1;else if(day>3&&q>=dg&&q<dg+.12)f.sn=1;const s=secOf(),pv=([0,.5,.75][s]+(ordr('v')?.45:0))*[0,.7,1,1.15][pil('s')];if(pv>0&&!f.dog&&r()<pv){f.v=Math.max(1,s);f.hp=1+f.v}return f}
function solid(x,y){return solidB(x,y)||M.trees.some(t=>Math.abs(t.x-x)<6&&Math.abs(t.y-2-y)<4)}
function solidB(x,y){if(M.walls&&M.walls.some(w=>Math.abs(w.x-x)<17&&Math.abs(w.y-y)<6))return true;if(M.store&&Math.abs(M.store.x-x)<17&&y>M.store.y-16&&y<M.store.y+2)return true;if(x<6||x>MW-6||y<16||y>MH-3)return true;if(M.wt&&Math.abs(M.wt.x-x)<13&&y>M.wt.y-7&&y<M.wt.y+2)return true;if(inCave(x,y)||solidProp(x,y))return true;if(M.bs.some(b=>x>b.x-4&&x<b.x+BW+4&&y>b.base-BD&&y<b.base+2))return true;return false}
