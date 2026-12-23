const $=id=>document.getElementById(id)
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
const dateOf=v=>new Date(typeof v==='string' && v.length===10?v+'T12:00:00':v)
const day=v=>dateOf(v).toLocaleDateString('sv-SE')
const short=v=>dateOf(v).toLocaleDateString('fr-CH',{day:'numeric',month:'short'})
const time=v=>dateOf(v).toLocaleTimeString('fr-CH',{hour:'2-digit',minute:'2-digit'})
const empty=s=>'<p class="muted">'+esc(s)+'</p>'
const label=(name,note)=>'<div class="grow"><b>'+esc(name)+'</b><small>'+esc(note)+'</small></div>'
const external=' target="_blank" rel="noreferrer"'
let projects=[], turns=[], saved, key, archived=false
let busy=false, focused=''
// Projet choisi : la capsule touchée mène la barre en fusion (shared/coulee.js), et l’inverse.
const coulee=Coulee.mount($('coulee'),{chips:false,onPick:id=>focusProject(projects.findIndex(p=>p.id===id)),onOpen:openProject})
function focusProject(index){
 const p=projects[index]
 if(!p||p.id===focused&&$('list').querySelector('[aria-pressed=true]'))return
 focused=p.id
 $('projectAssist').innerHTML='<button type="button" class="row project-assist" data-task="project:'+esc(p.id)+'">'+label(p.nom,assignment('project:'+p.id)||'Choisir une IA')+' ↗</button>'
 Array.from($('list').children).forEach((b,i)=>b.setAttribute('aria-pressed',i===index))
 centerProject(true)
 coulee.pick(p.id)
}
// La capsule choisie reste visible dans la rangée.
function centerProject(smooth){
 const list=$('list'),b=list.querySelector('[aria-pressed=true]');if(!b)return
 const l=list.getBoundingClientRect(),r=b.getBoundingClientRect()
 list.scrollTo({left:list.scrollLeft+r.left-l.left-(l.width-r.width)/2,behavior:smooth&&!matchMedia('(prefers-reduced-motion: reduce)').matches?'smooth':'auto'})
}
// « Voir sa carte » : ouvre la carte du projet, avec ses tâches.
function openProject(id){
 const card=[...$('pcards').children].find(c=>c.dataset.pid===id);if(!card)return
 if(!card.classList.contains('open'))card.querySelector('.pc-head').click()
 card.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'})
}
// Une ligne de la barre : fait, tâches des IA, tâches de Damien, jours restants.
function meltRow(p){
 const up=updating(p),done=released(p)&&!up,start=(up&&p.maj_debut)||p.debut,end=(up&&p.maj_fin)||p.fin,ia=splitTasks(p.prochaine_etape),days=(a,b)=>Math.round((dateOf(b)-dateOf(a))/864e5)
 return {id:p.id,full:p.nom,name:shortNames[p.nom]||p.nom,pct:Math.max(0,Math.min(100,Number(up?p.maj_pct:p.pct)||0)),ia:ia.length,toi:splitTasks(p.en_attente).length,next:ia[0]?taskSheet.plain(ia[0]):'',state:p.statut||'',done,
  left:end?(done?0:days(day(Date.now()),end)):null,span:start&&end?Math.max(1,days(start,end)):1,dates:start&&end?short(start)+' → '+short(end):end?short(end):''}
}
let allProjects=[]
// Versions : projet fini = vert + bulle de version ; mise à jour en cours = orange avec son propre %.
const updating=p=>Boolean(p.maj_version)&&p.maj_pct!=null&&Number(p.maj_pct)<100
const released=p=>p.statut==='Terminé'||Number(p.pct)===100
const bubble=p=>updating(p)?'<em class="ver maj">'+esc(p.maj_version)+'</em>':released(p)?'<em class="ver">'+esc(p.version||'V1')+'</em>':''
const splitTasks=text=>String(text||'').split(' · ').map(t=>t.trim()).filter(Boolean)
let mineExpanded=false
const flag=t=>taskSheet.level(t)?'':PriorityFlag(t)
const byLevel=(a,b)=>taskSheet.level(a.t)-taskSheet.level(b.t)
// Toutes les tâches viennent de la table projets : même total ici, dans « À faire » et dans les priorités.
function checklist(){
 const all=key=>allProjects.flatMap(project=>splitTasks(project[key]).map(t=>({project,t}))).sort(byLevel)
 const waiting=all('en_attente'),queue=all('prochaine_etape')
 dashboardIA.rows('queue',queue.map(({project,t})=>'<div class="ia-row" data-kind="ia" data-item="'+esc(t)+'" data-pk="'+esc(project.id+'¦ia¦'+t)+'"><strong>'+flag(t)+esc(taskSheet.plain(t))+'</strong><small>'+esc([taskSheet.route(t),project.nom].join(' · '))+'</small></div>'),'Aucune tâche IA')
 const shown=mineExpanded?waiting:waiting.slice(0,5)
 $('mine').innerHTML=shown.map(({project,t})=>'<button type="button" class="row project-assist" data-task="project:'+esc(project.id)+'" data-kind="toi" data-item="'+esc(t)+'" data-pk="'+esc(project.id+'¦toi¦'+t)+'">'+label(taskSheet.plain(t),project.nom).replace('<b>','<b>'+flag(t))+taskSheet.withAI(t)+'<span aria-hidden="true" class="task-chevron">›</span></button>').join('')||empty('Rien à faire ici')
 taskSheet.sync($('mine'))
 $('mineMore').hidden=waiting.length<=5; $('mineMore').textContent=mineExpanded?'Réduire':'Voir les '+(waiting.length-5)+' autres'
 $('mineCount').textContent=waiting.length+' à faire'
 dashboardIA.pending(queue.length>0)
}
$('mineMore').onclick=()=>{mineExpanded=!mineExpanded;checklist()}
function filterProjects(){
 // Frises seules, sans onglet : en cours d’abord, puis terminés. Les projets en pause restent dans le Cockpit.
 const finished=p=>released(p)&&!updating(p)
 const active=allProjects.filter(p=>!finished(p)&&p.statut!=='En pause')
 projects=[...active,...allProjects.filter(finished)]
 showProjects()
 showGantt()
 showDeadlines()
}
function showGantt(){
 // Frise globale : tous les projets, y compris en pause et terminés.
 const rows=allProjects.filter(p=>p.debut&&p.fin)
 if(!rows.length){$('gantt').innerHTML='';return}
 const now=Date.now(),t0=now-30*864e5,t1=now+45*864e5,span=t1-t0
 const pos=d=>Math.min(Math.max((dateOf(d)-t0)/span*100,0),100)
 $('gantt').innerHTML='<h3>Frise globale · '+short(t0)+' → '+short(t1)+'</h3>'+rows.map(p=>{
  const L=pos(p.debut),W=Math.max(pos(p.fin)-L,2),pct=Math.min(100,Math.max(0,Number(p.pct)||0))
  const state=released(p)?' over':p.statut==='En pause'?' paused':''
  const upd=updating(p)&&p.maj_debut&&p.maj_fin?(()=>{const l=pos(p.maj_debut),w=Math.max(pos(p.maj_fin)-l,2);return '<b class="maj" style="left:'+l+'%;width:'+w+'%"><em style="width:'+Number(p.maj_pct)+'%"></em></b>'})():''
  return '<button type="button" class="g'+state+'" data-project="'+esc(p.id)+'" title="'+esc(p.nom+' · '+p.statut+' · '+pct+' %')+'"><span>'+esc(p.nom)+' '+bubble(p)+'</span><i><b style="left:'+L+'%;width:'+W+'%"><em style="width:'+pct+'%"></em></b>'+upd+'<u style="left:'+((now-t0)/span*100)+'%"></u></i></button>'
 }).join('')+'<small>Trait orange clair : aujourd’hui · blanc : en construction · vert : terminé · orange : mise à jour · gris : en pause</small>'
}
$('gantt').onclick=e=>{
 const b=e.target.closest('[data-project]')
 const i=projects.findIndex(p=>p.id===b?.dataset.project)
 if(i>=0)focusProject(i)
}
let showAll={toi:false,ia:false}
function showDeadlines(){
 // Deux catégories par échéance de projet : ce qui attend Damien, et ce qu’une IA peut faire seule.
 const today=dateOf(day(Date.now()))
 // Échéance effective : maj_fin pour un projet en mise à jour, sinon fin.
 const due=p=>String((updating(p)&&p.maj_fin)||p.fin||'9999')
 const live=p=>(updating(p)||(p.statut!=='Terminé'&&Number(p.pct)<100))&&p.statut!=='En pause'
 const open=[...allProjects].sort((a,b)=>live(b)-live(a)||due(a).localeCompare(due(b)))
 const when=p=>{
  if(!live(p))return [p.statut==='En pause'?'En pause':'En ligne','']
  const fin=updating(p)&&p.maj_fin?p.maj_fin:p.fin
  if(!fin)return ['Sans date','']
  const d=Math.round((dateOf(fin)-today)/864e5)
  return [d<0?'Retard '+(-d)+' j':d===0?'Aujourd’hui':'J-'+d, d<0?'late':d<=3?'soon':'']
 }
 const split=splitTasks
 const mine=open.flatMap(p=>split(p.en_attente).map(t=>({p,t}))).sort(byLevel)
 const auto=open.flatMap(p=>split(p.prochaine_etape).map(t=>({p,t}))).sort(byLevel)
 const block=(kind,title,items)=>{
  const shown=showAll[kind]?items:items.slice(0,5)
  return '<h4 class="cat '+kind+'">'+title+'<span>'+items.length+'</span></h4>'+(shown.map(({p,t},i)=>{
   const [left,cls]=when(p)
   return '<button type="button" class="row project-assist" aria-pressed="false" data-task="project:'+esc(p.id)+'" data-kind="'+kind+'" data-item="'+esc(t)+'" data-pk="'+esc(p.id+'¦'+kind+'¦'+t)+'"><span class="priority-icon" aria-hidden="true">'+(kind==='ia'&&window.taskSheet?'<img alt="" data-ai="'+taskSheet.route(t)+'" src="'+taskSheet.LOGO[taskSheet.route(t)]+'">':taskSheet.withAI(t)||'○')+'</span><span class="grow"><b>'+flag(t)+esc(taskSheet.plain(t))+'</b><small>'+esc(p.nom)+' '+bubble(p)+'</small></span><span class="tag '+cls+'">'+left+(live(p)&&(updating(p)&&p.maj_fin||p.fin)?'<br>'+short(updating(p)&&p.maj_fin||p.fin):'')+'</span></button>'
  }).join('')||empty('Rien à faire ici'))+(items.length>5?'<button type="button" class="more" data-more="'+kind+'">'+(showAll[kind]?'Réduire':(items.length-5>1?'Voir les '+(items.length-5)+' autres':'Voir l’autre'))+'</button>':'')
 }
 $('deadlines').innerHTML='<h3>Priorités par échéance</h3>'+block('toi','À toi · j’ai besoin de toi',mine)+block('ia','IA · en autonomie',auto)+
  '<small>Coche les tâches, puis Valider. ✓ Fait les retire. Appui long : choisir l’IA.</small>'
 window.taskSheet?.sync?.($('deadlines'))
 window.aFaire?.render()
}
const shortNames={'Household · Linge':'Linge','Mes-apps · Supabase':'Supabase','Second cerveau Obsidian':'Obsidian','Core Memory Meals':'Recettes','Household · appli':'Household','Widget Android':'Widget','Nos courses · Lidl':'Lidl','Carnet voiture':'Voiture'}
function showProjects(){
 if(!projects.length)$('projectAssist').innerHTML=empty('Aucun projet dans ce filtre')
 const soon=projects.filter(p=>!released(p)||updating(p)).map(p=>(updating(p)&&p.maj_fin)||p.fin).filter(Boolean).map(f=>Math.round((dateOf(f)-dateOf(day(Date.now())))/864e5)),late=soon.filter(d=>d<0).length,week=soon.filter(d=>d>=0&&d<=7).length
 $('projSum').textContent=[Math.round(allProjects.reduce((n,p)=>n+(Number(p.pct)||0),0)/(allProjects.length||1))+' % en moyenne',allProjects.filter(p=>p.version).length+' en ligne sur '+allProjects.length,late?late+' en retard':'',week?week+' à rendre cette semaine':''].filter(Boolean).join(' · ')
 $('list').innerHTML=projects.map((p,i)=>{
   const pct=Math.min(100,Math.max(0,Number(p.pct)||0))
   const over=released(p), upd=updating(p), shown=upd?Math.min(100,Math.max(0,Number(p.maj_pct)||0)):pct
   return '<button class="project'+(upd?' update':over?' finished':'')+'" data-index="'+i+'" title="'+esc(p.nom)+'"><strong>'+(over&&!upd?'✓':shown+' %')+'</strong><span class="colwrap"><span class="column"><i style="--pct:'+shown+'%;height:var(--pct);animation-delay:'+i*45+'ms"></i></span>'+bubble(p)+'</span><span>'+esc(shortNames[p.nom]||p.nom)+'</span></button>'
 }).join('')||empty('Aucun projet')
 coulee.data(projects.map(meltRow))
 if(window.ProjectCards)ProjectCards.render($('pcards'),allProjects,{onChange:()=>load()})
}
$('list').onclick=e=>{const b=e.target.closest('button');if(b)focusProject(+b.dataset.index)}
function provider(url){
 try{
  const u=new URL(url)
  if(u.protocol!=='https:'||u.username||u.password||u.port)return
  return [['Claude','claude.ai',/^\/chat\/[\w-]+/],['ChatGPT','chatgpt.com',/^\/(g\/[^/]+\/)?c\/[\w-]+/],['Gemini','gemini.google.com',/^\/(u\/\d+\/)?app\/[\w-]+/],['Grok','grok.com',/^\/c\/[\w-]+$/]].find(([,host,path])=>host===u.hostname&&path.test(u.pathname))?.[0]
 }catch{return}
}
function conversations(){
 const items=saved.links.filter(l=>provider(l.url))
   .filter(t=>(Number(saved.closed[t.id]||0)>=t.at)===archived).sort((a,b)=>b.at-a.at)
 $('chats').innerHTML=items.map(t=>'<div class="row"><a class="grow" href="'+esc(t.url)+'"'+external+'>'+label(String(t.title).slice(0,90),t.source+' · '+short(t.at)+' ↗')+'</a><button class="done" data-id="'+esc(t.id)+'">'+(archived?'Rouvrir':'Terminer')+'</button></div>').join('')||empty(archived?'Aucune conversation terminée':'Aucune conversation à reprendre')
 $('toggle').textContent=archived?'En cours':'Terminées'
}
function persist(next){
 try{localStorage.setItem(key,JSON.stringify(next))}
 catch{alert('Enregistrement local impossible.');return false}
 saved=next
 conversations()
 return true
}
$('chats').onclick=e=>{
 const id=e.target.dataset.id
 if(!id)return
 const closed={...saved.closed}
 if(archived)delete closed[id]
 else closed[id]=Date.now()
 persist({...saved,closed})
}
$('toggle').onclick=()=>{archived=!archived;conversations()}
$('add').onclick=()=>$('modal').showModal()
$('cancel').onclick=()=>$('modal').close()
const form=$('saveForm')
form.oninput=()=>form.elements.url.setCustomValidity('')
form.onsubmit=e=>{
 e.preventDefault()
 const url=form.elements.url.value.trim(), source=provider(url)
 if(!source){
  form.elements.url.setCustomValidity('Colle l’adresse de la conversation ouverte dans ton navigateur.')
  return form.reportValidity()
 }
 const record={id:crypto.randomUUID(),title:form.elements.title.value.trim()||source,url,source,at:Date.now()}
 archived=false
 if(persist({...saved,links:[record,...saved.links.filter(l=>l.url!==url)]})){form.reset();$('modal').close()}
}
const pageIds=['projects','orchestration','personal','threads']
const reader=$('reader')
const pages=$('pages')
const cards=pageIds.map(id=>({
  element:$(id),
  marker:document.createComment(id),
  page:document.createElement('div')
}))
for(const card of cards){
  card.page.className='reader-page'
  pages.append(card.page)
}
let activeIndex=-1
let returnY=0
let lastTap=null
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)')
function updatePage(index){
  if(index===activeIndex)return
  activeIndex=index
  $('position').textContent=(index+1)+' / '+cards.length
  $('previousCard').disabled=index===0
  $('nextCard').disabled=index===cards.length-1
  cards.forEach((c,i)=>c.page.inert=i!==index)
}
function goTo(index){
  if(index<0||index>=cards.length)return
  pages.scrollTo({left:index*pages.clientWidth,behavior:reduceMotion.matches?'instant':'smooth'})
}
function openCard(section){
  const index=pageIds.indexOf(section.id)
  if(index<0||reader.open)return
  returnY=window.scrollY
  const origin=section.getBoundingClientRect()
  for(const card of cards){
    card.element.replaceWith(card.marker)
    card.page.append(card.element)
  }
  reader.showModal()
  updatePage(index)
  pages.scrollLeft=index*pages.clientWidth
  for(const card of cards)card.page.scrollTop=0
  if(!reduceMotion.matches){
    const rect=section.getBoundingClientRect()
    const scale=Math.min(1,origin.width/rect.width)
    section.animate([
      {transformOrigin:'0 0',transform:'translate('+(origin.left-rect.left)+'px,'+(origin.top-rect.top)+'px) scale('+scale+')',opacity:.65},
      {transformOrigin:'0 0',transform:'none',opacity:1}
    ],{duration:270,easing:'cubic-bezier(.18,.85,.3,1)'})
  }
}
reader.addEventListener('close',()=>{
  lastTap=null
  const current=cards[activeIndex]
  for(const card of cards)card.marker.replaceWith(card.element)
  activeIndex=-1
  window.scrollTo({top:returnY,behavior:'instant'})
  if(current&&!reduceMotion.matches)current.element.animate([{opacity:.5},{opacity:1}],{duration:190})
})
pages.addEventListener('scroll',()=>{
  if(reader.open&&pages.clientWidth)updatePage(Math.max(0,Math.min(cards.length-1,Math.round(pages.scrollLeft/pages.clientWidth))))
},{passive:true})
$('previousCard').onclick=()=>goTo(activeIndex-1)
$('nextCard').onclick=()=>goTo(activeIndex+1)
$('exitReader').onclick=()=>reader.close()
reader.addEventListener('keydown',e=>{
  if(e.key==='ArrowLeft')goTo(activeIndex-1)
  if(e.key==='ArrowRight')goTo(activeIndex+1)
})
const assist=$('assist')
const services=[...document.querySelectorAll('.ask a')].map(a=>({
 name:a.getAttribute('aria-label'),url:a.href,logo:a.querySelector('img').src
}))
let selectedTask,editing,hold,blockedTap=0
let accountId,remoteLinks={},cloudAvailable=false
const linkIcon='<svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"><path d="M10 13a5 5 0 0 0 7 0l4-4a5 5 0 0 0-7-7l-2 2M14 11a5 5 0 0 0-7 0l-4 4a5 5 0 0 0 7 7l2-2" transform="translate(2.4 2.4) scale(.8)"/></svg>'
function assignment(task){return saved?.assigned?.[task]||''}
function assign(task,provider){
 if(assignment(task)===provider)return
 if(persist({...saved,assigned:{...saved.assigned,[task]:provider}})){
  checklist()
  const project=projects.find(p=>'project:'+p.id===task)
  const active=$('projectAssist').querySelector('[data-task]')
  if(project&&active?.dataset.task===task)active.querySelector('small').textContent=provider
 }
}
function linkKey(task,name){return task+'|'+name}
async function loadAssociations(client){
 try{
  const result=await client.from('task_chats').select('task_id,assistant,url').eq('user_id',accountId)
  if(result.error)throw result.error
  remoteLinks=Object.fromEntries(result.data.map(row=>[linkKey(row.task_id,row.assistant),row.url]))
  cloudAvailable=true
 }catch{cloudAvailable=false;return}
 // Envoie au compte les liens enregistrés seulement sur cet appareil (la notification d’échéance les relit).
 const local=Object.entries(saved.taskChats||{}).filter(([id,link])=>link?.pending||(link?.url&&!(id in remoteLinks)))
 for(const [id,link] of local){
  const cut=id.lastIndexOf('|'),task=id.slice(0,cut),assistant=id.slice(cut+1)
  const filter={user_id:accountId,task_id:task,assistant}
  try{
   const table=client.from('task_chats')
   const result=link.url?await table.upsert({...filter,url:link.url,updated_at:new Date().toISOString()}):await table.delete().match(filter)
   if(result.error)continue
   if(link.url)remoteLinks[id]=link.url;else delete remoteLinks[id]
   link.pending=false
  }catch{}
 }
 if(local.length)persist(saved)
}
function linked(service){
 const id=linkKey(selectedTask.id,service.name)
 const cached=saved.taskChats?.[id]
 const url=cached?.pending||!cloudAvailable?cached?.url:remoteLinks[id]
 return url&&provider(url)===service.name?url:''
}
function renderChoices(){
 $('choices').replaceChildren()
 for(const service of services){
  const row=document.createElement('div')
  row.className='choice '+service.name.toLowerCase()
  const url=linked(service)
  const a=document.createElement('a')
  a.href=url||service.url
  a.target='_blank'
  a.rel='noopener noreferrer'
  a.setAttribute('aria-label',(url?'Reprendre avec ':'Demander à ')+service.name)
  a.innerHTML='<img alt="" src="'+service.logo+'">'
  a.onclick=async e=>{
   assign(selectedTask.id,service.name)
   if(service.name==='Grok'&&!url){
    e.preventDefault()
    if(await dispatchGrok(grokPayload('cockpit'))){
     toast('Envoyé à Grok Bot')
     assist.close()
     return
    }
    copyRequest()
    launch(service,service.url)
    return
   }
   if(!url)copyRequest()
  }
  const edit=document.createElement('button')
  edit.type='button'
  edit.className='edit'
  edit.innerHTML=linkIcon
  edit.setAttribute('aria-label','Associer un lien '+service.name)
  edit.onclick=()=>editLink(service)
  row.append(a,edit)
  $('choices').append(row)
 }
 $('assistTitle').textContent='Choisir une IA'
 $('bindChat').hidden=true
 $('choices').hidden=false
 $('assistStatus').textContent='Pour un nouveau fil, colle la demande copiée. Le maillon permet de retrouver un fil existant.'
}
async function copyRequest(){
 try{
  await navigator.clipboard.writeText($('requestText').value)
  $('assistStatus').textContent='Demande copiée. Colle-la dans la conversation et vérifie-la avant envoi.'
 }catch{
  $('requestDetails').open=true
  $('requestText').select()
  $('assistStatus').textContent='Copie manuellement le texte sélectionné, puis colle-le dans la conversation.'
 }
}
$('copyRequest').onclick=copyRequest
function editLink(service){
 editing=service
 $('assistTitle').textContent='Associer '+service.name
 $('choices').hidden=true
 $('bindChat').hidden=false
 const input=$('bindChat').elements.address
 input.setCustomValidity('')
 input.value=linked(service)
 input.placeholder=service.url.replace(/\/(new|app)$/,'')+({Claude:'/chat/',ChatGPT:'c/',Gemini:'/app/',Grok:'c/'})[service.name]+'…'
 $('detach').hidden=!input.value
 const links=saved.links.filter(l=>provider(l.url)===service.name)
 $('knownChats').replaceChildren(new Option('Choisir un fil déjà enregistré',''),...links.map(l=>new Option(l.title,l.url)))
 $('knownChats').hidden=!links.length
 $('assistStatus').textContent=cloudAvailable?'Lien privé synchronisé avec ton compte.':'Lien enregistré sur cet appareil.'
}
$('knownChats').onchange=e=>{
 if(e.target.value)$('bindChat').elements.address.value=e.target.value
 $('bindChat').elements.address.setCustomValidity('')
}
$('cancelBind').onclick=renderChoices
$('bindChat').oninput=()=>$('bindChat').elements.address.setCustomValidity('')
$('bindChat').onsubmit=e=>{
 e.preventDefault()
 const field=$('bindChat').elements.address
 const url=field.value.trim()
 if(provider(url)!==editing.name){
  field.setCustomValidity('Utilise le lien privé du fil '+editing.name+' ouvert dans ton navigateur.')
  field.reportValidity()
  return
 }
 const clean=new URL(url)
 saveAssociation(clean.origin+clean.pathname)
}
$('detach').onclick=()=>saveAssociation('')
async function saveAssociation(url){
 const task=selectedTask.id,assistant=editing.name,id=linkKey(task,assistant)
 const record={url,pending:true}
 if(!persist({...saved,taskChats:{...saved.taskChats,[id]:record}}))return
 renderChoices()
 $('assistStatus').textContent=url?'Lien enregistré sur cet appareil.':'Lien dissocié sur cet appareil.'
 if(!cloudAvailable)return
 try{
  const table=(await maClient()).from('task_chats')
  const filter={user_id:accountId,task_id:task,assistant}
  const result=url?await table.upsert({...filter,url,updated_at:new Date().toISOString()}):await table.delete().match(filter)
  if(result.error||saved.taskChats[id]!==record)return
  remoteLinks[id]=url
  record.pending=false
  persist(saved)
  if(selectedTask.id===task)$('assistStatus').textContent='Modification synchronisée avec ton compte.'
 }catch{ /* The local association stays usable offline, including before the Grok constraint is migrated. */ }
}
function grokAction(title){
 return /audit|vérifi|tester|inspect/i.test(title||'')?'targeted_audit':'custom_task'
}
async function dispatchGrok(payload){
 try{
  const client=await maClient()
  const session=(await client.auth.getSession()).data.session
  if(!session?.access_token)return false
  const result=await client.functions.invoke('grok-dispatch',{body:payload})
  return !result.error&&result.data?.ok===true
 }catch{return false}
}
window.dispatchGrok=dispatchGrok
function grokPayload(source){
 const project=selectedTask?.id?.startsWith('project:')?selectedTask.id.slice(8):''
 return {
  action:grokAction(selectedTask?.title),
  project,
  title:selectedTask?.title||'',
  details:$('requestText').value,
  source
 }
}
function prepareTask(row){
 const kind=row.dataset.kind
 const title=(row.dataset.item||(row.querySelector('.grow b')||row.querySelector('.grow').firstChild).textContent).trim()
 const note=row.querySelector('small')?.textContent||'Priorités IA'
 const id=row.querySelector('[data-item]')?.dataset.item||row.dataset.task
 const project=id.startsWith('project:')?allProjects.find(p=>'project:'+p.id===id):null
 const context=(project?[project.nom,project.statut,project.pct+' %',kind?'':project.prochaine_etape].filter(Boolean).join(' · '):note).replace(/\.$/,'')
 const blocker=kind?'':row.querySelector('.tag.hold')?.textContent.trim()||project?.en_attente||''
 const mode=kind==='ia'?'Mode : autonomie. Fais cette étape seul sans me solliciter. Si elle demande mon accord ou une clé, arrête-toi et liste ce qu’il te faut.':kind==='toi'?'Mode : cette étape attend ma décision ou mon test. Pose-moi d’abord la question à valider, une seule à la fois.':''
 const others=project?splitTasks(project.en_attente).filter(t=>t!==title):[]
 const due=project?.fin?'Échéance : '+short(project.fin)+(project.debut?' (début '+short(project.debut)+')':'')+'.':''
 const words=title.toLowerCase().split(/[^a-zà-ÿ0-9]+/).filter(w=>w.length>4)
 const trace=dashboardIA.entries.find(a=>words.some(w=>String(a.title).toLowerCase().includes(w)))
 selectedTask={id,title}
 $('taskName').textContent=title
 $('requestDetails').open=false
 $('requestText').value=[
  'Tâche : '+title,
  'Contexte : '+context+'. Dashboard Mes-apps (Dam29001/Mes-apps, branche main), utilisé sur Android Pixel.',
  due,
  kind==='toi'&&project?.prochaine_etape?'Côté IA en parallèle : '+project.prochaine_etape:'',
  others.length?'Autres attentes du projet : '+others.slice(0,4).join(' · ')+'.':'',
  blocker?'Bloqué par : '+blocker+'.':'',
  mode,
  trace?'Dernière trace : '+String(trace.title).slice(0,140)+' ('+trace.agent+', '+short(trace.at)+').':'',
  '',
  'Superpowers si disponible, sinon applique la procédure suivante :',
  kind==='toi'?'Attends ma réponse avant toute exécution.':/audit|vérifi|tester|inspect/i.test(title)?'Audit : sépare les preuves, les hypothèses et les tests sur appareil. Respecte toute demande de lecture seule.':/bug|erreur|corrig|panne/i.test(title)?'Débogage : reproduis, isole la cause, écris un test de régression puis vérifie le correctif.':/design|interface|refonte|maquette/i.test(title)?'Conception : montre un aperçu mobile avant de coder la solution retenue.':'Planifie selon la complexité. Pour une petite correction, limite-toi au changement et au test utiles.',
  '1. Cadrer : reformule le besoin en une phrase. Lis AGENTS.md, la table projets, le journal et les derniers commits pour trouver ce qui manque ou l’erreur.',
  '2. Planifier : découpe en étapes courtes, chacune avec sa preuve de fin.',
  '3. Construire : écris d’abord le critère attendu, puis le minimum pour le rendre vrai, une étape à la fois.',
  '4. Déboguer : reproduis avant de corriger, corrige la cause.',
  '5. Vérifier : montre-moi un aperçu avant toute publication, relance les vérifications et termine par : fait, vérifié, reste ouvert.',
  'À la fin, appelle select finir_tache(…) comme le dit AGENTS.md, « Terminer une tâche » : résultat simple, ce qui a changé, ce que ça débloque, nouveau %. Puis relis la ligne du projet.',
  'Ne demande aucune clé secrète dans le chat.'
 ].filter(Boolean).join('\n')
}
function showAssist(row){
 prepareTask(row)
 renderChoices()
 assist.showModal()
}
const askPop=$('askPop'),askToast=$('askToast')
let toastTimer,popRow
function toast(text){
 askToast.textContent=text
 askToast.hidden=false
 clearTimeout(toastTimer)
 toastTimer=setTimeout(()=>askToast.hidden=true,2600)
}
function closePop(){askPop.hidden=true;popRow=null}
const apps={Claude:'com.anthropic.claude',ChatGPT:'com.openai.chatgpt',Gemini:'com.google.android.apps.bard'}
function launch(service,url){
 // Android : ouvre l’app de l’IA (intent), avec repli sur le site si l’app n’est pas installée.
 const pkg=apps[service.name]
 if(/Android/i.test(navigator.userAgent)&&pkg){
  const u=new URL(url)
  location.href='intent://'+u.host+u.pathname+u.search+'#Intent;scheme=https;package='+pkg+';S.browser_fallback_url='+encodeURIComponent(url)+';end'
 }else open(url,'_blank','noopener')
}
async function sendTo(service,url=linked(service)){
 assign(selectedTask.id,service.name)
 if(url){launch(service,url);toast('Reprise de la conversation '+service.name+'…');return true}
 if(service.name==='Grok'&&await dispatchGrok(grokPayload('cockpit'))){
  toast('Envoyé à Grok Bot')
  return true
 }
 let copied=true
 try{await navigator.clipboard.writeText($('requestText').value)}catch{copied=false}
 // Au-delà de 1800 caractères d’URL (taskSheet.quickUrl), on ouvre sans ?q= : la demande est dans le presse-papiers.
 const quick=['Claude','ChatGPT'].includes(service.name)&&window.taskSheet?.quickUrl?window.taskSheet.quickUrl(service.name,$('requestText').value):null
 const prefill=quick&&!quick.long?quick.url:null,long=!!quick?.long
 if(!copied&&!prefill){renderChoices();$('requestDetails').open=true;assist.showModal();return false}
 launch(service,prefill||(long?quick.url:service.url))
 toast(prefill?'Ouverture de '+service.name+' avec le contexte · aussi copié':long?'Demande longue copiée · colle-la dans '+service.name:'Contexte copié · colle-le dans '+service.name)
 return true
}
function showPop(row){
 prepareTask(row)
 popRow=row
 const parent=row.closest('dialog[open]')||document.body
 parent.append(askPop,askToast)
 askPop.replaceChildren()
 for(const service of services){
  const b=document.createElement('button')
  b.type='button'
  b.setAttribute('role','menuitem')
  const url=linked(service)
  if(url)b.className='live'
  b.innerHTML='<img alt="" src="'+service.logo+'">'
  b.setAttribute('aria-label',(url?'Reprendre avec ':'Demander à ')+service.name)
  b.onclick=()=>{closePop();sendTo(service,url)}
  askPop.append(b)
 }
 const sep=document.createElement('span');sep.className='sep'
 const more=document.createElement('button')
 more.type='button';more.className='more';more.textContent='⋯'
 more.setAttribute('aria-label','Plus d’options : lier une conversation, modifier la demande')
 more.onclick=()=>{closePop();renderChoices();assist.showModal()}
 if(!row.closest('#deadlines'))askPop.append(sep,more)
 askPop.hidden=false
 const r=row.getBoundingClientRect(),w=askPop.offsetWidth,h=askPop.offsetHeight
 const left=Math.max(8,Math.min(innerWidth-w-8,r.left+24))
 const above=r.top-h-10>8
 askPop.style.left=left+'px'
 askPop.style.top=(above?r.top-h-10:r.bottom+10)+'px'
 askPop.style.setProperty('--ax',Math.max(14,Math.min(w-24,r.left+44-left))+'px')
 askPop.style.setProperty('--ab',above?'-6px':'auto')
 askPop.style.setProperty('--ay',above?'auto':'-6px')
 askPop.style.setProperty('--ar',above?'45deg':'225deg')
}
document.addEventListener('pointerdown',e=>{if(!askPop.hidden&&!askPop.contains(e.target))closePop()},true)
addEventListener('scroll',()=>{if(!askPop.hidden)closePop()},{passive:true,capture:true})
addEventListener('resize',closePop)
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!askPop.hidden){e.preventDefault();closePop()}
})
$('dismissAI').onclick=()=>assist.close()
function cancelHold(){
 if(!hold)return
 clearTimeout(hold.timer)
 hold.row.classList.remove('holding')
 hold=null
}
// Les tâches ont l’appui long commun (shared/task-sheet.js) ; ici, seulement le projet choisi dans l’Orchestrateur.
const taskSelector='#projectAssist .row'
document.addEventListener('pointerdown',e=>{
 cancelHold()
 blockedTap=0
 const row=e.target.closest(taskSelector)
 if(!row||!e.isPrimary||e.button!==0||e.target.closest('input')||row.querySelector('input:checked'))return
 hold={row,x:e.clientX,y:e.clientY}
 row.classList.add('holding')
 hold.timer=setTimeout(()=>{
  cancelHold()
  blockedTap=performance.now()+900
  lastTap=null
  showPop(row)
 },520)
},true)
document.addEventListener('pointermove',e=>{
 if(hold&&Math.hypot(e.clientX-hold.x,e.clientY-hold.y)>10)cancelHold()
},{capture:true,passive:true})
for(const event of ['pointerup','pointercancel','scroll'])document.addEventListener(event,cancelHold,true)
document.addEventListener('contextmenu',e=>{
 if(e.target.closest(taskSelector))e.preventDefault()
})
// Android : un appui long lance la sélection de texte, qui annule l’appui (pointercancel). On l’empêche sur les tâches.
document.addEventListener('selectstart',e=>{
 const t=e.target.nodeType===1?e.target:e.target.parentElement
 if(hold||t?.closest?.(taskSelector))e.preventDefault()
},true)
document.addEventListener('click',e=>{
 if(performance.now()<blockedTap&&e.detail){
  e.preventDefault()
  e.stopImmediatePropagation()
  blockedTap=0
 }
},true)
document.addEventListener('keydown',e=>{
 const row=e.target.closest(taskSelector)
 if(row&&e.shiftKey&&e.key==='F10'){e.preventDefault();showPop(row)}
})

// Native clicks exclude swipe and pinch gestures. Keep links and form controls independent.
document.addEventListener('click',e=>{
  const target=e.target
  const section=target.closest('#board section,#reader section')
  const control=target.closest('a,button,input,label,summary,select,textarea')
  if(!section||!e.detail||(control&&!control.matches('[data-day],.project'))){
    lastTap=null
    return
  }
  const now=performance.now()
  if(lastTap&&lastTap.section===section&&now-lastTap.at<355&&Math.hypot(e.clientX-lastTap.x,e.clientY-lastTap.y)<32){
    lastTap=null
    e.preventDefault()
    e.stopPropagation()
    if(reader.open)reader.close()
    else openCard(section)
  }else{
    lastTap={section,at:now,x:e.clientX,y:e.clientY}
  }
},true)

const projectAssist=$('projectAssist')
for(const container of [projectAssist,$('mine')])container.onclick=e=>{
 const button=e.target.closest('.project-assist')
 if(button)showAssist(button)
}
function continueChat(row){
 // Un toucher : reprend le chat déjà lié ; sinon la ligne choisir une IA. Appui long : toujours cette ligne.
 prepareTask(row)
 const service=services.find(s=>linked(s))
 if(service){sendTo(service);return}
 showPop(row)
}
$('deadlines').onclick=e=>{
 const more=e.target.closest('[data-more]')
 if(more){showAll[more.dataset.more]=!showAll[more.dataset.more];showDeadlines();return}
 const row=e.target.closest('.project-assist')
 if(!row)return
 // 1 tap : coche la tâche (plusieurs possibles) ; la barre « Valider » envoie chacune à son IA (shared/task-sheet.js).
 if(!window.taskSheet){continueChat(row);return}
 const id=row.dataset.task.slice(8),p=allProjects.find(x=>x.id===id)
 taskSheet.pick({anchor:row,status:p?[p.statut,(+p.pct||0)+' %'].filter(Boolean).join(' · '):'',projectId:id,projectName:p?.nom,kind:row.dataset.kind,item:row.dataset.item,onChange:()=>load(),
  send:async (name,t)=>{prepareTask(t?.anchor||row);const service=services.find(s=>s.name===name);return service?sendTo(service):false}})
}
$('openPriorities').onclick=()=>dashboardIA.open('queue')
$('iaPanel').addEventListener('close',closePop)
reader.addEventListener('close',closePop)
document.addEventListener('scroll',closePop,true)

async function load(){
 if(busy)return
 busy=true
 $('refresh').disabled=true
 try{
  const client=await maClient()
  if(!window.watchingSession){
   window.watchingSession=true
   client.auth.onAuthStateChange((event,session)=>{
    if(event==='SIGNED_OUT'||(session&&accountId&&session.user.id!==accountId))location.reload()
   })
  }
  const user=(await client.auth.getSession()).data.session?.user
  if(!user)throw Error('Session expirée')
  accountId=user.id
  key='accueil-a:'+user.id
  try{saved=JSON.parse(localStorage.getItem(key)||'null')}catch{saved=null}
  saved=saved||{links:[],closed:{}}
  const [projectsResult,activity,docs,gemini]=await Promise.all([
   client.from('projets').select('id,nom,pct,statut,debut,fin,maj,prochaine_etape,en_attente,liens,version,maj_version,maj_nom,maj_pct,maj_debut,maj_fin').order('pct',{ascending:false}),
   client.from('activite').select('*').order('quand',{ascending:false}).limit(1000),
   dashboardIA.docs(client),
   client.from('docs').select('data').eq('app','household').eq('coll','geminiTurns')
  ])
  if(projectsResult.error)throw projectsResult.error
  allProjects=projectsResult.data
  window.Historique?.set(activity.data)
  turns=(gemini.data||[]).map(row=>row.data).sort((a,b)=>b.at-a.at)
  filterProjects()
  checklist()
  conversations()
  await loadAssociations(client)
  $('date').textContent=new Date().toLocaleDateString('fr-CH',{weekday:'long',day:'numeric',month:'long'}).replace(/^./,c=>c.toUpperCase())
  if($('board').hidden){$('board').hidden=false;centerProject()}
  $('status').textContent=docs.error||activity.error||gemini.error?'Certaines données IA sont temporairement indisponibles.':''
  $('stamp').textContent='Actualisé à '+time(Date.now())
  await dashboardIA.refresh(docs.data,(activity.data||[]).slice(0,25),null,turns)
 }catch{
  $('status').textContent='Actualisation impossible. Vérifie ta connexion et réessaie.'
 }finally{busy=false;$('refresh').disabled=false}
}
$('refresh').onclick=()=>window.Micro?Micro.act($('refresh'),()=>load(),{icon:'dots',label:'Actualiser',busy:'Actualisation',done:'Mis à jour',error:'Pas de réseau',min:600}).catch(()=>{}):load()
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!$('modal').open&&!assist.open)load()})
load()
