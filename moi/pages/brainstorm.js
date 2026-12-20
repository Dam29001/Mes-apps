// Brainstorm : le micro s'ouvre tout de suite, la transcription s'écrit en direct,
// puis Damien touche « Envoyer » : une bulle de logos s'ouvre (Grok, Gemini, Claude), l'IA conseillée selon le texte est entourée.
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
const NAMES=['Grok','Gemini','Claude']
// Comme les tâches de projet : un tap sur Envoyer ouvre une bulle de logos, l'IA conseillée est entourée.
// Grok trie (en arrière-plan), Gemini s'occupe de l'agenda Family, Claude s'ouvre avec l'idée.
const ROLE={Grok:'trier dans les projets',Gemini:'agenda Family',Claude:'ouvrir Claude'}
// Grok par défaut. Si la dictée finit par « envoie à Gemini / Claude / Grok », l'idée part tout de suite à cette IA.
const SAY={grok:'Grok',groc:'Grok',grock:'Grok',gemini:'Gemini',gémini:'Gemini',jemini:'Gemini',jimini:'Gemini',claude:'Claude',clode:'Claude',clod:'Claude',claud:'Claude'}
const CMD=/[\s,.;:!?-]*\b(?:envoie|envoies|envoyer|envoyez|envoi|transmets|passe|donne)(?:[- ](?:le|la|les|ça|ca|tout|moi))?\s+(?:à|a|au|avec)\s+([a-zéè]+)\s*[.!]?\s*$/i
const command=t=>{const m=CMD.exec(String(t||''));const n=m&&SAY[m[1].toLowerCase()];return n?{ai:n,rest:String(t).slice(0,m.index).trim()}:null}
const route=t=>(command(t)||{ai:'Grok'}).ai
const CLIP='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 11.5l-8.6 8.6a5 5 0 0 1-7.1-7.1l8.6-8.6a3.3 3.3 0 0 1 4.7 4.7l-8.6 8.6a1.7 1.7 0 0 1-2.4-2.4l7.9-7.9"/></svg>'
const CAM='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>'
const GAL='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/></svg>'
const DOC='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/></svg>'
const MIC='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>'
if(!$('brainstorm')){
 const d=document.createElement('dialog');d.id='brainstorm';d.setAttribute('aria-labelledby','bsTitle')
 d.innerHTML='<div class="flex"><h2 id="bsTitle">Brainstorm</h2><button type="button" class="close" id="bsClose" aria-label="Fermer">×</button></div>'
 +'<p id="bsState" class="bs-state" role="status"><i></i><span>Appuie sur le micro pour parler</span></p>'
 +'<div class="bs-talk"><textarea id="bsText" rows="1" aria-label="Tes idées" placeholder="Parle, le texte s’écrit ici…"></textarea><div id="bsShow" class="bs-show" hidden><span id="bsFinal"></span><span id="bsLive"></span><i class="bs-caret" aria-hidden="true"></i></div></div>'
 +'<div id="bsFiles" class="bs-files" aria-label="Pièces jointes" hidden></div>'
 +'<p id="bsError" role="alert"></p>'
 +'<div class="bs-bar"><div class="bs-clipwrap"><button type="button" id="bsClip" class="bs-clip" aria-label="Joindre une photo ou un fichier" aria-haspopup="menu" aria-expanded="false">'+CLIP+'<span id="bsCount" class="bs-count" hidden></span></button>'
 +'<div id="bsAttach" class="bs-attach" role="menu" aria-label="Joindre" hidden><button type="button" role="menuitem" id="bsCamBtn">'+CAM+'<span>Caméra</span></button><button type="button" role="menuitem" id="bsGalBtn">'+GAL+'<span>Galerie / fichier</span></button></div>'
 +'<input type="file" id="bsCam" accept="image/*" capture="environment" hidden><input type="file" id="bsGal" accept="image/*,application/pdf,.txt,.md" multiple hidden></div>'
 +'<button type="button" id="bsMic" class="bs-mic" aria-label="Démarrer la dictée"><span class="bs-wave"><b></b><b></b><b></b><b></b><b></b></span>'+MIC+'</button>'
 +'<div class="bs-sendwrap"><button type="button" id="bsSend" class="bs-send"><span class="bs-logo"><img alt="" draggable="false"></span><span>Envoyer</span></button>'
 +'<div id="bsPick" class="bs-pick" role="menu" aria-label="IA par défaut" hidden>'+NAMES.map((n,i)=>'<button type="button" role="menuitem" class="ai" data-ai="'+n+'" style="--i:'+i+'" aria-label="'+n+' · '+ROLE[n]+'"><img alt="" draggable="false" src="'+logo(n)+'"></button>').join('')+'</div></div></div>'
 +'<div id="bsAgenda" class="bs-agenda" hidden></div><p id="bsNote" role="status"></p><a class="bs-manage" href="'+ROOT+'cockpit/#idees">Gérer les idées ›</a>'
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
if(!$('bsRoleCss')){const st=document.createElement('style');st.id='bsRoleCss';st.textContent=`#bsPick{flex-direction:row;align-items:center;gap:6px;padding:6px;right:6px;bottom:70px;background:#202024;border:1px solid #2e2e33;border-radius:999px;box-shadow:0 12px 32px #000c,0 2px 6px #0008;transform-origin:calc(100% - 40px) 100%;animation:bsBub .34s cubic-bezier(.3,1.4,.5,1)}
#bsPick:after{content:"";position:absolute;right:34px;bottom:-7px;width:12px;height:12px;background:#202024;border:solid #2e2e33;border-width:0 1px 1px 0;transform:rotate(45deg)}
#bsPick button{position:relative;display:grid;place-items:center;width:52px;height:52px;border-radius:50%;border:0;background:#242428;padding:0;-webkit-tap-highlight-color:transparent;transition:transform .2s cubic-bezier(.3,1.6,.5,1);animation:bsAi .38s cubic-bezier(.3,1.6,.5,1) calc(var(--i)*40ms + 50ms) both}
#bsPick button:active{transform:scale(.88)}#bsPick button img{width:26px;height:26px}#bsPick [data-ai=Grok] img{filter:invert(1)}
#bsPick button.best:before{content:"";position:absolute;inset:-4px;border-radius:50%;border:2.5px solid #98b4a0;animation:bsRing .4s cubic-bezier(.3,1.6,.5,1) .26s both}
#bsPick button[aria-checked]{border:0;background:#242428}
.bs-pickt{position:absolute;right:8px;bottom:136px;padding:5px 10px;border-radius:10px;background:#2a2a2f;color:#f2f2f3;font-size:12.5px;white-space:nowrap;pointer-events:none;animation:bsPop .2s ease-out .2s both}
@keyframes bsBub{from{opacity:0;transform:translateY(8px) scale(.85)}}
@keyframes bsAi{from{opacity:0;transform:translateY(8px) scale(.7);filter:blur(3px)}}
@keyframes bsRing{from{opacity:0;transform:scale(1.25)}}
@media(prefers-reduced-motion:reduce){#bsPick,#bsPick button,#bsPick button.best:before,.bs-pickt{animation:none}}
.bs-agenda{margin-top:14px;padding:14px;border-radius:18px;background:var(--tile,#121214);border:1px solid var(--line,#26262a);animation:bsPop .22s cubic-bezier(.2,.9,.25,1.1)}
.bs-agenda[hidden]{display:none}
.bs-agh{display:flex;align-items:center;gap:10px;margin-bottom:10px}.bs-agh .lg{display:grid;place-items:center;width:32px;height:32px;border-radius:50%;background:#fff;flex:none}.bs-agh .lg img{width:18px;height:18px}
.bs-agh b{display:block;font-size:15px}.bs-agh small{display:block;color:var(--mute,#8d8d94);font-size:12.5px}
.bs-ev{display:flex;gap:12px;align-items:flex-start;padding:11px 4px;border-top:1px solid var(--line,#26262a);cursor:pointer}
.bs-ev input{appearance:none;flex:none;width:22px;height:22px;margin:1px 0 0;border-radius:7px;border:2px solid var(--line,#3a3a40);display:grid;place-items:center}
.bs-ev input:checked{background:var(--teal,#37d4c4);border-color:var(--teal,#37d4c4)}.bs-ev input:checked:after{content:'';width:6px;height:11px;border:solid #06201d;border-width:0 2.5px 2.5px 0;transform:translateY(-1px) rotate(45deg)}
.bs-ev .t{flex:1;min-width:0}.bs-ev .t b{display:block;font-size:15px}.bs-ev .t small{display:block;color:var(--mute,#8d8d94);font-size:13px;margin-top:2px}
.bs-ev .t s{opacity:.7}
.bs-tag{display:inline-block;margin-bottom:3px;padding:1px 8px;border-radius:999px;font-size:11px;font-weight:700;letter-spacing:.02em}
.bs-tag.add{background:#37d4c41f;color:var(--teal,#37d4c4)}.bs-tag.update{background:#e8d23a1f;color:var(--yellow,#e8d23a)}.bs-tag.delete{background:#ff3d711f;color:var(--pink,#ff3d71)}
.bs-agf{display:flex;gap:8px;margin-top:12px}.bs-agf button{flex:1;height:48px;border-radius:14px;font:700 15px inherit;font-family:inherit}
.bs-agf .no{background:transparent;border:1px solid var(--line,#33333a);color:var(--ink,#f2f2f3)}.bs-agf .ok{flex:1.6;border:0;background:var(--teal,#37d4c4);color:#06201d}.bs-agf .ok:disabled{opacity:.4}
.bs-wait{display:flex;flex-direction:column;gap:8px;padding:4px 0}.bs-wait i{height:44px;border-radius:12px;background:linear-gradient(90deg,#ffffff08,#ffffff14,#ffffff08);background-size:200% 100%;animation:bsShim 1.2s linear infinite}
@keyframes bsShim{to{background-position:-200% 0}}
.bs-done{display:flex;align-items:center;gap:10px;color:var(--ink,#f2f2f3);font-size:14px}.bs-done:before{content:'✓';display:grid;place-items:center;width:28px;height:28px;border-radius:50%;background:var(--teal,#37d4c4);color:#06201d;font-weight:800;flex:none}
@media(prefers-reduced-motion:reduce){.bs-agenda{animation:none}.bs-wait i{animation:none}}`;document.head.appendChild(st)}
const box=$('brainstorm'), filesBox=$('bsFiles'), clip=$('bsClip'), attach=$('bsAttach'), count=$('bsCount'), text=$('bsText'), live=$('bsLive'), show=$('bsShow'), fin=$('bsFinal'), mic=$('bsMic'), state=$('bsState'), note=$('bsNote'), err=$('bsError'), send=$('bsSend'), pick=$('bsPick')
const DRAFT='brainstorm-draft'
let ai='Grok'
function showAI(){
 ai=route(text.value+' '+live.textContent)
 send.querySelector('img').src=logo(ai)
 send.setAttribute('aria-label','Envoyer · '+ai+' conseillé')
 pick.querySelectorAll('button').forEach(b=>{const on=b.dataset.ai===ai;b.classList.toggle('best',on);b.setAttribute('aria-label',(on?'Conseillé : ':'')+b.dataset.ai+' · '+ROLE[b.dataset.ai])})
}
showAI()
try{text.value=localStorage.getItem(DRAFT)||''}catch{}
const fit=()=>{text.style.height='auto';text.style.height=text.scrollHeight+'px';const t=text.parentNode;t.scrollTop=t.scrollHeight}
const keep=()=>{fit();err.textContent='';showAI();try{localStorage.setItem(DRAFT,text.value)}catch{}}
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
 if(!drawn)drawn=requestAnimationFrame(()=>{drawn=0;const t=show.parentNode;t.scrollTop=t.scrollHeight;showAI()})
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
  rec.onresult=e=>{const [said,maybe]=heard(e.results);draw(said,maybe);err.textContent='';if(!maybe)voiceSend()}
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
async function go(byVoice){
 const raw=(text.value+' '+live.textContent).trim(), ideas=(command(raw)||{rest:raw}).rest
 if(!ideas&&!files.length){err.textContent='Dis ou écris au moins une idée, ou joins une photo.';return}
 const who=ai, at=Date.now(), list=files.slice()
 const pieces=list.map((f,i)=>({path:pathOf(at,i,f),name:f.name}))
 stop();menu(false)
 // Claude / ChatGPT : l'ouverture doit suivre l'appui tout de suite, sinon le navigateur la bloque.
 // À la voix, le navigateur bloquerait l'ouverture : Claude est lancé en arrière-plan (routine claude-dispatch).
 const viaRoutine=who==='Claude'&&byVoice?claudeSend(prompt(who,ideas,pieces)):null
 if(who==='Claude'&&!byVoice)window.open(AIS[who](encodeURIComponent(prompt(who,ideas,pieces))),'_blank','noopener')
 const agenda=who==='Gemini'?agendaAsk(ideas):null
 if(agenda)agendaWait()
 note.textContent=list.length?'Envoi de '+list.length+' pièce'+(list.length>1?'s':'')+'…':''
 save(ideas,who,at,list).then(()=>{
  files=files.filter(f=>!list.includes(f));drawFiles()
  text.value='';fit();try{localStorage.removeItem(DRAFT)}catch{}
  idle();showAI()
  if(who==='Grok'){note.textContent='Idée gardée · envoi à Grok Bot…';grokSend(ideas,pieces).then(ok=>{note.textContent=ok?'Idée gardée · Grok Bot la trie dans les projets':'Idée gardée « à trier » · Grok Bot injoignable pour le moment'})}
  else if(who==='Gemini')note.textContent='Idée gardée'
  else if(viaRoutine){note.textContent='Idée gardée · envoi à Claude…';viaRoutine.then(ok=>{note.textContent=ok?'Idée gardée · lancée dans Claude':'Idée gardée « à trier » · Claude n’a pas pu être lancé, touche Envoyer puis Claude'})}
  else note.textContent='Idée gardée · '+who+' s’ouvre'
 }).catch(()=>{note.textContent='Pas gardée dans Supabase. Le texte'+(list.length?' et les pièces restent':' reste')+' ici.'})
 if(agenda)agenda.then(agendaShow,()=>agendaShow({error:true}))
}
async function claudeSend(text){
 try{const client=await maClient(),r=await client.functions.invoke('claude-dispatch',{body:{text}});return !r.error&&r.data?.ok===true}catch{return false}
}
// Grok Bot trie en arrière-plan (fonction Supabase grok-dispatch), sur les deux dashboards.
async function grokSend(ideas,pieces){
 try{
  if(typeof window.dispatchGrok==='function')return await window.dispatchGrok({action:'brainstorm_triage',title:'Brainstorm',details:[ideas,...pieceLines(pieces)].filter(Boolean).join('\n'),source:'brainstorm'})
  const client=await maClient(),r=await client.functions.invoke('grok-dispatch',{body:{action:'brainstorm_triage',title:'Brainstorm',details:[ideas,...pieceLines(pieces)].filter(Boolean).join('\n'),source:'brainstorm'}})
  return !r.error&&r.data?.ok===true
 }catch{return false}
}
// ---------- Gemini · agenda Family ----------
// Gemini lit l'idée et propose des changements ; rien ne part sans « Confirmer ».
// Les changements confirmés vont dans docs (household / agenda_queue) ; le script Google les écrit dans l'agenda Family.
const agBox=$('bsAgenda'), DAYS=['dim.','lun.','mar.','mer.','jeu.','ven.','sam.']
const pad=n=>String(n).padStart(2,'0'), ymd=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())
const fmtDay=k=>{const d=new Date(k+'T12:00:00');return DAYS[d.getDay()]+' '+d.getDate()+' '+d.toLocaleDateString('fr-CH',{month:'short'})}
let agRefs={}, agList=[]
const TOOL={name:'propose_changes',description:'Propose the calendar changes found in the user notes. Only real appointments or events with a date. Empty list if none.',parameters:{type:'object',properties:{changes:{type:'array',items:{type:'object',properties:{
 action:{type:'string',enum:['add','update','delete']},ref:{type:'string',description:'E# reference of the existing event, for update or delete'},
 title:{type:'string',description:'French title'},date:{type:'string',description:'first day YYYY-MM-DD'},end_date:{type:'string',description:'last day YYYY-MM-DD inclusive, only for several days'},
 start:{type:'string',description:'HH:MM, omit for all day'},end:{type:'string',description:'HH:MM'},all_day:{type:'boolean'}},required:['action']}}},required:['changes']}}
async function agendaAsk(ideas){
 const client=await maClient(), now=new Date(), t0=ymd(now)
 const r=await client.from('docs').select('data').eq('app','household').eq('coll','calendar').eq('id','family').maybeSingle()
 agRefs={}
 const evs=(r.data?.data?.events||[]).filter(e=>e.status!=='cancelled'&&(e.end?.date||e.end?.dateTime||'')>=t0).slice(0,60).map((e,i)=>{const ref='E'+(i+1);agRefs[ref]=e;return '['+ref+'] '+(e.start.date||e.start.dateTime.slice(0,16).replace('T',' '))+(e.end?.date?' → '+e.end.date+' (exclusive)':'')+' '+e.summary}).join('\n')||'(none)'
 const days=[...Array(15)].map((_,i)=>{const d=new Date(now);d.setDate(d.getDate()+i);return DAYS[d.getDay()]+' '+ymd(d)}).join(', ')
 const ask='You manage the shared "Family" Google calendar of a Swiss household (Europe/Zurich). Today: '+t0+'. Next days: '+days+'.\nExisting events:\n'+evs+'\n\nUser notes (dictated in French, may also contain non-calendar ideas, ignore those):\n«'+ideas+'»\n\nCall propose_changes once with every calendar change you are sure about. Default duration one hour. Use refs for update/delete. Never invent dates.'
 const res=await client.functions.invoke('ask',{body:{app:'household',contents:[{role:'user',parts:[{text:ask}]}],tools:[TOOL]}})
 if(res.error)throw res.error
 const call=(res.data?.content?.parts||[]).find(p=>p.functionCall)?.functionCall
 return {changes:(call?.args?.changes||[]).filter(c=>c&&['add','update','delete'].includes(c.action))}
}
function agendaWait(){agBox.hidden=false;agBox.innerHTML='<div class="bs-agh"><span class="lg"><img alt="" src="'+logo('Gemini')+'"></span><span><b>Gemini lit ton idée…</b><small>Recherche des rendez-vous</small></span></div><div class="bs-wait"><i></i><i></i></div>'}
function evLine(c,old){
 const k=c.date||(old&&(old.start.date||old.start.dateTime.slice(0,10)))
 const tm=c.all_day||(!c.start&&!(old&&old.start.dateTime))?'journée':(c.start||(old&&old.start.dateTime.slice(11,16)))+(c.end?' – '+c.end:'')
 return (k?fmtDay(k):'')+(c.end_date&&c.end_date!==k?' → '+fmtDay(c.end_date):'')+' · '+tm
}
function agendaShow(r){
 agBox.hidden=false
 const head=(b,s)=>'<div class="bs-agh"><span class="lg"><img alt="" src="'+logo('Gemini')+'"></span><span><b>'+b+'</b><small>'+s+'</small></span></div>'
 if(r.error){agBox.innerHTML=head('Gemini injoignable','Ton idée est gardée. Réessaie plus tard.');return}
 agList=r.changes.map(c=>Object.assign({},c,{old:c.ref?agRefs[String(c.ref).toUpperCase()]:null})).filter(c=>c.action==='add'?c.title&&c.date:c.old)
 if(!agList.length){agBox.innerHTML=head('Aucun rendez-vous trouvé','Rien à changer dans l’agenda. Ton idée est gardée.');return}
 const TAG={add:'Ajouter',update:'Modifier',delete:'Supprimer'}
 agBox.innerHTML=head('Gemini propose '+agList.length+' changement'+(agList.length>1?'s':''),'Agenda Family · rien ne part sans ton accord')
  +agList.map((c,i)=>'<label class="bs-ev"><input type="checkbox" checked data-i="'+i+'"><span class="t"><span class="bs-tag '+c.action+'">'+TAG[c.action]+'</span>'
   +(c.action==='update'?'<b>'+esc(c.title||c.old.summary)+'</b><small><s>'+esc(evLine({},c.old))+'</s></small><small>→ '+esc(evLine(c,c.old))+'</small>'
    :c.action==='delete'?'<b>'+esc(c.old.summary)+'</b><small>'+esc(evLine({},c.old))+'</small>'
    :'<b>'+esc(c.title)+'</b><small>'+esc(evLine(c))+'</small>')+'</span></label>').join('')
  +'<div class="bs-agf"><button type="button" class="no" id="bsAgNo">Annuler</button><button type="button" class="ok" id="bsAgOk">Confirmer ('+agList.length+')</button></div>'
 const upd=()=>{const n=agBox.querySelectorAll('.bs-ev input:checked').length;$('bsAgOk').textContent='Confirmer ('+n+')';$('bsAgOk').disabled=!n}
 agBox.querySelectorAll('.bs-ev input').forEach(x=>x.onchange=upd)
 $('bsAgNo').onclick=()=>{agBox.hidden=true;agList=[];note.textContent='Rien envoyé à l’agenda · idée gardée'}
 $('bsAgOk').onclick=agendaConfirm
}
async function agendaConfirm(){
 const pickd=[...agBox.querySelectorAll('.bs-ev input:checked')].map(x=>agList[+x.dataset.i]), ok=$('bsAgOk')
 ok.disabled=true;ok.textContent='Envoi…'
 try{
  const client=await maClient(), at=Date.now()
  const rows=pickd.map((c,i)=>({app:'household',coll:'agenda_queue',id:at+'-'+i,updated_at:new Date(at).toISOString(),data:{action:c.action,event_id:c.old?.id||null,title:c.title||c.old?.summary||'',date:c.date||'',end_date:c.end_date||'',start:c.start||'',end:c.end||'',all_day:!!c.all_day,status:'pending',at,src:'brainstorm'}}))
  const r=await client.from('docs').insert(rows);if(r.error)throw r.error
  agBox.innerHTML='<p class="bs-done">'+pickd.length+' changement'+(pickd.length>1?'s':'')+' en route · dans Google Agenda d’ici 15 min</p>'
 }catch{ok.disabled=false;ok.textContent='Réessayer';note.textContent='Envoi impossible. Vérifie ta connexion.'}
}
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))
// Fin du vocal par « envoie à … » : on retire la phrase et on envoie sans toucher l'écran.
function voiceSend(){
 const c=command(text.value);if(!c)return
 stop();text.value=c.rest;live.textContent='';fit();try{localStorage.setItem(DRAFT,text.value)}catch{}
 ai=c.ai;closePick();go(true)
}
// Tap sur Envoyer : la bulle de logos s'ouvre au-dessus (comme les tâches de projet), l'IA conseillée est entourée.
const tip=document.createElement('p');tip.className='bs-pickt';tip.hidden=true;pick.after(tip)
const closePick=()=>{pick.hidden=true;tip.hidden=true}
function openPick(){
 if(!(text.value+' '+live.textContent).trim()&&!files.length){err.textContent='Dis ou écris au moins une idée, ou joins une photo.';return}
 showAI();pick.hidden=false;tip.hidden=false;tip.textContent=ai+' conseillé · '+ROLE[ai]
 try{navigator.vibrate&&navigator.vibrate(10)}catch{}
 pick.querySelector('.best')?.focus({preventScroll:true})
}
send.addEventListener('click',()=>{if(!pick.hidden){closePick();return}openPick()})
pick.querySelectorAll('button').forEach(b=>{
 b.onclick=()=>{ai=b.dataset.ai;closePick();go()}
 b.onfocus=b.onpointerenter=()=>{tip.textContent=(b.classList.contains('best')?b.dataset.ai+' conseillé · ':b.dataset.ai+' · ')+ROLE[b.dataset.ai]}
})
box.addEventListener('pointerdown',e=>{if(!pick.hidden&&!pick.contains(e.target)&&!send.contains(e.target))closePick();if(!attach.hidden&&!attach.contains(e.target)&&!clip.contains(e.target))menu(false)})
pick.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();closePick();send.focus()}})
document.querySelector('.bs-talk').onclick=e=>{if(e.target===text)return;if(rec)stop();text.focus();const n=text.value.length;try{text.setSelectionRange(n,n)}catch{}}
$('bsOpen').onclick=e=>{e.preventDefault();note.textContent='';agBox.hidden=true;err.textContent='';pick.hidden=true;menu(false);box.showModal();drawFiles();fit();listen()}
$('bsClose').onclick=()=>box.close()
box.addEventListener('close',()=>{stop();menu(false);freeFiles()})
})()
