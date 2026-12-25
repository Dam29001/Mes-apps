/* Garde du Dashboard : prévient quand le réseau est coupé et note les pannes dans « Activité IA » (docs ia/erreurs).
   À charger avant les autres scripts de la page. Une même panne = une seule ligne, 3 lignes au plus par ouverture. */
;(()=>{
const PAGE=document.documentElement.dataset.app==='moi'?'Perso':document.documentElement.dataset.space==='famille'?'Famille':'Cockpit'
const vues=new Set()
let barre
function reseau(){
 if(navigator.onLine){if(barre)barre.hidden=true;return}
 if(!barre){
  const css=document.createElement('style')
  css.textContent='.garde{position:fixed;inset:auto 0 0;z-index:9999;display:flex;align-items:center;justify-content:center;gap:8px;padding:8px 16px calc(env(safe-area-inset-bottom,0px) + 8px);background:#0e1013;border-top:1px solid #ff9a4d;color:#f2f4f3;font:500 14px/20px Figtree,Epilogue,system-ui,sans-serif}.garde[hidden]{display:none}.garde svg{width:18px;height:18px;flex:none;fill:none;stroke:#ff9a4d;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}'
  document.head.append(css)
  barre=document.createElement('div');barre.className='garde';barre.setAttribute('role','status')
  barre.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3l18 18"/><path d="M8.5 16.4a5 5 0 0 1 7 0"/><path d="M5 12.9a10 10 0 0 1 4.2-2.5M14.8 10.4a10 10 0 0 1 4.2 2.5"/><path d="M2 8.8a15 15 0 0 1 4.2-2.6M10.7 5a15 15 0 0 1 11.3 3.8"/><path d="M12 20h.01"/></svg><span>Hors ligne · attends le réseau pour enregistrer</span>'
  document.body.append(barre)
 }
 barre.hidden=false
}
addEventListener('online',reseau);addEventListener('offline',reseau)
document.body?reseau():addEventListener('DOMContentLoaded',reseau)

const cle=s=>{let h=5381;for(const c of s)h=(h*33^c.codePointAt(0))>>>0;return h.toString(36)}
async function noter(msg,ou){
 msg=String(msg||'').replace(/\s+/g,' ').trim().slice(0,160)
 // Réseau coupé, action annulée ou script d’un autre site : pas une panne de l’app.
 if(!msg||!navigator.onLine||/^Script error|ResizeObserver|AbortError|Failed to fetch|NetworkError|Load failed/i.test(msg))return
 const id='auto-'+cle(PAGE+msg+ou)
 if(vues.has(id)||vues.size>=3)return
 vues.add(id)
 try{
  const c=await window.maClient?.();if(!c)return
  const jour=new Date().toLocaleDateString('sv-SE')
  await c.from('docs').upsert({app:'ia',coll:'erreurs',id,data:{sujet:'Dashboard '+PAGE,texte:msg+(ou?' ('+ou+')':''),depuis:jour,auto:true},updated_at:new Date().toISOString()},{onConflict:'app,coll,id',ignoreDuplicates:true})
 }catch{}
}
addEventListener('error',e=>{if(e.message)noter(e.message,(e.filename||'').split('/').pop().split('?')[0]+(e.lineno?':'+e.lineno:''))})
addEventListener('unhandledrejection',e=>noter(e.reason?.message||e.reason,''))
})()
