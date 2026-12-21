// Tâches de code : fiches de public.docs (app = 'ia', coll = 'claude_briefs'), lues en direct.
// Rendu uniquement avec createElement/textContent : aucune donnée Supabase ne passe par innerHTML.
const claudeQueue=(()=>{
 const dialog=document.getElementById('claudePanel')
 const trigger=document.getElementById('claudeOpen')
 const counter=document.getElementById('claudeCount')
 const list=document.getElementById('claudeList')
 const note=document.getElementById('claudeStatus')
 const tabs=[...dialog.querySelectorAll('[data-filter]')]
 const groups={pret:['pret'],a_briefer:['a_briefer'],fini:['envoye'],termine:['termine']}
 const labels={pret:'Prêt',a_briefer:'À briefer',envoye:'Envoyé à Claude',termine:'Terminé'}
 let briefs=[],filter='pret',loading=null
 const el=(tag,cls,text)=>{
  const node=document.createElement(tag)
  if(cls)node.className=cls
  if(text!=null)node.textContent=String(text)
  return node
 }
 const button=(text,cls,action)=>{
  const node=el('button',cls,text)
  node.type='button'
  node.onclick=action
  return node
 }
 const day=value=>{
  const date=new Date(String(value||'')+'T12:00:00')
  return Number.isFinite(+date)?date.toLocaleDateString('fr-CH',{day:'numeric',month:'short'}):''
 }
 const ready=brief=>brief.statut==='pret'&&String(brief.prompt||'').trim()!==''
 const say=(text,card)=>{
  const target=card?.querySelector('.cq-note')||note
  target.textContent=text
  clearTimeout(target.timer)
  if(text)target.timer=setTimeout(()=>{target.textContent=''},4000)
 }

 async function copy(text){
  try{await navigator.clipboard.writeText(text);return true}catch{}
  const area=el('textarea')
  area.value=text
  area.setAttribute('readonly','')
  area.style.cssText='position:fixed;opacity:0;top:0;left:0'
  dialog.append(area)
  area.select()
  let done=false
  try{done=document.execCommand('copy')}catch{}
  area.remove()
  return done
 }
 function manual(card,text){
  if(card.querySelector('.cq-manual'))return
  const area=el('textarea','cq-manual')
  area.value=text
  area.rows=6
  area.readOnly=true
  area.setAttribute('aria-label','Prompt à copier')
  card.append(area)
  area.focus()
  area.select()
 }

 async function load(){
  if(loading)return loading
  loading=(async()=>{
   try{
    const client=await maClient()
    const result=await client.from('docs').select('id,data').eq('app','ia').eq('coll','claude_briefs')
    if(result.error)throw result.error
    briefs=result.data.map(row=>({...row.data,id:row.id})).sort((a,b)=>(+a.ordre||999)-(+b.ordre||999))
    say('')
   }catch{
    if(!briefs.length)say('Fiches indisponibles pour le moment. Vérifie ta connexion.')
    else say('Connexion perdue : affichage de la dernière liste chargée.')
   }finally{loading=null}
   paint()
  })()
  return loading
 }

 async function setStatus(brief,statut,card){
  const before=brief.statut
  const buttons=card.querySelectorAll('button')
  buttons.forEach(b=>{b.disabled=true})
  try{
   const client=await maClient()
   const current=await client.from('docs').select('data').eq('app','ia').eq('coll','claude_briefs').eq('id',brief.id).single()
   if(current.error)throw current.error
   const data={...current.data.data,statut}
   const saved=await client.from('docs').update({data,updated_at:new Date().toISOString()}).eq('app','ia').eq('coll','claude_briefs').eq('id',brief.id).select('id')
   if(saved.error||!saved.data?.length)throw saved.error||Error('Aucune ligne modifiée')
   Object.assign(brief,data)
   say('« '+(brief.titre||brief.id)+' » : '+labels[statut]+'.')
   paint()
  }catch{
   brief.statut=before
   buttons.forEach(b=>{b.disabled=false})
   say('Pas enregistré (réseau ou droits). Réessaie.',card)
  }
 }

 const sending=new Set()
 async function sendBrief(brief,item,launch,prompt){
  if(sending.has(brief.id))return
  sending.add(brief.id)
  try{
   if(await window.taskSheet?.runClaude(prompt,true)){
    launch.textContent='Envoi confirmé'
    await setStatus(brief,'envoye',item)
    if(brief.statut!=='envoye'){
     launch.disabled=true
     say('Claude a reçu la tâche. Mets son statut à jour manuellement.',item)
    }
   }else{
    launch.disabled=false
    launch.textContent='Réessayer'
    say('Envoi non confirmé. Vérifie Claude avant de réessayer ou de copier.',item)
    if(!item.isConnected)say('Envoi non confirmé. Vérifie Claude avant de réessayer.')
   }
  }finally{sending.delete(brief.id);if(!item.isConnected)paint()}
 }
 function card(brief){
  const item=el('article','cq-card')
  const head=el('div','cq-head')
  head.append(el('strong','cq-title',brief.titre||brief.id))
  head.append(el('span','tag cq-state cq-'+(brief.statut||'x'),labels[brief.statut]||brief.statut||'?'))
  item.append(head)
  const meta=[brief.projet,brief.echeance?'Échéance '+day(brief.echeance):''].filter(Boolean).join(' · ')
  if(meta)item.append(el('small','cq-meta',meta))
  const steps=Array.isArray(brief.checklist)?brief.checklist.filter(Boolean):[]
  const details=el('details','cq-check')
  details.append(el('summary',null,'Brief'+(steps.length?' · '+steps.length+(steps.length===1?' étape':' étapes'):'')))
  if(brief.resume)details.append(el('p','cq-summary',brief.resume))
  if(steps.length){
   const ol=el('ol')
   for(const step of steps)ol.append(el('li',null,typeof step==='string'?step:step.texte||step.text||JSON.stringify(step)))
   details.append(ol)
  }
  if(brief.branche){
   const branch=el('small','cq-branch')
   branch.append('Branche ',el('code',null,brief.branche))
   details.append(branch)
  }
  if(brief.prompt){
   const full=el('details','cq-prompt')
   full.append(el('summary',null,'Consigne complète'),el('p',null,brief.prompt))
   details.append(full)
  }
  if(details.children.length>1)item.append(details)
  else item.append(el('p','cq-summary','Brief à préparer'))
  const actions=el('div','cq-actions')
  if(ready(brief)){
   const prompt=String(brief.prompt)
   actions.append(button('Copier','light',async()=>{
    if(await copy(prompt))say('Prompt copié.',item)
    else{say('Copie bloquée : sélectionne le texte ci-dessous.',item);manual(item,prompt)}
   }))
   const launch=button('Lancer avec Claude','light cq-claude',()=>{
    if(!confirm('Envoyer cette tâche à Claude Code ?\n\n'+(brief.titre||brief.id)))return
    launch.disabled=true
    launch.textContent='Envoi…'
    sendBrief(brief,item,launch,prompt)
   })
   launch.disabled=sending.has(brief.id)
   actions.prepend(launch)
  }
  const status=el('details','cq-status-edit')
  status.append(el('summary',null,'Changer le statut'))
  if(brief.statut==='pret')status.append(button('Envoyé à Claude','cq-quiet',()=>setStatus(brief,'envoye',item)))
  if(brief.statut==='pret'||brief.statut==='envoye')status.append(button('Terminé','cq-quiet',()=>setStatus(brief,'termine',item)))
  if(brief.statut==='envoye'||brief.statut==='termine')status.append(button('Remettre prêt','cq-quiet',()=>setStatus(brief,'pret',item)))
  if(actions.children.length)item.append(actions)
  if(status.children.length>1)item.append(status)
  item.append(el('p','cq-note'))
  item.lastChild.setAttribute('role','status')
  return item
 }

 function paint(){
  const count=status=>briefs.filter(b=>groups[status].includes(b.statut)).length
  const readyCount=briefs.filter(ready).length
  counter.textContent=readyCount||''
  counter.hidden=!readyCount
  trigger.setAttribute('aria-label','Tâches de code'+(readyCount?', '+readyCount+' prêtes':''))
  for(const tab of tabs){
   tab.setAttribute('aria-pressed',String(tab.dataset.filter===filter))
   tab.querySelector('span').textContent=count(tab.dataset.filter)
  }
  const shown=briefs.filter(b=>groups[filter].includes(b.statut))
  list.replaceChildren(...shown.map(card))
  if(!shown.length&&!loading)list.append(el('p','muted cq-empty',briefs.length?'Rien dans cette liste.':'Aucune fiche chargée.'))
 }

 for(const tab of tabs)tab.onclick=()=>{filter=tab.dataset.filter;paint();list.scrollTop=0}
 trigger.onclick=()=>{
  if(!dialog.open)dialog.showModal()
  paint()
  load()
 }
 document.getElementById('claudeClose').onclick=()=>dialog.close()
 dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()})
 document.getElementById('refresh')?.addEventListener('click',()=>load())
 load()
 return {load,get briefs(){return briefs}}
})()
