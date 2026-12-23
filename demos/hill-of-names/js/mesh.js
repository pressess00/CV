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
const STEPS=[.16,.3,.46,.66,.9,1.18,1.55,2.1,2.9],stepL=v=>{let b=STEPS[0];for(const s of STEPS)if(Math.abs(s-v)<Math.abs(b-v))b=s;return b/Math.max(v,.02)};
const avgTx=T=>{if(T.avg)return T.avg;const a=[0,0,0];for(const c of T.d){a[0]+=c&255;a[1]+=c>>8&255;a[2]+=c>>16&255}return T.avg=a.map(v=>v/T.d.length)};
// wierzchołek: x, y, 1/z, r, g, b, u/z, v/z
const gA=new Float32Array(8*24),gC=new Float32Array(9*24),gD=new Float32Array(9*24),gT=new Uint32Array(64);
function g3tri(B,a,b,c,m,id,flat){const A=gA,W=B.w,Z=B.z,P=B.p,I=B.s,x0=A[a],y0=A[a+1],x1=A[b],y1=A[b+1],x2=A[c],y2=A[c+1],det=(x1-x0)*(y2-y0)-(x2-x0)*(y1-y0);if(det<1e-7&&det>-1e-7)return;
 const ya=Math.max(0,Math.ceil(Math.min(y0,y1,y2)-.5)),yb=Math.min(B.h,Math.ceil(Math.max(y0,y1,y2)-.5));if(ya>=yb)return;const q=1/det,ea=(y2-y0)*q,eb=(y1-y0)*q,ec=(x1-x0)*q,ed=(x2-x0)*q;
 const g=k=>{const u=A[b+k]-A[a+k],v=A[c+k]-A[a+k];return[u*ea-v*eb,v*ec-u*ed]};const[zx,zy]=g(2),z0=A[a+2],T=m.tx&&m.tx.keep?m.tx:null,al=m.al*4;let rx=0,ry=0,gx=0,gy=0,bx=0,by=0,ux=0,uy=0,vx=0,vy=0;if(!flat){[rx,ry]=g(3);[gx,gy]=g(4);[bx,by]=g(5)}if(T){[ux,uy]=g(6);[vx,vy]=g(7)}const r0=A[a+3],g0=A[a+4],b0=A[a+5],u0=A[a+6],v0=A[a+7],mw=T?T.w-1:0,mh=T?T.h-1:0;
 for(let y=ya;y<yb;y++){const Y=y+.5;let l=1e9,r=-1e9,x;if(y0<=Y!=y1<=Y){x=x0+(Y-y0)*(x1-x0)/(y1-y0);if(x<l)l=x;if(x>r)r=x}if(y1<=Y!=y2<=Y){x=x1+(Y-y1)*(x2-x1)/(y2-y1);if(x<l)l=x;if(x>r)r=x}if(y2<=Y!=y0<=Y){x=x2+(Y-y2)*(x0-x2)/(y0-y2);if(x<l)l=x;if(x>r)r=x}
  const xa=Math.max(0,Math.ceil(l-.5)),xb=Math.min(W,Math.ceil(r-.5));if(xa>=xb)continue;const dx=xa+.5-x0,dy=Y-y0,row=(y&7)<<3;let i=y*W+xa,z=z0+dx*zx+dy*zy;
  if(flat&&!T){for(let x=xa;x<xb;x++,i++,z+=zx){if(z<=Z[i])continue;const d=row|x&7;if(al<64&&DTH[d]*64>=al)continue;Z[i]=z;I[i]=id;P[i]=gT[d]}continue}
  let R1=r0+dx*rx+dy*ry,G2=g0+dx*gx+dy*gy,B1=b0+dx*bx+dy*by,u=u0+dx*ux+dy*uy,v=v0+dx*vx+dy*vy;
  for(let x=xa;x<xb;x++,i++,z+=zx,R1+=rx,G2+=gx,B1+=bx,u+=ux,v+=vx){if(z<=Z[i])continue;if(al<64&&DTH[row|x&7]*64>=al)continue;Z[i]=z;I[i]=id;let R2=R1,G3=G2,B2=B1;if(T){const w=1/z,t=T.d[((v*w)&mh)*T.w+((u*w)&mw)];R2*=t&255;G3*=t>>8&255;B2*=t>>16&255}
   P[i]=px3(R2,G3,B2)}}}
// światła L: amb kolor tła, dir [{d,c}], pt [{p,c,r}], rim kolor obrysu
function g3mesh(B,C,K,M,L,id=3,o={}){const E=C.e,F=C.F,Q=C.Q,U=C.U,f=C.f,hw=B.w/2,hh=B.h/2,near=C.near,mir=vd(cr([M[0],M[1],M[2]],[M[3],M[4],M[5]]),[M[6],M[7],M[8]])<0,V=K.v,N=K.n,UV=K.u;
 for(let q=0;q<K.m.length;q++){const s=K.s[q],n=K.s[q+1]-s,m=K.m[q],G5=gC;if(o.only&&K.g[q]!=o.only||o.skip&&K.g[q]==o.skip)continue;let zmin=1e9;
  for(let j=0;j<n;j++){const i=(s+j)*3,x=V[i],y=V[i+1],z=V[i+2],a=j*9,wx=M[0]*x+M[3]*y+M[6]*z+M[9]-E[0],wy=M[1]*x+M[4]*y+M[7]*z+M[10]-E[1],wz=M[2]*x+M[5]*y+M[8]*z+M[11]-E[2];G5[a]=wx;G5[a+1]=wy;G5[a+2]=wz;const d=wx*F[0]+wy*F[1]+wz*F[2];if(d<zmin)zmin=d}
  // ściana odwrócona tyłem
  {const ax=G5[9]-G5[0],ay=G5[10]-G5[1],az=G5[11]-G5[2],bx=G5[18]-G5[0],by=G5[19]-G5[1],bz=G5[20]-G5[2];let k=(ay*bz-az*by)*G5[0]+(az*bx-ax*bz)*G5[1]+(ax*by-ay*bx)*G5[2];if(n>3){const cx=G5[(n-1)*9]-G5[0],cy=G5[(n-1)*9+1]-G5[1],cz=G5[(n-1)*9+2]-G5[2];k+=(by*cz-bz*cy)*G5[0]+(bz*cx-bx*cz)*G5[1]+(bx*cy-by*cx)*G5[2]}if(mir?k<=0:k>=0)continue}
  const T=m.tx&&m.tx.keep?m.tx:null,c=m.tx&&!T?avgTx(m.tx):m.c,br=o.br||1,FN=K.f,one=!m.sm;let cx1=0,cy1=0,cz1=0;if(one){for(let j=0;j<n;j++){cx1+=G5[j*9];cy1+=G5[j*9+1];cz1+=G5[j*9+2]}cx1/=n;cy1/=n;cz1/=n}
  for(let j=0;j<n;j++){const a=j*9;if(j&&one){G5[a+3]=G5[3];G5[a+4]=G5[4];G5[a+5]=G5[5]}else{const i=one?q*3:(s+j)*3,N1=one?FN:N,wx=one?cx1:G5[a],wy=one?cy1:G5[a+1],wz=one?cz1:G5[a+2];let lr,lg,lb,sr=0,sg=0,sb=0;if(m.em)lr=lg=lb=m.em;else{let nx=M[0]*N1[i]+M[3]*N1[i+1]+M[6]*N1[i+2],ny=M[1]*N1[i]+M[4]*N1[i+1]+M[7]*N1[i+2],nz=M[2]*N1[i]+M[5]*N1[i+1]+M[8]*N1[i+2],l=1/Math.sqrt(nx*nx+ny*ny+nz*nz||1);nx*=l;ny*=l;nz*=l;const vq=1/Math.sqrt(wx*wx+wy*wy+wz*wz||1),ex=-wx*vq,ey=-wy*vq,ez=-wz*vq,am=.72+.28*nz;lr=L.amb[0]*am;lg=L.amb[1]*am;lb=L.amb[2]*am;
    const lit=(dx,dy,dz,k,col)=>{const w=nx*dx+ny*dy+nz*dz;if(w<=0)return;lr+=col[0]*w*k;lg+=col[1]*w*k;lb+=col[2]*w*k;if(m.sp){let hx1=dx+ex,hy=dy+ey,hz=dz+ez,h=(nx*hx1+ny*hy+nz*hz)/Math.sqrt(hx1*hx1+hy*hy+hz*hz||1);if(h>0){h=Math.pow(h,m.gl)*m.sp*k*255;sr+=h*col[0];sg+=h*col[1];sb+=h*col[2]}}};
    for(const d of L.dir)lit(d.d[0],d.d[1],d.d[2],1,d.c);for(const p of L.pt){const dx=p.p[0]-E[0]-wx,dy=p.p[1]-E[1]-wy,dz=p.p[2]-E[2]-wz,h=Math.sqrt(dx*dx+dy*dy+dz*dz)||1;lit(dx/h,dy/h,dz/h,1/(1+h*h/(p.r*p.r)),p.c)}
    if(L.rim){let w=1-(nx*ex+ny*ey+nz*ez);if(w>.45){w=(w-.45)*1.8;w*=w*(.6+.4*nz);sr+=L.rim[0]*w;sg+=L.rim[1]*w;sb+=L.rim[2]*w}}}
   lr*=br;lg*=br;lb*=br;if(one&&!m.em){const k=stepL(Math.max(lr,lg,lb)+(sr+sg+sb)*.0011);lr*=k;lg*=k;lb*=k;sr=sr>70?sr*.6:0;sg=sg>70?sg*.6:0;sb=sb>70?sb*.6:0}G5[a+3]=T?lr+sr*.004:lr*c[0]+sr;G5[a+4]=T?lg+sg*.004:lg*c[1]+sg;G5[a+5]=T?lb+sb*.004:lb*c[2]+sb}
   const wx=G5[a],wy=G5[a+1],wz=G5[a+2];G5[a+6]=UV[(s+j)*2]+4096;G5[a+7]=UV[(s+j)*2+1]+4096;const x=wx*Q[0]+wy*Q[1]+wz*Q[2],y=wx*U[0]+wy*U[1]+wz*U[2];G5[a+8]=wx*F[0]+wy*F[1]+wz*F[2];G5[a]=x;G5[a+1]=y}
  let S1=G5,k=n;if(zmin<near){k=0;for(let j=0;j<n;j++){const a=j*9,b=(j+1)%n*9,za=G5[a+8]-near,zb=G5[b+8]-near;if(za>0){for(let t=0;t<9;t++)gD[k*9+t]=G5[a+t];k++}if(za>0!=zb>0){const w=za/(za-zb);for(let t=0;t<9;t++)gD[k*9+t]=G5[a+t]+(G5[b+t]-G5[a+t])*w;k++}}if(k<3)continue;S1=gD}
  for(let j=0;j<k;j++){const a=j*9,b=j*8,w=1/S1[a+8];gA[b]=hw+S1[a]*f*w;gA[b+1]=hh-S1[a+1]*f*w;gA[b+2]=w;gA[b+3]=S1[a+3];gA[b+4]=S1[a+4];gA[b+5]=S1[a+5];if(T){gA[b+6]=S1[a+6]*w;gA[b+7]=S1[a+7]*w}}
  let flat=!T;for(let j=1;j<k&&flat;j++)for(let t=3;t<6;t++)if(Math.abs(gA[j*8+t]-gA[t])>1.5){flat=false;break}
  if(flat)gT.fill(px3(gA[3],gA[4],gA[5]))
  const w=id+(o.tags?K.g[q]:0);for(let j=1;j+1<k;j++)g3tri(B,0,j*8,j*8+8,m,w,flat)}}
// cień na płaskiej ziemi: rzut od punktu światła; ciemnieją tylko punkty ziemi (numer 1), każdy raz
function g3shade(B,C,K,M,lp,z0,deep=1){const V=K.v,P=B.p,I=B.s,W=B.w,top=lp[2]-4,xs=new Float32Array(24),ys=new Float32Array(24);
 for(let q=0;q<K.m.length;q++){if(K.m[q].al<16||K.m[q].em)continue;const s=K.s[q],n=K.s[q+1]-s;let ok=1,y0=1e9,y1=-1e9;for(let j=0;j<n;j++){const i=(s+j)*3,x=V[i],y=V[i+1],z=V[i+2],wx=M[0]*x+M[3]*y+M[6]*z+M[9],wy=M[1]*x+M[4]*y+M[7]*z+M[10],wz=Math.max(z0,Math.min(top,M[2]*x+M[5]*y+M[8]*z+M[11])),t=(lp[2]-z0)/(lp[2]-wz),e=[lp[0]+(wx-lp[0])*t-C.e[0],lp[1]+(wy-lp[1])*t-C.e[1],z0-C.e[2]],d=vd(e,C.F);if(d<C.near){ok=0;break}xs[j]=W/2+vd(e,C.Q)*C.f/d;ys[j]=B.h/2-vd(e,C.U)*C.f/d;y0=Math.min(y0,ys[j]);y1=Math.max(y1,ys[j])}if(!ok)continue;
  for(let y=Math.max(0,Math.ceil(y0-.5)),e=Math.min(B.h,Math.ceil(y1-.5));y<e;y++){const Y=y+.5;let l=1e9,r=-1e9;for(let j=0,k=n-1;j<n;k=j++)if(ys[j]<=Y!=ys[k]<=Y){const x=xs[j]+(Y-ys[j])*(xs[k]-xs[j])/(ys[k]-ys[j]);if(x<l)l=x;if(x>r)r=x}for(let x=Math.max(0,Math.ceil(l-.5)),i=y*W+x,b=Math.min(W,Math.ceil(r-.5));x<b;x++,i++)if(I[i]==1){I[i]=2;const c=P[i];P[i]=deep?(c>>>1&0x7f7f7f|0xff000000)>>>0:(c-(c>>>2&0x3f3f3f)|0xff000000)>>>0}}}}
// płaski wielokąt świecący, z testem głębi: płomienie i iskry
function g3glow(B,C,pts,c,al=16){let k=0;for(const p of pts){const q=g3at(B,C,p);if(q.z<C.near)return;gA[k]=q.x;gA[k+1]=q.y;gA[k+2]=1/q.z;gA[k+3]=c[0];gA[k+4]=c[1];gA[k+5]=c[2];k+=8}gT.fill(px3(c[0],c[1],c[2]));for(let j=8;j+8<k;j+=8)g3tri(B,0,j,j+8,{al,tx:null},0,true)}
// ciemny kontur jak w ręcznie rysowanych duszkach: na zewnątrz i tam, gdzie jedna część zasłania drugą
function g3ink(B,c='#0a0a16',inner=1.07){const{w,h,s,p,z}=B,q=c?c32(c):0;for(let y=1;y<h-1;y++)for(let x=1,i=y*w+1;x<w-1;x++,i++){if(s[i]<3){if(s[i-1]>=3||s[i+1]>=3||s[i-w]>=3||s[i+w]>=3){if(s[i]==0){if(q)p[i]=q}else p[i]=(p[i]>>>1&0x7f7f7f|0xff000000)>>>0}continue}if(!inner)continue;const a=z[i]*inner;if(s[i-1]>=3&&z[i-1]>a||s[i+1]>=3&&z[i+1]>a||s[i-w]>=3&&z[i-w]>a||s[i+w]>=3&&z[i+w]>a)p[i]=(p[i]>>>1&0x7f7f7f|0xff000000)>>>0}}
// jasny obrys wokół obiektu o danym numerze
function g3edge(B,id,c){const{w,h,s,p}=B,q=c32(c);for(let y=1;y<h-1;y++)for(let x=1,i=y*w+1;x<w-1;x++,i++)if(s[i]!=id&&(s[i-1]==id||s[i+1]==id||s[i-w]==id||s[i+w]==id))p[i]=q}
const g3clear=(B,c=0)=>{B.p.fill(c);B.z.fill(0);B.s.fill(0)};
const g3show=B=>{B.g.putImageData(B.im,0,0);return B.c};
// faktura z funkcji malującej; boki muszą być potęgą dwójki
const g3tex=(w,h,f,keep=0)=>{const[,g]=mk(w,h);f(g,w,h);return{w,h,keep,d:new Uint32Array(g.getImageData(0,0,w,h).data.buffer)}};
