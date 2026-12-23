// Mémoire d'affichage des deux Dashboards : au passage Famille | Perso, la page montre tout de suite les dernières données connues,
// puis les actualise derrière. Gardée sur l'appareil seulement ; ignorée et effacée si on est déconnecté ou sur un autre compte.
// À charger dans <head>, après space.js. La page appelle Memo.lire() en fin de <body> et Memo.garder() après chaque chargement.
;(()=>{
 const R=document.documentElement,KEY='memo1:',VIE=7*864e5
 const compte=()=>{try{return JSON.parse(localStorage.getItem('sb-pktyosdnzdxybnsdzhle-auth-token'))?.user?.id||''}catch{return ''}}
 const effacer=()=>{try{for(const s of ['famille','perso'])localStorage.removeItem(KEY+s)}catch{}}
 let passage=Promise.resolve(),garde=null
 try{
  const id=compte(),m=JSON.parse(localStorage.getItem(KEY+R.dataset.space)||'null')
  if(!id)effacer()
  else if(m&&m.id===id&&Date.now()-m.at<VIE)garde=m.d
 }catch{}
 // Fin du glissement : on attend ce moment pour redessiner, sinon il saccade.
 addEventListener('pagereveal',e=>{if(e.viewTransition)passage=e.viewTransition.finished.catch(()=>{})})
 // En venant de l'autre espace, l'ancienne page reste affichée jusqu'à ce que celle-ci soit prête (repère #pret en fin de <body>).
 if(garde&&document.referrer.startsWith(location.origin+'/')){
  const l=document.createElement('link');l.rel='expect';l.href='#pret';l.setAttribute('blocking','render');document.head.append(l)
 }
 window.Memo={
  lire:()=>garde,
  affiche:false, // vrai si la page a été dessinée depuis la mémoire : pas d'animation d'entrée en plus du glissement
  garder(d){const id=compte();if(!id)return;try{localStorage.setItem(KEY+R.dataset.space,JSON.stringify({id,at:Date.now(),d}))}catch{}},
  calme:()=>passage
 }
})()
