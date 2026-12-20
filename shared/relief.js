// Relief 3D tactile : pastille unique qui glisse dans les onglets / segments ([data-slide]).
// Pose --i (index actif) et --n (nombre) ; le glissement est fait en CSS par transform (shared/relief.css).
// Pose aussi --sy (défilement) pour que la vue arrière recule autour du centre de l'écran.
;(()=>{
 const reduit=matchMedia('(prefers-reduced-motion: reduce)')
 const ACTIF='[aria-current=page],[aria-current=true],[aria-pressed=true],[aria-selected=true]'
 const items=box=>[...box.children].filter(e=>e.matches(box.dataset.items||'a,button')&&!e.hidden)
 function place(box,cible){
  const list=items(box),i=list.indexOf(cible||list.find(e=>e.matches(ACTIF)))
  box.style.setProperty('--n',list.length)
  if(i<0)box.setAttribute('data-none','');else{box.removeAttribute('data-none');box.style.setProperty('--i',i)}
 }
 function wire(box){
  if(box._slide)return;box._slide=true;place(box)
  // Retour immédiat au doigt (pointerdown), même si la page change ensuite (lien Famille | Perso).
  box.addEventListener('pointerdown',e=>{const it=e.target.closest('a,button');if(it&&items(box).includes(it)&&!reduit.matches)place(box,it)})
  box.addEventListener('pointercancel',()=>place(box))
  new MutationObserver(()=>place(box)).observe(box,{subtree:true,attributes:true,attributeFilter:['aria-current','aria-pressed','aria-selected','hidden'],childList:true})
 }
 const scan=root=>{if(root.matches?.('[data-slide]'))wire(root);root.querySelectorAll?.('[data-slide]').forEach(wire)}
 scan(document)
 new MutationObserver(ms=>ms.forEach(m=>m.addedNodes.forEach(n=>n.nodeType===1&&scan(n)))).observe(document.documentElement,{childList:true,subtree:true})
 // Retour arrière (bfcache) : la pastille revient sur l'onglet de la page.
 addEventListener('pageshow',()=>document.querySelectorAll('[data-slide]').forEach(b=>place(b)))
 let f=0;const sy=()=>{f=0;document.documentElement.style.setProperty('--sy',scrollY+'px')}
 addEventListener('scroll',()=>{if(!f)f=requestAnimationFrame(sy)},{passive:true});sy()
})()
