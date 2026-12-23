// Prawdziwe bryły w pikselach: 320x200, jedna ściana to jeden odcień, a obraz ma 32 barwy i ich półcienie, jak w trybie EHB Amigi.
// Jednostka to centymetr. x: w prawo (u broni: lufa), y: w głąb, z: w górę. Ściany idą przeciwnie do zegara, patrząc z zewnątrz.
const hx=h=>{if(h.length==4)h='#'+[...h.slice(1)].map(c=>c+c).join('');const n=parseInt(h.slice(1),16);return[n>>16,n>>8&255,n&255]};
const va=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],vs=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],vk=(a,k)=>[a[0]*k,a[1]*k,a[2]*k],vd=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],vn=a=>{const l=hyp(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]},vl=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];
// materiał: kolor, połysk sp o ostrości gl, em świeci sam, al przezroczystość rastrem 0-16, tx faktura {w,h,d} w skali k
const mat=(c,o)=>({c:typeof c=='string'?hx(c):c,sp:0,gl:14,em:0,al:16,tx:null,k:1,...o});
// macierz: osie X, Y, Z i początek
const m3t=(x,y,z)=>[1,0,0,0,1,0,0,0,1,x,y,z],m3s=(a,b=a,c=a)=>[a,0,0,0,b,0,0,0,c,0,0,0],m3x=a=>{const c=Math.cos(a),s=Math.sin(a);return[1,0,0,0,c,s,0,-s,c,0,0,0]},m3y=a=>{const c=Math.cos(a),s=Math.sin(a);return[c,0,-s,0,1,0,s,0,c,0,0,0]},m3z=a=>{const c=Math.cos(a),s=Math.sin(a);return[c,s,0,-s,c,0,0,0,1,0,0,0]};
const m3p=(M,p)=>[M[0]*p[0]+M[3]*p[1]+M[6]*p[2]+M[9],M[1]*p[0]+M[4]*p[1]+M[7]*p[2]+M[10],M[2]*p[0]+M[5]*p[1]+M[8]*p[2]+M[11]];
const m3m=(...l)=>l.reduce((A,B)=>{const o=[];for(let c=0;c<4;c++)for(let r=0;r<3;r++)o.push(A[r]*B[c*3]+A[3+r]*B[c*3+1]+A[6+r]*B[c*3+2]+(c==3?A[9+r]:0));return o});
// kość od A do B: lokalne z biegnie wzdłuż, y patrzy w stronę hint, k skaluje długość
const m3b=(A,B,hint,k=1)=>{const z=vn(vs(B,A)),x=vn(cr(hint,z)),y=cr(z,x);return[...x,...y,...vk(z,k),...A]};

// --- klocki: każdy zwraca listę ścian {p:punkty, m:materiał}
const quad=(a,b,c,d,m)=>({p:[a,b,c,d],m});
// pudełko; t zwęża górę: [dx,dy] do środka z każdej strony
function pbox(x0,x1,y0,y1,z0,z1,m,t=[0,0]){const[a,b]=t,A=[x0,y0,z0],B=[x1,y0,z0],C=[x1,y1,z0],D=[x0,y1,z0],E=[x0+a,y0+b,z1],F=[x1-a,y0+b,z1],G1=[x1-a,y1-b,z1],H=[x0+a,y1-b,z1];
 return[quad(A,B,F,E,m),quad(B,C,G1,F,m),quad(C,D,H,G1,m),quad(D,A,E,H,m),quad(E,F,G1,H,m),quad(D,C,B,A,m)]}
// powłoka z pierścieni o tej samej liczbie punktów; pierścienie idą przeciwnie do zegara, patrząc od strony ostatniego
function loft(rs,m,c0=1,c1=1){const o=[],n=rs[0].length;for(let i=0;i+1<rs.length;i++)for(let j=0;j<n;j++){const k=(j+1)%n;o.push(quad(rs[i][j],rs[i][k],rs[i+1][k],rs[i+1][j],Array.isArray(m)?m[i]:m))}const e=Array.isArray(m)?m:[m];if(c0)o.push({p:[...rs[0]].reverse(),m:e[0]});if(c1)o.push({p:[...rs.at(-1)],m:e.at(-1)});return o}
// toczenie wzdłuż osi x, y albo z: profil [[pozycja, promień], ...]
function lathe(ax,pr,m,n=12,c=[0,0],turn=0){const pt=(t,r,a)=>ax=='x'?[t,c[0]+Math.cos(a)*r,c[1]+Math.sin(a)*r]:ax=='y'?[c[0]+Math.sin(a)*r,t,c[1]+Math.cos(a)*r]:[c[0]+Math.cos(a)*r,c[1]+Math.sin(a)*r,t];return loft(pr.map(([t,r])=>[...Array(n)].map((_,i)=>pt(t,r,turn+(i+.5)/n*6.2832))),m)}
const pcyl=(ax,a,b,r,m,n=12,c=[0,0],r2=r)=>lathe(ax,[[a,r],[b,r2]],m,n,c);
// rura: w środku też są ściany
const ptube=(ax,a,b,r,q,m,n=14,c=[0,0])=>lathe(ax,[[a,q],[a,r],[b,r],[b,q],[a,q]],m,n,c).filter(f=>f.p.length==4);
// podział dowolnego wielokąta na trójkąty, punkty [u,v] przeciwnie do zegara
function ears(P){const L=P.map((_,i)=>i),o=[],X2=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);let guard=0;while(L.length>3&&guard++<400){let ok=0;for(let i=0;i<L.length;i++){const a=P[L[(i+L.length-1)%L.length]],b=P[L[i]],c=P[L[(i+1)%L.length]];if(X2(a,b,c)<=1e-7)continue;if(L.some(q=>{const p=P[q];return p!=a&&p!=b&&p!=c&&X2(a,b,p)>=0&&X2(b,c,p)>=0&&X2(c,a,p)>=0}))continue;o.push([L[(i+L.length-1)%L.length],L[i],L[(i+1)%L.length]]);L.splice(i,1);ok=1;break}if(!ok)break}if(L.length==3)o.push(L);return o}
// wycięcie z blachy: profil [x,z], grubość od y0 do y1, fazowanie b
function plate(pr,y0,y1,m,b=0){let P=pr.map(p=>[...p]);if(P.reduce((s,p,i)=>{const q=P[(i+1)%P.length];return s+p[0]*q[1]-q[0]*p[1]},0)<0)P.reverse();const n=P.length,I=b?P.map((p,i)=>{const a=P[(i+n-1)%n],c=P[(i+1)%n],u=vn([p[0]-a[0],p[1]-a[1],0]),v=vn([c[0]-p[0],c[1]-p[1],0]),k=Math.max(.35,1+u[0]*v[0]+u[1]*v[1]);return[p[0]-(u[1]+v[1])/k*b,p[1]+(u[0]+v[0])/k*b]}):P,o=[],T=ears(I);
 const at=(p,y)=>[p[0],y,p[1]];for(const t of T){o.push({p:t.map(i=>at(I[i],y0)),m});o.push({p:[...t].reverse().map(i=>at(I[i],y1)),m})}
 for(let i=0;i<n;i++){const k=(i+1)%n;if(b){o.push(quad(at(I[i],y0),at(P[i],y0+b),at(P[k],y0+b),at(I[k],y0),m));o.push(quad(at(P[i],y1-b),at(I[i],y1),at(I[k],y1),at(P[k],y1-b),m))}o.push(quad(at(P[i],y0+b),at(P[i],y1-b),at(P[k],y1-b),at(P[k],y0+b),m))}return o.map(f=>b&&f.p.length==4?f:f)}
const move3=(fs,M)=>{const d=vd(cr([M[0],M[1],M[2]],[M[3],M[4],M[5]]),[M[6],M[7],M[8]])<0;return fs.map(f=>{const p=f.p.map(q=>m3p(M,q));if(d)p.reverse();return{...f,p}})};
const tag3=(fs,g)=>fs.map(f=>({...f,g}));
// ściany w gęste tablice; sąsiednie ściany o podobnym kierunku dostają wspólną normalną, ostre krawędzie zostają
function pack3(fs,lim=.62){const nf=fs.map(f=>{let n=[0,0,0];const p=f.p;for(let i=1;i+1<p.length;i++)n=va(n,cr(vs(p[i],p[0]),vs(p[i+1],p[0])));return n}),un=nf.map(vn),H=new Map(),key=p=>Math.round(p[0]*50)+','+Math.round(p[1]*50)+','+Math.round(p[2]*50);fs.forEach((f,i)=>f.p.forEach(p=>{const k=key(p);H.has(k)?H.get(k).push(i):H.set(k,[i])}));
 const n=fs.reduce((s,f)=>s+f.p.length,0),K={v:new Float32Array(n*3),n:new Float32Array(n*3),u:new Float32Array(n*2),s:new Uint32Array(fs.length+1),f:new Float32Array(fs.length*3),m:[],g:[]};let j=0;fs.forEach((f,i)=>{K.s[i]=j;K.f.set(un[i],i*3);K.m.push(f.m);K.g.push(f.g||0);const a=un[i].map(Math.abs),ax=a[1]>=a[0]&&a[1]>=a[2]?1:a[2]>=a[0]?2:0;f.p.forEach((p,c)=>{let q=[0,0,0];for(const w of H.get(key(p)))if(vd(un[w],un[i])>lim)q=va(q,nf[w]);q=vn(q);for(let t=0;t<3;t++){K.v[j*3+t]=p[t];K.n[j*3+t]=q[t]}const uv=f.uv?f.uv[c]:ax==1?[p[0],-p[2]]:ax==2?[p[0],p[1]]:[p[1],-p[2]];K.u[j*2]=uv[0]*(f.m.k||1);K.u[j*2+1]=uv[1]*(f.m.k||1);j++})});K.s[fs.length]=j;return K}

// --- rysowanie
const g3new=(w,h)=>{const[c,g]=mk(w,h),im=g.createImageData(w,h);return{c,g,im,w,h,p:new Uint32Array(im.data.buffer),z:new Float32Array(w*h),s:new Uint8Array(w*h)}};
const g3cam=(e,t,f,near=4)=>{const F=vn(vs(t,e)),Q=vn(cr(F,[0,0,1])),U=cr(Q,F);return{e,F,Q,U,f,near}};
const g3at=(B,C,p)=>{const d=vs(p,C.e),z=vd(d,C.F),s=C.f/Math.max(z,.01);return{x:B.w/2+vd(d,C.Q)*s,y:B.h/2-vd(d,C.U)*s,z,s}};
const DTH=Float32Array.from({length:64},(_,i)=>{const x=i&7,y=i>>3;return(BAY[(y&3)*4+(x&3)]*4+BAY[(y>>2)*8+(x>>2)*2&15]+.5)/64});
// paleta sceny: 32 barwy i 32 półcienie; każdy z 4096 kolorów trafia w najbliższą z nich
const palLut={};let LU=null;
function usePal(key,cols){if(!key){LU=null;return}if(palLut[key]){LU=palLut[key];return}const P=[];for(const c of cols()){const a=(typeof c=='string'?hx(c):c).map(v=>Math.round(v/17));if(P.length<32&&!P.some(p=>p[0]==a[0]&&p[1]==a[1]&&p[2]==a[2]))P.push(a)}for(const p of[...P])P.push(p.map(v=>v>>1));const L=new Uint32Array(4096);
 for(let i=0;i<4096;i++){const r=i>>8,g=i>>4&15,b=i&15,l=r*.3+g*.55+b*.15;let bd=1e9,q=P[0];for(const p of P){const a=p[0]-r,c=p[1]-g,d=p[2]-b,e=p[0]*.3+p[1]*.55+p[2]*.15-l,w=a*a+c*c*2+d*d+e*e*5+(a-c)**2*2+(c-d)**2*2;if(w<bd){bd=w;q=p}}L[i]=0xff000000|q[2]*0x110000|q[1]*0x1100|q[0]*0x11}LU=palLut[key]=L}
const px3=(r,g,b)=>{const a=r>255?15:r<0?0:r*.0588235+.5|0,c=g>255?15:g<0?0:g*.0588235+.5|0,d=b>255?15:b<0?0:b*.0588235+.5|0;return LU?LU[a<<8|c<<4|d]:(0xff000000|d*0x110000|c*0x1100|a*0x11)>>>0};
// światło skacze po stopniach, więc sąsiednie ściany zlewają się w płaskie plamy
const STEPS=[.16,.3,.46,.66,.9,1.18,1.55,2.1,2.9],MIDS=STEPS.slice(1).map((s,i)=>(s+STEPS[i])/2),stepL=v=>{let i=0;while(i<8&&v>MIDS[i])i++;return STEPS[i]/(v>.02?v:.02)};
const avgTx=T=>{if(T.avg)return T.avg;const a=[0,0,0];for(const c of T.d){a[0]+=c&255;a[1]+=c>>8&255;a[2]+=c>>16&255}return T.avg=a.map(v=>v/T.d.length)};
// wierzchołek: x, y, 1/z, r, g, b, u/z, v/z. Te pętle idą dziesiątki tysięcy razy na obraz, dlatego bez tablic i funkcji tworzonych w środku
const gA=new Float32Array(8*24),gC=new Float32Array(9*24),gD=new Float32Array(9*24);let gF=0; // gF: barwa płaskiej ściany
function g3tri(B,a,b,c,m,id){const A=gA,W=B.w,Z=B.z,P=B.p,I=B.s,x0=A[a],y0=A[a+1],x1=A[b],y1=A[b+1],x2=A[c],y2=A[c+1];let lo=y0<y1?y0:y1,hi=y0>y1?y0:y1;if(y2<lo)lo=y2;if(y2>hi)hi=y2;
 let ya=Math.ceil(lo-.5),yb=Math.ceil(hi-.5);if(ya<0)ya=0;if(yb>B.h)yb=B.h;if(ya>=yb)return;const det=(x1-x0)*(y2-y0)-(x2-x0)*(y1-y0);if(det<1e-7&&det>-1e-7)return;
 const q=1/det,ea=(y2-y0)*q,eb=(y1-y0)*q,ec=(x1-x0)*q,ed=(x2-x0)*q,z0=A[a+2],zu=A[b+2]-z0,zv=A[c+2]-z0,zx=zu*ea-zv*eb,zy=zv*ec-zu*ed,T=m.tx&&m.tx.keep?m.tx:null,al=m.al*4,m0=(x1-x0)/(y1-y0),m1=(x2-x1)/(y2-y1),m2=(x0-x2)/(y0-y2);
 let rx=0,ry=0,gx=0,gy=0,bx=0,by=0,ux=0,uy=0,vx=0,vy=0;const r0=A[a+3],g0=A[a+4],b0=A[a+5],u0=A[a+6],v0=A[a+7],mw=T?T.w-1:0,mh=T?T.h-1:0;
 {let u=A[b+3]-r0,v=A[c+3]-r0;rx=u*ea-v*eb;ry=v*ec-u*ed;u=A[b+4]-g0;v=A[c+4]-g0;gx=u*ea-v*eb;gy=v*ec-u*ed;u=A[b+5]-b0;v=A[c+5]-b0;bx=u*ea-v*eb;by=v*ec-u*ed}
 if(T){let u=A[b+6]-u0,v=A[c+6]-u0;ux=u*ea-v*eb;uy=v*ec-u*ed;u=A[b+7]-v0;v=A[c+7]-v0;vx=u*ea-v*eb;vy=v*ec-u*ed}
 for(let y=ya;y<yb;y++){const Y=y+.5;let l=1e9,r=-1e9;if(y0<=Y!=y1<=Y){const x=x0+(Y-y0)*m0;if(x<l)l=x;if(x>r)r=x}if(y1<=Y!=y2<=Y){const x=x1+(Y-y1)*m1;if(x<l)l=x;if(x>r)r=x}if(y2<=Y!=y0<=Y){const x=x2+(Y-y2)*m2;if(x<l)l=x;if(x>r)r=x}
  let xa=Math.ceil(l-.5),xb=Math.ceil(r-.5);if(xa<0)xa=0;if(xb>W)xb=W;if(xa>=xb)continue;const dx=xa+.5-x0,dy=Y-y0,row=(y&7)<<3;let i=y*W+xa,z=z0+dx*zx+dy*zy;
  let R1=r0+dx*rx+dy*ry,G2=g0+dx*gx+dy*gy,B1=b0+dx*bx+dy*by,u=u0+dx*ux+dy*uy,v=v0+dx*vx+dy*vy;
  for(let x=xa;x<xb;x++,i++,z+=zx,R1+=rx,G2+=gx,B1+=bx,u+=ux,v+=vx){if(z<=Z[i])continue;if(al<64&&DTH[row|x&7]*64>=al)continue;Z[i]=z;I[i]=id;let R2=R1,G3=G2,B2=B1;if(T){const w=1/z,t=T.d[((v*w)&mh)*T.w+((u*w)&mw)];R2*=t&255;G3*=t>>8&255;B2*=t>>16&255}
   P[i]=px3(R2,G3,B2)}}}
// płaska ściana w jednym kawałku: najpierw brzegi, potem wiersze. Zwraca pierwszy i ostatni wiersz w eY
const eL=new Float64Array(1024),eR=new Float64Array(1024),eY=[0,0];
function g3rows(h,xs,ys,st,n){let lo=1e9,hi=-1e9;for(let j=0;j<n;j++){const y=ys[j*st];if(y<lo)lo=y;if(y>hi)hi=y}let a=Math.ceil(lo-.5),b=Math.ceil(hi-.5);if(a<0)a=0;if(b>h)b=h;if(a>=b)return false;eY[0]=a;eY[1]=b;for(let y=a;y<b;y++){eL[y]=1e9;eR[y]=-1e9}
 for(let j=0,k=n-1;j<n;k=j++){let x0=xs[k*st],y0=ys[k*st],x1=xs[j*st],y1=ys[j*st];if(y0==y1)continue;if(y0>y1){let t=y0;y0=y1;y1=t;t=x0;x0=x1;x1=t}let p=Math.ceil(y0-.5),q=Math.ceil(y1-.5);if(p<0)p=0;if(q>h)q=h;if(p>=q)continue;const m=(x1-x0)/(y1-y0);for(let y=p;y<q;y++){const x=x0+(y+.5-y0)*m;if(x<eL[y])eL[y]=x;if(x>eR[y])eR[y]=x}}return true}
const gY=gA.subarray(1);
function g3poly(B,n,al,id){const A=gA,W=B.w,Z=B.z,P=B.p,I=B.s,C=gF;if(!g3rows(B.h,A,gY,8,n))return;const x0=A[0],y0=A[1],z0=A[2];let zx=0,zy=0,bd=0;for(let j=1;j+1<n;j++){const a=j*8,b=a+8,X1=A[a]-x0,Y1=A[a+1]-y0,X2=A[b]-x0,Y2=A[b+1]-y0,det=X1*Y2-X2*Y1,q=Math.abs(det);if(q>bd){bd=q;const u=A[a+2]-z0,v=A[b+2]-z0;zx=(u*Y2-v*Y1)/det;zy=(v*X1-u*X2)/det}}if(bd<1e-7)return;
 for(let y=eY[0],yb=eY[1];y<yb;y++){let xa=Math.ceil(eL[y]-.5),xb=Math.ceil(eR[y]-.5);if(xa<0)xa=0;if(xb>W)xb=W;if(xa>=xb)continue;let i=y*W+xa,z=z0+(xa+.5-x0)*zx+(y+.5-y0)*zy;if(al>=64){for(const e=i+xb-xa;i<e;i++,z+=zx)if(z>Z[i]){Z[i]=z;I[i]=id;P[i]=C}}else for(let x=xa,row=(y&7)<<3;x<xb;x++,i++,z+=zx)if(z>Z[i]&&DTH[row|x&7]*64<al){Z[i]=z;I[i]=id;P[i]=C}}}
// kula, w której mieści się cała bryła: to, czego nie widać, odpada za jednym razem
const ballOf=K=>{if(K.q)return K.q;const V=K.v,a=[1e9,1e9,1e9],b=[-1e9,-1e9,-1e9];for(let i=0;i<V.length;i++){const k=i%3;if(V[i]<a[k])a[k]=V[i];if(V[i]>b[k])b[k]=V[i]}const c=[0,1,2].map(k=>(a[k]+b[k])/2);let r=0;for(let i=0;i<V.length;i+=3)r=Math.max(r,hyp(V[i]-c[0],V[i+1]-c[1],V[i+2]-c[2]));return K.q=[...c,r]};
function g3out(B,C,K,M){const q=ballOf(K),x=M[0]*q[0]+M[3]*q[1]+M[6]*q[2]+M[9]-C.e[0],y=M[1]*q[0]+M[4]*q[1]+M[7]*q[2]+M[10]-C.e[1],z=M[2]*q[0]+M[5]*q[1]+M[8]*q[2]+M[11]-C.e[2],F=C.F,Q=C.Q,U=C.U,r=q[3]*1.01*Math.sqrt(Math.max(M[0]*M[0]+M[1]*M[1]+M[2]*M[2],M[3]*M[3]+M[4]*M[4]+M[5]*M[5],M[6]*M[6]+M[7]*M[7]+M[8]*M[8])),d=x*F[0]+y*F[1]+z*F[2],w=B.w/2,h=B.h/2,f=C.f;
 return d<C.near-r||Math.abs(x*Q[0]+y*Q[1]+z*Q[2])*f-d*w>r*Math.sqrt(f*f+w*w)||Math.abs(x*U[0]+y*U[1]+z*U[2])*f-d*h>r*Math.sqrt(f*f+h*h)}
// światła L: amb kolor tła, dir [{d,c}], pt [{p,c,r}], rim kolor obrysu
function g3mesh(B,C,K,M,L,id=3,o={}){if(g3out(B,C,K,M))return;
 const[E0,E1,E2]=C.e,[F0,F1,F2]=C.F,[Q0,Q1,Q2]=C.Q,[U0,U1,U2]=C.U,f=C.f,hw=B.w/2,hh=B.h/2,near=C.near,[M0,M1,M2,M3,M4,M5,M6,M7,M8]=M,M9=M[9]-E0,Ma=M[10]-E1,Mb=M[11]-E2,V=K.v,N=K.n,UV=K.u,FN=K.f,S0=K.s,G5=gC,A=gA,br=o.br||1,Am=L.amb,rim=L.rim,nd=L.dir.length,nl=nd+L.pt.length;
 // oko w układzie bryły: ściany odwrócone tyłem odpadają przed liczeniem
 const c0=M4*M8-M5*M7,c1=M5*M6-M3*M8,c2=M3*M7-M4*M6,dt=M0*c0+M1*c1+M2*c2;if(!dt)return;const ex0=-(c0*M9+c1*Ma+c2*Mb)/dt,ey0=-((M7*M2-M8*M1)*M9+(M8*M0-M6*M2)*Ma+(M6*M1-M7*M0)*Mb)/dt,ez0=-((M1*M5-M2*M4)*M9+(M2*M3-M0*M5)*Ma+(M0*M4-M1*M3)*Mb)/dt;
 for(let q=0;q<K.m.length;q++){const s=S0[q],i0=s*3;if(FN[q*3]*(V[i0]-ex0)+FN[q*3+1]*(V[i0+1]-ey0)+FN[q*3+2]*(V[i0+2]-ez0)>=0)continue;if(o.only&&K.g[q]!=o.only||o.skip&&K.g[q]==o.skip)continue;
  const n=S0[q+1]-s,m=K.m[q],one=!m.sm;let zmin=1e9,X0=1e9,X1=-1e9,Y0=1e9,Y1=-1e9,cx1=0,cy1=0,cz1=0;
  for(let j=0;j<n;j++){const i=(s+j)*3,x=V[i],y=V[i+1],z=V[i+2],a=j*9,wx=M0*x+M3*y+M6*z+M9,wy=M1*x+M4*y+M7*z+Ma,wz=M2*x+M5*y+M8*z+Mb,d=wx*F0+wy*F1+wz*F2;G5[a]=wx;G5[a+1]=wy;G5[a+2]=wz;G5[a+8]=d;cx1+=wx;cy1+=wy;cz1+=wz;if(d<zmin)zmin=d;if(zmin>=near){const b=j*8,w=1/d,X2=hw+(wx*Q0+wy*Q1+wz*Q2)*f*w,Y2=hh-(wx*U0+wy*U1+wz*U2)*f*w;A[b]=X2;A[b+1]=Y2;A[b+2]=w;if(X2<X0)X0=X2;if(X2>X1)X1=X2;if(Y2<Y0)Y0=Y2;if(Y2>Y1)Y1=Y2}}
  // ściana, która nie trafia w środek żadnego punktu ekranu, nie potrzebuje światła
  const clip=zmin<near;if(!clip&&(X1<=.5||Y1<=.5||X0>B.w-.5||Y0>B.h-.5||Math.ceil(X0-.5)>=Math.ceil(X1-.5)||Math.ceil(Y0-.5)>=Math.ceil(Y1-.5)))continue;
  const T=m.tx&&m.tx.keep?m.tx:null,c=m.tx&&!T?avgTx(m.tx):m.c;cx1/=n;cy1/=n;cz1/=n;let c3r=0,c3g=0,c3b=0;
  for(let j=0;j<n;j++){const a=j*9;if(!j||!one){const i=one?q*3:(s+j)*3,N1=one?FN:N,wx=one?cx1:G5[a],wy=one?cy1:G5[a+1],wz=one?cz1:G5[a+2];let lr,lg,lb,sr=0,sg=0,sb=0;if(m.em)lr=lg=lb=m.em;else{let nx=M0*N1[i]+M3*N1[i+1]+M6*N1[i+2],ny=M1*N1[i]+M4*N1[i+1]+M7*N1[i+2],nz=M2*N1[i]+M5*N1[i+1]+M8*N1[i+2];const l=1/Math.sqrt(nx*nx+ny*ny+nz*nz||1);nx*=l;ny*=l;nz*=l;const vq=1/Math.sqrt(wx*wx+wy*wy+wz*wz||1),ex=-wx*vq,ey=-wy*vq,ez=-wz*vq,am=.72+.28*nz;lr=Am[0]*am;lg=Am[1]*am;lb=Am[2]*am;
    for(let t=0;t<nl;t++){let dx,dy,dz,k=1,col;if(t<nd){const d=L.dir[t],e=d.d;dx=e[0];dy=e[1];dz=e[2];col=d.c}else{const p=L.pt[t-nd],e=p.p;dx=e[0]-E0-wx;dy=e[1]-E1-wy;dz=e[2]-E2-wz;if(nx*dx+ny*dy+nz*dz<=0)continue;const h=Math.sqrt(dx*dx+dy*dy+dz*dz)||1;dx/=h;dy/=h;dz/=h;k=1/(1+h*h/(p.r*p.r));col=p.c}
     const w=nx*dx+ny*dy+nz*dz;if(w<=0)continue;const kw=w*k;lr+=col[0]*kw;lg+=col[1]*kw;lb+=col[2]*kw;if(m.sp){const hx1=dx+ex,hy=dy+ey,hz=dz+ez;let h=(nx*hx1+ny*hy+nz*hz)/Math.sqrt(hx1*hx1+hy*hy+hz*hz||1);if(h>0){h=Math.pow(h,m.gl)*m.sp*k*255;sr+=h*col[0];sg+=h*col[1];sb+=h*col[2]}}}
    if(rim){let w=1-(nx*ex+ny*ey+nz*ez);if(w>.45){w=(w-.45)*1.8;w*=w*(.6+.4*nz);sr+=rim[0]*w;sg+=rim[1]*w;sb+=rim[2]*w}}}
   lr*=br;lg*=br;lb*=br;if(one&&!m.em){const k=stepL((lr>lg?lr>lb?lr:lb:lg>lb?lg:lb)+(sr+sg+sb)*.0011);lr*=k;lg*=k;lb*=k;sr=sr>70?sr*.6:0;sg=sg>70?sg*.6:0;sb=sb>70?sb*.6:0}c3r=T?lr+sr*.004:lr*c[0]+sr;c3g=T?lg+sg*.004:lg*c[1]+sg;c3b=T?lb+sb*.004:lb*c[2]+sb}
   G5[a+3]=c3r;G5[a+4]=c3g;G5[a+5]=c3b;if(T||clip){G5[a+6]=UV[(s+j)*2]+4096;G5[a+7]=UV[(s+j)*2+1]+4096}}
  let S1=G5,k=n;if(clip){k=0;for(let j=0;j<n;j++){const a=j*9,b=(j+1)%n*9,za=G5[a+8]-near,zb=G5[b+8]-near;if(za>0){for(let t=0;t<9;t++)gD[k*9+t]=G5[a+t];k++}if(za>0!=zb>0){const w=za/(za-zb);for(let t=0;t<9;t++)gD[k*9+t]=G5[a+t]+(G5[b+t]-G5[a+t])*w;k++}}if(k<3)continue;S1=gD;for(let j=0;j<k;j++){const a=j*9,b=j*8,wx=gD[a],wy=gD[a+1],wz=gD[a+2],w=1/gD[a+8];A[b]=hw+(wx*Q0+wy*Q1+wz*Q2)*f*w;A[b+1]=hh-(wx*U0+wy*U1+wz*U2)*f*w;A[b+2]=w}}
  let flat=!T;if(!flat||!one||clip)for(let j=0;j<k;j++){const a=j*9,b=j*8;A[b+3]=S1[a+3];A[b+4]=S1[a+4];A[b+5]=S1[a+5];if(T){const w=A[b+2];A[b+6]=S1[a+6]*w;A[b+7]=S1[a+7]*w}}
  if(flat&&!one)for(let j=1;j<k&&flat;j++)for(let t=3;t<6;t++)if(Math.abs(A[j*8+t]-A[t])>1.5){flat=false;break}
  if(flat)gF=one?px3(c3r,c3g,c3b):px3(A[3],A[4],A[5]);
  const w=id+(o.tags?K.g[q]:0);if(flat)g3poly(B,k,m.al*4,w);else for(let j=1;j+1<k;j++)g3tri(B,0,j*8,j*8+8,m,w)}}
// cień na płaskiej ziemi: rzut od punktu światła; ciemnieją tylko punkty ziemi (numer 1), każdy raz.
// Bryła zamknięta (shut) rzuca ten sam cień samymi ścianami od strony lampy. Rzut na ziemię nie zależy od kamery, więc liczy się raz dla danego miejsca bryły i lampy
function castOf(K,M,lp,z0){const H=K.sh||(K.sh=[]);for(const h of H)if(h.l0==lp[0]&&h.l1==lp[1]&&h.l2==lp[2]&&h.z0==z0&&h.M.every((v,i)=>v==M[i]))return h;
 const V=K.v,top=lp[2]-4,S0=new Uint32Array(K.m.length+1),P=new Float32Array(V.length/3*2);let c=0,e=0;for(let q=0;q<K.m.length;q++){if(K.m[q].al<16||K.m[q].em)continue;const s=K.s[q],n=K.s[q+1]-s;for(let j=0;j<n;j++){const i=(s+j)*3,x=V[i],y=V[i+1],z=V[i+2],wx=M[0]*x+M[3]*y+M[6]*z+M[9],wy=M[1]*x+M[4]*y+M[7]*z+M[10],wz=Math.max(z0,Math.min(top,M[2]*x+M[5]*y+M[8]*z+M[11])),t=(lp[2]-z0)/(lp[2]-wz);P[c++]=lp[0]+(wx-lp[0])*t;P[c++]=lp[1]+(wy-lp[1])*t}{const a=S0[e]*2;let ar=0;for(let j=a,k=c-2;j<c;k=j,j+=2)ar+=P[k]*P[j+1]-P[j]*P[k+1];if(K.shut?ar<.02:Math.abs(ar)<.02){c=a;continue}}S0[++e]=c/2}
 const h={l0:lp[0],l1:lp[1],l2:lp[2],z0,M:[...M],s:S0.subarray(0,e+1),p:P};if(H.length>15)H.shift();H.push(h);return h}
const shX=new Float32Array(24),shY=new Float32Array(24);
// ziemia na końcu: pod ludźmi i namiotami nie trzeba jej malować. Cienie czekają w kolejce, aż będzie na co je rzucić
let shQ=null;
const g3open=B=>{g3clear(B);shQ=[]};
function g3land(B,C,K,M,L){const q=shQ||[];shQ=null;g3mesh(B,C,K,M,L,1);for(const a of q)g3shade(...a)}
function g3shade(B,C,K,M,lp,z0,deep=1){if(shQ){shQ.push([B,C,K,M,lp,z0,deep]);return}const D=castOf(K,M,lp,z0),G2=D.p,P=B.p,I=B.s,W=B.w,Hh=B.h,xs=shX,ys=shY,[E0,E1,E2]=C.e,[F0,F1]=C.F,[Q0,Q1]=C.Q,[U0,U1]=C.U,ez=z0-E2,Fz=ez*C.F[2],Qz=ez*C.Q[2],Uz=ez*C.U[2],f=C.f,hw=W/2,hh=Hh/2;
 for(let q=0;q+1<D.s.length;q++){const s=D.s[q],n=D.s[q+1]-s;let ok=1,y0=1e9,y1=-1e9,x0=1e9,x1=-1e9;for(let j=0;j<n;j++){const i=(s+j)*2,a=G2[i]-E0,b=G2[i+1]-E1,d=a*F0+b*F1+Fz;if(d<C.near){ok=0;break}const X2=hw+(a*Q0+b*Q1+Qz)*f/d,Y2=hh-(a*U0+b*U1+Uz)*f/d;xs[j]=X2;ys[j]=Y2;if(Y2<y0)y0=Y2;if(Y2>y1)y1=Y2;if(X2<x0)x0=X2;if(X2>x1)x1=X2}if(!ok||x1<=.5||x0>W-.5||Math.ceil(x0-.5)>=Math.ceil(x1-.5))continue;
  if(!g3rows(Hh,xs,ys,1,n))continue;for(let y=eY[0],e=eY[1];y<e;y++)for(let x=Math.max(0,Math.ceil(eL[y]-.5)),i=y*W+x,b=Math.min(W,Math.ceil(eR[y]-.5));x<b;x++,i++)if(I[i]==1){I[i]=2;const c=P[i];P[i]=deep?(c>>>1&0x7f7f7f|0xff000000)>>>0:(c-(c>>>2&0x3f3f3f)|0xff000000)>>>0}}}
// płaski wielokąt świecący, z testem głębi: płomienie i iskry
function g3glow(B,C,pts,c,al=16){let k=0;for(const p of pts){const q=g3at(B,C,p);if(q.z<C.near)return;gA[k]=q.x;gA[k+1]=q.y;gA[k+2]=1/q.z;gA[k+3]=c[0];gA[k+4]=c[1];gA[k+5]=c[2];k+=8}gF=px3(c[0],c[1],c[2]);g3poly(B,k/8,al*4,0)}
// ciemny kontur jak w ręcznie rysowanych duszkach: na zewnątrz i tam, gdzie jedna część zasłania drugą
function g3ink(B,c='#0a0a16',inner=1.07){const{w,h,s,p,z}=B,q=c?c32(c):0;for(let y=1;y<h-1;y++)for(let x=1,i=y*w+1;x<w-1;x++,i++){if(s[i]<3){if(s[i-1]>=3||s[i+1]>=3||s[i-w]>=3||s[i+w]>=3){if(s[i]==0){if(q)p[i]=q}else p[i]=(p[i]>>>1&0x7f7f7f|0xff000000)>>>0}continue}if(!inner)continue;const a=z[i]*inner;if(s[i-1]>=3&&z[i-1]>a||s[i+1]>=3&&z[i+1]>a||s[i-w]>=3&&z[i-w]>a||s[i+w]>=3&&z[i+w]>a)p[i]=(p[i]>>>1&0x7f7f7f|0xff000000)>>>0}}
// jasny obrys wokół obiektu o danym numerze
function g3edge(B,id,c){const{w,h,s,p}=B,q=c32(c);for(let y=1;y<h-1;y++)for(let x=1,i=y*w+1;x<w-1;x++,i++)if(s[i]!=id&&(s[i-1]==id||s[i+1]==id||s[i-w]==id||s[i+w]==id))p[i]=q}
// co ile kroków gry odświeżać scenę z brył, gdy jeden obraz trwa ms
const g3pace=(ms,turn)=>turn?ms<8?1:2:ms<16?2:ms<45?3:4;
const g3clear=(B,c=0)=>{B.p.fill(c);B.z.fill(0);B.s.fill(0)};
const g3show=B=>{B.g.putImageData(B.im,0,0);return B.c};
// --- scena na raty. Ziemia, cienie i sprzęty to warstwa odświeżana co trzeci obraz, a ludzie to obrazki z głębią odświeżane w pozostałych.
// O: właściciel warstwy; O.im=0 każe policzyć wszystko od nowa
function g3base(B,O,C,f){const l=O.lay||(O.lay={p:new Uint32Array(B.p.length),z:new Float32Array(B.p.length),s:new Uint8Array(B.p.length),c:null,n:0,m:{}}),c=[...C.e,...C.F.map(v=>v*500),C.f];l.n++;l.all=!O.im;
 if(l.all||l.n%3==0||!l.c||c.some((v,i)=>Math.abs(v-l.c[i])>.05)){g3open(B);f();l.p.set(B.p);l.z.set(B.z);l.s.set(B.s);l.c=c}else{B.p.set(l.p);B.z.set(l.z);B.s.set(l.s)}}
let SNB=null;
// człowiek nr i w punkcie at: f(bufor) rysuje go od nowa tylko w swojej kolejce albo gdy kamera spojrzała z innej strony; inaczej obrazek przesuwa się za kamerą
function g3snap(B,O,C,i,F,at,f){const l=O.lay,q=g3at(B,C,at),d=vn(vs(at,C.e)),x=Math.round(q.x),y=Math.round(q.y);let t=l.m[i];if(q.z<C.near)return;
 if(l.all||!t||t.F!=F||l.n%3==1+i%2||vd(d,t.d)<.9992||vd(C.F,t.e)<.9975||Math.abs(q.z/t.q-1)>.02||t.cut&&(x!=t.x||y!=t.y)){if(!SNB||SNB.w!=B.w)SNB=g3new(B.w,B.h);f(SNB);const W=B.w,r=Math.ceil(150*q.s)+4,x0=Math.max(0,x-r),x1=Math.min(W,x+r),y0=Math.max(0,y-r),y1=Math.min(B.h,y+r);let a=1e9,b=-1,c=1e9,e=-1;for(let v=y0;v<y1;v++)for(let u=x0,j=v*W+x0;u<x1;u++,j++)if(SNB.s[j]){if(u<a)a=u;if(u>b)b=u;if(v<c)c=v;e=v}
  const w=b<0?0:b-a+1,h=b<0?0:e-c+1;if(!t||t.p.length<w*h)t=l.m[i]={p:new Uint32Array(w*h),z:new Float32Array(w*h),s:new Uint8Array(w*h)};for(let v=0;v<h;v++){const j=(c+v)*W+a;t.p.set(SNB.p.subarray(j,j+w),v*w);t.z.set(SNB.z.subarray(j,j+w),v*w);t.s.set(SNB.s.subarray(j,j+w),v*w);SNB.z.fill(0,j,j+w);SNB.s.fill(0,j,j+w)}
  Object.assign(t,{F,x,y,d,q:q.z,e:C.F,a:a-x,b:c-y,w,h,cut:a<=0||c<=0||b>=W-1||e>=B.h-1})}
 const X0=x+t.a,Y0=y+t.b,k=t.q/q.z,u0=Math.max(0,-X0),u1=Math.min(t.w,B.w-X0);for(let v=Math.max(0,-Y0),e=Math.min(t.h,B.h-Y0);v<e;v++)for(let u=u0,j=(Y0+v)*B.w+X0+u0,o=v*t.w+u0;u<u1;u++,j++,o++)if(t.s[o]){const z=t.z[o]*k;if(z>B.z[j]){B.z[j]=z;B.s[j]=t.s[o];B.p[j]=t.p[o]}}}
// faktura z funkcji malującej; boki muszą być potęgą dwójki
const g3tex=(w,h,f,keep=0)=>{const[,g]=mk(w,h);f(g,w,h);return{w,h,keep,d:new Uint32Array(g.getImageData(0,0,w,h).data.buffer)}};
