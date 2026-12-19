// Volet « tâche de projet » commun aux deux Dashboards : « C’est fait » retire la tâche de la ligne projets,
// ou l’envoie à l’IA choisie automatiquement (code → Claude, audit/veille → Grok Bot, sinon Claude).
// ChatGPT et Gemini restent en suspens tant qu’ils ne sont pas paramétrés.
;(()=>{
const LOGO={
 Claude:'data:image/svg+xml;base64,PHN2ZyBoZWlnaHQ9IjFlbSIgc3R5bGU9ImZsZXg6bm9uZTtsaW5lLWhlaWdodDoxIiB2aWV3Qm94PSIwIDAgMjQgMjQiIHdpZHRoPSIxZW0iIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHRpdGxlPkNsYXVkZTwvdGl0bGU+PHBhdGggZD0iTTQuNzA5IDE1Ljk1NWw0LjcyLTIuNjQ3LjA4LS4yMy0uMDgtLjEyOEg5LjJsLS43OS0uMDQ4LTIuNjk4LS4wNzMtMi4zMzktLjA5Ny0yLjI2Ni0uMTIyLS41NzEtLjEyMUwwIDExLjc4NGwuMDU1LS4zNTIuNDgtLjMyMS42ODYuMDYgMS41Mi4xMDMgMi4yNzguMTU4IDEuNjUyLjA5NyAyLjQ0OS4yNTVoLjM4OWwuMDU1LS4xNTctLjEzNC0uMDk4LS4xMDMtLjA5Ny0yLjM1OC0xLjU5Ni0yLjU1Mi0xLjY4OC0xLjMzNi0uOTcyLS43MjQtLjQ5MS0uMzY0LS40NjItLjE1OC0xLjAwOC42NTYtLjcyMi44ODEuMDYuMjI1LjA2MS44OTMuNjg2IDEuOTA4IDEuNDc2IDIuNDkxIDEuODMzLjM2NS4zMDQuMTQ1LS4xMDMuMDE5LS4wNzMtLjE2NC0uMjc0LTEuMzU1LTIuNDQ2LTEuNDQ2LTIuNDktLjY0NC0xLjAzMi0uMTctLjYxOWEyLjk3IDIuOTcgMCAwMS0uMTA0LS43MjlMNi4yODMuMTM0IDYuNjk2IDBsLjk5Ni4xMzQuNDIuMzY0LjYyIDEuNDE0IDEuMDAyIDIuMjI5IDEuNTU1IDMuMDMuNDU2Ljg5OC4yNDMuODMyLjA5MS4yNTVoLjE1OFY5LjAxbC4xMjgtMS43MDYuMjM3LTIuMDk1LjIzLTIuNjk1LjA4LS43Ni4zNzYtLjkxLjc0Ny0uNDkyLjU4NC4yOC40OC42ODUtLjA2Ny40NDQtLjI4NiAxLjg1MS0uNTU5IDIuOTAzLS4zNjQgMS45NDJoLjIxMmwuMjQzLS4yNDIuOTg1LTEuMzA2IDEuNjUyLTIuMDY0LjczLS44Mi44NS0uOTA0LjU0Ny0uNDMxaDEuMDMzbC43NiAxLjEyOS0uMzQgMS4xNjYtMS4wNjQgMS4zNDctLjg4MSAxLjE0Mi0xLjI2NCAxLjctLjc5IDEuMzYuMDczLjExLjE4OC0uMDIgMi44NTYtLjYwNiAxLjU0My0uMjggMS44NDEtLjMxNS44MzMuMzg4LjA5MS4zOTUtLjMyOC44MDctMS45NjkuNDg2LTIuMzA5LjQ2Mi0zLjQzOS44MTMtLjA0Mi4wMy4wNDkuMDYxIDEuNTQ5LjE0Ni42NjIuMDM2aDEuNjIybDMuMDIuMjI1Ljc5LjUyMi40NzQuNjM4LS4wNzkuNDg1LTEuMjE1LjYyLTEuNjQtLjM4OS0zLjgyOS0uOTEtMS4zMTItLjMyOWgtLjE4MnYuMTFsMS4wOTMgMS4wNjggMi4wMDYgMS44MSAyLjUwOSAyLjMzLjEyNy41NzgtLjMyMi40NTUtLjM0LS4wNDktMi4yMDUtMS42NTctLjg1MS0uNzQ3LTEuOTI2LTEuNjJoLS4xMjh2LjE3bC40NDQuNjQ5IDIuMzQ1IDMuNTIxLjEyMiAxLjA4LS4xNy4zNTMtLjYwOC4yMTMtLjY2OC0uMTIyLTEuMzc0LTEuOTI1LTEuNDE1LTIuMTY3LTEuMTQzLTEuOTQzLS4xNC4wOC0uNjc0IDcuMjU0LS4zMTYuMzctLjcyOS4yOC0uNjA3LS40NjEtLjMyMi0uNzQ3LjMyMi0xLjQ3Ni4zODktMS45MjQuMzE1LTEuNTMuMjg2LTEuOS4xNy0uNjMyLS4wMTItLjA0Mi0uMTQuMDE4LTEuNDM0IDEuOTY3LTIuMTggMi45NDUtMS43MjYgMS44NDUtLjQxNC4xNjQtLjcxNy0uMzcuMDY3LS42NjIuNDAxLS41ODkgMi4zODgtMy4wMzYgMS40NC0xLjg4Mi45My0xLjA4Ni0uMDA2LS4xNThoLS4wNTVMNC4xMzIgMTguNTZsLTEuMTMuMTQ2LS40ODctLjQ1Ni4wNjEtLjc0Ni4yMzEtLjI0MyAxLjkwOC0xLjMxMi0uMDA2LjAwNnoiIGZpbGw9IiNEOTc3NTciIGZpbGwtcnVsZT0ibm9uemVybyI+PC9wYXRoPjwvc3ZnPg==',
 Grok:'data:image/svg+xml;base64,PHN2ZyBmaWxsPSIjZjJmMmYzIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiIGhlaWdodD0iMWVtIiBzdHlsZT0iZmxleDpub25lO2xpbmUtaGVpZ2h0OjEiIHZpZXdCb3g9IjAgMCAyNCAyNCIgd2lkdGg9IjFlbSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48dGl0bGU+R3JvazwvdGl0bGU+PHBhdGggZD0iTTkuMjcgMTUuMjlsNy45NzgtNS44OTdjLjM5MS0uMjkuOTUtLjE3NyAxLjEzNy4yNzIuOTggMi4zNjkuNTQyIDUuMjE1LTEuNDEgNy4xNjktMS45NTEgMS45NTQtNC42NjcgMi4zODItNy4xNDkgMS40MDZsLTIuNzExIDEuMjU3YzMuODg5IDIuNjYxIDguNjExIDIuMDAzIDExLjU2Mi0uOTUzIDIuMzQxLTIuMzQ0IDMuMDY2LTUuNTM5IDIuMzg4LTguNDJsLjAwNi4wMDdjLS45ODMtNC4yMzIuMjQyLTUuOTI0IDIuNzUtOS4zODMuMDYtLjA4Mi4xMi0uMTY0LjE3OS0uMjQ4bC0zLjMwMSAzLjMwNXYtLjAxTDkuMjY3IDE1LjI5Mk03LjYyMyAxNi43MjNjLTIuNzkyLTIuNjctMi4zMS02LjgwMS4wNzEtOS4xODQgMS43NjEtMS43NjMgNC42NDctMi40ODMgNy4xNjYtMS40MjVsMi43MDUtMS4yNWE3LjgwOCA3LjgwOCAwIDAwLTEuODI5LTFBOC45NzUgOC45NzUgMCAwMDUuOTg0IDUuODNjLTIuNTMzIDIuNTM2LTMuMzMgNi40MzYtMS45NjIgOS43NjQgMS4wMjIgMi40ODctLjY1MyA0LjI0Ni0yLjM0IDYuMDIyLS41OTkuNjMtMS4xOTkgMS4yNTktMS42ODIgMS45MjVsNy42Mi02LjgxNSI+PC9wYXRoPjwvc3ZnPg=='
}
const AIS=['Claude','Grok']
// Règles de choix (à remplacer par le choix de Grok Bot quand ses routines répondront en direct).
function route(text){
 const t=String(text||'')
 if(/\b(code|bug|corrig|correctif|css|js|html|page|bouton|appli|app\b|404|publier|écran|onglet|fonction|déboguer|police|cache)/i.test(t))return'Claude'
 if(/audit|vérifi|veille|recherche|nouveaut|surveill|inspect/i.test(t))return'Grok'
 return'Claude'
}
const CSS=`.tsk{position:fixed;z-index:61;display:flex;align-items:center;gap:6px;padding:6px;background:#202024;border:1px solid #2e2e33;border-radius:999px;box-shadow:0 12px 32px #000c,0 2px 6px #0008;transform-origin:var(--ox,50%) var(--oy,100%);opacity:0;transform:scale(.6);pointer-events:none;transition:opacity .16s,transform .32s cubic-bezier(.3,1.5,.5,1)}
.tsk.on{opacity:1;transform:none;pointer-events:auto}
.tsk:after{content:"";position:absolute;left:var(--ax,40px);top:var(--ay,auto);bottom:var(--ab,-6px);width:12px;height:12px;background:#202024;border:solid #2e2e33;border-width:0 1px 1px 0;transform:rotate(var(--ar,45deg))}
.tsk button{position:relative;display:grid;place-items:center;width:52px;height:52px;border-radius:50%;border:0;background:#121214;color:#f2f2f3;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:transform .18s cubic-bezier(.3,1.6,.5,1),background .2s}
.tsk button:active{transform:scale(.88)}
.tsk button img{width:26px;height:26px}
.tsk .ai{opacity:0;transform:translateY(8px) scale(.7)}
.tsk.on .ai{opacity:1;transform:none;transition:opacity .2s calc(var(--i)*60ms + 60ms),transform .38s cubic-bezier(.3,1.6,.5,1) calc(var(--i)*60ms + 60ms)}
.tsk .ai.best:before{content:"";position:absolute;inset:-4px;border-radius:50%;border:2.5px solid #37d4c4;opacity:0;transform:scale(1.25)}
.tsk.on .ai.best:before{opacity:1;transform:none;transition:opacity .2s .26s,transform .4s cubic-bezier(.3,1.6,.5,1) .26s}
.tsk .sep{width:1px;height:28px;background:#2e2e33;margin:0 2px}
.tsk .done{width:42px;height:42px;background:none}
.tsk .done svg{width:22px;height:22px;stroke:#8d8d94;fill:none;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}
.tsk .done:hover svg,.tsk .done:focus-visible svg{stroke:#37d4c4}
.tsk button[hidden]{display:none}
.tsk button:focus-visible{outline:2px solid #37d4c4;outline-offset:2px}
.tsk-hot{background:#37d4c41f!important;border-radius:10px;transition:background .2s}
.tsk-sent{animation:tskSent .7s ease-out}
@keyframes tskSent{0%{box-shadow:inset 3px 0 #37d4c4;background:#37d4c42e}100%{box-shadow:inset 3px 0 #37d4c400;background:transparent}}
.tsk-toast{position:fixed;left:50%;bottom:calc(24px + env(safe-area-inset-bottom));transform:translate(-50%,30px);opacity:0;background:#2a2a2f;color:#f2f2f3;padding:12px 16px;border-radius:14px;font:14px Figtree,system-ui,sans-serif;transition:.3s cubic-bezier(.3,1.3,.5,1);z-index:62;display:flex;gap:14px;align-items:center;max-width:92vw;pointer-events:none}
.tsk-toast.on{opacity:1;transform:translate(-50%,0);pointer-events:auto}.tsk-toast button{font:inherit;background:none;border:0;color:#37d4c4;font-weight:700;cursor:pointer}
.tsv{position:fixed;inset:0;z-index:63;display:flex;align-items:flex-end;justify-content:center;background:#0008;opacity:0;pointer-events:none;transition:opacity .2s}
.tsv.on{opacity:1;pointer-events:auto}
.tsv .box{width:min(560px,100%);background:#202024;border:1px solid #2e2e33;border-bottom:0;border-radius:24px 24px 0 0;padding:18px 18px calc(18px + env(safe-area-inset-bottom));color:#f2f2f3;font:15px/1.4 Figtree,system-ui,sans-serif;transform:translateY(40px);transition:transform .32s cubic-bezier(.3,1.3,.5,1)}
.tsv.on .box{transform:none}
.tsv small{display:block;color:#8d8d94;font-size:12.5px}
.tsv .old{margin:4px 0 12px;color:#8d8d94;text-decoration:line-through;text-decoration-color:#ff3d7180}
.tsv .say{min-height:84px;max-height:40vh;overflow:auto;padding:12px 14px;border-radius:16px;background:#121214;font-size:17px;line-height:1.45}
.tsv .say i{color:#8d8d94;font-style:normal}
.tsv .say:empty:before{content:"Parle : ta phrase remplacera la tâche";color:#6b6b72}
.tsv .row{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:16px}
.tsv .row button{display:grid;place-items:center;width:52px;height:52px;border-radius:50%;border:0;background:#121214;color:#f2f2f3;cursor:pointer;transition:transform .18s cubic-bezier(.3,1.6,.5,1),opacity .2s}
.tsv .row button:active{transform:scale(.88)}
.tsv .row button:disabled{opacity:.35}
.tsv .row svg{width:24px;height:24px;stroke:currentColor;fill:none;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
.tsv .rec{width:72px!important;height:72px!important;background:#ff3d71!important;color:#fff!important}
.tsv .rec.live{animation:tsvPulse 1.4s ease-out infinite}
.tsv .save{background:#37d4c4!important;color:#0e0e10!important}
.tsv .hint{text-align:center;margin-top:10px}
@keyframes tsvPulse{0%{box-shadow:0 0 0 0 #ff3d7199}100%{box-shadow:0 0 0 18px #ff3d7100}}
@media (prefers-reduced-motion:reduce){.tsv,.tsv .box{transition:none!important}.tsv .rec.live{animation:none}.tsk,.tsk .ai,.tsk .ai.best:before,.tsk-toast{transition:none!important}.tsk-sent{animation:none}}`
let pop,toastEl,toastTimer,current,anchor
const still=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
const el=(tag,cls,html)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e}
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
function build(){
 if(pop)return
 document.head.append(el('style',null,CSS))
 pop=el('div','tsk');toastEl=el('div','tsk-toast')
 pop.setAttribute('role','menu')
 pop.innerHTML=AIS.map((n,i)=>'<button type="button" role="menuitem" class="ai" data-ai="'+n+'" style="--i:'+i+'"><img alt="" src="'+LOGO[n]+'"></button>').join('')
  +'<button type="button" role="menuitem" class="done mic" aria-label="Modifier la tâche (au micro)"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L18.5 9.5a2.8 2.8 0 0 0 -4 -4L4 16v4"/><path d="M13.5 6.5l4 4"/></svg></button><span class="sep"></span><button type="button" role="menuitem" class="done ok" aria-label="C’est fait : retirer la tâche"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></button>'
 document.body.append(pop,toastEl)
 pop.querySelector('.ok').onclick=done
 pop.querySelector('.mic').onclick=()=>{const t=current;close();voice(t)}
 pop.onclick=e=>{const b=e.target.closest('.ai');if(b)send(b.dataset.ai)}
 document.addEventListener('pointerdown',e=>{if(pop.classList.contains('on')&&!pop.contains(e.target)&&!(anchor&&anchor.contains(e.target)))close()},true)
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&pop.classList.contains('on')){close();anchor?.focus?.()}})
 addEventListener('scroll',()=>close(),{passive:true,capture:true})
 addEventListener('resize',()=>close())
}
function place(row){
 const r=row.getBoundingClientRect(),w=pop.offsetWidth,h=pop.offsetHeight
 const left=Math.max(8,Math.min(innerWidth-w-8,r.left+20))
 const above=r.top-h-12>8
 const top=above?r.top-h-12:r.bottom+12
 const ax=Math.max(18,Math.min(w-30,r.left+40-left))
 Object.assign(pop.style,{left:left+'px',top:top+'px'})
 pop.style.setProperty('--ax',ax+'px');pop.style.setProperty('--ox',(ax+6)+'px')
 pop.style.setProperty('--oy',above?'100%':'0%')
 pop.style.setProperty('--ab',above?'-7px':'auto');pop.style.setProperty('--ay',above?'auto':'-7px')
 pop.style.setProperty('--ar',above?'45deg':'225deg')
}
function open(task){
 build()
 if(pop.classList.contains('on')&&anchor===task.anchor){close();return}
 close(true)
 current=task;anchor=task.anchor
 const best=route(task.item)
 pop.querySelectorAll('.ai').forEach(b=>{
  const n=b.dataset.ai,isBest=n===best
  b.classList.toggle('best',isBest)
  b.setAttribute('aria-label',(isBest?'Recommandé : ':'')+'Envoyer à '+(n==='Grok'?'Grok Bot':n)+' · '+task.item)
 })
 pop.querySelector('.mic').hidden=!task.voice
 anchor?.classList.add('tsk-hot')
 pop.classList.remove('on')
 if(anchor)place(anchor)
 requestAnimationFrame(()=>{pop.classList.add('on');pop.querySelector('.ai.best')?.focus({preventScroll:true})})
}
function close(){
 if(!pop)return
 pop.classList.remove('on')
 anchor?.classList.remove('tsk-hot')
}
function toast(text,undo,label='Annuler'){
 build();clearTimeout(toastTimer)
 toastEl.replaceChildren(el('span',null,esc(text)))
 if(undo){const b=el('button',null,esc(label));b.type='button';b.onclick=()=>{toastEl.classList.remove('on');undo()};toastEl.append(b)}
 toastEl.classList.add('on')
 toastTimer=setTimeout(()=>toastEl.classList.remove('on'),undo?6000:2600)
}
function flash(row){if(!row||still())return;row.classList.remove('tsk-sent');void row.offsetWidth;row.classList.add('tsk-sent')}
// Fait glisser la ligne hors de la liste avant d’enregistrer.
function leave(row){
 if(!row||still())return Promise.resolve()
 const h=row.offsetHeight
 return row.animate([{opacity:1,transform:'none',height:h+'px'},{opacity:0,transform:'translateX(48px)',height:h+'px',offset:.6},{opacity:0,transform:'translateX(48px)',height:'0px',paddingTop:0,paddingBottom:0}],{duration:420,easing:'cubic-bezier(.4,0,.2,1)',fill:'forwards'}).finished.catch(()=>{})
}
// Retire un élément d’une liste « a · b · c » sans toucher aux autres.
function without(text,item){
 const parts=String(text||'').split(' · ').map(s=>s.trim()).filter(Boolean)
 const i=parts.indexOf(item.trim())
 let out
 if(i>=0){parts.splice(i,1);out=parts.join(' · ')}
 else out=String(text||'').replace(item,'').replace(/( · ){2,}/g,' · ').replace(/^\s*·\s*|\s*·\s*$/g,'').trim()
 return out||null
}
async function done(){
 const task=current;if(!task)return
 const col=task.kind==='toi'?'en_attente':'prochaine_etape'
 close()
 const gone=leave(task.anchor)
 try{
  const client=await window.maClient()
  const got=await client.from('projets').select(col).eq('id',task.projectId).single()
  if(got.error)throw got.error
  const before=got.data[col],after=without(before,task.item)
  if(after===before||(after||'')===(before||''))throw new Error('absent')
  const upd=await client.from('projets').update({[col]:after,maj:new Date().toISOString()}).eq('id',task.projectId).select('id')
  if(upd.error||!upd.data?.length)throw upd.error||new Error('denied')
  await gone
  task.onChange?.()
  toast('Tâche retirée',async()=>{
   const back=await client.from('projets').update({[col]:before,maj:new Date().toISOString()}).eq('id',task.projectId).select('id')
   toast(back.error||!back.data?.length?'Impossible de remettre la tâche':'Tâche remise')
   task.onChange?.()
  })
 }catch(e){
  await gone;task.anchor?.getAnimations?.().forEach(a=>a.cancel())
  toast(String(e?.message)==='absent'?'Tâche déjà modifiée ailleurs : actualise':'Pas enregistré : seul le compte du Cockpit peut finir une tâche')
 }
}
function context(task){
 return [
  'Tâche : '+task.item,
  'Projet : '+(task.projectName||task.projectId)+(task.status?' · '+task.status:'')+'. Dashboard Mes-apps (Dam29001/Mes-apps, branche main), utilisé sur Android Pixel.',
  task.kind==='toi'?'Mode : cette étape attend ma décision ou mon test. Pose-moi d’abord la question à valider.':'Mode : autonomie. Fais cette étape seul ; si elle demande mon accord ou une clé, arrête-toi et liste ce qu’il te faut.',
  'Lis AGENTS.md avant de commencer. Montre-moi un aperçu avant toute publication.',
  'À la fin, mets à jour la ligne du projet dans la table projets (pct, statut, prochaine_etape, en_attente, maj) comme le dit AGENTS.md.',
  'Ne demande aucune clé secrète dans le chat.'
 ].join('\n')
}
function launch(url,pkg){
 if(/Android/i.test(navigator.userAgent)&&pkg){const u=new URL(url);location.href='intent://'+u.host+u.pathname+u.search+'#Intent;scheme=https;package='+pkg+';S.browser_fallback_url='+encodeURIComponent(url)+';end'}
 else window.open(url,'_blank','noopener')
}
// Lance la routine Claude Code en arrière-plan (fonction claude-dispatch). Faux si elle n’est pas prête : l’appelant ouvre alors Claude.
async function runClaude(text){
 try{
  const client=await window.maClient()
  const r=await client.functions.invoke('claude-dispatch',{body:{text}})
  if(!r.error&&r.data?.ok===true){
   const url=r.data.session
   toast('Lancé dans Claude · notification si une autorisation est nécessaire',url?()=>window.open(url,'_blank','noopener'):null,'Voir')
   return true
  }
  if(r.response?.status===429){toast('Trop de lancements cette heure · réessaie plus tard');return true}
 }catch{}
 return false
}
async function defaultSend(task,name){
 const text=context(task)
 if(name==='Grok'){
  try{
   const client=await window.maClient()
   const r=await client.functions.invoke('grok-dispatch',{body:{action:/audit|vérifi|tester|inspect/i.test(task.item)?'targeted_audit':'custom_task',project:task.projectId,title:task.item.slice(0,200),details:text,source:'cockpit'}})
   if(!r.error&&r.data?.ok===true){toast('Envoyé à Grok Bot');return}
  }catch{}
  try{await navigator.clipboard.writeText(text)}catch{}
  launch('https://grok.com/');toast('Grok Bot indisponible · contexte copié pour grok.com');return
 }
 if(await runClaude(text))return
 try{await navigator.clipboard.writeText(text)}catch{}
 launch('https://claude.ai/new?q='+encodeURIComponent(text),'com.anthropic.claude')
 toast('Ouverture de Claude avec le contexte')
}
async function send(chosen){
 const task=current;if(!task)return
 close();flash(task.anchor)
 if(task.send)return task.send(chosen,task)
 return defaultSend(task,chosen)
}
// ---------- Modifier une tâche au micro seulement : la phrase dictée remplace la tâche ----------
const Rec=window.SpeechRecognition||window.webkitSpeechRecognition
const ICO={x:'<path d="M6 6l12 12M18 6L6 18"/>',redo:'<path d="M4 12a8 8 0 1 0 3-6.2"/><path d="M4 4v5h5"/>',mic:'<path d="M9 5a3 3 0 0 1 6 0v5a3 3 0 0 1 -6 0z"/><path d="M5 10a7 7 0 0 0 14 0"/><path d="M8 21h8M12 17v4"/>',stop:'<rect x="7" y="7" width="10" height="10" rx="2"/>',ok:'<path d="M5 12.5l4.5 4.5L19 7.5"/>'}
const svg=k=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+ICO[k]+'</svg>'
let vbox,vrec=null,vwant=false,vtask=null,vsaid='',vmaybe=''
function heard(results){
 const done=[];let maybe=''
 for(let i=0;i<results.length;i++){
  const t=results[i][0].transcript.trim();if(!t)continue
  if(results[i].isFinal){const last=done[done.length-1];if(last&&t.startsWith(last))done[done.length-1]=t;else if(!last||!last.endsWith(t))done.push(t)}
  else maybe=maybe?maybe+' '+t:t
 }
 const said=done.join(' ')
 if(said&&maybe.startsWith(said))maybe=maybe.slice(said.length)
 return[said,maybe.trim()]
}
function vbuild(){
 if(vbox)return
 build()
 vbox=el('div','tsv')
 vbox.innerHTML='<div class="box" role="dialog" aria-modal="true" aria-label="Modifier la tâche au micro"><small>Tâche actuelle</small><p class="old"></p><small>Nouvelle tâche</small><div class="say" aria-live="polite"></div>'
  +'<div class="row"><button type="button" class="no" aria-label="Annuler">'+svg('x')+'</button><button type="button" class="redo" aria-label="Recommencer">'+svg('redo')+'</button><button type="button" class="rec" aria-label="Arrêter la dictée">'+svg('stop')+'</button><button type="button" class="save" aria-label="Enregistrer la nouvelle tâche">'+svg('ok')+'</button></div><small class="hint"></small></div>'
 document.body.append(vbox)
 vbox.onclick=e=>{if(e.target===vbox)vclose()}
 vbox.querySelector('.no').onclick=vclose
 vbox.querySelector('.redo').onclick=()=>{vsaid='';vmaybe='';vdraw();vlisten()}
 vbox.querySelector('.rec').onclick=()=>vrec?vstop():vlisten()
 vbox.querySelector('.save').onclick=vsave
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&vbox.classList.contains('on'))vclose()})
}
const vtext=()=>[vsaid,vmaybe].filter(Boolean).join(' ').replace(/\s+/g,' ').trim()
function vdraw(){
 const say=vbox.querySelector('.say')
 say.innerHTML=esc(vsaid)+(vmaybe?(vsaid?' ':'')+'<i>'+esc(vmaybe)+'</i>':'')
 say.scrollTop=say.scrollHeight
 vbox.querySelector('.save').disabled=!vtext()
}
function vstate(on){
 const b=vbox.querySelector('.rec');b.classList.toggle('live',on);b.innerHTML=svg(on?'stop':'mic')
 b.setAttribute('aria-label',on?'Arrêter la dictée':'Reprendre la dictée')
 vbox.querySelector('.hint').textContent=on?'J’écoute… touche ■ quand tu as fini':(vtext()?'Touche ✓ pour remplacer la tâche':'Touche le micro pour parler')
}
function vlisten(){
 if(vrec)return
 vwant=true
 const start=()=>{
  const base=vsaid
  vrec=new Rec();vrec.lang='fr-CH';vrec.continuous=true;vrec.interimResults=true
  vrec.onresult=e=>{const[said,maybe]=heard(e.results);vsaid=[base,said].filter(Boolean).join(' ');vmaybe=maybe;vdraw()}
  vrec.onerror=e=>{if(e.error==='not-allowed'||e.error==='service-not-allowed'){vwant=false;vbox.querySelector('.hint').textContent='Micro refusé · autorise-le dans le navigateur'}}
  // Chrome coupe l’écoute après un silence : on relance tant que le volet est ouvert.
  vrec.onend=()=>{if(vmaybe){vsaid=vtext();vmaybe=''}vrec=null;if(vwant&&vbox.classList.contains('on'))start();else{vstate(false);vdraw()}}
  try{vrec.start()}catch{}
 }
 start();vstate(true)
}
function vstop(){vwant=false;if(vrec){const r=vrec;vrec=null;r.onend=null;try{r.stop()}catch{}}if(vmaybe){vsaid=vtext();vmaybe=''}vstate(false);vdraw()}
function voice(task){
 if(!task)return
 if(!Rec){toast('Dictée indisponible sur ce navigateur · ouvre la page dans Chrome');return}
 vbuild();vtask=task;vsaid='';vmaybe=''
 vbox.querySelector('.old').textContent=task.item
 vdraw();vbox.classList.add('on');vlisten()
}
function vclose(){vstop();vbox?.classList.remove('on');vtask=null}
// Remplace un élément d’une liste « a · b · c » à la même place.
function swap(text,item,next){
 const parts=String(text||'').split(' · ').map(s=>s.trim()).filter(Boolean),i=parts.indexOf(item.trim())
 if(i<0)return null
 parts[i]=next.replace(/\s*·\s*/g,', ');return parts.join(' · ')
}
async function vsave(){
 const task=vtask,next=vtext().replace(/^./,c=>c.toUpperCase());if(!task||!next)return
 vclose()
 const col=task.kind==='toi'?'en_attente':'prochaine_etape'
 try{
  const client=await window.maClient()
  const got=await client.from('projets').select(col).eq('id',task.projectId).single()
  if(got.error)throw got.error
  const before=got.data[col],after=swap(before,task.item,next)
  if(after==null)throw new Error('absent')
  const upd=await client.from('projets').update({[col]:after,maj:new Date().toISOString()}).eq('id',task.projectId).select('id')
  if(upd.error||!upd.data?.length)throw upd.error||new Error('denied')
  flash(task.anchor);task.onChange?.()
  toast('Tâche modifiée',async()=>{
   const back=await client.from('projets').update({[col]:before,maj:new Date().toISOString()}).eq('id',task.projectId).select('id')
   toast(back.error||!back.data?.length?'Impossible de remettre l’ancienne tâche':'Ancienne tâche remise')
   task.onChange?.()
  })
 }catch(e){toast(String(e?.message)==='absent'?'Tâche déjà modifiée ailleurs : actualise':'Pas enregistré : seul le compte du Cockpit peut modifier une tâche')}
}
// ---------- Plusieurs tâches à la fois : toutes faites, ou envoyées ensemble à une IA ----------
async function batchDone(list,onChange){
 const groups=new Map()
 for(const t of list){const col=t.kind==='toi'?'en_attente':'prochaine_etape',k=t.projectId+'|'+col;if(!groups.has(k))groups.set(k,{id:t.projectId,col,items:[]});groups.get(k).items.push(t.item)}
 const client=await window.maClient(),undo=[];let n=0,fail=0
 await Promise.all(list.map(t=>leave(t.anchor)))
 for(const g of groups.values()){
  try{
   const got=await client.from('projets').select(g.col).eq('id',g.id).single()
   if(got.error)throw got.error
   const before=got.data[g.col];let after=before,gone=0
   for(const it of g.items){const a=without(after,it);if((a||'')!==(after||'')){after=a;gone++}}
   if(!gone){fail+=g.items.length;continue}
   const upd=await client.from('projets').update({[g.col]:after,maj:new Date().toISOString()}).eq('id',g.id).select('id')
   if(upd.error||!upd.data?.length)throw upd.error||new Error('denied')
   undo.push({...g,before});n+=gone;fail+=g.items.length-gone
  }catch{fail+=g.items.length}
 }
 onChange?.()
 if(!n){toast('Pas enregistré : seul le compte du Cockpit peut finir une tâche');return}
 toast(n+(n>1?' tâches retirées':' tâche retirée')+(fail?' · '+fail+' non retirée'+(fail>1?'s':''):''),async()=>{
  let ok=true
  for(const g of undo){const b=await client.from('projets').update({[g.col]:g.before,maj:new Date().toISOString()}).eq('id',g.id).select('id');if(b.error||!b.data?.length)ok=false}
  toast(ok?'Tâches remises':'Certaines tâches n’ont pas pu être remises');onChange?.()
 })
}
function batchContext(list){
 const byP=new Map();for(const t of list){const k=t.projectName||t.projectId;if(!byP.has(k))byP.set(k,[]);byP.get(k).push(t)}
 const lines=['Tâches à traiter ensemble ('+list.length+') :']
 for(const[p,ts]of byP){lines.push('Projet '+p+' :');ts.forEach(t=>lines.push('- '+t.item+(t.kind==='toi'?' (attend ma décision ou mon test : pose-moi la question)':' (autonomie)')))}
 return lines.concat([
  'Dashboard Mes-apps (Dam29001/Mes-apps, branche main), utilisé sur Android Pixel.',
  'Lis AGENTS.md avant de commencer. Traite les tâches une par une. Montre-moi un aperçu avant toute publication.',
  'À la fin, mets à jour chaque projet concerné dans la table projets (pct, statut, prochaine_etape, en_attente, maj) comme le dit AGENTS.md.',
  'Ne demande aucune clé secrète dans le chat.'
 ]).join('\n')
}
async function batchSend(list,name){
 list.forEach(t=>flash(t.anchor))
 if(name==='Grok'){
  let ok=0
  try{
   const client=await window.maClient()
   for(const t of list){const r=await client.functions.invoke('grok-dispatch',{body:{action:/audit|vérifi|tester|inspect/i.test(t.item)?'targeted_audit':'custom_task',project:t.projectId,title:t.item.slice(0,200),details:context(t),source:'cockpit'}});if(!r.error&&r.data?.ok===true)ok++}
  }catch{}
  if(ok===list.length){toast(ok+' tâches envoyées à Grok Bot');return}
  try{await navigator.clipboard.writeText(batchContext(list))}catch{}
  launch('https://grok.com/');toast((ok?ok+' envoyées · ':'')+'Grok Bot indisponible · liste copiée pour grok.com');return
 }
 const text=batchContext(list)
 if(await runClaude(text))return
 try{await navigator.clipboard.writeText(text)}catch{}
 launch('https://claude.ai/new?q='+encodeURIComponent(text),'com.anthropic.claude')
 toast('Ouverture de Claude avec les '+list.length+' tâches')
}
function batch(list,action,onChange){
 if(!list?.length)return
 if(action==='done')return batchDone(list,onChange)
 return batchSend(list,action)
}
window.taskSheet={open,close,toast,route,flash,runClaude,voice,batch,LOGO}
})()
