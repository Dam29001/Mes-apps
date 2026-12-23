// Fanion « priorité haute » des tâches : il se déploie une fois, quand la ligne arrive à l’écran, puis reste fixe.
// Couleur du Dashboard : orange dans Famille, vert dans Perso et Cockpit.
// PriorityFlag(clé) rend le HTML à poser devant le titre ; la clé évite de rejouer le mouvement à chaque rafraîchissement.
;(()=>{
const CSS=`.hp{display:inline-block;position:relative;width:15px;height:17px;margin-right:7px;vertical-align:-3px;perspective:60px}
.hp svg{position:absolute;inset:0;width:15px;height:17px;overflow:visible;fill:#4ade80;stroke:none}
html[data-space=famille] .hp svg{fill:#ff8a4a}
.hp .cl{transform-box:fill-box;transform-origin:0 50%}
.hp-t{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
@media (prefers-reduced-motion:no-preference){
.hp:not(.on) .cl{transform:scaleX(0)}
.hp.go .cl{animation:hpCloth .62s cubic-bezier(.2,.8,.2,1) var(--d,0ms) backwards}
.hp.go .po{transform-box:fill-box;transform-origin:50% 100%;animation:hpPole .24s cubic-bezier(.2,.8,.2,1) var(--d,0ms) backwards}
}
@keyframes hpPole{from{transform:scaleY(0)}}
@keyframes hpCloth{0%,18%{transform:scaleX(0) skewY(0)}50%{transform:scaleX(1.04) skewY(-9deg)}74%{transform:scaleX(.96) skewY(5deg)}100%{transform:none}}`
const SVG='<svg viewBox="0 0 15 17" aria-hidden="true"><rect class="po" x="0" y="0" width="2" height="17" rx="1"/><path class="cl" d="M3 1h11.2a.6.6 0 0 1 .5 1L12 5.500l2.700 3.500a.6.6 0 0 1-.5 1H3Z"/></svg>'
const seen=new Set()
let styled,queued,watcher
function show(entries){
 let n=0
 for(const e of entries)if(e.isIntersecting){
  const f=e.target,key=f.dataset.hp;watcher.unobserve(f)
  if(!seen.has(key)){seen.add(key);f.style.setProperty('--d',Math.min(n++,5)*50+'ms');f.classList.add('go')}
  f.classList.add('on')
 }
}
function scan(){
 queued=false
 watcher||=new IntersectionObserver(show,{threshold:.6})
 document.querySelectorAll('.hp:not(.on)').forEach(f=>watcher.observe(f))
}
window.PriorityFlag=key=>{
 if(!styled){styled=true;const s=document.createElement('style');s.textContent=CSS;document.head.append(s)}
 if(!queued){queued=true;requestAnimationFrame(scan)}
 return '<span class="hp'+(seen.has(String(key))?' on':'')+'" data-hp="'+String(key).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')+'">'+SVG+'<span class="hp-t">Priorité haute : </span></span>'
}
})()
