// Same-origin modules stay in the dashboard. Keep the visible frame until its successor is ready.
;(()=>{
 const root=new URL('../',document.currentScript.src)
 const names={'olympe':'Olympe','carnet':'Carnet voiture','core-memory-meals':'Recettes','core-memory-meals/public':'Recettes','cockpit':'Projets et idées'}
 const pages=new Map(Object.entries(names).map(([path,name])=>[new URL(path+'/',root).pathname,name]))
 const panel=document.createElement('dialog')
 panel.id='moduleView'
 panel.setAttribute('aria-labelledby','moduleTitle')
 panel.innerHTML='<header><button type="button" aria-label="Retour au dashboard"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m15 5-7 7 7 7"/></svg></button><strong id="moduleTitle"></strong></header>'
 document.body.append(panel)
 const back=panel.querySelector('button')
 const spaces=document.querySelector('nav.space-tabs')?.cloneNode(true)
 const bar=document.querySelector('nav.flow-bar')
 const anchor=document.createComment('Flow')
 bar?.before(anchor)
 if(spaces){
  spaces.removeAttribute('data-slide')
  spaces.querySelector('[aria-current]')?.addEventListener('click',e=>{e.preventDefault();leave()})
  panel.querySelector('header').append(spaces)
 }
 const links=[...bar?.querySelectorAll('a')||[]]
 for(const link of links)if(pages.has(link.pathname))link.dataset.moduleLink=''
 let shown,pending,detachTabs
 function highlight(link){
  for(const a of links)a.toggleAttribute('data-module-active',a===link)
  bar?.dispatchEvent(new Event('flowchange'))
 }
 function cancelPending(){
  pending?.remove()
  pending=null
  bar?.removeAttribute('aria-busy')
 }
 function clear(){
  cancelPending()
  detachTabs?.();detachTabs=null
  shown?.remove()
  shown=null
  if(bar&&panel.contains(bar))anchor.after(bar)
  panel.removeAttribute('data-plein')
  highlight(null)
 }
 function leave(){
  cancelPending()
  if(!panel.open)return
  const focus=panel.contains(document.activeElement)
  clear()
  panel.close()
  if(focus)bar?.querySelector('[aria-current=page]')?.focus({preventScroll:true})
  window.flowEnter?.(document.querySelector('.page:not([hidden]) .body,.perso-main'),-1)
 }
 back.onclick=leave
 panel.oncancel=e=>{e.preventDefault();leave()}
 panel.onclose=()=>{if(!panel.open&&shown)clear()}
 bar?.addEventListener('click',e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
  const el=e.target.closest('a,button')
  if(el?.closest('.flow-subtabs')){cancelPending();return}
  if(el&&!el.hasAttribute('data-flow-proxy')&&!pages.has(el.pathname))leave()
 },true)
 function navigate(e){
  const a=e.target.closest('a[href]')
  if(!a||e.defaultPrevented||e.button||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||a.hasAttribute('download')||a.target==='_blank')return
  const url=new URL(a.href)
  if(url.origin!==root.origin)return
  // Une app qui change d'écran par son adresse (#/…) garde la main sur ses propres liens.
  if(a.ownerDocument!==document&&url.pathname===a.ownerDocument.location.pathname)return
  if(panel.open&&url.pathname===root.pathname&&!bar?.contains(a)){e.preventDefault();leave();return}
  const name=pages.get(url.pathname)
  if(!name){if(a.ownerDocument===document)cancelPending();return}
  e.preventDefault()
  if(url.pathname===new URL('core-memory-meals/',root).pathname)url.pathname+='public/'
  if(name==='Projets et idées'&&!url.hash)url.hash='projets'
  cancelPending()
  if(shown?.src===url.href)return
  const target=links.find(link=>link.href===a.href)||links.find(link=>pages.get(link.pathname)===name)
  const old=links.findIndex(link=>link.hasAttribute('data-module-active')||link.hasAttribute('aria-current')&&!shown)
  const dir=target&&links.indexOf(target)<old?-1:1
  const frame=document.createElement('iframe')
  pending=frame
  frame.title=name
  frame.dataset.loading=''
  frame.inert=true
  bar?.setAttribute('aria-busy','true')
  frame.onload=()=>{
   if(frame!==pending&&frame!==shown)return
   const doc=frame.contentDocument
   if(!doc){if(frame===pending)cancelPending();return}
   if(doc.location.pathname===root.pathname){leave();return}
   doc.documentElement.classList.add('in-dashboard')
   doc.addEventListener('click',navigate)
   doc.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&!event.defaultPrevented&&!doc.querySelector('dialog[open],.sheet.open'))leave()
   })
   if(frame===shown){detachTabs?.();detachTabs=window.flowAttachTabs?.(bar,doc);return}
   // Laisser l'app finir son premier affichage avant de la montrer (sinon l'entrée saccade).
   const w=doc.defaultView
   if(w.requestIdleCallback)w.requestIdleCallback(()=>reveal(doc),{timeout:240});else setTimeout(()=>reveal(doc),60)
  }
  function reveal(doc){
   if(frame!==pending)return
   pending=null
   detachTabs?.();detachTabs=null
   shown?.remove()
   shown=frame
   panel.querySelector('strong').textContent=name
   panel.toggleAttribute('data-plein',name==='Recettes') // « Ma table » prend tout l'écran, avec son propre retour
   if(bar&&!panel.contains(bar))panel.append(bar)
   if(!panel.open)panel.showModal()
   delete frame.dataset.loading
   frame.inert=false
   bar?.removeAttribute('aria-busy')
   highlight(target)
   detachTabs=window.flowAttachTabs?.(bar,doc)
   window.flowEnter?.(frame,dir)
   back.focus({preventScroll:true})
  }
  frame.src=url.href
  panel.append(frame)
 }
 document.addEventListener('click',navigate)
})()
