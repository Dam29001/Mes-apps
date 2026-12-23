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
let busy=false
const shortNames={'Household · Linge':'Linge','Mes-apps · Supabase':'Supabase','Second cerveau Obsidian':'Obsidian','Core Memory Meals':'Recettes','Household · appli':'Household','Widget Android':'Widget','Nos courses · Lidl':'Lidl','Carnet voiture':'Voiture'}
let allProjects=[]
// Versions : projet fini = vert + bulle de version ; mise à jour en cours = orange avec son propre %.
const updating=p=>Boolean(p.maj_version)&&p.maj_pct!=null&&Number(p.maj_pct)<100
const released=p=>p.statut==='Terminé'||Number(p.pct)===100
const bubble=p=>updating(p)?'<em class="ver maj">'+esc(p.maj_version)+'</em>':released(p)?'<em class="ver">'+esc(p.version||'V1')+'</em>':''
const splitTasks=text=>String(text||'').split(' · ').map(t=>t.trim()).filter(Boolean)
const flag=t=>taskSheet.level(t)?'':PriorityFlag(t)
const byLevel=(a,b)=>taskSheet.level(a.t)-taskSheet.level(b.t)
// Toutes les tâches viennent de la table projets : même total ici, dans « À faire » et dans les priorités.
function checklist(){
 const all=key=>allProjects.flatMap(project=>splitTasks(project[key]).map(t=>({project,t}))).sort(byLevel)
 const queue=all('prochaine_etape')
 dashboardIA.rows('queue',queue.map(({project,t})=>'<div class="ia-row" data-kind="ia" data-item="'+esc(t)+'" data-pk="'+esc(project.id+'¦ia¦'+t)+'"><strong>'+flag(t)+esc(taskSheet.plain(t))+'</strong><small>'+esc([taskSheet.route(t),project.nom].join(' · '))+'</small></div>'),'Aucune tâche IA')
 dashboardIA.pending(queue.length>0)
}
function filterProjects(){
 // Page Projets (moi/pages/projets.js), puis les onglets À faire, Flux et Historique.
 projects=allProjects
 window.projetsPage?.render()
 window.aFaire?.render()
}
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
const pageIds=['threads']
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
let selectedTask,editing
let accountId,remoteLinks={},cloudAvailable=false
const linkIcon='<svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"><path d="M10 13a5 5 0 0 0 7 0l4-4a5 5 0 0 0-7-7l-2 2M14 11a5 5 0 0 0-7 0l-4 4a5 5 0 0 0 7 7l2-2" transform="translate(2.4 2.4) scale(.8)"/></svg>'
function assignment(task){return saved?.assigned?.[task]||''}
function assign(task,provider){
 if(assignment(task)===provider)return
 if(persist({...saved,assigned:{...saved.assigned,[task]:provider}})){
  checklist()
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
const askToast=$('askToast')
let toastTimer
function toast(text){
 askToast.textContent=text
 askToast.hidden=false
 clearTimeout(toastTimer)
 toastTimer=setTimeout(()=>askToast.hidden=true,2600)
}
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
$('dismissAI').onclick=()=>assist.close()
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

// doux : actualisation de fond (arrivée, retour sur la page). Si les projets n'ont pas changé, rien n'est redessiné.
let dernier=''
async function load(doux){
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
  const vu=JSON.stringify(projectsResult.data),pareil=doux===true&&vu===dernier&&!$('board').hidden
  await Memo.calme()
  dernier=vu
  if(!pareil)allProjects=projectsResult.data
  window.Historique?.set(activity.data)
  turns=(gemini.data||[]).map(row=>row.data).sort((a,b)=>b.at-a.at)
  if(!pareil){filterProjects();checklist()}
  conversations()
  $('date').textContent=new Date().toLocaleDateString('fr-CH',{weekday:'long',day:'numeric',month:'long'}).replace(/^./,c=>c.toUpperCase())
  $('board').hidden=false
  Memo.garder({projets:projectsResult.data})
  $('status').textContent=docs.error||activity.error||gemini.error?'Certaines données IA sont temporairement indisponibles.':''
  $('stamp').textContent='Actualisé à '+time(Date.now())
  await loadAssociations(client)
  await dashboardIA.refresh(docs.data,(activity.data||[]).slice(0,25),null,turns)
 }catch{
  $('status').textContent='Actualisation impossible. Vérifie ta connexion et réessaie.'
 }finally{busy=false;$('refresh').disabled=false}
}
$('refresh').onclick=()=>window.Micro?Micro.act($('refresh'),()=>load(),{icon:'dots',label:'Actualiser',busy:'Actualisation',done:'Mis à jour',error:'Pas de réseau',min:600}).catch(()=>{}):load()
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!$('modal').open&&!assist.open)load(true)})
// Derniers projets connus, dessinés avant le premier affichage (appelé en fin de page, quand tous les onglets sont prêts).
window.afficheMemoire=()=>{
 const d=Memo.lire();if(!d?.projets?.length||allProjects.length)return
 try{
  Memo.affiche=true;allProjects=d.projets;dernier=JSON.stringify(d.projets)
  filterProjects();checklist()
  $('date').textContent=new Date().toLocaleDateString('fr-CH',{weekday:'long',day:'numeric',month:'long'}).replace(/^./,c=>c.toUpperCase())
  $('status').textContent='';$('board').hidden=false
 }catch(e){console.warn('mémoire',e)}
}
load(true)
