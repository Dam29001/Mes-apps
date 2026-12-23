// Micro-animations communes (inspirées des composants gratuits de Gelatin UI, licence MIT + Commons Clause, récrites sans librairie).
// API : Micro.act(bouton, fonction, {busy, done, error, icon}) · Micro.toast(texte, {undo, label, ms}) · Micro.roll(el, nombre)
//       Micro.morph(hôte, texte) · [data-hold] = maintenir pour confirmer · Micro.spring(nom) (ressorts pour shared/relief.js).
// Mouvement réduit : états finaux directs, sans animation.
;(()=>{
if(window.Micro)return
const R=document.documentElement,rm=matchMedia('(prefers-reduced-motion: reduce)'),still=()=>rm.matches
const EASE='cubic-bezier(.23,1,.32,1)',wait=ms=>new Promise(r=>setTimeout(r,ms))
// Ressorts Gelatin : [durée visuelle (s), rebond]
const SP={follow:[.2342,.2845],roll:[.24,.525],pop:[.3075,.4128],lead:[.2138,.061],trail:[.3247,.0697],toast:[.3,.12]}
const spring=n=>{const[vd,b]=SP[n],w=2*Math.PI/(1.2*vd);return{k:w*w,c:2*Math.max(.05,Math.min(1,1-b))*w}}
function curve(n){const{k,c}=spring(n),dt=1/240,pts=[0];let x=0,v=0,t=0,i=0,calm=0
 while(t<2){v+=(-k*(x-1)-c*v)*dt;x+=v*dt;t+=dt;if(++i%4===0)pts.push(+x.toFixed(4));if(Math.abs(x-1)<.002&&Math.abs(v)<.02){if(++calm>30)break}else calm=0}
 pts.push(1);return['linear('+pts.join(',')+')',Math.round(t*1000)+'ms']}
if(!rm.matches&&CSS.supports?.('transition-timing-function','linear(0,1)'))for(const n in SP){const[e,d]=curve(n);R.style.setProperty('--sp-'+n,e);R.style.setProperty('--sp-'+n+'-d',d)}

const css=`
.mi-morph{display:inline-grid;justify-items:center;white-space:pre}.mi-morph>span{grid-area:1/1;display:inline-flex}.mi-morph i{font-style:normal;display:inline-block}
.mi-ico{display:inline-grid;width:1.15em;height:1.15em;flex:none}.mi-ico>*{grid-area:1/1;width:100%;height:100%}
.mi-spin{border-radius:50%;border:2.5px solid currentColor;border-right-color:transparent;animation:miTour .7s linear infinite}
.mi-dots{position:relative;animation:miTour .8s linear infinite}.mi-dots b{position:absolute;left:50%;top:50%;width:var(--s);height:var(--s);border-radius:50%;background:currentColor;transform:rotate(var(--a)) translate(0,-.38em) translate(-50%,-50%)}
.mi-draw path{stroke-dasharray:24;stroke-dashoffset:24;animation:miDraw .36s ${EASE} .06s forwards}
@keyframes miTour{to{transform:rotate(1turn)}}@keyframes miDraw{to{stroke-dashoffset:0}}
.mi-ok{box-shadow:inset 0 0 0 1.5px currentColor!important}
[data-hold]{position:relative;overflow:hidden;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;touch-action:manipulation}
[data-hold] .mi-clip{position:absolute;inset:0;border-radius:inherit;overflow:hidden;pointer-events:none}
[data-hold] .mi-fill{position:absolute;inset:0;overflow:hidden;background:var(--hold-c,#e08a7a);transform:translateX(calc((var(--p,0) - 1)*101%))}
[data-hold] .mi-copy{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;gap:6px;color:var(--hold-ink,#0e1013);font-weight:700;white-space:nowrap;transform:translateX(calc((1 - var(--p,0))*101%))}
.mi-toasts{position:fixed;left:50%;top:calc(12px + env(safe-area-inset-top));z-index:70;width:min(92vw,420px);height:52px;transform:translateX(-50%);pointer-events:none}
.mi-toast{position:absolute;inset:0;display:flex;align-items:center;gap:10px;padding:0 8px 0 16px;border-radius:14px;background:#2a2d32;color:#f2f4f3;font:14px/1.3 Figtree,system-ui,sans-serif;box-shadow:0 0 0 1px #ffffff12,0 12px 28px -10px #000;overflow:hidden;transform-origin:50% 100%;pointer-events:auto;touch-action:none;transition:transform var(--sp-toast-d,300ms) var(--sp-toast,${EASE}),opacity .2s ${EASE}}
.mi-toast span{flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mi-toast button{font:inherit;font-weight:700;color:#f2f4f3;background:none;border:0;min-height:44px;padding:0 10px;cursor:pointer}
.mi-toast i{position:absolute;left:0;right:0;bottom:0;height:3px;background:#b5480f;transform-origin:left}
.mi-roll{display:inline-flex;height:1em;line-height:1;overflow:hidden;vertical-align:baseline}.mi-roll .mi-d{display:flex;flex-direction:column;transition:transform var(--sp-roll-d,500ms) var(--sp-roll,${EASE})}.mi-roll .mi-d b{height:1em;font:inherit}
.mi-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
@media (prefers-reduced-motion:reduce){.mi-toast,.mi-roll .mi-d{transition:none}.mi-spin,.mi-dots{animation-duration:2s}.mi-draw path{animation:none;stroke-dashoffset:0}}`
const st=document.createElement('style');st.textContent=css;document.head.append(st)

// Texte qui change lettre par lettre : sortie qui monte et floute, entrée décalée qui descend et devient nette.
function morph(host,text){
 const old=host.querySelector(':scope>.cur'),nw=document.createElement('span')
 nw.className='cur';nw.setAttribute('aria-hidden','true');nw.innerHTML=[...String(text)].map(c=>'<i>'+(c===' '?'&nbsp;':c.replace(/[&<]/g,m=>m==='&'?'&amp;':'&lt;'))+'</i>').join('')
 host.setAttribute('aria-label',text)
 if(still()||!old||!host.isConnected){host.replaceChildren(nw);return}
 const w0=host.getBoundingClientRect().width;old.className='old';host.append(nw);const w1=nw.getBoundingClientRect().width
 ;[...old.children].forEach((l,i)=>l.animate([{opacity:1,transform:'none',filter:'blur(0)'},{opacity:0,transform:'translateY(-3px)',filter:'blur(4px)'}],{duration:90,delay:Math.min(i,10)*20,easing:'ease-in',fill:'forwards'}))
 ;[...nw.children].forEach((l,i)=>l.animate([{opacity:0,transform:'translateY(4px)',filter:'blur(4px)'},{opacity:1,transform:'none',filter:'blur(0)'}],{duration:220,delay:60+Math.min(i,14)*30,easing:EASE,fill:'backwards'}))
 host.animate([{width:w0+'px'},{width:w1+'px'}],{duration:260,easing:EASE})
 setTimeout(()=>old.remove(),420)
}
const ICON={
 spin:'<i class="mi-spin"></i>',
 dots:'<span class="mi-dots"><b style="--a:0deg;--s:.26em"></b><b style="--a:-40deg;--s:.2em"></b><b style="--a:-80deg;--s:.14em"></b></span>',
 done:'<svg class="mi-draw" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
 error:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M12 7v6m0 4v.01"/></svg>'}
function swapIcon(box,html){
 const old=box.firstElementChild,nw=document.createElement('span');nw.style.display='grid';nw.innerHTML=html;const inner=nw.firstElementChild;box.append(inner);nw.remove()
 if(still()){old?.remove();return}
 inner.animate([{opacity:0,transform:'scale(.7)',filter:'blur(2px)'},{opacity:1,transform:'none',filter:'blur(0)'}],{duration:200,easing:EASE})
 if(old)old.animate([{opacity:1,transform:'none'},{opacity:0,transform:'scale(.7)',filter:'blur(2px)'}],{duration:120,easing:'ease-in',fill:'forwards'}).finished.then(()=>old.remove(),()=>old.remove())
}
const nudge=el=>still()||el.animate([{transform:'none'},{transform:'translateX(-4px)'},{transform:'translateX(4px)'},{transform:'translateX(-3px)'},{transform:'translateX(2px)'},{transform:'none'}],{duration:320,easing:'ease-out'})
// Le bouton montre lui-même : en cours → fait (ou échec), puis revient à son libellé.
async function act(btn,fn,o={}){
 if(!btn||btn._acting)return fn?.()
 btn._acting=true;const html=btn.innerHTML,label=btn.getAttribute('aria-label'),w=btn.style.minWidth
 const txt=btn.querySelector('span:not([class])')||btn,hidden=txt!==btn&&getComputedStyle(txt).display==='none',svg=btn.querySelector(':scope>svg')
 const first=(o.label||btn.textContent).trim()
 if(svg&&o.icon==='dots'&&!still())await svg.animate([{transform:'rotate(0)'},{transform:'rotate(-35deg)'}],{duration:150,easing:'ease-out',fill:'forwards'}).finished.catch(()=>{})
 const ico=document.createElement('span');ico.className='mi-ico';const word=document.createElement('span');word.className='mi-morph'
 btn.replaceChildren(ico);if(!hidden)btn.append(word);morph(word,first);swapIcon(ico,ICON[o.icon||'spin'])
 if(!hidden)morph(word,o.busy||'Enregistrement');btn.setAttribute('aria-busy','true')
 let res,err
 try{res=await Promise.all([fn?.(),wait(o.min??350)]).then(r=>r[0])}catch(e){err=e}
 btn.removeAttribute('aria-busy')
 if(err||res===false){swapIcon(ico,ICON.error);if(!hidden)morph(word,o.error||'Échec, réessayer');nudge(btn);navigator.vibrate?.([12,40,12])}
 else{swapIcon(ico,ICON.done);btn.classList.add('mi-ok');if(!hidden)morph(word,o.done||'Enregistré');navigator.vibrate?.(12)}
 await wait(o.hold??(err?1800:1300))
 if(btn.isConnected){btn.classList.remove('mi-ok');btn.innerHTML=html;if(label!=null)btn.setAttribute('aria-label',label);btn.style.minWidth=w}
 btn._acting=false
 if(err)throw err
 return res
}

// Maintenir pour confirmer : [data-hold] (durée en ms dans data-hold, 1200 par défaut). Lâcher tôt : le remplissage redescend.
// À la fin, pose data-sure (confirmation déjà donnée) et relance le clic d’origine.
function wireHold(b){
 if(b._hold)return;b._hold=true
 const label=b.textContent.trim(),dur=+b.dataset.hold||1200
 b.setAttribute('aria-description','Maintenir pour confirmer')
 const clip=document.createElement('span');clip.className='mi-clip';clip.setAttribute('aria-hidden','true')
 clip.innerHTML='<span class="mi-fill"><span class="mi-copy"></span></span>';clip.querySelector('.mi-copy').textContent=b.dataset.holdText||label;b.append(clip)
 let p=0,raf,on=false
 const set=v=>{p=v;b.style.setProperty('--p',v)}
 const drain=()=>{cancelAnimationFrame(raf);const p0=p,t0=performance.now(),d=still()?0:Math.max(150,300*p0)
  const f=t=>{const k=d?Math.min(1,(t-t0)/d):1;set(p0*(1-(1-(1-k)**3)));if(k<1)raf=requestAnimationFrame(f)};raf=requestAnimationFrame(f)}
 b.addEventListener('pointerdown',e=>{if(e.button)return;on=true;cancelAnimationFrame(raf);const t0=performance.now()-p*dur
  const f=t=>{if(!on)return;const k=still()?1:Math.min(1,(t-t0)/dur);set(k);if(k<1){raf=requestAnimationFrame(f);return}
   on=false;navigator.vibrate?.(20);b.dataset.sure=1;b._ok=true;b.click();b._ok=false;setTimeout(()=>b.isConnected&&drain(),500)}
  raf=requestAnimationFrame(f)})
 const up=()=>{if(on){on=false;drain()}};['pointerup','pointerleave','pointercancel'].forEach(x=>b.addEventListener(x,up))
 b.addEventListener('contextmenu',e=>e.preventDefault())
}
// Un clic au doigt ou à la souris ne passe qu’après le maintien ; le clavier (Entrée, Espace) passe directement.
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-hold]');if(!b||b._ok||e.detail===0)return;e.preventDefault();e.stopImmediatePropagation()
 if(!b._tip){b._tip=1;toast('Garde le doigt appuyé pour confirmer')}},true)
document.addEventListener('keydown',e=>{const b=e.target.closest?.('[data-hold]');if(b&&(e.key==='Enter'||e.key===' '))b.dataset.sure=1},true)
const scan=root=>{if(root.matches?.('[data-hold]'))wireHold(root);root.querySelectorAll?.('[data-hold]').forEach(wireHold)}
scan(document)
new MutationObserver(ms=>ms.forEach(m=>m.addedNodes.forEach(n=>n.nodeType===1&&scan(n)))).observe(R,{childList:true,subtree:true})

// Messages empilés en haut de l’écran (jamais sur un bouton) : le nouveau pousse les anciens derrière lui ; glisser vers le haut pour fermer.
let box,list=[]
const lay=()=>list.forEach((t,k)=>{if(t.drag)return;t.el.style.zIndex=10-k;t.el.style.transform=k?'translateY('+(k*9)+'px) scale('+(1-k*.05)+')':'none';t.el.style.opacity=k>2?0:1-k*.2;t.el.inert=k>0})
function kill(t,down){if(t.gone)return;t.gone=true;clearTimeout(t.timer);list=list.filter(x=>x!==t);t.el.style.transform=down?'translateY(-140%)':'translateY(-8px) scale(.94)';t.el.style.opacity=0;setTimeout(()=>t.el.remove(),still()?0:320);lay()}
function toast(text,o={}){
 if(!box){box=document.createElement('div');box.className='mi-toasts';box.setAttribute('role','status');box.setAttribute('aria-live','polite');document.body.append(box)}
 const el=document.createElement('div'),t={el},ms=o.ms??(o.undo?6000:2600);el.className='mi-toast'
 // Sans bouton, le message laisse passer le doigt (il ne bloque jamais un bouton en dessous).
 if(!o.undo)el.style.pointerEvents='none'
 const sp=document.createElement('span');sp.textContent=text;el.append(sp)
 if(o.undo){const b=document.createElement('button');b.type='button';b.textContent=o.label||'Annuler';b.onclick=()=>{kill(t);o.undo()};el.append(b)}
 const bar=document.createElement('i');el.append(bar)
 el.style.transform='translateY(-140%)';el.style.opacity=0;box.append(el);list.unshift(t);el.getBoundingClientRect();lay()
 if(!still())bar.animate([{transform:'scaleX(1)'},{transform:'scaleX(0)'}],{duration:ms,fill:'forwards'});else bar.remove()
 t.timer=setTimeout(()=>kill(t),ms)
 let y0=null
 el.addEventListener('pointerdown',e=>{if(e.target.closest('button')||list[0]!==t)return;y0=e.clientY;t.drag=true;el.style.transition='none';el.setPointerCapture(e.pointerId)})
 el.addEventListener('pointermove',e=>{if(y0==null)return;const dy=e.clientY-y0;el.style.transform='translateY('+(dy>0?dy*.3:dy)+'px)'})
 const end=e=>{if(y0==null)return;const dy=e.clientY-y0;y0=null;t.drag=false;el.style.transition='';dy<-30?kill(t,true):lay()}
 el.addEventListener('pointerup',end);el.addEventListener('pointercancel',end)
 while(list.length>4)kill(list[list.length-1])
 return{close:()=>kill(t)}
}

// Compteur à ressort : chaque chiffre roule, de droite à gauche, avec un petit rebond.
function roll(el,to){
 const s=String(Math.round(+to||0))
 el.setAttribute('aria-label',s)
 if(still()){el.classList.remove('mi-roll');el.textContent=s;return}
 const prev=el._roll===s.length?[...el.querySelectorAll('.mi-d')]:null
 if(!prev){el.classList.add('mi-roll');el.innerHTML=[...s].map(()=>'<span class="mi-d" aria-hidden="true">'+[...'0123456789'].map(d=>'<b>'+d+'</b>').join('')+'</span>').join('');el._roll=s.length;el.getBoundingClientRect()}
 const cols=[...el.querySelectorAll('.mi-d')];let j=0
 for(let i=cols.length-1;i>=0;i--){const want='translateY(-'+s[i]+'em)';if(cols[i].style.transform!==want){cols[i].style.transitionDelay=(j++*45)+'ms';cols[i].style.transform=want}}
}

window.Micro={act,toast,roll,morph,spring,still}
})()
