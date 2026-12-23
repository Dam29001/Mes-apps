// Priorité haute : la ligne reprend les cartes superposées et l’arc lumineux de Projets (shared/project-space.js).
// PriorityArc(clé, échéance) se pose dans la ligne ; l’arc se referme à l’approche de l’échéance (30 jours, plein sans date).
// Il s’allume une fois, quand la ligne arrive à l’écran ; la clé évite de rejouer le mouvement à chaque rafraîchissement.
;(()=>{
const ROWS=':is(.task,.pr,.pc-t,.ia-row,.row):has(.hp):not(#hp0)' // :not(#hp0) : passe devant les styles #afaire
// Décalage gauche / droite recompté à chaque groupe de lignes urgentes qui se suivent.
const SHIFT=[...Array(11)].map((_,i)=>'html body '+Array(i+2).fill(ROWS).join('+')+'{margin-left:'+(i%2?0:14)+'px}').join('\n')
const CSS=`.hp{position:absolute;left:10px;top:50%;width:44px;height:44px;margin-top:-22px;pointer-events:none}
.hp svg{display:block;width:44px;height:44px;overflow:visible;fill:none}
.hp .arc{stroke:#ff8a4a;stroke-dasharray:var(--v) 100}
.hp .tip{transform:rotate(calc(var(--v)*3.6deg));transform-origin:22px 22px}
.hp-t{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
html body ${ROWS}{position:relative;box-sizing:border-box;align-items:center;width:calc(100% - 14px);min-height:68px;margin:0;padding:12px 12px 12px 10px;border:1px solid #ffffff17;border-radius:22px;background:radial-gradient(90px 80px at 32px 50%,#ff8a4a2b,transparent),linear-gradient(#202328,#16181c);box-shadow:0 -10px 20px -8px #000c,0 12px 22px -14px #000,inset 0 1px #ffffff12}
html body :not(:has(.hp))+${ROWS}{margin-top:6px}
html body ${ROWS}+${ROWS}{margin-top:-6px}
${SHIFT}
html body ${ROWS}+:not(:has(.hp)){border-top-color:transparent}
html body ${ROWS}.tsk-on{border-radius:22px}
html body .pr:has(.hp):not(#hp0){grid-template-columns:44px minmax(0,1fr)}
html body ${ROWS} :is(.priority-icon,.pc-logo,.chk){width:44px;height:44px;margin:0;align-self:center;background:none;font-size:0}
html body .task:has(.hp) .tgo{width:28px}
html body .task:has(.hp) .vb{display:none}
html body .task:has(.hp):not(.done) .chk svg{border-color:transparent}
html body #afaire .row:has(.hp) i{margin:0 13px}
html body #afaire .row:has(.hp):not(.tsk-on) i{border-color:transparent}
html body :is(#mine .row,.ia-row):has(.hp):not(#hp0){padding-left:66px}
@media (prefers-reduced-motion:no-preference){
.hp .arc{transition:stroke-dasharray 1.1s cubic-bezier(.22,1,.36,1) var(--d,0ms)}
.hp .tip{transition:transform 1.1s cubic-bezier(.22,1,.36,1) var(--d,0ms)}
.hp:not(.on) .arc{stroke-dasharray:0 100}
.hp:not(.on) .tip{transform:none}
}`
const ring=k=>'<circle class="arc" cx="22" cy="22" r="18" pathLength="100" transform="rotate(-90 22 22)" stroke-linecap="round" '+k+'/>'
const SVG='<svg viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="18" stroke="#ffffff1c" stroke-width="2.2"/>'
 +ring('stroke-width="7" opacity=".5" style="filter:blur(4px)"')+ring('stroke-width="2.6"')
const TIP='<g class="tip"><circle cx="22" cy="4" r="5" fill="#ff8a4a" style="filter:blur(2px)"/><circle cx="22" cy="4" r="2.4" fill="#fff"/></g>'
const seen=new Set()
let styled,queued,watcher
function show(entries){
 let n=0
 for(const e of entries)if(e.isIntersecting){
  const a=e.target;watcher.unobserve(a);seen.add(a.dataset.hp)
  a.style.setProperty('--d',Math.min(n++,5)*50+'ms');a.classList.add('on')
 }
}
function scan(){
 queued=false
 watcher||=new IntersectionObserver(show,{threshold:.6})
 document.querySelectorAll('.hp:not(.on)').forEach(a=>watcher.observe(a))
}
function value(date){
 if(!date)return 100
 const now=new Date(),end=new Date(String(date).slice(0,10)+'T12:00');now.setHours(12,0,0,0)
 const days=Math.round((end-now)/864e5)
 return Number.isNaN(days)?100:Math.round(100-Math.min(30,Math.max(0,days))/30*88)
}
window.PriorityArc=(key,date)=>{
 if(!styled){styled=true;const s=document.createElement('style');s.textContent=CSS;document.head.append(s)}
 if(!queued){queued=true;requestAnimationFrame(scan)}
 const v=value(date)
 return '<span class="hp'+(seen.has(String(key))?' on':'')+'" style="--v:'+v+'" data-hp="'+String(key).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')+'">'+SVG+(v<100?TIP:'')+'</svg><span class="hp-t">Priorité haute : </span></span>'
}
})()
