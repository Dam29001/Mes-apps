const $=id=>document.getElementById(id)
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
const dateOf=v=>new Date(typeof v==='string' && v.length===10?v+'T12:00:00':v)
const day=v=>dateOf(v).toLocaleDateString('sv-SE')
const short=v=>dateOf(v).toLocaleDateString('fr-CH',{day:'numeric',month:'short'})
const time=v=>dateOf(v).toLocaleTimeString('fr-CH',{hour:'2-digit',minute:'2-digit'})
const empty=s=>'<p class="muted">'+esc(s)+'</p>'
const label=(name,note)=>'<div class="grow"><b>'+esc(name)+'</b><small>'+esc(note)+'</small></div>'
const external=' target="_blank" rel="noreferrer"'
let chosen=new Date(), events=[], busy=false
const enlarge=$('enlarge')
function setReadingView(large){
 $('board').classList.toggle('large',large)
 enlarge.textContent=large?'Vue tablette':'Agrandir'
 enlarge.setAttribute('aria-pressed',String(large))
}
try{setReadingView(localStorage.getItem('dashboard-reading:'+document.documentElement.dataset.app)==='true')}catch{}
enlarge.onclick=()=>{
 const large=!$('board').classList.contains('large')
 const update=()=>setReadingView(large)
 if(document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches){
   document.startViewTransition(update)
 }else update()
 try{localStorage.setItem('dashboard-reading:'+document.documentElement.dataset.app,String(large))}catch{}
}
const portrait=matchMedia('(max-width:680px)')
function placeDetails(){
 const days=$('days'), details=$('selected')
 const active=days.querySelector('[aria-pressed="true"]')
 if(!active||!portrait.matches){
   days.after(details)
   return
 }
 const cells=[...days.querySelectorAll('button')], i=cells.indexOf(active)
 cells[Math.min(cells.length-1,i-i%7+6)].after(details)
}
portrait.addEventListener('change',placeDetails)
$('fullTitles').onchange=()=>{daysMode($('fullTitles').checked);calendar()}
function daysMode(full){
 $('days').classList.toggle('full',full)
 try{localStorage.setItem('dashboard-full-titles',String(full))}catch{}
}
try{
 $('fullTitles').checked=localStorage.getItem('dashboard-full-titles')!=='false'
 $('days').classList.toggle('full',$('fullTitles').checked)
}catch{}
// Calendrier du mois : semaines complètes, périodes en barres continues, rendez-vous en pastilles
const spanKind=e=>/piquet|on[- ]?call/i.test(e.title)?'piq':/pension|daycare|day care|hundepension/i.test(e.title)?'dog':/voyage|trip|travel|allemagne/i.test(e.title)?'trip':/vacances|holiday|vacation|congé|ferien/i.test(e.title)?'hol':'other'
function calendar(){
 const year=chosen.getFullYear(), month=chosen.getMonth(), todayKey=day(Date.now()), pick=day(chosen)
 $('month').innerHTML=chosen.toLocaleDateString('fr-CH',{month:'long'}).replace(/^./,c=>c.toUpperCase())+' <span>'+year+'</span>'
 const first=new Date(year,month,1), offset=(first.getDay()+6)%7, last=new Date(year,month+1,0).getDate()
 const total=Math.ceil((offset+last)/7)*7, keys=Array.from({length:total},(_,i)=>day(new Date(year,month,1-offset+i)))
 const isSpan=e=>e.end>e.start
 const full=$('days').classList.contains('full'), max=full?4:2, mm=String(month+1).padStart(2,'0')
 let grid=['Lun','Mar','Mer','Jeu','Ven','Sam','Dim'].map((d,i)=>'<span class="'+(i>4?'we':'')+'">'+d+'</span>').join('')
 for(let w=0;w<total;w+=7){
  const week=keys.slice(w,w+7)
  const spans=events.filter(e=>isSpan(e)&&e.start<=week[6]&&e.end>=week[0]).sort((a,b)=>a.start.localeCompare(b.start)||b.end.localeCompare(a.end))
  week.forEach((d,k)=>{
   const out=d.slice(5,7)!==mm
   const marks=events.filter(e=>e.start<=d&&e.end>=d)
   const bars=spans.map(e=>{
    if(e.start>d||e.end<d)return '<i class="slot"></i>'
    const st=e.start===d, en=e.end===d
    return '<i class="slot"><b class="bar k-'+spanKind(e)+(st?' st':'')+(en?' en':'')+'">'+(st||k===0?'<em>'+esc(e.title)+'</em>':'')+'</b></i>'
   }).join('')
   const singles=marks.filter(e=>!isSpan(e))
   const chips=singles.slice(0,max).map(e=>{
    const cls=e.source==='Fin prévue'?' project-date':e.source==='Tâche'?' task':''
    return '<span class="entry'+cls+'">'+(e.hour?'<time>'+esc(e.hour)+'</time>':'')+'<span class="subject">'+(e.source==='Tâche'?'✓ ':'')+esc(e.title)+'</span></span>'
   }).join('')
   const more=singles.length>max?'<span class="more">+'+(singles.length-max)+'</span>':''
   grid+='<button data-day="'+d+'" style="z-index:'+(9-k)+'" aria-label="'+d+' · '+esc(marks.map(e=>[e.hour,e.title].filter(Boolean).join(' ')).join(', ')||'Aucun événement')+'" aria-pressed="'+(d===pick)+'" class="'+[d===todayKey&&'today',out&&'out',k>4&&'we',k===0&&'mo',k===6&&'su',d<todayKey&&'past',marks.length&&'marked'].filter(Boolean).join(' ')+'"><u>'+(+d.slice(8))+'</u>'+bars+chips+more+'</button>'
  })
 }
 $('days').after($('selected'))
 $('days').innerHTML=grid
 const selected=events.filter(e=>e.start<=pick&&e.end>=pick)
 const heading=chosen.toLocaleDateString('fr-CH',{weekday:'long',day:'numeric',month:'long'})
 $('selected').innerHTML='<b>'+heading+'</b>'+(selected.map(eventRow).join('')||empty('Aucun événement dans la copie de l’agenda pour cette journée.'))
 placeDetails()
}
function eventRow(e){
 const period=e.end!==e.start?short(e.start)+' au '+short(e.end):short(e.start)
 const hours=[e.hour,e.until].filter(Boolean).join(' à ')||(['Famille','Personnel'].includes(e.source)?'Toute la journée':'')
 return '<a class="row" href="'+e.href+'"><span class="eventDate">'+period+'</span>'+label(e.title,[hours,e.source,e.place].filter(Boolean).join(' · '))+'</a>'
}
$('days').onclick=e=>{const button=e.target.closest('[data-day]');if(button){chosen=dateOf(button.dataset.day);calendar()}}
$('today').onclick=()=>{chosen=new Date();calendar()}
for(const [id,delta] of [['prev',-1],['next',1]]) $(id).onclick=()=>{
 chosen=new Date(chosen.getFullYear(),chosen.getMonth()+delta,1)
 calendar()
}
const pageIds=['calendar','upcoming','tasks','courses']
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

function showShopping(documents){
 const items=(documents||[]).filter(doc=>doc.coll==='courses')
 const budget=items.find(doc=>doc.id==='budget')?.data
 const tickets=items.filter(doc=>doc.id==='dernier-ticket'||doc.id.startsWith('ticket-')).map(doc=>doc.data).filter(item=>Number.isFinite(item.total)&&item.date)
 const unique=[...new Map(tickets.map(ticket=>[ticket.ticket_id||[ticket.date,ticket.magasin,ticket.total].join('|'),ticket])).values()]
 unique.sort((a,b)=>b.date.localeCompare(a.date))
 const month=day(Date.now()).slice(0,7)
 const current=items.find(doc=>doc.id==='mois-'+month)?.data
 const spent=current?.total
 const amount=new Intl.NumberFormat('fr-CH',{style:'currency',currency:'CHF',maximumFractionDigits:2})
 const budgetValue=budget?.budget_mois_avec_non_alim??budget?.budget_mois
 const total=Number.isFinite(spent)?amount.format(spent):'Total non renseigné'
 const latest=unique[0]
 $('shopping').innerHTML=label(total,Number.isFinite(budgetValue)?'Budget mensuel · '+amount.format(budgetValue):'Budget non renseigné')+
   (latest?'<div class="row shopping-ticket">'+label('Dernier ticket · '+amount.format(latest.total),[latest.magasin,short(latest.date)].join(' · '))+'</div>':empty('Aucun ticket disponible'))
}

// Aperçu du Linge (lecture seule) : tournées en cours seulement.
const LINEN={d_dj:['Draps D + J','#c9b6ff'],bip:['Bavoirs M','#ffafcf'],dj:['Vêtements D + J','#99dfaa'],d_amis:['Draps amis','#c9b6ff'],towels:['Serviettes','#95cef9'],blanc:['Blanc','#e8e6dc'],maleo:['Vêtements M','#ffafcf'],d_maleo:['Draps M','#c9b6ff'],serv:['Sac piscine','#95cef9'],sdj:['Sous-vêtements','#99dfaa']}
const LINEN_STAGES=[['laver','À laver'],['machine','Machine'],['secher','Sèche-linge'],['etendre','Étendoir'],['ranger','À ranger']]
function showLinen(doc){
 const d=doc?.data
 if(!d){$('linen').innerHTML=empty('Linge indisponible');return}
 const chip=k=>'<span class="lchip" style="--c:'+(LINEN[k]?.[1]||'#ddd')+'">'+esc(LINEN[k]?.[0]||k)+'</span>'
 const loads=(d.loads||[]).filter(l=>LINEN[l.k])
 const stages=LINEN_STAGES.map(([st,name])=>{
  const here=loads.filter(l=>l.st===st)
  return here.length?'<div class="row lstage"><b>'+name+'</b><span>'+here.map(l=>chip(l.k)).join('')+'</span></div>':''
 }).join('')
 $('linen').innerHTML=stages||'<p class="muted">Aucune tournée en cours</p>'
}

function populateFamily(docs){
 const today=day(Date.now()),limit=new Date()
 limit.setDate(limit.getDate()+90)
 const family=docs.find(doc=>doc.app==='household'&&doc.coll==='calendar'&&doc.id==='family')
 const tasks=[]
 events=[]
 for(const event of family?.data?.events||[]){
  const start=event.start?.dateTime||event.start?.date
  if(!start||event.status==='cancelled')continue
  const end=dateOf(event.end?.dateTime||event.end?.date||start)
  if(event.end?.date)end.setDate(end.getDate()-1)
  else if(event.end?.dateTime)end.setMilliseconds(end.getMilliseconds()-1)
  events.push({title:event.summary||'Sans titre',start:day(start),end:day(end)<day(start)?day(start):day(end),hour:event.start.dateTime?time(start):'',until:event.end?.dateTime?time(event.end.dateTime):'',place:event.location,source:'Famille',href:'household/'})
 }
 for(const {app,coll,data:task} of docs){
  if(coll!=='tasks')continue
  if(app==='household'&&!task.done)tasks.push([task.t||task.title,'Household'+(task.due?' · '+short(task.due):''),'household/'])
  if(app==='carnet'&&!task.fait)tasks.push([task.texte,'Carnet voiture','carnet/'])
 }
 events.sort((a,b)=>(a.start+a.hour).localeCompare(b.start+b.hour))
 calendar()
 $('events').innerHTML=events.filter(e=>e.end>=today&&e.start<=day(limit)).map(eventRow).join('')||empty('Aucun événement sur 90 jours')
 $('sync').textContent=family?'Agenda Family · '+short(family.updated_at):'Agenda Family indisponible'
 $('count').textContent=tasks.length
 $('todo').innerHTML=tasks.map(([title,note,href])=>'<a class="row" href="'+href+'"><span class="dot"></span>'+label(title,note)+'↗</a>').join('')||empty('Aucune tâche ouverte')
 return family
}

async function load(){
 if(busy)return
 busy=true
 $('refresh').disabled=true
 try{
  const client=await maClient()
  if(!window.watchingSession){
   window.watchingSession=true
   client.auth.onAuthStateChange((event)=>{if(event==='SIGNED_OUT')location.reload()})
  }
  const [calendarResult,taskResult,linenResult,ia,access]=await Promise.all([
   client.from('docs').select('app,coll,id,data,updated_at').eq('app','household').eq('coll','calendar').eq('id','family'),
   client.from('docs').select('app,coll,id,data').in('app',['household','carnet']).eq('coll','tasks'),
   client.from('docs').select('data').eq('app','household').eq('coll','linge').eq('id','etat').maybeSingle(),
   dashboardIA.docs(client),
   client.rpc('is_member',{a:'moi'})
  ])
  if(calendarResult.error||taskResult.error)throw calendarResult.error||taskResult.error
  $('date').textContent=new Date().toLocaleDateString('fr-CH',{weekday:'long',day:'numeric',month:'long',year:'numeric'})
  $('personalLink').hidden=access.data!==true
  const family=populateFamily([...calendarResult.data,...taskResult.data])
  showShopping(ia.data)
  showLinen(linenResult.error?null:linenResult.data)
  $('board').hidden=false
  $('status').textContent=ia.error?'Courses et automatisations temporairement indisponibles.':''
  $('stamp').textContent='Actualisé à '+time(Date.now())
  await dashboardIA.refresh(ia.data,[],family)
 }catch{
  $('status').textContent='Actualisation impossible. Vérifie ta connexion et réessaie.'
 }finally{busy=false;$('refresh').disabled=false}
}
$('refresh').onclick=load
document.addEventListener('visibilitychange',()=>{if(!document.hidden)load()})
load()
