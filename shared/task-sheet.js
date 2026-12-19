// Volet « tâche de projet » commun aux deux Dashboards : « C’est fait » retire la tâche de la ligne projets,
// ou l’envoie à l’IA choisie automatiquement (code → Claude, audit/veille → Grok Bot, sinon Claude).
// ChatGPT et Gemini restent en suspens tant qu’ils ne sont pas paramétrés.
;(()=>{
const LOGO={
 Claude:'data:image/svg+xml;base64,PHN2ZyBoZWlnaHQ9IjFlbSIgc3R5bGU9ImZsZXg6bm9uZTtsaW5lLWhlaWdodDoxIiB2aWV3Qm94PSIwIDAgMjQgMjQiIHdpZHRoPSIxZW0iIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHRpdGxlPkNsYXVkZTwvdGl0bGU+PHBhdGggZD0iTTQuNzA5IDE1Ljk1NWw0LjcyLTIuNjQ3LjA4LS4yMy0uMDgtLjEyOEg5LjJsLS43OS0uMDQ4LTIuNjk4LS4wNzMtMi4zMzktLjA5Ny0yLjI2Ni0uMTIyLS41NzEtLjEyMUwwIDExLjc4NGwuMDU1LS4zNTIuNDgtLjMyMS42ODYuMDYgMS41Mi4xMDMgMi4yNzguMTU4IDEuNjUyLjA5NyAyLjQ0OS4yNTVoLjM4OWwuMDU1LS4xNTctLjEzNC0uMDk4LS4xMDMtLjA5Ny0yLjM1OC0xLjU5Ni0yLjU1Mi0xLjY4OC0xLjMzNi0uOTcyLS43MjQtLjQ5MS0uMzY0LS40NjItLjE1OC0xLjAwOC42NTYtLjcyMi44ODEuMDYuMjI1LjA2MS44OTMuNjg2IDEuOTA4IDEuNDc2IDIuNDkxIDEuODMzLjM2NS4zMDQuMTQ1LS4xMDMuMDE5LS4wNzMtLjE2NC0uMjc0LTEuMzU1LTIuNDQ2LTEuNDQ2LTIuNDktLjY0NC0xLjAzMi0uMTctLjYxOWEyLjk3IDIuOTcgMCAwMS0uMTA0LS43MjlMNi4yODMuMTM0IDYuNjk2IDBsLjk5Ni4xMzQuNDIuMzY0LjYyIDEuNDE0IDEuMDAyIDIuMjI5IDEuNTU1IDMuMDMuNDU2Ljg5OC4yNDMuODMyLjA5MS4yNTVoLjE1OFY5LjAxbC4xMjgtMS43MDYuMjM3LTIuMDk1LjIzLTIuNjk1LjA4LS43Ni4zNzYtLjkxLjc0Ny0uNDkyLjU4NC4yOC40OC42ODUtLjA2Ny40NDQtLjI4NiAxLjg1MS0uNTU5IDIuOTAzLS4zNjQgMS45NDJoLjIxMmwuMjQzLS4yNDIuOTg1LTEuMzA2IDEuNjUyLTIuMDY0LjczLS44Mi44NS0uOTA0LjU0Ny0uNDMxaDEuMDMzbC43NiAxLjEyOS0uMzQgMS4xNjYtMS4wNjQgMS4zNDctLjg4MSAxLjE0Mi0xLjI2NCAxLjctLjc5IDEuMzYuMDczLjExLjE4OC0uMDIgMi44NTYtLjYwNiAxLjU0My0uMjggMS44NDEtLjMxNS44MzMuMzg4LjA5MS4zOTUtLjMyOC44MDctMS45NjkuNDg2LTIuMzA5LjQ2Mi0zLjQzOS44MTMtLjA0Mi4wMy4wNDkuMDYxIDEuNTQ5LjE0Ni42NjIuMDM2aDEuNjIybDMuMDIuMjI1Ljc5LjUyMi40NzQuNjM4LS4wNzkuNDg1LTEuMjE1LjYyLTEuNjQtLjM4OS0zLjgyOS0uOTEtMS4zMTItLjMyOWgtLjE4MnYuMTFsMS4wOTMgMS4wNjggMi4wMDYgMS44MSAyLjUwOSAyLjMzLjEyNy41NzgtLjMyMi40NTUtLjM0LS4wNDktMi4yMDUtMS42NTctLjg1MS0uNzQ3LTEuOTI2LTEuNjJoLS4xMjh2LjE3bC40NDQuNjQ5IDIuMzQ1IDMuNTIxLjEyMiAxLjA4LS4xNy4zNTMtLjYwOC4yMTMtLjY2OC0uMTIyLTEuMzc0LTEuOTI1LTEuNDE1LTIuMTY3LTEuMTQzLTEuOTQzLS4xNC4wOC0uNjc0IDcuMjU0LS4zMTYuMzctLjcyOS4yOC0uNjA3LS40NjEtLjMyMi0uNzQ3LjMyMi0xLjQ3Ni4zODktMS45MjQuMzE1LTEuNTMuMjg2LTEuOS4xNy0uNjMyLS4wMTItLjA0Mi0uMTQuMDE4LTEuNDM0IDEuOTY3LTIuMTggMi45NDUtMS43MjYgMS44NDUtLjQxNC4xNjQtLjcxNy0uMzcuMDY3LS42NjIuNDAxLS41ODkgMi4zODgtMy4wMzYgMS40NC0xLjg4Mi45My0xLjA4Ni0uMDA2LS4xNThoLS4wNTVMNC4xMzIgMTguNTZsLTEuMTMuMTQ2LS40ODctLjQ1Ni4wNjEtLjc0Ni4yMzEtLjI0MyAxLjkwOC0xLjMxMi0uMDA2LjAwNnoiIGZpbGw9IiNEOTc3NTciIGZpbGwtcnVsZT0ibm9uemVybyI+PC9wYXRoPjwvc3ZnPg==',
 Grok:'data:image/svg+xml;base64,PHN2ZyBmaWxsPSIjZjJmMmYzIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiIGhlaWdodD0iMWVtIiBzdHlsZT0iZmxleDpub25lO2xpbmUtaGVpZ2h0OjEiIHZpZXdCb3g9IjAgMCAyNCAyNCIgd2lkdGg9IjFlbSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48dGl0bGU+R3JvazwvdGl0bGU+PHBhdGggZD0iTTkuMjcgMTUuMjlsNy45NzgtNS44OTdjLjM5MS0uMjkuOTUtLjE3NyAxLjEzNy4yNzIuOTggMi4zNjkuNTQyIDUuMjE1LTEuNDEgNy4xNjktMS45NTEgMS45NTQtNC42NjcgMi4zODItNy4xNDkgMS40MDZsLTIuNzExIDEuMjU3YzMuODg5IDIuNjYxIDguNjExIDIuMDAzIDExLjU2Mi0uOTUzIDIuMzQxLTIuMzQ0IDMuMDY2LTUuNTM5IDIuMzg4LTguNDJsLjAwNi4wMDdjLS45ODMtNC4yMzIuMjQyLTUuOTI0IDIuNzUtOS4zODMuMDYtLjA4Mi4xMi0uMTY0LjE3OS0uMjQ4bC0zLjMwMSAzLjMwNXYtLjAxTDkuMjY3IDE1LjI5Mk03LjYyMyAxNi43MjNjLTIuNzkyLTIuNjctMi4zMS02LjgwMS4wNzEtOS4xODQgMS43NjEtMS43NjMgNC42NDctMi40ODMgNy4xNjYtMS40MjVsMi43MDUtMS4yNWE3LjgwOCA3LjgwOCAwIDAwLTEuODI5LTFBOC45NzUgOC45NzUgMCAwMDUuOTg0IDUuODNjLTIuNTMzIDIuNTM2LTMuMzMgNi40MzYtMS45NjIgOS43NjQgMS4wMjIgMi40ODctLjY1MyA0LjI0Ni0yLjM0IDYuMDIyLS41OTkuNjMtMS4xOTkgMS4yNTktMS42ODIgMS45MjVsNy42Mi02LjgxNSI+PC9wYXRoPjwvc3ZnPg=='
}
const AIS=[['Claude',''],['Grok',''],['ChatGPT','en suspens'],['Gemini','à paramétrer']]
// Règles de choix (à remplacer par le choix de Grok Bot quand ses routines répondront en direct).
function route(text){
 const t=String(text||'')
 if(/\b(code|bug|corrig|correctif|css|js|html|page|bouton|appli|app\b|404|publier|écran|onglet|fonction|déboguer|police|cache)/i.test(t))return['Claude','C’est du code : toujours Claude']
 if(/audit|vérifi|veille|recherche|nouveaut|surveill|inspect/i.test(t))return['Grok','Vérification ou veille : Grok Bot']
 return['Claude','Par défaut : Claude']
}
const CSS=`.tsk-scrim{position:fixed;inset:0;background:#000a;opacity:0;pointer-events:none;transition:opacity .25s;z-index:60}.tsk-scrim.on{opacity:1;pointer-events:auto}
.tsk{position:fixed;left:0;right:0;bottom:0;max-width:560px;margin:0 auto;background:#18181b;color:#f2f2f3;border-radius:24px 24px 0 0;border-top:1px solid #26262a;padding:10px 18px calc(22px + env(safe-area-inset-bottom));transform:translateY(105%);transition:transform .32s cubic-bezier(.2,.9,.3,1);z-index:61;font:15px/1.4 Figtree,system-ui,sans-serif}
.tsk.on{transform:none}.tsk button{font:inherit;color:inherit;background:none;border:0;cursor:pointer}
.tsk .grab{width:40px;height:4px;border-radius:4px;background:#3a3a40;margin:0 auto 12px}
.tsk .t{font-size:16px;font-weight:600}.tsk .p{color:#8d8d94;font-size:13px;margin:2px 0 14px}
.tsk .done{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;padding:14px;border-radius:16px;background:#121214;border:1px solid #26262a;font-weight:600}
.tsk .done svg{width:20px;height:20px;stroke:#37d4c4;fill:none;stroke-width:2.4}
.tsk .lab{color:#8d8d94;font-size:12.5px;text-transform:uppercase;letter-spacing:.04em;margin:18px 0 8px}
.tsk .pick{display:flex;align-items:center;gap:12px;padding:12px;border-radius:16px;background:#37d4c414;border:1px solid #37d4c455}
.tsk .pick img{width:34px;height:34px;padding:6px;border-radius:12px;background:#ffffff0d}.tsk .pick b{display:block}.tsk .pick small{color:#8d8d94;font-size:12.5px}
.tsk .ais{display:flex;gap:10px;margin-top:12px}.tsk .ai{flex:1;display:flex;flex-direction:column;align-items:center;gap:4px;padding:10px 4px;border-radius:14px;background:#121214;border:1px solid #26262a;font-size:11.5px;color:#8d8d94}
.tsk .ai img{width:24px;height:24px}.tsk .ai[aria-pressed=true]{border-color:#37d4c4;color:#f2f2f3}.tsk .ai:disabled{opacity:.38;cursor:default}.tsk .ai em{font-style:normal;font-size:10.5px}
.tsk .send{width:100%;margin-top:10px;padding:14px;border-radius:16px;background:#37d4c4!important;color:#0e0e10!important;font-weight:700}
.tsk-toast{position:fixed;left:50%;bottom:24px;transform:translate(-50%,30px);opacity:0;background:#2a2a2f;color:#f2f2f3;padding:12px 16px;border-radius:14px;font:14px Figtree,system-ui,sans-serif;transition:.3s;z-index:62;display:flex;gap:14px;align-items:center;max-width:92vw;pointer-events:none}
.tsk-toast.on{opacity:1;transform:translate(-50%,0);pointer-events:auto}.tsk-toast button{font:inherit;background:none;border:0;color:#37d4c4;font-weight:700;cursor:pointer}`
let sheet,scrim,toastEl,toastTimer,current,chosen
const el=(tag,cls,html)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e}
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
function build(){
 if(sheet)return
 document.head.append(el('style',null,CSS))
 scrim=el('div','tsk-scrim');sheet=el('div','tsk');toastEl=el('div','tsk-toast')
 sheet.setAttribute('role','dialog');sheet.setAttribute('aria-modal','true');sheet.setAttribute('aria-labelledby','tskT')
 sheet.innerHTML='<div class="grab"></div><div class="t" id="tskT"></div><div class="p"></div>'
  +'<button type="button" class="done"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>C’est fait · retirer la tâche</button>'
  +'<div class="lab">Ou confier à une IA</div><div class="pick"><img alt=""><span><b></b><small></small></span></div>'
  +'<div class="ais">'+AIS.map(([n,off])=>'<button type="button" class="ai" data-ai="'+n+'"'+(off?' disabled':'')+' aria-pressed="false">'+(LOGO[n]?'<img alt="" src="'+LOGO[n]+'">':'<span style="height:24px"></span>')+n+(off?'<em>'+off+'</em>':'')+'</button>').join('')+'</div>'
  +'<button type="button" class="send"></button>'
 document.body.append(scrim,sheet,toastEl)
 scrim.onclick=close
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&sheet.classList.contains('on'))close()})
 sheet.querySelector('.done').onclick=done
 sheet.querySelector('.ais').onclick=e=>{const b=e.target.closest('.ai:not(:disabled)');if(b)pick(b.dataset.ai,'Choisi à la main')}
 sheet.querySelector('.send').onclick=send
}
function pick(name,why){
 chosen=name
 sheet.querySelector('.pick img').src=LOGO[name]
 sheet.querySelector('.pick b').textContent=(why==='Choisi à la main'?'':'Choix auto : ')+name
 sheet.querySelector('.pick small').textContent=why
 sheet.querySelector('.send').textContent='Envoyer à '+(name==='Grok'?'Grok Bot':name)
 sheet.querySelectorAll('.ai').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.ai===name)))
}
function open(task){
 build();current=task
 sheet.querySelector('.t').textContent=task.item
 sheet.querySelector('.p').textContent=task.projectName||''
 const [n,why]=route(task.item);pick(n,why)
 scrim.classList.add('on');sheet.classList.add('on')
 setTimeout(()=>sheet.querySelector('.send').focus({preventScroll:true}),50)
}
function close(){if(!sheet)return;scrim.classList.remove('on');sheet.classList.remove('on')}
function toast(text,undo){
 build();clearTimeout(toastTimer)
 toastEl.replaceChildren(el('span',null,esc(text)))
 if(undo){const b=el('button',null,'Annuler');b.type='button';b.onclick=()=>{toastEl.classList.remove('on');undo()};toastEl.append(b)}
 toastEl.classList.add('on')
 toastTimer=setTimeout(()=>toastEl.classList.remove('on'),undo?6000:2600)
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
 try{
  const client=await window.maClient()
  const got=await client.from('projets').select(col).eq('id',task.projectId).single()
  if(got.error)throw got.error
  const before=got.data[col],after=without(before,task.item)
  if(after===before||(after||'')===(before||''))throw new Error('absent')
  const upd=await client.from('projets').update({[col]:after,maj:new Date().toISOString()}).eq('id',task.projectId).select('id')
  if(upd.error||!upd.data?.length)throw upd.error||new Error('denied')
  task.onChange?.()
  toast('Tâche retirée',async()=>{
   const back=await client.from('projets').update({[col]:before,maj:new Date().toISOString()}).eq('id',task.projectId).select('id')
   toast(back.error||!back.data?.length?'Impossible de remettre la tâche':'Tâche remise')
   task.onChange?.()
  })
 }catch(e){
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
 try{await navigator.clipboard.writeText(text)}catch{}
 launch('https://claude.ai/new?q='+encodeURIComponent(text),'com.anthropic.claude')
 toast('Ouverture de Claude avec le contexte')
}
async function send(){
 const task=current;if(!task)return
 close()
 if(task.send)return task.send(chosen,task)
 return defaultSend(task,chosen)
}
window.taskSheet={open,close,toast,route}
})()
