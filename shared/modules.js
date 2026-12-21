// Le dashboard reste monté pendant la consultation d'un module local.
;(()=>{
 const root=new URL('../',document.currentScript.src)
 const pages=new Map(['carnet','household','core-memory-meals','core-memory-meals/public','cockpit'].map((path,i)=>[new URL(path+'/',root).pathname,['Carnet voiture','Maison','Recettes','Recettes','Projets et idées'][i]]))
 const panel=document.createElement('dialog')
 panel.id='moduleView'
 panel.setAttribute('aria-labelledby','moduleTitle')
 panel.innerHTML='<header><button type="button" aria-label="Retour au dashboard">‹ Retour</button><strong id="moduleTitle"></strong></header>'
 document.body.append(panel)
 const back=panel.querySelector('button')
 // A modal dialog makes the rest of the page inert. Move the actual
 // controls into its top layer, then restore them without cloning listeners.
 const bar=document.querySelector('nav.flow-bar')
 const anchor=document.createComment('Flow')
 bar?.before(anchor)
 function highlight(link){
  if(!bar)return
  for(const a of bar.querySelectorAll('a'))a.toggleAttribute('data-module-active',a===link)
  bar.dispatchEvent(new Event('flowchange'))
 }
 function leave(){
  if(!panel.open)return
  if(bar)anchor.after(bar)
  highlight(null)
  panel.close()
 }
 back.onclick=leave
 panel.onclose=()=>{
  if(panel.open)return
  if(bar&&panel.contains(bar)){anchor.after(bar);highlight(null)}
  panel.querySelector('iframe')?.remove()
 }
 bar?.addEventListener('click',e=>{
  if(!panel.open||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
  const el=e.target.closest('a,button')
  if(el&&!pages.has(el.pathname))leave()
 },true)
 function navigate(e){
  const a=e.target.closest('a[href]')
  if(!a||e.defaultPrevented||e.button||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||a.hasAttribute('download'))return
  const url=new URL(a.href)
  if(url.origin!==root.origin)return
  if(panel.open&&url.pathname===root.pathname){e.preventDefault();panel.close();return}
  const name=pages.get(url.pathname)
  if(!name)return
  e.preventDefault()
  if(url.pathname===new URL('core-memory-meals/',root).pathname)url.pathname+='public/'
  panel.querySelector('strong').textContent=name
  const frame=document.createElement('iframe')
  frame.title=name
  frame.onload=()=>{
   const doc=frame.contentDocument
   if(!doc)return
   if(doc.location.pathname===root.pathname){panel.close();return}
   doc.documentElement.classList.add('in-dashboard')
   for(const path of ['shared/fonts/figtree.css','shared/modules.css?v=1']){
    const css=doc.createElement('link')
    css.rel='stylesheet';css.href=new URL(path,root).href;doc.head.append(css)
   }
   doc.addEventListener('click',navigate)
   doc.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&!event.defaultPrevented&&!doc.querySelector('dialog[open]'))panel.close()
   })
  }
  frame.src=url.href
  panel.querySelector('iframe')?.remove()
  panel.append(frame)
  if(bar){
   if(!panel.contains(bar))panel.append(bar)
   const target=[...bar.querySelectorAll('a')].find(link=>link.href===a.href)
   highlight(target)
  }
  if(!panel.open)panel.showModal()
  back.focus()
 }
 document.addEventListener('click',navigate)
})()
