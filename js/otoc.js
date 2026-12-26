// Obal ze všech stran na stránce výrobku: krabičkou i kelímkem se dá točit prstem nebo myší, tlačítko Otočit ukáže zadní stranu a zpátky.
// Blender dodal jen nasvícení (rendery/otoc.py a otoc_sklad.py): světlo D, odlesky S a stín T (vše odmocninou). Tvar i potisk E počítá grafická karta, takže je pohyb plynulý a písmo ostré v každém úhlu.
// Krabička: 48 úhlů dokola, mezi sousedními se světlo prolíná. Kelímek je kulatý, světlo stojí a jezdí jen potisk a vroubky víčka (V, 6 poloh v jedné rozteči).
// Čísla kamery jsou stejná jako ve scénách b7 a b30, proto plátno v klidu sedí přesně pod obrázkem. Bez WebGL 2, bez skriptu a v tisku zůstává obyčejný obrázek.
(()=>{
const P=document.querySelector('[data-otoc]'), tl=P&&P.querySelector('.ot-tl'), img=P&&P.querySelector('img.vy'); if(!tl||!img||!window.WebGL2RenderingContext) return;
const hlas=P.querySelector('[role=status]'), bezPohybu=matchMedia('(prefers-reduced-motion:reduce)'), KR=P.dataset.otoc==='krabicka', N=48, RAD=Math.PI/180;
const c=KR?{w:2100,h:1420,el:21,cil:[1.15,2.45],mm:108.6,vy:[400,360,1180,768],st:[200,200,1900,1200],pred:-13,zad:167,rad:.17,stred:[.4703,.5237],sir:.5367,vys:.3468}
          :{w:1900,h:1080,el:11,cil:[1.6,1.85],mm:168,vy:[290,130,842,784],st:[0,0,1900,1080],pred:-3,zad:135,rad:.2075};
const f=n=>Number(n).toFixed(7), v=(...a)=>`vec${a.length}(${a.map(f)})`, e=c.el*RAD, vyrez=a=>v(a[0]/c.w,a[1]/c.h,a[2]/c.w,a[3]/c.h);
// kolikrát se spočítá každý bod, aby byly hrany krabičky hladké: na obyčejném monitoru 8×, na jemném displeji stačí 4×
const VZ=devicePixelRatio<1.5?[[1,-3],[-1,3],[5,1],[-3,-5],[-5,5],[-7,-1],[3,7],[7,-7]].map(a=>a.map(x=>x/16)):[[-1,-3],[3,-1],[1,3],[-3,1]].map(a=>a.map(x=>x/8));
const VS=`#version 300 es
precision highp float;uniform vec4 M;out vec2 p;void main(){vec2 u=vec2((gl_VertexID<<1)&2,gl_VertexID&2);p=M.xy+u*M.zw;gl_Position=vec4(u.x*2.-1.,1.-u.y*2.,0,1);}`;
const SPOLU=`#version 300 es
precision highp float;precision highp sampler2DArray;in vec2 p;out vec4 o;uniform float A,Z;uniform vec2 d;
const vec3 KA=${v(c.cil[0],-60*Math.cos(e),c.cil[1]+60*Math.sin(e))};const vec2 F=${v(c.mm/36,c.mm/36*c.w/c.h)},C=${v(Math.cos(e),Math.sin(e))};const vec4 VY=${vyrez(c.vy)},ST=${vyrez(c.st)};const vec3 STIN=vec3(10,60,40)/255.;
vec3 paprsek(vec2 q){float x=(q.x-.5)/F.x,y=(.5-q.y)/F.y;return vec3(x,C.x+y*C.y,y*C.x-C.y);}
vec2 obraz(vec3 X){vec3 q=X-KA;float z=q.y*C.x-q.z*C.y;return vec2(.5+F.x*q.x/z,.5-F.y*(q.y*C.y+q.z*C.x)/z);}
vec4 stin(float t){return vec4(STIN,1)*max(0.,t*t+(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)/200.*step(.01,t))*Z;}
vec3 toc(vec3 x,float a){float k=cos(a),s=sin(a);return vec3(k*x.x-s*x.y,s*x.x+k*x.y,x.z);}
vec3 ton(vec3 x){x=mix(1.-.4*exp((.6-x)/.4),x,step(x,vec3(.6)));x=mix(1.055*pow(max(x,1e-5),vec3(1./2.4))-.055,x*12.92,step(x,vec3(.0031308)));return x+.24*(x-.5)*x*(1.-x);}`;   // ton = stejná křivka jako retus.py (exp 1.18 je už v datech, kontrast .12)
const FS=SPOLU+(KR?`
uniform sampler2DArray D,S,T,E;uniform vec4 K;const vec3 CB=vec3(.55,1.75,1.7),HB=vec3(5.25,1.4,1.7);
vec3 plocha(vec3 X,vec3 n){return n.z>.5?vec3(X.x/10.5+.5,.5-X.y/2.8,2):n.y<-.5?vec3(X.x/10.5+.5,.5-X.z/3.4,0):n.y>.5?vec3(.5-X.x/10.5,.5-X.z/3.4,1):vec3(.5+n.x*X.y/2.8,.5-X.z/3.4,3);}
vec4 bod(vec2 q,vec3 ro){vec3 rd=toc(paprsek(q),-A),m=1./rd,n=m*ro,k=abs(m)*HB,a=-n-k,b=k-n;float t=max(max(a.x,a.y),a.z);if(t>min(min(b.x,b.y),b.z)) return vec4(0);
n=-sign(rd)*step(a.yzx,a.xyz)*step(a.zxy,a.xyz);vec3 X=ro+rd*t,u=plocha(X,n),x=toc(paprsek(q+vec2(d.x,0)),-A),y=toc(paprsek(q+vec2(0,d.y)),-A);float h=dot(abs(n),HB)-dot(n,ro);
vec2 gx=plocha(ro+x*h/dot(n,x),n).xy-u.xy,gy=plocha(ro+y*h/dot(n,y),n).xy-u.xy,l=vec2(0);float w=0.;
for(int i=0;i<2;i++){float uh=i==0?A-K.z*K.w:A+(1.-K.z)*K.w;vec3 W=CB+toc(X,uh);float g=(i==0?1.-K.z:K.z)*smoothstep(0.,.16,dot(toc(n,uh),normalize(KA-W)))+1e-5;vec3 r=vec3((obraz(W)-VY.xy)/VY.zw,i==0?K.x:K.y);l+=g*vec2(textureLod(D,r,0.).r,textureLod(S,r,0.).r);w+=g;}
l/=w;l*=l*1.6;return vec4(ton(l.y*mix(vec3(.831,1,.896),vec3(.9,1,.845),smoothstep(.15,.4,l.y))+l.x*vec3(.7307+.1521*l.x,1,.8346+.0938*l.x)*textureGrad(E,u,gx*.6,gy*.6).rgb),1);}   // odstín světla změřený z renderů: čím tmavší plocha, tím víc zeleně od podlahy
void main(){vec3 ro=toc(KA-CB,-A);vec4 s=(${VZ.map(([x,y])=>`bod(p+d*vec2(${f(x)},${f(y)}),ro)`).join('+')})/${f(VZ.length)};
vec3 r=paprsek(p),g=vec3((KA-r*KA.z/r.z).xy-CB.xy,0);float x=length(max(abs(toc(g,-A).xy)-HB.xy,0.)),t=0.;x=exp(-.5*x*x);
for(int i=0;i<2;i++){vec3 W=toc(g,(i==0?-K.z:1.-K.z)*K.w*x);t+=(i==0?1.-K.z:K.z)*textureLod(T,vec3((obraz(vec3(CB.xy+W.xy,0))-ST.xy)/ST.zw,i==0?K.x:K.y),0.).r;}
o=s+stin(t)*(1.-s.a);}`:`
uniform sampler2D D,S,T,E,B;uniform sampler2DArray V;const float R=2.5168,RV=2.645,PI=3.14159265,ROZ=PI/60.;
vec3 valec(vec3 r,float R){float a=dot(r.xy,r.xy),b=dot(KA.xy,r.xy),g=max(b*b-a*(dot(KA.xy,KA.xy)-R*R),0.);vec3 X=KA-r*(b+sqrt(g))/a;return vec3(atan(X.x,-X.y),X.z,g/(a*R*R));}   // azimut, výška, natočení ke kameře (0 = obrys)
vec4 vicko(vec2 x,float k,float f){float a=x.x-f;return texture(V,vec3((obraz(vec3(RV*sin(a),-RV*cos(a),x.y))-vec2(VY.x,VY.y))/vec2(VY.z,VY.w*336./784.),k));}
void main(){vec3 w=valec(paprsek(p),RV);vec2 q=(p-VY.xy)/VY.zw,x=w.xy,g=step(vec2(0),q)*step(q,vec2(1));vec4 s=texture(B,q)*g.x*g.y;
float f=mod(A,ROZ)/ROZ*6.,k=floor(f),n=f-k,m=smoothstep(3.,3.03,x.y)*(1.-smoothstep(3.97,4.,x.y))*smoothstep(.01,.05,w.z);if(m>0.) s=mix(s,mix(vicko(x,k,n*ROZ/6.),vicko(x,mod(k+1.,6.),(n-1.)*ROZ/6.),n),m);
x=valec(paprsek(p),R).xy;vec2 a=valec(paprsek(p+vec2(d.x,0)),R).xy,b=valec(paprsek(p+vec2(0,d.y)),R).xy;float h=2.*abs(b.y-x.y);vec2 M=vec2(1./(2.*PI),-1./2.7),u=vec2(x.x-A,x.y-.2)*M+vec2(.5,1);
if(s.a>0.&&x.y>.2022-h&&x.y<2.8978+h){vec2 r=(q-vec2(0,150./784.))/vec2(1,634./784.);vec3 l=texture(D,r).rgb,z=texture(S,r).rgb,e=textureGrad(E,vec2(u.x,clamp(u.y,.001,.999)),(a-x)*M,(b-x)*M).rgb;s.rgb=ton(z*z*1.6+l*l*1.6*e)*s.a;}
o=s+stin(texture(T,(p-ST.xy)/ST.zw).r)*(1.-s.a);}`);

let gl=null, pl=null, U=null, hotovo=null, ma=false;             // plátno vznikne, až když si návštěvník na obal sáhne
let A=c.pred, m=0, q=0, rych=0, cilM=0, beh=null, tah=null, bezi=0, minule=0;   // úhel ve stupních, přiblížení 0-1, kolik z obrázku už nahradilo plátno, rychlost dojezdu
const stahni=async n=>{const r=await fetch(P.dataset.cesta+n+'.webp');if(!r.ok) throw Error(n);return r.blob()}, obr=async(n,o)=>createImageBitmap(await stahni(n),o);
const nastav=(typ,j)=>{gl.activeTexture(gl.TEXTURE0+j);gl.bindTexture(typ,U.t[j]??=gl.createTexture())};
const filtr=(typ,mapy,w=gl.CLAMP_TO_EDGE)=>{if(mapy) gl.generateMipmap(typ);gl.texParameteri(typ,gl.TEXTURE_MIN_FILTER,mapy?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);gl.texParameteri(typ,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(typ,gl.TEXTURE_WRAP_S,w);gl.texParameteri(typ,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);const x=mapy&&gl.getExtension('EXT_texture_filter_anisotropic');if(x) gl.texParameterf(typ,x.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(8,gl.getParameter(x.MAX_TEXTURE_MAX_ANISOTROPY_EXT)))};
// pruh snímků pod sebou -> vrstvy textury; stahuje se najednou, rozbaluje po jednom, ať telefonu nedojde paměť
const pole=async(j,jm,souboru,vPruhu,druh,mapy,o)=>{const Y=gl.TEXTURE_2D_ARRAY;let zalozeno=false;
  const data=Array.from({length:souboru},(_,i)=>stahni(souboru>1?jm+i:jm));Promise.all(data).catch(()=>{});
  for(let i=0;i<souboru;i++){const b=await createImageBitmap(await data[i],o),h=b.height/vPruhu,kusy=await Promise.all(Array.from({length:vPruhu},(_,k)=>createImageBitmap(b,0,k*h,b.width,h,o)));
    nastav(Y,j);if(!zalozeno){zalozeno=true;gl.texStorage3D(Y,mapy?Math.floor(Math.log2(Math.max(b.width,h)))+1:1,gl[druh[0]],b.width,h,souboru*vPruhu)}
    kusy.forEach((k,n)=>{gl.texSubImage3D(Y,0,0,0,i*vPruhu+n,k.width,k.height,1,gl[druh[1]],gl.UNSIGNED_BYTE,k);k.close()});b.close()}nastav(Y,j);filtr(Y,mapy)};
const obrazek=async(j,jm,druh,mapy,o,w)=>{const b=await obr(jm,o);nastav(gl.TEXTURE_2D,j);gl.texImage2D(gl.TEXTURE_2D,0,gl[druh[0]],gl[druh[1]],gl.UNSIGNED_BYTE,b);b.close();filtr(gl.TEXTURE_2D,mapy,w)};
const R=['R8','RED'], RGB=['RGBA8','RGBA'], BARVA=['SRGB8_ALPHA8','RGBA'], SYROVE={premultiplyAlpha:'none',colorSpaceConversion:'none'}, PREDEM={premultiplyAlpha:'premultiply'};
const nahraj=()=>hotovo??=(async()=>{
  pl=document.createElement('canvas');pl.className='ot-pl';pl.setAttribute('aria-hidden','true');gl=pl.getContext('webgl2',{alpha:true,antialias:false});if(!gl) throw Error('webgl');
  const pr=gl.createProgram();for(const [t,s] of [[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,FS]]){const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);gl.attachShader(pr,x)}gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(pr)+gl.getAttachedShaders(pr).map(x=>gl.getShaderInfoLog(x)).join(' '));gl.useProgram(pr);
  U={t:[]};for(const n of ['M','A','Z','d','K']) U[n]=gl.getUniformLocation(pr,n);['D','S','T','E','B','V'].forEach((n,j)=>gl.uniform1i(gl.getUniformLocation(pr,n),j));gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);
  await Promise.all(KR?[pole(0,'k-d',8,6,R,false,SYROVE),pole(1,'k-s',8,6,R,false,SYROVE),pole(2,'k-p',4,12,R,false,SYROVE),pole(3,'k-e',1,4,BARVA,true,SYROVE)]
    :[obrazek(0,'j-d',RGB,false,SYROVE),obrazek(1,'j-s',RGB,false,SYROVE),obrazek(2,'j-p',R,false,SYROVE),obrazek(3,'j-e',BARVA,true,SYROVE,gl.REPEAT),obrazek(4,'j-z',RGB,true,PREDEM),pole(5,'j-v',1,6,RGB,false,PREDEM)]);
  if(gl.isContextLost()) throw Error('kontext');pl.addEventListener('webglcontextlost',zpet);img.before(pl);ma=true;velikost();
})().catch(x=>{console.warn('Otáčení obalu:',x.message);zpet();tl.hidden=true;P.classList.remove('ot');throw x});
const zpet=()=>{ma=false;hotovo=null;beh=tah=null;A=c.pred;m=q=rych=cilM=0;img.style.opacity='';pl?.remove();P.classList.remove('ot-t')};   // zase obyčejný obrázek
const velikost=()=>{if(!ma) return;const s=Math.min(devicePixelRatio||1,2.5),r=P.getBoundingClientRect(),w=Math.round(r.width*s),h=Math.round(r.height*s);if(pl.width!==w||pl.height!==h){pl.width=w;pl.height=h}kresli()};
const kresli=()=>{
  const r=P.getBoundingClientRect(),i=img.getBoundingClientRect();let [l,t,w]=[i.left-r.left,i.top-r.top,i.width];
  if(KR){const W=Math.min(.9*r.width/c.sir,.86*r.height/c.vys),x=(a,b)=>a+(b-a)*m;l=x(l,r.width/2-c.stred[0]*W);t=x(t,r.height/2-c.stred[1]*W*c.h/c.w);w=x(w,W)}
  const h=w*c.h/c.w,a=((A%360)+360)%360/360*N,k=Math.floor(a);
  gl.viewport(0,0,pl.width,pl.height);gl.uniform4f(U.M,-l/w,-t/h,r.width/w,r.height/h);gl.uniform2f(U.d,r.width/w/pl.width,r.height/h/pl.height);gl.uniform1f(U.A,((A%360)+360)%360*RAD);gl.uniform1f(U.Z,KR?q:1);gl.uniform4f(U.K,k%N,(k+1)%N,a-k,2*Math.PI/N);
  gl.drawArrays(gl.TRIANGLES,0,3);pl.style.visibility=q?'':'hidden';img.style.opacity=q?1-q:''};
const krok=t=>{const dt=Math.min(.05,Math.max(0,(t-minule)/1000));minule=t;let dal=false;
  if(beh){beh.t??=t;const x=Math.min(1,(t-beh.t)/beh.ms),y=x<.5?4*x*x*x:1-(2-2*x)**3/2;A=beh.a+(beh.b-beh.a)*y;m=beh.m+(cilM-beh.m)*y;if(x<1) dal=true;else beh=null}
  else{if(!tah&&rych){A+=rych*dt;rych*=Math.exp(-dt/.34);if(Math.abs(rych)<5) rych=0;else dal=true}if(Math.abs(cilM-m)>.0008){m+=(cilM-m)*(1-Math.exp(-dt*7));dal=true}else m=cilM}
  const cq=cilM||beh?1:0;   // obrázek zhasne hned na začátku, zpátky se rozsvítí, až je krabička na svém místě
  if(q!==cq){q=KR?Math.min(1,Math.max(0,q+Math.sign(cq-q)*dt/.24)):cq;dal=true}
  kresli();if(dal||tah) requestAnimationFrame(krok);else bezi=0};
const jed=()=>{if(!bezi&&ma){bezi=1;minule=performance.now();requestAnimationFrame(krok)}};
const rozdil=(a,b)=>Math.abs(((a-b)%360+540)%360-180);
const otoc=async()=>{const cekam=setTimeout(()=>tl.dataset.stav='ceka',160);try{await nahraj()}catch{return}finally{clearTimeout(cekam);delete tl.dataset.stav}
  const kPredni=rozdil(A,c.zad)<90,cil=kPredni?c.pred:c.zad;let b=cil;while(b<A+20) b+=360;while(b-360>A+20) b-=360;rych=0;cilM=kPredni?0:1;
  if(bezPohybu.matches){A=b;m=cilM;q=cilM;beh=null;kresli()}else{beh={ms:620+3.6*(b-A),a:A,b,m};   // začátek určí první snímek, po zaseknutí by performance.now() bylo napřed
    minule=performance.now();jed()}
  hlas.textContent=kPredni?'Přední strana.':'Zadní strana: '+P.dataset.zada};
tl.addEventListener('click',otoc);
// tažení: do strany točí, nahoru a dolů se dál roluje stránkou
const predem=()=>nahraj().catch(()=>{});P.addEventListener('pointerenter',x=>x.pointerType==='mouse'&&predem());P.addEventListener('focusin',predem);   // prst nahrává, až když jede do strany, ať samotné rolování nestahuje data
P.addEventListener('pointerdown',x=>{if(!x.isPrimary){tah=null;rych=0;return void P.classList.remove('ot-t')}   // druhý prst zvětšuje stránku, obal se přitom netočí
  if(x.button||x.target.closest('.ot-tl')) return;tah={id:x.pointerId,x:x.clientX,x0:x.clientX,y0:x.clientY,t:x.timeStamp,jede:false};if(beh&&ma){beh=null;rych=0}});
P.addEventListener('pointermove',x=>{if(!tah||x.pointerId!==tah.id) return;
  if(!tah.jede){const dx=x.clientX-tah.x0;if(Math.abs(dx)<(x.pointerType==='mouse'?3:7)) return;if(!ma) return void predem();tah.jede=true;tah.x=x.clientX;rych=0;cilM=1;P.setPointerCapture(x.pointerId);P.classList.add('ot-t')}
  const w=KR?Math.min(.9*P.clientWidth/c.sir,.86*P.clientHeight/c.vys):img.clientWidth,uh=(x.clientX-tah.x)/(c.rad*w)/RAD,dt=Math.max(1,x.timeStamp-tah.t)/1000;A+=uh;rych+=(uh/dt-rych)*Math.min(1,dt/.05);tah.x=x.clientX;tah.t=x.timeStamp;jed()});
const pust=x=>{if(!tah||x.pointerId!==tah.id) return;const jela=tah.jede;if(!jela||x.timeStamp-tah.t>90||bezPohybu.matches) rych=0;rych=Math.max(-900,Math.min(900,rych));tah=null;P.classList.remove('ot-t');if(jela) jed()};
P.addEventListener('dragstart',x=>x.preventDefault());P.addEventListener('pointerup',pust);P.addEventListener('pointercancel',pust);
new ResizeObserver(velikost).observe(P);
P.uhel=async(a,priblizeni=1)=>{if(a!==undefined){await nahraj();A=a;m=cilM=priblizeni;q=1;beh=null;rych=0;kresli()}return A};   // pro kontrolní snímky, nahrávky a zkoušky; bez čísla jen řekne úhel
P.classList.add('ot');tl.hidden=false;
})();
