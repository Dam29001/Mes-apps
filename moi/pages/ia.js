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
 // Même présentation que le tri des idées (Cockpit › Idées) : une ligne par élément, le détail au toucher. Styles : shared/ia.css
 const sections=[
  ['queue','À faire',true],
  ['jobs','Automatisations'],
  ['activity','Journal'],
  ['errors','Erreurs',true],
  ['scans','Scans',true],
  ['new','Nouveautés',true]
 ].filter(([,,privateOnly])=>personal||!privateOnly)
 const tabs=document.createElement('div')
 tabs.className='ia-tabs'
 tabs.setAttribute('role','tablist')
 tabs.setAttribute('aria-label','Activité IA')
 content.before(tabs)
 for(const [id,title] of sections){
  const tab=document.createElement('button')
  tab.type='button'
  tab.id='ia-tab-'+id
  tab.setAttribute('role','tab')
  tab.setAttribute('aria-controls','ia-panel-'+id)
  tab.innerHTML=title+'<span></span>'
  tab.onclick=()=>show(id)
  tabs.append(tab)
  const section=document.createElement('section')
  section.className='ia-section'
  section.id='ia-panel-'+id
  section.setAttribute('role','tabpanel')
  section.setAttribute('aria-labelledby',tab.id)
  const body=document.createElement('div')
  body.className='ia-items'
  body.id=id
  const more=document.createElement('button')
  more.type='button'
  more.className='ia-more'
  more.hidden=true
  more.setAttribute('aria-controls',id)
  section.append(body,more)
  content.append(section)
  elements[id]={section,body,more,tab}
 }
 function show(id){
  for(const key in elements){
   elements[key].section.hidden=key!==id
   elements[key].tab.setAttribute('aria-selected',String(key===id))
   elements[key].tab.tabIndex=key===id?0:-1
  }
  content.scrollTop=0
  const tab=elements[id].tab
  tabs.scrollLeft=tab.offsetLeft-(tabs.clientWidth-tab.offsetWidth)/2
 }
 tabs.onkeydown=event=>{
  const step={ArrowRight:1,ArrowLeft:-1}[event.key]
  if(!step)return
  const ids=Object.keys(elements),now=ids.findIndex(id=>elements[id].tab===document.activeElement)
  const next=ids[(now+step+ids.length)%ids.length]
  show(next)
  elements[next].tab.focus()
 }
 const count=(id,n,todo)=>{
  const badge=elements[id]?.tab.lastElementChild
  if(!badge)return
  badge.textContent=n||''
  badge.classList.toggle('todo',Boolean(todo))
 }
 // Une ligne qui s’ouvre : titre, une ligne d’infos, puis le détail.
 const opened=new Set()
 const line=(key,title,meta,detail)=>{
  const on=opened.has(key)
  return '<div class="ia-line'+(on?' open':'')+'" data-line="'+safe(key)+'"><button type="button" aria-expanded="'+on+'"><span><b>'+safe(title)+'</b><small>'+meta+'</small></span><i></i></button><div class="ia-more-in"><div>'+detail+'</div></div></div>'
 }
 const flip=(row,on)=>{
  on?opened.add(row.dataset.line):opened.delete(row.dataset.line)
  row.classList.toggle('open',on)
  row.firstElementChild.setAttribute('aria-expanded',String(on))
 }
 const syncAll=()=>{
  const all=elements.jobs.body.querySelector('.ia-all')
  if(all)all.setAttribute('aria-checked',String([...elements.jobs.body.querySelectorAll('.ia-line')].every(row=>row.classList.contains('open'))))
 }
 content.addEventListener('click',event=>{
  const all=event.target.closest('.ia-all')
  if(all){
   const on=all.getAttribute('aria-checked')!=='true'
   elements.jobs.body.querySelectorAll('.ia-line').forEach(row=>flip(row,on))
  }else{
   const button=event.target.closest('.ia-line>button')
   if(!button)return
   flip(button.parentElement,!button.parentElement.classList.contains('open'))
  }
  syncAll()
 })
 const AGENTS=['Claude','ChatGPT','Gemini','Grok']
 const GEMINI='data:image/svg+xml;base64,PHN2ZyBoZWlnaHQ9IjFlbSIgc3R5bGU9ImZsZXg6bm9uZTtsaW5lLWhlaWdodDoxIiB2aWV3Qm94PSIwIDAgMjQgMjQiIHdpZHRoPSIxZW0iIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHRpdGxlPkdlbWluaTwvdGl0bGU+PHBhdGggZD0iTTIwLjYxNiAxMC44MzVhMTQuMTQ3IDE0LjE0NyAwIDAxLTQuNDUtMy4wMDEgMTQuMTExIDE0LjExMSAwIDAxLTMuNjc4LTYuNDUyLjUwMy41MDMgMCAwMC0uOTc1IDAgMTQuMTM0IDE0LjEzNCAwIDAxLTMuNjc5IDYuNDUyIDE0LjE1NSAxNC4xNTUgMCAwMS00LjQ1IDMuMDAxYy0uNjUuMjgtMS4zMTguNTA1LTIuMDAyLjY3OGEuNTAyLjUwMiAwIDAwMCAuOTc1Yy42ODQuMTcyIDEuMzUuMzk3IDIuMDAyLjY3N2ExNC4xNDcgMTQuMTQ3IDAgMDE0LjQ1IDMuMDAxIDE0LjExMiAxNC4xMTIgMCAwMTMuNjc5IDYuNDUzLjUwMi41MDIgMCAwMC45NzUgMGMuMTcyLS42ODUuMzk3LTEuMzUxLjY3Ny0yLjAwM2ExNC4xNDUgMTQuMTQ1IDAgMDEzLjAwMS00LjQ1IDE0LjExMyAxNC4xMTMgMCAwMTYuNDUzLTMuNjc4LjUwMy41MDMgMCAwMDAtLjk3NSAxMy4yNDUgMTMuMjQ1IDAgMDEtMi4wMDMtLjY3OHoiIGZpbGw9IiMzMTg2RkYiPjwvcGF0aD48cGF0aCBkPSJNMjAuNjE2IDEwLjgzNWExNC4xNDcgMTQuMTQ3IDAgMDEtNC40NS0zLjAwMSAxNC4xMTEgMTQuMTExIDAgMDEtMy42NzgtNi40NTIuNTAzLjUwMyAwIDAwLS45NzUgMCAxNC4xMzQgMTQuMTM0IDAgMDEtMy42NzkgNi40NTIgMTQuMTU1IDE0LjE1NSAwIDAxLTQuNDUgMy4wMDFjLS42NS4yOC0xLjMxOC41MDUtMi4wMDIuNjc4YS41MDIuNTAyIDAgMDAwIC45NzVjLjY4NC4xNzIgMS4zNS4zOTcgMi4wMDIuNjc3YTE0LjE0NyAxNC4xNDcgMCAwMTQuNDUgMy4wMDEgMTQuMTEyIDE0LjExMiAwIDAxMy42NzkgNi40NTMuNTAyLjUwMiAwIDAwLjk3NSAwYy4xNzItLjY4NS4zOTctMS4zNTEuNjc3LTIuMDAzYTE0LjE0NSAxNC4xNDUgMCAwMTMuMDAxLTQuNDUgMTQuMTEzIDE0LjExMyAwIDAxNi40NTMtMy42NzguNTAzLjUwMyAwIDAwMC0uOTc1IDEzLjI0NSAxMy4yNDUgMCAwMS0yLjAwMy0uNjc4eiIgZmlsbD0idXJsKCNsb2JlLWljb25zLWdlbWluaS0wLV9SXzBfKSI+PC9wYXRoPjxwYXRoIGQ9Ik0yMC42MTYgMTAuODM1YTE0LjE0NyAxNC4xNDcgMCAwMS00LjQ1LTMuMDAxIDE0LjExMSAxNC4xMTEgMCAwMS0zLjY3OC02LjQ1Mi41MDMuNTAzIDAgMDAtLjk3NSAwIDE0LjEzNCAxNC4xMzQgMCAwMS0zLjY3OSA2LjQ1MiAxNC4xNTUgMTQuMTU1IDAgMDEtNC40NSAzLjAwMWMtLjY1LjI4LTEuMzE4LjUwNS0yLjAwMi42NzhhLjUwMi41MDIgMCAwMDAgLjk3NWMuNjg0LjE3MiAxLjM1LjM5NyAyLjAwMi42NzdhMTQuMTQ3IDE0LjE0NyAwIDAxNC40NSAzLjAwMSAxNC4xMTIgMTQuMTEyIDAgMDEzLjY3OSA2LjQ1My41MDIuNTAyIDAgMDAuOTc1IDBjLjE3Mi0uNjg1LjM5Ny0xLjM1MS42NzctMi4wMDNhMTQuMTQ1IDE0LjE0NSAwIDAxMy4wMDEtNC40NSAxNC4xMTMgMTQuMTEzIDAgMDE2LjQ1My0zLjY3OC41MDMuNTAzIDAgMDAwLS45NzUgMTMuMjQ1IDEzLjI0NSAwIDAxLTIuMDAzLS42Nzh6IiBmaWxsPSJ1cmwoI2xvYmUtaWNvbnMtZ2VtaW5pLTEtX1JfMF8pIj48L3BhdGg+PHBhdGggZD0iTTIwLjYxNiAxMC44MzVhMTQuMTQ3IDE0LjE0NyAwIDAxLTQuNDUtMy4wMDEgMTQuMTExIDE0LjExMSAwIDAxLTMuNjc4LTYuNDUyLjUwMy41MDMgMCAwMC0uOTc1IDAgMTQuMTM0IDE0LjEzNCAwIDAxLTMuNjc5IDYuNDUyIDE0LjE1NSAxNC4xNTUgMCAwMS00LjQ1IDMuMDAxYy0uNjUuMjgtMS4zMTguNTA1LTIuMDAyLjY3OGEuNTAyLjUwMiAwIDAwMCAuOTc1Yy42ODQuMTcyIDEuMzUuMzk3IDIuMDAyLjY3N2ExNC4xNDcgMTQuMTQ3IDAgMDE0LjQ1IDMuMDAxIDE0LjExMiAxNC4xMTIgMCAwMTMuNjc5IDYuNDUzLjUwMi41MDIgMCAwMC45NzUgMGMuMTcyLS42ODUuMzk3LTEuMzUxLjY3Ny0yLjAwM2ExNC4xNDUgMTQuMTQ1IDAgMDEzLjAwMS00LjQ1IDE0LjExMyAxNC4xMTMgMCAwMTYuNDUzLTMuNjc4LjUwMy41MDMgMCAwMDAtLjk3NSAxMy4yNDUgMTMuMjQ1IDAgMDEtMi4wMDMtLjY3OHoiIGZpbGw9InVybCgjbG9iZS1pY29ucy1nZW1pbmktMi1fUl8wXykiPjwvcGF0aD48ZGVmcz48bGluZWFyR3JhZGllbnQgZ3JhZGllbnRVbml0cz0idXNlclNwYWNlT25Vc2UiIGlkPSJsb2JlLWljb25zLWdlbWluaS0wLV9SXzBfIiB4MT0iNyIgeDI9IjExIiB5MT0iMTUuNSIgeTI9IjEyIj48c3RvcCBzdG9wLWNvbG9yPSIjMDhCOTYyIj48L3N0b3A+PHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjMDhCOTYyIiBzdG9wLW9wYWNpdHk9IjAiPjwvc3RvcD48L2xpbmVhckdyYWRpZW50PjxsaW5lYXJHcmFkaWVudCBncmFkaWVudFVuaXRzPSJ1c2VyU3BhY2VPblVzZSIgaWQ9ImxvYmUtaWNvbnMtZ2VtaW5pLTEtX1JfMF8iIHgxPSI4IiB4Mj0iMTEuNSIgeTE9IjUuNSIgeTI9IjExIj48c3RvcCBzdG9wLWNvbG9yPSIjRjk0NTQzIj48L3N0b3A+PHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjRjk0NTQzIiBzdG9wLW9wYWNpdHk9IjAiPjwvc3RvcD48L2xpbmVhckdyYWRpZW50PjxsaW5lYXJHcmFkaWVudCBncmFkaWVudFVuaXRzPSJ1c2VyU3BhY2VPblVzZSIgaWQ9ImxvYmUtaWNvbnMtZ2VtaW5pLTItX1JfMF8iIHgxPSIzLjUiIHgyPSIxNy41IiB5MT0iMTMuNSIgeTI9IjEyIj48c3RvcCBzdG9wLWNvbG9yPSIjRkFCQzEyIj48L3N0b3A+PHN0b3Agb2Zmc2V0PSIuNDYiIHN0b3AtY29sb3I9IiNGQUJDMTIiIHN0b3Atb3BhY2l0eT0iMCI+PC9zdG9wPjwvbGluZWFyR3JhZGllbnQ+PC9kZWZzPjwvc3ZnPg=='
 const logo=agent=>{
  const src=agent==='Gemini'?GEMINI:window.taskSheet?.LOGO[agent]
  return src?'<img alt="'+(agent==='Grok'?'Grok Bot':agent)+'" data-ai="'+agent+'" src="'+src+'">':''
 }
 // Qui : les logos des IA citées, sinon le nom.
 const by=name=>'<span>'+(AGENTS.filter(agent=>String(name||'').includes(agent)).map(logo).join('')||safe(name))+'</span>'
 const activity=elements.activity
 const filter=document.createElement('div')
 filter.className='ia-filter'
 filter.setAttribute('role','group')
 filter.setAttribute('aria-label','Filtrer le journal par IA')
 let agentShown=''
 function paintFilter(){
  filter.innerHTML=['',...AGENTS].map(agent=>'<button type="button" data-agent="'+agent+'" aria-pressed="'+(agent===agentShown)+'"'+(agent?' aria-label="'+agent+'"':'')+'>'+(agent?logo(agent)||agent:'Toutes')+'</button>').join('')
 }
 filter.onclick=event=>{
  const button=event.target.closest('button')
  if(!button)return
  agentShown=button.dataset.agent
  expanded.delete('activity')
  showJournal()
 }
 activity.body.before(filter)
 let entries=[]
 let journalUnavailable=false
 function rows(id,items,fallback,max=5){
  const item=elements[id]
  if(!item)return
  if(id==='queue')count(id,items.length)
  const paint=()=>{
   item.body.innerHTML=(expanded.has(id)?items:items.slice(0,max)).join('')||'<p class="muted">'+safe(fallback)+'</p>'
   item.more.hidden=items.length<=max
   item.more.textContent=expanded.has(id)?'Voir moins':items.length-max>1?'Voir les '+(items.length-max)+' autres':'Voir l’autre'
   item.more.setAttribute('aria-expanded',String(expanded.has(id)))
  }
  item.more.onclick=()=>{
   if(expanded.has(id))expanded.delete(id)
   else expanded.add(id)
   paint()
  }
  paint()
 }
 const dayName=value=>{
  const day=new Date(value),ago=Math.round((new Date().setHours(0,0,0,0)-new Date(day).setHours(0,0,0,0))/864e5)
  return ago===0?'Aujourd’hui':ago===1?'Hier':date(value)
 }
 function showJournal(){
  paintFilter()
  let last=''
  const visible=entries.filter(entry=>!agentShown||entry.agent.startsWith(agentShown))
  rows('activity',visible.map(entry=>{
   const day=dayName(entry.at),head=day===last?'':'<h3 class="ia-group">'+safe(day)+'</h3>'
   last=day
   return head+line('journal¦'+entry.at+'¦'+entry.title,entry.title,by(entry.agent),'<p class="ia-role">'+safe(entry.body||'Pas de détail.')+'</p>')
  }),journalUnavailable?'Journal indisponible pour le moment.':'Aucune activité pour ce filtre.',12)
 }
 const open=(section)=>{
  if(!dialog.open)dialog.showModal()
  if(elements[section])show(section)
  content.scrollTop=0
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
  // Trois groupes : ce qui attend quelque chose d’abord, puis ce qui tourne seul, puis ce qui se lance à la main.
  const GROUPS=['À régler','En marche','À la demande']
  const group=(job,state)=>!/^(ok|terminé)/i.test(state)&&/aucun|jamais|non activée|manquant|partiel|attente|attendu/i.test(state)?0:/demande|changement|jours/i.test(job.quand||'')?2:1
  // État court : le début de « etat », sans date ; le texte entier reste dans le détail.
  const capital=text=>text?text[0].toUpperCase()+text.slice(1):''
  const brief=state=>{
   if(/attendu/i.test(state))return 'Test attendu'
   const text=state.split(/[:,(·]/)[0].replace(/\b\d{1,2}\.\d{1,2}(\.\d{2,4})?/g,'').trim()
   return capital(text)||'À vérifier'
  }
  // Le reste de « etat », sans répéter l’état court ; « ; » sépare deux lignes.
  const rest=(state,short)=>{
   const after=state.match(/^[^:]{2,40} : (.+)$/s)
   return after?after[1]:state.toLowerCase()===short.toLowerCase()?'':state
  }
  const part=(title,text,tone,who='')=>text?'<div class="ia-part '+tone+'"><h4>'+title+(who?'<em>'+who+'</em>':'')+'</h4>'+text.split(/ ?; /).map(item=>'<p>'+safe(capital(item))+'</p>').join('')+'</div>':''
  function showJobs(run){
   const items=jobs.map(job=>{
    let last=job.derniere_execution
    let state=job.etat||'À vérifier'
    if(job.id==='keepalive'&&run){
     last=run.updated_at||run.created_at
     state=run.conclusion==='success'?'OK':run.conclusion?'À vérifier':'En cours'
    }
    if(job.id==='synchro-agenda'&&familyCalendar){
     last=familyCalendar.updated_at
     // Des données récentes ne prouvent pas que la synchro tourne : un état « à régler » reste affiché.
     if(group(job,state))state=Date.now()-Date.parse(last)>172800000?'À vérifier':'OK'
    }
    return {job,last,state,kind:group(job,state)}
   }).sort((a,b)=>a.kind-b.kind)
   count('jobs',items.filter(item=>item.kind===0).length,true)
   const list=items.map(({job,last,state,kind},i)=>{
    const head=i&&items[i-1].kind===kind?'':'<h3 class="ia-group">'+GROUPS[kind]+'</h3>'
    const short=brief(state)
    const meta='<span class="'+(kind===0?'todo':/^(ok|terminé|contrôle)/i.test(short)?'ok':'')+'">'+safe(short)+'</span>'+by(job.par)
    // Détail : ce que ça fait, puis où ça en est (ou le résultat), puis qui agit ensuite.
    const next=String(job.suite||'').match(/^([^:]{2,20}?) ?: (.+)$/s)
    const detail=(job.fait?'<p class="ia-role">'+safe(job.fait)+'</p>':'')
     +part(kind===0?'Où ça en est':'Résultat',rest(state,short),'')
     +(next?part('Ensuite',next[2],/^à toi$/i.test(next[1])?'todo':'',/^à toi$/i.test(next[1])?'À toi':logo(next[1])+safe(next[1])):'')
    const when=[job.quand,last?'dernière fois le '+date(last).replace(' '+new Date().getFullYear(),''):''].filter(Boolean).join(' · ')
    const proof=/^https:\/\//.test(job.preuve||'')?'<a href="'+safe(job.preuve)+'" target="_blank" rel="noreferrer">Voir la preuve</a>':''
    return head+line('job¦'+job.id,job.nom,meta,detail+'<div class="ia-when"><span>'+safe(capital(when))+'</span>'+proof+'</div>')
   })
   if(list.length)list[0]='<button type="button" class="ia-all" role="switch" aria-checked="false">Tout agrandir<i></i></button>'+list[0]
   rows('jobs',list,fallback,99)
   syncAll()
  }
  showJobs()
  rows('scans',current('scans').map(scan=>block(scan.type,scan.va,[scan.reponse,scan.dernier?'Dernier scan '+date(scan.dernier):'Date inconnue'].filter(Boolean).join(' · '))),fallback)
  count('errors',current('erreurs').length)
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
     return tag?[{agent:tag[1]+' · GitHub',title:commit.message.split('\n')[0],body:commit.message.split('\n').slice(1).filter(row=>!/^(IA|Page|Co-authored-by|Claude-Session):/i.test(row)).join('\n').trim(),at:commit.author.date}]:[]
    })
    entries=[...byAI,...fromDb,...conversations].sort((a,b)=>new Date(b.at)-new Date(a.at))
    journalUnavailable=false
   }).catch(()=>{journalUnavailable=true}).finally(showJournal)
  ])
 }

 show(personal?'queue':'jobs')
 return {docs,open,rows,pending,refresh,get entries(){return entries}}
})()
