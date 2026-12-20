// Espaces Famille | Perso : bouton « Fluide » (mémorisé, commun aux deux Dashboards) et passage liquide entre les pages.
// À charger dans <head> (avant l'affichage) : pose html.no-liquid tout de suite, sans flash.
;(()=>{
 const KEY='dashboard-liquid',R=document.documentElement,reduit=matchMedia('(prefers-reduced-motion: reduce)')
 try{if(localStorage.getItem(KEY)==='off')R.classList.add('no-liquid')}catch{}
 const off=()=>reduit.matches||R.classList.contains('no-liquid')
 // Page qui part : pas d'effet si « Fluide » est éteint.
 addEventListener('pageswap',e=>{if(e.viewTransition&&off())e.viewTransition.skipTransition()})
 // Page qui arrive : sens du glissement (Perso arrive par la droite, Famille par la gauche) et pastille qui glisse depuis l'ancien onglet.
 addEventListener('pagereveal',e=>{
  const vt=e.viewTransition;if(!vt)return
  if(off()){vt.skipTransition();return}
  const perso=R.dataset.space==='perso';R.style.setProperty('--sp-d',perso?1:-1)
  const tabs=document.querySelector('nav.space-tabs');if(!tabs)return
  const to=perso?1:0;tabs.style.setProperty('--i',1-to)
  requestAnimationFrame(()=>requestAnimationFrame(()=>tabs.style.setProperty('--i',to)))
 })
 // Bouton « Fluide »
 function wire(){
  const b=document.getElementById('liquid');if(!b||b._w)return;b._w=1
  const sync=()=>b.setAttribute('aria-pressed',String(!R.classList.contains('no-liquid')))
  sync();b.addEventListener('click',()=>{const o=R.classList.toggle('no-liquid');try{localStorage.setItem(KEY,o?'off':'on')}catch{}sync();dispatchEvent(new Event('liquidchange'))})
 }
 document.readyState==='loading'?document.addEventListener('DOMContentLoaded',wire):wire()
})()
