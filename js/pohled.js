// Pes a kočka v úvodu se dívají za kurzorem: nejdřív oči, za nimi se pomalu natočí hlava. Když se myš zastaví, vrátí se pohledem ke čtenáři.
// Fotka se kreslí na síť bodů a každý se posune podle toho, jak daleko je od krku (kopečky K: x, y, šířka, výška, vyvýšení). Čumák se tak pohne nejvíc, uši skoro vůbec, hruď stojí. V klidu je obraz stejný jako fotka pod ním.
// web.js zavolá pohled(úvod, '-m' na telefonu) a dostane mrknutí psa, mrknutí kočky a pohled na tlačítko; když WebGL není, nakreslí si víčka sám. Souřadnice jsou v bodech fotky, při výměně fotky se musí změřit znovu.
(()=>{
const ZV=[
 {t:'h-pes',mrk:'pes',V:[1000,1211],oci:[473,435.5,26,20.5,.12, 691,435,26,20,-.17],J:.5,vic:[428,386,308,98,6],
  K:[585,480,300,380,.55, 585,665,125,150,.40, 585,600,62,52,.12, 345,60,110,130,-.10, 830,60,110,130,-.10],osa:[585,900,690,960],
  hl:[34,20,.030],ok:[6.2,3.2],rych:[4.6,15]},
 {t:'h-kocka',mrk:'kocka',V:[640,1068],oci:[206.7,234.9,29,22.1,.55, 355,237.2,29.3,22.4,-.47],J:.45,vic:[160,184,244,104,13],
  K:[280,265,165,190,.55, 279,335,62,55,.28, 279,318,26,24,.10, 128,40,55,70,-.08, 448,45,55,70,-.08],osa:[280,480,390,600],
  hl:[19,11,.028],ok:[9,4.4],rych:[3,9]}];
const N=[36,44], OKRAJ=.05;   // síť a rezerva kolem fotky, aby se uši při úklonu neuřízly
const VS=`#version 300 es
precision highp float;uniform vec2 V;uniform vec3 H;uniform float K[25];uniform vec4 A,Q;out vec2 p;
void main(){int i=gl_VertexID/6,k=gl_VertexID%6;vec2 b=vec2(i%${N[0]},i/${N[0]})+vec2(k==1||k==2||k==4,k==2||k==4||k==5);p=(b/vec2(${N[0]}.,${N[1]}.)*Q.zw+Q.xy)*V;
float d=0.;for(int j=0;j<25;j+=5){vec2 q=(p-vec2(K[j],K[j+1]))/vec2(K[j+2],K[j+3]);d+=K[j+4]*exp(-dot(q,q));}
vec2 r=p-A.xy,o=p+(1.-smoothstep(A.z,A.w,p.y))*(d*H.xy+H.z*vec2(-r.y,r.x));gl_Position=vec4(((o/V-Q.xy)/Q.zw*2.-1.)*vec2(1,-1),0,1);}`;
const FS=`#version 300 es
precision highp float;in vec2 p;out vec4 o;uniform sampler2D F,M;uniform vec2 V,G;uniform vec4 R;uniform float J,B,O[10];uniform vec2 S;
void main(){vec2 q=p;for(int i=0;i<10;i+=5){vec2 e=p-vec2(O[i],O[i+1]);float c=cos(O[i+4]),s=sin(O[i+4]);q-=G*(1.-smoothstep(J,1.,length(vec2(c*e.x+s*e.y,c*e.y-s*e.x)/vec2(O[i+2],O[i+3]))));}
vec2 u=q/V;o=texture(F,u,B)*float(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.);vec2 m=(p-R.xy)/R.zw;vec4 b=textureLod(M,vec2(m.x,(S.x+m.y)/S.y),0.);if(S.x>0.&&m.x>0.&&m.x<1.&&m.y>0.&&m.y<1.)o=b+o*(1.-b.a);}`;
const zvire=async(c,z,mala)=>{
  const fotka=z.querySelector('img.'+c.t), vic=new Image(); vic.src=z.dataset['mrk'+c.mrk[0].toUpperCase()+c.mrk.slice(1)].replace('.webp',mala+'.webp');
  const [f,v]=await Promise.all([fotka.decode().then(()=>createImageBitmap(fotka,{premultiplyAlpha:'premultiply'})),vic.decode().then(()=>createImageBitmap(vic,{premultiplyAlpha:'premultiply'}))]);
  const obal=document.createElement('span'), pl=document.createElement('canvas'), gl=pl.getContext('webgl2',{alpha:true,antialias:false,powerPreference:'low-power'}); if(!gl) throw 0;
  obal.className='mrk '+c.t; obal.setAttribute('aria-hidden','true'); pl.style.position='absolute'; obal.append(pl);
  const pr=gl.createProgram(); for(const [t,s] of [[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,FS]]){const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);gl.attachShader(pr,x)} gl.linkProgram(pr); if(!gl.getProgramParameter(pr,gl.LINK_STATUS)) throw 0; gl.useProgram(pr);
  const u=n=>gl.getUniformLocation(pr,n), uH=u('H'), uG=u('G'), uS=u('S'), uB=u('B'), uQ=u('Q');
  [f,v].forEach((b,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,b);for(const w of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D,w,gl.CLAMP_TO_EDGE);if(!i) gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,i?gl.LINEAR:gl.LINEAR_MIPMAP_LINEAR);b.close()});
  gl.uniform1i(u('F'),0);gl.uniform1i(u('M'),1);gl.uniform2fv(u('V'),c.V);gl.uniform1fv(u('K'),c.K);gl.uniform4fv(u('A'),c.osa);gl.uniform1fv(u('O'),c.oci);gl.uniform1f(u('J'),c.J);gl.uniform4fv(u('R'),c.vic.slice(0,4));
  let cil=[0,0], h=[0,0,0,0], o=[0,0,0,0], m=null, posledni='', misto='';   // h a o: dvojice kroků za sebou, pohyb se rozjede i zastaví plynule
  const kresli=n=>{const g=[c.hl[0]*h[2],c.hl[1]*h[3],-c.hl[2]*h[2],c.ok[0]*o[2],c.ok[1]*o[3],n].map(x=>+x.toFixed(4)),k=g.join();if(k===posledni) return;posledni=k;
    gl.viewport(0,0,pl.width,pl.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.uniform3f(uH,g[0],g[1],g[2]);gl.uniform2f(uG,g[3],g[4]);gl.uniform2f(uS,n,c.vic[4]);gl.drawArrays(gl.TRIANGLES,0,N[0]*N[1]*6)};
  const krok=(s,k,dt)=>{const a=1-Math.exp(-k*dt);for(let i=0;i<2;i++){s[i]+=(cil[i]-s[i])*a;s[i+2]+=(s[i]-s[i+2])*a}};
  // mrknutí: víčka mají políčka po stejných krocích, zrychlení a zpomalení dělá čas
  const policko=t=>{if(!m) return 0;const [T0,a,b,e]=m,x=t-T0,n=c.vic[4]-1,l=q=>.5-.5*Math.cos(Math.PI*q);if(x>=a+b+e){m=null;return 0}return Math.round(n*(x<a?l(Math.max(0,x)/a):x<a+b?1:1-l((x-a-b)/e)))};
  return {fotka,obal,pl,c,
    // plátno leží přesně na bodech displeje a fotku v něm posadí tam, kde ji kreslí prohlížeč (Q), s podobnou ostrostí (B): výměna obrázku za plátno pak není poznat
    velikost(){const s=Math.min(devicePixelRatio||1,3),r=fotka.getBoundingClientRect(),b=obal.getBoundingClientRect(),z=x=>Math.round(x*s),l=z(r.left+scrollX),t=z(r.top+scrollY),w=z(r.right+scrollX)-l,v=z(r.bottom+scrollY)-t,k=[s,l,t,w,v].join();
      if(!r.width||k===misto) return;misto=k;const x=Math.ceil(w*OKRAJ),y=Math.ceil(v*OKRAJ);pl.width=w+2*x;pl.height=v+2*y;Object.assign(pl.style,{left:(l-x)/s-b.left-scrollX+'px',top:(t-y)/s-b.top-scrollY+'px',width:pl.width/s+'px',height:pl.height/s+'px'});
      gl.uniform4f(uQ,-x/w,-y/v,pl.width/w,pl.height/v);gl.uniform1f(uB,s>1.4?0:-.3);posledni='';kresli(0)},
    na(x,y){cil=[x,y]}, mrkni(...a){m=[performance.now(),...a]},
    snimek(t,dt){krok(h,c.rych[0],dt);krok(o,c.rych[1],dt);kresli(policko(t));return !!m||[0,1].some(i=>Math.abs(cil[i]-h[i+2])>.002||Math.abs(cil[i]-o[i+2])>.002)},
    stred(){const r=fotka.getBoundingClientRect(),q=c.oci;return [r.left+r.width*(q[0]+q[5])/2/c.V[0],r.top+r.height*(q[1]+q[6])/2/c.V[1],r.width]}};
};
window.pohled=async(z,mala)=>{
  const Z=await Promise.all(ZV.map(c=>zvire(c,z,mala))); await Promise.all(z.getAnimations({subtree:true}).map(a=>a.finished));
  // výměna: plátno se nad fotkou rozsvítí, fotka pod ním pak zhasne; teprve potom se začnou hýbat
  await Promise.all(Z.map(async q=>{q.fotka.after(q.obal);q.velikost();await q.obal.animate([{opacity:0},{opacity:1}],180).finished;await q.fotka.animate([{opacity:1},{opacity:0}],180).finished;q.fotka.style.opacity=0}));
  const zrus=()=>Z.forEach(q=>{q.obal.remove();q.fotka.style.opacity=''}); Z.forEach(q=>q.pl.addEventListener('webglcontextlost',zrus));
  new ResizeObserver(()=>Z.forEach(q=>q.velikost())).observe(z);
  let bezi=0, minule=0, klid=0, kde=null, vidi=true;
  const smycka=t=>{const dt=Math.max(0,Math.min(.05,(t-minule)/1000));minule=t;
    if(kde) Z.forEach(q=>{const [x,y,w]=q.stred(),n=(d,r)=>Math.tanh(d/r);q.na(n(kde[0]-x,w*.95),n(kde[1]-y,w*.8))}); else Z.forEach(q=>q.na(0,0));
    let dal=false;Z.forEach(q=>{dal=q.snimek(t,dt)||dal});if(dal&&vidi) requestAnimationFrame(smycka);else bezi=0};
  const jed=()=>{if(!bezi&&vidi){bezi=1;Z.forEach(q=>q.velikost());minule=performance.now();requestAnimationFrame(smycka)}};
  const na=(x,y,ms)=>{kde=[x,y];clearTimeout(klid);klid=setTimeout(()=>{kde=null;jed()},ms);jed()};
  new IntersectionObserver(x=>{vidi=x[0].isIntersecting;if(vidi) jed()}).observe(z);
  addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&vidi) na(e.clientX,e.clientY,4200)},{passive:true});
  addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'&&vidi) na(e.clientX,e.clientY,1500)},{passive:true});
  document.documentElement.addEventListener('pointerleave',()=>{kde=null;jed()});
  // jednou po příjezdu se oba podívají na tlačítko v úvodu, pokud zrovna nesledují myš
  const naTlacitko=()=>{const t=z.closest('.hero').querySelector('.akce a')?.getBoundingClientRect();if(t&&!kde) na(t.left+t.width/2,t.top+t.height/2,1650)};
  return [...Z.map(q=>(...a)=>{q.mrkni(...a);jed()}),naTlacitko];
};
})();
