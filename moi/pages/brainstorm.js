// Brainstorm : le micro s'ouvre tout de suite, la transcription s'écrit en direct,
// puis Damien envoie ses idées avec un seul bouton « Envoyer » (IA par défaut : Claude).
// Appui long sur Envoyer : choisir une autre IA par défaut (rien n'est envoyé).
// Le même fichier sert le Dashboard perso (moi/) et le Dashboard famille (index.html) :
// il crée lui-même la fenêtre, la page n'a besoin que d'un bouton #bsOpen.
// L'idée est gardée dans Supabase (docs · app moi · coll brainstorm) avant l'envoi, pour ne rien perdre.
// L'IA range chaque idée dans les projets (voir « Brainstorm » dans AGENTS.md).
;(()=>{
const ROOT=(document.currentScript&&document.currentScript.src||'').replace(/moi\/pages\/brainstorm\.js.*$/,'')
const $=id=>document.getElementById(id)
const SVG={"Claude": "<svg height=\"1em\" style=\"flex:none;line-height:1\" viewBox=\"0 0 24 24\" width=\"1em\" xmlns=\"http://www.w3.org/2000/svg\"><title>Claude</title><path d=\"M4.709 15.955l4.72-2.647.08-.23-.08-.128H9.2l-.79-.048-2.698-.073-2.339-.097-2.266-.122-.571-.121L0 11.784l.055-.352.48-.321.686.06 1.52.103 2.278.158 1.652.097 2.449.255h.389l.055-.157-.134-.098-.103-.097-2.358-1.596-2.552-1.688-1.336-.972-.724-.491-.364-.462-.158-1.008.656-.722.881.06.225.061.893.686 1.908 1.476 2.491 1.833.365.304.145-.103.019-.073-.164-.274-1.355-2.446-1.446-2.49-.644-1.032-.17-.619a2.97 2.97 0 01-.104-.729L6.283.134 6.696 0l.996.134.42.364.62 1.414 1.002 2.229 1.555 3.03.456.898.243.832.091.255h.158V9.01l.128-1.706.237-2.095.23-2.695.08-.76.376-.91.747-.492.584.28.48.685-.067.444-.286 1.851-.559 2.903-.364 1.942h.212l.243-.242.985-1.306 1.652-2.064.73-.82.85-.904.547-.431h1.033l.76 1.129-.34 1.166-1.064 1.347-.881 1.142-1.264 1.7-.79 1.36.073.11.188-.02 2.856-.606 1.543-.28 1.841-.315.833.388.091.395-.328.807-1.969.486-2.309.462-3.439.813-.042.03.049.061 1.549.146.662.036h1.622l3.02.225.79.522.474.638-.079.485-1.215.62-1.64-.389-3.829-.91-1.312-.329h-.182v.11l1.093 1.068 2.006 1.81 2.509 2.33.127.578-.322.455-.34-.049-2.205-1.657-.851-.747-1.926-1.62h-.128v.17l.444.649 2.345 3.521.122 1.08-.17.353-.608.213-.668-.122-1.374-1.925-1.415-2.167-1.143-1.943-.14.08-.674 7.254-.316.37-.729.28-.607-.461-.322-.747.322-1.476.389-1.924.315-1.53.286-1.9.17-.632-.012-.042-.14.018-1.434 1.967-2.18 2.945-1.726 1.845-.414.164-.717-.37.067-.662.401-.589 2.388-3.036 1.44-1.882.93-1.086-.006-.158h-.055L4.132 18.56l-1.13.146-.487-.456.061-.746.231-.243 1.908-1.312-.006.006z\" fill=\"#D97757\" fill-rule=\"nonzero\"></path></svg>", "ChatGPT": "<svg fill=\"#111\" fill-rule=\"evenodd\" height=\"1em\" style=\"flex:none;line-height:1\" viewBox=\"0 0 24 24\" width=\"1em\" xmlns=\"http://www.w3.org/2000/svg\"><title>OpenAI</title><path d=\"M9.205 8.658v-2.26c0-.19.072-.333.238-.428l4.543-2.616c.619-.357 1.356-.523 2.117-.523 2.854 0 4.662 2.212 4.662 4.566 0 .167 0 .357-.024.547l-4.71-2.759a.797.797 0 00-.856 0l-5.97 3.473zm10.609 8.8V12.06c0-.333-.143-.57-.429-.737l-5.97-3.473 1.95-1.118a.433.433 0 01.476 0l4.543 2.617c1.309.76 2.189 2.378 2.189 3.948 0 1.808-1.07 3.473-2.76 4.163zM7.802 12.703l-1.95-1.142c-.167-.095-.239-.238-.239-.428V5.899c0-2.545 1.95-4.472 4.591-4.472 1 0 1.927.333 2.712.928L8.23 5.067c-.285.166-.428.404-.428.737v6.898zM12 15.128l-2.795-1.57v-3.33L12 8.658l2.795 1.57v3.33L12 15.128zm1.796 7.23c-1 0-1.927-.332-2.712-.927l4.686-2.712c.285-.166.428-.404.428-.737v-6.898l1.974 1.142c.167.095.238.238.238.428v5.233c0 2.545-1.974 4.472-4.614 4.472zm-5.637-5.303l-4.544-2.617c-1.308-.761-2.188-2.378-2.188-3.948A4.482 4.482 0 014.21 6.327v5.423c0 .333.143.571.428.738l5.947 3.449-1.95 1.118a.432.432 0 01-.476 0zm-.262 3.9c-2.688 0-4.662-2.021-4.662-4.519 0-.19.024-.38.047-.57l4.686 2.71c.286.167.571.167.856 0l5.97-3.448v2.26c0 .19-.07.333-.237.428l-4.543 2.616c-.619.357-1.356.523-2.117.523zm5.899 2.83a5.947 5.947 0 005.827-4.756C22.287 18.339 24 15.84 24 13.296c0-1.665-.713-3.282-1.998-4.448.119-.5.19-.999.19-1.498 0-3.401-2.759-5.947-5.946-5.947-.642 0-1.26.095-1.88.31A5.962 5.962 0 0010.205 0a5.947 5.947 0 00-5.827 4.757C1.713 5.447 0 7.945 0 10.49c0 1.666.713 3.283 1.998 4.448-.119.5-.19 1-.19 1.499 0 3.401 2.759 5.946 5.946 5.946.642 0 1.26-.095 1.88-.309a5.96 5.96 0 004.162 1.713z\"></path></svg>", "Gemini": "<svg height=\"1em\" style=\"flex:none;line-height:1\" viewBox=\"0 0 24 24\" width=\"1em\" xmlns=\"http://www.w3.org/2000/svg\"><title>Gemini</title><path d=\"M20.616 10.835a14.147 14.147 0 01-4.45-3.001 14.111 14.111 0 01-3.678-6.452.503.503 0 00-.975 0 14.134 14.134 0 01-3.679 6.452 14.155 14.155 0 01-4.45 3.001c-.65.28-1.318.505-2.002.678a.502.502 0 000 .975c.684.172 1.35.397 2.002.677a14.147 14.147 0 014.45 3.001 14.112 14.112 0 013.679 6.453.502.502 0 00.975 0c.172-.685.397-1.351.677-2.003a14.145 14.145 0 013.001-4.45 14.113 14.113 0 016.453-3.678.503.503 0 000-.975 13.245 13.245 0 01-2.003-.678z\" fill=\"#3186FF\"></path><path d=\"M20.616 10.835a14.147 14.147 0 01-4.45-3.001 14.111 14.111 0 01-3.678-6.452.503.503 0 00-.975 0 14.134 14.134 0 01-3.679 6.452 14.155 14.155 0 01-4.45 3.001c-.65.28-1.318.505-2.002.678a.502.502 0 000 .975c.684.172 1.35.397 2.002.677a14.147 14.147 0 014.45 3.001 14.112 14.112 0 013.679 6.453.502.502 0 00.975 0c.172-.685.397-1.351.677-2.003a14.145 14.145 0 013.001-4.45 14.113 14.113 0 016.453-3.678.503.503 0 000-.975 13.245 13.245 0 01-2.003-.678z\" fill=\"url(#lobe-icons-gemini-0-_R_0_)\"></path><path d=\"M20.616 10.835a14.147 14.147 0 01-4.45-3.001 14.111 14.111 0 01-3.678-6.452.503.503 0 00-.975 0 14.134 14.134 0 01-3.679 6.452 14.155 14.155 0 01-4.45 3.001c-.65.28-1.318.505-2.002.678a.502.502 0 000 .975c.684.172 1.35.397 2.002.677a14.147 14.147 0 014.45 3.001 14.112 14.112 0 013.679 6.453.502.502 0 00.975 0c.172-.685.397-1.351.677-2.003a14.145 14.145 0 013.001-4.45 14.113 14.113 0 016.453-3.678.503.503 0 000-.975 13.245 13.245 0 01-2.003-.678z\" fill=\"url(#lobe-icons-gemini-1-_R_0_)\"></path><path d=\"M20.616 10.835a14.147 14.147 0 01-4.45-3.001 14.111 14.111 0 01-3.678-6.452.503.503 0 00-.975 0 14.134 14.134 0 01-3.679 6.452 14.155 14.155 0 01-4.45 3.001c-.65.28-1.318.505-2.002.678a.502.502 0 000 .975c.684.172 1.35.397 2.002.677a14.147 14.147 0 014.45 3.001 14.112 14.112 0 013.679 6.453.502.502 0 00.975 0c.172-.685.397-1.351.677-2.003a14.145 14.145 0 013.001-4.45 14.113 14.113 0 016.453-3.678.503.503 0 000-.975 13.245 13.245 0 01-2.003-.678z\" fill=\"url(#lobe-icons-gemini-2-_R_0_)\"></path><defs><linearGradient gradientUnits=\"userSpaceOnUse\" id=\"lobe-icons-gemini-0-_R_0_\" x1=\"7\" x2=\"11\" y1=\"15.5\" y2=\"12\"><stop stop-color=\"#08B962\"></stop><stop offset=\"1\" stop-color=\"#08B962\" stop-opacity=\"0\"></stop></linearGradient><linearGradient gradientUnits=\"userSpaceOnUse\" id=\"lobe-icons-gemini-1-_R_0_\" x1=\"8\" x2=\"11.5\" y1=\"5.5\" y2=\"11\"><stop stop-color=\"#F94543\"></stop><stop offset=\"1\" stop-color=\"#F94543\" stop-opacity=\"0\"></stop></linearGradient><linearGradient gradientUnits=\"userSpaceOnUse\" id=\"lobe-icons-gemini-2-_R_0_\" x1=\"3.5\" x2=\"17.5\" y1=\"13.5\" y2=\"12\"><stop stop-color=\"#FABC12\"></stop><stop offset=\".46\" stop-color=\"#FABC12\" stop-opacity=\"0\"></stop></linearGradient></defs></svg>", "Grok": "<svg fill=\"#111\" fill-rule=\"evenodd\" height=\"1em\" style=\"flex:none;line-height:1\" viewBox=\"0 0 24 24\" width=\"1em\" xmlns=\"http://www.w3.org/2000/svg\"><title>Grok</title><path d=\"M9.27 15.29l7.978-5.897c.391-.29.95-.177 1.137.272.98 2.369.542 5.215-1.41 7.169-1.951 1.954-4.667 2.382-7.149 1.406l-2.711 1.257c3.889 2.661 8.611 2.003 11.562-.953 2.341-2.344 3.066-5.539 2.388-8.42l.006.007c-.983-4.232.242-5.924 2.75-9.383.06-.082.12-.164.179-.248l-3.301 3.305v-.01L9.267 15.292M7.623 16.723c-2.792-2.67-2.31-6.801.071-9.184 1.761-1.763 4.647-2.483 7.166-1.425l2.705-1.25a7.808 7.808 0 00-1.829-1A8.975 8.975 0 005.984 5.83c-2.533 2.536-3.33 6.436-1.962 9.764 1.022 2.487-.653 4.246-2.34 6.022-.599.63-1.199 1.259-1.682 1.925l7.62-6.815\"></path></svg>"}
const logo=n=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(SVG[n])
const AIS={Claude:q=>'https://claude.ai/new?q='+q,ChatGPT:q=>'https://chatgpt.com/?q='+q,Gemini:()=>'https://gemini.google.com/app',Grok:()=>'https://grok.com/'}
const NAMES=Object.keys(AIS)
const MIC='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>'
if(!$('brainstorm')){
 const d=document.createElement('dialog');d.id='brainstorm';d.setAttribute('aria-labelledby','bsTitle')
 d.innerHTML='<div class="flex"><h2 id="bsTitle">Brainstorm</h2><button type="button" class="close" id="bsClose" aria-label="Fermer">×</button></div>'
 +'<p id="bsState" class="bs-state" role="status"><i></i><span>Appuie sur le micro pour parler</span></p>'
 +'<div class="bs-talk"><textarea id="bsText" rows="1" aria-label="Tes idées" placeholder="Parle, le texte s’écrit ici…"></textarea><div id="bsShow" class="bs-show" hidden><span id="bsFinal"></span><span id="bsLive"></span><i class="bs-caret" aria-hidden="true"></i></div></div>'
 +'<p id="bsError" role="alert"></p>'
 +'<div class="bs-bar"><button type="button" id="bsMic" class="bs-mic" aria-label="Démarrer la dictée"><span class="bs-wave"><b></b><b></b><b></b><b></b><b></b></span>'+MIC+'</button>'
 +'<div class="bs-sendwrap"><button type="button" id="bsSend" class="bs-send"><span class="bs-logo"><img alt="" draggable="false"></span><span>Envoyer</span></button>'
 +'<div id="bsPick" class="bs-pick" role="menu" aria-label="IA par défaut" hidden>'+NAMES.map(n=>'<button type="button" role="menuitemradio" data-ai="'+n+'" aria-label="'+n+'"><img alt="" draggable="false" src="'+logo(n)+'"></button>').join('')+'</div></div></div>'
 +'<p id="bsNote" role="status"></p><a class="bs-manage" href="'+ROOT+'cockpit/#idees">Gérer les idées ›</a>'
 document.body.appendChild(d)
}
const box=$('brainstorm'), text=$('bsText'), live=$('bsLive'), show=$('bsShow'), fin=$('bsFinal'), mic=$('bsMic'), state=$('bsState'), note=$('bsNote'), err=$('bsError'), send=$('bsSend'), pick=$('bsPick')
const DRAFT='brainstorm-draft', DEF='brainstorm-ia'
let ai='Claude'
try{const v=localStorage.getItem(DEF);if(AIS[v])ai=v}catch{}
function showAI(){
 send.querySelector('img').src=logo(ai)
 send.setAttribute('aria-label','Envoyer à '+ai+' · appui long pour changer d’IA')
 pick.querySelectorAll('button').forEach(b=>b.setAttribute('aria-checked',b.dataset.ai===ai))
}
showAI()
try{text.value=localStorage.getItem(DRAFT)||''}catch{}
const fit=()=>{text.style.height='auto';text.style.height=text.scrollHeight+'px';const t=text.parentNode;t.scrollTop=t.scrollHeight}
const keep=()=>{fit();err.textContent='';try{localStorage.setItem(DRAFT,text.value)}catch{}}
text.oninput=keep
const say=(msg,on)=>{state.querySelector('span').textContent=msg;state.classList.toggle('on',!!on)}
const prompt=(ai,ideas)=>[
 'Brainstorm · Dashboard perso',
 'Dépôt GitHub : Dam29001/mes-apps (branche main). Lis AGENTS.md, section « Brainstorm », puis la table Supabase « projets » (projet pktyosdnzdxybnsdzhle).',
 'Voici mes idées en vrac (dictées, à interpréter) :',
 '« '+ideas+' »',
 '',
 'Pour chaque idée : rattache-la au bon projet (ou propose un nouveau projet), dis si c’est une mise à jour (projet déjà terminé → V1.1 petite, V2 grosse) ou une étape de la première version, réévalue le pourcentage et l’échéance.',
 'Range directement dans les bonnes cases : ce que l’IA peut faire seule dans prochaine_etape (IA · en autonomie), ce qui attend ma validation ou mes tests dans en_attente (À toi). Sans doublons, en gardant les attentes des autres IA.',
 'Marque l’idée comme triée avec où elle est allée (champ tri de AGENTS.md), relis les lignes pour vérifier, puis résume-moi le tri en quelques lignes.',
 'Tu es '+ai+'.'
].join('\n')
async function save(ideas,ai){
 const client=await maClient(), at=Date.now()
 return client.from('docs').upsert({app:'moi',coll:'brainstorm',id:String(at),data:{texte:ideas,at,ia:ai,statut:'à trier'},updated_at:new Date(at).toISOString()})
}
// Dictée en direct. Chrome coupe l'écoute après un silence : on la relance tant que la fenêtre est ouverte.
const Rec=window.SpeechRecognition||window.webkitSpeechRecognition
let rec=null, want=false
// Affichage façon Claude : pendant l'écoute, le texte retenu (noir) et les mots en cours (gris)
// s'écrivent au fil de la parole, au même endroit, avec un curseur. En pause, le texte redevient modifiable.
const join=(a,b)=>[a.trim(),b.trim()].filter(Boolean).join(' ')
let base='', drawn=0
function draw(said,maybe){
 text.value=join(base,said)
 fin.textContent=text.value; live.textContent=maybe?(text.value?' ':'')+maybe.trim():''
 if(!drawn)drawn=requestAnimationFrame(()=>{drawn=0;const t=show.parentNode;t.scrollTop=t.scrollHeight})
 try{localStorage.setItem(DRAFT,text.value)}catch{}
}
// Chrome sur Android renvoie parfois des résultats qui répètent les précédents : on garde la version la plus longue.
function heard(results){
 const done=[];let maybe=''
 for(let i=0;i<results.length;i++){
  const t=results[i][0].transcript.trim(); if(!t)continue
  if(results[i].isFinal){const last=done[done.length-1];if(last&&t.startsWith(last))done[done.length-1]=t;else if(!last||!last.endsWith(t))done.push(t)}
  else maybe=maybe?maybe+' '+t:t
 }
 const said=done.join(' ')
 if(said&&maybe.startsWith(said))maybe=maybe.slice(said.length)
 return [said,maybe]
}
function writing(on){show.hidden=!on;text.hidden=on;if(!on){live.textContent='';fit()}}
function listen(){
 if(!Rec){say('Utilise le micro du clavier pour dicter');text.focus();return}
 want=true
 const start=()=>{
  base=text.value
  rec=new Rec();rec.lang='fr-CH';rec.continuous=true;rec.interimResults=true
  rec.onresult=e=>{const [said,maybe]=heard(e.results);draw(said,maybe);err.textContent=''}
  rec.onerror=e=>{if(e.error==='not-allowed'||e.error==='service-not-allowed'){want=false;say('Micro refusé · autorise-le ou utilise le micro du clavier')}}
  // Chrome coupe l'écoute après un silence : on relance tout de suite, sans perdre le texte.
  rec.onend=()=>{live.textContent='';if(want&&box.open){start()}else{rec=null;writing(false);idle()}}
  try{rec.start()}catch{}
 }
 start()
 fin.textContent=text.value;writing(true)
 mic.classList.add('live');mic.setAttribute('aria-label','Mettre la dictée en pause');say('J’écoute…',true)
}
function idle(){mic.classList.remove('live');mic.setAttribute('aria-label','Démarrer la dictée');say(text.value.trim()?'En pause · relis, corrige, puis envoie':'Appuie sur le micro pour parler')}
function stop(){want=false;if(rec){rec.onend=null;try{rec.stop()}catch{}rec=null}
 // Ce qui est encore en gris est gardé : tu l'as vu à l'écran, il ne doit pas disparaître.
 if(live.textContent.trim()){text.value=join(text.value,live.textContent);try{localStorage.setItem(DRAFT,text.value)}catch{}}
 writing(false);idle()}
mic.onclick=()=>rec?stop():listen()
async function go(){
 const ideas=(text.value+' '+live.textContent).trim()
 if(!ideas){err.textContent='Dis ou écris au moins une idée.';return}
 const who=ai
 stop()
 // L'ouverture doit suivre l'appui tout de suite, sinon le navigateur la bloque.
 const paste=who==='Grok'||who==='Gemini'
 if(paste){
  try{await navigator.clipboard.writeText(prompt(who,ideas))}
  catch{err.textContent='Copie impossible. Sélectionne et copie ton idée manuellement.';text.value=ideas;fit();text.select();return}
 }
 window.open(AIS[who](encodeURIComponent(prompt(who,ideas))),'_blank','noopener')
 const dispatched=who==='Grok'&&document.documentElement.dataset.app==='moi'&&typeof window.dispatchGrok==='function'
  ?window.dispatchGrok({action:'brainstorm_triage',title:'Brainstorm',details:ideas,source:'brainstorm'})
  :Promise.resolve(false)
 save(ideas,who).then(r=>{
  if(r.error)throw r.error
  text.value='';fit();try{localStorage.removeItem(DRAFT)}catch{}
  note.textContent=paste?'Idée gardée · colle la demande dans '+who:'Idée gardée · '+who+' s’ouvre pour la trier';idle()
  dispatched.then(ok=>{if(ok)note.textContent='Idée gardée · envoyée à Grok Bot'}).catch(()=>{})
 }).catch(()=>{note.textContent='Ouverture de '+who+', mais pas gardée dans Supabase. Le texte reste ici.'})
}
// Appui court : envoyer. Appui long (0,5 s) : choisir l'IA par défaut, sans envoyer.
let timer=null, long=false
const openPick=()=>{long=true;pick.hidden=false;send.classList.remove('press');try{navigator.vibrate&&navigator.vibrate(15)}catch{};const b=pick.querySelector('[aria-checked=true]');b&&b.focus()}
send.addEventListener('pointerdown',e=>{if(e.button)return;long=false;send.classList.add('press');clearTimeout(timer);timer=setTimeout(openPick,500)})
const cancel=()=>{clearTimeout(timer);send.classList.remove('press')}
send.addEventListener('pointerup',cancel);send.addEventListener('pointerleave',cancel);send.addEventListener('pointercancel',cancel)
send.addEventListener('contextmenu',e=>e.preventDefault())
send.addEventListener('click',e=>{if(long){e.preventDefault();long=false;return}if(!pick.hidden){pick.hidden=true;return}go()})
send.addEventListener('keydown',e=>{if(e.key==='ArrowUp'){e.preventDefault();openPick()}})
pick.querySelectorAll('button').forEach(b=>b.onclick=()=>{
 ai=b.dataset.ai;try{localStorage.setItem(DEF,ai)}catch{}
 showAI();pick.hidden=true;note.textContent=ai+' par défaut · appuie sur Envoyer';send.focus()
})
box.addEventListener('pointerdown',e=>{if(!pick.hidden&&!pick.contains(e.target)&&!send.contains(e.target))pick.hidden=true})
pick.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();pick.hidden=true;send.focus()}})
document.querySelector('.bs-talk').onclick=e=>{if(e.target===text)return;if(rec)stop();text.focus();const n=text.value.length;try{text.setSelectionRange(n,n)}catch{}}
$('bsOpen').onclick=e=>{e.preventDefault();note.textContent='';err.textContent='';pick.hidden=true;box.showModal();fit();listen()}
$('bsClose').onclick=()=>box.close()
box.addEventListener('close',stop)
})()
