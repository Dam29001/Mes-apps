// Onglet « Historique » du Dashboard perso : ce qui est terminé, ce qui a changé, ce que ça débloque et le % du projet.
// Lit la table activite (chargée par dashboard.js). Une ligne s'écrit avec la fonction SQL finir_tache (AGENTS.md, « Terminer une tâche »).
;(()=>{
const CSS=`
#histo{display:grid;gap:12px;color:#f2f4f3;font-family:Figtree,system-ui,sans-serif}
#histo[hidden]{display:none}
#histo button{font:inherit;color:inherit;text-align:left;border:0;background:none;cursor:pointer;-webkit-tap-highlight-color:transparent}
#histo :is(button,a,select):focus-visible{outline:2px solid #ffb78a;outline-offset:2px}
#histo .hi-per{display:grid;grid-template-columns:repeat(5,auto);gap:6px}
#histo .hi-per button{min-height:44px;padding:0 4px;border-radius:12px;background:#181a1e;box-shadow:inset 0 0 0 1px #2e3138;color:#a9afb6;font-size:14px;font-weight:600;text-align:center;white-space:nowrap}
#histo .hi-per [aria-pressed=true]{background:#8a3a14;box-shadow:none;color:#f2f4f3}
#histo .hi-app{position:relative;display:block}
#histo select{appearance:none;width:100%;min-height:44px;padding:0 40px 0 14px;border:1px solid #2e3138;border-radius:12px;background:#181a1e;color:#f2f4f3;font:600 15px Figtree,system-ui,sans-serif}
#histo .hi-app svg{position:absolute;right:14px;top:14px;width:16px;height:16px;fill:none;stroke:#a9afb6;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;pointer-events:none}
#histo .hi-card{padding:16px;border-radius:20px;background:#181a1e;border:1px solid #2e3138}
#histo h2{margin:0;font-size:18px;font-weight:600;line-height:1.25}
#histo .hi-top{display:flex;align-items:baseline;gap:10px}
#histo .hi-top strong{font-size:34px;font-weight:600;line-height:1;font-variant-numeric:tabular-nums}
#histo .hi-top span{color:#a9afb6;font-size:15px}
#histo .hi-who{display:flex;flex-wrap:wrap;gap:6px;margin-top:12px}
#histo .hi-who button{display:flex;align-items:center;gap:7px;min-height:44px;padding:0 12px;border-radius:12px;background:#242428;font-size:14px;font-weight:600;font-variant-numeric:tabular-nums}
#histo .hi-who [aria-pressed=true]{box-shadow:inset 0 0 0 2px #ff8a4a}
#histo .hi-ic{flex:none;width:18px;height:18px}#histo .hi-ic[data-ai=ChatGPT]{filter:invert(1)}
#histo svg.hi-ic{fill:none;stroke:#f2f4f3;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
#histo .hi-pc{display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:8px 10px;margin-top:14px;font-size:14px}
#histo .hi-pc b{font-weight:600}
#histo .hi-bar{position:relative;height:6px;border-radius:3px;background:#2a2e33;overflow:hidden}
#histo .hi-bar i{position:absolute;inset:0 auto 0 0;border-radius:3px;background:#b5480f}
#histo .hi-bar i+i{background:#ffb78a;border-radius:0 3px 3px 0}
#histo .hi-pc span:last-child{color:#a9afb6;font-variant-numeric:tabular-nums;white-space:nowrap}
#histo .hi-pc em{color:#ffb78a;font-style:normal;font-weight:600}
#histo .row{display:flex;align-items:flex-start;gap:10px;width:100%;min-height:52px;padding:12px 4px;border-top:1px solid #2e3138;font-size:15px;line-height:1.35;-webkit-user-select:none;user-select:none}
#histo .hi-ready h2{margin-bottom:10px}
#histo .row .grow{flex:1;min-width:0;overflow-wrap:anywhere}
#histo .row small{display:block;margin-top:3px;color:#a9afb6;font-size:13px}
#histo .hi-more{width:100%;min-height:48px;border-radius:14px;background:#242428;font-size:15px;font-weight:600;text-align:center}
#histo .hi-ready .hi-more{margin-top:4px}
#histo .hi-day{display:flex;justify-content:space-between;margin:8px 4px 0;font-size:15px;font-weight:600}
#histo .hi-day span{color:#a9afb6;font-weight:500;font-variant-numeric:tabular-nums}
#histo .hi-e{border-radius:18px;background:#181a1e;border:1px solid #2e3138;overflow:hidden}
#histo .hi-h{display:block;width:100%;padding:13px 14px}
#histo .hi-h:active{background:#1e2125}
#histo .hi-k{display:flex;align-items:center;gap:7px;color:#a9afb6;font-size:13px;font-weight:600}
#histo .hi-k time{margin-left:auto;font-weight:500;font-variant-numeric:tabular-nums}
#histo .hi-t{display:block;margin-top:6px;font-size:16px;font-weight:600;line-height:1.3;overflow-wrap:anywhere}
#histo .hi-r{display:-webkit-box;margin-top:4px;color:#c3c8cd;font-size:14.5px;line-height:1.4;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;overflow-wrap:anywhere}
#histo .hi-f{display:flex;flex-wrap:wrap;gap:6px;margin-top:9px;font-size:13px;font-weight:600}
#histo .hi-f span{padding:3px 9px;border-radius:99px;background:#242428;color:#c3c8cd;font-variant-numeric:tabular-nums}
#histo .hi-f .hi-un{background:#8a3a14;color:#f2f4f3}
#histo .hi-b{padding:0 14px 14px;font-size:15px;line-height:1.4}
#histo .hi-b h3{margin:12px 0 4px;color:#a9afb6;font-size:13px;font-weight:600}
#histo .hi-b p{margin:0;color:#c3c8cd;overflow-wrap:anywhere}
#histo .hi-b ul{margin:0;padding:0;list-style:none}
#histo .hi-b li{position:relative;padding:4px 0 4px 18px;overflow-wrap:anywhere}
#histo .hi-b .hi-ch li:before{content:"";position:absolute;left:3px;top:12px;width:6px;height:6px;border-radius:50%;background:#ff8a4a}
#histo .hi-b .hi-nx li{display:flex;align-items:flex-start;gap:9px;padding:8px 0;border-top:1px solid #2e3138}
#histo .hi-b .hi-nx li:first-child{border-top:0}
#histo .hi-nx .grow{flex:1;min-width:0}
#histo .hi-nx em{flex:none;padding:2px 8px;border-radius:99px;background:#2b2f34;color:#c3c8cd;font-size:12.5px;font-style:normal;font-weight:600}
#histo .hi-nx em.go{background:#8a3a14;color:#f2f4f3}#histo .hi-nx em.ok{background:#1d4a37;color:#d7f5e6}
#histo .hi-b a{display:flex;align-items:center;justify-content:center;min-height:44px;margin-top:12px;border-radius:12px;background:#242428;color:#f2f4f3;font-weight:600;text-decoration:none}
#histo .hi-none{margin:0;padding:18px 16px;border-radius:18px;background:#181a1e;border:1px solid #2e3138;color:#a9afb6;font-size:15px}
@media (prefers-reduced-motion:no-preference){
#histo .hi-b{animation:hiIn .22s cubic-bezier(.2,.8,.2,1)}
@keyframes hiIn{from{opacity:0;transform:translateY(-6px)}}
}`
const SHORT={'Household · Linge':'Linge','Mes-apps · Supabase':'Supabase','Second cerveau Obsidian':'Obsidian','Core Memory Meals':'Recettes','Nos courses · Lidl':'Lidl'}
const PERIODS=[['1','Jour',0],['7','7 j',6],['30','30 j',29],['90','3 mois',89],['','Tout',null]]
const ME='<svg class="hi-ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>'
const DOWN='<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 6L8 10.500 12.500 6"/></svg>'
const STEP=20
const name=p=>SHORT[p?.nom]||p?.nom||'Général'
const up=s=>s.charAt(0).toUpperCase()+s.slice(1)
const clean=t=>up(taskSheet.plain(t))
const plural=(n,s)=>n+' '+s.replace(/\{s\}/g,n>1?'s':'')
// Le journal nomme les IA de plusieurs façons (« Grok Bot », « Liaison Claude », « Veille X… »).
const who=r=>{const n=r.par||r.agent||'';return /damien/i.test(n)?'Damien':/claude/i.test(n)?'Claude':/chatgpt/i.test(n)?'ChatGPT':/gemini/i.test(n)?'Gemini':'Grok'}
const label=w=>w==='Damien'?'Toi':w==='Grok'?'Grok Bot':w
const icon=w=>taskSheet.LOGO[w]?'<img class="hi-ic" alt="" data-ai="'+w+'" src="'+taskSheet.LOGO[w]+'">':w==='Damien'?ME:''
const title=r=>up(String(r.titre||'').replace(/^PR #\d+ (fusionnée|fermée)\s*[:·]\s*/i,(m,s)=>/fermée/i.test(s)?m:''))
// Écrite par quelqu'un d'autre que l'auteur du travail : le détail est une note technique, on montre d'abord ce qui a changé.
const noted=r=>!!(r.modifs||[]).length&&r.agent!==r.par
const lead=r=>noted(r)?r.modifs.join('. '):r.detail
const nowPct=p=>+((p.maj_version?p.maj_pct:p.pct)??0)
document.head.append(Object.assign(document.createElement('style'),{textContent:CSS}))
const view=document.createElement('div')
view.id='histo';view.hidden=true;view.setAttribute('role','tabpanel');view.setAttribute('aria-labelledby','afTab3')
$('board').before(view)
let rows=[],period='7',app='',by='',shown=STEP,allReady=false
const open=new Set()

const project=id=>allProjects.find(p=>p.id===id)
// Où en est une tâche débloquée : encore à faire (chez l'IA ou chez Damien), finie depuis, ou retirée de la liste.
function next(id,t){
 const p=project(id);if(!p)return null
 const ia=splitTasks(p.prochaine_etape).find(x=>taskSheet.sameTask(x,t));if(ia)return {p,t:ia,kind:'ia'}
 const me=splitTasks(p.en_attente).find(x=>taskSheet.sameTask(x,t));if(me)return {p,t:me,kind:'toi'}
 return {p,t,kind:rows.some(r=>r.projet===id&&r.tache&&taskSheet.sameTask(r.tache,t))?'fini':'retiree'}
}
// Tâches prêtes : débloquées par l'historique ou par un lien « fait », et encore à faire.
function ready(){
 const list=[],seen=new Set()
 const add=(id,t,from)=>{const n=next(id,t);if(!n||(n.kind!=='ia'&&n.kind!=='toi')||seen.has(id+n.t))return;seen.add(id+n.t);list.push({...n,from})}
 rows.forEach(r=>(r.debloque||[]).forEach(t=>add(r.projet,t,title(r))))
 allProjects.forEach(p=>(p.liens||[]).forEach(l=>{if(l.fait&&!l.erreur&&!splitTasks(p.en_attente).some(x=>taskSheet.sameTask(x,l.de)))add(p.id,l.vers,clean(l.de))}))
 return list.filter(x=>!app||x.p.id===app).sort((a,b)=>taskSheet.level(a.t)-taskSheet.level(b.t))
}
function inPeriod(r){
 const days=PERIODS.find(x=>x[0]===period)[2];if(days==null)return true
 const from=new Date();from.setHours(0,0,0,0);from.setDate(from.getDate()-days)
 return new Date(r.quand)>=from
}
function progress(list){
 const ids=[...new Set(list.map(r=>r.projet).filter(Boolean))]
 return ids.map(project).filter(Boolean).map(p=>{
  const known=list.filter(r=>r.projet===p.id&&r.pct_avant!=null),end=Math.min(100,Math.max(0,nowPct(p)))
  const start=known.length?known[known.length-1].pct_avant:end
  return '<b>'+esc(name(p))+(p.maj_version?' '+esc(p.maj_version):'')+'</b><span class="hi-bar" aria-hidden="true"><i style="width:'+Math.min(start,end)+'%"></i>'+(end>start?'<i style="left:'+start+'%;width:'+(end-start)+'%"></i>':'')+'</span><span>'+(start!==end?start+' → <em>'+end+' %</em>':end+' %')+'</span>'
 }).join('')
}
function nextItem(id,t){
 const n=next(id,t),kind=n?.kind||'retiree',w=kind==='toi'?'Damien':taskSheet.route(n?.t||t)
 const word={ia:'Prête',toi:'À toi',fini:'Fini',retiree:'Retirée'}[kind]
 return '<li>'+icon(w)+'<span class="grow">'+esc(clean(n?.t||t))+'</span><em class="'+({ia:'go',toi:'go',fini:'ok'}[kind]||'')+'">'+word+'</em></li>'
}
function entry(r){
 const w=who(r),on=open.has(r.id),un=(r.debloque||[]).length,p=project(r.projet),text=lead(r)
 const pct=r.pct_apres==null?'':r.pct_avant!=null&&r.pct_avant!==r.pct_apres?r.pct_avant+' → '+r.pct_apres+' %':r.pct_apres+' %'
 let more=''
 if(on){
  more='<div class="hi-b">'
   +(r.detail&&!noted(r)?'<h3>Résultat</h3><p>'+esc(r.detail)+'</p>':'')
   +((r.modifs||[]).length?'<h3>Ce qui a changé</h3><ul class="hi-ch">'+r.modifs.map(m=>'<li>'+esc(m)+'</li>').join('')+'</ul>':'')
   +(un?'<h3>Ce que ça débloque</h3><ul class="hi-nx">'+r.debloque.map(t=>nextItem(r.projet,t)).join('')+'</ul>':'')
   +(r.detail&&noted(r)?'<h3>Note de '+esc(r.agent)+'</h3><p>'+esc(r.detail)+'</p>':'')
   +(/^https:\/\//.test(r.preuve||'')?'<a href="'+esc(r.preuve)+'"'+external+'>'+(/\/pull\/(\d+)/.test(r.preuve)?'Voir la PR '+r.preuve.match(/\/pull\/(\d+)/)[1]:'Voir la preuve')+'</a>':'')
   +'</div>'
 }
 return '<article class="hi-e" data-id="'+esc(r.id)+'"><button type="button" class="hi-h" aria-expanded="'+on+'"><span class="hi-k">'+icon(w)+label(w)+' · '+esc(name(p))+'<time datetime="'+esc(r.quand)+'">'+time(r.quand)+'</time></span><span class="hi-t">'+esc(title(r))+'</span>'
  +(text&&!on?'<span class="hi-r">'+esc(text)+'</span>':'')
  +(un||pct?'<span class="hi-f">'+(un?'<span class="hi-un">Débloque '+plural(un,'tâche{s}')+'</span>':'')+(pct?'<span>'+esc(name(p))+' '+pct+'</span>':'')+'</span>':'')
  +'</button>'+more+'</article>'
}
function dayName(d){
 const n=Math.round((dateOf(day(Date.now()))-dateOf(d))/864e5)
 return n===0?'Aujourd’hui':n===1?'Hier':up(dateOf(d).toLocaleDateString('fr-CH',{weekday:'long',day:'numeric',month:'long'}))
}
function render(){
 if(!window.taskSheet||view.hidden)return
 const scope=rows.filter(r=>inPeriod(r)&&(!app||r.projet===app)),list=scope.filter(r=>!by||who(r)===by)
 const apps=allProjects.filter(p=>p.id===app||rows.some(r=>r.projet===p.id))
 const people=['Damien','Claude','ChatGPT','Grok','Gemini'].map(w=>[w,scope.filter(r=>who(r)===w).length]).filter(x=>x[1]||x[0]===by)
 const todo=ready(),some=allReady?todo:todo.slice(0,2)
 let last=''
 view.innerHTML='<div class="hi-per" role="group" aria-label="Période">'+PERIODS.map(x=>'<button type="button" data-per="'+x[0]+'" aria-pressed="'+(x[0]===period)+'">'+x[1]+'</button>').join('')+'</div>'
  +'<label class="hi-app"><select aria-label="Projet"><option value="">Tous les projets</option>'+apps.map(p=>'<option value="'+esc(p.id)+'"'+(p.id===app?' selected':'')+'>'+esc(name(p))+'</option>').join('')+'</select>'+DOWN+'</label>'
  +'<section class="hi-card"><div class="hi-top"><strong>'+list.length+'</strong><span>'+(list.length>1?'choses terminées':'chose terminée')+'</span></div>'
  +(people.length?'<div class="hi-who" role="group" aria-label="Fait par">'+people.map(([w,n])=>'<button type="button" data-by="'+w+'" aria-pressed="'+(w===by)+'" aria-label="'+label(w)+', '+n+'">'+icon(w)+n+'</button>').join('')+'</div>':'')
  +(list.length?'<div class="hi-pc">'+progress(list)+'</div>':'')+'</section>'
  +(todo.length?'<section class="hi-card hi-ready"><h2>Débloqué, prêt à faire</h2>'+some.map(x=>'<button type="button" class="row" aria-pressed="false" data-pid="'+esc(x.p.id)+'" data-kind="'+x.kind+'" data-item="'+esc(x.t)+'" data-pk="'+esc(x.p.id+'¦'+x.kind+'¦'+x.t)+'">'+icon(x.kind==='toi'?'Damien':taskSheet.route(x.t))+'<span class="grow">'+esc(clean(x.t))+'<small>'+esc(name(x.p))+' · grâce à : '+esc(x.from)+'</small></span></button>').join('')
   +(todo.length>2?'<button type="button" class="hi-more" data-ready>'+(allReady?'Réduire':todo.length>3?'Voir les '+(todo.length-2)+' autres':'Voir l’autre')+'</button>':'')+'</section>':'')
  +(list.slice(0,shown).map(r=>{
    const d=day(r.quand),head=d===last?'':'<div class="hi-day">'+dayName(d)+'<span>'+list.filter(x=>day(x.quand)===d).length+'</span></div>'
    last=d;return head+entry(r)
   }).join('')||'<p class="hi-none">Rien de terminé sur cette période.</p>')
  +(list.length>shown?'<button type="button" class="hi-more" data-more>Voir la suite ('+(list.length-shown)+')</button>':'')
 taskSheet.sync?.(view)
}
function show(on){view.hidden=!on;if(on){shown=STEP;render()}}
view.onchange=e=>{if(e.target.matches('select')){app=e.target.value;shown=STEP;render();view.querySelector('select').focus({preventScroll:true})}}
view.onclick=e=>{
 const at=s=>e.target.closest(s),keep=s=>view.querySelector(s)?.focus({preventScroll:true})
 const per=at('[data-per]'),b=at('[data-by]'),h=at('.hi-h'),row=at('.row')
 if(per){period=per.dataset.per;shown=STEP;render();keep('[data-per="'+period+'"]');return}
 if(b){by=by===b.dataset.by?'':b.dataset.by;shown=STEP;render();keep('[data-by="'+b.dataset.by+'"]');return}
 if(at('[data-ready]')){allReady=!allReady;render();keep('[data-ready]');return}
 if(at('[data-more]')){shown+=STEP;render();return}
 if(h){const id=h.parentElement.dataset.id;open.has(id)?open.delete(id):open.add(id);render();keep('[data-id="'+window.CSS.escape(id)+'"] .hi-h');return}
 if(row){
  const p=project(row.dataset.pid)
  taskSheet.pick({anchor:row,status:p.statut+' · '+nowPct(p)+' %',projectId:p.id,projectName:p.nom,kind:row.dataset.kind,item:row.dataset.item,onChange:()=>load()})
 }
}
window.Historique={
 set(data){rows=data||[];render()},show,render,
 of:id=>rows.filter(r=>r.projet===id),title,who,label,
 // Depuis une carte Projet : ouvre l'onglet sur ce projet, sans limite de date.
 openFor(id){app=id;period='';by='';aFaire.show(3);scrollTo({top:0})}
}
})()
