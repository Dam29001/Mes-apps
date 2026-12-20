// Cartes Projets communes (Dashboard famille, Dashboard perso, Cockpit › Projets).
// Une carte = rond d’avancement, une ligne « Prochain », bulle de version.
// Touche la carte : les tâches s’ouvrent, une ligne chacune, avec le logo de l’IA qui s’en occupe.
// Touche une tâche : volet d’envoi (shared/task-sheet.js). ⇄ : la tâche passe à l’IA suivante.
// Besoin de shared/task-sheet.js chargé avant.
;(()=>{
const CSS=`.pc-grid{display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));align-items:start}
.pc{background:#181a1e;border:1px solid #2e3138;border-radius:16px;padding:12px;color:#f2f4f3;font-family:inherit}
.pc-head{display:flex;align-items:center;gap:12px;width:100%;background:none;border:0;padding:0;color:inherit;font:inherit;text-align:left;cursor:pointer;-webkit-tap-highlight-color:transparent}
.pc-ring{flex:none;width:48px;height:48px}
.pc-ring circle{fill:none;stroke-width:5}
.pc-ring text{font:600 12px Figtree,system-ui,sans-serif;fill:#f2f4f3}
.pc-main{flex:1;min-width:0}
.pc-name{font-size:15px;font-weight:600;line-height:1.25}
.pc-next{font-size:12.5px;color:#9499a1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:2px}
.pc-ver{flex:none;font-size:11px;font-weight:600;padding:2px 8px;border-radius:999px;border:1.5px solid}
.pc-upd{margin-top:10px}
.pc-upd div{display:flex;justify-content:space-between;font-size:12px;color:#9499a1}
.pc-upd b{color:#ff9a4d;font-weight:600}
.pc-upd i{display:block;height:4px;border-radius:2px;background:#2e3138;margin-top:6px;overflow:hidden}
.pc-upd i em{display:block;height:100%;background:#ff7a2f}
.pc-count{display:flex;gap:6px;margin-top:10px}
.pc-count span{font-size:11.5px;padding:3px 9px;border-radius:999px;background:#242428;color:#c9cdd2}
.pc-count span.me{background:#3a2516;color:#ffb37a}
.pc-tasks{display:none;margin-top:8px;border-top:1px solid #2e3138}
.pc.open .pc-tasks{display:block}
.pc-t{-webkit-touch-callout:none;-webkit-user-select:none;user-select:none;cursor:pointer;-webkit-tap-highlight-color:transparent;padding:0 4px;display:flex;align-items:center;gap:10px;min-height:48px;border-bottom:1px solid #242428}
.pc-t:last-child{border-bottom:0}
.pc-t[hidden]{display:none}
.pc-logo{flex:none;display:grid;place-items:center;width:40px;height:40px;border-radius:12px;background:#242428}
.pc-logo img{width:19px;height:19px}
.pc-t.tsk-on .pc-logo{background:#0a6b47;position:relative}
.pc-t.tsk-on .pc-logo>*{opacity:0}
.pc-t.tsk-on .pc-logo:after{content:"";position:absolute;width:14px;height:8px;border:solid #fff;border-width:0 0 2.5px 2.5px;transform:translateY(-2px) rotate(-45deg)}
.pc-t:active .pc-logo{transform:scale(.92)}
.pc-logo{transition:background .2s,transform .15s}
.pc-logo.me{background:#3a2516;color:#ffb37a}
.pc-logo.me svg{width:17px;height:17px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.pc-txt{flex:1;min-width:0;padding:8px 0;color:#f2f4f3;font:14px/1.3 inherit;font-family:inherit;text-align:left;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pc-sw{flex:none;display:grid;place-items:center;width:40px;height:40px;border-radius:12px;border:1px solid #2e3138;background:none;color:#f2f4f3;cursor:pointer}
.pc-sw svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.pc-sw:active{background:#06402B;transform:scale(.92)}
.pc-more{width:100%;min-height:40px;margin-top:4px;border:0;border-radius:10px;background:#242428;color:#f2f4f3;font:500 13px inherit;font-family:inherit;cursor:pointer}
.pc-sec{font-size:11.5px;color:#9499a1;margin:10px 0 0}
.pc-swap{animation:pcSwap .35s ease-out}
@keyframes pcSwap{0%{transform:scale(.6) rotate(-90deg);opacity:0}100%{transform:none;opacity:1}}
.pc button:focus-visible{outline:2px solid #0a6b47;outline-offset:2px}
@media (prefers-reduced-motion:reduce){.pc-swap{animation:none}}`
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
const items=v=>String(v||'').split(' · ').map(s=>s.trim()).filter(Boolean)
const TS=()=>window.taskSheet
const untag=t=>TS()?TS().untag(t):String(t).replace(/^\s*\[(Claude|ChatGPT|Grok)\]\s*/i,'')
const who=t=>TS()?TS().route(t):'Claude'
const ME='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>'
const SW='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7h12l-3-3M17 17H5l3 3"/></svg>'
const updating=p=>!!p.maj_version
const released=p=>!!p.version||+p.pct>=100
function tone(p){return updating(p)?'#ff7a2f':p.statut==='En pause'?'#55555c':released(p)?'#0a6b47':'#e08a7a'}
function ring(p){
 const v=Math.min(100,Math.max(0,+p.pct||0)),C=2*Math.PI*19
 return '<svg class="pc-ring" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="19" stroke="#2e3138"/><circle cx="24" cy="24" r="19" stroke="'+tone(p)+'" stroke-dasharray="'+(C*v/100).toFixed(1)+' '+C.toFixed(1)+'" stroke-linecap="round" transform="rotate(-90 24 24)"/><text x="24" y="28" text-anchor="middle">'+(released(p)&&!updating(p)?'✓':v)+'</text></svg>'
}
function logo(name){const L=TS()?.LOGO?.[name];return '<span class="pc-logo" title="'+(name==='Grok'?'Grok Bot':name)+'">'+(L?'<img alt="'+name+'" src="'+L+'">':esc(name[0]))+'</span>'}
// 1 tap sur la ligne : coche la tâche (taskSheet.pick) ; la barre « Valider » envoie les tâches cochées.
function row(p,t,kind){
 const k=' data-pk="'+esc(p.id+'¦'+kind+'¦'+t)+'" data-kind="'+kind+'" data-item="'+esc(t)+'"'
 if(kind==='toi')return '<div class="pc-t" role="button" tabindex="0" aria-pressed="false"'+k+'><span class="pc-logo me" title="Toi">'+ME+'</span><span class="pc-txt">'+esc(untag(t))+'</span></div>'
 return '<div class="pc-t" role="button" tabindex="0" aria-pressed="false"'+k+'>'+logo(who(t))+'<span class="pc-txt">'+esc(untag(t))+'</span><button type="button" class="pc-sw" data-item="'+esc(t)+'" aria-label="Confier à une autre IA : '+esc(untag(t))+'">'+SW+'</button></div>'
}
function sec(p,title,list,kind){
 if(!list.length)return ''
 const more=list.length-5
 return '<p class="pc-sec">'+title+'</p><div class="pc-list" data-k="'+kind+'">'+list.map((t,i)=>row(p,t,kind).replace('class="pc-t"','class="pc-t"'+(i>=5?' hidden':''))).join('')+'</div>'
  +(more>0?'<button type="button" class="pc-more" data-k="'+kind+'">Voir les '+more+' autres</button>':'')
}
function card(p){
 const toi=items(p.en_attente),ia=items(p.prochaine_etape),next=ia[0]||toi[0]
 const ver=updating(p)?p.version:p.version
 return '<article class="pc" data-pid="'+esc(p.id)+'">'
  +'<button type="button" class="pc-head" aria-expanded="false" aria-label="'+esc(p.nom+' · '+(+p.pct||0)+' %')+'">'+ring(p)
  +'<span class="pc-main"><span class="pc-name">'+esc(p.nom)+'</span><span class="pc-next" style="display:block">'+(next?'Prochain : '+esc(untag(next)):'Rien en attente')+'</span></span>'
  +(ver?'<span class="pc-ver" style="border-color:'+(updating(p)?'#ff7a2f':'#0a6b47')+'">'+esc(ver)+'</span>':'')+'</button>'
  +(updating(p)?'<div class="pc-upd"><div><span>Mise à jour '+esc(p.maj_version)+(p.maj_nom?' · '+esc(p.maj_nom):'')+'</span><b>'+(+p.maj_pct||0)+' %</b></div><i><em style="width:'+Math.min(100,+p.maj_pct||0)+'%"></em></i></div>':'')
  +((toi.length||ia.length)?'<div class="pc-count">'+(toi.length?'<span class="me">À toi '+toi.length+'</span>':'')+(ia.length?'<span>IA '+ia.length+'</span>':'')+'</div>':'')
  +'<div class="pc-tasks">'+sec(p,'À toi',toi,'toi')+sec(p,'IA',ia,'ia')+'</div>'
  +'</article>'
}
let styled=false
function render(el,projects,opts={}){
 if(!styled){const s=document.createElement('style');s.textContent=CSS;document.head.append(s);styled=true}
 el.classList.add('pc-grid')
 const open=new Set([...el.querySelectorAll('.pc.open')].map(c=>c.dataset.pid))
 el.innerHTML=projects.map(card).join('')
 el.querySelectorAll('.pc').forEach(c=>{if(open.has(c.dataset.pid)){c.classList.add('open');c.querySelector('.pc-head').setAttribute('aria-expanded','true')}})
 el.onkeydown=e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('.pc-t')){e.preventDefault();e.target.click()}}
 TS()?.sync?.(el)
 el.onclick=async e=>{
  const c=e.target.closest('.pc');if(!c)return
  const p=projects.find(x=>x.id===c.dataset.pid)
  const head=e.target.closest('.pc-head')
  if(head){const o=c.classList.toggle('open');head.setAttribute('aria-expanded',String(o));return}
  const more=e.target.closest('.pc-more')
  if(more){c.querySelectorAll('.pc-list[data-k="'+more.dataset.k+'"] .pc-t[hidden]').forEach(x=>x.hidden=false);more.remove();return}
  const sw=e.target.closest('.pc-sw')
  if(sw&&TS()){
   const old=sw.dataset.item,r=await TS().reassign({projectId:p.id,kind:'ia',item:old});if(r)r.old=old
   if(r){const line=sw.closest('.pc-t');line.querySelector('.pc-logo').outerHTML=logo(r.name);line.querySelector('.pc-logo').classList.add('pc-swap');sw.dataset.item=r.item;line.dataset.item=r.item;const was=line.classList.contains('tsk-on'),base={anchor:line,projectId:p.id,projectName:p.nom,status:[p.statut,(+p.pct||0)+' %'].filter(Boolean).join(' · '),kind:'ia',onChange:opts.onChange,send:opts.send};if(was){TS().pick({...base,item:r.old});TS().pick({...base,item:r.item})}line.dataset.pk=p.id+'¦ia¦'+r.item;p.prochaine_etape=items(p.prochaine_etape).map(x=>x===r.old?r.item:x).join(' · ')}
   return
  }
  const line=e.target.closest('.pc-t')
  if(line&&TS()?.pick)TS().pick({anchor:line,projectId:p.id,projectName:p.nom,status:[p.statut,(+p.pct||0)+' %'].filter(Boolean).join(' · '),kind:line.dataset.kind,item:line.dataset.item,onChange:opts.onChange,send:opts.send})
 }
}
window.ProjectCards={render,card}
})()
