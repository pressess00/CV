// Szkło: ostatni krok przed ekranem. Gra zawsze rysuje 320x200; tu scena dostaje większe piksele, a schodki wygładzenie.
// Oba ustawienia są w menu, na początku wyłączone. Celownik, mapka i amunicja powstają po lensCut(), więc zostają ostre.
const PIXN=['zwykłe','duże','wielkie','ogromne'],GLN=['nie','lekkie','mocne'];
const LN={cut:0,a:new Uint32Array(64000),b:new Uint32Array(64000),im:null,o:null,g:null};
const lensRead=()=>MAINX.getImageData(0,0,320,200);
// blok k na k punktów zamienia się w jeden: ten, który jest najbliżej średniej, więc nie przybywa barw
function lensBig(s,k,o){const w=Math.ceil(320/k),h=Math.ceil(200/k);for(let y=0,i=0;y<h;y++){const y0=y*k,y1=Math.min(200,y0+k);for(let x=0;x<w;x++,i++){const x0=x*k,x1=Math.min(320,x0+k);let r=0,g=0,b=0,n=0;for(let v=y0;v<y1;v++)for(let q=v*320+x0,e=v*320+x1;q<e;q++){const c=s[q];r+=c&255;g+=c>>8&255;b+=c>>16&255;n++}r/=n;g/=n;b/=n;let bd=1e9,p=0;
   for(let v=y0;v<y1;v++)for(let q=v*320+x0,e=v*320+x1;q<e;q++){const c=s[q],R1=(c&255)-r,G1=(c>>8&255)-g,B1=(c>>16&255)-b,d=R1*R1+G1*G1*2+B1*B1;if(d<bd-.01){bd=d;p=c}}o[i]=p}}return[w,h]}
// podwojenie z 1992 roku: róg bierze barwę sąsiadów, gdy obaj są tacy sami; nowych barw nie ma
function lensEdge(s,w,h,o){const W=w*2;for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){const p=s[i],a=y?s[i-w]:p,d=y<h-1?s[i+w]:p,c=x?s[i-1]:p,b=x<w-1?s[i+1]:p,j=y*2*W+x*2;if(a!=d&&c!=b){o[j]=c==a?a:p;o[j+1]=a==b?b:p;o[j+W]=d==c?c:p;o[j+W+1]=b==d?d:p}else o[j]=o[j+1]=o[j+W]=o[j+W+1]=p}}
// to samo, tylko razy trzy; obraz 107x67 przycina się do 320x200
function lensEdge3(s,w,h,o){const E=new Uint32Array(9);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const at=(i,j)=>s[clamp(y+j,0,h-1)*w+clamp(x+i,0,w-1)],e=at(0,0),b=at(0,-1),d=at(-1,0),f=at(1,0),q=at(0,1);E.fill(e);
  if(b!=q&&d!=f){const a=at(-1,-1),c=at(1,-1),g=at(-1,1),l=at(1,1);if(d==b)E[0]=d;if(d==b&&e!=c||b==f&&e!=a)E[1]=b;if(b==f)E[2]=f;if(d==b&&e!=g||d==q&&e!=a)E[3]=d;if(b==f&&e!=l||q==f&&e!=c)E[5]=f;if(d==q)E[6]=d;if(d==q&&e!=l||q==f&&e!=g)E[7]=q;if(q==f)E[8]=f}
  for(let j=0;j<3;j++)for(let i=0;i<3;i++){const X2=x*3+i,Y2=y*3+j;if(X2<320&&Y2<200)o[Y2*320+X2]=E[j*3+i]}}}
// scena gotowa: powiększ jej piksele, zanim dojdą wskaźniki
function lensCut(){if(LN.cut||!OPT.pix||X!==MAINX)return;LN.cut=1;const im=lensRead(),d=new Uint32Array(im.data.buffer),k=OPT.pix+1,[w,h]=lensBig(d,k,LN.a);
 if(OPT.gl&&k==2)lensEdge(LN.a,w,h,d);else if(OPT.gl&&k==3)lensEdge3(LN.a,w,h,d);else if(OPT.gl){lensEdge(LN.a,w,h,LN.b);lensEdge(LN.b,w*2,h*2,d)}else for(let y=0,i=0;y<200;y++)for(let x=0,r=(y/k|0)*w;x<320;x++,i++)d[i]=LN.a[r+(x/k|0)];
 X.putImageData(im,0,0)}
// koniec klatki: wygładzony obraz 640x400 leży na szkle nad płótnem gry
function lens(){lensCut();LN.cut=0;const v=$('glass'),on=OPT.gl>0;if(v.hidden==on)v.hidden=!on;if(!on)return;if(!LN.g){v.width=640;v.height=400;LN.g=v.getContext('2d',SOFT);LN.im=LN.g.createImageData(640,400);LN.o=new Uint32Array(LN.im.data.buffer)}
 lensEdge(new Uint32Array(lensRead().data.buffer),320,200,LN.o);LN.g.putImageData(LN.im,0,0);v.classList.toggle('soft',OPT.gl>1)}
