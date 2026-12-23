// Projets du Dashboard perso (option B, 23.12.26) : la frise est la page. Une ligne par projet : dates, %, tâches à Damien, tâches des IA.
// Toucher une ligne ouvre sa fiche ; toucher une tuile (« à moi », « aux IA ») ouvre toutes les tâches.
// Dans la fiche : 1 tap coche, appui long choisit l’IA (shared/task-sheet.js) ; les lignes viennent de shared/project-cards.js.
// Lit `allProjects` (dashboard.js), qui appelle projetsPage.render() à chaque chargement.
;(()=>{
const CSS=`
html[data-space=perso] #board{zoom:1}
#frise{display:grid;grid-template-columns:minmax(0,1fr);gap:10px;color:#f2f4f3;font:15px/1.35 Figtree,system-ui,sans-serif}
:is(#frise,#fiche) *{box-sizing:border-box}
:is(#frise,#fiche) button{font:inherit;color:inherit;border:0;background:none;padding:0;text-align:left;cursor:pointer;-webkit-tap-highlight-color:transparent;touch-action:manipulation}
:is(#frise,#fiche) :is(button,a):focus-visible{outline:2px solid #ffb78a;outline-offset:2px}
:is(#frise,#fiche) .st{fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;flex:none}
:is(#frise,#fiche) img[data-ai=ChatGPT]{filter:invert(1)}
.fr-tiles{display:grid;grid-template-columns:1fr 1fr;gap:10px}
#frise .fr-tiles button{display:flex;align-items:center;gap:5px;min-height:56px;padding:0 12px;border:1px solid #2e3138;border-radius:16px;background:#181a1e;transition:transform .18s cubic-bezier(.22,1,.36,1),background .2s}
#frise .fr-tiles button:active{transform:scale(.96);background:#242428}
.fr-tiles b{margin-left:3px;font-size:22px;font-weight:600;line-height:1;font-variant-numeric:tabular-nums}
.fr-tiles small{color:#a4aab3;font-size:13px;white-space:nowrap}
.fr-tiles .st{width:17px;height:17px}.fr-tiles img{width:13px;height:13px}
.fr-box{position:relative;padding:12px 14px 6px;border:1px solid #2e3138;border-radius:20px;background:#181a1e}
.fr-in{position:relative}
.fr-in:before{content:"";position:absolute;z-index:1;left:var(--now);top:20px;bottom:8px;width:2px;margin-left:-1px;background:#fff;pointer-events:none}
.fr-ax{position:relative;height:22px;color:#a4aab3;font-size:12.5px}
.fr-ax span{position:absolute;transform:translateX(-50%);white-space:nowrap}
.fr-ax .now{color:#fff;font-weight:600}
#frise .fr-p{display:block;width:100%;padding:9px 0 11px;border-radius:10px;transition:background .2s}
#frise .fr-p:active{background:#ffffff0a}
.fr-h{display:flex;align-items:center;gap:7px;position:relative;z-index:2;min-width:0}
.fr-h>.st{width:18px;height:18px;background:#181a1e}
.fr-h>b{font-size:14.5px;font-weight:600;background:#181a1e;white-space:nowrap}
.fr-h>small{padding-right:4px;background:#181a1e;color:#a4aab3;font-size:13px;white-space:nowrap;font-variant-numeric:tabular-nums}
.fr-n{display:flex;gap:10px;margin-left:auto;padding-left:4px;background:#181a1e;font-size:13.5px;font-weight:600;font-variant-numeric:tabular-nums}
.fr-n span{display:flex;align-items:center;gap:3px}.fr-n .z{color:#8a9099}
.fr-n .st{width:15px;height:15px;stroke-width:2}.fr-n img{width:14px;height:14px}.fr-n img~img{margin-left:-1px}
.fr-l{display:block;position:relative;height:20px;margin-top:6px;border-radius:6px;background:#ffffff08}
.fr-l i{position:absolute;top:0;bottom:0;border-radius:6px;background:color-mix(in srgb,var(--c) 26%,#181a1e);overflow:hidden}
.fr-l u{display:block;height:100%;background:var(--c);transform-origin:0 50%}
.fr-l em{position:absolute;top:0;padding:0 7px;color:#a4aab3;font:500 12px/20px Figtree,system-ui,sans-serif;white-space:nowrap}
.fr-l em.in{color:#f2f4f3}
/* Matière en fusion (reprise de l’ancienne grosse barre) : sombre à gauche, incandescente au bout de la partie faite. */
:is(.fr-l,.fi-bar) .fu{background:radial-gradient(70px 26px at 100% 100%,#ffbe5ae0,#ff781e66 45%,#ff5a1400),linear-gradient(90deg,#3a0d0280,#3a0d0200 75%),url(../shared/fusion.webp) 0 50%/300px 40px #d9500f}
.fr-l i.br{background:linear-gradient(#3b2a23,#261a15)}
.fr-l i.br:after{content:"";position:absolute;inset:0;border-radius:inherit;box-shadow:inset 0 0 0 1px #ffd7be47,inset 0 1px #ffd7be40;pointer-events:none}
#frise.neuf .fr-l u{animation:frIn .7s cubic-bezier(.22,1,.36,1) backwards}
@keyframes frIn{from{transform:scaleX(0)}}
#frise .fr-more{display:flex;align-items:center;justify-content:space-between;width:100%;min-height:48px;margin-top:4px;border-top:1px solid #2e3138;color:#a4aab3;font-size:14px}
.fr-more .st{width:16px;height:16px;transition:transform .2s}.fr-more[aria-expanded=true] .st{transform:rotate(90deg)}
/* Fiche : volet du bas, sous la barre « Valider » et le menu des IA (z-index 60 et 61) */
#fiche{position:fixed;inset:0;z-index:58;display:flex;align-items:flex-end;justify-content:center;visibility:hidden;color:#f2f4f3;font:15px/1.35 Figtree,system-ui,sans-serif;transition:visibility 0s .3s}
#fiche.on{visibility:visible;transition:none}
.fi-bg{position:absolute;inset:0;background:#000a;opacity:0;transition:opacity .25s;touch-action:none}
#fiche.on .fi-bg{opacity:1}
.fi{position:relative;display:flex;flex-direction:column;width:100%;max-width:560px;height:80dvh;padding:0 16px;border:1px solid #3a3e46;border-bottom:0;border-radius:26px 26px 0 0;background:#181a1e;transform:translateY(100%);transition:transform .32s cubic-bezier(.22,1,.36,1)}
#fiche.on .fi{transform:translateY(var(--dy,0))}
#fiche.tire .fi{transition:none}
.fi-top{flex:none;touch-action:none;cursor:grab}
.fi-top:before{content:"";display:block;width:40px;height:4px;margin:10px auto 6px;border-radius:2px;background:#5a5f68}
.fi-h{display:flex;align-items:center;gap:10px;min-height:44px}
.fi-h .st{width:24px;height:24px}
.fi-h h2{margin:0;font-size:19px;font-weight:600;line-height:1.2}
.fi-h>b{margin-left:auto;font-size:17px;font-weight:600;font-variant-numeric:tabular-nums}
.fi-h i{padding:0 7px;border:1.5px solid var(--c);border-radius:9px;font-size:12px;font-style:normal;line-height:18px}
#fiche .fi-x{display:grid;place-items:center;width:44px;height:44px;margin-right:-10px;border-radius:50%;color:#a4aab3}
.fi-x .st{width:20px;height:20px}
.fi-bar{display:block;height:7px;margin:4px 0 8px;border-radius:4px;background:#2e3138;overflow:hidden}
.fi-bar i{display:block;height:100%;border-radius:4px;background:var(--c)}
.fi-d{display:flex;justify-content:space-between;gap:10px;margin:0 0 12px;color:#a4aab3;font-size:14px}
.fi-d .late{color:#f0a19a}
.fi-seg{flex:none;position:relative;isolation:isolate;display:grid;grid-template-columns:1fr 1fr;padding:4px;border-radius:14px;background:#0b0c0f;box-shadow:inset 0 0 0 1px #2e3138}
.fi-seg:before{content:"";position:absolute;z-index:-1;top:4px;bottom:4px;left:4px;width:calc(50% - 4px);border-radius:10px;background:#8a3a14;transition:transform .22s cubic-bezier(.2,.8,.2,1)}
.fi-seg[data-on=ia]:before{transform:translateX(100%)}
#fiche .fi-seg button{min-height:44px;text-align:center;color:#a4aab3;font-weight:600}
#fiche .fi-seg [aria-selected=true]{color:#fff}
.fi-list{flex:1;min-height:0;margin:0 -16px;padding:4px 16px calc(170px + env(safe-area-inset-bottom));overflow-y:auto;overscroll-behavior:contain}
.fi-list .pc-t.pc-t{padding:0 4px;min-height:52px}
.fi-list .pc-t .pc-logo{align-self:flex-start;width:20px;height:20px;margin-top:9px;border-radius:50%;background:none}
.fi-list .pc-t .pc-logo.me{border:2px solid #6f757d}.fi-list .pc-t.tsk-on .pc-logo.me{border-color:#b5480f;background:#b5480f}
.fi-list .pc-logo.me svg{display:none}
.fi-list .pc-ai .pc-logo{width:28px;height:28px;border-radius:9px}
.fi-foot{display:flex;gap:10px;margin-top:16px}
#fiche .fi-foot>*{flex:1;display:grid;place-items:center;min-height:48px;border-radius:14px;background:#242428;color:#f2f4f3;font-weight:600;font-size:14px;text-decoration:none}
.fi-none{margin:18px 4px;color:#a4aab3}
@media (prefers-reduced-motion:reduce){#frise.neuf .fr-l u{animation:none}#fiche,.fi,.fi-bg,.fi-seg:before,.fr-more .st{transition:none!important}}`
document.head.append(Object.assign(document.createElement('style'),{textContent:CSS}))
const svg=(d,c='')=>'<svg class="st '+c+'" viewBox="0 0 24 24" aria-hidden="true">'+d+'</svg>'
const ME=svg('<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>'),CHEV=svg('<path d="M9 5l7 7-7 7"/>'),CLOSE=svg('<path d="M6 6l12 12M18 6L6 18"/>')
const TS=()=>window.taskSheet,ai=n=>'<img alt="'+(n==='Grok'?'Grok Bot':n)+'" data-ai="'+n+'" src="'+TS().LOGO[n]+'">'
const PC=()=>window.ProjectCards,logo=p=>svg(ProjectSpace.logo(p.id)),name=p=>shortNames[p.nom]||p.nom
const byLv=(a,b)=>TS().level(a)-TS().level(b),plural=(n,w)=>n+' '+w+(n>1?'s':'')
const DAY=864e5,noon=()=>dateOf(day(Date.now()))
// Tout ce qu’il faut savoir d’un projet, une seule fois.
function info(p){
 const up=updating(p),over=released(p)&&!up,pause=p.statut==='En pause',end=(up&&p.maj_fin)||p.fin,start=(up&&p.maj_debut)||p.debut
 const left=end?Math.round((dateOf(end)-noon())/DAY):null
 return {p,over,pause,hot:!over&&!pause,end,start,left,pct:Math.round(Math.max(0,Math.min(100,Number(up?p.maj_pct:p.pct)||0))),
  ver:up?p.maj_version:over?p.version||'V1':'',color:pause?'#868c95':over?'#43c78d':'#ff8a4a',
  toi:splitTasks(p.en_attente).sort(byLv),ia:splitTasks(p.prochaine_etape).sort(byLv),
  when:over?'En ligne':pause?'En pause':left==null?'Sans date':left<0?plural(-left,'jour')+' de retard':left===0?'Aujourd’hui':'J-'+left}
}
const whos=list=>TS().AIS.filter(n=>list.some(t=>TS().route(t)===n))
const host=$('frise');let foldOpen=false,first=true
function line(x,t0,span){
 const pos=d=>Math.max(0,Math.min(100,(dateOf(d)-t0)/span*100)),p=x.p,who=whos(x.ia)
 let bar=''
 if(x.end){
  const l=Math.min(96,pos(x.start||x.end)),r=Math.max(l+4,pos(x.end)),out=r<80
  bar='<i'+(x.hot?' class="br"':'')+' style="left:'+l+'%;width:'+(r-l)+'%"><u'+(x.hot?' class="fu"':'')+' style="width:'+x.pct+'%"></u></i>'+(x.over?'':'<em class="'+(out?'':'in')+'" style="'+(out?'left:'+r+'%':'right:'+(100-r)+'%')+'">'+short(x.end)+'</em>')
 }
 return '<button type="button" class="fr-p" data-pid="'+esc(p.id)+'" aria-haspopup="dialog" style="--c:'+x.color+'" aria-label="'+esc([name(p),x.pct+' %',plural(x.toi.length,'tâche')+' à toi',plural(x.ia.length,'tâche')+' aux IA',x.when].join(', '))+'">'
  +'<span class="fr-h">'+logo(p)+'<b>'+esc(name(p))+'</b><small>'+x.pct+' %'+(x.ver?' · '+esc(x.ver):'')+'</small><span class="fr-n"><span class="'+(x.toi.length?'':'z')+'">'+ME+x.toi.length+'</span><span class="'+(x.ia.length?'':'z')+'">'+(who.map(ai).join('')||'IA ')+x.ia.length+'</span></span></span>'
  +'<span class="fr-l">'+bar+'</span></button>'
}
function render(){
 if(!TS()||!PC())return
 const all=ProjectSpace.sort(allProjects).map(info),live=all.filter(x=>!x.over&&!x.pause),rest=all.filter(x=>x.over||x.pause)
 const now=+noon(),t0=now-30*DAY,span=75*DAY,at=t=>(t-t0)/span*100,months=[]
 for(let d=new Date(t0),m=new Date(d.getFullYear(),d.getMonth()+1,1,12);+m<t0+span;m=new Date(m.getFullYear(),m.getMonth()+1,1,12))if(Math.abs(at(+m)-40)>9&&at(+m)<96)months.push('<span style="left:'+Math.max(6,Math.min(93,at(+m)))+'%">'+m.toLocaleDateString('fr-CH',{month:'short'})+'</span>')
 const n=k=>all.reduce((s,x)=>s+x[k].length,0)
 host.innerHTML='<div class="fr-tiles"><button type="button" data-all="toi" aria-haspopup="dialog" aria-label="'+plural(n('toi'),'tâche')+' à toi : tout voir">'+ME+'<b>'+n('toi')+'</b><small>à moi</small></button>'
  +'<button type="button" data-all="ia" aria-haspopup="dialog" aria-label="'+plural(n('ia'),'tâche')+' aux IA : tout voir">'+whos(all.flatMap(x=>x.ia)).map(ai).join('')+'<b>'+n('ia')+'</b><small>aux IA</small></button></div>'
  +'<div class="fr-box"><div class="fr-in" style="--now:'+at(now)+'%"><div class="fr-ax" aria-hidden="true">'+months.join('')+'<span class="now" style="left:'+at(now)+'%">auj.</span></div>'
  +(live.map(x=>line(x,t0,span)).join('')||'<p class="fi-none">Aucun projet en cours.</p>')+(foldOpen?rest.map(x=>line(x,t0,span)).join(''):'')+'</div>'
  +(rest.length?'<button type="button" class="fr-more" aria-expanded="'+foldOpen+'"><span>En pause et terminés · '+rest.length+'</span>'+CHEV+'</button>':'')+'</div>'
 if(first&&all.length){first=false;if(!window.Memo?.affiche)host.classList.add('neuf');setTimeout(()=>host.classList.remove('neuf'),900)}
 TS().onRefresh(()=>load())
 if(sheet.classList.contains('on'))paint()
}
host.onclick=e=>{
 const tile=e.target.closest('[data-all]'),p=e.target.closest('[data-pid]')
 if(tile)open(null,tile.dataset.all,tile)
 else if(p){const x=info(allProjects.find(q=>q.id===p.dataset.pid));open(p.dataset.pid,x.toi.length||!x.ia.length?'toi':'ia',p)}
 else if(e.target.closest('.fr-more')){foldOpen=!foldOpen;render();host.querySelector('.fr-more').focus({preventScroll:true})}
}
// ---------- Fiche ----------
const sheet=document.createElement('div')
sheet.id='fiche';sheet.setAttribute('role','dialog');sheet.setAttribute('aria-modal','true');sheet.setAttribute('aria-labelledby','fiTitle')
sheet.innerHTML='<div class="fi-bg"></div><div class="fi"><div class="fi-top"></div><div class="fi-seg" role="tablist"><button type="button" role="tab" data-tab="toi" aria-controls="fiList"></button><button type="button" role="tab" data-tab="ia" aria-controls="fiList"></button></div><div class="fi-list" id="fiList" role="tabpanel"></div></div>'
document.body.append(sheet)
const q=s=>sheet.querySelector(s);let pid=null,tab='toi',from=null,quiet=[]
function paint(){
 const p=pid&&allProjects.find(x=>x.id===pid);if(pid&&!p){close();return}
 const all=(p?[p]:ProjectSpace.sort(allProjects)).map(info),x=all[0],sum=k=>all.reduce((n,y)=>n+y[k].length,0)
 q('.fi-top').innerHTML=(p?'<div class="fi-h" style="--c:'+x.color+'">'+logo(p)+'<h2 id="fiTitle">'+esc(name(p))+'</h2>'+(x.ver?'<i>'+esc(x.ver)+'</i>':'')+'<b>'+x.pct+' %</b>':'<div class="fi-h"><h2 id="fiTitle">Toutes les tâches</h2><b></b>')+'<button type="button" class="fi-x" aria-label="Fermer">'+CLOSE+'</button></div>'
  +(p?'<span class="fi-bar" style="--c:'+x.color+'"><i'+(x.hot?' class="fu"':'')+' style="width:'+x.pct+'%"></i></span><p class="fi-d"><span>'+(x.start&&x.end?short(x.start)+' → '+short(x.end):x.end?short(x.end):'')+'</span><span class="'+(x.left<0&&!x.over&&!x.pause?'late':'')+'">'+x.when+'</span></p>':'<p class="fi-d">Priorité, puis échéance la plus proche</p>')
 q('.fi-seg').dataset.on=tab
 sheet.querySelectorAll('[data-tab]').forEach(b=>{const on=b.dataset.tab===tab;b.setAttribute('aria-selected',String(on));b.tabIndex=on?0:-1;b.textContent=(b.dataset.tab==='toi'?'À moi ':'Aux IA ')+sum(b.dataset.tab)})
 const rows=all.flatMap(y=>y[tab].map(t=>({p:y.p,t}))).sort((a,b)=>byLv(a.t,b.t)),row=r=>PC().row(r.p,r.t,tab,p?'':name(r.p))
 const list=q('.fi-list'),top=list.scrollTop
 list.innerHTML=(tab==='toi'?rows.map(row).join(''):TS().AIS.map(n=>{const l=rows.filter(r=>TS().route(r.t)===n);return l.length?'<div class="fi-g"><button type="button" class="pc-ai">'+PC().logo(n)+'<span>'+(n==='Grok'?'Grok Bot':n)+' <span class="n">'+l.length+'</span></span><span class="all">Tout cocher</span></button>'+l.map(row).join('')+'</div>':''}).join(''))||'<p class="fi-none">'+(tab==='toi'?'Rien ne t’attend ici.':'Aucune tâche pour les IA.')+'</p>'
 if(p)list.insertAdjacentHTML('beforeend','<div class="fi-foot">'+(window.Historique?.of(p.id).length?'<button type="button" data-histo>Historique</button>':'')+'<a href="../cockpit/#projets">Modifier le projet</a></div>')
 list.scrollTop=top;TS().sync(list)
}
function open(id,k,at){
 PC().style();pid=id;tab=k;from=at;q('.fi-list').scrollTop=0;paint()
 // Le reste de la page ne répond plus ; la barre « Valider », le menu des IA et les messages restent touchables.
 quiet=[...document.body.children].filter(e=>e!==sheet&&!e.inert&&!e.matches('script,style,dialog,[class^=tsk],[class^=mi-]'));quiet.forEach(e=>e.inert=true)
 sheet.style.removeProperty('--dy');sheet.classList.add('on');q('.fi-x').focus({preventScroll:true})
 history.pushState({fiche:1},'')
}
function hide(){
 if(!sheet.classList.contains('on'))return
 TS().close();sheet.classList.remove('on','tire');quiet.forEach(e=>e.inert=false);quiet=[]
 const back=pid?host.querySelector('[data-pid="'+CSS_(pid)+'"]'):host.querySelector('[data-all="'+tab+'"]');(back||from)?.focus?.({preventScroll:true})
}
const CSS_=s=>window.CSS.escape(s)
// Le bouton Retour d’Android ferme la fiche.
function close(){if(history.state?.fiche)history.back();else hide()}
addEventListener('popstate',hide)
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&sheet.classList.contains('on')&&!document.querySelector('.tsk.on'))close()})
sheet.onkeydown=e=>{
 if((e.key==='Enter'||e.key===' ')&&e.target.matches('.pc-t')){e.preventDefault();e.target.click()}
 if((e.key==='ArrowLeft'||e.key==='ArrowRight')&&e.target.matches('[data-tab]')){tab=tab==='toi'?'ia':'toi';q('.fi-list').scrollTop=0;paint();q('[data-tab='+tab+']').focus()}
}
const task=l=>{const [id,kind]=l.dataset.pk.split('¦'),p=allProjects.find(x=>x.id===id);return {anchor:l,projectId:id,projectName:p?.nom,status:p?[p.statut,(+p.pct||0)+' %'].filter(Boolean).join(' · '):'',kind,item:l.dataset.item,onChange:()=>load()}}
sheet.onclick=e=>{
 const at=s=>e.target.closest(s)
 if(at('.fi-bg')||at('.fi-x')){close();return}
 const b=at('[data-tab]');if(b){tab=b.dataset.tab;q('.fi-list').scrollTop=0;paint();return}
 if(at('[data-histo]')){const id=pid;close();setTimeout(()=>Historique.openFor(id),60);return}
 // Nom de l’IA : coche ses tâches, sauf celles qui attendent Damien.
 const g=at('.pc-ai');if(g){const l=[...g.parentElement.querySelectorAll('.pc-t')],free=l.filter(x=>!x.classList.contains('wait'));TS().pickMany((free.length?free:l).map(task));return}
 const l=at('.pc-t');if(l)TS().pick(task(l))
}
// Tirer l’en-tête vers le bas ferme la fiche.
let g=null;const head=q('.fi-top')
head.onpointerdown=e=>{if(!e.button&&!e.target.closest('button'))g={y:e.clientY,t:performance.now(),d:0};if(g)head.setPointerCapture(e.pointerId)}
head.onpointermove=e=>{if(!g)return;g.d=Math.max(0,e.clientY-g.y);sheet.classList.add('tire');sheet.style.setProperty('--dy',g.d+'px')}
head.onpointerup=head.onpointercancel=()=>{if(!g)return;const quick=g.d>40&&g.d/(performance.now()-g.t)>.5;sheet.classList.remove('tire');if(g.d>120||quick)close();else sheet.style.setProperty('--dy','0px');g=null}
window.projetsPage={render,open}
if(allProjects.length)render()
})()
