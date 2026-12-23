// Dal i pogoda. Panorama ma 1280 punktów na pełny obrót, a warstwy bledną ku horyzontowi jak na dawnych tłach.
const PW=1280,HZ=184,PXR=PW/6.28318;
const rgb3=c=>c.length==4?[1,2,3].map(i=>parseInt(c[i]+c[i],16)):[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
const mixc=(a,b,t)=>{const p=rgb3(a),q=rgb3(b);return'#'+p.map((v,i)=>Math.round(lerp(v,q[i],t)).toString(16).padStart(2,'0')).join('')};
// near: ziemia w oddali, far: mgiełka tuż pod horyzontem, dull: kolor niepogody
const HAZE={jungle:{near:'#4b842c',far:'#93b99a',dull:'#8d9c9a'},desert:{near:'#d3ae6c',far:'#e6cfa2',dull:'#c79b5c'},snow:{near:'#cfdff0',far:'#dfeaf6',dull:'#c2ced9'},swamp:{near:'#55663c',far:'#a3ad97',dull:'#8b9788'},ash:{near:'#564f4c',far:'#a5735a',dull:'#6e5c58'}};
// zapętlony szum: łamana, którą dzieli się na pół
function rug(r,n,k){let a=[...Array(n)].map(()=>r());while(a.length<PW){const b=[];k*=.55;for(let i=0;i<a.length;i++)b.push(a[i],(a[i]+a[(i+1)%a.length])/2+(r()-.5)*k);a=b}return a}
const panos={};
function pano(b,wet){const key=b+(wet?1:0);if(panos[key])return panos[key];const[c,g]=mk(PW,200),B=BI[b],r=rng({jungle:41,desert:52,snow:63,swamp:74,ash:85}[b]),D=HAZE[b].dull,T=(c,k=.5)=>wet?mixc(c,D,k):c,W=(x,y,w,h,c)=>{x=((Math.round(x)%PW)+PW)%PW;R(g,x,y,w,h,c);if(x+w>PW)R(g,x-PW,y,w,h,c)};
 const disc=(x,y,q,c,k=1)=>{for(let j=-q;j<=q;j++){const w=Math.sqrt(q*q-j*j);W(x-w,y+j*k,Math.max(1,Math.round(w*2)),1,c)}};
 const S0=wet?{jungle:[[5,6,8],[10,11,11]],desert:[[10,7,4],[13,10,6]],snow:[[7,8,10],[12,13,14]],swamp:[[5,6,6],[9,10,9]],ash:[[3,2,3],[8,5,4]]}[b]:{jungle:[[2,6,12],[14,13,10]],desert:[[3,8,13],[15,14,10]],snow:[[2,5,10],[12,14,15]],swamp:[[4,7,8],[13,13,10]],ash:[[2,1,3],[14,7,3]]}[b];for(let y=0;y<HZ;y+=4){const t=(y/HZ)**1.25;R(g,0,y,PW,4,'#'+S0[0].map((v,i)=>Math.round(lerp(v,S0[1][i],t)).toString(16)).join(''))}
 if(!wet){const[x,y,q]=b=='snow'?[840,151,7]:b=='desert'?[840,142,10]:b=='ash'?[840,152,6]:[840,147,9];disc(x,y,q+10,'rgba(255,240,190,.22)');disc(x,y,q+5,'rgba(255,244,200,.4)');disc(x,y,q,'#fffbe0')}
 // chmury: płaskie od spodu, im niżej, tym mniejsze. W jeździe widać tylko 40 punktów nad horyzontem, więc dal jest niska
 const cloud=(x,y,w,a,s)=>{const n=4+w/18|0;for(let i=0;i<n;i++){const u=i/(n-1)*2-1,q=w*(.13+.12*(1-u*u))*(.8+r()*.5),cx=x+u*w*.5;for(let j=-q;j<=0;j++){const h=Math.sqrt(q*q-j*j);W(cx-h,y+j*.8,h*2,1,j>-q*.28?s:a)}}W(x-w*.55,y,w*1.1,2,s)};
 if(wet)for(let i=0;i<80;i++){const y=168-(i/80)**.8*164+r()*8;cloud(r()*PW,y,168-y*.8+r()*36,mixc(D,'#ffffff',.1+r()*.16),mixc(D,'#26303c',.2+r()*.2))}else for(let i=0;i<(b=='desert'?13:36);i++){const y=164-(i/36)*(b=='desert'?300:140)+r()*8;cloud(r()*PW,Math.max(20,y),92-y*.42+r()*16,b=='ash'?'#7a4a44':b=='swamp'?'#e8ead8':'#fffdf2',b=='ash'?'#4a2c30':b=='swamp'?'#b9c2ae':b=='snow'?'#c9d9ea':'#e6dccb')}
 const fill=(h,c,top)=>{for(let x=0;x<PW;x++){const v=Math.round(h(x));R(g,x,HZ-v,1,v,c);if(top)R(g,x,HZ-v,1,1,top)}};
 if(b=='jungle'){
  // wapienne ostańce, wodospad, wzgórza, korony drzew
  for(let l=0;l<2;l++)for(let i=0;i<(l?19:26);i++){const cx=r()*PW,w=(l?8:11)+r()*13,h=(l?15:21)+r()*(l?13:18),a=T(l?'#8fb3a0':'#b9cfc8',.4),s=T(l?'#739a89':'#a3bdb8',.4),q=r()*6;for(let j=0;j<h;j++){const t=j/h,k=w*Math.sqrt(1-t**2.6)+Math.sin(j/3+q)*1.1;W(cx-k,HZ-j,k*1.1,1,a);W(cx+k*.1,HZ-j,k*.9,1,s)}for(let k=0;k<11;k++){const t=r()*.8;W(cx+(r()-.5)*w*1.3*Math.sqrt(1-t**2.6),HZ-t*h,2+r()*3,1,T(l?'#668d72':'#94b0a0',.4))}if(l&&i%6==4)for(let j=0;j<h*.7;j++)W(cx-2+Math.sin(j/3)*.6,HZ-h*.75+j,2,1,'#f2fbff')}
  const h1=rug(r,10,.7);fill(x=>8+h1[x]*9+Math.abs(Math.sin(x*.31))*1.4,T('#7faa7d'),T('#9cc292'));for(let y=HZ-9;y<HZ-4;y+=2)R(g,0,y,PW,1,'rgba(240,250,240,.24)');
  for(let l=0;l<2;l++)for(let i=0;i<330-l*30;i++){const x=r()*PW,q=2+r()*2.2,y=HZ-(l?1:5)-r()*2,c=T(l?'#5f9354':'#6f9f66',.45);disc(x,y,Math.round(q),c);W(x-q*.6,y-q*.6,q*.8,1,T(l?'#82b468':'#8db97f',.45));W(x-q,y,q*2,HZ-y,c)}
  for(let i=0;i<40;i++){const x=r()*PW,h=7+r()*6,k=T('#4f8148',.45);W(x,HZ-h,1,h,k);for(let a=0;a<6;a++)for(let q=1;q<4;q++)W(x+Math.cos(a/5*3.14)*q,HZ-h-Math.sin(a/5*3.14)*q*.5+q*q/9,1,1,k)}}
 if(b=='desert'){
  for(let l=0;l<2;l++)for(let i=0;i<(l?13:15);i++){const cx=r()*PW,w=(l?7:14)+r()*(l?18:26),h=(l?11:15)+r()*(l?12:15),a=T(l?'#c98f62':'#dfb994',.4),s=T(l?'#a56f49':'#caa07d',.4),d=T(l?'#b57d54':'#d3a985',.4),q=r()*9;for(let j=0;j<h;j++){const t=j/h,k=w*(t>.5?1:1.5-t)+Math.sin(j*1.7+q)*.9;W(cx-k,HZ-j,k*1.35,1,(j+q|0)%5<1?d:a);W(cx+k*.35,HZ-j,k*.65,1,s)}W(cx-w,HZ-h,w*2,1,T('#f0d2aa',.4))}
  for(let i=0;i<9;i++){const cx=r()*PW,h=14+r()*12;for(let j=0;j<h;j++){const k=1.6+Math.sin(j/3+i)*.8+(j>h-4?1.5:0)+(1-j/h)*3;W(cx-k,HZ-j,k*1.2,1,T('#cf966a',.4));W(cx+k*.2,HZ-j,k*.8,1,T('#a56f49',.4))}}
  for(const[n,k,h0,h2,a,s]of[[20,.5,4,9,'#e6c793','#cfa873'],[20,.4,1,7,'#ddb87d','#c39a62']]){const h=rug(r,n,k);for(let x=0;x<PW;x++){const v=Math.round(h0+h[x]*h2),up=h[(x+5)%PW]>=h[x];R(g,x,HZ-v,1,v,T(a));if(!up)R(g,x,HZ-v,1,Math.round(v*.55),T(s));R(g,x,HZ-v,1,1,T('#f6e2b4'))}}
  for(let i=0;i<9;i++){const x=610+r()*70,h=5+r()*4,k=T('#6f7c44');W(x,HZ-h,1,h,k);W(x-2,HZ-h,5,1,k);W(x-3,HZ-h+1,2,1,k);W(x+2,HZ-h+1,2,1,k)}}
 if(b=='snow'){
  // szczyty: lewy stok w słońcu, prawy w cieniu, niżej wychodzi skała
  for(let l=0;l<3;l++)for(let i=0;i<[17,21,26][l];i++){const cx=(i+.2+r()*.6)*PW/[17,21,26][l],h=[27,19,11][l]+r()*[14,11,7][l],k1=.95+r()*.7,k2=.8+r()*.8,L=T(['#eaf1fb','#f7fbff','#ffffff'][l],.35),D2=T(['#bccde3','#a9bfda','#9db8d6'][l],.35),K1=T(['#a9bad1','#8ba1bd','#7f98b4'][l],.35),K2=T(['#9db0ca','#7b93b1','#6d87a5'][l],.35);let m=0,e1=0,e2=0;
   for(let j=0;j<h;j++){const y=HZ-h+j;m+=(r()-.42)*1.7;e1+=(r()-.5)*.8;e2+=(r()-.5)*.8;const x1=cx-j*k1+e1,x2=cx+j*k2+e2,xm=clamp(cx+m,x1,x2),q=j/h;W(x1,y,Math.max(1,xm-x1),1,L);W(xm,y,Math.max(1,x2-xm),1,D2);if(q>.42)for(let u=x1;u<x2;u+=3)if(Math.sin(u*.9+i)+Math.sin(u*.37+l*2)>1.25-q*1.6)W(u,y,2,1,u<xm?K1:K2)}}
  const h=rug(r,10,.4);fill(x=>3+h[x]*6,T('#cfdff0',.35),'#ffffff');
  for(let l=0;l<2;l++)for(let i=0;i<430;i++){const x=r()*PW,q=(l?4:3)+r()*(l?4:3),y=HZ-(l?0:2)-r()*2,k=T(l?'#4e6f86':'#7b97ad',.4);if(Math.sin(x/70+l*2)<-.45)continue;for(let j=0;j<q;j++){const w=(j/q)*(q*.42);W(x-w,y-q+j,Math.max(1,Math.round(w*2)),1,k)}W(x,y-q,1,1,'#eef6ff')}}

 if(b=='swamp'){
  // mgliste rzędy martwych drzew i cyprysów, między nimi pasy światła na wodzie
  const h1=rug(r,8,.5);fill(x=>7+h1[x]*8,T('#a9b49c'),T('#bcc6ad'));for(let l=0;l<3;l++){const c1=T(['#94a18a','#74836a','#55644a'][l],.35),n=[70,58,46][l];for(let i=0;i<n;i++){const x=r()*PW,h=[13,18,24][l]+r()*[8,10,12][l],w=1+l*.6;for(let j=0;j<h;j++)W(x-w*(1-j/h)+Math.sin(j/5+i)*.5,HZ-j,Math.max(1,w*1.4*(1-j/h*.7)),1,c1);for(let k=0;k<4;k++){const s=k%2?1:-1,y=HZ-h*(.5+k*.13),q=3+r()*5+l;for(let u=0;u<q;u++)W(x+s*u,y-u*.6,1,1,c1);if((i+k)%3==0)for(let u=0;u<q;u++)W(x+s*u,y-u*.6,1,2+r()*4,c1)}if(i%4==0)for(let u=0;u<26;u++)W(x+(r()-.5)*(9+l*3),HZ-h-3+r()*7,3,1,c1)}
   for(let y=HZ-6+l*2;y<HZ;y+=2)R(g,0,y,PW,1,l==1?'rgba(220,228,200,.3)':c1)}}
 if(b=='ash'){
  // stożki wulkanów, z największego idzie dym, a lawa świeci w żlebach
  const cone=(cx,w,h,a,s,hot)=>{let e1=0,e2=0;for(let j=0;j<h;j++){const t=j/h,q=3+(w-3)*t**1.5;e1+=(r()-.5);e2+=(r()-.5);W(cx-q+e1,HZ-h+j,q+1,1,a);W(cx+e1*.3,HZ-h+j,q+e2,1,s)}if(hot){W(cx-3,HZ-h,7,2,'#ffb347');for(let k=0;k<3;k++){let x=cx-2+k*2;for(let j=0;j<h*(.4+r()*.5);j++){x+=(r()-.5)*1.6+(k-1)*.3;W(x,HZ-h+j,j<h*.2?2:1,1,j%5?'#f06424':'#ffc060')}}}};
  for(let i=0;i<14;i++)cone(r()*PW,20+r()*26,12+r()*12,T('#7d5650',.3),T('#664642',.3));
  for(const cx of[180,640,1010]){const h=34+r()*8;if(!wet)for(let i=0;i<120;i++){const t=i/120;disc(cx+Math.sin(t*5+cx)*5+t*t*70+(r()-.5)*16*t,HZ-h-4-t*96,Math.round(3+t*15+r()*3),mixc('#3a2828','#8a5a50',t*.8+r()*.15))}cone(cx,52+r()*18,h,T('#5b3e3c',.25),T('#432e30',.25),1)}
  const h1=rug(r,14,.7);fill(x=>3+h1[x]*8,T('#4d3a39',.25),T('#c25a30',.4));for(let i=0;i<60;i++){const x=r()*PW,h=5+r()*7;W(x,HZ-h,1,h,'#2a2021');W(x+1,HZ-h*.8,2,1,'#2a2021');W(x-2,HZ-h*.6,2,1,'#2a2021')}}
 R(g,0,HZ,PW,16,HAZE[b].far);return panos[key]=c}
// wycinek panoramy na ekran; niepogoda przenika przez pogodne niebo
function skyStrip(off,y,s=1,w=320){const put=(im,a)=>{if(a<=0)return;X.globalAlpha=a;let x=((off%PW)+PW)%PW,dx=0;while(dx<w){const n=Math.min((w-dx)/s,PW-x);X.drawImage(im,x,0,n,HZ,dx,y,n*s,HZ*s);dx+=n*s;x=0}X.globalAlpha=1},q=S.W?Math.round(clamp(S.W.grey,0,1)*8)/8:0;if(q<1)put(pano(M.biome,0),1);if(q>0)put(pano(M.biome,1),q)}
const skyBack=(off,y=0)=>{skyStrip(off,y);if(y+HZ<200)R(X,0,y+HZ,320,200-y-HZ,HAZE[M.biome].far)};
const skyTop=()=>{const s={jungle:['#2266cc','#556688'],desert:['#3388dd','#aa7744'],snow:['#2255aa','#7788aa'],swamp:['#447788','#667766'],ash:['#221133','#443338']}[M.biome];return mixc(s[0],s[1],S.W?S.W.grey:0)};
// pas ziemi za granicą rysowania: pięć rzędów dalekiego lasu, wydm albo świerków
const fars={};
function farRows(b){if(fars[b])return fars[b];const r=rng(19),H=HAZE[b];return fars[b]=[0,1,2,3,4].map(l=>{const[c,g]=mk(PW,14),t=l/5*.85+.05,k=c=>mixc(c,H.far,t),W=(x,y,w,h,c)=>{R(g,x,y,w,h,c);if(x+w>PW)R(g,x-PW,y,w,h,c)};
 if(b=='jungle')for(let i=0;i<270;i++){const x=r()*PW,q=5+r()*4,y=6+r()*4,a=k(['#3a7424','#447f2a','#33691f'][i%3]);for(let j=-q;j<14-y;j++){const w=j<0?Math.sqrt(q*q-j*j):q;W(x-w,y+j,w*2,1,a)}W(x-q*.5,y-q*.7,q*.8,2,k('#7fb344'));if(i%11==0){W(x,0,1,8,k('#4f7d2c'));for(const d of[-4,-2,2,4])W(x+d-1,Math.abs(d)/2,3,1,k('#5c9433'))}}
 if(b=='desert'){const h=rug(r,20,.5);for(let x=0;x<PW;x++){const v=2+h[x]*9,up=h[(x+4)%PW]>=h[x];R(g,x,14-v,1,v,k(up?'#dcb878':'#c79f60'));R(g,x,14-v,1,1,k('#f0d9a4'))}for(let i=0;i<34;i++){const x=r()*PW,q=5+r()*5;W(x,14-q,2,q,k('#6f8a4a'));W(x-3,14-q*.7,2,3,k('#6f8a4a'));W(x+3,14-q*.8,2,3,k('#6f8a4a'))}}
 if(b=='snow'){for(let x=0;x<PW;x++)R(g,x,11+Math.sin(x/41)*1.4,1,4,k('#e6f0fa'));for(let i=0;i<210;i++){const x=r()*PW,q=7+r()*6;if(Math.sin(x/90+l)<-.5)continue;for(let j=0;j<q;j++){const w=j/q*q*.38;W(x-w,13-q+j,Math.max(1,w*2),1,k('#3f6076'))}W(x-1,13-q,2,3,'#f4faff');W(x-2,13-q*.45,4,1,k('#d6e6f4'))}}

 if(b=='swamp'){for(let x=0;x<PW;x++)R(g,x,10+Math.sin(x/33)*1.2,1,5,k('#4f5f38'));for(let i=0;i<150;i++){const x=r()*PW,q=7+r()*6;W(x,13-q,1.5,q,k('#3f4a30'));for(let u=0;u<14;u++)W(x+(r()-.5)*10,13-q+r()*4,3,1,k(u%2?'#4a5c2f':'#60763a'))}for(let i=0;i<90;i++)W(r()*PW,11+r()*3,6+r()*10,1,k('#8aa888'))}
 if(b=='ash'){const h=rug(r,26,.7);for(let x=0;x<PW;x++){const v=2+h[x]*7;R(g,x,14-v,1,v,k('#4a4240'));R(g,x,14-v,1,1,k('#7a6a62'))}for(let i=0;i<70;i++){const x=r()*PW,q=5+r()*7;W(x,14-q,1.5,q,k('#262021'));W(x+1,14-q*.8,3,1,k('#262021'));W(x-2,14-q*.6,2,1,k('#262021'))}for(let i=0;i<40;i++)W(r()*PW,12,5+r()*9,1,k('#ff7a2a'))}
 return c})}
// kolor dalekiej ziemi zależy od pogody
let farC='#000',FOG0=.62;
function haze(){const H=HAZE[M.biome],w=S.W||{fog:0,grey:0};farC=mixc(H.near,H.dull,clamp(w.fog*.75+w.grey*.18,0,1));FOG0=lerp(.62,.3,w.fog);return farC}
const fade3=d=>{const a=FAR3*FOG0;return FAR3>9e3||d<a?1:Math.max(.12,Math.ceil((1-(d-a)/(FAR3-a))*5)/5)};
function sky3(){const c=C3,hz=100-c.f*Math.tan(c.p);if(hz<-24||c.p>1.3)return;const s=Math.max(1,c.f/200),off=c.yaw*PXR-160/s;R(X,0,0,320,Math.max(0,Math.ceil(hz-HZ*s)+1),skyTop());skyStrip(off,hz-HZ*s,s);skyLights(off,hz,s)}
function farBand(){const c=C3,hz=100-c.f*Math.tan(c.p);if(hz<-24||c.p>1.3||FAR3>9e3)return;const F=farRows(M.biome),H=HAZE[M.biome],s=Math.max(1,c.f/200),w=S.W||{fog:0,grey:0},dull=clamp(w.fog*.75+w.grey*.18,0,1),y=d=>hz+c.f*c.z/d,D=[1.01,1.35,1.9,3,6].map(k=>k*FAR3);R(X,0,Math.floor(hz)-1,320,Math.ceil(y(D[4])-hz)+3,mixc(H.far,H.dull,dull));
 for(let i=4;i>=0;i--){const y0=y(D[i]),h=Math.max(2,58*c.f/D[i]*(M.biome=='desert'?.7:1)),off=((c.yaw*PXR-160/s+i*211)%PW+PW)%PW,t=i/5*.85+.05;R(X,0,Math.round(y0)-1,320,Math.ceil((i?y(D[i-1]):y(FAR3))-y0)+3,mixc(mixc(H.near,H.far,t),H.dull,dull));if(w.fog>.8)continue;X.globalAlpha=1-w.fog*.9;let x=off,dx=0;while(dx<320){const n=Math.min((320-dx)/s,PW-x);X.drawImage(F[i],x,0,n,14,dx,Math.round(y0-h+1),n*s,Math.ceil(h));dx+=n*s;x=0}X.globalAlpha=1}}
// gwiazdy, księżyc, zorza, tęcza po deszczu i błyskawica
function skyLights(off,hz,s){const w=S.W||{},n=clamp(dark()*2.2,0,1)*(1-clamp((w.grey||0)*1.4,0,1)),at=(x,y)=>[((((x-off)%PW)+PW)%PW)*s,hz-(HZ-y)*s],r=rng(91);
 if(n>.05){X.globalAlpha=n;for(let i=0;i<150;i++){const[x,y]=at(r()*PW,30+r()*142),q=r();if(x<320&&((S.tick>>4)+i)%13)R(X,x,y,q<.1?2:1,q<.1?2:1,i%4?'#dde6ff':'#ffffff')}const[mx,my]=at(320,154);if(mx<340||mx>PW*s-20){const x=mx>PW*s-20?mx-PW*s:mx;circle('#f4f2dc',x,my,11*s);circle('#d5d2b8',x-3*s,my-2*s,3*s,8);circle('#d5d2b8',x+4*s,my+4*s,2*s,8)}
  if(M.biome=='snow')for(let x=0;x<320;x+=4){const a=(x/s+off)/70,h=17+Math.sin(a*1.7+S.tick/90)*8+Math.sin(a*4+S.tick/40)*4,y=hz-(17+Math.sin(a+S.tick/160)*7)*s;R(X,x,y-h,4,h,'rgba(80,255,170,.28)');R(X,x,y-h*1.5,4,h*.6,'rgba(150,120,255,.16)')}X.globalAlpha=1}
 if((w.wet||0)>.3&&(w.rain||0)<.12&&(w.grey||0)<.6&&n<.1){const[bx]=at(200,0);for(const cx of[bx,bx-PW*s])if(cx>-130&&cx<450)['#ff5544','#ffaa44','#ffee66','#66dd77','#5599ff','#9966dd'].forEach((c,i)=>{X.globalAlpha=.34*clamp((w.wet-.3)*3,0,1);for(let x=-92;x<92;x+=2){const q=92-i*4,y=q*q-x*x;if(y>0)R(X,cx+x,hz-Math.sqrt(y)*.4*s,2,2,c)}X.globalAlpha=1})}
 if(S.bolt&&S.bolt.t<9){const[x0]=at(S.bolt.x,0);let x=x0,y=0;const q=rng(S.bolt.x|0);while(y<hz-6){const a=x+(q()-.5)*26,b=y+9+q()*12;limb(X,Math.round(x),Math.round(y),Math.round(a),Math.round(b),2,'#ffffff');if(q()<.3)limb(X,Math.round(a),Math.round(b),Math.round(a+(q()-.5)*50),Math.round(b+20),1,'#ccddff');x=a;y=b}}}

// --- pogoda: stały plan z ziarna, więc we dwóch macie tę samą
const WX={jungle:['clear','clouds','rain','storm','rain','mist'],desert:['clear','heat','wind','sand','wind'],snow:['clear','flurry','snow','blizzard','snow','mist'],swamp:['mist','clouds','rain','mist','storm','mist'],ash:['fall','clear','soot','fall','wind2','soot']};
const WXV={clear:{},clouds:{grey:.45,wind:.35},rain:{rain:.55,grey:.85,wind:.35},storm:{rain:1,grey:1,wind:1,bolt:1},mist:{fog:.85,grey:.55},heat:{heat:1},wind:{wind:.65,sand:.3,grey:.2},sand:{sand:1,wind:1,fog:.6,grey:1},flurry:{snow:.3,grey:.35,wind:.15},snow:{snow:.7,grey:.75,wind:.3},blizzard:{snow:1,wind:1,fog:.6,grey:1},fall:{ash:.55,grey:.4,heat:.5},soot:{ash:1,fog:.5,grey:.9,wind:.4},wind2:{ash:.7,wind:.8,grey:.5}};
const WXS={rain:'Zaczyna padać.',storm:'Burza! Wróg gorzej widzi.',mist:'Mgła. Podejdziecie blisko.',heat:'Upał. Powietrze faluje.',wind:'Wieje. Niesie piach.',sand:'Burza piaskowa!',snow:'Sypie śnieg.',blizzard:'Zamieć! Nic nie widać.',fall:'Z nieba leci popiół.',soot:'Popiół zasłania świat.',wind2:'Wiatr niesie iskry.'};
const CH=['rain','snow','sand','ash','fog','grey','wind','heat'];
function wxPlan(seed,b){const r=rng(seed+99),L=WX[b],k=r()*L.length|0;let t=0;return[...Array(16)].map((_,i)=>{const n=L[(k+i)%L.length],o={n,t};t+=1900+r()*1900|0;return o})}
function wxTick(){if(!M||S.mode=='camp')return;const o=M.o,first=!S.W;if(first){S.plan=wxPlan((o.seed||G.seed+G.day*7)|0,M.biome);S.W={wet:0};CH.forEach(c=>S.W[c]=0)}
 let p=S.plan[0];for(const q of S.plan)if(q.t<=S.tick)p=q;const v=WXV[p.n],W=S.W;for(const c of CH){const d=(v[c]||0)-W[c];W[c]=first?v[c]||0:W[c]+clamp(d,-1/260,1/260)}W.wet=clamp(W.wet+(W.rain>.25?1/700:-1/2600),0,1);if(first&&W.rain>.25)W.wet=.7;
 if(S.wx!=p.n){if(!first&&WXS[p.n]&&sayT<=0&&['top','fly'].includes(S.mode))say(WXS[p.n],110);S.wx=p.n}
 // błyskawica i spóźniony grzmot
 if(S.bolt){if(++S.bolt.t==S.bolt.d){noise(1.7,.4,240);beep('sine',70,30,.9,.12)}if(S.bolt.t>90)S.bolt=null}else if(v.bolt&&W.rain>.7&&S.tick%50==0&&Math.random()<.17)S.bolt={t:0,x:(Math.random()*PW)|0,d:14+Math.random()*50|0};
 if(!['side','cave','camp'].includes(S.mode)&&!S.scr){if(W.rain>.15&&S.tick%14==0)noise(.36,.045*W.rain,1500);if(W.wind>.5&&S.tick%46==0)noise(1.1,.05*W.wind,M.biome=='jungle'?420:620)}}
// o tyle krócej widzi wróg
const wxHide=()=>{const w=S.W;return w?Math.round(Math.min(34,w.rain*12+w.snow*12+w.sand*14+w.ash*8+w.fog*24)):0};
const mists={};
function mistImg(b){if(mists[b])return mists[b];const[c,g]=mk(640,200),r=rng(8),q={jungle:'236,244,240',desert:'214,164,92',snow:'240,246,252',swamp:'206,216,190',ash:'108,88,84'}[b];for(let i=0;i<120;i++){const x=r()*640,y=r()*200,w=40+r()*70,h=7+r()*13;for(let j=-h;j<h;j+=2){const v=Math.round(Math.sqrt(1-(j/h)**2)*w/4)*4;for(const k of[0,-640,640])R(g,x+k-v,y+j,v*2,2,`rgba(${q},.1)`)}}return mists[b]=c}
// zasłona na ekranie; side: pogoda widziana za ścianami budynku
function weather(){const t=S.tick,W=S.W;if(!W)return;const b=M.biome,sl=W.wind*3.2;
 if(W.fog>.02){const im=mistImg(b);for(const[k,a,y]of[[.35,.8,0],[-.6,.55,30]]){X.globalAlpha=clamp(W.fog*a*(S.tower?.55:.85),0,1);const x=(((t*k*(1+W.wind*5))%640)+640)%640;X.drawImage(im,-x,y-15);X.drawImage(im,640-x,y-15);X.globalAlpha=1}R(X,0,0,320,200,b=='desert'?`rgba(206,152,78,${W.fog*.24})`:b=='ash'?`rgba(84,62,60,${W.fog*.26})`:`rgba(214,226,232,${W.fog*.2})`)}
 if(W.rain>.03){R(X,0,0,320,200,`rgba(20,34,60,${W.rain*.17})`);const n=W.rain*125|0,v=6+W.wind*3;for(let i=0;i<n;i++){const y=(i*47+t*v)%212-6,x=(((i*73-t*sl-(i%3)*9)%336)+336)%336-8,l=4+i%3+(W.wind>.6?2:0);for(let k=0;k<l;k++)R(X,x-k*sl/v,y+k,1,1,i%3?'#8fabcc':'#d3e4f6')}
  for(let i=0;i<n/5;i++){const q=(t+i*7)%14,a=((t+i*7)/14|0)*37+i*91;if(q<5&&S.mode!='side'){const x=a*53%320,y=46+a*29%154;R(X,x-q/2,y,1,1,'#d3e4f6');R(X,x+q/2,y,1,1,'#d3e4f6')}}}
 if(W.snow>.03){const n=W.snow*150|0;for(let i=0;i<n;i++){const s=1+i%3,x=(((i*71-t*(.3*s+sl*(.6+s*.45))+Math.sin(t/30+i)*8)%328)+328)%328-4,y=(i*53+t*(.55+W.snow*.5)*s)%204,z=s>2?2:1;R(X,x,y,z+(W.wind>.7?2:0),z,i%3?'#ffffff':'#a9c4de')}if(W.wind>.6)for(let i=0;i<16;i++)R(X,(((i*97-t*(7+i%4))%360)+360)%360-30,(i*37+t/3)%200,18+i%9,1,'rgba(255,255,255,.55)')}
 if(W.sand>.03){const n=W.sand*92|0;for(let i=0;i<n;i++)R(X,(i*97+t*(4+W.wind*3+i%4))%350-14,(i*31+Math.sin(t/20+i)*6)%200,7+i%8,1,i%2?'#f0dcaa':'#a87c42');R(X,0,0,320,200,`rgba(204,146,66,${W.sand*.2})`)}
 if(W.ash>.03){const n=W.ash*120|0;for(let i=0;i<n;i++){const s=1+i%3,x=(((i*71-t*(.2*s+sl*.5*s)+Math.sin(t/40+i)*9)%328)+328)%328-4,y=(i*53+t*.34*s)%204;R(X,x,y,s>2?2:1,s>2?2:1,i%3?'#8f8683':'#c4bab4')}for(let i=0;i<n/6;i++){const x=(((i*97-t*(.5+W.wind*2+i%3*.3)+Math.sin(t/14+i*2)*7)%328)+328)%328-4,y=202-((i*61+t*(.6+i%4*.25))%206);R(X,x,y,1+(t+i*7&15?0:1),1,(t>>2)+i&3?'#ff8a30':'#ffe08a')}}
 if(b=='jungle'&&W.wind>.3)for(let i=0;i<W.wind*11;i++){const x=(((i*89-t*(1.8+i%3))%340)+340)%340-10,y=(i*43+t*.7+Math.sin(t/9+i)*9)%200;R(X,x,y,3,2,i%2?'#6fa02c':'#b0922f');R(X,x+1,y+((t>>2)+i)%2,2,1,'#3f6a1c')}
 if(S.bolt&&!calm&&S.bolt.t<10){const a=S.bolt.t<3?.34:S.bolt.t<5?.06:(10-S.bolt.t)*.035;R(X,0,0,320,200,`rgba(232,240,255,${a})`)}}
// falujące powietrze nad rozgrzaną ziemią: przesuwa wiersze gotowego obrazu
const [hb,hbg]=mk(320,64);
function shimmer(){const q=S.W?S.W.heat*(1-dark()*2):0;if(q<.1||calm)return;const c=C3,hz=Math.round(100-c.f*Math.tan(c.p))-12;if(hz<-50||hz>150)return;const y0=Math.max(0,hz),n=Math.min(64,200-y0);hbg.drawImage(cv,0,y0,320,n,0,0,320,n);for(let j=0;j<n;j++){const a=Math.sin(S.tick/5+j*.62)*1.9*q*Math.sin((j+1)/(n+1)*3.14);const d=Math.round(a);if(d)X.drawImage(hb,0,j,320,1,d,y0+j,320,1)}}
// kałuże: miejsca z ziarna, widać je tylko po deszczu
function puddles(flat){const w=S.W?S.W.wet:0;if(w<.12||!['jungle','swamp'].includes(M.biome)||!M.o.seed)return;if(!M.pud){const r=rng((M.o.seed|0)+55);M.pud=[];for(let i=0;i<260;i++){const x=20+r()*(MW-40),y=40+r()*(MH-60);if(!inWater(x,y)&&!inWater(x+12,y)&&!inWater(x-12,y)&&!solid(x,y)&&!inCave(x,y,16))M.pud.push({x,y,q:6+r()*10,k:r()})}}
 if(C3){for(const p of M.pud){if(p.k>=w)continue;const q=proj(p.x,p.y);if(q.d<16||q.d>FAR3*.7||q.x<-60||q.x>380||q.y>215)continue;const a=p.q*clamp((w-p.k)*4,.3,1)*q.s,h=Math.max(1,a*Math.min(.36,C3.z/q.d*.8));for(let j=-3;j<=3;j++){const v=Math.sqrt(1-j*j/11)*a;R(X,q.x-v,q.y+j*h/3,v*2,Math.ceil(h/3),j<0?'#5d7f92':'#86a9ba')}if(S.W.rain>.1&&(S.tick+p.q*9|0)%22<8)R(X,q.x-a*.3,q.y,a*.6,1,'#e6f6ff')}return}
 for(const p of M.pud)if(p.k<w)flat({x:p.x,y:p.y-12},40,16,(x,y)=>{y+=12;const q=p.q*clamp((w-p.k)*4,.3,1);for(let j=-3;j<=3;j++){const v=Math.sqrt(1-j*j/11)*q;R(X,x-v,y+j*q/9,v*2,Math.ceil(q/9),j<0?'#5d7f92':'#86a9ba')}R(X,x-q*.4,y-1,q*.6,1,'#c9e2ee');if(S.W.rain>.1){const t=(S.tick+p.q*9|0)%22;if(t<10)R(X,x-t*.5,y,t+1,1,'#e6f6ff')}})}
// wir piasku wędruje po pustyni, gdy wieje
function devil(flat){const w=S.W?S.W.wind:0;if(M.biome!='desert'||w<.2)return;const s=M.o.seed|0;for(let i=0;i<4;i++){const o={x:(s*13+i*611+S.tick*(.5+i*.13))%(MW+200)-100,y:clamp(200+(s*7+i*337)%(MH-300)+Math.sin(S.tick/160+i)*70,60,MH-40)};flat(o,60,72,(x,y)=>{for(let j=0;j<26;j++){const q=2+j*.42+Math.sin(S.tick/4+j)*1.2,d=Math.sin(S.tick/7+j*.35)*(1+j*.14);R(X,x+d-q,y-j*2.4,q*2,2,j%3?'rgba(214,176,112,.55)':'rgba(170,124,66,.55)')}})}}
