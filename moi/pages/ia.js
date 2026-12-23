const dashboardIA=(()=>{
 const dialog=document.getElementById('iaPanel')
 const trigger=document.getElementById('iaOpen')
 const content=document.getElementById('iaSections')
 const personal=document.documentElement.dataset.app==='moi'
 const elements={}
 const expanded=new Set()
 const fmt=value=>new Intl.DateTimeFormat('fr-CH',{day:'numeric',month:'short',year:'numeric'}).format(new Date(value))
 const date=value=>value&&Number.isFinite(+new Date(value))?fmt(value):''
 const safe=value=>String(value??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
 const block=(title,description,meta)=>'<div class="ia-row"><strong>'+safe(title)+'</strong><p>'+safe(description)+'</p>'+(meta?'<small>'+safe(meta)+'</small>':'')+'</div>'
 const sections=[
  ['queue','À faire par l’IA',true],
  ['jobs','Automatisations'],
  ['activity','Ce que les IA ont fait'],
  ['scans','Scans IA',true],
  ['errors','Erreurs ouvertes et à trancher',true],
  ['new','Récemment ajouté par les IA',true]
 ]
 for(const [id,title,privateOnly] of sections){
  if(privateOnly&&!personal)continue
  const section=document.createElement('details')
  section.className='ia-section'
  section.open=id===(personal?'queue':'jobs')
  const heading=document.createElement('summary')
  heading.textContent=title
  heading.id='ia-heading-'+id
  const body=document.createElement('div')
  body.className='ia-items'
  body.id=id
  const more=document.createElement('button')
  more.type='button'
  more.className='light ia-more'
  more.hidden=true
  more.setAttribute('aria-controls',id)
  section.append(heading,body,more)
  content.append(section)
  elements[id]={section,body,more}
 }
 const activity=elements.activity
 const filter=document.createElement('select')
 filter.setAttribute('aria-label','Filtrer le journal par IA')
 for(const [value,label] of [['','Toutes les IA'],['Claude','Claude'],['ChatGPT','ChatGPT'],['Gemini','Gemini'],['Grok','Grok']]){
  filter.add(new Option(label,value))
 }
 activity.body.before(filter)
 let entries=[]
 let journalUnavailable=false
 filter.onchange=()=>{expanded.delete('activity');showJournal()}
 function rows(id,items,fallback){
  const item=elements[id]
  if(!item)return
  const paint=()=>{
   item.body.innerHTML=(expanded.has(id)?items:items.slice(0,5)).join('')||'<p class="muted">'+safe(fallback)+'</p>'
   item.more.hidden=items.length<=5
   item.more.textContent=expanded.has(id)?'Voir moins':'Voir les '+(items.length-5)+' autres'
   item.more.setAttribute('aria-expanded',String(expanded.has(id)))
  }
  item.more.onclick=()=>{
   if(expanded.has(id))expanded.delete(id)
   else expanded.add(id)
   paint()
  }
  paint()
 }
 function showJournal(){
  const visible=entries.filter(entry=>!filter.value||entry.agent.startsWith(filter.value))
  rows('activity',visible.map(entry=>'<details class="ia-entry"><summary><strong>'+safe(entry.title)+'</strong><small>'+safe([entry.agent,date(entry.at)].filter(Boolean).join(' · '))+'</small></summary><p>'+safe(entry.body)+'</p></details>'),
   journalUnavailable?'Journal indisponible pour le moment.':'Aucune activité pour ce filtre.')
 }
 const open=(section)=>{
  if(!dialog.open)dialog.showModal()
  content.scrollTop=0
  if(elements[section]){
   elements[section].section.open=true
   elements[section].section.scrollIntoView({block:'start'})
  }
 }
 trigger.onclick=()=>open()
 document.getElementById('iaClose').onclick=()=>dialog.close()
 const pending=on=>{document.getElementById('iaPending').hidden=!on}
 const github=async path=>{
  const response=await fetch('https://api.github.com/repos/Dam29001/Mes-apps/'+path,{credentials:'omit',signal:AbortSignal.timeout(8000)})
  if(!response.ok)throw Error('GitHub indisponible')
  return response.json()
 }
 const collections=personal?['automatisations','automatisations_perso','scans','erreurs','nouveautes']:['automatisations','courses']
 const docs=client=>client.from('docs').select('coll,id,data,updated_at').eq('app','ia').in('coll',collections)
 async function refresh(documents,log=[],familyCalendar=null,turns=[]){
  const local=documents||[]
  const current=coll=>local.filter(row=>row.coll===coll).map(row=>({id:row.id,...row.data}))
  const fallback=documents?'Aucun élément disponible.':'Données Supabase indisponibles.'
  const jobs=personal?[...current('automatisations_perso'),...current('automatisations')]:current('automatisations')
  // Une automatisation « tourne » seulement si une exécution existe ; sinon c’est un rappel ou un projet.
  const GROUPS=['Planifiées','À la demande et rappels','Ne tournent pas']
  const group=job=>/aucun|jamais|non activée|manquant/i.test(job.etat||'')?2:/demande|changement|jours/i.test(job.quand||'')?1:0
  jobs.sort((a,b)=>group(a)-group(b))
  function showJobs(run){
   rows('jobs',jobs.map((job,i)=>{
    let last=job.derniere_execution
    let state=job.etat||'À vérifier'
    if(job.id==='keepalive'&&run){
     last=run.updated_at||run.created_at
     state=run.conclusion==='success'?'OK':run.conclusion?'À vérifier':'En cours'
    }
    if(job.id==='synchro-agenda'&&familyCalendar){
     last=familyCalendar.updated_at
     state=Date.now()-Date.parse(last)>172800000?'À vérifier':'OK'
    }
    const head=i&&group(jobs[i-1])===group(job)?'':'<h3 class="ia-group">'+GROUPS[group(job)]+'</h3>'
    return head+block(job.nom,job.fait,[job.quand,job.par,state,date(last)].filter(Boolean).join(' · '))
   }),fallback)
  }
  showJobs()
  rows('scans',current('scans').map(scan=>block(scan.type,scan.va,[scan.reponse,scan.dernier?'Dernier scan '+date(scan.dernier):'Date inconnue'].filter(Boolean).join(' · '))),fallback)
  rows('errors',current('erreurs').map(issue=>block(issue.sujet,issue.texte,issue.depuis?'Depuis le '+date(issue.depuis):'')),fallback)
  rows('new',current('nouveautes').sort((a,b)=>String(b.date).localeCompare(String(a.date))).map(item=>block(item.titre,'',[item.par,date(item.date)].filter(Boolean).join(' · '))),fallback)
  const fromDb=log.map(row=>({agent:String(row.agent||'').replace(/^Codex/i,'ChatGPT'),title:row.titre,body:row.detail,at:row.quand}))
  const conversations=turns.map(turn=>({agent:'Gemini · Household',title:turn.q,body:turn.answer,at:turn.at}))
  entries=[...fromDb,...conversations].sort((a,b)=>new Date(b.at)-new Date(a.at))
  showJournal()
  await Promise.allSettled([
   github('actions/workflows/keepalive.yml/runs?per_page=1').then(r=>showJobs(r.workflow_runs[0])),
   github('commits?per_page=60').then(commits=>{
    const byAI=commits.flatMap(({commit})=>{
     const tag=commit.message.match(/^IA:[ \t]*(Claude|ChatGPT|Gemini|Grok)\b/im)
     return tag?[{agent:tag[1]+' · GitHub',title:commit.message.split('\n')[0],body:commit.message,at:commit.author.date}]:[]
    })
    entries=[...byAI,...fromDb,...conversations].sort((a,b)=>new Date(b.at)-new Date(a.at))
    journalUnavailable=false
   }).catch(()=>{journalUnavailable=true}).finally(showJournal)
  ])
 }
 return {docs,open,rows,pending,refresh,get entries(){return entries}}
})()
