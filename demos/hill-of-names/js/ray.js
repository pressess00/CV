// Rzutowanie promieni jak w 1993: pierwsza osoba w jaskini i w grze na wrogim komputerze.
// Ściany 64x64, 16 stopni światła z rastrem, kolory 12-bitowe.
const lum=d=>[...Array(16)].map((_,l)=>{const o=new Uint32Array(d.length),k=(l+1)/16/17,q=v=>Math.min(15,Math.round(v*k))*17;for(let i=0;i<d.length;i++){const p=d[i];if(p>>>24>99)o[i]=(0xff000000|q(p>>>16&255)<<16|q(p>>>8&255)<<8|q(p&255))>>>0}return o});
const rtex=(f,w=64,h=64)=>{const[c,g]=mk(w,h);f(g);return{w,h,l:lum(new Uint32Array(g.getImageData(0,0,w,h).data.buffer))}};
// postać narysowana funkcją używającą X, z nogami na środku dołu
const rspr=(w,h,f)=>rtex(g=>{g.translate(w>>1,h-2);const was=X;X=g;try{f()}finally{X=was}},w,h);
const rbuf={};
function rayDraw(W,x0,y0,vw,vh){const key=vw+'x'+vh,B=rbuf[key]||(rbuf[key]=(()=>{const[c,g]=mk(vw,vh),im=g.createImageData(vw,vh);return{c,g,im,p:new Uint32Array(im.data.buffer),z:new Float32Array(vw)}})()),{p,z}=B;
 W.vp=[x0,y0,vw,vh];const c=Math.cos(W.a),s=Math.sin(W.a),F=vw/1.4*(W.zoom||1),hz=(vh>>1)+Math.round((W.bob||0)-(W.pit||0)*F),lv=(t,x,y)=>{const l=W.light*16/(1+t*t*W.fall)+BAY[(y&3)*4+(x&3)]/16-1;return l<0?-1:l>15?15:l|0},fl=W.floor,ce=W.ceil;
 for(let y=0;y<vh;y++){const up=y<hz,d=up?hz-y-.5:y-hz+.5,row=y*vw;if(d<1){p.fill(0xff000000,row,row+vw);continue}const t=.5*F/d,T=up?ce:fl;for(let x=0;x<vw;x++){const u=(x+.5-vw/2)/F,l=lv(t*(1+Math.abs(u)*.12),x,y);if(l<0){p[row+x]=0xff000000;continue}const wx=W.px+t*(c-s*u),wy=W.py+t*(s+c*u);p[row+x]=T.l[l][((wy-Math.floor(wy))*64|0)*64+((wx-Math.floor(wx))*64|0)]}}
 for(let x=0;x<vw;x++){const u=(x+.5-vw/2)/F,dx=c-s*u,dy=s+c*u;let mx=W.px|0,my=W.py|0;const ex=Math.abs(1/dx),ey=Math.abs(1/dy),sx=dx<0?-1:1,sy=dy<0?-1:1;let tx=(dx<0?W.px-mx:mx+1-W.px)*ex,ty=(dy<0?W.py-my:my+1-W.py)*ey,side=0,k=0;for(let i=0;i<40&&!k;i++){W.seen[my*W.w+mx]=1;if(tx<ty){tx+=ex;mx+=sx;side=0}else{ty+=ey;my+=sy;side=1}k=W.g[my*W.w+mx]}
  const t=Math.max(.05,side?ty-ey:tx-ex);z[x]=t;const h=F/t,T=W.tex[(k||1)-1],o=side?W.px+t*dx:W.py+t*dy,cx=(o-Math.floor(o))*64|0,y1=Math.max(0,Math.round(hz-h/2)),y2=Math.min(vh,Math.round(hz+h/2)),st=64/h;let v=(y1-(hz-h/2)+.5)*st;for(let y=y1;y<y2;y++,v+=st){const l=lv(t*(side?1.12:1),x,y);p[y*vw+x]=l<0?0xff000000:T.l[l][(v&63)*64+cx]}}
 const list=[...W.spr,...W.foes,...W.balls].map(o=>{const a=o.x-W.px,b=o.y-W.py;return{o,t:a*c+b*s,u:b*c-a*s}}).filter(q=>q.t>.18).sort((a,b)=>b.t-a.t);
 for(const{o,t,u}of list){const T=o.tex,h=F*o.s/t,w=h*T.w/T.h,xl=vw/2+u/t*F-w/2,yb=hz+(.5-(o.z||0))*F/t,yt=yb-h;for(let x=Math.max(0,Math.ceil(xl));x<Math.min(vw,xl+w);x++){if(z[x]<t)continue;const cx=(x-xl)/w*T.w|0;for(let y=Math.max(0,Math.ceil(yt));y<Math.min(vh,yb);y++){const l=o.glow||W.heat?15:Math.max(0,lv(t,x,y)),q=T.l[l][((y-yt)/h*T.h|0)*T.w+cx];if(q)p[y*vw+x]=W.heat&&!o.door?hotC((q&255)+(q>>8&255)+(q>>16&255)):q}}}
 if(W.heat)for(let i=0;i<p.length;i++)if(p[i]>>>24!=254)p[i]=coolC(p[i])
 B.g.putImageData(B.im,0,0);X.drawImage(B.c,x0,y0)}
// labirynt z pokojami; odl: odległość od wejścia
function maze(seed,w,h,rooms){const r=rng(seed),g=new Uint8Array(w*h).fill(1),at=(x,y)=>y*w+x,st=[[1,1]];g[at(1,1)]=0;
 while(st.length){const[x,y]=st[st.length-1],n=[[2,0],[-2,0],[0,2],[0,-2]].filter(([a,b])=>x+a>0&&y+b>0&&x+a<w-1&&y+b<h-1&&g[at(x+a,y+b)]);if(!n.length){st.pop();continue}const[a,b]=pick(n,r);g[at(x+a/2,y+b/2)]=0;g[at(x+a,y+b)]=0;st.push([x+a,y+b])}
 for(let i=0;i<rooms;i++){const rw=3+(r()*2|0)*2,rh=3+(r()*2|0)*2,x=1+(r()*((w-rw)/2|0))*2,y=1+(r()*((h-rh)/2|0))*2;for(let b=0;b<rh;b++)for(let a=0;a<rw;a++)if(x+(a|0)<w-1&&y+b<h-1)g[at(x+a|0,y+b|0)]=0}
 for(let i=0;i<w*h/16;i++){const x=1+r()*(w-2)|0,y=1+r()*(h-2)|0;if(g[at(x,y)]&&(!g[at(x-1,y)]&&!g[at(x+1,y)]||!g[at(x,y-1)]&&!g[at(x,y+1)]))g[at(x,y)]=0}
 const odl=new Int16Array(w*h).fill(-1),q=[at(1,1)];odl[q[0]]=0;for(const i of q)for(const d of[1,-1,w,-w])if(!g[i+d]&&odl[i+d]<0){odl[i+d]=odl[i]+1;q.push(i+d)}
 for(let i=0;i<w*h;i++)if(g[i])g[i]=1+(r()<.22?1:0)+(r()<.08?1:0);return{w,h,g,odl,far:q.at(-1),cells:q,r,seen:new Uint8Array(w*h)}}
const cellAt=(W,i)=>({x:i%W.w+.5,y:(i/W.w|0)+.5});
const rayFree=(W,x,y,q=.2)=>![[q,q],[q,-q],[-q,q],[-q,-q]].some(([a,b])=>W.g[(y+b|0)*W.w+(x+a|0)]);
function raySee(W,x0,y0,x1,y1){const n=Math.ceil(hyp(x1-x0,y1-y0)*6);for(let i=1;i<n;i++)if(W.g[(lerp(y0,y1,i/n)|0)*W.w+(lerp(x0,x1,i/n)|0)])return false;return true}
function rayStart(W){W.px=1.5;W.py=1.5;W.a=W.g[1*W.w+2]?1.5708:0;W.spr=[];W.foes=[];W.balls=[];W.bob=0;W.step=0;W.cd=0;W.fl=0;W.recoil=0;W.pit=0;W.zoom=1;eye.x=160;eye.y=100;MS.dx=MS.dy=0;return W}
// mysz: celownik jest tam, gdzie ręka, A i D krok w bok; same strzałki: obrót
function rayWalk(W,sp,z){const m=MS.on,[vx0,vy0,vw,vh]=W.vp||[0,0,320,200],F0=vw/1.4,[ta,tp]=eyeTick(F0*(W.zoom||1),F0,z,vx0+vw/2,vy0+vh/2),f=K.u-K.d,s=m?K.r-K.l:0;W.a+=ta+(m?0:(K.r-K.l)*.05/(W.zoom||1));W.pit=m||coarse()?clamp((W.pit||0)+tp,-.34,.34):(W.pit||0)*.85;const c=Math.cos(W.a),d=Math.sin(W.a),h=hyp(f,s)||1,vx=(c*f-d*s)/h*sp,vy=(d*f+c*s)/h*sp;if(rayFree(W,W.px+vx,W.py))W.px+=vx;if(rayFree(W,W.px,W.py+vy))W.py+=vy;if(f||s){W.step+=.16;if(!calm)W.bob=Math.sin(W.step)*2}else W.bob*=.8;if(W.cd>0)W.cd--;if(W.fl>0)W.fl--;W.recoil*=.8}
// kto jest pod celownikiem
function rayAim(W,wide=1){const[x0,y0,vw,vh]=W.vp||[0,0,320,200],F=vw/1.4*(W.zoom||1),kx=(eye.x-x0-vw/2)/F,ky=(eye.y-y0-vh/2-(W.bob||0))/F+(W.pit||0),c=Math.cos(W.a),s=Math.sin(W.a);let best=null,bt=99;for(const e of W.foes){const a=e.x-W.px,b=e.y-W.py,t=a*c+b*s,u=Math.abs(b*c-a*s-kx*t),v=.5-(e.z||0)-ky*t;if(t>.2&&t<bt&&u<e.s*.3*wide+t*.035&&v>-.04-t*.045&&v<e.s+.04+t*.045&&raySee(W,W.px,W.py,e.x,e.y)){best=e;bt=t}}return[best,bt]}
// wspólny rozum wrogów: widzi, podchodzi, rzuca; przyspieszyć lub zwolnić: e.sp, e.rate
function rayFoes(W,onHit){for(const e of W.foes){e.ph=(e.ph||0)+1;if(e.pain>0){e.pain--;continue}const dx=W.px-e.x,dy=W.py-e.y,d=hyp(dx,dy)||1,see=d<e.see&&raySee(W,e.x,e.y,W.px,W.py);e.mv=0;if(see)e.awake=1;
  if(e.awake&&(d>(e.melee?.45:2.2)||!see)){const n=see?[dx/d,dy/d]:e.dir||[0,0];if(!see&&e.ph%40==0)e.dir=pick([[1,0],[-1,0],[0,1],[0,-1]]);const x=e.x+n[0]*e.sp,y=e.y+n[1]*e.sp;if(rayFree(W,x,e.y,.24))e.x=x;if(rayFree(W,e.x,y,.24))e.y=y;e.mv=1}
  if(e.melee){if(d<.7&&--e.cd<=0){e.cd=e.rate;onHit(e)}}else if(see&&--e.cd<=0){e.cd=e.rate*(.7+Math.random()*.6);e.atk=14;const a=Math.atan2(dy,dx)+(Math.random()-.5)*.12;W.balls.push({x:e.x+Math.cos(a)*.3,y:e.y+Math.sin(a)*.3,vx:Math.cos(a)*e.bs,vy:Math.sin(a)*e.bs,tex:e.btex,s:e.bsz,z:.36,glow:1,l:160,by:e});sfx.shot()}
  if(e.atk>0)e.atk--}
 W.balls=W.balls.filter(b=>{b.x+=b.vx;b.y+=b.vy;if(--b.l<0||W.g[(b.y|0)*W.w+(b.x|0)])return false;if(hyp(b.x-W.px,b.y-W.py)<.26){onHit(b.by);return false}return true})}
function rayMap(W,x,y,k){R(X,x-1,y-1,W.w*k+2,W.h*k+2,'rgba(0,0,10,.6)');for(let i=0;i<W.g.length;i++)if(W.seen[i]&&!W.g[i])R(X,x+i%W.w*k,y+(i/W.w|0)*k,k,k,'#665544');R(X,x+W.px*k-1,y+W.py*k-1,3,3,'#ff3322');R(X,x+(W.px+Math.cos(W.a)*1.4)*k,y+(W.py+Math.sin(W.a)*1.4)*k,1,1,'#ffee88')}
