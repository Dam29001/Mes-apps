// Cartes Projets communes (Dashboard famille, Dashboard perso, Cockpit › Projets).
// Une carte = logo, arc d’avancement, thème, échéance, priorité (shared/project-space.js).
// Touche la carte : les tâches s’ouvrent, une ligne chacune, avec le logo de l’IA qui s’en occupe.
// Touche une tâche : volet d’envoi (shared/task-sheet.js). ⇄ : la tâche passe à l’IA suivante.
// Chaque tâche dit ce qu’elle débloque ou ce qu’elle attend (projets.liens) ; « Terminé » montre les derniers résultats (Dashboard perso).
// Besoin de shared/task-sheet.js et shared/project-space.js chargés avant.
;(()=>{
const CSS=`.pc-owner{display:block;color:#beb1aa;font:600 12px/1.6 Figtree,system-ui,sans-serif}.pc-grid{display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));align-items:start}
.pc{background:#181a1e;border:1px solid #2e3138;border-radius:16px;padding:12px;color:#f2f4f3;font-family:inherit}
.pc-head{display:flex;align-items:center;gap:12px;width:100%;background:none;border:0;padding:0;color:inherit;font:inherit;text-align:left;cursor:pointer;-webkit-tap-highlight-color:transparent}
.pc-tasks{display:none;margin-top:8px;border-top:1px solid #2e3138}
.pc.open .pc-tasks{display:block}
.pc-t{-webkit-touch-callout:none;-webkit-user-select:none;user-select:none;cursor:pointer;-webkit-tap-highlight-color:transparent;padding:0 4px;display:flex;align-items:center;gap:10px;min-height:48px;border-bottom:1px solid #242428}
.pc-t:last-child{border-bottom:0}
.pc-t[hidden]{display:none}
.pc-logo{flex:none;display:grid;place-items:center;width:40px;height:40px;border-radius:12px;background:#242428}
.pc-logo img{width:19px;height:19px}
.pc-t:active .pc-logo{transform:scale(.92)}
.pc-logo{transition:background .2s,transform .15s}
.pc-logo.me{background:#242428;color:#f2f4f3}
.pc-logo.me svg{width:17px;height:17px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.pc-txt{flex:1;min-width:0;padding:8px 0;color:#f2f4f3;font-size:14px;line-height:1.4;font-family:inherit;text-align:left;white-space:normal;overflow-wrap:anywhere}
.pc-sw{flex:none;display:grid;place-items:center;width:44px;height:44px;border-radius:12px;border:1px solid #2e3138;background:none;color:#f2f4f3;cursor:pointer}
.pc-sw svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.pc-sw:active{background:#8a3a14;transform:scale(.92)}
.pc-more{width:100%;min-height:44px;margin-top:4px;border:0;border-radius:10px;background:#242428;color:#f2f4f3;font:500 13px inherit;font-family:inherit;cursor:pointer}
.pc-sec{font-size:11.5px;color:#9499a1;margin:10px 0 0}
.pc-ln{display:block;margin-top:3px;color:#a4aab3;font-size:13px;line-height:1.35}
.pc-ln b{color:#ffb78a;font-weight:600}
.pc-t.wait .tsk-state{display:none}
.pc-fin{display:flex;align-items:baseline;gap:8px;padding:8px 4px;border-bottom:1px solid #242428;font-size:14px;line-height:1.35}
.pc-fin time{flex:none;min-width:48px;color:#a4aab3;font-size:13px}
.pc-swap{animation:pcSwap .35s ease-out}
@keyframes pcSwap{0%{transform:scale(.6) rotate(-90deg);opacity:0}100%{transform:none;opacity:1}}
.pc :is(button,[role=button]):focus-visible{outline:2px solid #ffb78a;outline-offset:2px}
@media (prefers-reduced-motion:reduce){.pc-swap{animation:none}}`
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
const items=v=>String(v||'').split(' · ').map(s=>s.trim()).filter(Boolean)
const TS=()=>window.taskSheet
const untag=t=>TS()?TS().untag(t):String(t).replace(/^\s*\[(Claude|ChatGPT|Grok)\]\s*/i,'')
const plain=t=>TS()?TS().plain(t):untag(t)
const level=t=>TS()?TS().level(t):1
const flag=t=>!level(t)&&window.PriorityFlag?PriorityFlag(t):''
const who=t=>TS()?TS().route(t):'Claude'
const ME='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>'
const SW='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7h12l-3-3M17 17H5l3 3"/></svg>'
function logo(name){const L=TS()?.LOGO?.[name];return '<span class="pc-logo" data-ai="'+esc(name)+'" title="'+(name==='Grok'?'Grok Bot':name)+'">'+(L?'<img alt="'+name+'" src="'+L+'">':esc(name[0]))+'</span>'}
// Lien d’une tâche : à Damien → ce qu’elle débloque ; à l’IA → ce qu’elle attend, ou « Débloquée » si Damien a fait sa part.
const same=(a,b)=>plain(a).trim()===plain(b).trim()
function link(p,t,kind){
 const L=Array.isArray(p.liens)?p.liens:[]
 if(kind==='toi'){const n=L.filter(l=>same(l.de,t)&&items(p.prochaine_etape).some(x=>same(x,l.vers)));return {html:n.length?'<small class="pc-ln"><b>Débloque</b> '+n.map(l=>esc(plain(l.vers))).join(' · ')+'</small>':''}}
 const mine=L.filter(l=>same(l.vers,t)),wait=mine.filter(l=>items(p.en_attente).some(x=>same(x,l.de)))
 if(wait.length)return {wait:true,html:'<small class="pc-ln"><b>Attend</b> '+wait.map(l=>esc(plain(l.de))).join(' · ')+'</small>'}
 return mine.some(l=>l.fait&&!l.erreur)?{ready:true,html:'<small class="pc-ln"><b>Débloquée</b>, prête à lancer</small>'}:{html:''}
}
function finished(p){
 const l=window.Historique?.of(p.id)||[];if(!l.length)return ''
 return '<p class="pc-sec">Terminé</p>'+l.slice(0,3).map(r=>'<div class="pc-fin"><time>'+esc(new Date(r.quand).toLocaleDateString('fr-CH',{day:'numeric',month:'short'}))+'</time><span>'+esc(Historique.title(r))+'</span></div>').join('')
  +'<button type="button" class="pc-more" data-histo>Tout l’historique ('+l.length+')</button>'
}
// 1 tap sur la ligne : coche la tâche (taskSheet.pick) ; la barre « Valider » envoie les tâches cochées.
function row(p,t,kind){
 const k=' data-pk="'+esc(p.id+'¦'+kind+'¦'+t)+'" data-kind="'+kind+'" data-item="'+esc(t)+'"'
 if(kind==='toi')return '<div class="pc-t" role="button" tabindex="0" aria-pressed="false"'+k+'><span class="pc-logo me" title="Toi">'+ME+'</span><span class="pc-txt">'+flag(t)+esc(plain(t))+link(p,t,kind).html+'</span></div>'
 const ln=link(p,t,kind)
 return '<div class="pc-t'+(ln.wait?' wait':'')+'" role="button" tabindex="0" aria-pressed="false"'+k+'>'+logo(who(t))+'<span class="pc-txt"><small class="pc-owner">'+esc(who(t))+'</small>'+flag(t)+esc(plain(t))+ln.html+'</span><button type="button" class="pc-sw" data-item="'+esc(t)+'" aria-label="Confier à une autre IA : '+esc(untag(t))+'">'+SW+'</button></div>'
}
function sec(p,title,list,kind){
 if(!list.length)return ''
 const more=list.length-5
 return '<p class="pc-sec">'+title+'</p><div class="pc-list" data-k="'+kind+'">'+list.map((t,i)=>row(p,t,kind).replace(/class="pc-t( wait)?"/,m=>m+(i>=5?' hidden':''))).join('')+'</div>'
  +(more>0?'<button type="button" class="pc-more" data-k="'+kind+'">Voir les '+more+' autres</button>':'')
}
function card(p){
 const byLevel=l=>l.sort((a,b)=>level(a)-level(b)),toi=byLevel(items(p.en_attente)),rank=t=>{const l=link(p,t,'ia');return l.ready?0:l.wait?2:1},ia=byLevel(items(p.prochaine_etape).sort((a,b)=>rank(a)-rank(b))),h=window.ProjectSpace.head(p)
 return '<article class="pc" data-pid="'+esc(p.id)+'" style="--g:'+h.color+'">'
  +'<button type="button" class="pc-head" aria-expanded="false" aria-label="'+esc(h.label)+'">'+h.html+'</button>'
  +'<div class="pc-tasks">'+sec(p,'À toi',toi,'toi')+sec(p,'À confier à une IA',ia,'ia')+(toi.length||ia.length?'':'<p class="pc-sec">Rien en attente.</p>')+finished(p)+'</div>'
  +'</article>'
}
let styled=false
function render(el,projects,opts={}){
 if(!styled){const s=document.createElement('style');s.textContent=CSS;document.head.append(s);styled=true}
 el.classList.add('pc-grid')
 const open=new Set([...el.querySelectorAll('.pc.open')].map(c=>c.dataset.pid))
 el.innerHTML=window.ProjectSpace.sort(projects).map(card).join('')
 window.ProjectSpace.paint(el)
 el.querySelectorAll('.pc').forEach(c=>{if(open.has(c.dataset.pid)){c.classList.add('open');c.querySelector('.pc-head').setAttribute('aria-expanded','true')}})
 el.onkeydown=e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('.pc-t')){e.preventDefault();e.target.click()}}
 TS()?.sync?.(el)
 el.onclick=async e=>{
  const c=e.target.closest('.pc');if(!c)return
  const p=projects.find(x=>x.id===c.dataset.pid)
  const head=e.target.closest('.pc-head')
  if(head){const o=c.classList.toggle('open');head.setAttribute('aria-expanded',String(o));return}
  const more=e.target.closest('.pc-more')
  if(more?.matches('[data-histo]')){window.Historique.openFor(p.id);return}
  if(more){c.querySelectorAll('.pc-list[data-k="'+more.dataset.k+'"] .pc-t[hidden]').forEach(x=>x.hidden=false);more.remove();return}
  const sw=e.target.closest('.pc-sw')
  if(sw&&TS()){
   const old=sw.dataset.item,r=await TS().reassign({projectId:p.id,kind:'ia',item:old});if(r)r.old=old
   if(r){const line=sw.closest('.pc-t');line.querySelector('.pc-owner').textContent=r.name;line.querySelector('.pc-logo').outerHTML=logo(r.name);line.querySelector('.pc-logo').classList.add('pc-swap');sw.dataset.item=r.item;line.dataset.item=r.item;const was=line.classList.contains('tsk-on'),base={anchor:line,projectId:p.id,projectName:p.nom,status:[p.statut,(+p.pct||0)+' %'].filter(Boolean).join(' · '),kind:'ia',onChange:opts.onChange,send:opts.send};if(was){TS().pick({...base,item:r.old});TS().pick({...base,item:r.item})}line.dataset.pk=p.id+'¦ia¦'+r.item;p.prochaine_etape=items(p.prochaine_etape).map(x=>x===r.old?r.item:x).join(' · ')}
   return
  }
  const line=e.target.closest('.pc-t')
  if(line&&TS()?.pick)TS().pick({anchor:line,projectId:p.id,projectName:p.nom,status:[p.statut,(+p.pct||0)+' %'].filter(Boolean).join(' · '),kind:line.dataset.kind,item:line.dataset.item,onChange:opts.onChange,send:opts.send})
 }
}
window.ProjectCards={render,card}
})()
