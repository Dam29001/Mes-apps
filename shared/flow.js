// Flow navigation. The original controls own all navigation, permissions and dialogs.
;(()=>{
const personal=document.documentElement.dataset.space==='perso'
const app=document.currentScript.dataset.flowApp
// Embedded modules use their parent's navigation, including its access checks.
if(app)document.documentElement.dataset.flowApp=app
const embedded=app && window!==window.top
const root=new URL('../',document.currentScript.src)
const links=[
 ['','Accueil','M3 10 12 3l9 7v11h-7v-7h-4v7H3Z'],
 ['#projets','Projets','M3 20V10h6v10zm6 0V4h6v16zm6 0V8h6v12Z'],
 ['#taches','Tâches','M4 5l2 2 3-4m2 3h10M4 12l2 2 3-4m2 3h10M4 19l2 2 3-4m2 3h10'],
 ['#linge','Linge','M5 3h14v18H5Zm3 12a4 4 0 1 0 8 0 4 4 0 1 0-8 0ZM8 6h2'],
 ['household','Maison','M4 6h2m4 0h10M4 12h2m4 0h10M4 18h2m4 0h10'],
 ['carnet','Carnet','M3 11l3-6h12l3 6v7H3Zm0 0h18M6 18v2m12-2v2M6 14h2m8 0h2'],
 ['core-memory-meals/public','Recettes','M4 3v6q3 4 6 0V3M7 3v18M19 21V3q-6 4-5 12h5'],
 ['cockpit','Idées','M9 21h6M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9Z'],
 ['olympe','Olympe','M2 12h2m16 0h2M4 8v8h3V8zm13 0v8h3V8zM7 12h10M7 6v12m10-12v12'],
 ['moi','Perso','M8 8a4 4 0 1 0 8 0 4 4 0 1 0-8 0M4 21a8 7 0 0 1 16 0']
]
function appNav(){
 const bar=document.createElement('nav')
 bar.className='dock flow-app'
 bar.setAttribute('aria-label','Mes apps')
 for(const [path,name,d] of links.filter(([p])=>app==='cockpit'?p==='moi':p!=='moi'&&p!=='cockpit').sort((a,b)=>{const order=['','#projets','#taches','#linge','household','carnet','olympe','core-memory-meals/public'];return order.indexOf(a[0])-order.indexOf(b[0])})){
  const a=document.createElement('a')
  a.href=new URL(path.startsWith('#')?'./'+path:path==='cockpit'?'cockpit/#idees':path?path+'/':'./',root)
  a.setAttribute('aria-label',name)
  if(app===path)a.setAttribute('aria-current','page')
  a.innerHTML='<svg class="i" aria-hidden="true" viewBox="0 0 24 24"><path d="'+d+'"/></svg>'
  bar.append(a)
 }
 const spaces=document.createElement('nav')
 spaces.className='flow-standalone-spaces'
 spaces.setAttribute('aria-label','Dashboards')
 for(const [path,name] of [['','Famille'],['moi/','Perso']]){
  const a=document.createElement('a');a.href=new URL(path,root);a.textContent=name
  if((app==='cockpit')===!!path)a.setAttribute('aria-current','page')
  spaces.append(a)
 }
 document.body.prepend(spaces)
 document.body.append(bar)
 document.documentElement.classList.add('flow-standalone')
 return bar
}

if(embedded)document.documentElement.classList.add('in-dashboard')
const reduce=matchMedia('(prefers-reduced-motion:reduce)')
let entering
window.flowEnter=(el,dir=1)=>{
 entering?.cancel()
 if(!el||reduce.matches||!el.animate)return
 entering=el.animate([
  {opacity:.68,transform:'translate3d('+dir*16+'px,0,0)'},
  {opacity:1,transform:'translate3d(0,0,0)'}
 ],{duration:280,easing:'cubic-bezier(.22,1,.36,1)'})
}
// Keep original tab controls and their listeners. The common rail mirrors their
// current state, including tabs added later and recipe shortcuts.
const mainBar=!embedded?(app?appNav():document.querySelector(personal?'nav.dashboard-nav':'nav.dock')):null
// The family dock originally omitted two destinations available in its desktop rail.
if(mainBar&&!app&&!personal){
 const views=mainBar.querySelector('.dock-views')
 const project=document.createElement('a')
 project.href='#projets';project.dataset.go='projets';project.setAttribute('aria-label','Projets')
 project.innerHTML='<svg class="i" viewBox="0 0 24 24"><path d="M3 20V10h6v10zm6 0V4h6v16zm6 0V8h6v12Z"/></svg>'
 views?.children[0]?.after(project)
 const household=document.querySelector('nav.rail a[href="household/"]')
 const car=mainBar.querySelector('a[href="carnet/"]')
 if(household&&car){const link=household.cloneNode(true);link.setAttribute("aria-label","Maison");car.before(link)}
 // go() already ran, so synchronise the new Projects control on deep links.
 if(location.hash==='#projets')project.setAttribute('aria-current','page')
}
if(mainBar&&personal&&!app){
 // Keep the family shortcuts in the same order, using the existing module router.
 for(const path of ['household','carnet','olympe','core-memory-meals/public']){
  const [,name,d]=links.find(([key])=>key===path)
  const a=document.createElement('a')
  a.href=new URL(path+'/',root)
  a.setAttribute('aria-label',path==='carnet'?'Carnet voiture':name)
  a.innerHTML='<svg class="i" aria-hidden="true" viewBox="0 0 24 24"><path d="'+d+'"/></svg>'
  mainBar.append(a)
 }
}
if(mainBar)mount(mainBar)
const localSelector='nav.nav,nav[role=tablist],nav.bottomnav'
window.flowAttachTabs=(bar,doc)=>{
 if(!bar||!doc)return ()=>{}
 if(doc!==document)doc.addEventListener('pointerdown',()=>bar.dispatchEvent(new Event('safeclose')))
 const group=document.createElement('div')
 group.className='flow-subtabs';group.setAttribute('role','group');group.setAttribute('aria-label','Onglets de l’application')
 bar.append(group)
 let source,observer,buttons=[],proxies=[],previousIndex=-1
 function sync(){
  if(!source)return
  proxies.forEach((p,i)=>{
   const b=buttons[i]
   const hide=source.hidden||b.hidden||b.disabled
   if(p.hidden!==hide)p.hidden=hide
   p.toggleAttribute('data-proxy-active',b.matches('[aria-current=true],[aria-current=page],[aria-selected=true],.active'))
   if(p.hasAttribute('data-proxy-active')){if(!p.hasAttribute('aria-current'))p.setAttribute('aria-current','page')}else p.removeAttribute('aria-current')
  })
  // Animate once the real destination has been selected, including swipes.
  const next=proxies.findIndex(p=>!p.hidden&&p.hasAttribute('data-proxy-active'))
  if(next>=0&&previousIndex>=0&&next!==previousIndex){
   const b=buttons[next]
   const key=b.dataset.view||b.dataset.tab||b.id.replace(/^tb-/,'')
   const page=key?doc.getElementById('v-'+key):doc.getElementById('content')
   doc.defaultView?.flowEnter?.(page,next<previousIndex?-1:1)
  }
  previousIndex=next
 }
 function attach(){
  const nav=doc.querySelector(localSelector)
  if(doc!==document&&nav?.querySelector("#tb-cockpit")){nav.setAttribute("data-flow-proxied","");return}
  if(nav===source)return sync()
  observer?.disconnect()
  if(source)source.removeAttribute('data-flow-proxied')
  source=nav;previousIndex=-1;group.replaceChildren();buttons=[];proxies=[]
  if(!nav)return
  // Hide only the original presentation, never its controls or handlers.
  nav.setAttribute('data-flow-proxied','')
  buttons=[...nav.querySelectorAll('button')].filter(b=>b.id!=='tb-cockpit'&&b.querySelector('svg'))
  for(const b of buttons){
   const proxy=document.createElement('button');proxy.type='button';proxy.dataset.flowProxy=''
   const label=b.getAttribute('aria-label')||b.title||b.textContent.trim()
   proxy.setAttribute('aria-label',label)
   proxy.dataset.flowLabel=label
   const icon=b.querySelector('svg').cloneNode(true)
   icon.removeAttribute('style');icon.removeAttribute('width');icon.removeAttribute('height')
   icon.classList.add('i')
   // Resolve local SVG symbols in the original document before cloning.
   for(const use of icon.querySelectorAll('use')){
    const ref=use.getAttribute('href')||use.getAttribute('xlink:href')
    const symbol=ref?.startsWith('#')?doc.getElementById(ref.slice(1)):null
    if(symbol){
     if(!icon.hasAttribute('viewBox'))icon.setAttribute('viewBox',symbol.getAttribute('viewBox')||'0 0 24 24')
     use.replaceWith(...[...symbol.children].map(n=>n.cloneNode(true)))
    }
   }
   proxy.append(icon)
   proxy.onclick=()=>b.click()
   group.append(proxy);proxies.push(proxy)
  }
  observer=new MutationObserver(records=>{
   if(records.some(r=>r.type==='childList'&&[...r.addedNodes,...r.removedNodes].some(n=>n.nodeType===1&&(n.matches('button')||n.querySelector('button'))))){const previous=source;source=null;previous.removeAttribute('data-flow-proxied');attach()}
   else sync()
  })
  observer.observe(nav,{subtree:true,childList:true,attributes:true,attributeFilter:['aria-current','aria-selected','class','hidden','disabled']})
  sync()
 }
 attach()
 // Recettes can replace the shortcut bar when its configuration changes.
 doc.addEventListener('flowrecipes',attach)
 return ()=>{observer?.disconnect();doc.removeEventListener('flowrecipes',attach);source?.removeAttribute('data-flow-proxied');group.remove()}
}
if(app&&!embedded)window.flowAttachTabs(mainBar,document)
// Embedded controls are mirrored by the host dashboard after iframe load.

function mount(nav){
 const privateSpace=personal||app==='cockpit'
 const space=privateSpace?'Perso':'Famille'
 nav.classList.add('flow-bar','flow-side','flow-fallback','safe')
 nav.setAttribute('aria-label','Navigation '+space)
 const head=document.createElement('div')
 head.className='safe-head'
 head.innerHTML='<i aria-hidden="true"></i><strong aria-hidden="true">'+(privateSpace?'P':'F')+'</strong><span>Mon espace<b>'+space+'</b></span><button type="button" data-flow-proxy aria-expanded="false"><svg viewBox="0 0 24 24"><path d="m9 6 6 6-6 6"/></svg></button>'
 const toggle=head.querySelector('button')
 const pill=document.createElement('div')
 pill.className='safe-pill'
 nav.prepend(head,pill)
 const names={'Dashboard perso':'Accueil','Cockpit des projets':'Projets','Idées (Cockpit)':'Idées','AI Learning':'AI Learning','Household':'Maison'}
 let current,lastGroup
 // Reparenting the rail into a dialog cancels CSS transitions. Keep the
 // displayed position across moves, including a tap during an animation.
 const dashboardRail=!app
 let y,goal,frame,pendingLink
 pill.style.transition='none'
 function slide(top){
  const paint=value=>{y=value;pill.style.transform='translateY('+y+'px)'}
  if(goal===top&&!reduce.matches)return
  cancelAnimationFrame(frame)
  goal=top
  if(y==null||reduce.matches||y===top)return paint(top)
  const from=y,start=performance.now()
  function tick(now){
   const t=Math.max(0,Math.min(1,(now-start)/340))
   paint(from+(top-from)*(1-(1-t)**3))
   if(t<1)frame=requestAnimationFrame(tick)
  }
  frame=requestAnimationFrame(tick)
 }
 // Keep the original controls inside the active modal's focus boundary.
 const home=document.createComment('Safelight')
 nav.before(home)
 let panel,selected
 function restore(){
  if(!panel)return
  panel.classList.remove('safe-page')
  panel.getRootNode().host?.removeAttribute('data-safe')
  nav.removeAttribute('slot')
  home.after(nav)
  panel=selected=null
  expand(false)
  refresh()
 }
 function bind(dialog,trigger){
  if(!dialog||!trigger)return
  const host=dialog.getRootNode().host
  const sync=()=>{
   if(!dialog.open){
    if(panel===dialog)restore()
    return
   }
   if(panel===dialog)return
   if(panel){panel.close();restore()}
   panel=dialog
   selected=trigger
   dialog.classList.add('safe-page')
   if(host){
    host.dataset.safe=''
    nav.slot='navigation'
    host.append(nav)
   }else dialog.append(nav)
   expand(false)
   refresh()
  }
  new MutationObserver(sync).observe(dialog,{attributes:true,attributeFilter:['open']})
 }
 if(!app){
  const byId=id=>document.getElementById(id)
  bind(byId('learningHost')?.shadowRoot.querySelector('dialog'),byId('learnOpen'))
  bind(byId('iaPanel'),byId('iaOpen'))
  bind(byId('claudePanel'),byId('claudeOpen'))
  bind(byId('brainstorm'),byId(personal?'bsOpen':'dockAct'))
  nav.addEventListener('click',event=>{
   const row=event.target.closest('.safe-row')
   if(!row||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return
   if(dashboardRail){
    // Family hash navigation updates aria-current after the dialog closes.
    pendingLink=row.matches('[data-module-link],[data-go]')?row:null
    if(pendingLink)requestAnimationFrame(()=>requestAnimationFrame(()=>{
     if(pendingLink===row&&!nav.hasAttribute('aria-busy')){pendingLink=null;refresh()}
    }))
   }
   if(!panel)return
   if(row===selected){
    event.preventDefault();event.stopImmediatePropagation();expand(false)
    return
   }
   panel.close()
   restore()
  },true)
 }
 function refresh(){
  const header=document.querySelector('.topwrap,.flow-standalone-spaces')
  nav.style.setProperty('--flow-start',Math.round((header?.offsetHeight||52)+14)+'px')
  const rows=[...nav.querySelectorAll('a,button')].filter(a=>a!==toggle&&a.querySelector('svg'))
  rows.forEach((a,i)=>{
   if(a.classList.contains('safe-row'))return
   const title=a.getAttribute('aria-label')||a.title
   a.classList.add('safe-row')
   a.dataset.caption=names[title]||title
   a.title=a.dataset.caption
   a.style.setProperty('--delay',i*45+'ms')
  })
  const active=selected||pendingLink||rows.find(a=>a.hasAttribute('data-proxy-active'))||rows.find(a=>a.hasAttribute('data-module-active'))||rows.find(a=>a.matches('[aria-current=page]'))||rows[0]
  if(current!==active)current?.classList.remove('safe-current')
  current=active
  const hidden=!active?.offsetHeight
  if(pill.hidden!==hidden)pill.hidden=hidden
  if(pill.hidden)return
  if(!active.classList.contains('safe-current'))active.classList.add('safe-current')
  slide(active.offsetTop)
  // Reveal the whole submenu on entry if it fits below the sticky header.
  const group=active.closest('.flow-subtabs')
  const last=group?.querySelector('.safe-row:not([hidden]):last-child')
  if(group&&group!==lastGroup&&last&&last.offsetTop+last.offsetHeight-active.offsetTop<=nav.clientHeight-head.offsetHeight-12){
   nav.scrollTo({top:Math.max(0,last.offsetTop+last.offsetHeight+10-nav.clientHeight),behavior:reduce.matches?'instant':'smooth'})
  }else if(active.offsetTop<nav.scrollTop+head.offsetHeight||active.offsetTop+46>nav.scrollTop+nav.clientHeight)
   nav.scrollTo({top:active.offsetTop-head.offsetHeight-12,behavior:reduce.matches?'instant':'smooth'})
  lastGroup=group
 }
 function expand(open){
  nav.classList.toggle('expanded',open)
  toggle.setAttribute('aria-expanded',String(open))
  toggle.setAttribute('aria-label',(open?'Réduire':'Ouvrir')+' le menu '+space)
 }
 expand(false)
 nav.addEventListener('safeclose',()=>expand(false))
 toggle.onclick=()=>expand(!nav.classList.contains('expanded'))
 nav.addEventListener('click',e=>{if(e.target.closest('.safe-row'))expand(false)})
 document.addEventListener('pointerdown',e=>{if(!nav.contains(e.target))expand(false)},true)
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&nav.classList.contains('expanded')){
   e.preventDefault();expand(false);toggle.focus()
  }
 })
 const observer=new MutationObserver(records=>{
  if(pendingLink&&records.some(r=>r.attributeName==='aria-busy')&&!nav.hasAttribute('aria-busy'))pendingLink=null
  refresh()
 })
 observer.observe(nav,{childList:true,subtree:true,attributes:true,attributeFilter:['aria-current','data-module-active','data-proxy-active','aria-busy','hidden']})
 let lastHeight
 const resize=new ResizeObserver(()=>{
  if(lastHeight!==nav.clientHeight){lastHeight=nav.clientHeight;refresh()}
 })
 resize.observe(nav)
 const header=document.querySelector('.topwrap,.flow-standalone-spaces')
 if(header)new ResizeObserver(refresh).observe(header)
 nav.addEventListener('flowchange',refresh)
 addEventListener('resize',refresh)
 refresh()
}
})()
