// Malé doplňky. Bez JavaScriptu je všechen obsah čitelný a odkazy fungují.
(()=>{
const $$=(s,k=document)=>[...k.querySelectorAll(s)], koren=document.documentElement, uzke=matchMedia('(max-width:559px)');
// hlavička: nahoře leží na panelu, po odrolování je z ní bílá pilulka
{const c=document.createElement('i');c.style.cssText='position:absolute;top:0;left:0;width:1px;height:12px';c.setAttribute('aria-hidden','true');document.body.prepend(c);new IntersectionObserver(z=>koren.classList.toggle('hlava-plna',!z[0].isIntersecting)).observe(c)}
// nástup: nadpisy a zvířata přijedou jednou, když se k nim dojde. Co je vidět hned, zůstane na místě.
if(!matchMedia('(prefers-reduced-motion:reduce)').matches){
  // prvek počká jen tehdy, když při načtení ještě není vidět. Zvíře schované pod okrajem dlaždice prohlížeč jako viditelné nehlásí, proto se u něj sleduje dlaždice.
  const nastupuj=o=>{const m=new Map(), io=new IntersectionObserver(z=>z.forEach(x=>{if(x.isIntersecting){m.get(x.target).classList.remove('ceka');io.unobserve(x.target)}}),o);return (cil,e)=>{m.set(cil,e);e.classList.add('ceka');io.observe(cil)}};
  const nadpis=nastupuj({rootMargin:'0px 0px -12% 0px'}), zvire=nastupuj({threshold:.4}), karta=nastupuj({rootMargin:'0px 0px -10% 0px'}), dole=e=>e.getBoundingClientRect().top>innerHeight;
  $$('.nastup').forEach(e=>dole(e)&&nadpis(e,e)); $$('.vykoukne').forEach(e=>dole(e)&&zvire(e.closest('li')||e.parentElement,e));
  // dlaždice a karty v jedné řadě přijedou po sobě, pod sebou každá sama
  $$('.mriz,.kroky ol,.bal-mr,.postup,.cl-mr').forEach(m=>{let n=0, y=null;[...m.children].forEach(e=>{n=e.offsetTop===y?n+1:0;y=e.offsetTop;if(!dole(e)) return;e.style.setProperty('--i',n);e.classList.add('vstup');karta(e,e);e.addEventListener('transitionend',x=>x.target===e&&x.propertyName==='transform'&&!e.classList.contains('ceka')&&e.classList.remove('vstup'))})});
  // vrstvy pod obvazem: kde prohlížeč neumí pohyb podle rolování, rozloží se jednou, až je panel vidět (styl.css)
  {const v=document.querySelector('.vrstvy');if(v&&!CSS.supports('animation-timeline:view()')&&dole(v)) nastupuj({threshold:.55})(v.querySelector('.vr-s'),v)}
  // pes v patičce zavrtí ocasem, když se k němu dojede, a pak znovu jen na najetí myší
  const oc=document.querySelector('.pata-pes animate'); if(oc?.beginElement){const p=oc.closest('svg');let t=-1e4;const vrt=()=>{const n=performance.now();if(n-t>1400){t=n;oc.beginElement()}};new IntersectionObserver((z,io)=>{if(z[0].isIntersecting){setTimeout(vrt,250);io.disconnect()}},{threshold:.75}).observe(p);p.addEventListener('pointerenter',e=>e.pointerType==='mouse'&&vrt())}}
// mrknutí: proužek políček s víčky, složený z fotky, se položí přes oči. Vrátí funkci (zavřít, podržet, otevřít v ms). Políčka jsou po stejných krocích, zrychlení a zpomalení dělá čas.
const vicka=async(fotka,trida,soubor,p)=>{const s=document.createElement('span'),i=document.createElement('i'),o=new Image();s.className='mrk '+trida;s.setAttribute('aria-hidden','true');o.alt='';o.src=`/argevid/img/mrk-${soubor}.webp`;i.append(o);s.append(i);await o.decode();fotka.after(s);
  return (zavrit,drzet,otevrit)=>{const T=zavrit+drzet+otevrit,k=[{t:0,n:0}],cas=(x,m)=>m*Math.acos(1-2*x)/Math.PI;for(let j=1;j<=p;j++) k.push({t:cas((j-.5)/p,zavrit),n:j});for(let j=p-1;j>=0;j--) k.push({t:zavrit+drzet+cas((p-j-.5)/p,otevrit),n:j});k.push({t:T,n:0});
    o.animate(k.map(({t,n})=>({offset:Math.min(1,t/T),transform:`translateY(${-100*n/(p+1)}%)`,easing:'steps(1,jump-end)'})),T)}};
// pes a kočka v úvodu občas mrknou: pes rychle, kočka pomalu, jak to kočky dělají, když jsou v klidu. Víčka se stáhnou až po načtení stránky.
{const z=document.querySelector('.hero-z');if(z&&!matchMedia('(prefers-reduced-motion:reduce)').matches&&!navigator.connection?.saveData&&z.animate) addEventListener('load',()=>setTimeout(async()=>{
  const m=uzke.matches?'-m':'',[pes,koc,naTlacitko]=await (window.pohled?window.pohled(z,m):Promise.reject()).catch(()=>Promise.all([vicka(z.querySelector('.h-pes'),'h-pes','pes'+m,5),vicka(z.querySelector('.h-kocka'),'h-kocka','kocka'+m,12)])).catch(()=>[]);if(!koc) return;
  // pár mrknutí po příjezdu na úvod, pak klid; znovu, až když se na něj člověk vrátí
  let cekam=[],bezi=0;const rada=[[500,()=>pes(75,55,130)],[1500,()=>koc(460,300,620)],[2900,()=>naTlacitko?.()],[4600,()=>pes(75,55,130)],[4950,()=>pes(75,40,130)],[8200,()=>koc(460,260,620)],[10400,()=>pes(75,55,130)]];
  const pust=()=>{if(bezi) return;bezi=1;cekam=rada.map(([t,f],j)=>setTimeout(()=>{if(!document.hidden) f();if(j===rada.length-1) bezi=0},t))},stuj=()=>{cekam.forEach(clearTimeout);bezi=0};
  new IntersectionObserver(x=>x[0].isIntersecting?pust():stuj(),{threshold:.6}).observe(z)},900),{once:true})}
// ukázky a karty výhod: stáhnou se, až když se k nim člověk blíží. Každá se jednou předvede a skončí na ostrém obrázku.
{const sit=navigator.connection, K=[]; if(!matchMedia('(prefers-reduced-motion:reduce)').matches&&!sit?.saveData&&!/2g/.test(sit?.effectiveType||'')&&document.createElement('video').canPlayType('video/mp4; codecs="avc1.640028"')){
  let sam=true;
  // kočka na kartě výhod je průhledný klip: Safari a všechno na iPhonu umí HEVC, ostatní WebM
  const u=navigator.userAgent, wk=/AppleWebKit/.test(u)&&!/Chrome\/|Chromium|Edg\/|Firefox\/|Android/.test(u), alfa=document.createElement('video').canPlayType(wk?'video/mp4; codecs="hvc1"':'video/webm; codecs="vp9"')?wk?'.mov':'.webm':'';
  // hraje vždy jedna ukázka po druhé; na kartách výhod se další rozběhne, už když předchozí doznívá (ms od začátku)
  const pusti={'v-gel':1300,'v-kocka':2900};
  const stav=(k,s)=>{k.s=s;if(k.tl){k.tl.dataset.stav=s;k.tl.setAttribute('aria-label',s==='hraje'?k.tl.dataset.stop:k.jmeno)}};
  const dal=()=>{if(document.hidden) return;const plno=K.some(k=>k.s==='hraje'&&!k.volno),k=K.find(k=>k.s==='ceka'&&k.vidi&&(sam||!k.tl)&&(!plno||k.gel));if(k?.v.src&&(!k.koc||k.ted)) spust(k,1)};
  // kočka si sedne a za chvíli jednou pomalu mrkne
  const sedi=k=>{k.f.classList.remove('na-klipu','prijde');k.v.remove();vicka(k.f.querySelector('img'),'mrk-s','kocka-sedi',12).then(m=>setTimeout(()=>k.kus&&!document.hidden&&m(460,300,620),1500)).catch(()=>{})};
  // klip se schová, až je obrázek pod ním opravdu načtený, jinak by na pomalém připojení po dohrání zůstalo prázdno
  const konec=k=>{stav(k,'konec');const i=k.f.querySelector('img'),h=()=>{if(k.s!=='konec') return;if(k.koc) sedi(k);else k.f.classList.remove('na-klipu','klip-hned')};if(k.koc||!i.naturalWidth) i.decode().catch(()=>{}).then(h);else h();dal()};
  // když se klip nerozběhne (úsporný režim iPhonu, pomalé připojení), kočka přijede jako obrázek a ostatní karty se prolnou do hotového
  const nejde=k=>{k.v.pause();if(!k.koc||k.jede) return konec(k);const i=k.f.querySelector('img');stav(k,'konec');i.classList.add('ceka');sedi(k);i.offsetWidth;i.classList.add('vykoukne');i.classList.remove('ceka');dal()};
  const hraj=k=>k.v.play().catch(()=>{if(k.s==='hraje'&&k.v.paused) nejde(k)});
  // iPhone data dopředu nestáhne, proto se klip ukáže až ve chvíli, kdy opravdu běží
  const spust=(k,auto)=>{if(!auto) K.forEach(x=>{if(x!==k&&x.s==='hraje'){x.v.pause();konec(x)}});if(k.v.ended||k.s==='konec') k.v.currentTime=0;stav(k,'hraje');k.f.classList.remove('klip-hned');hraj(k);if(auto&&!k.jede) setTimeout(()=>{if(k.s==='hraje'&&!k.jede&&!document.hidden) nejde(k)},2200)};
  const blizko=new IntersectionObserver(z=>z.forEach(x=>{if(!x.isIntersecting) return;blizko.unobserve(x.target);const k=K.find(k=>k.f===x.target),{v}=k,cesta='/argevid/video/'+k.f.dataset.klip;
    // první snímek se ukáže předem, ještě mimo obrazovku; když už je obrázek vidět, prolne se. Safari ho dostane jako obrázek, protože klip předem nenačte.
    const prvni=()=>{if(k.s==='ceka'&&!k.vidi) k.f.classList.add('na-klipu',...k.kus?[]:['klip-hned'])};
    if(!k.koc&&(wk||k.gel)){const i=new Image();i.onload=()=>{v.poster=i.src;prvni()};i.src=cesta+'-0.webp'}
    v.addEventListener('loadeddata',()=>{if(k.tl) k.tl.hidden=false;prvni()},{once:true});
    v.addEventListener('playing',()=>{if(k.s==='konec') return;if(!k.jede){if(k.koc) setTimeout(()=>k.s==='hraje'&&!document.hidden&&konec(k),9000);const p=pusti[k.f.dataset.klip];if(p) setTimeout(()=>{k.volno=1;dal()},p)}k.jede=1;k.f.classList.add('na-klipu')});
    // když se stahování uprostřed zasekne, po čtyřech vteřinách se ukáže hotový obrázek a na řadu jde další
    v.addEventListener('waiting',()=>{const c=v.currentTime;if(k.jede) setTimeout(()=>k.s==='hraje'&&v.currentTime===c&&!document.hidden&&nejde(k),4000)});
    v.addEventListener('ended',()=>konec(k));v.addEventListener('error',()=>{if(k.s==='konec') return;if(k.koc) return nejde(k);v.remove();if(k.tl) k.tl.hidden=true;konec(k)});
    v.src=cesta+(k.koc?alfa:'.mp4');v.load();dal()}),{rootMargin:'700px 0px'});
  // rozběhne se, až je obrázek skoro celý na obrazovce (nízkou stačí vyplnit, gelu stačí horní část); když z ní při hraní odjede, skončí a pustí další na řadu
  const videt=new IntersectionObserver(z=>{z.forEach(x=>{const k=K.find(k=>k.f===x.target),v=x.intersectionRect.height;k.kus=v>0;k.vidi=v>=(k.gel?.6:.85)*Math.min(x.boundingClientRect.height,innerHeight);if(k.koc&&k.vidi) k.cas??=setTimeout(()=>{k.ted=1;dal()},400);if(k.s==='hraje'&&!k.kus){k.v.pause();konec(k)}});dal()},{threshold:[...Array(21)].map((_,i)=>i/20)});
  $$('[data-klip]').forEach(f=>{const koc=f.dataset.klip==='v-kocka',gel=f.dataset.klip==='v-gel';if((koc&&!alfa)||((koc||gel)&&f.getBoundingClientRect().top<innerHeight)) return;if(koc){f.classList.add('prijde');f.querySelector('img').classList.remove('vykoukne','ceka')}const v=document.createElement('video'),tl=f.querySelector('.klip-tl'),k={f,v,tl,koc,gel,jmeno:tl?.getAttribute('aria-label')};v.muted=v.playsInline=true;v.preload='auto';v.tabIndex=-1;v.setAttribute('aria-hidden','true');v.setAttribute('muted','');v.setAttribute('playsinline','');v.disablePictureInPicture=v.disableRemotePlayback=true;f.querySelector('img').after(v);K.push(k);stav(k,'ceka');
    tl?.addEventListener('click',()=>{if(k.s==='hraje'){sam=false;k.v.pause();stav(k,'ceka')}else spust(k)});blizko.observe(f);videt.observe(f)});
  document.addEventListener('visibilitychange',()=>{if(document.hidden) return;K.forEach(k=>{if(k.s==='hraje'&&k.v.paused&&!k.v.ended) hraj(k)});dal()})}}
// video s celým postupem se přehraje v okně přes stránku, na telefonu ve verzi na výšku; ovládání je vlastní, ať vypadá všude stejně a nepřekrývá obraz
{const d=document.querySelector('.kino');if(d?.showModal){
  const o=d.querySelector('.kino-v'),t=d.querySelector('.klip-tl'),r=d.querySelector('input'),n=o.querySelector('p'),hrat=t.getAttribute('aria-label');let v,src,cas;
  const stav=s=>{t.dataset.stav=s;t.setAttribute('aria-label',s==='hraje'?t.dataset.stop:hrat)},rekni=(x,po=0)=>{clearTimeout(cas);cas=setTimeout(()=>{n.textContent=x},po)};
  const ukaz=()=>{const c=v?.duration||0,q=c?v.currentTime/c:0;r.value=q*1000;r.style.setProperty('--p',q*100+'%');r.setAttribute('aria-valuetext',`${Math.round(q*c)} z ${Math.round(c)} sekund`)},bezi=()=>{if(!v||v.paused) return;ukaz();requestAnimationFrame(bezi)};
  const pust=()=>{rekni('Načítám video',700);v.play().catch(()=>{if(!v?.error){rekni('');stav('ceka')}})};
  const zrus=()=>{const x=v;v=null;clearTimeout(cas);n.textContent='';if(x){x.pause();x.removeAttribute('src');x.load();x.remove()}};
  const nacti=()=>{zrus();const x=v=document.createElement('video');x.muted=x.playsInline=true;x.setAttribute('playsinline','');x.disablePictureInPicture=x.disableRemotePlayback=true;x.preload='auto';ukaz();stav('hraje');
    const na=(j,f)=>x.addEventListener(j,()=>x===v&&f());
    na('playing',()=>{rekni('');stav('hraje');bezi()});na('waiting',()=>rekni('Načítám video',700));na('pause',()=>x.ended||x.error||stav('ceka'));na('ended',()=>{stav('konec');ukaz()});na('seeked',()=>{ukaz();if(x.paused&&!x.ended) stav('ceka')});na('error',()=>{rekni('Video se nepodařilo načíst.');stav('konec')});na('click',prepni);
    x.src=src;o.prepend(x);pust()};
  const prepni=()=>{if(v.error) nacti();else if(v.paused) pust();else v.pause()};
  t.addEventListener('click',prepni);r.addEventListener('input',()=>{if(v?.duration){v.currentTime=r.value/1000*v.duration;r.style.setProperty('--p',r.value/10+'%')}});
  $$('[data-video]').forEach(a=>a.addEventListener('click',e=>{if(e.metaKey||e.ctrlKey||e.shiftKey) return;e.preventDefault();src=a.getAttribute('href').replace('.mp4',uzke.matches?'-tel.mp4':'.mp4');d.showModal();nacti()}));
  d.addEventListener('click',e=>(e.target===d||e.target.closest('.kino-z'))&&d.close());d.addEventListener('close',()=>{v?.pause();setTimeout(()=>d.open||zrus(),300)})}}
// na telefonu jsou otázky i obsah článku zpočátku sbalené, ať je vidět, co všechno na stránce je
if(uzke.matches) $$('.otazky details[open]').forEach(d=>d.open=false);
{const o=document.querySelector('.cl-o'),m=matchMedia('(max-width:1180px)');if(o){const n=()=>o.open=!m.matches;n();m.addEventListener('change',n);o.addEventListener('click',e=>m.matches&&e.target.closest('a')&&(o.open=false))}}
// menu
const mt=document.querySelector('.menu-tl'); if(mt){const prep=o=>{koren.classList.add('menu-hyb');koren.classList.toggle('menu-otevrene',o);mt.setAttribute('aria-expanded',o);document.querySelectorAll('main,footer').forEach(x=>x.inert=o)};mt.addEventListener('click',()=>prep(mt.getAttribute('aria-expanded')!=='true'));document.addEventListener('keydown',e=>{if(e.key==='Escape'&&koren.classList.contains('menu-otevrene')){prep(false);mt.focus()}});matchMedia('(min-width:1181px)').addEventListener('change',()=>{prep(false);koren.classList.remove('menu-hyb')});}
// průvodce: na počítači je vždy otevřená jedna odpověď, na mobilu jde i zavřít
$$('[data-pruvodce]').forEach(p=>{const v=$$('.pr-volba',p);const vybrana=()=>v.find(x=>x.getAttribute('aria-expanded')==='true');const vyber=b=>{v.forEach(x=>{const o=document.getElementById(x.getAttribute('aria-controls')),a=x===b;x.setAttribute('aria-expanded',a);o.toggleAttribute('data-aktivni',a)})};
  if(uzke.matches) vyber(null); uzke.addEventListener('change',()=>{if(!uzke.matches&&!vybrana()) vyber(v[0])});
  v.forEach(b=>b.addEventListener('click',()=>{const byl=b.getAttribute('aria-expanded')==='true';if(byl&&!uzke.matches) return;const y=b.getBoundingClientRect().top;vyber(byl?null:b);if(uzke.matches) window.scrollBy({top:b.getBoundingClientRect().top-y,behavior:'instant'})}))});
// formuláře: kontrola polí, odesílání se napojí při spuštění
const zprava=p=>p.validity.valueMissing?(p.dataset.chybi||'Vyplňte e-mail.'):p.validity.typeMismatch?'Zkontrolujte e-mail, například jmeno@domena.cz.':'';
// kartička na telefonu: formulář se rozbalí až na přání, ať stránka nekončí dlouhým dotazníkem
$$('.ka-vic').forEach(b=>b.addEventListener('click',()=>{const f=document.getElementById(b.getAttribute('aria-controls'));f.classList.add('je');b.setAttribute('aria-expanded','true');f.querySelector('input').focus()}));
$$('[data-form]').forEach(f=>{f.noValidate=true;const pole=$$('input,textarea',f).filter(p=>p.type!=='checkbox');const kontrola=p=>{const c=document.getElementById(p.getAttribute('aria-describedby')),t=zprava(p);p.setAttribute('aria-invalid',!!t);if(c){c.textContent=t;c.hidden=!t}return !t};
  pole.forEach(p=>p.addEventListener('input',()=>p.getAttribute('aria-invalid')==='true'&&kontrola(p)));
  f.addEventListener('submit',e=>{e.preventDefault();const s=pole.filter(p=>!kontrola(p));if(s.length) return s[0].focus();const h=f.querySelector('.hotovo');h.textContent='Náhled webu: formulář je v pořádku, odesílání napojíme před spuštěním.';h.hidden=false})});
// počet kusů a cena
$$('[data-nakup]').forEach(f=>{const i=f.querySelector('input'),c=f.querySelector('[data-celkem]'),h=f.querySelector('.hotovo');const pr=()=>{const n=Math.min(20,Math.max(1,parseInt(i.value,10)||1));c.textContent=(n*f.dataset.cena).toLocaleString('cs-CZ')+'\u00a0Kč';return n};
  $$('[data-ks]',f).forEach(b=>b.addEventListener('click',()=>{i.value=pr()+ +b.dataset.ks;i.value=pr()}));i.addEventListener('input',pr);i.addEventListener('blur',()=>i.value=pr());f.addEventListener('submit',e=>{e.preventDefault();h.textContent='Náhled webu: pokladnu napojíme před spuštěním.';h.hidden=false;h.scrollIntoView({block:'nearest'})})});
// článek: v obsahu je vyznačená část, kterou člověk zrovna čte
{const od=new Map($$('.cl-obsah a').map(x=>[x.hash.slice(1),x]));if(od.size){const n=$$('.cl-text>[id]').filter(e=>od.has(e.id)), io=new IntersectionObserver(()=>{const t=n.filter(e=>e.getBoundingClientRect().top<172).pop();od.forEach(l=>l.removeAttribute('aria-current'));t&&od.get(t.id).setAttribute('aria-current','true')},{rootMargin:'-172px 0px 0px 0px',threshold:[0,1]});n.forEach(e=>io.observe(e))}}
// cookies
const ck=document.getElementById('cookies');$$('[data-cookies]').forEach(b=>b.addEventListener('click',()=>ck.showModal()));
})();
