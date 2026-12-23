// Chodzenie po wnętrzach dla botów: sam znajduje drogę w dowolnym układzie. Wczytywane do strony przez addScriptTag.
window.Room=(()=>{
 const clr=()=>{for(const k in K)K[k]=0},P=()=>S.p,JW=49; // JW: najszersza dziura do przeskoczenia
 const run=(f,max=1500)=>{let k=0;while(k++<max&&S.mode=='side'&&!f())tick();clr();return k<=max};
 const key=d=>K[d<0?'l':'r']=1;
 // kawałki podłóg rozcięte ścianami
 const nodes=I=>{const out=[];for(const f of I.F){if(I.crumb.includes(f))continue;let a=f.a;for(const q of walls(I).filter(q=>q.y==f.y&&q.x>f.a&&q.x<f.b).sort((p,q)=>p.x-q.x)){out.push({a,b:q.x-6,y:f.y,st:f.st});a=q.x+6}out.push({a,b:f.b,y:f.y,st:f.st})}return out};
 const at=(N,x,y,d=3)=>N.find(n=>n.y==y&&x>=n.a-d&&x<=n.b+d);
 const below=(N,x,y)=>N.filter(n=>n.y>y&&x>=n.a&&x<=n.b).sort((p,q)=>p.y-q.y)[0];
 const graph=I=>{const N=nodes(I),E=[],add=(f,t,k,o)=>f&&t&&f!=t&&E.push({f,t,k,...o});
  for(const l of I.lad){const t=at(N,l.x,l.t),b=at(N,l.x,l.b);add(b,t,'lad',{l,d:-1});add(t,b,'lad',{l,d:1})}
  for(const h of I.holes){const L=at(N,h.a-4,h.y),R=at(N,h.b+4,h.y);if(h.b-h.a<=JW){add(L,R,'jump',{s:1,x:h.a});add(R,L,'jump',{s:-1,x:h.b})}
   if(!I.crumb.some(c=>c.a==h.a&&c.y==h.y)){add(L,below(N,h.a+9,h.y),'drop',{s:1,x:h.a});add(R,below(N,h.b-9,h.y),'drop',{s:-1,x:h.b})}}
  for(const s of N.filter(n=>n.st)){const c=(s.a+s.b)/2,q=I.step.find(q=>q.a==s.a&&q.y==s.y);add(at(N,c,q.fl),s,'hop',{x:c});add(s,at(N,s.a-9,q.fl),'drop',{s:-1,x:s.a});add(s,at(N,s.b+9,q.fl),'drop',{s:1,x:s.b});
   for(const e of I.edge)if(e.y<s.y&&s.y-e.y<46){const x=clamp(e.x+e.s*9,s.a,s.b);if(Math.abs(x-e.x)<30)add(s,at(N,e.x-e.s*7,e.y),'climb',{e,x})}}
  return{N,E}};
 const path=(g,from,to)=>{const q=[from],w=new Map([[from,null]]);for(const n of q){if(n==to)break;for(const e of g.E)if(e.f==n&&!w.has(e.t)){w.set(e.t,e);q.push(e.t)}}if(!w.has(to))return null;const r=[];for(let n=to;w.get(n);n=w.get(n).f)r.unshift(w.get(n));return r};
 const dead=()=>S.who.hp<=0;
 // idź po jednym kawałku podłogi: strzela, czeka przy ostrzach, skacze nad laserem
 const go=(x,d0=3)=>run(()=>{const I=AB.I,p=P(),d=x-p.x;clr();if(dead())return true;const e=I.gs.find(g=>Math.abs(g.y-p.y)<5&&Math.abs(g.x-p.x)<125&&!split(p.y,g.x,p.x));if(e){if((e.x-p.x)*p.f<0)key(e.x-p.x);else K.f=1;return false}
  if(p.st=='hang'){K.u=S.tick%2;return false}const c=I.chop.find(c=>c.y==p.y&&(c.x-p.x)*Math.sign(d)>0&&Math.abs(c.x-p.x)<17&&Math.abs(c.x-p.x)>6);if(c&&((S.tick+c.o)%CHOP<40||(S.tick+c.o)%CHOP>85))return false;
  if(Math.abs(d)<d0)return true;const s=Math.sign(d);key(d);const h=I.beams.find(h=>!I.off&&h.y==p.y&&(s>0?h.a-p.x:p.x-h.b)<8&&(s>0?h.a-p.x:p.x-h.b)>=-2);if(h&&p.on)K.u=1;return false});
 const step=e=>{const p=P();if(e.k=='lad'){go(e.l.x);return run(()=>{clr();if(dead())return true;K[e.d<0?'u':'d']=1;return p.y==(e.d<0?e.l.t:e.l.b)&&!p.st},400)}
  const done=()=>dead()||p.on&&!p.st&&p.y==e.t.y&&p.x>=e.t.a-3&&p.x<=e.t.b+3;
  if(e.k=='jump'){go(e.x-e.s*24);let up=0;return run(()=>{clr();if(p.st=='hang'){K.u=S.tick%2;return done()}key(e.s);if(!up&&p.on&&(e.x-p.x)*e.s<5){K.u=1;up=1}return up&&(done()||p.on&&p.y>e.f.y)},160)}
  if(e.k=='drop'){go(e.x-e.s*12);return run(()=>{clr();if(p.st=='hang'){K.d=1;return false}if(p.on&&p.y==e.f.y)key(e.s);else if((p.x-e.x)*e.s>9)key(-e.s);return done()||p.on&&p.y>e.f.y},200)}
  if(e.k=='hop'){go(e.x,8);let up=0;return run(()=>{clr();if(!up&&Math.abs(p.vx)>.12)return false;if(p.on&&!up++)K.u=1;return done()||up>1&&p.on},90)}
  go(e.x);let up=0;return run(()=>{clr();if(p.st=='hang'){K.u=S.tick%2;return false}key(-e.e.s);if(p.on&&!up++&&!p.st)K.u=1;return done()||up>1&&p.on&&!p.st},140)};
 // do punktu; false, gdy nie ma drogi
 const to=(x,y,max=40)=>{for(let i=0;i<max&&S.mode=='side'&&!dead();i++){const I=AB.I,p=P();if(!p.on||p.st){run(()=>p.on&&!p.st||p.st=='hang'&&(K.d=1,false),60);clr()}const g=graph(I),a=at(g.N,p.x,p.y,4),b=at(g.N,x,y);if(!a)continue;const r=path(g,a,b);if(!r)return false;if(!r.length){go(x);return true}step(r[0])}return dead()||S.mode!='side'};
 // cały budynek: dźwignia kraty, cel, wyjście
 const inside=()=>{for(let i=0;i<14&&S.mode=='side';i++){while(S.mode=='side'&&dead())tick();if(S.mode!='side')break;const I=AB.I;if(I.got){to(DOOR,GY);continue}if(!to(I.goal,I.gy)&&I.gate&&!I.gate.o)to(I.gate.lx,I.gate.ly)}return S.mode=='out'};
 // z każdego miejsca da się dojść do celu i do drzwi (krata zamknięta: najpierw jej dźwignia)
 const check=I=>{const bad=[],test=(I,n0)=>{const g=graph(I);for(const n of g.N)for(const[x,y,w]of n0)if(n.b-n.a>12&&!path(g,n,at(g.N,x,y)))bad.push([w,n.a|0,n.b|0,n.y])},q=I.gate;if(q&&!q.o){const g=graph(I),s=at(g.N,DOOR,GY);if(!path(g,s,at(g.N,q.lx,q.ly)))bad.push(['krata']);q.o=1;test(I,[[I.goal,I.gy,'cel'],[DOOR,GY,'wyjście']]);q.o=0}else test(I,[[I.goal,I.gy,'cel'],[DOOR,GY,'wyjście']]);
  const g=graph(I);for(const o of[I.lever,I.pc,...I.loot,...I.nook])if(o&&!at(g.N,o.x,o.y))bad.push(['w powietrzu',o.x,o.y]);return bad};
 return{graph,path,to,go,inside,check,run}})();
