// Ulepszenia obrazu na starym sprzęcie: krążące kolory wody, cienie chmur, zmierzch, polegli zostają.
function waterFrames(){if(!M.rx)return null;const cols=wat(M.biome).slice(6),x0=M.rx-22,r=rng(31);
 const dots=[];for(let i=0;i<MH*1.4;i++){const y=r()*MH|0;dots.push([y,3+r()*(RW-10),2+r()*5,r()*4|0])}
 return[0,1,2,3].map(k=>{const[c,g]=mk(RW+44,MH);for(const[y,dx,w,p]of dots){if(M.br.some(b=>y>=b.y-1&&y<b.y+b.h+5))continue;const q=(p+k)&3;R(g,river(y)-x0+dx,y+q,w,1,cols[q])}return c})}
function water(){if(M.water===undefined)M.water=waterFrames();if(M.water&&V.k==0)X.drawImage(M.water[(S.tick>>3)&3],PX(M.rx-22),PY(0),(RW+44)*V.z,MH*V.z)}
// półcień: chmury przyciemniają to, co pod nimi
function clouds(){const sh=.16*(1-(S.W?Math.max(S.W.grey,S.W.fog):0));if(sh<.03)return;const r=rng(77);for(let i=0;i<(MW+900)*(MH+700)/88000;i++){const x=(r()*(MW+900)+S.tick*.18*(1+i%2*.3))%(MW+900)-450,y=r()*(MH+700)-350,w=40+r()*50,cx=PX(x),cy=PY(y),z=V.z;if(cx<-120*z||cx>320+120*z||cy<-60||cy>260)continue;
  X.fillStyle=`rgba(0,16,40,${sh.toFixed(2)})`;for(let j=-4;j<=4;j++){const h=Math.sqrt(1-(j/4.5)**2)*w;X.fillRect(Math.round(cx-h*z+(j%2)*5),Math.round(cy+j*5*z),Math.round(h*2*z),Math.ceil(5*z))}}}
function dusk(){if(S.raid||S.light<=0||S.light>4200)return;const k=S.light>1500?(4200-S.light)/2700:S.light/1500;const a=Math.round(k*6)/6*.28;if(a>0)R(X,0,0,320,200,`rgba(255,96,24,${a})`)}
// wygląd każdego żołnierza zależy od imienia
const SKIN=['#ffbb88','#eeaa77','#cc8855','#ffcc99','#aa6644'],HAT=['#99aa33','#778833','#aa9944','#667755','#887733'],looks={};
function look(n){if(!looks[n]){let h=7;for(const c of n)h=(h*31+c.charCodeAt(0))%9973;const c=kit(armyId());looks[n]={...c,s:SKIN[h%5],h:lift3(c.h,[1,.86,1.12,.94,1.05][(h>>3)%5])}}return looks[n]}
function corpse(x,y,col){if(!M)return;M.corpses=M.corpses||[];M.corpses.push({x,y,c:col,t:S.tick,f:Math.random()<.5?-1:1});if(M.corpses.length>60)M.corpses.shift()}
// upadek w trzech klatkach, potem ciało leży
function body(x,y,o){const k=Math.min(3,(S.tick-o.t)/6|0),f=o.f,c=o.c;if(k<2){R(X,x-3+f*k*2,y-9+k*3,7,6,c.b);R(X,x-2+f*k*4,y-13+k*4,5,4,c.s);R(X,x-3+f*k*5,y-15+k*4,7,3,c.h);R(X,x-2,y-3,5,3,c.d);return}
 R(X,x-7,y-1,15,3,k>2?'#771111':'rgba(0,0,0,.3)');R(X,x-5,y-3,9,3,c.b);R(X,f>0?x+4:x-8,y-4,4,4,c.s);R(X,f>0?x+7:x-10,y-5,3,4,c.h);R(X,f>0?x-9:x+4,y-2,5,2,c.d)}
