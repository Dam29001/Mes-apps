// Relief 3D tactile : pastille unique qui glisse dans les onglets / segments ([data-slide]).
// Pose --i (index actif) et --n (nombre) ; le glissement est fait en CSS par transform (shared/relief.css).
// Pose aussi le centre de l'écran sur la vue arrière, pour qu'elle recule autour de lui.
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
  // Sur les dashboards, la transition CSS repart de la position courante à chaque tap.
  if(document.documentElement.dataset.space||reduit.matches||!window.Micro)return
  const cs=getComputedStyle(box),y=box.dataset.slide==='y',n=items(box).length,num=(v,d)=>{const x=parseFloat(v);return isNaN(x)?d:x},pad=num(cs.getPropertyValue('--pad'),4),gap=num(cs.getPropertyValue('--gap'),4)
  const W=y?(parseFloat(cs.getPropertyValue('--item'))||44):(box.clientWidth-2*pad-(n-1)*gap)/n,step=W+gap
  if(!(W>0))return
  const j=box._j||(box._j={a:{x:from*step,v:0},b:{x:from*step+W,v:0}})
  if(!box._jrun){j.a={x:from*step,v:0};j.b={x:from*step+W,v:0}}
  const fwd=to>from,lead=Micro.spring('lead'),trail=Micro.spring('trail')
  // Cible lue à chaque image : un nouvel appui pendant le trajet redirige la même boucle (plus de pastille bloquée).
  box._jt={ga:to*step,gb:to*step+W,A:fwd?trail:lead,B:fwd?lead:trail,W}
  box.setAttribute('data-jelly','')
  const draw=()=>{box.style.setProperty('--jx',j.a.x+'px');box.style.setProperty('--js',Math.max(.5,(j.b.x-j.a.x)/box._jt.W))}
  let last=performance.now()
  const tick=t=>{const dt=Math.min(.032,(t-last)/1000),{ga,gb,A,B}=box._jt;last=t
   j.a.v+=(-A.k*(j.a.x-ga)-A.c*j.a.v)*dt;j.a.x+=j.a.v*dt;j.b.v+=(-B.k*(j.b.x-gb)-B.c*j.b.v)*dt;j.b.x+=j.b.v*dt;draw()
   if(Math.abs(j.a.x-ga)+Math.abs(j.b.x-gb)+Math.abs(j.a.v)/60+Math.abs(j.b.v)/60>.3){requestAnimationFrame(tick);return}
   box._jrun=false;box.removeAttribute('data-jelly')}
  draw();if(!box._jrun){box._jrun=true;requestAnimationFrame(tick)}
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
 // Posé au toucher et sur la vue arrière seulement : une variable sur <html> fait recalculer toute la page au moment où le doigt lance le défilement.
 let y0=0
 const sy=()=>{if(scrollY===y0)return;y0=scrollY;document.querySelectorAll('.layer-back,body>.app,body>main').forEach(e=>e.style.transformOrigin='50% calc('+y0+'px + 50vh)')}
 for(const e of ['pointerdown','keydown'])addEventListener(e,sy,{passive:true,capture:true});sy()
})()
