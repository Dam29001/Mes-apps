// Tâches et projets de la maison dans le Dashboard famille (repris de Household › Tâches et Projets).
// Mêmes données que Household : docs · household/tasks et household/projects. Les champs non affichés
// (catégorie, personne, objectif, journal) sont gardés tels quels à l’enregistrement.
;(()=>{
const CSS=`.ms-head{display:flex;align-items:center;justify-content:space-between;gap:12px}
.ms-p{border-top:1px solid var(--line)}
.ms-p:first-child{border-top:0}
.ms-t{display:flex;align-items:center;gap:12px;width:100%;min-height:56px;padding:8px 0;border:0;background:none;color:var(--ink);font:600 16px/1.35 Figtree,system-ui,sans-serif;text-align:left;cursor:pointer}
.ms-t span{flex:1;min-width:0}
.ms-t small{flex:none;color:var(--mute);font-size:14px;font-weight:500;font-variant-numeric:tabular-nums}
.ms-t svg{flex:none;width:18px;height:18px;transition:transform .2s}
.ms-t[aria-expanded=true] svg{transform:rotate(90deg)}
.ms-s{display:flex;align-items:center;gap:10px;width:100%;min-height:48px;padding:6px 0;border:0;background:none;color:var(--ink);font:500 15px/1.4 Figtree,system-ui,sans-serif;text-align:left;cursor:pointer}
.ms-s i{flex:none;display:grid;place-items:center;width:24px;height:24px;border:2px solid #7d838c;border-radius:50%;box-sizing:border-box}
.ms-s i svg{width:14px;height:14px;fill:none;stroke:#0e1013;stroke-width:3.4;stroke-linecap:round;stroke-linejoin:round;opacity:0}
.ms-s[aria-checked=true]{color:var(--mute)}
.ms-s[aria-checked=true] i{background:#dfe4ea;border-color:#dfe4ea}
.ms-s[aria-checked=true] i svg{opacity:1}
.ms-line{display:block;width:100%;min-height:48px;border:0;background:none;color:var(--ink);font:600 15px Figtree,system-ui,sans-serif;text-align:left;cursor:pointer}
.ms-new{border-top:1px solid var(--line)}
.ms-add{flex:none;min-height:44px;padding:0 18px;border:0;border-radius:999px;background:#ff8a4a;color:#1a0702;font:700 15px Figtree,system-ui,sans-serif;cursor:pointer}
#taches .head .ms-add{padding:0 18px!important;border:0!important;border-radius:999px!important;color:#1a0702!important;opacity:1}
#taches .card+.card{margin-top:12px}
#maisonDlg{box-sizing:border-box;width:min(440px,calc(100% - 24px));max-height:calc(100dvh - 24px);margin:auto;padding:20px;border:1px solid #2e3138;border-radius:22px;background:#181a1e;color:#f2f4f3;font:500 16px/1.4 Figtree,system-ui,sans-serif;overflow:auto}
#maisonDlg::backdrop{background:#050608b8}
#maisonDlg h2{margin:0 0 14px;font-size:20px}
#maisonDlg label{display:block;margin:0 0 14px;color:#b4b8bf;font-size:14px}
#maisonDlg :is(input:not([type=checkbox]),select,textarea){display:block;box-sizing:border-box;width:100%;min-height:48px;margin-top:6px;padding:10px 12px;border:1px solid #3a3e46;border-radius:12px;background:#24272c;color:#f2f4f3;font:inherit;font-size:16px;color-scheme:dark}
#maisonDlg label.ck{display:flex;align-items:center;gap:10px;min-height:44px;color:#f2f4f3;font-size:16px}
#maisonDlg label.ck input{width:22px;height:22px;accent-color:#ff8a4a}
#maisonDlg footer{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
#maisonDlg footer .ms-add{flex:1 1 auto}
#maisonDlg .ms-no{min-height:44px;padding:0 14px;border:0;background:none;color:#dfe4ea;font:600 15px Figtree,system-ui,sans-serif;cursor:pointer}
#maisonDlg [role=alert]{margin:0 0 12px;color:#ffb4ab;font-size:15px}
#maisonDlg [role=alert]:empty{display:none}
:is(.ms-t,.ms-s,.ms-line,.ms-add,.ms-no):focus-visible{outline:2px solid #ffb78a;outline-offset:2px}
/* Tâche : petite pop-up accrochée au bouton (comme le menu des logos), rangée micro du chat Agenda (.ac) */
.tkp.ac{position:absolute;z-index:61;box-sizing:border-box;margin:0;padding:10px;border:1px solid #2e2e33;border-radius:28px;background:#202024;box-shadow:0 16px 40px #000d,0 2px 6px #0008;opacity:0;transform:perspective(900px) rotateX(-10deg) scale(.94);transform-origin:var(--ax) 0;transition:opacity .14s,transform .3s cubic-bezier(.2,.9,.25,1.08)}
.tkp.on{opacity:1;transform:none}
.tkp::before{content:'';position:absolute;top:-7px;left:var(--ax);width:12px;height:12px;margin-left:-6px;border:solid #2e2e33;border-width:1px 0 0 1px;border-radius:3px 0 0;background:#202024;transform:rotate(45deg)}
.tkp:focus{outline:none}
.tkp-o{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:4px;margin-top:8px}
.tkp-o button{position:relative;display:grid;justify-items:center;align-content:center;gap:5px;min-width:0;min-height:60px;padding:0 2px;border-radius:18px;background:none;color:#b4b8bf;font:600 13px/1.1 Figtree,system-ui,sans-serif;white-space:nowrap;transition:color .18s,background-color .18s,transform .12s}
.tkp-o button.v{background:#4a2616;color:#ffcfb0}
.tkp-o button:active{transform:scale(.95)}
.tkp-o [data-o=prio].v svg{fill:currentColor}
.tkp input[type=date]{position:absolute;inset:auto 0 0;width:100%;height:1px;min-height:0;padding:0;border:0;opacity:0;pointer-events:none}
.tkp .ac-send.pret{background:#ff8a4a!important;color:#1a0702!important}
.tkp [role=alert]{margin:8px 6px 2px;color:#ffb4ab;font-size:14px}
.tkp [role=alert]:empty{display:none}
.tkp button:focus-visible{outline:2px solid #ffb78a;outline-offset:1px}
@media (prefers-reduced-motion:reduce){.ms-t svg{transition:none}.tkp.ac{transform:none;transition:opacity .1s}}`
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8)
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')
const today=()=>iso(new Date()),plus1=()=>{const d=new Date();d.setDate(d.getDate()+1);return iso(d)}
const TICK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>'
const GO='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6l-6 6"/></svg>'
const REC=[['','Une fois'],['day','Par jour'],['week','Par sem.'],['month','Par mois']]
const ic=d=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+d+'</svg>'
const IC={mic:ic('<path d="M9 5a3 3 0 0 1 6 0v5a3 3 0 0 1-6 0zM5 10a7 7 0 0 0 14 0M8 21h8M12 17v4"/>'),stop:ic('<rect x="7" y="7" width="10" height="10" rx="2" fill="currentColor"/>'),ok:ic('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
 due:ic('<path d="M5 6h14a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1zM4 11h16M8 3v4M16 3v4"/>'),famille:ic('<path d="M4 11l8-7l8 7v8a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1zM10 20v-6h4v6"/>'),perso:ic('<path d="M8 8a4 4 0 1 0 8 0a4 4 0 1 0-8 0M5 20a7 7 0 0 1 14 0"/>'),rec:ic('<path d="M4 12V9a3 3 0 0 1 3-3h13M17 3l3 3l-3 3M20 12v3a3 3 0 0 1-3 3H4M7 21l-3-3l3-3"/>'),prio:ic('<path d="M5 21V4M5 4h13l-3 5l3 5H5"/>'),del:ic('<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>')}
// « Acheter des couches demain, perso, urgent, chaque semaine » → les choix, et le titre sans ces mots.
function lire(q){
 const o={};let s=' '+q+' '
 const take=(re,f)=>{s=s.replace(re,(...m)=>{f(m);return ' '})}
 take(/[\s,]+(?:chaque|tous les|toutes les|par)\s+(jour|semaine|mois)s?(?=[\s,.!])/i,m=>o.rec={jour:'day',semaine:'week',mois:'month'}[m[1].toLowerCase()])
 take(/[\s,]+(?:c.est\s+)?(?:urgente?|priorité haute|prioritaire)(?=[\s,.!])/i,()=>o.prio='h')
 take(/[\s,]+(?:pour\s+(?:la\s+|le\s+)?)?(famille|perso|personnel(?:le)?)(?=[\s,.!]*$)/i,m=>o.pour=/^f/i.test(m[1])?'famille':'perso')
 const n=window.AgendaChat?.read(s.trim(),today())||{title:s.trim()}
 if(n.date)o.due=n.date
 o.t=n.title+(n.title&&n.start?' à '+n.start.replace(/^0/,'').replace(':',' h ').replace(' 00',''):'')
 return o
}
// Prochaine date d’une tâche répétée : après aujourd’hui, en gardant le rythme (31 janvier → 28 février).
function nextDue(t,from=today()){
 const base=new Date((t.due||from)+'T12:00:00'),d0=base.getDate()
 for(let n=1;n<5000;n++){
  const d=new Date(base)
  if(t.rec==='month'){d.setDate(1);d.setMonth(base.getMonth()+n);d.setDate(Math.min(d0,new Date(d.getFullYear(),d.getMonth()+1,0).getDate()))}
  else d.setDate(d0+n*(t.rec==='week'?7:1))
  if(iso(d)>from)return iso(d)
 }
 return from
}
// Données à enregistrer quand une tâche est cochée. Une tâche répétée avance d’une période au lieu de disparaître.
function check(data,on){
 if(data.rec)return on?{...data,hist:[...(data.hist||[]).filter(x=>x!==today()),today()].slice(-60),due:nextDue(data)}:data
 return {...data,done:on,doneAt:on?today():null}
}
function mount({client,projects:box,add,onChange,perso=()=>false}){
 document.head.append(Object.assign(document.createElement('style'),{textContent:CSS}))
 const dlg=document.createElement('dialog');dlg.id='maisonDlg';dlg.setAttribute('aria-labelledby','maisonH');document.body.append(dlg)
 let rows=[];const open=new Set()
 async function put(coll,data){
  const r=await client().from('docs').upsert({app:'household',coll,id:data.id,data,updated_at:new Date().toISOString()})
  if(r?.error)throw r.error
 }
 async function drop(coll,id){
  const r=await client().from('docs').delete().eq('app','household').eq('coll',coll).eq('id',id)
  if(r?.error)throw r.error
 }
 // Une seule fenêtre à la fois. `read` renvoie les données, ou un message si un champ manque.
 function sheet(title,fields,go,read,coll,removeId){
  dlg.innerHTML='<form method="dialog" novalidate><h2 id="maisonH">'+title+'</h2>'+fields+'<p role="alert"></p><footer><button type="submit" class="ms-add">'+go+'</button>'+(removeId?'<button type="button" class="ms-no" data-del>Supprimer</button>':'')+'<button type="button" class="ms-no" data-x>Annuler</button></footer></form>'
  const form=dlg.querySelector('form'),alert=dlg.querySelector('[role=alert]')
  const run=async fn=>{
   const b=[...dlg.querySelectorAll('button')];b.forEach(x=>x.disabled=true);alert.textContent=''
   try{if(!client())throw Error('hors ligne');await fn();dlg.close();await onChange?.()}
   catch{alert.textContent='Pas enregistré. Vérifie ta connexion et réessaie.'}
   finally{b.forEach(x=>x.disabled=false)}
  }
  form.onsubmit=e=>{e.preventDefault();const d=read(new FormData(form));if(typeof d==='string'){alert.textContent=d;return}run(()=>put(coll,d))}
  dlg.querySelector('[data-x]').onclick=()=>dlg.close()
  const del=dlg.querySelector('[data-del]')
  if(del)del.onclick=()=>{if(!del.dataset.sure){del.dataset.sure='1';del.textContent='Confirmer la suppression';return}run(()=>drop(coll,removeId))}
  dlg.showModal();dlg.querySelector('input,textarea').focus()
 }
 let shut=null
 function editTask(data,at=add){
  if(shut){const same=shut.at===at;shut();if(same)return}
  const t={...(data||{id:uid(),t:'',cat:'maison',due:today(),rec:'',prio:'',note:'',done:false})},main=new Set()
  let pour='famille',rec=null,busy=false,sure=false
  const p=document.createElement('div');p.className='ac tkp';p.tabIndex=-1;p.setAttribute('role','dialog');p.setAttribute('aria-label',data?'Modifier la tâche':'Nouvelle tâche')
  const o=(k,h='')=>'<button type="button" data-o="'+k+'">'+h+'</button>'
  p.innerHTML='<div class="ac-row"><button type="button" class="ac-mic" aria-label="Dicter la tâche" aria-pressed="false">'+IC.mic+'</button><input type="text" aria-label="Tâche" placeholder="Dis ou écris…" maxlength="140" autocomplete="off" enterkeyhint="done"><button type="button" class="ac-send" aria-label="'+(data?'Enregistrer':'Ajouter')+' la tâche">'+IC.ok+'</button></div><div class="tkp-o">'+o('due')+(!data&&perso()?o('pour'):'')+o('rec')+o('prio')+(data?o('del'):'')+'</div><input type="date" tabindex="-1" aria-hidden="true"><p role="alert"></p>'
  const $=q=>p.querySelector(q),input=$('input[type=text]'),mic=$('.ac-mic'),ok=$('.ac-send'),date=$('input[type=date]'),alert=$('[role=alert]')
  input.value=t.t||''
  const set=(k,icon,txt,v,label)=>{const b=$('[data-o='+k+']');if(!b)return;b.innerHTML=icon+'<span>'+txt+'</span>';b.classList.toggle('v',!!v);b.setAttribute('aria-label',label+' : '+txt)}
  function show(){
   const d=!t.due?'Sans date':t.due===today()?'Aujourd’hui':t.due===plus1()?'Demain':new Date(t.due+'T12:00:00').toLocaleDateString('fr-CH',{weekday:'short',day:'numeric',month:'short'}).replace(/\.$/,'')
   set('due',IC.due,d,t.due&&t.due!==today(),'Date');set('pour',IC[pour],pour==='perso'?'Perso':'Famille',pour==='perso','Pour qui')
   set('rec',IC.rec,REC.find(x=>x[0]===(t.rec||''))[1],t.rec,'Répétition');set('prio',IC.prio,'Urgent',t.prio==='h','Priorité');$('[data-o=prio]').setAttribute('aria-pressed',t.prio==='h')
   set('del',IC.del,sure?'Sûr ?':'Supprimer',sure,'Tâche');ok.classList.toggle('pret',!!input.value.trim())
  }
  // Ce qui est dit ou écrit règle les choix, sauf ceux déjà touchés du doigt.
  function comprendre(){
   if(data)return{t:input.value.trim()}
   const n=lire(input.value);for(const k of['due','rec','prio'])if(!main.has(k))t[k]=n[k]??(k==='due'?today():'')
   if(!main.has('pour')&&perso())pour=n.pour||'famille'
   return n
  }
  const run=async fn=>{
   if(busy)return;busy=true;ok.disabled=true;alert.textContent=''
   try{if(!client())throw Error('hors ligne');await fn();shut?.();await onChange?.()}
   catch{alert.textContent='Pas enregistré. Vérifie ta connexion et réessaie.'}
   finally{busy=false;ok.disabled=false}
  }
  function save(){
   const n=comprendre();show()
   if(!n.t){alert.textContent='Dis ou écris la tâche.';return}
   run(()=>put('tasks',{...t,t:n.t,...(!data&&pour==='perso'?{pour}:{})}))
  }
  function talk(){
   if(rec)return rec.stop()
   const R=window.SpeechRecognition||window.webkitSpeechRecognition
   if(!R){alert.textContent='Micro indisponible ici. Ouvre la page dans Chrome, ou écris la tâche.';input.focus();return}
   let bad='';const on=v=>{mic.classList.toggle('on',v);mic.setAttribute('aria-pressed',v);mic.setAttribute('aria-label',v?'Arrêter':'Dicter la tâche');mic.innerHTML=v?IC.stop:IC.mic;input.placeholder=v?'J’écoute…':'Dis ou écris…'}
   rec=new R();rec.lang='fr-CH';rec.interimResults=true;alert.textContent=''
   rec.onresult=e=>{let q='';for(const r of e.results)q+=r[0].transcript;input.value=q.trim();comprendre();show()}
   rec.onerror=e=>{bad=e.error}
   rec.onend=()=>{rec=null;on(false);if(!p.isConnected)return
    if(bad==='not-allowed'||bad==='service-not-allowed')alert.textContent='Le micro est bloqué. Autorise-le dans Chrome, puis réessaie.'
    else if(!input.value.trim()){if(bad!=='aborted')alert.textContent='Je n’ai rien entendu. Réessaie.'}
    // Titre propre ; ce qui a été compris reste dans les choix.
    else{const n=comprendre();if(n.t){input.value=n.t;['due','rec','prio','pour'].forEach(k=>{if(n[k])main.add(k)})}show()}}
   try{input.value='';show();rec.start();on(true)}catch{rec=null;on(false)}
  }
  mic.onclick=talk;ok.onclick=()=>rec?rec.stop():save()
  input.oninput=()=>{alert.textContent='';comprendre();show()}
  input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();save()}}
  date.onchange=()=>{t.due=date.value;main.add('due');show()}
  p.querySelector('.tkp-o').onclick=e=>{
   const k=e.target.closest('[data-o]')?.dataset.o;if(!k)return
   if(k==='del'){if(!sure){sure=true;show();return}return run(()=>drop('tasks',t.id))}
   if(k==='due'){date.value=t.due||'';try{date.showPicker()}catch{date.focus()}return}
   main.add(k)
   if(k==='pour')pour=pour==='perso'?'famille':'perso'
   if(k==='prio')t.prio=t.prio==='h'?'':'h'
   if(k==='rec')t.rec=REC[(REC.findIndex(x=>x[0]===(t.rec||''))+1)%REC.length][0]
   show()
  }
  // Place : sous le bouton touché, dans l'écran.
  show();document.body.append(p)
  const a=at.getBoundingClientRect(),W=document.documentElement.clientWidth,w=Math.min(360,W-24),left=Math.max(12,Math.min(a.left+a.width/2-w/2,W-w-12))
  p.style.cssText='width:'+w+'px;left:'+(left+scrollX)+'px;top:'+(a.bottom+scrollY+12)+'px;--ax:'+Math.max(26,Math.min(a.left+a.width/2-left,w-26))+'px'
  requestAnimationFrame(()=>p.classList.add('on'));p.focus({preventScroll:true});p.scrollIntoView({block:'nearest'})
  const out=e=>{if(!p.contains(e.target)&&!at.contains(e.target))shut?.()},esc=e=>{if(e.key==='Escape'){shut?.();at.focus?.()}}
  document.addEventListener('pointerdown',out,true);document.addEventListener('keydown',esc);window.addEventListener('hashchange',out)
  shut=()=>{shut=null;rec?.abort();document.removeEventListener('pointerdown',out,true);document.removeEventListener('keydown',esc);window.removeEventListener('hashchange',out);p.classList.remove('on');p.inert=true;setTimeout(()=>p.remove(),160)}
  shut.at=at
 }
 function newProject(){
  sheet('Nouveau projet maison','<label>Projet<input name="title" maxlength="100" autocomplete="off"></label><label>Étapes, une par ligne<textarea name="steps" rows="5"></textarea></label>','Créer le projet',
   f=>{const title=String(f.get('title')).trim();return title?{id:uid(),title,goal:'',em:'📦',ico:'1f4e6',prio:'moyenne',tags:['projet','maison'],log:[],created:today(),steps:String(f.get('steps')).split('\n').map(s=>s.trim()).filter(Boolean).map(t=>({t,d:false}))}:'Écris le nom du projet.'},'projects')
 }
 function newStep(p){
  sheet('Nouvelle étape','<label>Étape<input name="t" maxlength="140" autocomplete="off"></label>','Ajouter l’étape',
   f=>{const t=String(f.get('t')).trim();return t?{...p,steps:[...p.steps,{t,d:false}]}:'Écris l’étape.'},'projects')
 }
 function removeProject(p){
  sheet('Modifier le projet','<label>Projet<input name="title" maxlength="100" autocomplete="off" value="'+esc(p.name||p.title)+'"></label>','Enregistrer le projet',
   f=>{const n=String(f.get('title')).trim();return n?{...p,title:n,...(p.name?{name:n}:{})}:'Écris le nom du projet.'},'projects',p.id)
 }
 function paint(){
  box.innerHTML=rows.map(p=>{const done=p.steps.filter(s=>s.d).length,on=open.has(p.id)
   return '<div class="ms-p" data-id="'+esc(p.id)+'"><button type="button" class="ms-t" aria-expanded="'+on+'"><span>'+esc(p.name||p.title)+'</span><small>'+done+' / '+p.steps.length+'</small>'+GO+'</button>'
    +(on?p.steps.map((s,i)=>'<button type="button" class="ms-s" role="checkbox" aria-checked="'+!!s.d+'" data-step="'+i+'"><i>'+TICK+'</i>'+esc(s.t)+'</button>').join('')+'<button type="button" class="ms-line" data-do="step">+ Étape</button><button type="button" class="ms-line" data-do="edit">Modifier le projet</button>':'')+'</div>'}).join('')
   +'<button type="button" class="ms-line ms-new" data-do="new">+ Projet maison</button>'
 }
 box.onclick=async e=>{
  const b=e.target.closest('button');if(!b)return
  if(b.dataset.do==='new')return newProject()
  const p=rows.find(x=>x.id===b.closest('.ms-p')?.dataset.id);if(!p)return
  if(b.dataset.do==='step')return newStep(p)
  if(b.dataset.do==='edit')return removeProject(p)
  if(b.dataset.step==null){open.has(p.id)?open.delete(p.id):open.add(p.id);paint();box.querySelector('[data-id="'+CSS_escape(p.id)+'"] .ms-t')?.focus({preventScroll:true});return}
  const s=p.steps[+b.dataset.step];s.d=!s.d;paint()
  box.querySelector('[data-id="'+CSS_escape(p.id)+'"] [data-step="'+b.dataset.step+'"]')?.focus({preventScroll:true})
  try{await put('projects',p)}catch{s.d=!s.d;paint();window.taskSheet?.toast('Étape non enregistrée. Réessaie.')}
 }
 add.onclick=()=>editTask()
 return{editTask,show(docs){rows=(docs||[]).map(d=>({...d.data,id:d.id})).filter(p=>Array.isArray(p.steps)).sort((a,b)=>String(a.created).localeCompare(String(b.created)));paint()}}
}
const CSS_escape=v=>window.CSS.escape(v)
window.Maison={mount,check,nextDue,lire}
})()
