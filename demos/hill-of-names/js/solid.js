// Bryły: małe modele z teksturowanych ścian. Ten sam model widać z góry (rzut jak u budynków) i w perspektywie.
// Ściana to równoległobok: lewy górny róg, prawy górny, lewy dolny. Przezroczyste punkty tekstury wycinają kształt.
const tx3=(w,h,f,dim,cut)=>{w=Math.max(1,Math.round(w));h=Math.max(1,Math.round(h));const[,g]=mk(w,h);f(g,w,h);if(dim)R(g,0,0,w,h,dim>0?`rgba(0,0,24,${dim})`:`rgba(255,250,220,${-dim})`);if(cut)cut(g,w,h);return{w,h,d:new Uint32Array(g.getImageData(0,0,w,h).data.buffer)}};
const face3=(t,a,b,c,l=1,two=0)=>({t,p:[a,b,c],l,two});
// prostopadłościan; malarz f(g,w,h,ściana): f przód, n tył, s boki, r góra
function boxF(x0,x1,y0,y1,z0,z1,f,l=1){const q=k=>(g,w,h)=>f(g,w,h,k);return[face3(tx3(x1-x0,z1-z0,q('f')),[x0,y1,z1],[x1,y1,z1],[x0,y1,z0],l),face3(tx3(x1-x0,z1-z0,q('n'),.38),[x1,y0,z1],[x0,y0,z1],[x1,y0,z0],l),
 face3(tx3(y1-y0,z1-z0,q('s'),.3),[x1,y1,z1],[x1,y0,z1],[x1,y1,z0],l),face3(tx3(y1-y0,z1-z0,q('s'),.12),[x0,y0,z1],[x0,y1,z1],[x0,y0,z0],l),face3(tx3(x1-x0,y1-y0,q('r'),-.1),[x0,y0,z1],[x1,y0,z1],[x0,y1,z1],l)]}
// skała o dowolnym obrysie: każda krawędź cofa się u góry o swój kawałek. Obrys idzie od lewej do prawej wzdłuż przodu
function insetP(P,q){const n=P.length,L=P.map((a,i)=>{const b=P[(i+1)%n],l=hyp(b[0]-a[0],b[1]-a[1]),d=[(b[0]-a[0])/l,(b[1]-a[1])/l];return{d,o:[a[0]+d[1]*q[i],a[1]-d[0]*q[i]]}});return P.map((_,i)=>{const a=L[(i+n-1)%n],b=L[i],k=a.d[0]*b.d[1]-a.d[1]*b.d[0],t=((b.o[0]-a.o[0])*b.d[1]-(b.o[1]-a.o[1])*b.d[0])/k;return[a.o[0]+a.d[0]*t,a.o[1]+a.d[1]*t]})}
function hillF(P,q,z0,z1,f,l=1,hole=-1){const T=insetP(P,q),n=P.length,o=[];for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n],w=hyp(b[0]-a[0],b[1]-a[1]),d=[(b[0]-a[0])/w,(b[1]-a[1])/w],u=p=>(p[0]-a[0])*d[0]+(p[1]-a[1])*d[1],u0=u(T[i]),u1=u(T[(i+1)%n]),m0=Math.min(0,u0),m1=Math.max(w,u1),s=[d[1]*q[i],-d[0]*q[i]],lit=-d[1]*-.6+d[0]*.35;
  o.push(face3(tx3(m1-m0,hyp(z1-z0,q[i]),(g,W,h)=>f(g,W,h,'f'),clamp(.2-lit*.42,-.1,.44),(g,W,h)=>{for(let j=0;j<h;j++){const t=1-(j+.5)/h;g.clearRect(0,j,Math.floor(u0*t-m0),1);g.clearRect(Math.ceil(lerp(w,u1,t)-m0),j,W,1)}if(i==hole)f.hole(g,W,h,-a[0]-m0)}),[a[0]+d[0]*m0+s[0],a[1]+d[1]*m0+s[1],z1],[a[0]+d[0]*m1+s[0],a[1]+d[1]*m1+s[1],z1],[a[0]+d[0]*m0,a[1]+d[1]*m0,z0],l))}
 const X0=T.map(p=>p[0]),Y0=T.map(p=>p[1]),x0=Math.floor(Math.min(...X0)),y0=Math.floor(Math.min(...Y0)),x1=Math.ceil(Math.max(...X0)),y1=Math.ceil(Math.max(...Y0));o.push(face3(tx3(x1-x0,y1-y0,(g,W,h)=>f(g,W,h,'r'),-.06,(g,W,h)=>{const I=g.getImageData(0,0,W,h);for(let y=0;y<h;y++)for(let x=0;x<W;x++)if(!inPoly(T,x+x0+.5,y+y0+.5,.6))I.data[(y*W+x)*4+3]=0;g.putImageData(I,0,0)}),[x0,y0,z1],[x1,y0,z1],[x0,y1,z1],l));return o}
const inPoly=(P,x,y,m=0)=>P.every((a,i)=>{const b=P[(i+1)%P.length],w=hyp(b[0]-a[0],b[1]-a[1]);return((x-a[0])*(a[1]-b[1])+(y-a[1])*(b[0]-a[0]))/w<=m});
// stojący walec z n pasków i koła na górze
function drumF(r,z0,z1,col,top,n=10,l=1){const o=[];for(let i=0;i<n;i++){const a=i/n*6.2832,b=(i+1)/n*6.2832,m=(a+b)/2,k=(1-Math.cos(m-3.7))*.22;o.push(face3(tx3(4,z1-z0,(g,w,h)=>col(g,w,h,i),k),[Math.cos(b)*r,Math.sin(b)*r,z1],[Math.cos(a)*r,Math.sin(a)*r,z1],[Math.cos(b)*r,Math.sin(b)*r,z0],l))}
 o.push(face3(tx3(r*2,r*2,top,-.08,(g,w,h)=>{for(let y=0;y<h;y++){const d=Math.sqrt(Math.max(0,r*r-(y+.5-r)**2));g.clearRect(0,y,Math.floor(r-d),1);g.clearRect(Math.ceil(r+d),y,w,1)}}),[-r,-r,z1],[r,-r,z1],[-r,r,z1],l));return o}
// obrót wokół pionu i zadarcie nosa
const turnF=(fs,a,up=0)=>{const c=Math.cos(a),s=Math.sin(a);return fs.map(f=>({...f,p:f.p.map(([x,y,z])=>[x*c-y*s,x*s+y*c,z+x*up])}))};
const mid3=p=>[0,1,2].map(i=>(p[1][i]+p[2][i])/2);
// obrazek modelu do widoku z góry: x zostaje, wysokość przesuwa w górę ekranu, tak samo jak przy budynkach
function cab(fs){const L=[];let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const f of fs){const[o,a,b]=f.p.map(p=>[p[0],p[1]-p[2]]),A=[a[0]-o[0],a[1]-o[1]],B=[b[0]-o[0],b[1]-o[1]],D=A[0]*B[1]-A[1]*B[0];if(Math.abs(D)<.4||D<0&&!f.two)continue;
  const X4=[o[0],a[0],b[0],a[0]+B[0]],Y4=[o[1],a[1],b[1],a[1]+B[1]],q={f,o,A,B,D,b:[Math.floor(Math.min(...X4)),Math.floor(Math.min(...Y4)),Math.ceil(Math.max(...X4)),Math.ceil(Math.max(...Y4))]},m=mid3(f.p);q.k=m[1]+m[2];x0=Math.min(x0,q.b[0]);y0=Math.min(y0,q.b[1]);x1=Math.max(x1,q.b[2]);y1=Math.max(y1,q.b[3]);L.push(q)}
 const w=x1-x0,h=y1-y0,[c,g]=mk(w,h),I=g.createImageData(w,h),P=new Uint32Array(I.data.buffer);L.sort((p,q)=>p.f.l-q.f.l||p.k-q.k);
 for(const{f,o,A,B,D,b}of L)for(let y=b[1];y<b[3];y++)for(let x=b[0];x<b[2];x++){const u=x+.5-o[0],v=y+.5-o[1],i=(u*B[1]-v*B[0])/D,j=(v*A[0]-u*A[1])/D;if(i<0||i>=1||j<0||j>=1)continue;const t=f.t.d[(j*f.t.h|0)*f.t.w+(i*f.t.w|0)];if(t>>>24>127)P[(y-y0)*w+x-x0]=t}
 g.putImageData(I,0,0);return{c,x:x0,y:y0}}
// ten sam model w perspektywie: najpierw warstwy, w warstwie od najdalszej ściany
function solid3(fs,x,y,z=0,ord=l=>l){const L=fs.map(f=>{const p=f.p.map(q=>[x+q[0],y+q[1],z+q[2]]),m=mid3(p);return{f,p,d:c3(...m)[2]}}).sort((a,b)=>ord(a.f.l)-ord(b.f.l)||b.d-a.d);qb=null;
 for(const{f,p}of L){const[a,b,c]=p;if(quad3(f.t,a,b,c)&&f.two)quad3(f.t,b,a,[b[0]+c[0]-a[0],b[1]+c[1]-a[1],b[2]+c[2]-a[2]])}flush3()}
function flush3(){if(!qb||sprOn)return;const[a,c,e,g]=qb;qg.putImageData(qimg,0,0,a,c,e-a,g-c);X.drawImage(qc,a,c,e-a,g-c,a,c,e-a,g-c);for(let y=c;y<g;y++)qpx.fill(0,y*320+a,y*320+e)}

// --- góra z jaskinią: dwie skalne bryły, a w nich prawdziwy tunel
const CAVE={w:58,d:70,h:31,p:[[-32,0],[31,0],[52,-15],[58,-44],[36,-68],[-22,-70],[-52,-52],[-57,-20]]}, ROCK={jungle:['#6a625a','#7d746a','#554d46','#938a7e','#3f3831','#4c7c20','#66992a','#335511'],desert:['#b5824f','#c9965f','#96683c','#deb07a','#6d4826','#d3ae68','#e8cc8e','#b98d4e'],snow:['#66758a','#7a8a9f','#4f5c70','#98a8bc','#384354','#ddeeff','#ffffff','#a9c2de'],swamp:['#5a6252','#6b7461','#4a5144','#808a73','#343a2f','#4d5c33','#647444','#303c22'],ash:['#4c4545','#5c5453','#3b3536','#6f6663','#282323','#59534f','#66605b','#2c2726']};
const rocks={};
function caveModel(b){if(rocks[b])return rocks[b];const C=ROCK[b],r=rng(88),{h}=CAVE;
 const rock=(g,w,h,k)=>{R(g,0,0,w,h,C[0]);if(k=='r'){R(g,0,0,w,h,C[5]);for(let i=0;i<w*h/16;i++)R(g,r()*w,r()*h,2+r()*5,1+r()*2,C[5+(r()*3|0)]);for(let i=0;i<w*h/240;i++){const x=r()*w,y=r()*h;R(g,x,y,6,4,C[1]);R(g,x,y,6,1,C[3])}return}
   for(let i=0;i<w*h/14;i++)R(g,r()*w,r()*h,2+r()*8,1+r()*2,C[r()*4|0]);for(let i=0;i<w/13;i++){let x=r()*w,y=r()*h*.3;for(let q=0;q<h;q+=2){R(g,x,y+q,1,2,C[4]);R(g,x+1,y+q,1,2,C[3]);x+=(r()-.5)*4}}for(let y=5;y<h;y+=9+r()*5)for(let x=0;x<w;x+=4)if(r()<.6)R(g,x,y+Math.sin(x/9)*2,4,1,C[4]);
   for(let x=0;x<w;x+=2)R(g,x,0,2,1+r()*(b=='jungle'?11:5),C[5+(r()*3|0)]);for(let x=0;x<w;x+=3)R(g,x,h-1-r()*3,3,4,C[7])};
 const low=(g,w,h,k)=>rock(g,w,h,k);low.hole=(g,w,h,m)=>{for(let j=h-24;j<h;j++){const t=j-(h-24),q=t<8?12-(8-t)**2/6:12;g.clearRect(m-q,j,q*2,1)}};
 const deep=(f,u)=>(g,w,h)=>{f(g,w,h);for(let i=0;i<w;i++)if(u)R(g,i,0,1,h,`rgba(0,0,0,${clamp(i/w*1.25,0,1)})`);if(!u)for(let j=0;j<h;j++)R(g,0,j,w,1,`rgba(0,0,0,${clamp((1-j/h)*1.25,0,1)})`)},wal=(g,w,h)=>{R(g,0,0,w,h,'#6a5a48');for(let i=0;i<90;i++)R(g,r()*w,r()*h,3+r()*4,2,['#7c6a54','#544636','#8a765e'][i%3]);for(let x=9;x<w;x+=13)R(g,x,0,3,h,'#7a4a22')},flo=(g,w,h)=>{R(g,0,0,w,h,'#5a4a38');for(let y=2;y<h;y+=5)R(g,4,y,w-8,2,'#4a2f1a');R(g,7,0,1,h,'#a9b0bb');R(g,w-8,0,1,h,'#a9b0bb')},flipU=f=>(g,w,h)=>{g.save();g.translate(w,0);g.scale(-1,1);f(g,w,h);g.restore()},flipV=f=>(g,w,h)=>{g.save();g.translate(0,h);g.scale(1,-1);f(g,w,h);g.restore()};
 const T=-50,fs=[face3(tx3(24,4,(g,w,h)=>R(g,0,0,w,h,'#000')),[-12,T,24],[12,T,24],[-12,T,0],0),face3(tx3(24,50,deep(flo)),[-12,T,0],[12,T,0],[-12,0,0],0),face3(tx3(50,24,deep(wal,1)),[-12,0,24],[-12,T,24],[-12,0,0],0),face3(tx3(50,24,flipU(deep(wal,1))),[12,T,24],[12,0,24],[12,T,0],0),face3(tx3(24,50,flipV(deep(flo))),[-12,0,24],[12,0,24],[-12,T,24],0),
  ...hillF(CAVE.p,[0,5,12,11,8,9,12,5],0,h,low,1,0),...hillF([[-33,-9],[6,-7],[26,-17],[31,-40],[12,-60],[-18,-62],[-40,-48],[-44,-24]],[9,8,10,9,7,8,10,9],h,h+18,rock,2),...hillF([[8,-14],[34,-13],[43,-24],[42,-44],[28,-54],[10,-50]],[7,8,8,7,6,8],h,h+9,rock,2)];
 const beam=(g,w,h)=>{R(g,0,0,w,h,'#885533');R(g,0,0,w,1,'#bb8855');R(g,0,0,1,h,'#aa7744');for(let i=0;i<w*h/20;i++)R(g,r()*w,r()*h,3,1,'#663311')};
 fs.push(...boxF(-16,-12,-1,3,0,24,beam,3),...boxF(12,16,-1,3,0,24,beam,3),...boxF(-19,19,-1,4,24,28,beam,3));return rocks[b]={fs,cab:cab(fs)}}
// w niskiej kamerze górna bryła chowa się za dolną
function cave3(o){const lo=C3.z<CAVE.h+14&&C3.k>.5;solid3(caveModel(M.biome).fs,o.x,o.y,0,lo?l=>l==2?-1:l:undefined);if(!o.done)for(const s of[-18,18]){const q=proj(o.x+s,o.y+4,20);if(q.d>14&&q.d<FAR3)torch(q.x,q.y,Math.max(1,q.s))}}
const torch=(x,y,s=1)=>{const f=(S.tick>>2)%3;R(X,x-s,y-s*(4+f),Math.ceil(s*3),Math.ceil(s*(5+f)),'#ff7711');R(X,x,y-s*(3+f),Math.ceil(s),Math.ceil(s*3),'#ffee88')};
function caveSprite(x,y){const m=caveModel(M.biome).cab;X.drawImage(m.c,x+m.x,y+m.y);if(!M.cave.done){torch(x-18,y-16);torch(x+17,y-16)}}
// cień i tory malowane na ziemi, więc widać je z każdej kamery
function caveGround(g){const o=M.cave;if(!o)return;const{x,y}=o,B=BI[M.biome],r=rng(5);g.fillStyle=B.sh;for(let q=0;q<26;q++){g.beginPath();for(const p of CAVE.p)g.lineTo(x+p[0]+q,y+p[1]+q*.55);g.fill()}
 for(let i=0;i<260;i++)R(g,x-17+r()*34,y+r()*34,3,2,B.d[i%3]);for(let q=1;q<32;q+=5)R(g,x-9,y+q,19,2,'#4a2f1a');R(g,x-6,y,1,33,'#8a919c');R(g,x+5,y,1,33,'#8a919c');for(let i=0;i<16;i++){const a=x+(r()<.5?-1:1)*(22+r()*38),b=y+4+r()*16;R(g,a,b,5,3,ROCK[M.biome][1]);R(g,a,b,5,1,ROCK[M.biome][3]);R(g,a+1,b+3,5,1,B.sh)}}
const inCave=(x,y,m=0)=>!!M.cave&&Math.abs(M.cave.x-x)<CAVE.w+9+m&&y>M.cave.y-CAVE.d-9-m&&y<M.cave.y+9+m&&inPoly(CAVE.p,x-M.cave.x,y-M.cave.y,m+1);

// --- modele bazy: dziób patrzy w prawo
const mdl={};
function model(k){if(mdl[k])return mdl[k];const r=rng(7),flat=(c,l,d)=>(g,w,h,s)=>{R(g,0,0,w,h,c);if(s!='n')R(g,0,0,w,1,l);R(g,0,h-1,w,1,d)};let fs=[];
 if(k=='jet'){const c='#7a8a78',l='#a3b39c',d='#55624f',skin=flat(c,l,d),panel=(g,w,h,s)=>{skin(g,w,h,s);for(let x=5;x<w;x+=8)R(g,x,0,1,h,d);if(s=='f'||s=='s')R(g,w*.3,1,5,3,'#cc2222')};
   const wing=(g,w,h)=>{R(g,0,0,w,h,c);for(let y=0;y<h;y+=6)R(g,0,y,w,1,d);R(g,4,4,6,4,'#cc2222');R(g,4,h-8,6,4,'#cc2222')},delta=(g,w,h)=>{for(let y=0;y<h;y++){const q=Math.abs(y+.5-h/2)/(h/2);g.clearRect(Math.ceil(w*(1-q*.72)),y,w,1);if(q>.93)g.clearRect(w*.2,y,w,1)}};
   fs=[...boxF(-14,-11,-9,-7,0,5,flat('#222','#333','#111'),0),...boxF(-14,-11,7,9,0,5,flat('#222','#333','#111'),0),...boxF(10,13,-1,1,0,5,flat('#222','#333','#111'),0),face3(tx3(26,38,wing,0,delta),[-20,-19,6],[6,-19,6],[-20,19,6],1,1),face3(tx3(9,20,wing,0,delta),[-25,-10,8],[-16,-10,8],[-25,10,8],1,1),
    ...boxF(-23,12,-3,3,4,10,panel,2),...boxF(12,21,-2,2,5,9,panel,2),...boxF(21,27,-1,1,6,8,flat('#444a44','#667','#333'),2),...boxF(3,11,-2,2,10,13,flat('#5599cc','#bbddff','#336688'),3),face3(tx3(12,12,(g,w,h)=>{R(g,0,0,w,h,c);R(g,0,2,w,3,'#cc2222')},0,(g,w,h)=>{for(let y=0;y<h;y++)g.clearRect(3+(y/h)*9,y,w,1)}),[-24,0,21],[-12,0,21],[-24,0,9],3,1),face3(tx3(5,5,(g,w,h)=>{R(g,0,0,w,h,'#221');R(g,1,1,3,3,'#553')}),[-23.2,-2.5,9.5],[-23.2,2.5,9.5],[-23.2,-2.5,4.5],2)]}
 if(k=='cargo'){const c='#66705a',l='#8d987c',d='#454d3c',skin=(g,w,h,s)=>{R(g,0,0,w,h,c);R(g,0,0,w,2,l);R(g,0,h-2,w,2,d);for(let x=6;x<w;x+=9)R(g,x,0,1,h,d);if(s=='f'||s=='n')for(let x=12;x<w-6;x+=9)R(g,x,3,3,3,'#99ccee')},wing=(g,w,h)=>{R(g,0,0,w,h,c);R(g,0,0,1,h,l);R(g,w-3,0,2,h,d);for(let y=4;y<h;y+=9)R(g,0,y,w,1,d);R(g,3,5,7,7,'#cc2222');R(g,3,h-12,7,7,'#cc2222')},dk=flat('#222','#333','#111');
   fs=[...boxF(-4,2,-6,-4,0,5,dk,0),...boxF(-4,2,4,6,0,5,dk,0),...boxF(18,21,-1,1,0,5,dk,0),...boxF(-30,24,-5,5,4,15,skin,1),...boxF(24,30,-4,4,5,12,skin,1),...boxF(17,24,-4,4,15,18,flat('#5599cc','#bbddff','#336688'),2),face3(tx3(13,70,wing),[-7,-35,16],[6,-35,16],[-7,35,16],3,1),face3(tx3(9,26,wing),[-32,-13,15],[-23,-13,15],[-32,13,15],3,1),face3(tx3(12,15,(g,w,h)=>{R(g,0,0,w,h,c);R(g,0,4,w,3,'#cc2222')},0,(g,w,h)=>{for(let y=0;y<h;y++)g.clearRect(6+(y/h)*6,y,w,1)}),[-33,0,30],[-21,0,30],[-33,0,15],4,1)];
   for(const y of[-22,-12,12,22])fs.push(...boxF(1,11,y-2,y+2,12,16,flat(d,c,'#222'),2),face3(tx3(2,16,(g,w,h)=>R(g,0,0,w,h,'#99a')),[11.5,y-1,22],[11.5,y+1,22],[11.5,y-1,6],3,1))}
 if(k=='tank'){const col=(g,w,h,i)=>{R(g,0,0,w,h,'#c9c4b2');R(g,0,0,w,1,'#eeeadb');R(g,0,h-6,w,3,'#cc3322');if(i==0)R(g,1,0,2,h,'#7a7566')};fs=[...drumF(12,0,20,col,(g,w,h)=>{R(g,0,0,w,h,'#b9b4a2');R(g,w/2-3,h/2-3,6,6,'#8a8574');R(g,2,h/2,w-4,1,'#dcd7c6')},12)]}
 if(k=='ctl'){const wal=(g,w,h,s)=>{R(g,0,0,w,h,s=='r'?'#7c7a70':'#a5a294');for(let i=0;i<w*h/22;i++)R(g,r()*w,r()*h,3,1,'#949183');for(let y=9;y<h;y+=12)R(g,0,y,w,1,'#7f7c6e');if(s=='f'){R(g,w/2-3,h-9,7,9,'#443322');for(let y=6;y<h-14;y+=12)R(g,w/2-3,y,6,5,'#223344')}},gl=(g,w,h,s)=>{if(s=='r'){R(g,0,0,w,h,'#5c5a52');R(g,2,2,w-4,h-4,'#74726a');return}R(g,0,0,w,h,'#8a8778');R(g,0,3,w,h-6,'#2f6f8f');R(g,0,3,w,2,'#9fdcf0');for(let x=0;x<w;x+=6)R(g,x,3,1,h-6,'#55534a')};
   fs=[...boxF(-10,10,-20,0,0,42,wal,1),...boxF(-15,15,-25,4,42,55,gl,2),...boxF(-1,1,-12,-10,55,70,flat('#889','#aab','#556'),3)]}
 if(k=='booth')fs=[...boxF(-9,9,-14,0,0,17,(g,w,h,s)=>{R(g,0,0,w,h,s=='r'?'#8d8a7c':'#b3ae9c');if(s=='r')return;R(g,2,3,w-4,6,'#24506a');R(g,2,3,w-4,1,'#8fd0e8');for(let x=0;x<w;x+=6)R(g,x,h-4,3,3,'#cc2222')},1),...boxF(-11,11,-16,2,17,20,flat('#5c5a50','#8a8778','#3f3e38'),2)];
 if(k=='cart')fs=[...boxF(-8,-5,-4,4,0,3,flat('#222','#444','#111'),0),...boxF(5,8,-4,4,0,3,flat('#222','#444','#111'),0),...boxF(-10,10,-5,5,3,11,(g,w,h,s)=>{R(g,0,0,w,h,s=='r'?'#3a3430':'#6b6f78');R(g,0,0,w,1,'#9aa0aa');if(s=='r')for(let i=0;i<30;i++)R(g,1+r()*(w-3),1+r()*(h-3),3,2,['#8a7a66','#5a5049','#c9a24a'][i%3]);else for(let x=2;x<w;x+=5)R(g,x,1,1,h-1,'#4a4e57')},1)];
 return mdl[k]=fs}
// obrazek z góry dla danego obrotu i zadarcia, zapamiętany
const cabs={};
const cabOf=(k,a=0,up=0)=>{const i=((Math.round(a/6.2832*32)%32)+32)%32,u=Math.round(up*20),key=k+i+'_'+u;return cabs[key]||(cabs[key]=cab(turnF(model(k),i/32*6.2832,u/20)))};
