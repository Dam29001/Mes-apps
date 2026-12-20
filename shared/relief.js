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
  if(i<0)box.setAttribute('data-none','');else{box.removeAttribute('data-none');if(box._i!=null&&box._i!==i)jelly(box,box._i,i);box._i=i;box.style.setProperty('--i',i)}
 }
 // Pastille élastique (ressorts Gelatin) : le bord avant part vite, le bord arrière suit, puis la pastille reprend sa taille.
 // Pose --jx (décalage) et --js (étirement) pendant le trajet ; à l'arrivée, le CSS (--i) reprend la main.
 function jelly(box,from,to){
  if(reduit.matches||!window.Micro)return
  const cs=getComputedStyle(box),y=box.dataset.slide==='y',n=items(box).length,pad=parseFloat(cs.getPropertyValue('--pad'))||4,gap=parseFloat(cs.getPropertyValue('--gap'))||4
  const W=y?(parseFloat(cs.getPropertyValue('--item'))||44):(box.clientWidth-2*pad-(n-1)*gap)/n,step=W+gap
  if(!(W>0))return
  const j=box._j||(box._j={a:{x:from*step,v:0},b:{x:from*step+W,v:0}})
  if(!box._jrun){j.a={x:from*step,v:0};j.b={x:from*step+W,v:0}}
  const ga=to*step,gb=to*step+W,fwd=to>from,lead=Micro.spring('lead'),trail=Micro.spring('trail'),A=fwd?trail:lead,B=fwd?lead:trail
  box.setAttribute('data-jelly','');let last=performance.now()
  const draw=()=>{box.style.setProperty('--jx',j.a.x+'px');box.style.setProperty('--js',Math.max(.5,(j.b.x-j.a.x)/W))}
  const tick=t=>{const dt=Math.min(.032,(t-last)/1000);last=t
   j.a.v+=(-A.k*(j.a.x-ga)-A.c*j.a.v)*dt;j.a.x+=j.a.v*dt;j.b.v+=(-B.k*(j.b.x-gb)-B.c*j.b.v)*dt;j.b.x+=j.b.v*dt;draw()
   if(box._jto===to&&Math.abs(j.a.x-ga)+Math.abs(j.b.x-gb)+Math.abs(j.a.v)/60+Math.abs(j.b.v)/60>.3){requestAnimationFrame(tick);return}
   if(box._jto===to){box._jrun=false;box.removeAttribute('data-jelly')}}
  box._jto=to;draw();if(!box._jrun){box._jrun=true;requestAnimationFrame(tick)}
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
