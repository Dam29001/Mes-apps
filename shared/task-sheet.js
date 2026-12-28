// Volet « tâche de projet » commun aux deux Dashboards : « C’est fait » termine la tâche (historique compris),
// ou l’envoie à l’IA choisie automatiquement (code → Claude, audit/veille → Grok Bot, sinon Claude).
// Appui long sur une tâche, IA ou « À toi » (partout où la ligne porte data-pk) : choisir l’IA, pour cette tâche ou pour toutes les tâches cochées.
// Une tâche « À toi » reste à Damien : le tag dit seulement quelle IA l’aide quand il touche « Valider ».
// ChatGPT et Gemini restent en suspens tant qu’ils ne sont pas paramétrés.
;(()=>{
const LOGO={
 Claude:'data:image/svg+xml;base64,PHN2ZyBoZWlnaHQ9IjFlbSIgc3R5bGU9ImZsZXg6bm9uZTtsaW5lLWhlaWdodDoxIiB2aWV3Qm94PSIwIDAgMjQgMjQiIHdpZHRoPSIxZW0iIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHRpdGxlPkNsYXVkZTwvdGl0bGU+PHBhdGggZD0iTTQuNzA5IDE1Ljk1NWw0LjcyLTIuNjQ3LjA4LS4yMy0uMDgtLjEyOEg5LjJsLS43OS0uMDQ4LTIuNjk4LS4wNzMtMi4zMzktLjA5Ny0yLjI2Ni0uMTIyLS41NzEtLjEyMUwwIDExLjc4NGwuMDU1LS4zNTIuNDgtLjMyMS42ODYuMDYgMS41Mi4xMDMgMi4yNzguMTU4IDEuNjUyLjA5NyAyLjQ0OS4yNTVoLjM4OWwuMDU1LS4xNTctLjEzNC0uMDk4LS4xMDMtLjA5Ny0yLjM1OC0xLjU5Ni0yLjU1Mi0xLjY4OC0xLjMzNi0uOTcyLS43MjQtLjQ5MS0uMzY0LS40NjItLjE1OC0xLjAwOC42NTYtLjcyMi44ODEuMDYuMjI1LjA2MS44OTMuNjg2IDEuOTA4IDEuNDc2IDIuNDkxIDEuODMzLjM2NS4zMDQuMTQ1LS4xMDMuMDE5LS4wNzMtLjE2NC0uMjc0LTEuMzU1LTIuNDQ2LTEuNDQ2LTIuNDktLjY0NC0xLjAzMi0uMTctLjYxOWEyLjk3IDIuOTcgMCAwMS0uMTA0LS43MjlMNi4yODMuMTM0IDYuNjk2IDBsLjk5Ni4xMzQuNDIuMzY0LjYyIDEuNDE0IDEuMDAyIDIuMjI5IDEuNTU1IDMuMDMuNDU2Ljg5OC4yNDMuODMyLjA5MS4yNTVoLjE1OFY5LjAxbC4xMjgtMS43MDYuMjM3LTIuMDk1LjIzLTIuNjk1LjA4LS43Ni4zNzYtLjkxLjc0Ny0uNDkyLjU4NC4yOC40OC42ODUtLjA2Ny40NDQtLjI4NiAxLjg1MS0uNTU5IDIuOTAzLS4zNjQgMS45NDJoLjIxMmwuMjQzLS4yNDIuOTg1LTEuMzA2IDEuNjUyLTIuMDY0LjczLS44Mi44NS0uOTA0LjU0Ny0uNDMxaDEuMDMzbC43NiAxLjEyOS0uMzQgMS4xNjYtMS4wNjQgMS4zNDctLjg4MSAxLjE0Mi0xLjI2NCAxLjctLjc5IDEuMzYuMDczLjExLjE4OC0uMDIgMi44NTYtLjYwNiAxLjU0My0uMjggMS44NDEtLjMxNS44MzMuMzg4LjA5MS4zOTUtLjMyOC44MDctMS45NjkuNDg2LTIuMzA5LjQ2Mi0zLjQzOS44MTMtLjA0Mi4wMy4wNDkuMDYxIDEuNTQ5LjE0Ni42NjIuMDM2aDEuNjIybDMuMDIuMjI1Ljc5LjUyMi40NzQuNjM4LS4wNzkuNDg1LTEuMjE1LjYyLTEuNjQtLjM4OS0zLjgyOS0uOTEtMS4zMTItLjMyOWgtLjE4MnYuMTFsMS4wOTMgMS4wNjggMi4wMDYgMS44MSAyLjUwOSAyLjMzLjEyNy41NzgtLjMyMi40NTUtLjM0LS4wNDktMi4yMDUtMS42NTctLjg1MS0uNzQ3LTEuOTI2LTEuNjJoLS4xMjh2LjE3bC40NDQuNjQ5IDIuMzQ1IDMuNTIxLjEyMiAxLjA4LS4xNy4zNTMtLjYwOC4yMTMtLjY2OC0uMTIyLTEuMzc0LTEuOTI1LTEuNDE1LTIuMTY3LTEuMTQzLTEuOTQzLS4xNC4wOC0uNjc0IDcuMjU0LS4zMTYuMzctLjcyOS4yOC0uNjA3LS40NjEtLjMyMi0uNzQ3LjMyMi0xLjQ3Ni4zODktMS45MjQuMzE1LTEuNTMuMjg2LTEuOS4xNy0uNjMyLS4wMTItLjA0Mi0uMTQuMDE4LTEuNDM0IDEuOTY3LTIuMTggMi45NDUtMS43MjYgMS44NDUtLjQxNC4xNjQtLjcxNy0uMzcuMDY3LS42NjIuNDAxLS41ODkgMi4zODgtMy4wMzYgMS40NC0xLjg4Mi45My0xLjA4Ni0uMDA2LS4xNThoLS4wNTVMNC4xMzIgMTguNTZsLTEuMTMuMTQ2LS40ODctLjQ1Ni4wNjEtLjc0Ni4yMzEtLjI0MyAxLjkwOC0xLjMxMi0uMDA2LjAwNnoiIGZpbGw9IiNEOTc3NTciIGZpbGwtcnVsZT0ibm9uemVybyI+PC9wYXRoPjwvc3ZnPg==',
 Grok:'data:image/svg+xml;base64,PHN2ZyBmaWxsPSIjZjJmMmYzIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiIGhlaWdodD0iMWVtIiBzdHlsZT0iZmxleDpub25lO2xpbmUtaGVpZ2h0OjEiIHZpZXdCb3g9IjAgMCAyNCAyNCIgd2lkdGg9IjFlbSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48dGl0bGU+R3JvazwvdGl0bGU+PHBhdGggZD0iTTkuMjcgMTUuMjlsNy45NzgtNS44OTdjLjM5MS0uMjkuOTUtLjE3NyAxLjEzNy4yNzIuOTggMi4zNjkuNTQyIDUuMjE1LTEuNDEgNy4xNjktMS45NTEgMS45NTQtNC42NjcgMi4zODItNy4xNDkgMS40MDZsLTIuNzExIDEuMjU3YzMuODg5IDIuNjYxIDguNjExIDIuMDAzIDExLjU2Mi0uOTUzIDIuMzQxLTIuMzQ0IDMuMDY2LTUuNTM5IDIuMzg4LTguNDJsLjAwNi4wMDdjLS45ODMtNC4yMzIuMjQyLTUuOTI0IDIuNzUtOS4zODMuMDYtLjA4Mi4xMi0uMTY0LjE3OS0uMjQ4bC0zLjMwMSAzLjMwNXYtLjAxTDkuMjY3IDE1LjI5Mk03LjYyMyAxNi43MjNjLTIuNzkyLTIuNjctMi4zMS02LjgwMS4wNzEtOS4xODQgMS43NjEtMS43NjMgNC42NDctMi40ODMgNy4xNjYtMS40MjVsMi43MDUtMS4yNWE3LjgwOCA3LjgwOCAwIDAwLTEuODI5LTFBOC45NzUgOC45NzUgMCAwMDUuOTg0IDUuODNjLTIuNTMzIDIuNTM2LTMuMzMgNi40MzYtMS45NjIgOS43NjQgMS4wMjIgMi40ODctLjY1MyA0LjI0Ni0yLjM0IDYuMDIyLS41OTkuNjMtMS4xOTkgMS4yNTktMS42ODIgMS45MjVsNy42Mi02LjgxNSI+PC9wYXRoPjwvc3ZnPg=='
}
LOGO.ChatGPT='data:image/svg+xml;base64,PHN2ZyBmaWxsPSJjdXJyZW50Q29sb3IiIGZpbGwtcnVsZT0iZXZlbm9kZCIgaGVpZ2h0PSIxZW0iIHN0eWxlPSJmbGV4Om5vbmU7bGluZS1oZWlnaHQ6MSIgdmlld0JveD0iMCAwIDI0IDI0IiB3aWR0aD0iMWVtIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPjx0aXRsZT5PcGVuQUk8L3RpdGxlPjxwYXRoIGQ9Ik05LjIwNSA4LjY1OHYtMi4yNmMwLS4xOS4wNzItLjMzMy4yMzgtLjQyOGw0LjU0My0yLjYxNmMuNjE5LS4zNTcgMS4zNTYtLjUyMyAyLjExNy0uNTIzIDIuODU0IDAgNC42NjIgMi4yMTIgNC42NjIgNC41NjYgMCAuMTY3IDAgLjM1Ny0uMDI0LjU0N2wtNC43MS0yLjc1OWEuNzk3Ljc5NyAwIDAwLS44NTYgMGwtNS45NyAzLjQ3M3ptMTAuNjA5IDguOFYxMi4wNmMwLS4zMzMtLjE0My0uNTctLjQyOS0uNzM3bC01Ljk3LTMuNDczIDEuOTUtMS4xMThhLjQzMy40MzMgMCAwMS40NzYgMGw0LjU0MyAyLjYxN2MxLjMwOS43NiAyLjE4OSAyLjM3OCAyLjE4OSAzLjk0OCAwIDEuODA4LTEuMDcgMy40NzMtMi43NiA0LjE2M3pNNy44MDIgMTIuNzAzbC0xLjk1LTEuMTQyYy0uMTY3LS4wOTUtLjIzOS0uMjM4LS4yMzktLjQyOFY1Ljg5OWMwLTIuNTQ1IDEuOTUtNC40NzIgNC41OTEtNC40NzIgMSAwIDEuOTI3LjMzMyAyLjcxMi45MjhMOC4yMyA1LjA2N2MtLjI4NS4xNjYtLjQyOC40MDQtLjQyOC43Mzd2Ni44OTh6TTEyIDE1LjEyOGwtMi43OTUtMS41N3YtMy4zM0wxMiA4LjY1OGwyLjc5NSAxLjU3djMuMzNMMTIgMTUuMTI4em0xLjc5NiA3LjIzYy0xIDAtMS45MjctLjMzMi0yLjcxMi0uOTI3bDQuNjg2LTIuNzEyYy4yODUtLjE2Ni40MjgtLjQwNC40MjgtLjczN3YtNi44OThsMS45NzQgMS4xNDJjLjE2Ny4wOTUuMjM4LjIzOC4yMzguNDI4djUuMjMzYzAgMi41NDUtMS45NzQgNC40NzItNC42MTQgNC40NzJ6bS01LjYzNy01LjMwM2wtNC41NDQtMi42MTdjLTEuMzA4LS43NjEtMi4xODgtMi4zNzgtMi4xODgtMy45NDhBNC40ODIgNC40ODIgMCAwMTQuMjEgNi4zMjd2NS40MjNjMCAuMzMzLjE0My41NzEuNDI4LjczOGw1Ljk0NyAzLjQ0OS0xLjk1IDEuMTE4YS40MzIuNDMyIDAgMDEtLjQ3NiAwem0tLjI2MiAzLjljLTIuNjg4IDAtNC42NjItMi4wMjEtNC42NjItNC41MTkgMC0uMTkuMDI0LS4zOC4wNDctLjU3bDQuNjg2IDIuNzFjLjI4Ni4xNjcuNTcxLjE2Ny44NTYgMGw1Ljk3LTMuNDQ4djIuMjZjMCAuMTktLjA3LjMzMy0uMjM3LjQyOGwtNC41NDMgMi42MTZjLS42MTkuMzU3LTEuMzU2LjUyMy0yLjExNy41MjN6bTUuODk5IDIuODNhNS45NDcgNS45NDcgMCAwMDUuODI3LTQuNzU2QzIyLjI4NyAxOC4zMzkgMjQgMTUuODQgMjQgMTMuMjk2YzAtMS42NjUtLjcxMy0zLjI4Mi0xLjk5OC00LjQ0OC4xMTktLjUuMTktLjk5OS4xOS0xLjQ5OCAwLTMuNDAxLTIuNzU5LTUuOTQ3LTUuOTQ2LTUuOTQ3LS42NDIgMC0xLjI2LjA5NS0xLjg4LjMxQTUuOTYyIDUuOTYyIDAgMDAxMC4yMDUgMGE1Ljk0NyA1Ljk0NyAwIDAwLTUuODI3IDQuNzU3QzEuNzEzIDUuNDQ3IDAgNy45NDUgMCAxMC40OWMwIDEuNjY2LjcxMyAzLjI4MyAxLjk5OCA0LjQ0OC0uMTE5LjUtLjE5IDEtLjE5IDEuNDk5IDAgMy40MDEgMi43NTkgNS45NDYgNS45NDYgNS45NDYuNjQyIDAgMS4yNi0uMDk1IDEuODgtLjMwOWE1Ljk2IDUuOTYgMCAwMDQuMTYyIDEuNzEzeiI+PC9wYXRoPjwvc3ZnPg=='
const AIS=['Claude','ChatGPT','Grok']
// Rôles (20.12.26) : code → Claude, design → ChatGPT, orchestration et vérification → Grok Bot.
// Une tâche peut commencer par un tag [Claude], [ChatGPT] ou [Grok] : il gagne toujours.
const TAG=/^\s*\[(Claude|ChatGPT|Grok)\]\s*/i
const NAME={claude:'Claude',chatgpt:'ChatGPT',grok:'Grok'}
function tagOf(text){const m=String(text||'').match(TAG);return m?NAME[m[1].toLowerCase()]:null}
function untag(text){return String(text||'').replace(TAG,'')}
// Priorité écrite en fin de tâche : « (priorité haute) » passe devant, « (priorité basse) » à la fin.
const PRIO=/\s*\(priorité (haute|basse)\)\s*$/i
const level=text=>{const m=String(text||'').match(PRIO);return m?(m[1].toLowerCase()==='haute'?0:2):1}
const plain=text=>untag(text).replace(PRIO,'')
function retag(text,name){return '['+name+'] '+untag(text)}
function route(text){
 const tag=tagOf(text);if(tag)return tag
 const t=untag(text)
 if(/design|visuel|maquette|mockup|couleur|thème|theme|style|icône|logo|typo|police|mise en page|aperçu/i.test(t))return'ChatGPT'
 if(/audit|vérifi|veille|recherche|nouveaut|surveill|inspect|orchestr|répart|trier/i.test(t))return'Grok'
 return'Claude'
}
const CSS=`.tsk{position:fixed;z-index:61;display:flex;align-items:center;gap:6px;padding:6px;background:#202024;border:1px solid #2e2e33;border-radius:999px;box-shadow:0 12px 32px #000c,0 2px 6px #0008;transform-origin:var(--ox,50%) var(--oy,100%);opacity:0;transform:scale(.6);pointer-events:none;transition:opacity .16s,transform var(--sp-pop-d,.32s) var(--sp-pop,cubic-bezier(.3,1.5,.5,1))}
.tsk.on{opacity:1;transform:none;pointer-events:auto}
.tsk:after{content:"";position:absolute;left:var(--ax,40px);top:var(--ay,auto);bottom:var(--ab,-6px);width:12px;height:12px;background:#202024;border:solid #2e2e33;border-width:0 1px 1px 0;transform:rotate(var(--ar,45deg))}
.tsk button{position:relative;display:grid;place-items:center;width:52px;height:52px;border-radius:50%;border:0;background:#242428;color:#f2f4f3;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:transform .18s cubic-bezier(.3,1.6,.5,1),background .2s}
.tsk button:active{transform:scale(var(--press-icon,.92))}
.tsk button img{width:26px;height:26px}
.tsk .ai{opacity:0;transform:translateY(8px) scale(.7);filter:none}
.tsk.on .ai{opacity:1;transform:none;filter:none;transition:opacity .2s calc(var(--i)*40ms + 50ms),transform var(--sp-pop-d,.38s) var(--sp-pop,cubic-bezier(.3,1.6,.5,1)) calc(var(--i)*40ms + 50ms)}
.tsk .ai.best:before{content:"";position:absolute;inset:-4px;border-radius:50%;border:2.5px solid #b5480f;opacity:0;transform:scale(1.25)}
.tsk.on .ai.best:before{opacity:1;transform:none;transition:opacity .2s .26s,transform .4s cubic-bezier(.3,1.6,.5,1) .26s}
.tsk .n{min-width:28px;padding-left:8px;text-align:center;color:#f2f4f3;font:700 17px Figtree,system-ui,sans-serif}
.tsk .n[hidden]{display:none}
.tsk img[data-ai=ChatGPT],.tsk [data-ai=ChatGPT] img{filter:invert(1)}
[data-pk]{-webkit-touch-callout:none;-webkit-user-select:none;user-select:none}
.tsk-with{width:18px;height:18px;vertical-align:-4px}.tsk-with[data-ai=ChatGPT]{filter:invert(1)}
.tsk-hold{transform:scale(.98);transition:transform .45s ease-out}
.tsk button:focus-visible{outline:2px solid #ffb78a;outline-offset:2px}
.tsk-hot{background:#b5480f1f!important;border-radius:10px;transition:background .2s}
.tsk-sent{animation:tskSent .7s ease-out}
@keyframes tskSent{0%{box-shadow:inset 3px 0 #b5480f;background:#b5480f2e}100%{box-shadow:inset 3px 0 #b5480f00;background:transparent}}
.tsk-toast{position:fixed;left:50%;bottom:calc(24px + env(safe-area-inset-bottom));transform:translate(-50%,30px);opacity:0;background:#2a2a2f;color:#f2f4f3;padding:12px 16px;border-radius:14px;font:14px Figtree,system-ui,sans-serif;transition:opacity .3s ease,transform .3s cubic-bezier(.3,1.3,.5,1);z-index:62;display:flex;gap:14px;align-items:center;max-width:92vw;pointer-events:none}
.tsk-toast.on{opacity:1;transform:translate(-50%,0);pointer-events:auto}.tsk-toast button{font:inherit;background:none;border:0;color:#f2f4f3;font-weight:700;cursor:pointer}
@media (prefers-reduced-motion:reduce){.tsk,.tsk .ai,.tsk .ai.best:before,.tsk-toast{transition:none!important}.tsk-sent{animation:none}}`
let pop,toastEl,toastTimer,anchor
const label=n=>n==='Grok'?'Grok Bot':n
const still=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
const el=(tag,cls,html)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e}
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
function build(){
 if(pop)return
 document.head.append(el('style',null,CSS))
 pop=el('div','tsk');toastEl=el('div','tsk-toast')
 pop.setAttribute('role','menu')
 pop.setAttribute('aria-label','Choisir l’IA')
 pop.innerHTML='<b class="n" hidden></b>'+AIS.map((n,i)=>'<button type="button" role="menuitem" class="ai" data-ai="'+n+'" style="--i:'+i+'"><img alt="" src="'+LOGO[n]+'"></button>').join('')
 document.body.append(pop,toastEl)
 pop.onclick=e=>{const b=e.target.closest('.ai');if(b){const list=chosen;close();moveTo(list,b.dataset.ai)}}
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
// Choix de l’IA : list = les tâches concernées, at = la ligne ou le bouton touché.
let chosen=[]
function choose(list,at){
 if(!list.length)return
 build();close();chosen=list;anchor=at
 // Dans une fenêtre modale, le menu doit y entrer pour rester visible et touchable.
 ;(at.closest('dialog[open]')||document.body).append(pop)
 const same=new Set(list.map(t=>route(t.item))),now=same.size===1?[...same][0]:''
 const n=pop.querySelector('.n');n.hidden=list.length<2;n.textContent=list.length
 pop.querySelectorAll('.ai').forEach(b=>{
  const is=b.dataset.ai===now
  b.classList.toggle('best',is)
  b.setAttribute('aria-label',(is?'Actuelle : ':'Confier à ')+label(b.dataset.ai)+(list.length>1?' · '+list.length+' tâches':''))
 })
 at.classList.add('tsk-hot');place(at)
 requestAnimationFrame(()=>{pop.classList.add('on');pop.querySelector('.ai')?.focus({preventScroll:true})})
}
function close(){
 if(!pop)return
 pop.classList.remove('on')
 anchor?.classList.remove('tsk-hot')
}
function toast(text,undo,label='Annuler'){
 if(window.Micro){Micro.toast(text,{undo,label});return}
 build();clearTimeout(toastTimer)
 toastEl.replaceChildren(el('span',null,esc(text)))
 if(undo){const b=el('button',null,esc(label));b.type='button';b.onclick=()=>{toastEl.classList.remove('on');undo()};toastEl.append(b)}
 toastEl.classList.add('on')
 toastTimer=setTimeout(()=>toastEl.classList.remove('on'),undo?6000:2600)
}
// Logo de l’IA choisie pour une tâche « À toi » (rien si aucune).
const withAI=t=>{const n=tagOf(t);return n?'<img class="tsk-with" data-ai="'+n+'" alt="avec '+label(n)+'" src="'+LOGO[n]+'">':''}
function flash(row){if(!row||still())return;row.classList.remove('tsk-sent');void row.offsetWidth;row.classList.add('tsk-sent')}
// Fait glisser la ligne hors de la liste avant d’enregistrer.
function leave(row){
 if(!row||still())return Promise.resolve()
 return row.animate([{opacity:1,transform:'none'},{opacity:0,transform:'translateX(32px)'}],{duration:200,easing:'cubic-bezier(.4,0,.2,1)',fill:'forwards'}).finished.catch(()=>{})
}
// Même tâche, sans tenir compte du tag d’IA ni de la priorité.
const sameTask=(a,b)=>plain(a).trim()===plain(b).trim()
// Tout passe par la fonction SQL finir_tache : tâche retirée, lien débloqué et ligne d'historique, ou rien du tout.
async function doneTask(task,quiet){
 const gone=leave(task.anchor)
 try{
  const client=await window.maClient()
  const r=await client.rpc('finir_tache',{p_projet:task.projectId,p_tache:task.item,p_par:'Damien',p_cote:task.kind==='toi'?'toi':'ia'})
  if(r.error)throw r.error
  await gone
  if(quiet)return true
  task.onChange?.()
  const n=(r.data?.debloque||[]).length
  toast(n?'Fait · '+n+' tâche'+(n>1?'s':'')+' débloquée'+(n>1?'s':''):'Fait · gardé dans l’historique',async()=>{
   const back=await client.rpc('annuler_tache',{p_id:r.data.id})
   toast(back.error?'Impossible de remettre la tâche':'Tâche remise')
   task.onChange?.()
  })
  return true
 }catch(e){
  await gone;task.anchor?.getAnimations?.().forEach(a=>a.cancel())
  if(quiet)return false
  toast(/^Tâche introuvable/.test(e?.message||'')?'Tâche déjà modifiée ailleurs : actualise':'Pas enregistré : seul le compte du Cockpit peut finir une tâche')
  return false
 }
}
function context(task){
 return [
  'Tâche : '+untag(task.item),
  'Projet : '+(task.projectName||task.projectId)+(task.status?' · '+task.status:'')+'. Dashboard Mes-apps (Dam29001/Mes-apps, branche main), utilisé sur Android Pixel.',
  task.kind==='toi'?'Mode : cette étape attend ma décision ou mon test. Pose-moi d’abord la question à valider.':'Mode : autonomie. Fais cette étape seul ; si elle demande mon accord ou une clé, arrête-toi et liste ce qu’il te faut.',
  'Lis AGENTS.md avant de commencer. Montre-moi un aperçu avant toute publication.',
  'À la fin, appelle select finir_tache(…) comme le dit AGENTS.md, « Terminer une tâche » : résultat simple, ce qui a changé, ce que ça débloque, nouveau %.',
  'Ne demande aucune clé secrète dans le chat.'
 ].join('\n')
}
function launch(url,pkg){
 if(/Android/i.test(navigator.userAgent)&&pkg){const u=new URL(url);location.href='intent://'+u.host+u.pathname+u.search+'#Intent;scheme=https;package='+pkg+';S.browser_fallback_url='+encodeURIComponent(url)+';end'}
 else window.open(url,'_blank','noopener')
}
// Lance la routine Claude Code en arrière-plan (fonction claude-dispatch). Faux si elle n’est pas prête : l’appelant ouvre alors Claude.
async function runClaude(text,quiet){
 try{
  const client=await window.maClient()
  const r=await client.functions.invoke('claude-dispatch',{body:{text}})
  if(!r.error&&r.data?.ok===true){
   const url=r.data.session
   if(!quiet)toast('Lancé dans Claude · notification si une autorisation est nécessaire',url?()=>window.open(url,'_blank','noopener'):null,'Voir')
   return true
  }
  if(r.response?.status===429){if(!quiet)toast('Trop de lancements cette heure · réessaie plus tard');return !quiet}
 }catch{}
 return false
}
async function defaultSend(task,name){
 const text=context(task)
 if(name==='Grok'){
  try{
   const client=await window.maClient()
   const r=await client.functions.invoke('grok-dispatch',{body:{action:/audit|vérifi|tester|inspect/i.test(task.item)?'targeted_audit':'custom_task',project:task.projectId,title:untag(task.item).slice(0,200),details:text,source:'cockpit'}})
   if(!r.error&&r.data?.ok===true){toast('Envoyé à Grok Bot');return}
  }catch{}
  try{await navigator.clipboard.writeText(text)}catch{}
  launch('https://grok.com/');toast('Grok Bot indisponible · contexte copié pour grok.com');return
 }
 if(name==='ChatGPT')return openAI('ChatGPT',text)
 if(await runClaude(text))return
 return openAI('Claude',text)
}
// Ouvre ChatGPT ou Claude avec la demande. Au-delà de MAXQ caractères d’URL, ?q= est coupé ou refusé :
// la demande est alors copiée, un toast le dit, et l’app s’ouvre sans ?q=.
const APP={ChatGPT:['https://chatgpt.com/','com.openai.chatgpt'],Claude:['https://claude.ai/new','com.anthropic.claude']}
const MAXQ=1800
function quickUrl(name,text){
 const [base]=APP[name],url=base+'?q='+encodeURIComponent(text)
 return url.length>MAXQ?{url:base,long:true}:{url,long:false}
}
async function openAI(name,text){
 const {url,long}=quickUrl(name,text)
 let copied=false
 try{await navigator.clipboard.writeText(text);copied=true}catch{}
 if(long&&!copied){toast('Copie impossible : tâche conservée. Réessaie.');return false}
 launch(url,APP[name][1])
 toast(long?'Demande copiée : colle-la dans '+name:'Ouverture de '+name+' avec le contexte')
 return {url,long,handoff:true}
}
// Bouton 1 tap : envoie une tâche tout de suite, sans volet.
function quick(task,name){build();flash(task.anchor);return task.send?task.send(name,task):defaultSend(task,name)}

// ---------- Sélection : 1 tap coche (plusieurs possibles), « Valider » envoie chaque tâche à son IA ----------
// Les pages posent data-pk="projet¦kind¦tâche" sur chaque ligne cochable et appellent taskSheet.sync(racine) après rendu.
const picked=new Map(), dispatchStates=new Map()
const pk=t=>t.projectId+'¦'+t.kind+'¦'+t.item
const BAR_CSS=`/* Tâche cochée : seulement entourée en orange, le logo de l’IA reste visible. */
.tsk-on{box-shadow:inset 0 0 0 2px #b5480f!important;border-radius:12px}
.tsk-bar{position:fixed;left:50%;bottom:calc(104px + env(safe-area-inset-bottom));z-index:60;display:flex;align-items:center;gap:6px;width:min(94vw,420px);padding:6px 6px 6px 14px;border-radius:22px;background:#202024;border:1px solid #2e3138;box-shadow:0 14px 34px #000c;color:#f2f4f3;font:14px Figtree,system-ui,sans-serif;transform:translate(-50%,24px);opacity:0;pointer-events:none;transition:transform .32s cubic-bezier(.3,1.4,.5,1),opacity .2s}
.tsk-bar.on{transform:translate(-50%,0);opacity:1;pointer-events:auto}
.tsk-bar .n{flex:1;min-width:0;background:none;color:inherit;text-align:left;padding:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tsk-bar .n b{font-weight:700}
.tsk-bar .n b{font-size:17px;margin-right:6px}
.tsk-bar .n img[alt=ChatGPT]{filter:invert(1)}
.tsk-bar .n img{width:18px;height:18px;vertical-align:-3px;margin-left:5px}
.tsk-bar button{flex:none;height:44px;border:0;border-radius:16px;font:600 14px Figtree,system-ui,sans-serif;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:transform .15s}
.tsk-bar button:active{transform:scale(var(--press,.97))}
.tsk-bar .x{width:44px;background:#242428;color:#9499a1;font-size:18px}
.tsk-bar .ok{padding:0 12px;background:#242428;color:#f2f4f3}
.tsk-bar .go{padding:0 18px;background:#b5480f;color:#fff}
.tsk-bar button:focus-visible{outline:2px solid #ffb78a;outline-offset:2px}
.tsk-bar .n{height:44px;border:0;font:14px Figtree,system-ui,sans-serif;cursor:pointer}
@media (prefers-reduced-motion:reduce){.tsk-bar{transition:none}}`
let bar
function buildBar(){
 if(bar)return
 build();document.head.append(el('style',null,BAR_CSS))
 bar=el('div','tsk-bar');bar.setAttribute('role','toolbar');bar.setAttribute('aria-label','Tâches cochées')
 bar.innerHTML='<button type="button" class="n" aria-label="Changer d’IA"></button><button type="button" class="x" aria-label="Tout décocher">✕</button><button type="button" class="ok" aria-label="C’est fait : retirer les tâches cochées">✓ Fait</button><button type="button" class="go">Valider</button>'
 document.body.append(bar)
 bar.querySelector('.n').onclick=e=>choose([...picked.values()],e.currentTarget)
 bar.querySelector('.x').onclick=()=>clearPick()
 bar.querySelector('.ok').onclick=()=>doneMany()
 bar.querySelector('.go').onclick=()=>validate()
}
function showBar(){
 buildBar()
 const list=[...picked.values()],n=list.length
 const ais=[...new Set(list.map(t=>route(t.item)))]
 bar.querySelector('.n').setAttribute('aria-label',n+' cochée'+(n>1?'s':'')+' · changer d’IA')
 bar.querySelector('.n').innerHTML='<b>'+n+'</b>'+ais.map(a=>'<img alt="'+(a==='Grok'?'Grok Bot':a)+'" src="'+LOGO[a]+'">').join('')
 bar.querySelector('.go').textContent='Valider'
 bar.classList.toggle('on',n>0)
}
// La même tâche peut être affichée à deux endroits (carte et Priorités) : on marque toutes ses lignes.
function mark(t,on){const k=pk(t);[t.anchor,...document.querySelectorAll('[data-pk]')].forEach(a=>{if(!a||a!==t.anchor&&a.dataset.pk!==k)return;a.classList.toggle('tsk-on',on);a.setAttribute('aria-pressed',String(on))})}
function pick(task){
 close();const k=pk(task)
 if(picked.has(k)){mark(picked.get(k),false);mark(task,false);picked.delete(k)}
 else{picked.set(k,task);mark(task,true)}
 showBar()
}
// Coche ou décoche un lot (toutes les tâches d’une IA dans un projet).
function pickMany(list){
 close();const all=list.every(t=>picked.has(pk(t)))
 list.forEach(t=>{const k=pk(t);if(all){mark(picked.get(k),false);mark(t,false);picked.delete(k)}else if(!picked.has(k)){picked.set(k,t);mark(t,true)}})
 showBar()
}
function clearPick(){picked.forEach(t=>mark(t,false));picked.clear();showBar()}
// Après un nouveau rendu : remet les coches sur les nouvelles lignes et oublie les tâches disparues.
function paintDispatch(row){
 if(row.dataset.kind!=='ia'||row.matches('.fx-n,.ia-row'))return
 const host=row.querySelector('.pc-txt,.grow')||row.children[1];if(!host)return
 let badge=host.querySelector('.tsk-state')
 const state=dispatchStates.get(row.dataset.pk);if(!state){badge?.remove();return}
 if(!badge){badge=el('small','tsk-state');host.append(badge)}
 badge.dataset.state=state;badge.textContent={confirmed:'Lancement confirmé',handoff:'À envoyer dans l’IA',retry:'À réessayer'}[state]
}
function setDispatch(t,state){const k=pk(t);dispatchStates.set(k,state);document.querySelectorAll('[data-pk]').forEach(row=>{if(row.dataset.pk===k)paintDispatch(row)})}
function sync(root){
 (root||document).querySelectorAll('[data-pk]').forEach(row=>{paintDispatch(row);row.addEventListener('touchmove',keepMenu,{passive:false})})
 if(!picked.size)return
 const seen=new Set()
 ;(root||document).querySelectorAll('[data-pk]').forEach(e=>{const t=picked.get(e.dataset.pk);if(t){t.anchor=e;mark(t,true);seen.add(e.dataset.pk)}})
 picked.forEach((t,k)=>{if(!t.anchor?.isConnected&&!seen.has(k))picked.delete(k)})
 showBar()
}
function contextMany(list){
 if(list.length===1)return context(list[0])
 return [
  list.length+' tâches à faire ensemble, dans cet ordre, sans t’en écarter'+(new Set(list.map(t=>t.projectId)).size===1?' (une seule branche, un seul aperçu à la fin)':'')+' :',
  ...list.map((t,i)=>(i+1)+'. '+untag(t.item)+' (projet '+(t.projectName||t.projectId)+(t.kind==='toi'?', attend ma décision ou mon test : pose-moi d’abord la question':'')+')'),
  'Dashboard Mes-apps (Dam29001/Mes-apps, branche main), utilisé sur Android Pixel. Mode : autonomie ; si une étape demande mon accord ou une clé, arrête-toi et liste ce qu’il te faut.',
  'Lis AGENTS.md avant de commencer. Montre-moi un aperçu avant toute publication.',
  'Après chaque tâche, appelle select finir_tache(…) comme le dit AGENTS.md, « Terminer une tâche » : résultat simple, ce qui a changé, ce que ça débloque, nouveau %.',
  'Ne demande aucune clé secrète dans le chat.'
 ].join('\n')
}
// Un seul envoi à Grok Bot pour toutes les tâches d’un projet.
async function grokMany(list){
 try{
  const t=list[0],client=await window.maClient()
  const r=await client.functions.invoke('grok-dispatch',{body:{action:list.every(x=>/audit|vérifi|tester|inspect/i.test(x.item))?'targeted_audit':'custom_task',project:t.projectId,title:(list.length>1?list.length+' tâches · '+(t.projectName||t.projectId):untag(t.item)).slice(0,200),details:contextMany(list),source:'cockpit'}})
  return !r.error&&r.data?.ok===true
 }catch{return false}
}
const byProject=list=>[...list.reduce((m,t)=>m.set(t.projectId,[...(m.get(t.projectId)||[]),t]),new Map()).values()]
// Envoi en arrière-plan, sans ouvrir d’app ni afficher de message. Faux si l’IA n’a pas confirmé.
const auto=(name,task)=>name==='Grok'?grokMany([task]):name==='Claude'?runClaude(context(task),true):Promise.resolve(false)
// Valider : un seul lancement par IA et par projet, avec toutes ses tâches dans l’ordre (rien ne se disperse).
// Grok Bot et la routine Claude partent en arrière-plan ; ChatGPT et Claude (sans routine) s’ouvrent avec une demande groupée.
// Android n’ouvre qu’une app par tap : s’il en reste une 2e, ses tâches restent cochées pour un 2e Valider.
let validating=false
async function validate(){
 if(validating)return
 const list=[...picked.values()];if(!list.length)return
 const by={Claude:[],ChatGPT:[],Grok:[]}
 list.forEach(t=>by[route(t.item)].push(t))
 const sent=[],notes=[]
 validating=true;bar.querySelectorAll('button').forEach(b=>b.disabled=true)
 try{
 // L’ouverture d’app passe en premier pour garder le geste de l’utilisateur (sinon Chrome la bloque).
 let opened=null
 if(by.ChatGPT.length){
  const handoff=by.ChatGPT.length===1&&by.ChatGPT[0].send?await by.ChatGPT[0].send('ChatGPT',by.ChatGPT[0]):await openAI('ChatGPT',contextMany(by.ChatGPT))
  if(handoff){opened='ChatGPT';sent.push(...by.ChatGPT);by.ChatGPT.forEach(t=>setDispatch(t,'handoff'));notes.push('Ouverture ChatGPT demandée, envoi à confirmer')}else {by.ChatGPT.forEach(t=>setDispatch(t,'retry'));notes.push('ChatGPT : tâche conservée')}
 }
 const grokKo=[],claudeKo=[]
 const run=async(lots,go,ko)=>{let n=0;for(const lot of lots){const ok=await go(lot);lot.forEach(t=>setDispatch(t,ok?'confirmed':'retry'));if(ok){sent.push(...lot);n+=lot.length}else ko.push(...lot)}return n}
 const g=await run(byProject(by.Grok),grokMany,grokKo)
 if(g)notes.push('Grok Bot : '+g+' tâche'+(g>1?'s ensemble':''))
 const c=await run(byProject(by.Claude),lot=>runClaude(contextMany(lot),true),claudeKo)
 if(c)notes.push('Claude : '+c+' tâche'+(c>1?'s ensemble':''))
 if(claudeKo.length){
  if(!opened){opened='Claude';const handoff=claudeKo.length===1&&claudeKo[0].send?await claudeKo[0].send('Claude',claudeKo[0]):await openAI('Claude',contextMany(claudeKo));if(handoff){sent.push(...claudeKo);claudeKo.forEach(t=>setDispatch(t,'handoff'));notes.push('Ouverture Claude demandée, envoi à confirmer')}else notes.push('Claude : tâche conservée')}
  else notes.push('Claude : touche encore Valider')
 }
  if(grokKo.length)notes.push('Grok indisponible : '+grokKo.length+' tâche(s) conservée(s)')
 if(notes.length)toast(notes.join(' · '))
 }catch{toast('Envoi interrompu : vérifie les tâches cochées')}finally{sent.forEach(t=>{flash(t.anchor);mark(t,false);picked.delete(pk(t))});showBar();validating=false;bar.querySelectorAll('button').forEach(b=>b.disabled=false)}
}
async function doneMany(){
 const list=[...picked.values()];if(!list.length)return
 clearPick()
 if(list.length===1)return doneTask(list[0])
 let ok=0;for(const t of list)if(await doneTask(t,true))ok++
 list[0].onChange?.()
 toast(ok===list.length?ok+' tâches retirées':ok+'/'+list.length+' retirées · seul le compte du Cockpit peut finir une tâche')
}
// Confie des tâches à une IA : réécrit leur tag dans projets, en une seule écriture par projet. Les tâches cochées restent cochées.
async function moveTo(list,name,quiet){
 list=list.filter(t=>tagOf(t.item)!==name)
 if(!list.length)return
 const MOVED='Tâche déjà modifiée ailleurs : actualise',by=new Map(),moved=[];let failed=''
 // Une écriture par projet et par case : tâches IA dans prochaine_etape, tâches « À toi » dans en_attente.
 list.forEach(t=>{const k=t.projectId+'¦'+(t.kind==='toi'?'en_attente':'prochaine_etape');by.set(k,[...(by.get(k)||[]),t])})
 try{
  const client=await window.maClient()
  for(const [k,tasks] of by){
   const [id,col]=k.split('¦')
   // Une autre IA a pu écrire entre la lecture et l’enregistrement : on n’écrit que si « maj » n’a pas bougé, sinon on relit (3 essais, comme geminiSend).
   let hit=[],ok=false
   for(let n=0;n<3&&!ok;n++){
    const got=await client.from('projets').select('maj,'+col).eq('id',id).single()
    if(got.error)throw got.error
    const majLu=got.data.maj,parts=(got.data[col]||'').split(' · ').map(x=>x.trim());hit=[]
    tasks.forEach(t=>{const i=parts.indexOf(t.item.trim());if(i>=0){parts[i]=t.back||retag(t.item,name);hit.push([t,parts[i]])}})
    if(!hit.length)break
    const upd=await client.from('projets').update({[col]:parts.join(' · '),maj:new Date().toISOString()}).eq('id',id).eq('maj',majLu).select('id')
    if(upd.error)throw upd.error
    ok=upd.data?.length===1
   }
   if(!ok){failed=MOVED;continue}
   hit.forEach(([t,item])=>{
    const k=pk(t),next={...t,item,back:undefined}
    if(picked.has(k)){picked.delete(k);picked.set(pk(next),next)}
    // La ligne à l’écran suit tout de suite, sans attendre le nouveau rendu.
    document.querySelectorAll('[data-pk]').forEach(e=>{if(e.dataset.pk===k){e.dataset.pk=pk(next);e.dataset.item=item}})
    moved.push({...next,back:t.item})
   })
  }
 }catch{failed='Pas enregistré : seul le compte du Cockpit peut changer une tâche'}
 if(picked.size)showBar()
 const missing=list.length-moved.length
 if(!moved.length){toast(failed||MOVED);return}
 ;[...new Set(list.map(t=>t.onChange).filter(Boolean))].forEach(f=>f())
 if(!quiet)toast((moved.length>1?moved.length+' tâches':'Tâche')+' → '+label(name)+(missing?' · '+missing+' non changée'+(missing>1?'s':'')+(failed===MOVED?' : actualise':''):''),()=>moveTo(moved,'',true))
}
// ---------- Appui long (0,45 s) sur une tâche ----------
// Ligne cochée : toutes les tâches cochées changent d’IA. Ligne non cochée : elle seule.
let hold,skipClick=0 // après un appui long, le clic du relâcher est ignoré
const lineOf=e=>e.target.closest?.('[data-pk]')
// Menu ouvert, doigt encore posé : la page ne défile pas, sinon le menu se fermerait au moindre glissement.
// Posé sur les lignes seulement (sync), pour garder le défilement du reste de la page fluide.
function keepMenu(e){if(skipClick===Infinity&&e.cancelable)e.preventDefault()}
const endHold=()=>{if(hold){clearTimeout(hold.timer);hold.row.classList.remove('tsk-hold');hold=null}}
function chooseFor(row){
 const mine=picked.get(row.dataset.pk),[projectId,kind]=row.dataset.pk.split('¦')
 choose(mine?[...picked.values()]:[{anchor:row,projectId,kind,item:row.dataset.item,onChange:refresh}],row)
}
// Les pages donnent ici leur fonction de rechargement (taskSheet.onRefresh).
let refresh=()=>{}
document.addEventListener('pointerdown',e=>{
 endHold();skipClick=0
 const row=lineOf(e);if(!row||!e.isPrimary||e.button)return
 build();hold={row,x:e.clientX,y:e.clientY};row.classList.add('tsk-hold')
 hold.timer=setTimeout(()=>{endHold();skipClick=Infinity;navigator.vibrate?.(12);chooseFor(row)},450)
},true)
document.addEventListener('pointermove',e=>{if(hold&&Math.hypot(e.clientX-hold.x,e.clientY-hold.y)>10)endHold()},{capture:true,passive:true})
for(const n of ['pointerup','pointercancel','scroll'])document.addEventListener(n,()=>{endHold();if(skipClick===Infinity&&n!=='scroll')skipClick=performance.now()+400},true)
document.addEventListener('contextmenu',e=>{if(lineOf(e))e.preventDefault()})
document.addEventListener('selectstart',e=>{const t=e.target.nodeType===1?e.target:e.target.parentElement;if(t?.closest?.('[data-pk]'))e.preventDefault()},true)
document.addEventListener('click',e=>{if(e.detail&&performance.now()<skipClick&&!pop?.contains(e.target)){skipClick=0;e.preventDefault();e.stopImmediatePropagation()}},true)
document.addEventListener('keydown',e=>{const row=lineOf(e);if(row&&(e.key==='ContextMenu'||e.shiftKey&&e.key==='F10')){e.preventDefault();build();chooseFor(row)}})
window.taskSheet={withAI,level,plain,auto,doneTask,sameTask,close,toast,route,flash,runClaude,moveTo,pickMany,onRefresh:f=>refresh=f,tagOf,untag,retag,quick,quickUrl,openAI,context,contextMany,pick,sync,clearPick,validate,pk,picked,LOGO,AIS,MAXQ}
})()
