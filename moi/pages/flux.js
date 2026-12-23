// Onglet « Flux » du Dashboard perso : ce que Damien fait à gauche débloque la tâche IA à droite.
// Lit projets.liens (voir AGENTS.md, « Liens entre tâches »). Blanc argenté = à Damien, orange = à l'IA, rouge = erreur ;
// contour = à faire, carte remplie = fini ou erreur.
;(()=>{
const CSS=`
#flux{--moi:#e4e9ec;--moi-plein:linear-gradient(145deg,#f4f6f7,#c3cad0 55%,#dde2e5);--ia:#ff8a4a;--ia-plein:#8a3a14;--ko:#ff7b72;--ko-plein:#8c1d22;color:#f2f4f3;font-family:Figtree,system-ui,sans-serif}
#flux{max-width:560px}
#flux[hidden]{display:none}
#flux button{font:inherit;color:inherit;border:0;background:none;text-align:left;cursor:pointer;-webkit-tap-highlight-color:transparent}
#flux button:focus-visible{outline:2px solid #f2f4f3;outline-offset:2px}
#flux .fx-apps{display:flex;gap:8px;margin:0 0 12px;padding:2px;overflow-x:auto;scrollbar-width:none}
#flux .fx-apps button{flex:none;min-height:44px;padding:0 15px;border-radius:14px;background:#181a1e;box-shadow:inset 0 0 0 1px #2e3138;font-size:14.5px;font-weight:600;color:#a9afb6}
#flux .fx-apps [aria-pressed=true]{color:#f2f4f3;box-shadow:inset 0 0 0 1.5px #d5dad7}
#flux .fx-apps b{margin-left:7px;font-weight:600;color:#a9afb6;font-variant-numeric:tabular-nums}
#flux .fx-stage{overflow:hidden;border-radius:20px;background:#0b0d0f;box-shadow:inset 0 0 0 1px #2e3138}
#flux .fx-world{padding:14px 14px 16px;transform-origin:50% 0;background:radial-gradient(#ffffff14 1px,transparent 1.3px) 0 0/16px 16px}
#flux .fx-hd{display:flex;justify-content:space-between;align-items:baseline;gap:10px;margin:0 2px}
#flux h2{margin:0;font-size:20px;font-weight:600}
#flux .fx-hd span{font-size:14px;color:#a9afb6;font-variant-numeric:tabular-nums}
#flux .fx-seg{display:flex;gap:5px;margin:10px 2px 18px}
#flux .fx-seg i{flex:1;height:5px;border-radius:3px;background:#2a2e33}
#flux .fx-seg .on{background:var(--ia)}#flux .fx-seg .ko{background:var(--ko)}
#flux .fx-pair{position:relative;padding-bottom:20px}
#flux .fx-pair svg.w{position:absolute;left:0;top:0;width:1px;height:1px;overflow:visible;pointer-events:none}
#flux .w path{fill:none;stroke:#6b737b;stroke-width:1.8}
#flux .w .bus{stroke:#353b41}
#flux .w .lit{stroke:var(--ia);stroke-width:2;stroke-dasharray:1;stroke-dashoffset:0;opacity:0}
#flux .w .pul{stroke:#fff1e8;stroke-width:4.5;stroke-linecap:round;stroke-dasharray:.16 3;stroke-dashoffset:.16;opacity:0}
#flux .w circle{fill:#0b0d0f;stroke:#7c848c;stroke-width:1.8}
#flux .open .w .lit{opacity:1}
#flux .open .w .pa{fill:var(--moi);stroke:var(--moi)}#flux .open .w .pb{fill:var(--ia);stroke:var(--ia)}
#flux .fx-n{--c:#3f464d;position:relative;display:block;box-sizing:border-box;width:min(74%,340px);padding:12px 13px;border-radius:16px;overflow:hidden;background:linear-gradient(160deg,#24282c,#15181b);box-shadow:inset 0 0 0 1px var(--c),0 10px 20px -10px #000}
#flux .fx-n.ia{margin:16px 12px 0 auto}
#flux .todo{box-shadow:inset 0 0 0 2px var(--c),0 10px 20px -10px #000}
#flux .me{--c:var(--moi);--p:var(--moi-plein)}#flux .ia.todo,#flux .ia.full{--c:var(--ia);--p:var(--ia-plein)}
#flux .fx-n.ko{--c:var(--ko);--p:var(--ko-plein)}
#flux .full:before,#flux .ko:before{content:"";position:absolute;inset:0;background:var(--p);transform-origin:0 50%}
#flux .fx-n>*{position:relative}
#flux button.fx-n{transition:transform .16s cubic-bezier(.2,.8,.2,1)}
#flux button.fx-n:active{transform:scale(.97)}
#flux button.fx-n[aria-busy=true]{opacity:.7}
#flux .fx-k{display:flex;align-items:center;gap:7px;min-height:24px;font-size:13px;font-weight:600;color:#b9bfc5}
#flux .fx-k img{width:17px;height:17px}#flux .fx-k img[data-ai=ChatGPT]{filter:invert(1)}
#flux .full .fx-k,#flux .ko .fx-k{color:#f2f4f3}
#flux .fx-k em{margin-left:auto;padding:3px 9px;border-radius:99px;background:#2b2f34;color:#b9bfc5;font-size:12px;font-style:normal;white-space:nowrap}
#flux .todo em{background:none;color:var(--c);box-shadow:inset 0 0 0 1.5px var(--c)}
#flux .full em,#flux .ko em{background:#f2f4f3;color:#0e1013}
#flux .fx-ck{flex:none;display:grid;place-items:center;box-sizing:border-box;width:20px;height:20px;border-radius:50%;border:2px solid var(--moi)}
#flux .fx-ck svg{width:13px;height:13px;fill:none;stroke:#eef1f3;stroke-width:3.4;stroke-linecap:round;stroke-linejoin:round;opacity:0}
#flux .full .fx-ck{border-color:#1b2024;background:#1b2024}#flux .full .fx-ck svg{opacity:1}
#flux .fx-t{display:block;margin-top:5px;font-size:15px;line-height:1.34;font-weight:500;overflow-wrap:anywhere}
#flux .me.full,#flux .me.full .fx-k{color:#14181b}
#flux .me.full .fx-t{text-decoration:line-through;text-decoration-color:#14181b80}
#flux .fx-e{display:block;margin-top:8px;font-size:14px;line-height:1.35;font-weight:600;overflow-wrap:anywhere}
#flux .fx-go{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}
#flux .fx-go button{flex:1 1 auto;min-height:44px;padding:0 12px;border-radius:12px;background:#8a3a14;font-size:14.5px;font-weight:600;text-align:center;transition:transform .16s cubic-bezier(.2,.8,.2,1)}
#flux .ko .fx-go button{background:#0e1013}
#flux .fx-go button:active{transform:scale(.97)}
#flux .fx-go button:disabled{opacity:.6}
#flux .fx-end{display:flex;align-items:center;gap:10px;padding:13px;border-radius:16px;background:linear-gradient(160deg,#202428,#131619);box-shadow:inset 0 0 0 1px #3a4046;font-size:15px;font-weight:600}
#flux .fx-end small{margin-left:auto;color:#a9afb6;font-size:13px;font-weight:500}
#flux .fx-end svg{flex:none;width:18px;height:18px;fill:none;stroke:#f2f4f3;stroke-width:2;stroke-linejoin:round;stroke-linecap:round}
#flux .fx-leg{display:flex;flex-wrap:wrap;gap:6px 14px;margin:12px 4px 0;font-size:13px;color:#a9afb6}
#flux .fx-leg span{display:flex;align-items:center;gap:6px}
#flux .fx-leg i{box-sizing:border-box;width:13px;height:13px;border-radius:4px;border:2px solid var(--c)}#flux .fx-leg .p{background:var(--c)}
#flux .fx-rest{display:flex;justify-content:space-between;align-items:center;gap:10px;width:100%;min-height:50px;margin-top:12px;padding:0 16px;border-radius:16px;background:#181a1e;box-shadow:inset 0 0 0 1px #2e3138;font-size:14.5px;font-weight:600}
#flux .fx-rest span{color:#a9afb6;font-weight:500}
#flux .fx-none{padding:18px 16px;border-radius:20px;background:#181a1e;box-shadow:inset 0 0 0 1px #2e3138;font-size:15px;color:#a9afb6}
@media (prefers-reduced-motion:no-preference){
#flux .play .me:before{animation:fxFill .4s cubic-bezier(.2,.8,.2,1) both}
#flux .play .w .lit{animation:fxLit .8s .3s cubic-bezier(.4,0,.3,1) both}
#flux .play .w .pul{animation:fxPul .8s .3s cubic-bezier(.4,0,.3,1) both}
#flux .play .w .pb{animation:fxIn .2s 1s both}
#flux .play .ia{animation:fxTurn .3s 1.05s both}
#flux .play .ia em,#flux .play .fx-go{animation:fxIn .25s 1.05s both}
#flux .play-ia .ia:before{animation:fxFill .4s cubic-bezier(.2,.8,.2,1) both}
@keyframes fxFill{from{transform:scaleX(0)}}
@keyframes fxLit{from{stroke-dashoffset:1}}
@keyframes fxPul{0%{stroke-dashoffset:.16;opacity:1}90%{opacity:1}100%{stroke-dashoffset:-1;opacity:0}}
@keyframes fxIn{from{opacity:0}}
@keyframes fxTurn{from{box-shadow:inset 0 0 0 1px #3f464d,0 10px 20px -10px #000}}
}
@media (prefers-reduced-motion:reduce){#flux *{transition:none!important}}`
const SHORT={'Household · Linge':'Linge','Mes-apps · Supabase':'Supabase','Second cerveau Obsidian':'Obsidian','Core Memory Meals':'Recettes','Household · appli':'Household','Nos courses · Lidl':'Lidl'}
const PIXEL=/^Pixel\s*:\s*/i,DAYS14=14*864e5
const CHECK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>'
const still=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
const name=p=>SHORT[p.nom]||p.nom,ai=n=>n==='Grok'?'Grok Bot':n
const up=s=>s.charAt(0).toUpperCase()+s.slice(1)
const clean=t=>up(taskSheet.plain(t).replace(PIXEL,''))
document.head.append(Object.assign(document.createElement('style'),{textContent:CSS}))
const view=document.createElement('div')
view.id='flux';view.hidden=true;view.setAttribute('role','tabpanel');view.setAttribute('aria-labelledby','afTab2')
$('board').before(view)
let chosen='',play='',seen=new Map()
const failed=new Map(),busyKeys=new Set()

// État de chaque lien. Un lien dont une tâche a disparu sans trace est ignoré : pas de faux câble.
function pairsOf(p){
 const mine=splitTasks(p.en_attente),ia=splitTasks(p.prochaine_etape)
 return (Array.isArray(p.liens)?p.liens:[]).flatMap(l=>{
  if(!l?.de||!l?.vers)return []
  const me=mine.find(t=>taskSheet.sameTask(t,l.de)),job=ia.find(t=>taskSheet.sameTask(t,l.vers))
  if(!me&&!l.fait)return []
  if(me&&!job)return []
  if(!job&&Date.now()-Date.parse(l.fait)>DAYS14)return []
  const key=p.id+'¦'+l.de+'¦'+l.vers
  const state=!job?'fini':l.erreur?'erreur':me?'bloquee':l.envoi?'envoyee':'prete'
  return [{p,l,key,me,job,state,who:taskSheet.route(job||l.vers)}]
 })
}
function sentAt(iso){const d=new Date(iso);return isNaN(d)?'':day(d)===day(Date.now())?time(d):short(d)}
// Appui long sur une carte : choisir l’IA (shared/task-sheet.js).
const hold=(x,kind,t)=>' data-pk="'+esc(x.p.id+'¦'+kind+'¦'+t)+'" data-kind="'+kind+'" data-item="'+esc(t)+'"'
function meCard(x){
 const err=failed.get(x.key),kind=PIXEL.test(x.l.de)?'À toi · Pixel':'À toi'
 const cls=x.me?(err?'ko':'todo'):'full'
 const body='<span class="fx-k"><span class="fx-ck">'+CHECK+'</span>'+(x.me?kind+taskSheet.withAI(x.me):'Fait')+(err?'<em>Erreur</em>':'')+'</span><span class="fx-t">'+esc(clean(x.l.de))+'</span>'+(err?'<span class="fx-e">'+esc(err)+'</span>':'')
 return x.me?'<button type="button" class="fx-n me '+cls+'" data-do="fait"'+hold(x,'toi',x.me)+(busyKeys.has(x.key)?' aria-busy="true"':'')+' aria-label="'+esc('Marquer comme fait : '+clean(x.l.de))+'">'+body+'</button>':'<div class="fx-n me full">'+body+'</div>'
}
function iaCard(x){
 const word={bloquee:'Bloquée',prete:'Prête',envoyee:x.l.envoi_mode==='app'?'Ouverte':'Envoyée',erreur:'Erreur',fini:'Fini ✓'}[x.state]
 const cls={bloquee:'',prete:'todo',envoyee:'todo',erreur:'ko',fini:'full'}[x.state]
 const off=busyKeys.has(x.key)?' disabled':'',n=ai(x.who)
 const old=x.state==='envoyee'&&Date.now()-Date.parse(x.l.envoi)>864e5
 let go=''
 if(x.state==='prete')go='<button type="button" data-do="envoyer"'+off+'>'+(off?'Envoi…':'Envoyer à '+n)+'</button>'
 if(x.state==='erreur'&&!x.me)go='<button type="button" data-do="envoyer"'+off+'>'+(off?'Envoi…':'Réessayer')+'</button>'+(x.who==='Grok'?'':'<button type="button" data-do="ouvrir"'+off+'>Ouvrir '+n+'</button>')
 if(old)go='<button type="button" data-do="envoyer"'+off+'>'+(off?'Envoi…':'Relancer '+n)+'</button>'
 return '<div class="fx-n ia '+cls+'"'+(x.job?hold(x,'ia',x.job):'')+'><span class="fx-k"><img alt="" data-ai="'+x.who+'" src="'+taskSheet.LOGO[x.who]+'">'+n+'<em>'+word+(x.state==='envoyee'?' '+esc(sentAt(x.l.envoi)):'')+'</em></span><span class="fx-t">'+esc(clean(x.job||x.l.vers))+'</span>'
  +(x.state==='erreur'?'<span class="fx-e">'+esc(x.l.erreur)+'</span>':'')+(go?'<div class="fx-go">'+go+'</div>':'')+'</div>'
}
function render(){
 if(!window.taskSheet)return
 const all=allProjects.map(p=>({p,list:pairsOf(p)})).filter(x=>x.list.length)
  .sort((a,b)=>String(a.p.fin||'9999').localeCompare(String(b.p.fin||'9999')))
 const cur=all.find(x=>x.p.id===chosen)||all[0]
 if(!cur){view.innerHTML='<p class="fx-none">Aucune tâche reliée pour le moment. Tout est dans « À faire ».</p>';return}
 const {p,list}=cur,open=list.filter(x=>!x.me).length
 // L'IA a fini depuis le dernier affichage : sa carte se remplit une fois.
 const news=new Set(list.filter(x=>x.state==='fini'&&seen.has(x.key)&&seen.get(x.key)!=='fini').map(x=>x.key))
 const linked=(k,t)=>list.some(x=>x[k]===t)
 const restMe=splitTasks(p.en_attente).filter(t=>!linked('me',t)).length,restIa=splitTasks(p.prochaine_etape).filter(t=>!linked('job',t)).length
 const focus=view.contains(document.activeElement)?document.activeElement.closest('[data-key]')?.dataset.key:null
 const scroll=view.querySelector('.fx-apps')?.scrollLeft||0
 view.innerHTML='<div class="fx-apps" role="group" aria-label="Projets avec des tâches reliées">'+all.map(x=>'<button type="button" data-projet="'+esc(x.p.id)+'" aria-pressed="'+(x.p===p)+'">'+esc(name(x.p))+'<b>'+x.list.filter(y=>y.state!=='fini').length+'</b></button>').join('')+'</div>'
  +'<div class="fx-stage"><div class="fx-world"><div class="fx-hd"><h2>'+esc(name(p))+'</h2><span>'+open+' sur '+list.length+' débloquée'+(open>1?'s':'')+'</span></div>'
  +'<div class="fx-seg" aria-hidden="true">'+list.map(x=>'<i class="'+(x.state==='erreur'?'ko':x.me?'':'on')+'"></i>').join('')+'</div>'
  +list.map(x=>'<div class="fx-pair'+(x.me?'':' open')+(play===x.key&&!x.me?' play':'')+(news.has(x.key)?' play-ia':'')+'" data-key="'+esc(x.key)+'"><svg class="w" aria-hidden="true"><path class="bus"/><path class="cab"/><path class="lit" pathLength="1"/><path class="pul" pathLength="1"/><circle class="pa" r="4.5"/><circle class="pb" r="4.5"/></svg>'+meCard(x)+iaCard(x)+'</div>').join('')
  +'<div class="fx-end"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 21V4h13l-2.5 4.5L18 13H5"/></svg>'+esc(name(p))+'<small>'+[p.fin?short(p.fin):'',(+p.pct||0)+' %'].filter(Boolean).join(' · ')+'</small></div></div></div>'
  +'<div class="fx-leg"><span><i style="--c:var(--moi)"></i>À toi</span><span><i style="--c:var(--ia)"></i>À l’IA</span><span><i class="p" style="border:0;background:linear-gradient(90deg,var(--moi) 50%,var(--ia) 50%)"></i>Rempli : fini</span><span><i class="p" style="--c:var(--ko)"></i>Erreur</span></div>'
  +(restMe+restIa?'<button type="button" class="fx-rest" data-rest>Sans lien<span>'+restMe+' à toi · '+restIa+' IA ›</span></button>':'')
 view.querySelector('.fx-apps').scrollLeft=scroll
 taskSheet.sync(view)
 list.forEach(x=>seen.set(x.key,x.state))
 if(!view.hidden){
  wires()
  if(play&&list.some(x=>x.key===play&&!x.me)){camera();play=''}
 }
 if(focus)[...view.querySelectorAll('[data-key]')].find(e=>e.dataset.key===focus)?.querySelector('button')?.focus({preventScroll:true})
}
// Câbles : mesurés sur les cartes, un dessin par paire.
function wires(){
 view.querySelectorAll('.fx-pair').forEach(el=>{
  const a=el.querySelector('.me'),b=el.querySelector('.ia'),q=s=>el.querySelector(s)
  const x1=a.offsetLeft+a.offsetWidth,y1=a.offsetTop+a.offsetHeight/2,bx=b.offsetLeft+b.offsetWidth,y2=b.offsetTop
  const x2=Math.max(x1+18,bx-40),d='M'+x1+' '+y1+'C'+(x1+(x2-x1)*.9)+' '+y1+' '+x2+' '+(y2-(y2-y1)*.7)+' '+x2+' '+y2
  for(const s of ['.cab','.lit','.pul'])q(s).setAttribute('d',d)
  const by=b.offsetTop+b.offsetHeight/2,tx=bx+8
  q('.bus').setAttribute('d','M'+bx+' '+by+'Q'+tx+' '+by+' '+tx+' '+(by+12)+'V'+el.offsetHeight+(el.previousElementSibling?.classList.contains('fx-pair')?'M'+tx+' 0V'+(by+12):''))
  for(const [s,x,y] of [['.pa',x1,y1],['.pb',x2,y2]]){q(s).setAttribute('cx',x);q(s).setAttribute('cy',y)}
 })
}
new ResizeObserver(()=>{if(!view.hidden)wires()}).observe(view)
// Petit mouvement de caméra pendant que la lumière court, puis retour.
function camera(){
 if(still())return
 view.querySelector('.fx-world')?.animate([{transform:'none'},{transform:'scale(1.035)',offset:.35},{transform:'scale(1.035)',offset:.7},{transform:'none'}],{duration:1700,easing:'ease-out'})
}
function show(on){
 if(on===!view.hidden)return
 view.hidden=!on;if(!on)return
 render()
 if(!still())view.querySelector('.fx-world')?.animate([{transform:'perspective(1100px) rotateX(14deg) scale(.95)',opacity:.4},{transform:'perspective(1100px) rotateX(0) scale(1)',opacity:1}],{duration:480,easing:'cubic-bezier(.2,.8,.2,1)'})
}
// Relit les liens puis change seulement celui-ci, pour ne pas écraser le travail d'une IA.
async function saveLink(x,change){
 const client=await maClient()
 const got=await client.from('projets').select('liens').eq('id',x.p.id).single()
 if(got.error)throw got.error
 const same=l=>l.de===x.l.de&&l.vers===x.l.vers
 if(!(got.data.liens||[]).some(same))throw Error('absent')
 const liens=got.data.liens.map(l=>{if(!same(l))return l;const n={...l,...change};for(const k in n)if(n[k]==null)delete n[k];return n})
 const upd=await client.from('projets').update({liens,maj:new Date().toISOString()}).eq('id',x.p.id).select('id')
 if(upd.error||!upd.data?.length)throw upd.error||Error('denied')
 const live=allProjects.find(p=>p.id===x.p.id);if(live)live.liens=liens
}
const taskOf=(x,kind)=>({projectId:x.p.id,projectName:x.p.nom,status:x.p.statut+' · '+(+x.p.pct||0)+' %',kind,item:kind==='toi'?x.me:x.job,onChange:()=>load()})
async function act(x,what){
 if(busyKeys.has(x.key))return
 busyKeys.add(x.key);failed.delete(x.key)
 try{
  if(what==='fait'){
   play=x.key;render()
   let fresh
   const ok=await taskSheet.doneTask({...taskOf(x,'toi'),onChange:()=>fresh=load()})
   await fresh
   if(!ok){play='';failed.set(x.key,'Pas enregistré. Touche pour réessayer.')}
  }else if(what==='ouvrir'||x.who==='ChatGPT'){
   const t=taskOf(x,'ia')
   if(await taskSheet.openAI(x.who,taskSheet.context(t)))await saveLink(x,{envoi:new Date().toISOString(),envoi_mode:'app',erreur:null})
  }else{
   render()
   const ok=await taskSheet.auto(x.who,taskOf(x,'ia'))
   await saveLink(x,ok?{envoi:new Date().toISOString(),envoi_mode:null,erreur:null}:{envoi:null,envoi_mode:null,erreur:ai(x.who)+' n’a pas reçu la tâche.'})
  }
 }catch{play='';taskSheet.toast('Pas enregistré : actualise puis réessaie')}
 finally{busyKeys.delete(x.key);render()}
}
view.onclick=e=>{
 const app=e.target.closest('[data-projet]')
 if(app){chosen=app.dataset.projet;render();view.querySelector('[aria-pressed=true]')?.focus({preventScroll:true});return}
 if(e.target.closest('[data-rest]')){aFaire.show(1);scrollTo({top:0});return}
 const b=e.target.closest('[data-do]');if(!b)return
 const key=b.closest('[data-key]').dataset.key,x=allProjects.flatMap(pairsOf).find(y=>y.key===key)
 if(x)act(x,b.dataset.do)
}
window.fluxTab={render,show}
if(allProjects.length)render()
})()
