// Brainstorm : le micro s'ouvre tout de suite, la transcription s'écrit en direct,
// puis Damien envoie ses idées avec un seul bouton « Envoyer ».
// Appui court : Grok Bot trie en arrière-plan (fonction grok-dispatch), rien ne s'ouvre et rien n'est à coller.
// Appui long : choisir une autre IA pour cette idée seulement ; toucher son logo envoie tout de suite.
// Le même fichier sert le Dashboard perso (moi/) et le Dashboard famille (index.html) :
// il crée lui-même la fenêtre, la page n'a besoin que d'un bouton #bsOpen.
// L'idée est gardée dans Supabase (docs · app moi · coll brainstorm) avant l'envoi, pour ne rien perdre.
// L'IA range chaque idée dans les projets (voir « Brainstorm » dans AGENTS.md).
// Pièces jointes (trombone) : photo ou fichier, 4 max. Les photos sont réduites (1600 px, JPEG 0,80)
// puis rangées dans le stockage privé Supabase « brainstorm-files » ; docs ne garde que {path, name, mime, size}.
;(()=>{
const ROOT=(document.currentScript&&document.currentScript.src||'').replace(/moi\/pages\/brainstorm\.js.*$/,'')
const $=id=>document.getElementById(id)
const SVG={"Claude": "<svg height=\"1em\" style=\"flex:none;line-height:1\" viewBox=\"0 0 24 24\" width=\"1em\" xmlns=\"http://www.w3.org/2000/svg\"><title>Claude</title><path d=\"M4.709 15.955l4.72-2.647.08-.23-.08-.128H9.2l-.79-.048-2.698-.073-2.339-.097-2.266-.122-.571-.121L0 11.784l.055-.352.48-.321.686.06 1.52.103 2.278.158 1.652.097 2.449.255h.389l.055-.157-.134-.098-.103-.097-2.358-1.596-2.552-1.688-1.336-.972-.724-.491-.364-.462-.158-1.008.656-.722.881.06.225.061.893.686 1.908 1.476 2.491 1.833.365.304.145-.103.019-.073-.164-.274-1.355-2.446-1.446-2.49-.644-1.032-.17-.619a2.97 2.97 0 01-.104-.729L6.283.134 6.696 0l.996.134.42.364.62 1.414 1.002 2.229 1.555 3.03.456.898.243.832.091.255h.158V9.01l.128-1.706.237-2.095.23-2.695.08-.76.376-.91.747-.492.584.28.48.685-.067.444-.286 1.851-.559 2.903-.364 1.942h.212l.243-.242.985-1.306 1.652-2.064.73-.82.85-.904.547-.431h1.033l.76 1.129-.34 1.166-1.064 1.347-.881 1.142-1.264 1.7-.79 1.36.073.11.188-.02 2.856-.606 1.543-.28 1.841-.315.833.388.091.395-.328.807-1.969.486-2.309.462-3.439.813-.042.03.049.061 1.549.146.662.036h1.622l3.02.225.79.522.474.638-.079.485-1.215.62-1.64-.389-3.829-.91-1.312-.329h-.182v.11l1.093 1.068 2.006 1.81 2.509 2.33.127.578-.322.455-.34-.049-2.205-1.657-.851-.747-1.926-1.62h-.128v.17l.444.649 2.345 3.521.122 1.08-.17.353-.608.213-.668-.122-1.374-1.925-1.415-2.167-1.143-1.943-.14.08-.674 7.254-.316.37-.729.28-.607-.461-.322-.747.322-1.476.389-1.924.315-1.53.286-1.9.17-.632-.012-.042-.14.018-1.434 1.967-2.18 2.945-1.726 1.845-.414.164-.717-.37.067-.662.401-.589 2.388-3.036 1.44-1.882.93-1.086-.006-.158h-.055L4.132 18.56l-1.13.146-.487-.456.061-.746.231-.243 1.908-1.312-.006.006z\" fill=\"#D97757\" fill-rule=\"nonzero\"></path></svg>", "ChatGPT": "<svg fill=\"#111\" fill-rule=\"evenodd\" height=\"1em\" style=\"flex:none;line-height:1\" viewBox=\"0 0 24 24\" width=\"1em\" xmlns=\"http://www.w3.org/2000/svg\"><title>OpenAI</title><path d=\"M9.205 8.658v-2.26c0-.19.072-.333.238-.428l4.543-2.616c.619-.357 1.356-.523 2.117-.523 2.854 0 4.662 2.212 4.662 4.566 0 .167 0 .357-.024.547l-4.71-2.759a.797.797 0 00-.856 0l-5.97 3.473zm10.609 8.8V12.06c0-.333-.143-.57-.429-.737l-5.97-3.473 1.95-1.118a.433.433 0 01.476 0l4.543 2.617c1.309.76 2.189 2.378 2.189 3.948 0 1.808-1.07 3.473-2.76 4.163zM7.802 12.703l-1.95-1.142c-.167-.095-.239-.238-.239-.428V5.899c0-2.545 1.95-4.472 4.591-4.472 1 0 1.927.333 2.712.928L8.23 5.067c-.285.166-.428.404-.428.737v6.898zM12 15.128l-2.795-1.57v-3.33L12 8.658l2.795 1.57v3.33L12 15.128zm1.796 7.23c-1 0-1.927-.332-2.712-.927l4.686-2.712c.285-.166.428-.404.428-.737v-6.898l1.974 1.142c.167.095.238.238.238.428v5.233c0 2.545-1.974 4.472-4.614 4.472zm-5.637-5.303l-4.544-2.617c-1.308-.761-2.188-2.378-2.188-3.948A4.482 4.482 0 014.21 6.327v5.423c0 .333.143.571.428.738l5.947 3.449-1.95 1.118a.432.432 0 01-.476 0zm-.262 3.9c-2.688 0-4.662-2.021-4.662-4.519 0-.19.024-.38.047-.57l4.686 2.71c.286.167.571.167.856 0l5.97-3.448v2.26c0 .19-.07.333-.237.428l-4.543 2.616c-.619.357-1.356.523-2.117.523zm5.899 2.83a5.947 5.947 0 005.827-4.756C22.287 18.339 24 15.84 24 13.296c0-1.665-.713-3.282-1.998-4.448.119-.5.19-.999.19-1.498 0-3.401-2.759-5.947-5.946-5.947-.642 0-1.26.095-1.88.31A5.962 5.962 0 0010.205 0a5.947 5.947 0 00-5.827 4.757C1.713 5.447 0 7.945 0 10.49c0 1.666.713 3.283 1.998 4.448-.119.5-.19 1-.19 1.499 0 3.401 2.759 5.946 5.946 5.946.642 0 1.26-.095 1.88-.309a5.96 5.96 0 004.162 1.713z\"></path></svg>", "Gemini": "<svg height=\"1em\" style=\"flex:none;line-height:1\" viewBox=\"0 0 24 24\" width=\"1em\" xmlns=\"http://www.w3.org/2000/svg\"><title>Gemini</title><path d=\"M20.616 10.835a14.147 14.147 0 01-4.45-3.001 14.111 14.111 0 01-3.678-6.452.503.503 0 00-.975 0 14.134 14.134 0 01-3.679 6.452 14.155 14.155 0 01-4.45 3.001c-.65.28-1.318.505-2.002.678a.502.502 0 000 .975c.684.172 1.35.397 2.002.677a14.147 14.147 0 014.45 3.001 14.112 14.112 0 013.679 6.453.502.502 0 00.975 0c.172-.685.397-1.351.677-2.003a14.145 14.145 0 013.001-4.45 14.113 14.113 0 016.453-3.678.503.503 0 000-.975 13.245 13.245 0 01-2.003-.678z\" fill=\"#3186FF\"></path><path d=\"M20.616 10.835a14.147 14.147 0 01-4.45-3.001 14.111 14.111 0 01-3.678-6.452.503.503 0 00-.975 0 14.134 14.134 0 01-3.679 6.452 14.155 14.155 0 01-4.45 3.001c-.65.28-1.318.505-2.002.678a.502.502 0 000 .975c.684.172 1.35.397 2.002.677a14.147 14.147 0 014.45 3.001 14.112 14.112 0 013.679 6.453.502.502 0 00.975 0c.172-.685.397-1.351.677-2.003a14.145 14.145 0 013.001-4.45 14.113 14.113 0 016.453-3.678.503.503 0 000-.975 13.245 13.245 0 01-2.003-.678z\" fill=\"url(#lobe-icons-gemini-0-_R_0_)\"></path><path d=\"M20.616 10.835a14.147 14.147 0 01-4.45-3.001 14.111 14.111 0 01-3.678-6.452.503.503 0 00-.975 0 14.134 14.134 0 01-3.679 6.452 14.155 14.155 0 01-4.45 3.001c-.65.28-1.318.505-2.002.678a.502.502 0 000 .975c.684.172 1.35.397 2.002.677a14.147 14.147 0 014.45 3.001 14.112 14.112 0 013.679 6.453.502.502 0 00.975 0c.172-.685.397-1.351.677-2.003a14.145 14.145 0 013.001-4.45 14.113 14.113 0 016.453-3.678.503.503 0 000-.975 13.245 13.245 0 01-2.003-.678z\" fill=\"url(#lobe-icons-gemini-1-_R_0_)\"></path><path d=\"M20.616 10.835a14.147 14.147 0 01-4.45-3.001 14.111 14.111 0 01-3.678-6.452.503.503 0 00-.975 0 14.134 14.134 0 01-3.679 6.452 14.155 14.155 0 01-4.45 3.001c-.65.28-1.318.505-2.002.678a.502.502 0 000 .975c.684.172 1.35.397 2.002.677a14.147 14.147 0 014.45 3.001 14.112 14.112 0 013.679 6.453.502.502 0 00.975 0c.172-.685.397-1.351.677-2.003a14.145 14.145 0 013.001-4.45 14.113 14.113 0 016.453-3.678.503.503 0 000-.975 13.245 13.245 0 01-2.003-.678z\" fill=\"url(#lobe-icons-gemini-2-_R_0_)\"></path><defs><linearGradient gradientUnits=\"userSpaceOnUse\" id=\"lobe-icons-gemini-0-_R_0_\" x1=\"7\" x2=\"11\" y1=\"15.5\" y2=\"12\"><stop stop-color=\"#08B962\"></stop><stop offset=\"1\" stop-color=\"#08B962\" stop-opacity=\"0\"></stop></linearGradient><linearGradient gradientUnits=\"userSpaceOnUse\" id=\"lobe-icons-gemini-1-_R_0_\" x1=\"8\" x2=\"11.5\" y1=\"5.5\" y2=\"11\"><stop stop-color=\"#F94543\"></stop><stop offset=\"1\" stop-color=\"#F94543\" stop-opacity=\"0\"></stop></linearGradient><linearGradient gradientUnits=\"userSpaceOnUse\" id=\"lobe-icons-gemini-2-_R_0_\" x1=\"3.5\" x2=\"17.5\" y1=\"13.5\" y2=\"12\"><stop stop-color=\"#FABC12\"></stop><stop offset=\".46\" stop-color=\"#FABC12\" stop-opacity=\"0\"></stop></linearGradient></defs></svg>", "Grok": "<svg fill=\"#111\" fill-rule=\"evenodd\" height=\"1em\" style=\"flex:none;line-height:1\" viewBox=\"0 0 24 24\" width=\"1em\" xmlns=\"http://www.w3.org/2000/svg\"><title>Grok</title><path d=\"M9.27 15.29l7.978-5.897c.391-.29.95-.177 1.137.272.98 2.369.542 5.215-1.41 7.169-1.951 1.954-4.667 2.382-7.149 1.406l-2.711 1.257c3.889 2.661 8.611 2.003 11.562-.953 2.341-2.344 3.066-5.539 2.388-8.42l.006.007c-.983-4.232.242-5.924 2.75-9.383.06-.082.12-.164.179-.248l-3.301 3.305v-.01L9.267 15.292M7.623 16.723c-2.792-2.67-2.31-6.801.071-9.184 1.761-1.763 4.647-2.483 7.166-1.425l2.705-1.25a7.808 7.808 0 00-1.829-1A8.975 8.975 0 005.984 5.83c-2.533 2.536-3.33 6.436-1.962 9.764 1.022 2.487-.653 4.246-2.34 6.022-.599.63-1.199 1.259-1.682 1.925l7.62-6.815\"></path></svg>"}
const logo=n=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(SVG[n])
const AIS={Claude:q=>'https://claude.ai/new?q='+q,ChatGPT:q=>'https://chatgpt.com/?q='+q,Gemini:()=>'https://gemini.google.com/app',Grok:()=>'https://grok.com/'}
const NAMES=Object.keys(AIS)
const CLIP='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 11.5l-8.6 8.6a5 5 0 0 1-7.1-7.1l8.6-8.6a3.3 3.3 0 0 1 4.7 4.7l-8.6 8.6a1.7 1.7 0 0 1-2.4-2.4l7.9-7.9"/></svg>'
const CAM='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>'
const GAL='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/></svg>'
const DOC='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/></svg>'
const MIC='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>'
if(!$('brainstorm')){
 const d=document.createElement('dialog');d.id='brainstorm';d.setAttribute('aria-labelledby','bsTitle')
 d.innerHTML='<div class="flex"><h2 id="bsTitle">Brainstorm</h2><button type="button" class="close" id="bsClose" aria-label="Fermer">×</button></div>'
 +'<p id="bsState" class="bs-state" role="status"><i></i><span>Appuie sur le micro pour parler</span></p>'
 +'<div class="bs-talk"><textarea id="bsText" rows="1" aria-label="Tes idées" placeholder="Dicte ou écris ton idée…"></textarea><div id="bsShow" class="bs-show" hidden><span id="bsFinal"></span><span id="bsLive"></span><i class="bs-caret" aria-hidden="true"></i></div></div>'
 +'<div id="bsFiles" class="bs-files" aria-label="Pièces jointes" hidden></div>'
 +'<p id="bsError" role="alert"></p>'
 +'<button type="button" id="bsAgent" aria-haspopup="menu" aria-controls="bsPick"></button><div class="bs-bar"><div class="bs-clipwrap"><button type="button" id="bsClip" class="bs-clip" aria-label="Joindre une photo ou un fichier" aria-haspopup="menu" aria-expanded="false">'+CLIP+'<span id="bsCount" class="bs-count" hidden></span></button>'
 +'<div id="bsAttach" class="bs-attach" role="menu" aria-label="Joindre" hidden><button type="button" role="menuitem" id="bsCamBtn">'+CAM+'<span>Caméra</span></button><button type="button" role="menuitem" id="bsGalBtn">'+GAL+'<span>Galerie / fichier</span></button></div>'
 +'<input type="file" id="bsCam" accept="image/*" capture="environment" hidden><input type="file" id="bsGal" accept="image/*,application/pdf,.txt,.md" multiple hidden></div>'
 +'<button type="button" id="bsMic" class="bs-mic" aria-label="Démarrer la dictée"><span class="bs-wave"><b></b><b></b><b></b><b></b><b></b></span>'+MIC+'</button>'
 +'<div class="bs-sendwrap"><button type="button" id="bsSend" class="bs-send"><span class="bs-logo"><img alt="" draggable="false"></span><span>Envoyer</span></button>'
 +'<div id="bsPick" class="bs-pick" role="menu" aria-label="Envoyer cette idée à" hidden>'+NAMES.map(n=>'<button type="button" role="menuitem" data-ai="'+n+'" aria-label="'+n+'"><img alt="" draggable="false" src="'+logo(n)+'"></button>').join('')+'</div></div></div>'
 +'<p id="bsNote" role="status"></p><a class="bs-manage" href="'+ROOT+'cockpit/#idees">Gérer les idées ›</a>'
 document.body.appendChild(d)
}
// Le Dashboard famille n'a pas shared/dashboard.css : on y ajoute les styles des pièces jointes (copie de ce fichier).
if(!document.querySelector('link[href*="dashboard.css"]')&&!$('bsAttachCss')){const st=document.createElement('style');st.id='bsAttachCss';st.textContent=`.bs-bar{gap:12px}
.bs-clipwrap{position:relative;flex:none}
.bs-clip{position:relative;display:grid;place-items:center;width:48px;height:48px;border-radius:50%;border:1.5px solid var(--line,#ecece9);background:var(--tile,#fff);color:var(--ink,#181917);padding:0}
.bs-clip svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.bs-clip[aria-expanded=true]{border-color:var(--pink,#e52d27);color:var(--pink,#e52d27)}
.bs-count{position:absolute;top:-4px;right:-4px;min-width:20px;height:20px;padding:0 5px;border-radius:10px;background:var(--pink,#e52d27);color:#fff;font:700 12px/20px Manrope,Inter,sans-serif;text-align:center}
.bs-count[hidden]{display:none}
.bs-attach{position:absolute;left:0;bottom:58px;z-index:2;display:flex;flex-direction:column;gap:6px;width:max-content;padding:8px;background:var(--card,#fff);border:1.5px solid var(--pink,#e52d27);border-radius:18px;box-shadow:0 8px 24px #0000001f;animation:bsPop .16s ease-out}
.bs-attach[hidden]{display:none}
.bs-attach button{display:flex;align-items:center;gap:10px;min-height:48px;padding:0 16px 0 12px;border-radius:14px;border:1px solid var(--line,#ecece9);background:var(--tile,#fff);color:var(--ink,#181917);font:600 15px Manrope,Inter,sans-serif;text-align:left}
.bs-attach svg{width:22px;height:22px;flex:none;fill:none;stroke:var(--pink,#e52d27);stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.bs-files{display:flex;gap:8px;margin-top:10px;overflow-x:auto;padding:6px 2px 2px}
.bs-files[hidden]{display:none}
.bs-file{position:relative;flex:none;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;width:72px;height:72px;border-radius:14px;border:1px solid var(--line,#ecece9);background:var(--tile,#f4f4f1);color:var(--ink,#181917)}
.bs-file img{width:100%;height:100%;object-fit:cover;border-radius:13px;display:block}
.bs-file svg{width:22px;height:22px;fill:none;stroke:var(--pink,#e52d27);stroke-width:2;stroke-linejoin:round}
.bs-file span{max-width:64px;font-size:10px;line-height:1.2;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.bs-file button{position:absolute;top:-6px;right:-6px;display:grid;place-items:center;width:26px;height:26px;border-radius:50%;border:2px solid var(--card,#fff);background:#181917;color:#fff;font-size:16px;line-height:1;padding:0}
@media(prefers-reduced-motion:reduce){.bs-attach{animation:none}}`;document.head.appendChild(st)}
const box=$('brainstorm'), filesBox=$('bsFiles'), clip=$('bsClip'), attach=$('bsAttach'), count=$('bsCount'), text=$('bsText'), live=$('bsLive'), show=$('bsShow'), fin=$('bsFinal'), mic=$('bsMic'), state=$('bsState'), note=$('bsNote'), err=$('bsError'), send=$('bsSend'), pick=$('bsPick')
const DRAFT='brainstorm-draft', MAIN='Grok'
$('bsAgent').textContent='Envoyer à '+MAIN+'  ▾'
send.querySelector('img').src=logo(MAIN)
send.dataset.ai=MAIN
send.setAttribute('aria-label','Envoyer à '+MAIN+' · appui long pour une autre IA')
try{text.value=localStorage.getItem(DRAFT)||''}catch{}
const fit=()=>{text.style.height='auto';text.style.height=text.scrollHeight+'px';const t=text.parentNode;t.scrollTop=t.scrollHeight}
const keep=()=>{fit();err.textContent='';try{localStorage.setItem(DRAFT,text.value)}catch{}}
text.oninput=keep
const say=(msg,on)=>{state.querySelector('span').textContent=msg;state.classList.toggle('on',!!on)}
const prompt=(ai,ideas,pieces)=>[
 'Brainstorm · Dashboard perso',
 'Dépôt GitHub : Dam29001/mes-apps (branche main). Lis AGENTS.md, section « Brainstorm », puis la table Supabase « projets » (projet pktyosdnzdxybnsdzhle).',
 'Voici mes idées en vrac (dictées, à interpréter) :',
 '« '+(ideas||'(pas de texte, voir les pièces jointes)')+' »',
 ...pieceLines(pieces),
 '',
 'Pour chaque idée : rattache-la au bon projet (ou propose un nouveau projet), dis si c’est une mise à jour (projet déjà terminé → V1.1 petite, V2 grosse) ou une étape de la première version, réévalue le pourcentage et l’échéance.',
 'Range directement dans les bonnes cases : ce que l’IA peut faire seule dans prochaine_etape (IA · en autonomie), ce qui attend ma validation ou mes tests dans en_attente (À toi). Sans doublons, en gardant les attentes des autres IA.',
 'Marque l’idée comme triée avec où elle est allée (champ tri de AGENTS.md), relis les lignes pour vérifier, puis résume-moi le tri en quelques lignes.',
 'Tu es '+ai+'.'
].join('\n')
// ---------- Pièces jointes ----------
const BUCKET='brainstorm-files', MAXN=4, MAXB=5*1024*1024, SIDE=1600, Q=.8
const OKMIME={'application/pdf':1,'text/plain':1,'text/markdown':1,'image/jpeg':1,'image/png':1,'image/webp':1}
let files=[]  // {blob, name, mime, size, url}
const mb=n=>(n/1048576).toFixed(n<1048576?2:1).replace('.',',')+' Mo'
const clean=n=>(n.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^A-Za-z0-9._-]+/g,'-').replace(/-+/g,'-').replace(/^[-.]+|-+$/g,'')||'fichier').slice(-60)
const pathOf=(at,i,f)=>at+'/'+i+'-'+clean(f.name)
function pieceLines(p){
 if(!p||!p.length)return []
 return ['Pièces jointes (stockage privé Supabase, lien signé dans Cockpit › Idées) :',...p.map(x=>'- '+x.name+' → '+BUCKET+'/'+x.path)]
}
// Photo : on la redresse (EXIF), on la réduit à 1600 px de côté et on la ré-encode en JPEG 0,80.
async function shrink(file){
 let bmp
 try{bmp=await createImageBitmap(file,{imageOrientation:'from-image'})}catch{bmp=await createImageBitmap(file)}
 const k=Math.min(1,SIDE/Math.max(bmp.width,bmp.height)), w=Math.round(bmp.width*k), h=Math.round(bmp.height*k)
 const c=document.createElement('canvas');c.width=w;c.height=h
 const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,w,h);g.drawImage(bmp,0,0,w,h);bmp.close&&bmp.close()
 const blob=await new Promise((ok,ko)=>c.toBlob(b=>b?ok(b):ko(new Error('jpeg')),'image/jpeg',Q))
 return {blob,name:file.name.replace(/\.[^.]*$/,'')+'.jpg',mime:'image/jpeg',size:blob.size}
}
function kind(file){
 const ext=(file.name.split('.').pop()||'').toLowerCase()
 if(file.type.startsWith('image/'))return 'image'
 if(file.type==='application/pdf'||ext==='pdf')return 'application/pdf'
 if(ext==='md'||file.type==='text/markdown')return 'text/markdown'
 if(ext==='txt'||file.type==='text/plain')return 'text/plain'
 return ''
}
async function add(list){
 const msgs=[]
 for(const f of list){
  if(files.length>=MAXN){msgs.push(MAXN+' pièces maximum par idée.');break}
  const k=kind(f)
  if(!k){msgs.push('« '+f.name+' » : format non pris en charge (photo, PDF, .txt ou .md).');continue}
  try{
   const it=k==='image'?await shrink(f):{blob:f,name:f.name,mime:k,size:f.size}
   if(!OKMIME[it.mime]){msgs.push('« '+f.name+' » : format non pris en charge.');continue}
   if(it.size>MAXB){msgs.push('« '+f.name+' » est trop lourd ('+mb(it.size)+'). Maximum 5 Mo.');continue}
   files.push(it)
  }catch{msgs.push('« '+f.name+' » : photo illisible (essaie une capture JPEG ou PNG).')}
 }
 drawFiles();err.textContent=msgs.join(' ')
}
function drawFiles(){
 filesBox.querySelectorAll('img').forEach(i=>URL.revokeObjectURL(i.src))
 filesBox.hidden=!files.length
 count.hidden=!files.length;count.textContent=files.length
 clip.setAttribute('aria-label',files.length?'Joindre · '+files.length+' pièce'+(files.length>1?'s':'')+' sur '+MAXN:'Joindre une photo ou un fichier')
 filesBox.innerHTML=files.map((f,i)=>'<div class="bs-file'+(f.mime.startsWith('image/')?' img':'')+'">'
  +(f.mime.startsWith('image/')?'<img alt="" src="'+URL.createObjectURL(f.blob)+'">':DOC+'<span>'+f.name.replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';')+'</span>')
  +'<button type="button" data-i="'+i+'" aria-label="Retirer '+f.name.replace(/"/g,'')+'">×</button></div>').join('')
 filesBox.querySelectorAll('button').forEach(b=>b.onclick=()=>{files.splice(+b.dataset.i,1);err.textContent='';drawFiles()})
}
function freeFiles(){filesBox.querySelectorAll('img').forEach(i=>{URL.revokeObjectURL(i.src);i.removeAttribute('src')})}
const menu=on=>{attach.hidden=!on;clip.setAttribute('aria-expanded',on)}
clip.onclick=()=>{if(!attach.hidden){menu(false);return}stop();pick.hidden=true
 if(files.length>=MAXN){err.textContent=MAXN+' pièces maximum par idée. Retire-en une avec ×.';return}
 menu(true);$('bsCamBtn').focus()}
$('bsCamBtn').onclick=()=>{menu(false);$('bsCam').click()}
$('bsGalBtn').onclick=()=>{menu(false);$('bsGal').click()}
;[$('bsCam'),$('bsGal')].forEach(inp=>inp.onchange=()=>{const l=[...inp.files];inp.value='';if(l.length)add(l)})
attach.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();menu(false);clip.focus()}})
async function save(ideas,ai,at,list){
 const client=await maClient(), store=client.storage.from(BUCKET), done=[]
 const pieces=list.map((f,i)=>({path:pathOf(at,i,f),name:f.name,mime:f.mime,size:f.size}))
 try{
  for(let i=0;i<list.length;i++){
   const r=await store.upload(pieces[i].path,list[i].blob,{contentType:list[i].mime,upsert:false})
   if(r.error)throw r.error
   done.push(pieces[i].path)
  }
  const data={texte:ideas,at,ia:ai,statut:'à trier'};if(pieces.length)data.pieces=pieces
  const r=await client.from('docs').upsert({app:'moi',coll:'brainstorm',id:String(at),data,updated_at:new Date(at).toISOString()})
  if(r.error)throw r.error
  return r
 }catch(e){if(done.length)store.remove(done).catch(()=>{});throw e}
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
// Grok Bot reçoit l'idée en arrière-plan, depuis les deux Dashboards. Vrai seulement si la fonction confirme.
async function grokSend(ideas,pieces,at){
 try{
  const client=await maClient()
  const details=[ideas||'(pas de texte, voir les pièces jointes)',...pieceLines(pieces),'Idée enregistrée : docs · moi · brainstorm · '+at].join('\n')
  const r=await client.functions.invoke('grok-dispatch',{body:{action:'brainstorm_triage',title:'Brainstorm',details,source:'brainstorm'}})
  return !r.error&&r.data?.ok===true
 }catch{return false}
}
let busy=false
async function go(who){
 if(busy)return
 const ideas=(text.value+' '+live.textContent).trim()
 if(!ideas&&!files.length){err.textContent='Dis ou écris au moins une idée, ou joins une photo.';return}
 const at=Date.now(), list=files.slice(), direct=who==='Grok', paste=who==='Gemini'
 const pieces=list.map((f,i)=>({path:pathOf(at,i,f),name:f.name}))
 busy=true;send.setAttribute('aria-busy','true');err.textContent='';stop();menu(false)
 try{
  if(paste){
   try{await navigator.clipboard.writeText(prompt(who,ideas,pieces))}
   catch{err.textContent='Copie impossible. Sélectionne et copie ton idée manuellement.';text.value=ideas;fit();text.select();return}
  }
  // L'ouverture doit suivre l'appui tout de suite, sinon le navigateur la bloque.
  if(!direct)window.open(AIS[who](encodeURIComponent(prompt(who,ideas,pieces))),'_blank','noopener')
  note.textContent=list.length?'Envoi de '+list.length+' pièce'+(list.length>1?'s':'')+'…':direct?'Envoi à Grok Bot…':''
  try{await save(ideas,who,at,list)}
  catch{note.textContent=(direct?'Rien n’est parti : idée pas enregistrée. ':'Ouverture de '+who+', mais pas gardée dans Supabase. ')+'Le texte'+(list.length?' et les pièces restent':' reste')+' ici.';return}
  files=files.filter(f=>!list.includes(f));drawFiles()
  text.value='';fit();try{localStorage.removeItem(DRAFT)}catch{}
  idle()
  if(!direct){note.textContent=paste?'Idée gardée · colle la demande dans '+who:'Idée gardée · '+who+' s’ouvre pour la trier';return}
  note.textContent='Idée gardée · envoi à Grok Bot…'
  note.textContent=await grokSend(ideas,pieces,at)?'✓ Envoyé à Grok Bot · rien d’autre à faire':'Idée gardée, mais Grok Bot ne répond pas · trie-la dans « Gérer les idées »'
 }finally{busy=false;send.removeAttribute('aria-busy')}
}
// Appui court : Grok Bot. Appui long (0,5 s) : les logos, un appui envoie cette idée à l'IA choisie.
let timer=null, long=false
const openPick=()=>{long=true;note.textContent='';pick.hidden=false;send.classList.remove('press');try{navigator.vibrate&&navigator.vibrate(15)}catch{};pick.querySelector('[data-ai='+MAIN+']').focus()}
$('bsAgent').onclick=()=>{menu(false);openPick();long=false}
send.addEventListener('pointerdown',e=>{if(e.button)return;long=false;send.classList.add('press');clearTimeout(timer);timer=setTimeout(openPick,500)})
const cancel=()=>{clearTimeout(timer);send.classList.remove('press')}
send.addEventListener('pointerup',cancel);send.addEventListener('pointerleave',cancel);send.addEventListener('pointercancel',cancel)
send.addEventListener('contextmenu',e=>e.preventDefault())
send.addEventListener('click',e=>{if(long){e.preventDefault();long=false;return}if(!pick.hidden){pick.hidden=true;return}go(MAIN)})
send.addEventListener('keydown',e=>{if(e.key==='ArrowUp'){e.preventDefault();openPick()}})
pick.querySelectorAll('button').forEach(b=>b.onclick=()=>{pick.hidden=true;send.focus();go(b.dataset.ai)})
box.addEventListener('pointerdown',e=>{if(!pick.hidden&&!pick.contains(e.target)&&!send.contains(e.target)&&!$('bsAgent').contains(e.target))pick.hidden=true;if(!attach.hidden&&!attach.contains(e.target)&&!clip.contains(e.target))menu(false)})
pick.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();pick.hidden=true;send.focus()}})
document.querySelector('.bs-talk').onclick=e=>{if(e.target===text)return;if(rec)stop();text.focus();const n=text.value.length;try{text.setSelectionRange(n,n)}catch{}}
$('bsOpen').onclick=e=>{e.preventDefault();note.textContent='';err.textContent='';pick.hidden=true;menu(false);box.showModal();drawFiles();fit();listen()}
$('bsClose').onclick=()=>box.close()
box.addEventListener('close',()=>{stop();menu(false);freeFiles()})
})()
