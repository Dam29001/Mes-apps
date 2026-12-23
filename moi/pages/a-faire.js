// Onglet « À faire » du Dashboard perso : les tâches rangées par type de travail (tester · décider · IA).
// La vue d'ensemble (#board) ne change pas. Lit `allProjects` (dashboard.js) ; toucher une tâche la coche (shared/task-sheet.js).
;(()=>{
const CSS=`
.af-tabs{position:relative;isolation:isolate;display:grid;grid-template-columns:repeat(4,auto);padding:4px;margin:10px 0 12px;border-radius:16px;background:#0b0c0f;box-shadow:inset 0 0 0 1px #2e3138}
.af-tabs:before{content:"";position:absolute;z-index:-1;left:0;top:4px;bottom:4px;width:var(--w,25%);border-radius:12px;background:#8a3a14;transform:translateX(var(--x,4px));transition:transform .22s cubic-bezier(.2,.8,.2,1),width .22s cubic-bezier(.2,.8,.2,1)}
.af-tabs button{min-height:44px;padding:0 2px;white-space:nowrap;border:0;background:none;color:#9499a1;font:600 14px Figtree,system-ui,sans-serif;cursor:pointer;-webkit-tap-highlight-color:transparent}
.af-tabs [aria-selected=true]{color:#f2f4f3}
.af-tabs button:focus-visible,#afaire button:focus-visible{outline:2px solid #ffb78a;outline-offset:2px}
html[data-perso-tab] #board{display:none!important}
#afaire{display:grid;gap:12px;color:#f2f4f3;font-family:Figtree,system-ui,sans-serif}
#afaire[hidden]{display:none}
#afaire .af{padding:16px;border-radius:20px;background:#181a1e;border:1px solid #2e3138}
#afaire .af.first{border-color:#b5480f}
#afaire .af-h{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:0 0 8px;padding:0}
#afaire h2{margin:0;font-size:18px;font-weight:600}
#afaire .af-h strong{font-size:28px;font-weight:600;line-height:1;font-variant-numeric:tabular-nums}
#afaire button{font:inherit;color:inherit;text-align:left;border:0;background:none;cursor:pointer;-webkit-tap-highlight-color:transparent}
#afaire .g-row{display:flex;align-items:center;gap:10px;width:100%;min-height:48px;padding:0;border-top:1px solid #2e3138;font-size:15px}
#afaire .g-row img{width:20px;height:20px}#afaire .g-row img[data-ai=ChatGPT]{filter:invert(1)}
#afaire .g-row b{flex:1;font-weight:600}
#afaire .g-row small,#afaire .row small{color:#9499a1;font-size:13px}
#afaire .late{color:#f0a19a!important}
#afaire .g-row span{min-width:20px;text-align:right;font-weight:600;font-variant-numeric:tabular-nums}
#afaire .g-row svg{width:16px;height:16px;fill:none;stroke:#9499a1;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;transition:transform .2s}
#afaire .g-row[aria-expanded=true] svg{transform:rotate(90deg)}
#afaire .g-list{margin:0 0 10px;padding:0 12px;border-radius:14px;background:#202226}
#afaire .row{display:flex;align-items:flex-start;gap:10px;width:100%;min-height:52px;padding:12px 4px;border-top:1px solid #2e3138;font-size:15px;line-height:1.35;-webkit-user-select:none;user-select:none}
#afaire .g-list .row:first-child{border-top:0}
#afaire .row i{flex:none;width:18px;height:18px;margin-top:1px;border-radius:50%;border:2px solid #6f757d}
#afaire .row.tsk-on i{border-color:#b5480f;background:#b5480f}
#afaire .row .grow{flex:1;min-width:0;overflow-wrap:anywhere}
#afaire .row small{display:block;margin-top:3px}
#afaire .af-go,#afaire .af-more{display:block;width:100%;min-height:48px;margin-top:10px;border-radius:14px;background:#242428;font-weight:600;font-size:15px;text-align:center}
#afaire .af-go{background:#8a3a14}
#afaire button:active{opacity:.75}
#afaire p{margin:6px 0 0;color:#9499a1;font-size:14px}
@media (prefers-reduced-motion:reduce){.af-tabs:before,#afaire .g-row svg{transition:none}}`
const SHORT={'Household · Linge':'Linge','Mes-apps · Supabase':'Supabase','Second cerveau Obsidian':'Obsidian','Core Memory Meals':'Recettes','Household · appli':'Household','Nos courses · Lidl':'Lidl'}
const PIXEL=/^Pixel\s*:\s*/i
const chevron='<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3.5L10.5 8 6 12.5"/></svg>'
const name=p=>SHORT[p.nom]||p.nom
const up=s=>s.charAt(0).toUpperCase()+s.slice(1)
document.head.append(Object.assign(document.createElement('style'),{textContent:CSS}))
const tabs=document.createElement('div')
tabs.className='af-tabs';tabs.dataset.on='0';tabs.setAttribute('role','tablist');tabs.setAttribute('aria-label','Vues du Dashboard perso')
tabs.innerHTML='<button type="button" role="tab" id="afTab0" aria-controls="board" aria-selected="true">Ensemble</button><button type="button" role="tab" id="afTab1" aria-controls="afaire" aria-selected="false" tabindex="-1">À faire</button><button type="button" role="tab" id="afTab2" aria-controls="flux" aria-selected="false" tabindex="-1">Flux</button><button type="button" role="tab" id="afTab3" aria-controls="histo" aria-selected="false" tabindex="-1">Historique</button>'
const view=document.createElement('div')
view.id='afaire';view.hidden=true;view.setAttribute('role','tabpanel');view.setAttribute('aria-labelledby','afTab1')
$('status').before(tabs);$('board').before(view)
const open=new Set();let allDecide=false
// La pastille suit la largeur de chaque onglet.
function pill(){const b=tabs.children[+tabs.dataset.on];if(b?.offsetWidth){tabs.style.setProperty('--x',b.offsetLeft+'px');tabs.style.setProperty('--w',b.offsetWidth+'px')}}
new ResizeObserver(pill).observe(tabs)
function show(i){
 window.taskSheet?.clearPick?.()
 tabs.dataset.on=i
 ;[...tabs.children].forEach((b,n)=>{b.setAttribute('aria-selected',String(n===i));b.tabIndex=n===i?0:-1})
 view.hidden=i!==1
 window.fluxTab?.show(i===2)
 window.Historique?.show(i===3)
 pill()
 if(i)document.documentElement.dataset.persoTab=['','afaire','flux','histo'][i]
 else delete document.documentElement.dataset.persoTab
}
tabs.onclick=e=>{const i=[...tabs.children].indexOf(e.target.closest('button'));if(i>=0)show(i)}
tabs.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){const n=tabs.children.length,i=(+tabs.dataset.on+(e.key==='ArrowRight'?1:n-1))%n;show(i);tabs.children[i].focus()}}
// Échéance d'un projet ; aucune pour un projet publié ou en pause.
const due=p=>updating(p)?String(p.maj_fin||'9999'):released(p)||p.statut==='En pause'?'9999':String(p.fin||'9999')
function when(p){
 const d=due(p);if(d==='9999')return ['','']
 const n=Math.round((dateOf(d)-dateOf(day(Date.now())))/864e5)
 return [n<0?-n+' j de retard':n===0?'aujourd’hui':n===1?'demain':short(d),n<0?'late':'']
}
const sorted=list=>list.map((x,i)=>({...x,i,lv:taskSheet.level(x.t)})).sort((a,b)=>a.lv-b.lv||due(a.p).localeCompare(due(b.p))||a.i-b.i)
function row({p,t},kind,withApp){
 const text=up(taskSheet.plain(t).replace(PIXEL,'')),[w,c]=when(p)
 const note=[withApp?esc(name(p)):'',withApp&&w?'<span class="'+c+'">'+w+'</span>':'',taskSheet.level(t)===2?'priorité basse':''].filter(Boolean).join(' · ')
 return '<button type="button" class="row" aria-pressed="false" data-task="project:'+esc(p.id)+'" data-kind="'+kind+'" data-item="'+esc(t)+'" data-pk="'+esc(p.id+'¦'+kind+'¦'+t)+'"><i aria-hidden="true"></i><span class="grow">'+(taskSheet.level(t)?'':PriorityFlag(t))+esc(text)+(note?'<small>'+note+'</small>':'')+'</span>'+(kind==='toi'?taskSheet.withAI(t):'')+'</button>'
}
function group(key,title,items,kind,withApp,note='',logo=''){
 const on=open.has(key)
 return '<button type="button" class="g-row" data-group="'+esc(key)+'" aria-expanded="'+on+'">'+logo+'<b>'+esc(title)+'</b>'+note+'<span>'+items.length+'</span>'+chevron+'</button>'+(on?'<div class="g-list">'+items.map(x=>row(x,kind,withApp)).join('')+'</div>':'')
}
const card=(cls,title,n,body)=>'<section class="af '+cls+'"><div class="af-h"><h2>'+title+'</h2><strong>'+n+'</strong></div>'+body+'</section>'
function render(){
 if(!window.taskSheet)return
 const mine=sorted(allProjects.flatMap(p=>splitTasks(p.en_attente).map(t=>({p,t}))))
 const ia=sorted(allProjects.flatMap(p=>splitTasks(p.prochaine_etape).map(t=>({p,t}))))
 const pixel=x=>PIXEL.test(taskSheet.plain(x.t)),tests=mine.filter(pixel),decide=mine.filter(x=>!pixel(x))
 tabs.children[1].textContent='À faire '+mine.length;pill()
 const apps=[...new Set(tests.map(x=>x.p))].sort((a,b)=>due(a).localeCompare(due(b)))
 const first=apps[0]
 const testBody=apps.map(p=>{const [w,c]=when(p);return group('t:'+p.id,name(p),tests.filter(x=>x.p===p),'toi',false,w?'<small class="'+c+'">'+w+'</small>':'')}).join('')
  +(first&&!apps.some(p=>open.has('t:'+p.id))?'<button type="button" class="af-go" data-open="t:'+esc(first.id)+'">Commencer par '+esc(name(first))+'</button>':'')
 const shown=allDecide?decide:decide.slice(0,4)
 const decideBody=shown.map(x=>row(x,'toi',true)).join('')+(decide.length>4?'<button type="button" class="af-more" data-decide>'+(allDecide?'Réduire':'Voir les '+(decide.length-4)+' autres')+'</button>':'')
 const iaBody=['Claude','ChatGPT','Grok'].map(n=>{const list=ia.filter(x=>taskSheet.route(x.t)===n);return list.length?group('ia:'+n,n==='Grok'?'Grok Bot':n,list,'ia',true,'','<img alt="" data-ai="'+n+'" src="'+taskSheet.LOGO[n]+'">'):''}).join('')
 view.innerHTML=card('first','Tester sur le Pixel',tests.length,testBody||'<p>Aucun test en attente.</p>')
  +card('','Décider ou installer',decide.length,decideBody||'<p>Rien à décider.</p>')
  +card('','Tâches des IA',ia.length,iaBody||'<p>Aucune tâche IA.</p>')
 taskSheet.sync?.(view)
 window.fluxTab?.render()
 window.Historique?.render()
}
view.onclick=e=>{
 const g=e.target.closest('[data-group]'),go=e.target.closest('[data-open]'),r=e.target.closest('.row')
 if(g||go){
  const key=g?g.dataset.group:go.dataset.open
  open.has(key)?open.delete(key):open.add(key);render()
  view.querySelector('[data-group="'+window.CSS.escape(key)+'"]')?.focus({preventScroll:true})
  return
 }
 if(e.target.closest('[data-decide]')){allDecide=!allDecide;render();return}
 if(!r)return
 const id=r.dataset.task.slice(8),p=allProjects.find(x=>x.id===id)
 taskSheet.pick({anchor:r,status:p?p.statut+' · '+(+p.pct||0)+' %':'',projectId:id,projectName:p?.nom,kind:r.dataset.kind,item:r.dataset.item,onChange:()=>load(),
  send:async(n,t)=>{prepareTask(t?.anchor||r);const s=services.find(x=>x.name===n);return s?sendTo(s):false}})
}
window.aFaire={render,show}
if(allProjects.length)render()
})()
