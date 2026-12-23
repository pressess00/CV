// Trzeci wymiar na tej samej mapie: kamera schodzi z góry za dżipa, za śmigłowiec, na wieżę albo nad rzekę.
// S.v3.k=0 to dokładnie widok z góry, k=1 to widok docelowy, więc przejście nie ma cięcia.
const [pc,pg]=mk(320,200),pimg=pg.createImageData(320,200),ppx=new Uint32Array(pimg.data.buffer);
const [qc,qg]=mk(320,200),qimg=qg.createImageData(320,200),qpx=new Uint32Array(qimg.data.buffer);
const [sc,sg]=mk(160,140),MAINX=X;
const c32=h=>{if(h.length==4)h='#'+[...h.slice(1)].map(c=>c+c).join('');const n=parseInt(h.slice(1),16);return(0xff000000|(n&255)<<16|(n&0xff00)|n>>16)>>>0};
const ang=a=>Math.atan2(Math.sin(a),Math.cos(a));
let C3=null,FAR3=640; // z góry nie ma mgły ani końca świata
const pref=()=>G.pv||(G.pv={jeep:calm?0:1,fly:calm?0:1});
function toggle3(){if(!G||!M)return;const p=pref(),k=S.mode=='fly'?'fly':S.ride?'jeep':'';if(!k)return say('Widok zmienisz w dżipie i w locie.',90);p[k]=p[k]?0:1;say(p[k]?'Widok zza pleców.':'Widok z góry.',70);save()}
function want3(){if(S.mode=='emb')return S.emb;if(S.mode=='top'&&S.tower)return'tower';if(S.mode=='top'&&S.ride&&pref().jeep)return'jeep';if(S.mode=='fly'&&!S.fly.down&&pref().fly&&S.tick>50)return'fly';return''}
const chase=()=>!!S.v3&&S.v3.k>.6&&(S.v3.kind=='jeep'&&!!S.ride||S.v3.kind=='fly'&&S.mode=='fly');
const head3=w=>w=='jeep'?S.ride.a:w=='fly'?S.fly.a:w=='tower'?S.tower.yaw:w=='cave'?-1.5708:0;
function v3Tick(){const v=S.v3||(S.v3={k:0,kind:'',yaw:0,eye:null}),w=want3(),st=calm?1:1/46;if(w&&!v.kind){v.kind=w;v.yaw=head3(w)}
 const on=w&&w==v.kind;v.k=clamp(v.k+(on?st:-st),0,1);if(on)v.yaw+=ang(head3(w)-v.yaw)*(w=='tower'?1:w=='fly'?.09:.11);if(v.k<=0){v.kind='';v.eye=null;C3=null}else cam3()}
function eye3(v){const c=Math.cos(v.yaw),s=Math.sin(v.yaw);
 if(v.kind=='jeep'&&S.ride)v.eye=S.ride.tk?{x:S.ride.x+c*26,y:S.ride.y+s*26,z:20,yaw:v.yaw,p:.31,dist:124,f:200}:{x:S.ride.x+c*20,y:S.ride.y+s*20,z:12,yaw:v.yaw,p:.265,dist:106,f:200};
 if(v.kind=='fly'&&S.fly)v.eye={x:S.fly.x+c*26,y:S.fly.y+s*26,z:ALT*S.h-10,yaw:v.yaw,p:.295,dist:128,f:200};
 if(v.kind=='tower'&&S.tower){const t=S.tower;const a=t.yaw+t.sx,p=t.p+t.sy,d=60*Math.cos(p);v.eye={x:M.wt.x+Math.cos(a)*d,y:M.wt.y+Math.sin(a)*d,z:EYE-60*Math.sin(p),yaw:a,p,dist:60,f:t.f}}
 if(v.kind=='boat'&&M.boat)v.eye={x:M.rx+30,y:M.boat.y,z:12,yaw:0,p:.13,dist:110,f:200};
 if(v.kind=='cave'&&M.cave)v.eye={x:M.cave.x,y:M.cave.y,z:9,yaw:-1.5708,p:.05,dist:Math.max(13,74-(S.emt||0)*1.1),f:200};
 return v.eye||{x:S.cam.x+160,y:S.cam.y+100,z:0,yaw:-1.5708,p:1.5708,dist:900,f:900}}
const ALT=52, EYE=104, VIEW={fly:1000,tower:900};
// zejście w inny świat: kamera najpierw siada nisko, potem wjeżdża
function embTick(){S.men.forEach(m=>m.mv=0);if(!S.v3||S.v3.kind!=S.emb||S.v3.k<1)return;if(S.emb=='cave'){S.who.mv=0;if(++S.emt>58||calm)caveStart()}else if(++S.emt>14||calm)boatStart()}
function cam3(){if(S.mode=='jump')return jumpCam();const v=S.v3,k=ease(v.k),z0=zoom(),e=eye3(v),mix=(a,b)=>Math.exp(lerp(Math.log(a),Math.log(b),k));
 const yaw=-1.5708+ang(e.yaw+1.5708)*k,p=lerp(1.5708,e.p,k),f=mix(900,e.f),dist=mix(900/z0,e.dist),cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(p),sp=Math.sin(p);
 const F=[cy*cp,sy*cp,-sp],U=[cy*sp,sy*sp,cp],Q=[-sy,cy],x=lerp(S.cam.x+160/z0,e.x,k)-F[0]*dist,y=lerp(S.cam.y+100/z0,e.y,k)-F[1]*dist,z=e.z*k-F[2]*dist;
 FAR3=k>.55?VIEW[v.kind]||640:1e5;return C3={k,yaw,p,f,F,U,Q,x,y,z,uz:lerp(1,cp,k),cy,sy}}
// punkt świata w układzie kamery: [w prawo, w górę, w głąb]
const c3=(x,y,z)=>{const c=C3,a=x-c.x,b=y-c.y;return[a*c.Q[0]+b*c.Q[1],a*c.U[0]+b*c.U[1]-c.z*c.U[2]+z*c.uz,a*c.F[0]+b*c.F[1]+(z*c.k-c.z)*c.F[2]]};
const proj=(x,y,z=0)=>{const q=c3(x,y,z),s=C3.f/Math.max(q[2],.01);return{x:160+q[0]*s,y:100-q[1]*s,s,d:q[2],r:q[0]}};
// co jest pod kursorem: wróg, a jak nie, to ziemia
function under3(mx,my){for(const e of targets()){const q=proj(e.x,e.y,0);if(q.d>12&&q.d<FAR3&&Math.abs(q.x-mx)<Math.max(5,9*q.s)&&my<q.y+3&&my>q.y-17*q.s-3)return{x:e.x,y:e.y-6}}return ground3(mx,my)}
function ground3(mx,my){const c=C3,v=(100-my)/c.f,h=(mx-160)/c.f,dz=c.F[2]+c.U[2]*v,t=dz<-.02?Math.min(460,-c.z/dz):460;return{x:clamp(c.x+t*(c.F[0]+c.U[0]*v+c.Q[0]*h),4,MW-4),y:clamp(c.y+t*(c.F[1]+c.U[1]*v+c.Q[1]*h),20,MH-4)}}
// znacznik nad celem, wspólny dla obu widoków
function mark(o,h,c){if(!C3)return arrow(PX(o.x),PY(o.y)-h,c);const q=proj(o.x,o.y,h);if(q.d<16)return arrow(q.r>0?400:-90,130,c);arrow(q.x,clamp(q.y,20,150),c)}

// mapa w czterech rozdzielczościach, żeby daleka ziemia nie migotała
const half=(a,b)=>((a&0xfefefefe)>>>1)+((b&0xfefefefe)>>>1),mipCut=(p,q,x0,y0,x1,y1)=>{for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const i=y*2*p.w+x*2;q.d[y*q.w+x]=(half(half(p.d[i],p.d[i+1])>>>0,half(p.d[i+p.w],p.d[i+p.w+1])>>>0)|0xff000000)>>>0}};
function mips(){if(M.mip)return M.mip;const L=[{w:MW,h:MH,d:new Uint32Array(M.ground.getContext('2d').getImageData(0,0,MW,MH).data.buffer)}];for(let l=1;l<4;l++){const p=L[l-1],w=p.w>>1,h=p.h>>1,q={w,h,d:new Uint32Array(w*h)};mipCut(p,q,0,0,w,h);L.push(q)}return M.mip=L}
// lej po wybuchu zmienia tylko swój kawałek mapy
function mipFix(x,y,rx,ry){const L=M.mip;if(!L)return;const x0=clamp(x-rx>>3,0,MW>>3)*8,y0=clamp(y-ry>>3,0,MH>>3)*8,x1=clamp((x+rx>>3)+1,0,MW>>3)*8,y1=clamp((y+ry>>3)+1,0,MH>>3)*8,w=x1-x0,h=y1-y0;if(w<=0||h<=0)return;const d=new Uint32Array(M.ground.getContext('2d').getImageData(x0,y0,w,h).data.buffer);for(let j=0;j<h;j++)L[0].d.set(d.subarray(j*w,j*w+w),(y0+j)*MW+x0);for(let l=1;l<4;l++)mipCut(L[l-1],L[l],x0>>l,y0>>l,x1>>l,y1>>l)}
// pas dalekiego lasu na styku ziemi i nieba
function groundPaint(){const c=C3,L=mips(),B=BI[M.biome],far=c32(haze()),w1=c32(wat(M.biome)[3]),w2=c32(wat(M.biome)[5]),tk=S.tick>>3;
 for(let y=0;y<200;y++){const v=(99.5-y)/c.f,dz=c.F[2]+c.U[2]*v,row=y*320;if(dz>-.0005){ppx.fill(0,row,row+320);continue}const t=-c.z/dz;if(t>FAR3){ppx.fill(far,row,row+320);continue}
  const st=t/c.f,l=st<.9?0:st<1.7?1:st<3?2:3,T=L[l],q=1/(1<<l),fog=FAR3<1e4&&t>FAR3*FOG0?(t-FAR3*FOG0)/(FAR3*(1-FOG0))*16:0;let x0=(c.x+t*(c.F[0]+c.U[0]*v)-c.Q[0]*st*159.5)*q,y0=(c.y+t*(c.F[1]+c.U[1]*v)-c.Q[1]*st*159.5)*q;const dx=c.Q[0]*st*q,dy=c.Q[1]*st*q;
  for(let x=0;x<320;x++,x0+=dx,y0+=dy){if(fog&&BAY[(y&3)*4+(x&3)]<fog){ppx[row+x]=far;continue}let a=Math.floor(x0),b=Math.floor(y0);if(a<0||a>=T.w)a=fold(a,T.w);if(b<0||b>=T.h)b=fold(b,T.h);let p=T.d[b*T.w+a];if(p===w1&&!l&&((a*7+b*13+tk*5)&31)<2)p=w2;ppx[row+x]=p}}
 pg.putImageData(pimg,0,0);X.drawImage(pc,0,0)}
// ściana lub dach: dokładne teksturowanie czworokąta
const cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
let qb=null;
function quad3(T,p0,p1,p2){const O=c3(...p0),a=c3(...p1),b=c3(...p2),E=a.map((v,i)=>v-O[i]),D=b.map((v,i)=>v-O[i]),N=cr(E,D),on=O[0]*N[0]+O[1]*N[1]+O[2]*N[2];if(on>=0)return 1;
 const A=cr(D,O),B=cr(O,E),f=C3.f,cs=[O,a,b,a.map((v,i)=>v+D[i])];let x0=0,x1=320,y0=0,y1=200;if(cs.every(c=>c[2]>8)){const xs=cs.map(c=>160+c[0]*f/c[2]),ys=cs.map(c=>100-c[1]*f/c[2]);x0=clamp(Math.floor(Math.min(...xs)),0,320);x1=clamp(Math.ceil(Math.max(...xs))+1,0,320);y0=clamp(Math.floor(Math.min(...ys)),0,200);y1=clamp(Math.ceil(Math.max(...ys))+1,0,200)}else if(cs.every(c=>c[2]<8))return;
 if(x1<=x0||y1<=y0)return;qb=qb?[Math.min(qb[0],x0),Math.min(qb[1],y0),Math.max(qb[2],x1),Math.max(qb[3],y1)]:[x0,y0,x1,y1];const h0=(x0-159.5)/f,dn=N[0]/f,da=A[0]/f,db=B[0]/f;
 for(let y=y0;y<y1;y++){const v=(99.5-y)/f;let n=h0*N[0]+v*N[1]+N[2],u=h0*A[0]+v*A[1]+A[2],w=h0*B[0]+v*B[1]+B[2];for(let x=x0;x<x1;x++,n+=dn,u+=da,w+=db){const t=on/n;if(!(t>8)||t>FAR3)continue;const i=u/n,j=w/n;if(i<0||i>=1||j<0||j>=1)continue;if(FAR3<1e4&&BAY[(y&3)*4+(x&3)]<(t-FAR3*FOG0)/(FAR3*(1-FOG0))*16)continue;const e=T.d[(j*T.h|0)*T.w+(i*T.w|0)];if(e>>>24>127)qpx[y*320+x]=e}}}
const tex=(im,sx,sy,sw,sh,w,h,dim)=>{const[c,g]=mk(w,h);g.imageSmoothingEnabled=true;g.drawImage(im,sx,sy,sw,sh,0,0,w,h);if(dim)R(g,0,0,w,h,`rgba(0,0,24,${dim})`);return{w,h,d:new Uint32Array(g.getImageData(0,0,w,h).data.buffer)}};
function box3(b){const t=b.tx||(b.tx={f:tex(b.wall,0,0,288,160,144,80),s:tex(b.wall,0,0,118,160,64,80,.22),n:tex(b.wall,0,0,118,160,96,80,.4),r:tex(b.roof,0,0,96,56,96,56),x:tex(b.roof,0,0,96,56,48,28,.6)});
 const x0=b.x,x1=b.x+BW,y1=b.base,y0=b.base-BD,h=b.ruin?8:BF,T=b.ruin?{f:t.x,s:t.x,n:t.x,r:t.x}:t;if(!sprOn)qb=null;
 quad3(T.f,[x0,y1,h],[x1,y1,h],[x0,y1,0]);quad3(T.n,[x1,y0,h],[x0,y0,h],[x1,y0,0]);quad3(T.s,[x1,y1,h],[x1,y0,h],[x1,y1,0]);quad3(T.s,[x0,y0,h],[x0,y1,h],[x0,y0,0]);quad3(T.r,[x0,y0,h],[x1,y0,h],[x0,y1,h]);
 flush3()}
// Las to setki obrazków na klatkę. W perspektywie wszystkie trafiają najpierw do jednej warstwy w pamięci (qpx), a na ekran idą raz
let sprOn=false,sprA=1;const sprK=new Map(),sprI=new WeakMap();
// obrazek przycięty do tego, co w nim widać
function sprCut(d,w,h){let x0=w,y0=h,x1=0,y1=0;for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++)if(d[i]>>>24){if(x<x0)x0=x;if(x>=x1)x1=x+1;if(y<y0)y0=y;y1=y+1}return{d,w,h,x0,y0,x1,y1}}
const sprOf=im=>{let t=sprI.get(im);if(!t){t=sprCut(new Uint32Array(im.getContext('2d',SOFT).getImageData(0,0,im.width,im.height).data.buffer),im.width,im.height);sprI.set(im,t)}return t};
const sprX=new Int32Array(320);
function spr3(T,x,y,w,h){const kx=T.w/w,ky=T.h/h,xa=Math.max(0,x,x+Math.floor(T.x0/kx)),xb=Math.min(320,x+w,x+Math.ceil(T.x1/kx)),ya=Math.max(0,y,y+Math.floor(T.y0/ky)),yb=Math.min(200,y+h,y+Math.ceil(T.y1/ky));if(xa>=xb||ya>=yb)return;if(qb){if(xa<qb[0])qb[0]=xa;if(ya<qb[1])qb[1]=ya;if(xb>qb[2])qb[2]=xb;if(yb>qb[3])qb[3]=yb}else qb=[xa,ya,xb,yb];
 const D=T.d,A=sprA;for(let i=xa;i<xb;i++)sprX[i]=(i+.5-x)*kx;for(let j=ya;j<yb;j++){const r=((j+.5-y)*ky|0)*T.w,o=j*320;for(let i=xa;i<xb;i++){const c=D[r+sprX[i]],q=c>>>24;if(!q)continue;const a=q*A;if(a>254.5){qpx[o+i]=c;continue}const e=qpx[o+i],g=e>>>24;if(!g){qpx[o+i]=(c&0xffffff|Math.round(a)<<24)>>>0;continue}
  const s=a/255,t=g/255*(1-s),n=s+t,u=s/n,v=t/n;qpx[o+i]=(Math.round(n*255)<<24|Math.round((c>>16&255)*u+(e>>16&255)*v)<<16|Math.round((c>>8&255)*u+(e>>8&255)*v)<<8|Math.round((c&255)*u+(e&255)*v))>>>0}}}
// obrazek stojący na ziemi, rysowany raz w skali 1 i powiększany bez wygładzania; key: ten sam klucz to ten sam obrazek
function blit(f,w,h,x,y,s,key){const W=w||156,H=h||112,ax=W>>1,b=H+24,put=T=>spr3(T,Math.round(x-ax*s),Math.round(y-H*s),Math.max(1,Math.round(W*s)),Math.max(1,Math.round(b*s)));if(sprOn&&key){const T=sprK.get(key);if(T)return put(T)}
 sg.setTransform(1,0,0,1,0,0);sg.clearRect(0,0,W,b);sg.translate(ax,H);X=sg;try{f(0,0)}finally{X=MAINX}if(sprOn){const T=sprCut(new Uint32Array(sg.getImageData(0,0,W,b).data.buffer),W,b);if(key){if(sprK.size>300)sprK.clear();sprK.set(key,T)}return put(T)}X.drawImage(sc,0,0,W,b,Math.round(x-ax*s),Math.round(y-H*s),Math.max(1,Math.round(W*s)),Math.max(1,Math.round(b*s)))}
// żołnierz z bliska: przodem, tyłem albo bokiem
function close3(x,y,m,c,rx,ry){if(Math.abs(rx)>.75)return big(X,x,y,rx>0?1:-1,m.mv?'run':'stand',(m.ph||0)*.16,c,false);const f=m.mv?((m.ph/5|0)%2):-1;R(X,x-7,y-1,15,2,'rgba(0,20,0,.4)');
 for(const[i,a]of[[0,-4],[1,1]]){const u=f==i?2:0;R(X,x+a,y-10,4,10-u,i?c.b:c.d);R(X,x+a,y-2-u,4,2,'#221810')}R(X,x-5,y-19,11,10,c.b);R(X,x-5,y-19,3,8,c.l);R(X,x-5,y-10,11,1,'#221810');R(X,x-7,y-18,2,7,c.d);R(X,x+6,y-18,2,7,c.d);
 R(X,x-2,y-24,6,5,ry>0?c.s:c.d);R(X,x-4,y-27,10,4,c.h);R(X,x-3,y-27,4,1,c.l);if(ry>0){R(X,x-1,y-22,1,1,'#221');R(X,x+2,y-22,1,1,'#221');R(X,x-4,y-15,9,2,'#111122');R(X,x+4,y-16,3,3,'#334')}else{R(X,x-3,y-18,7,7,'#665533');R(X,x-3,y-18,7,2,'#887755')}}
function jeepBack(x,y,turn,men){const b=Math.round(turn*3);R(X,x-33,y-3,66,6,'rgba(0,20,0,.45)');for(const w of[-30,20]){R(X,x+w,y-13,11,14,'#1a1a1a');R(X,x+w+2,y-11,7,10,'#333')}R(X,x-25,y-20,50,14,'#667744');R(X,x-25,y-20,50,3,'#99aa66');R(X,x-25,y-8,50,3,'#445522');R(X,x-22,y-15,6,4,'#cc2222');R(X,x+16,y-15,6,4,'#cc2222');
 circle('#1a1a1a',x+b,y-13,8,12);circle('#556',x+b,y-13,4,10);R(X,x-23+b,y-37,2,17,'#445522');R(X,x+21+b,y-37,2,17,'#445522');R(X,x-23+b,y-38,46,2,'#667744');
 men.slice(0,3).forEach((m,i)=>{const c=look(m.n),a=x+[-13,10,-1][i]+b,u=i==2?-6:0;R(X,a-4,y-28+u,9,9,c.b);R(X,a-4,y-28+u,2,8,c.l);R(X,a-3,y-33+u,7,5,c.d);R(X,a-4,y-36+u,9,4,c.h);R(X,a-3,y-36+u,4,1,c.l)})
 const q=S.ride?ang((S.ride.ga??S.ride.a)-C3.yaw):0,gx=Math.sin(q)*22,gy=-Math.cos(q)*8;R(X,x-3+b,y-42,7,6,'#334455');limb(X,x+b,y-40,x+b+gx,y-41+gy,3,'#111')}
// śmigłowiec z góry w skali; środek obrazka wypada w punkcie q
const heliAt=(a,q,s)=>blit(()=>heliSprite(X,0,-26,a,0,S.tick*.8,false),80,64,q.x,q.y+26*s-6,s);
function heliBack(x,y,bank,t){const k=Math.round(bank*5);circle('#3d4a22',x,y-14,15,14);circle('#556633',x-1,y-16,13,14);R(X,x-10,y-25,19,5,'#889955');R(X,x-16,y-3,3,3,'#222');limb(X,x-10,y-4,x-17,y+4,2,'#222');limb(X,x+9,y-4,x+16,y+4,2,'#222');R(X,x-21,y+4,10,2,'#111');R(X,x+12,y+4,10,2,'#111');
 poly('#445522',[x-4,y-18,x+4,y-18,x+7+k,y-1,x-7+k,y-1]);R(X,x-1+k,y-15,3,15,'#667744');const a=t*1.3,c=Math.cos(a)*9,s=Math.sin(a)*9;limb(X,x+k-c,y-6-s,x+k+c,y-6+s,2,'#ccd');R(X,x-1,y-33,3,8,'#333');const w=Math.abs(Math.cos(t*.9))*52+8;limb(X,x-w,y-33+k,x+w,y-33-k,2,'#99aabb');R(X,x-52,y-33,104,1,'rgba(200,210,230,.25)')}
function world3(){const c=cam3(),v=S.v3,list=[];X.fillStyle='#000022';X.fillRect(0,0,320,200);sky3();groundPaint();farBand();puddles();for(const o of M.deco)if(o.k=='rl'){const q=proj(o.x,o.y,2);if(q.d>16&&q.d<FAR3)R(X,q.x,q.y,Math.max(1,1.6*q.s),Math.max(1,1.6*q.s),dark()>.05||S.W&&S.W.grey>.6?((S.tick>>3)+o.x)%9<2?'#ffffff':'#88ccff':'#99a')}
 const flat=(o,w,h,f,im,key)=>{const q=proj(o.x,o.y,o.z||0);if(q.d<(v.kind=='jeep'&&c.k>.5&&h>30?74:16)||q.d>FAR3-20||q.x<-90*q.s||q.x>320+90*q.s||q.y<-40||q.y-120*q.s>200)return;list.push({d:q.d,b:1,f(){im?spr3(sprOf(im),Math.round(q.x-18*q.s),Math.round(q.y-42*q.s),Math.ceil(36*q.s),Math.ceil(42*q.s)):blit(f,w,h,q.x,q.y,q.s,key)}})};
 const man=(m,col)=>{if(m.inv%6>3)return;const rx=m.dx*c.Q[0]+m.dy*c.Q[1],ry=-(m.dx*c.cy+m.dy*c.sy),q=proj(m.x,m.y);if(q.d<14||q.d>FAR3-20||q.x<-30||q.x>350)return;list.push({d:q.d,b:1,f(){blit(()=>close3(0,0,m,col,rx,ry),46,34,q.x,q.y,q.s*.52)}})};
 scene(flat,man);for(const b of M.bs){const q=c3(b.x+48,b.base-28,0);if(q[2]>-60&&q[2]<FAR3)list.push({d:q[2],s:1,b:1,f(){b.kind=='hangar'?hangar3(b):box3(b)}})}
 for(const o of M.props){const q=c3(o.x,o.y,o.z);if(q[2]>-30&&q[2]<FAR3-20)list.push({d:q[2],f(){prop3(o,q)}})}if(M.cave){const q=c3(M.cave.x,M.cave.y-30,0);if(q[2]>-80&&q[2]<FAR3)list.push({d:q[2],s:1,f(){cave3(M.cave)}})}
 for(const o of M.corpses||[])flat(o,40,18,()=>body(0,0,o));
 if(S.ride){const q=proj(S.ride.x,S.ride.y);list.push({d:q.d,b:1,f(){S.ride.tk?v.k>.45?blit(()=>tankOwn(0,0,S.ride,true,1.3),160,108,q.x,q.y,q.s*TPX/1.3):blit(()=>tankOwn(0,0,S.ride,true),0,0,q.x,q.y,q.s):v.k>.45?blit(()=>jeepBack(0,0,ang(S.ride.a-v.yaw),alive()),90,56,q.x,q.y,q.s*.42):blit(()=>jeepSprite(0,0,S.ride,true),0,0,q.x,q.y,q.s)}})}
 if(S.fly){const f=S.fly,g=proj(f.x,f.y,0),q=proj(f.x,f.y,ALT*S.h);const w=18*g.s;for(let i=-3;i<4;i++){const h=Math.sqrt(1-i*i/16)*w;R(X,g.x-h,g.y+i*w*.07,h*2,Math.ceil(w*.07),'rgba(0,20,0,.35)')}list.push({d:q.d,b:1,f(){v.k>.45?blit(()=>heliBack(0,0,clamp(ang(f.a-v.yaw)*2,-1.5,1.5),S.tick),130,60,q.x,q.y,q.s*.55):heliAt(f.a-c.yaw-1.5708,q,lerp(1,q.s*.75,v.k/.45))}})}
 const p=mate();if(p&&p.fly){const q=proj(p.fly.x,p.fly.y,ALT);if(q.d>20)list.push({d:q.d,b:1,f(){heliAt(p.fly.a-c.yaw-1.5708,q,q.s*.8)}})}
 list.sort((a,b)=>b.d-a.d);qb=null;for(const o of list){const a=o.s?1:fade3(o.d);if(o.b){sprOn=true;sprA=a}else{sprOn=false;flush3();qb=null;X.globalAlpha=a}o.f();X.globalAlpha=1}sprOn=false;flush3();qb=null;
 for(const e of S.tower&&c.k>.8?targets():[]){const q=proj(e.x,e.y,M.trucks.includes(e)?20:17);if(q.d>20&&q.d<FAR3&&!walled(e))R(X,q.x-1,q.y-3,3,3,S.tick%20<14?'#ff3322':'#ffcc44')}
 for(const t of M.trucks)if(t.lk&&S.tick%6<4)for(let i=30;i<200;i+=10){const q=proj(t.x+Math.cos(t.a)*i,t.y+Math.sin(t.a)*i,9);if(q.d>14)R(X,q.x,q.y,Math.max(1,q.s*.8),Math.max(1,q.s*.8),t.cd<14?'#ffffff':'#ff3322')}
 const dot=(x,y,z,w,col)=>{const q=proj(x,y,z);if(q.d>14)R(X,q.x,q.y,Math.max(1,w*q.s),Math.max(1,w*q.s),col)};
 for(const b of S.sh){const z=b.aa?ALT*(1-b.l/64):S.fly&&b.o?ALT*b.l/34:7;dot(b.x-b.vx*1.3,b.y+6-b.vy*1.3,z,1.5,b.o?'#aa4400':'#880011');const q=proj(b.x,b.y+6,z);if(q.d>14){const w=Math.max(2,1.6*q.s);R(X,q.x-1,q.y-1,w+2,w+2,'#1a0508');R(X,q.x,q.y,w,w,b.o?'#ffee33':'#ff4422')}}
 for(const n of S.nades)dot(n.x,n.y,n.h,2.4,'#223311');for(const e of M.foes)if(e.aim&&S.tick%4<3)for(let i=10;i<170;i+=9)dot(e.x+e.dx*i,e.y+e.dy*i,8,.7,e.cd<17?'#ffffff':'#ff2222');for(const f of S.fx){const y=f.y0??f.y;dot(f.x,y,Math.max(0,y-f.y)+3,1.6,f.c)}
 shimmer();dusk();night3();heatView(e=>{const q=proj(e.x,e.y);return q.d>14&&!walled3(e)?q:null});weather();if(!(v.kind=='tower'&&v.k>.8))lensCut();marks();quirkView();if(!Cine.on&&!(S.tower&&S.tower.f>320)&&!S.raid)minimap();
 for(const f of S.fl){const q=proj(f.x,f.y,20+(50-f.l)*.4);if(q.d>14)ICON[f.k](X,Math.round(q.x)-4,Math.round(q.y)-4)}
 workBar();if(v.kind=='tower'&&v.k>.8)towerView();if(S.jp)jumpers()}
function night3(){const a=Math.round(dark()*12)/12;if(a<=0)return;sh2.clearRect(0,0,320,200);const ls=[];for(const o of M.deco)if(o.k=='lamp'){const q=proj(o.x+5,o.y,16);if(q.d>20&&q.d<420&&q.x>-40&&q.x<360)ls.push([q.x,q.y,Math.min(90,26*q.s)])}if(S.ride)ls.push([160,96,58],[160,150,46]);else if(S.fly)ls.push([160,120,60]);if(M.fire){const q=proj(M.fire.x,M.fire.y,6);if(q.d>10)ls.push([q.x,q.y,Math.min(120,70*q.s)])}for(const m of M.foes){const q=proj(m.x,m.y,7);if(q.d>14&&q.d<300&&(S.tower||m.aim))ls.push([q.x,q.y,Math.max(8,12*q.s)])}
 for(const[add,al]of[[0,a*.5],[14,a*.7]]){R(sh2,0,0,320,200,`rgba(6,0,60,${al})`);ls.forEach(l=>hole(l[0],l[1],l[2]+add));X.drawImage(shade,0,0);sh2.clearRect(0,0,320,200)}}

// --- wieża: strzelanie z pierwszej osoby do tych samych wrogów, którzy chodzą po mapie
function climb(L){const[d,e]=nearest(targets(),L.x,L.y),b=M.bs[0],g=e&&d<600?e:b?{x:b.x+48,y:b.base}:{x:MW,y:M.mid};S.tower={man:L,yaw:(eye.x=160,eye.y=100,MS.dx=MS.dy=0,Math.atan2(g.y-M.wt.y,g.x-M.wt.x)),p:.2,f:200,z:0,cd:20,age:0,tog:0,sx:0,sy:0,kick:0};L.x=M.wt.x;L.y=M.wt.y+3;S.go=null;S.trail=[];sfx.clang();say(tch('Celuj. Lewy przycisk lub Q: luneta. E: zejdź.','Palec celuje. Zmień: luneta. Akcja: zejdź.'),190)}
const cross3=()=>[eye.x,eye.y];
function towerTick(L,press){const t=S.tower;hint('');t.age++;if(t.man!=L||press&&t.age>20){S.tower=null;L.y=M.wt.y+14;K.a=0;return}
 if(hit('q'))t.tog=!t.tog;const z=t.tog||MS.l?1:0;t.z=z;
 const kx=K.r-K.l,ky=K.d-K.u,q=z?.007:.03;t.yaw+=kx*q;t.p+=ky*q*.7;
 const[ta,tp]=eyeTick(t.f,200,z);t.yaw+=ta;t.p+=tp;
 t.p=clamp(t.p,.02,1.1);t.f=lerp(t.f,z?(fitted().sight=='scope'?820:640):200,.18);t.kick*=.86;const w=z?.0035:.001;t.sx=Math.sin(S.tick/31)*w;t.sy=Math.sin(S.tick/19)*w*.7-t.kick;L.dx=Math.cos(t.yaw);L.dy=Math.sin(t.yaw);
 if(t.cd>0)t.cd--;if(t.fl>0)t.fl--;armTick();if((K.f||MS.r)&&t.cd<=0&&S.v3&&S.v3.k>=1&&trigger()){t.cd0=t.cd=Math.max(12,Math.round((has([L],'strzelec')?30:42)*clamp(gun().cd/9,.5,1.1)));S.firing=12;gunNoise(L.x,L.y);t.fl=4;cam3();snipe(L);t.kick=z?.03:.05}}
function snipe(L){const[cx,cy]=cross3();let best=null,bd=1e9;for(const e of targets()){const tr=M.trucks.includes(e),n=M.nests.includes(e),q=proj(e.x,e.y),w=(tr?15:n?11:e.dog?7:4.5)*q.s+1,h=(tr?16:n?11:e.dog?9:14.5)*q.s+1;if(q.d>14&&q.d<bd&&Math.abs(q.x-cx)<w&&cy<q.y+1&&cy>q.y-h&&!walled(e)){best=e;bd=q.d}}
 if(!best){const g=ground3(cx,cy);puff(g.x,g.y,['#ddcc99','#887755'],6,1);S.miss=(S.miss||0)+1;ev('miss');return}
 if(M.trucks.includes(best))hitTruck(best,(best.tank?.5:1.6)*gun().veh);else if(M.nests.includes(best))hitNest(best,gun().dmg);else{const live=best.hp-gun().dmg*1.5>.01;hitFoe(best,gun().dmg*1.5,L);if(live)say('Kamizelka! Jeszcze raz.',60);else if(!S.won)say('Trafiony. '+Math.round(bd*.8)+' metrów.',70)}}
// budynek zasłania tor pocisku z wieży
const walled=e=>{for(let i=1;i<40;i++){const q=i/40,x=lerp(M.wt.x,e.x,q),y=lerp(M.wt.y,e.y,q),z=lerp(EYE,7,q);if(z<CAVE.h&&inCave(x,y,-4))return true;if(z<BF&&M.bs.some(b=>!b.ruin&&x>b.x&&x<b.x+BW&&y>b.base-BD&&y<b.base))return true}return false};
const walled3=e=>!!S.tower&&walled(e);
function towerView(){const t=S.tower;if(!t)return;const zoomed=t.f>420;if(zoomed){sh2.clearRect(0,0,320,200);R(sh2,0,0,320,200,'#000008');for(let j=-92;j<92;j++){const w=Math.sqrt(92*92-j*j);sh2.clearRect(160-w,100+j,w*2,1)}X.drawImage(shade,0,0);lensCut();
  R(X,68,100,82,1,'#001');R(X,171,100,82,1,'#001');R(X,160,8,1,82,'#001');R(X,160,111,1,82,'#001');for(let i=1;i<5;i++){R(X,160+i*18,97,1,7,'#001');R(X,160-i*18,97,1,7,'#001');R(X,157,100+i*18,7,1,'#001')}R(X,159,99,3,3,t.cd>0?'#882222':'#ff3322');return}
 for(let i=0;i<9;i++){const x=i*40-(i%2)*6;R(X,x,184,38,16,'#aa9966');R(X,x,184,38,3,'#ccbb88');R(X,x+36,186,2,14,'#776644')}for(const x of[14,300]){R(X,x,0,7,186,'#553311');R(X,x,0,2,186,'#885533')}R(X,0,0,320,9,'#443011');R(X,0,8,320,2,'#885533');
 const[cx,cy]=cross3(),dx=(cx-160)*.16,k=t.kick*200;drawHands(t.man.n,0,clamp(k/9,0,1),t.fl||0,dx*1.6,(cy-100)*.1+reloadDip(),'tower');lensCut();ammoBar(266,190);eyeCross();if(t.cd>0)R(X,150,176,Math.round(20*t.cd/(t.cd0||42)),2,'#ffcc44')}
function towerSprite(x,y){R(X,x-13,y-1,28,4,'rgba(0,20,0,.4)');for(const a of[-12,9])R(X,x+a,y-42,3,42,'#664422');limb(X,x-11,y-4,x+9,y-34,1,'#885533');limb(X,x+9,y-4,x-11,y-34,1,'#885533');R(X,x-1,y-40,1,40,'#aa7744');for(let i=4;i<40;i+=5)R(X,x-3,y-i,6,1,'#aa7744');R(X,x-15,y-50,30,10,'#885533');R(X,x-15,y-50,30,2,'#bb8855');R(X,x-13,y-62,2,12,'#664422');R(X,x+11,y-62,2,12,'#664422');for(let i=0;i<8;i++)R(X,x-17+i*2,y-62-i,34-i*4,1,i%2?'#667744':'#889955')}
// ciężarówka i kurier z tyłu albo z przodu
function truckBack(x,y,o,front){R(X,x-13,y-1,27,4,'rgba(0,20,0,.4)');for(const w of[-11,6])R(X,x+w,y-4,6,6,'#1a1a1a');const c=o.cour?['#334466','#5577aa','#223355']:['#667744','#889955','#4d5a30'];R(X,x-11,y-(o.cour?13:19),23,o.cour?11:16,c[0]);R(X,x-11,y-(o.cour?13:19),23,2,c[1]);if(front||o.cour)R(X,x-8,y-(o.cour?18:16),17,6,'#99ccee');else{R(X,x-8,y-15,17,10,c[2]);R(X,x,y-15,1,10,c[0])}R(X,x-10,y-6,4,2,front?'#ffee88':'#dd2222');R(X,x+7,y-6,4,2,front?'#ffee88':'#dd2222')}
function courierCar(x,y,o){const f=o.d>0?1:-1,q=(a,b,w,h,c)=>R(X,f>0?x+a:x-a-w,y+b,w,h,c);R(X,x-15,y-1,32,4,'rgba(0,20,0,.4)');q(-15,-9,31,8,'#334466');q(-15,-9,31,2,'#5577aa');q(-9,-15,15,7,'#223355');q(-7,-14,5,5,'#99ccee');q(0,-14,5,5,'#99ccee');q(14,-7,2,2,'#ffee88');for(const w of[-12,7])q(w,-3,6,5,'#1a1a1a')}
function truckAny(x,y,o){if(o.tank)return tankSprite(x,y,o);if(C3&&Math.abs(C3.cy)>.72&&C3.k>.5)return truckBack(x,y,o,o.d*C3.cy<0);(o.cour?courierCar:truck)(x,y,o)}
