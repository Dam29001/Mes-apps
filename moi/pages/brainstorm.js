// Brainstorm : le micro s'ouvre tout de suite, la transcription s'écrit en direct,
// puis Damien envoie ses idées à l’IA de son choix.
// L'idée est gardée dans Supabase (docs · app moi · coll brainstorm) avant l'envoi, pour ne rien perdre.
// L'IA range chaque idée dans les projets (voir « Brainstorm » dans AGENTS.md).
;(()=>{
const $=id=>document.getElementById(id)
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
const box=$('brainstorm'), text=$('bsText'), live=$('bsLive'), mic=$('bsMic'), state=$('bsState'), note=$('bsNote'), err=$('bsError')
const DRAFT='brainstorm-draft'
const logos=Array.from(document.querySelectorAll('.ask a img')).map(i=>i.src)
const AIS={Claude:{logo:logos[0],open:q=>'https://claude.ai/new?q='+q},ChatGPT:{logo:logos[1],open:q=>'https://chatgpt.com/?q='+q},Gemini:{logo:logos[2],open:()=>'https://gemini.google.com/app'},Grok:{logo:logos[3],open:()=>'https://grok.com/'}}
box.querySelectorAll('.bs-ask').forEach(b=>{b.setAttribute('aria-label','Préparer pour '+b.dataset.ai);b.innerHTML='<img alt="" src="'+AIS[b.dataset.ai].logo+'">'})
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
function listen(){
 if(!Rec){say('Utilise le micro du clavier pour dicter');text.focus();return}
 want=true
 rec=new Rec();rec.lang='fr-CH';rec.continuous=true;rec.interimResults=true
 rec.onresult=e=>{
  let tmp=''
  for(let i=e.resultIndex;i<e.results.length;i++){
   const t=e.results[i][0].transcript
   if(e.results[i].isFinal){text.value=(text.value.trim()+' '+t.trim()).trim()+' ';keep()}else tmp+=t
  }
  live.textContent=tmp
  fit()
 }
 rec.onerror=e=>{if(e.error==='not-allowed'||e.error==='service-not-allowed'){want=false;say('Micro refusé · autorise-le ou utilise le micro du clavier')}}
 rec.onend=()=>{live.textContent='';if(want&&box.open){try{rec.start()}catch{}}else idle()}
 try{rec.start()}catch{}
 mic.classList.add('live');mic.setAttribute('aria-label','Mettre la dictée en pause');say('J’écoute…',true)
}
function idle(){mic.classList.remove('live');mic.setAttribute('aria-label','Démarrer la dictée');say(text.value.trim()?'En pause · relis, corrige, puis envoie':'Appuie sur le micro pour parler')}
function stop(){want=false;if(rec){rec.onend=null;try{rec.stop()}catch{}rec=null}live.textContent='';idle()}
mic.onclick=()=>rec?stop():listen()
box.querySelectorAll('.bs-ask').forEach(b=>b.onclick=async ()=>{
 const ideas=(text.value+' '+live.textContent).trim()
 if(!ideas){err.textContent='Dis ou écris au moins une idée.';return}
 const ai=b.dataset.ai
 stop()
 // L'ouverture doit suivre l'appui tout de suite, sinon le navigateur la bloque.
 const paste=ai==='Grok'||ai==='Gemini'
 if(paste){
  try{await navigator.clipboard.writeText(prompt(ai,ideas))}
  catch{err.textContent='Copie impossible. Sélectionne et copie ton idée manuellement.';text.value=ideas;fit();text.select();return}
 }
 window.open(AIS[ai].open(encodeURIComponent(prompt(ai,ideas))),'_blank','noopener')
 save(ideas,ai).then(r=>{
  if(r.error)throw r.error
  text.value='';fit();try{localStorage.removeItem(DRAFT)}catch{}
  note.textContent=paste?'Idée gardée · colle la demande dans '+ai:'Idée gardée · '+ai+' s’ouvre pour la trier';idle()
 }).catch(()=>{note.textContent='Ouverture de '+ai+', mais pas gardée dans Supabase. Le texte reste ici.'})
})
document.querySelector('.bs-talk').onclick=e=>{if(e.target!==text)text.focus()}
$('bsOpen').onclick=e=>{e.preventDefault();note.textContent='';err.textContent='';box.showModal();fit();listen()}
$('bsClose').onclick=()=>box.close()
box.addEventListener('close',stop)
})()
