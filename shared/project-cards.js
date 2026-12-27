// Cartes Projets de Cockpit › Projets ; la fiche du Dashboard perso (moi/pages/projets.js) reprend row, logo et style.
// Une carte = logo, arc d’avancement, thème, échéance, priorité (shared/project-space.js).
// Touche la carte : les tâches s’ouvrent, rangées par IA. Touche le nom de l’IA : toutes ses tâches se cochent.
// Touche une tâche, IA ou « À toi » : elle se coche. Appui long : choisir l’IA, pour elle ou pour toutes les tâches cochées (shared/task-sheet.js).
// Chaque tâche dit ce qu’elle débloque ou ce qu’elle attend (projets.liens) ; « Terminé » montre les derniers résultats (Dashboard perso).
// Besoin de shared/task-sheet.js et shared/project-space.js chargés avant.
;(()=>{
const CSS=`.pc-ai{display:flex;align-items:center;gap:10px;width:100%;min-height:48px;margin-top:6px;padding:0 4px;border:0;border-radius:12px;background:none;color:#f2f4f3;font:600 14px Figtree,system-ui,sans-serif;text-align:left;cursor:pointer;-webkit-tap-highlight-color:transparent}
.pc-ai .n{color:#a4aab3;font-weight:500}
.pc-ai .all{margin-left:auto;color:#a4aab3;font-weight:500;font-size:13px}
.pc.open .pc-ai .pc-logo{align-self:center;margin:0}
.pc-ai:active .pc-logo{transform:scale(var(--press-icon,.92))}
.pc-grid{display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));align-items:start}
.pc{background:#181a1e;border:1px solid #2e3138;border-radius:16px;padding:12px;color:#f2f4f3;font-family:inherit}
.pc-head{display:flex;align-items:center;gap:12px;width:100%;background:none;border:0;padding:0;color:inherit;font:inherit;text-align:left;cursor:pointer;-webkit-tap-highlight-color:transparent}
.pc-tasks{display:none;margin-top:8px;border-top:1px solid #2e3138}
.pc.open .pc-tasks{display:block}
.pc-t{-webkit-touch-callout:none;-webkit-user-select:none;user-select:none;cursor:pointer;-webkit-tap-highlight-color:transparent;padding:0 4px;display:flex;align-items:center;gap:10px;min-height:48px;border-bottom:1px solid #242428}
.pc-t:last-child{border-bottom:0}
.pc-t[data-kind=ia]{padding:0 12px}
.pc-t[hidden]{display:none}
.pc-logo{flex:none;display:grid;place-items:center;width:40px;height:40px;border-radius:12px;background:#242428}
.pc-logo img{width:19px;height:19px}
.pc-t:active .pc-logo{transform:scale(var(--press-icon,.92))}
.pc-logo{transition:background .2s,transform .15s}
.pc-logo.me{background:#242428;color:#f2f4f3}
.pc-logo.me svg{width:17px;height:17px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.pc-txt{flex:1;min-width:0;padding:8px 0;color:#f2f4f3;font-size:14px;line-height:1.4;font-family:inherit;text-align:left;white-space:normal;overflow-wrap:anywhere}
.pc-more{width:100%;min-height:44px;margin-top:4px;border:0;border-radius:10px;background:#242428;color:#f2f4f3;font:500 13px inherit;font-family:inherit;cursor:pointer}
.pc-sec{font-size:11.5px;color:#9499a1;margin:10px 0 0}
.pc-ln{display:block;margin-top:3px;color:#a4aab3;font-size:13px;line-height:1.35}
.pc-ln b{color:#ffb78a;font-weight:600}
.pc-t.wait .tsk-state{display:none}
.pc-fin{display:flex;align-items:baseline;gap:8px;padding:8px 4px;border-bottom:1px solid #242428;font-size:14px;line-height:1.35}
.pc-fin time{flex:none;min-width:48px;color:#a4aab3;font-size:13px}
.pc :is(button,[role=button]):focus-visible{outline:2px solid #ffb78a;outline-offset:2px}`
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
const items=v=>String(v||'').split(' · ').map(s=>s.trim()).filter(Boolean)
const TS=()=>window.taskSheet
const untag=t=>TS()?TS().untag(t):String(t).replace(/^\s*\[(Claude|ChatGPT|Grok)\]\s*/i,'')
const plain=t=>TS()?TS().plain(t):untag(t)
const level=t=>TS()?TS().level(t):1
const flag=t=>!level(t)&&window.PriorityFlag?PriorityFlag(t):''
const who=t=>TS()?TS().route(t):'Claude'
const ME='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>'
function logo(name){const L=TS()?.LOGO?.[name];return '<span class="pc-logo" data-ai="'+esc(name)+'" title="'+(name==='Grok'?'Grok Bot':name)+'">'+(L?'<img alt="'+name+'" src="'+L+'">':esc(name[0]))+'</span>'}
// Lien d’une tâche : à Damien → ce qu’elle débloque ; à l’IA → ce qu’elle attend, ou « Débloquée » si Damien a fait sa part.
const same=(a,b)=>plain(a).trim()===plain(b).trim()
function link(p,t,kind){
 const L=Array.isArray(p.liens)?p.liens:[]
 if(kind==='toi'){const n=L.filter(l=>same(l.de,t)&&items(p.prochaine_etape).some(x=>same(x,l.vers)));return {html:n.length?'<small class="pc-ln"><b>Débloque '+[...new Set(n.map(l=>who(items(p.prochaine_etape).find(x=>same(x,l.vers)))))].join(', ')+'</b></small>':''}}
 const mine=L.filter(l=>same(l.vers,t)),wait=mine.filter(l=>items(p.en_attente).some(x=>same(x,l.de)))
 if(wait.length)return {wait:true,html:'<small class="pc-ln">T’attend</small>'}
 return mine.some(l=>l.fait&&!l.erreur)?{ready:true,html:'<small class="pc-ln"><b>Débloquée</b></small>'}:{html:''}
}
function finished(p){
 const l=window.Historique?.of(p.id)||[];if(!l.length)return ''
 return '<p class="pc-sec">Terminé</p>'+l.slice(0,3).map(r=>'<div class="pc-fin"><time>'+esc(new Date(r.quand).toLocaleDateString('fr-CH',{day:'numeric',month:'short'}))+'</time><span>'+esc(Historique.title(r))+'</span></div>').join('')
  +'<button type="button" class="pc-more" data-histo>Tout l’historique ('+l.length+')</button>'
}
// 1 tap sur la ligne : coche la tâche (taskSheet.pick) ; la barre « Valider » envoie les tâches cochées.
function row(p,t,kind,note=''){
 const from=note?'<small class="pc-ln">'+esc(note)+'</small>':''
 const k=' data-pk="'+esc(p.id+'¦'+kind+'¦'+t)+'" data-kind="'+kind+'" data-item="'+esc(t)+'"'
 if(kind==='toi')return '<div class="pc-t" role="button" tabindex="0" aria-pressed="false"'+k+' aria-description="Appui long : choisir une IA">'+(TS()?.tagOf(t)?logo(TS().tagOf(t)):'<span class="pc-logo me" title="Toi">'+ME+'</span>')+'<span class="pc-txt">'+flag(t)+esc(plain(t))+from+link(p,t,kind).html+'</span></div>'
 const ln=link(p,t,kind)
 return '<div class="pc-t'+(ln.wait?' wait':'')+'" role="button" tabindex="0" aria-pressed="false"'+k+' aria-description="Appui long : changer d’IA"><span class="pc-txt">'+flag(t)+esc(plain(t))+from+ln.html+'</span></div>'
}
const shownAll=new Set()
function rows(p,list,kind,key,max){
 const k=p.id+'¦'+key,all=shownAll.has(k),more=all?0:list.length-max
 return '<div class="pc-list" data-k="'+key+'">'+list.map((t,i)=>row(p,t,kind).replace(/class="pc-t( wait)?"/,m=>m+(!all&&i>=max?' hidden':''))).join('')+'</div>'
  +(more>0?'<button type="button" class="pc-more" data-k="'+key+'">'+(more>1?'Voir les '+more+' autres':'Voir l’autre')+'</button>':'')
}
const sec=(p,title,list)=>list.length?'<p class="pc-sec">'+title+'</p>'+rows(p,list,'toi','toi',5):''
// Tâches des IA : un groupe par IA, dans l’ordre Claude, ChatGPT, Grok.
const secIA=(p,list)=>(TS()?.AIS||['Claude']).map(n=>{
 const l=list.filter(t=>who(t)===n);if(!l.length)return ''
 return '<button type="button" class="pc-ai" data-ai-all="'+n+'" aria-label="Cocher les tâches de '+(n==='Grok'?'Grok Bot':n)+'">'+logo(n)+'<span>'+(n==='Grok'?'Grok Bot':n)+' <span class="n">'+l.length+'</span></span><span class="all">Tout cocher</span></button>'+rows(p,l,'ia','ia:'+n,3)
}).join('')
function card(p){
 const byLevel=l=>l.sort((a,b)=>level(a)-level(b)),toi=byLevel(items(p.en_attente)),rank=t=>{const l=link(p,t,'ia');return l.ready?0:l.wait?2:1},ia=byLevel(items(p.prochaine_etape).sort((a,b)=>rank(a)-rank(b))),h=window.ProjectSpace.head(p)
 return '<article class="pc" data-pid="'+esc(p.id)+'" style="--g:'+h.color+'">'
  +'<button type="button" class="pc-head" aria-expanded="false" aria-label="'+esc(h.label)+'">'+h.html+'</button>'
  +'<div class="pc-tasks">'+sec(p,'À toi',toi)+secIA(p,ia)+(toi.length||ia.length?'':'<p class="pc-sec">Rien en attente.</p>')+finished(p)+'</div>'
  +'</article>'
}
let styled=false
function style(){if(styled)return;styled=true;const s=document.createElement('style');s.textContent=CSS;document.head.append(s)}
function render(el,projects,opts={}){
 style()
 el.classList.add('pc-grid')
 const open=new Set([...el.querySelectorAll('.pc.open')].map(c=>c.dataset.pid))
 el.innerHTML=window.ProjectSpace.sort(projects).map(card).join('')
 window.ProjectSpace.paint(el)
 el.querySelectorAll('.pc').forEach(c=>{if(open.has(c.dataset.pid)){c.classList.add('open');c.querySelector('.pc-head').setAttribute('aria-expanded','true')}})
 el.onkeydown=e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('.pc-t')){e.preventDefault();e.target.click()}}
 TS()?.sync?.(el);TS()?.onRefresh?.(()=>opts.onChange?.())
 const task=(p,line)=>({anchor:line,projectId:p.id,projectName:p.nom,status:[p.statut,(+p.pct||0)+' %'].filter(Boolean).join(' · '),kind:line.dataset.kind,item:line.dataset.item,onChange:opts.onChange,send:opts.send})
 const showAll=(c,p,key)=>{shownAll.add(p.id+'¦'+key);c.querySelectorAll('.pc-list[data-k="'+key+'"] .pc-t[hidden]').forEach(x=>x.hidden=false);c.querySelector('.pc-more[data-k="'+key+'"]')?.remove()}
 el.onclick=async e=>{
  const c=e.target.closest('.pc');if(!c)return
  const p=projects.find(x=>x.id===c.dataset.pid)
  const head=e.target.closest('.pc-head')
  if(head){const o=c.classList.toggle('open');head.setAttribute('aria-expanded',String(o));return}
  const more=e.target.closest('.pc-more')
  if(more?.matches('[data-histo]')){window.Historique.openFor(p.id);return}
  if(more){showAll(c,p,more.dataset.k);return}
  // Nom de l’IA : coche toutes ses tâches, sauf celles qui attendent Damien.
  const all=e.target.closest('.pc-ai')
  if(all&&TS()?.pickMany){
   const key='ia:'+all.dataset.aiAll;showAll(c,p,key)
   const lines=[...c.querySelectorAll('.pc-list[data-k="'+key+'"] .pc-t')],free=lines.filter(l=>!l.classList.contains('wait'))
   TS().pickMany((free.length?free:lines).map(l=>task(p,l)));return
  }
  const line=e.target.closest('.pc-t')
  if(line&&TS()?.pick)TS().pick(task(p,line))
 }
}
window.ProjectCards={render,card,row,logo,style}
})()
