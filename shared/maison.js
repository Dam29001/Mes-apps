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
/* Fiche tâche : volet du bas sur téléphone, un appui par choix */
#maisonDlg.tk{width:min(440px,calc(100% - 24px));padding:18px 18px 20px;border-radius:28px;background:linear-gradient(#1d2025,#15171a);box-shadow:inset 0 1px #ffffff14,0 24px 60px #000a}
#maisonDlg.tk .tk-top{display:flex;align-items:center;justify-content:space-between;margin:0 0 12px}
#maisonDlg.tk h2{margin:0;font-size:20px;font-weight:600;letter-spacing:-.01em}
.tk-x{display:grid;place-items:center;width:44px;height:44px;margin:-6px -8px -6px 0;border:0;border-radius:14px;background:none;color:#b4b8bf;cursor:pointer}
.tk svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;flex:none}
#maisonDlg.tk input.tk-name{min-height:58px;margin:0 0 18px;padding:0 16px;border:1px solid #33373e;border-radius:18px;background:#0e1013;font-size:18px;font-weight:600}
#maisonDlg.tk input.tk-name::placeholder{color:#8b9098;font-weight:500;opacity:1}
#maisonDlg.tk input.tk-name:focus{outline:2px solid #ffb78a;outline-offset:0}
.tk fieldset{min-width:0;margin:0 0 18px;padding:0;border:0}
.tk legend{padding:0;margin:0 0 8px;color:#b4b8bf;font-size:14px;font-weight:500}
.tk-seg{display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));gap:4px;padding:4px;border-radius:18px;background:#0e1013;box-shadow:inset 0 0 0 1px #ffffff0d}
#maisonDlg.tk .tk-seg label,.tk-d{position:relative;display:flex;align-items:center;justify-content:center;gap:8px;min-height:46px;margin:0;padding:0 6px;border:0;border-radius:14px;background:none;color:#c3c7cc;font:600 15px/1.2 Figtree,system-ui,sans-serif;text-align:center;cursor:pointer;transition:background-color .18s,color .18s,transform .12s}
#maisonDlg.tk .tk-seg input[type=radio]{position:absolute;inset:0;width:100%;height:100%;min-height:0;margin:0;opacity:0;cursor:pointer}
#maisonDlg.tk .tk-seg label:has(:checked),.tk-d[aria-pressed=true]{background:#8a3a14;color:#fff;box-shadow:inset 0 1px #ffffff24}
.tk-seg label:has(:focus-visible),.tk-d:focus-visible,.tk-x:focus-visible{outline:2px solid #ffb78a;outline-offset:1px}
.tk-seg :is(label,.tk-d):active{transform:scale(.97)}
#maisonDlg.tk .tk-seg input[type=date]{position:absolute;inset:auto 0 0;width:100%;height:1px;min-height:0;margin:0;padding:0;border:0;opacity:0;pointer-events:none}
#maisonDlg.tk label.tk-prio{display:flex;align-items:center;gap:10px;min-height:52px;margin:0 0 18px;padding:0 4px;color:#f2f4f3;font-size:16px;font-weight:600;cursor:pointer}
.tk-prio span{flex:1}
.tk-prio svg{color:#8b9098;transition:color .18s}
.tk-prio:has(:checked) svg{color:#ff8a4a;fill:#ff8a4a}
#maisonDlg.tk .tk-prio input{appearance:none;flex:none;width:52px;height:32px;min-height:0;margin:0;padding:0;border:0;border-radius:16px;background:radial-gradient(circle at 16px 50%,#f2f4f3 11.5px,transparent 12px) #3a3e46;transition:background-position .2s,background-color .2s;cursor:pointer}
#maisonDlg.tk .tk-prio input:checked{background:radial-gradient(circle at 36px 50%,#fff 11.5px,transparent 12px) #c9480f}
#maisonDlg.tk .tk-prio input:focus-visible{outline:2px solid #ffb78a;outline-offset:2px}
#maisonDlg.tk footer .ms-add{min-height:54px;border-radius:18px;font-size:16px}
@media(max-width:760px){
 #maisonDlg.tk{width:100%;max-width:none;max-height:calc(var(--vh,100dvh) - 16px);margin:auto 0 var(--kb,0px);border-width:1px 0 0;border-radius:28px 28px 0 0;padding-bottom:calc(20px + env(safe-area-inset-bottom))}
 #maisonDlg.tk[open]{animation:tkUp .28s cubic-bezier(.2,.8,.2,1)}
 @keyframes tkUp{from{transform:translateY(40%);opacity:0}}
}
@media (prefers-reduced-motion:reduce){.ms-t svg,.tk *{transition:none!important}#maisonDlg.tk[open]{animation:none}}`
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8)
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')
const today=()=>iso(new Date()),plus1=()=>{const d=new Date();d.setDate(d.getDate()+1);return iso(d)}
const TICK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>'
const GO='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6l-6 6"/></svg>'
const REC=[['','Jamais'],['day','Jour'],['week','Semaine'],['month','Mois']]
const ic=d=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+d+'</svg>'
const X=ic('<path d="M6 6l12 12M18 6L6 18"/>'),FLAG=ic('<path d="M5 21V4M5 4h13l-3 5l3 5H5"/>'),HOUSE=ic('<path d="M4 11l8-7l8 7v8a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1zM10 20v-6h4v6"/>'),USER=ic('<path d="M8 8a4 4 0 1 0 8 0a4 4 0 1 0-8 0M5 20a7 7 0 0 1 14 0"/>')
const seg=(name,title,list,on)=>'<fieldset><legend>'+title+'</legend><div class="tk-seg" style="--n:'+list.length+'">'+list.map(([v,n,i])=>'<label><input type="radio" name="'+name+'" value="'+v+'"'+(v===on?' checked':'')+'>'+(i||'')+n+'</label>').join('')+'</div></fieldset>'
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
 // Sur téléphone, le volet reste au-dessus du clavier.
 const vv=window.visualViewport,fit=()=>{dlg.style.setProperty('--kb',Math.max(0,innerHeight-vv.height-vv.offsetTop)+'px');dlg.style.setProperty('--vh',vv.height+'px')}
 if(vv){vv.addEventListener('resize',fit);vv.addEventListener('scroll',fit)}
 // Une seule fenêtre à la fois. `read` renvoie les données, ou un message si un champ manque.
 function sheet(title,fields,go,read,coll,removeId){
  const tk=coll==='tasks';dlg.className=tk?'tk':''
  dlg.innerHTML='<form method="dialog" novalidate>'+(tk?'<div class="tk-top"><h2 id="maisonH">'+title+'</h2><button type="button" class="tk-x" data-x aria-label="Fermer">'+X+'</button></div>':'<h2 id="maisonH">'+title+'</h2>')+fields+'<p role="alert"></p><footer><button type="submit" class="ms-add">'+go+'</button>'+(removeId?'<button type="button" class="ms-no" data-del>Supprimer</button>':'')+(tk?'':'<button type="button" class="ms-no" data-x>Annuler</button>')+'</footer></form>'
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
 function editTask(data){
  const t=data||{id:uid(),t:'',cat:'maison',due:today(),rec:'',prio:'',note:'',done:false}
  sheet(data?'Modifier la tâche':'Nouvelle tâche',
   '<input class="tk-name" name="t" maxlength="140" autocomplete="off" enterkeyhint="done" aria-label="Tâche" placeholder="Quelle tâche ?" value="'+esc(t.t)+'">'
   +'<fieldset><legend>Pour quand</legend><div class="tk-seg" style="--n:2"><button type="button" class="tk-d" data-d="'+today()+'">Aujourd’hui</button><button type="button" class="tk-d" data-d="'+plus1()+'">Demain</button><button type="button" class="tk-d" data-pick>Autre date</button><button type="button" class="tk-d" data-d="">Sans date</button><input type="date" name="due" tabindex="-1" aria-hidden="true" value="'+esc(t.due)+'"></div></fieldset>'
   +(!data&&perso()?seg('pour','Pour qui',[['famille','Famille',HOUSE],['perso','Perso',USER]],'famille'):'')
   +seg('rec','Répéter chaque',REC,t.rec||'')
   +'<label class="tk-prio">'+FLAG+'<span>Priorité haute</span><input type="checkbox" role="switch" name="prio"'+(t.prio==='h'?' checked':'')+'></label>',
   data?'Enregistrer la tâche':'Ajouter la tâche',
   f=>{const name=String(f.get('t')).trim();return name?{...t,t:name,due:f.get('due')||'',rec:f.get('rec')||'',prio:f.get('prio')?'h':'',...(f.get('pour')==='perso'?{pour:'perso'}:{})}:'Écris le nom de la tâche.'},'tasks',data?.id)
  const due=dlg.querySelector('[name=due]'),days=[...dlg.querySelectorAll('[data-d]')],pick=dlg.querySelector('[data-pick]')
  const mark=()=>{const hit=days.find(b=>b.dataset.d===due.value);days.forEach(b=>b.setAttribute('aria-pressed',b===hit));pick.setAttribute('aria-pressed',!hit);pick.textContent=hit?'Autre date':new Date(due.value+'T12:00:00').toLocaleDateString('fr-CH',{weekday:'short',day:'numeric',month:'short'})}
  days.forEach(b=>b.onclick=()=>{due.value=b.dataset.d;mark()})
  pick.onclick=()=>{try{due.showPicker()}catch{due.focus()}}
  due.onchange=mark;mark()
  dlg.querySelector('[name=t]').oninput=()=>dlg.querySelector('[role=alert]').textContent=''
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
window.Maison={mount,check,nextDue}
})()
