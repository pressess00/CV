// Kraina za granicą: świat nie kończy się na krawędzi mapy. Ziemia za nią to lustro tej samej bitmapy
// (zero dodatkowej pamięci), las jest własny, a granicę znaczą słupy i pas zaoranej ziemi.
const RIM=700, OVER=500; // ile lasu rośnie dalej i jak daleko sięga kamera
const fold=(a,n)=>{const m=2*n;a=((a%m)+m)%m;return a<n?a:m-1-a};
const postImg=(()=>{const[c,g]=mk(36,42);R(g,12,40,14,2,'rgba(0,20,0,.4)');for(let i=0;i<5;i++)R(g,16,26+i*3,4,3,i%2?'#eeeedd':'#cc2222');R(g,19,26,1,15,'rgba(0,0,0,.3)');R(g,15,24,6,2,'#eeeedd');return c})();
function makeRim(seed,path){const r=rng(seed+577),B=BI[M.biome],L=M.rim=[],step=40,thin=M.biome=='desert'?.4:1,P=path.filter((_,i)=>i%4==0);
 const clear=(x,y,m)=>{const a=fold(x,MW),b=fold(y,MH);return!(M.rx&&x>0&&x<MW&&a>river(b)-m&&a<river(b)+RW+m)&&!paved(a,b,m)&&!P.some(p=>Math.abs(p[0]-a)<m+8&&Math.abs(p[1]-b)<m+8)};
 for(let gy=-RIM;gy<MH+RIM;gy+=step)for(let gx=-RIM;gx<MW+RIM;gx+=step){const x=gx+r()*step,y=gy+r()*step,q=r(),k=r(),d=Math.max(-x,x-MW,14-y,y-MH);if(d<16||q>(d<110?.42:.72)*thin||!clear(x,y,12))continue;L.push({x,y,im:treeImg[B.tr[k<.5?0:1]]})}
 const post=(x,y)=>{if(clear(x,y,4))L.push({x,y,im:postImg})};for(let x=22;x<MW;x+=44){post(x,13);post(x,MH-1)}for(let y=52;y<MH-20;y+=44){post(3,y);post(MW-3,y)}}
// pas zaoranej ziemi wzdłuż granicy
function rimStrip(g){const c=BI[M.biome].d;for(let i=0;i<MW;i+=3){R(g,i,(i*7%3),3,9,c[i%3]);R(g,i,MH-9-(i*5%3),3,9,c[(i+1)%3])}for(let i=0;i<MH;i+=3){R(g,(i*7%3),i,9,3,c[i%3]);R(g,MW-9-(i*5%3),i,9,3,c[(i+1)%3])}}
// osiem luster dookoła mapy w widoku z góry
function rimGround(z){const x0=PX(0),x1=PX(MW),y0=PY(0),y1=PY(MH);if(x0<=0&&x1>=320&&y0<=0&&y1>=200)return;if(V.k==0)R(X,0,0,320,200,BI[M.biome].g[0]);X.imageSmoothingEnabled=false;
 const w=MW*z,up=V.ay>0?V.z*V.c:z;for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){if(!i&&!j)continue;const h=j<0?MH*up:MH*z,x=i<0?x0-w:i?x1:x0,y=j<0?y0-h:j?y1:y0;if(x>=320||x+w<=0||y>=200||y+h<=0)continue;
  X.save();X.translate(x+(i?w:0),y+(j?h:0));X.scale(i?-1:1,j?-1:1);X.drawImage(M.ground,0,0,w,h);X.restore();if(M.water&&V.k==0&&!i){X.save();X.translate(PX(M.rx-22),y+h);X.scale(1,-1);X.drawImage(M.water[(S.tick>>3)&3],0,0,(RW+44)*z,h);X.restore()}}}
// lot za granicą: najpierw ostrzeżenie, potem pilot zawraca sam, szerokim łukiem
const beyond=(x,y)=>Math.max(-x,x-MW,14-y,y-MH);
function rimFly(f){const d=beyond(f.x,f.y);if(!f.back){if(d<=0){f.far=0;return null}if(!f.far)say('Granica! Zawracajcie.',130);f.far=(f.far||0)+1;if(d<100&&f.far<170)return null;f.back=1;f.turn=0;f.side=0;say('Pilot zawraca sam.',130)}
 if(d<-70){f.back=0;f.far=0;return null}
 const tx=clamp(f.x,220,MW-220),ty=clamp(f.y,220,MH-220),e=ang(Math.atan2(ty-f.y,tx-f.x)-f.a);if(!f.side)f.side=e<0?-1:1;const want=Math.abs(e)>2.4?f.side*.036:clamp(e*.05,-.036,.036);f.turn=lerp(f.turn,want,.07);f.a+=f.turn;return[Math.cos(f.a),Math.sin(f.a)]}
// dżip przy granicy sam odbija, zamiast stawać na słupach
function rimJeep(j){const d=beyond(j.x,j.y);if(d<-46||j.v<.3)return;const nx=j.x<46?-1:j.x>MW-46?1:0,ny=j.y<60?-1:j.y>MH-46?1:0,o=Math.cos(j.a)*nx+Math.sin(j.a)*ny;if(o<=.05)return;const e=ang(Math.atan2(M.mid-j.y,MW/2-j.x)-j.a);j.a+=(e<0?-1:1)*.055*clamp(o+.25,0,1)}
