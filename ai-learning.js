;(()=>{
const lessons=[
['Gemini','Créer ton coach IA','5 min','Dans Gemini sur le Web, crée un Gem « Coach apps ». Colle cette consigne, teste-la sur Household et enregistre le Gem si le résultat te convient.','Tu es mon coach en développement. En français, explique une seule notion à partir de mon app. Donne un exercice de cinq minutes, attends mon essai puis propose une correction et un test sur mobile. Premier sujet, comment éviter un doublon dans Google Agenda ?','https://gemini.google.com/gems'],
['ChatGPT','Réduire le contexte envoyé','3 min','Utilise le crayon du Dashboard. Garde la page, le comportement attendu et un test. Compare la longueur avec ta demande habituelle.','Household › Linge. Sur 390 px, rendre toutes les icônes visibles. Conserver le glisser-déposer. Lis uniquement les fichiers concernés. Montre un aperçu avant publication.','https://chatgpt.com/'],
['Claude','Faire relire un changement','5 min','Transmets uniquement le diff utile et anonymisé. Vérifie toi-même le défaut signalé avant de modifier le code.','Relis ce diff VoxFlow. Vérifie la synchronisation du mot souligné après une pause et un changement de vitesse. Donne un scénario reproductible et la correction minimale.','https://claude.ai/new'],
['Multi-IA','Passer le relais entre modèles','8 min','Copie le même brief dans ChatGPT puis Claude. Donne les deux réponses à Gemini pour en tirer un test commun. Note quelle réponse a été la plus facile à vérifier.','Core Memory Meals importe une recette sans portions. Propose un comportement qui évite les quantités inventées, puis un test avec une recette incomplète.'],
['API','Relier les modèles au Dashboard','15 min','Sur papier, trace le trajet du brief. Le Dashboard envoie une demande authentifiée à une fonction Supabase. Elle vérifie les droits, limite le budget et appelle seulement le fournisseur choisi. Garde les clés côté serveur. Affiche le résultat avant tout partage ou écriture.','Décris un test avec deux fournisseurs simulés. Si Claude expire, conserve le brouillon et demande mon accord avant de transmettre à Gemini.'],
['Household','Vérifier une automatisation','5 min','Teste avec un événement fictif. Vérifie la date et le fuseau, annule puis contrôle que rien n’a été ajouté. Refais le test avec confirmation et vérifie qu’un seul événement existe.','Prépare un brouillon pour vendredi à 18 h, heure de Zurich. Demande confirmation et ne crée rien pendant ce test.']
]
const skills=[
['Skill','HyperFrames','Préparer une démo animée de VoxFlow. Vérifie que le sous-titre reste lisible pendant la transition.'],
['Skill','Supabase','Relire les règles d’accès avant de synchroniser les notes entre appareils. Teste avec deux comptes distincts.'],
['Skill','Google Sheets','Comparer les essais de prompts par durée, coût connu et résultat vérifié.'],
['Skill','Notion','Transformer un essai réussi en fiche réutilisable avec contraintes, consigne et test.'],
['Skill','Google Drive','Retrouver le dernier cahier des charges avant de demander une modification.'],
['Plugin','GitHub','Retrouver le dernier changement d’une page et relire son diff avant de demander un correctif.'],
['Plugin','Google Calendar','Vérifier les conflits dans le calendrier familial avant de proposer une date.'],
['À explorer','Playwright','Tester automatiquement les écrans à 390 et 1024 px avant publication. Commence par le parcours Linge.'],
['À explorer','Lighthouse','Mesurer le chargement et l’accessibilité de la page Recettes avant et après optimisation des photos.']
]
const host=document.createElement('div'),root=host.attachShadow({mode:'open'})
document.body.append(host)
root.innerHTML=`<style>
*{box-sizing:border-box}dialog{width:min(660px,100%);max-width:100%;max-height:94dvh;padding:0;border:none;border-radius:25px;background:#f7f3e9;color:#173e30;font:15px/1.45 system-ui}dialog::backdrop{background:#102b22a8}
header,nav,.line{display:flex;align-items:center;justify-content:space-between;gap:6px}header{padding:19px 19px 12px}h1,h2,p{margin:0}h1{font-size:24px;letter-spacing:-1px}h2{font-size:18px;letter-spacing:-.45px;margin:21px 0 11px}
button,a,textarea,input{color:inherit;font:inherit}button,a{cursor:pointer;text-decoration:none;font-weight:650}button{border:0;background:#e9e7d9;border-radius:22px;padding:11px 15px}header button{font-size:22px;padding:3px 12px}nav{margin:0 16px;border-bottom:1px solid #dadccd}nav button{padding:10px 2px;background:none;font-size:13px;border-radius:0;border-bottom:3px solid transparent;color:#646e64}nav [aria-pressed=true]{border-color:#266747;color:#1b543a}
main{padding:18px}article{background:#173f31;color:#fffdf5;border-radius:20px;padding:20px;position:relative;overflow:hidden}article:before{content:'';position:absolute;width:170px;height:170px;right:-62px;top:-92px;background:repeating-radial-gradient(ellipse at center,transparent 0 7px,#a2ca933d 8px 9px);transform:skew(-22deg);pointer-events:none}
article h2{font:normal 28px/1.1 Georgia;margin:13px 0 9px;max-width:82%}article button{background:#d6eca8;color:#173f31;margin-top:16px;font-size:14px}small{font-size:12px;color:#657264;display:block}article small{color:#d6eca8;font-weight:700;letter-spacing:1px;font-size:11px}article p{font-size:14px;color:#e1e9dc}
details,.row,.box{padding:13px;background:#fffcf5;border:1px solid #e3e2d6;border-radius:15px;margin-bottom:8px;overflow-wrap:anywhere}summary{cursor:pointer;font-weight:650;list-style:none}summary:after{content:'+';float:right}details[open]>summary:after{content:'−'}summary small{font-weight:500}details p,.box p{margin:10px 0}details button,.action{background:#255a41;color:white;font-size:13px;display:inline-block;margin:4px 6px 4px 0;padding:10px 14px;border-radius:22px}
textarea,input{width:100%;border:1px solid #ccd3c2;border-radius:10px;background:white;padding:10px;font-size:16px;margin:6px 0}textarea{min-height:100px}progress{accent-color:#377753;width:100%;height:10px} .tag{font-size:12px;color:#376143}.row{display:flex;justify-content:space-between;align-items:center}.grow{flex:1}#msg{color:#a5361c;padding:0 15px}
@media(max-width:520px){dialog{height:100dvh;max-height:100dvh;border-radius:0}nav{margin:0 12px}nav button{font-size:12px}main{padding:16px}}
</style><dialog aria-label="AI Learning"><header><h1>AI Learning</h1><button aria-label="Fermer">×</button></header><nav></nav><div role="status" id="msg"></div><main></main></dialog>`
const el=s=>root.querySelector(s),d=el('dialog'),m=el('main'),tabs=['Parcours','Skills','Automatismes','Journal']
let data,k,tab=0
el('header button').onclick=()=>d.close()
function save(next){
 try{localStorage.setItem(k,JSON.stringify(next));data=next;el('#msg').textContent='';return true}
 catch{el('#msg').textContent='Stockage indisponible. Copie ta note avant de fermer.';return false}
}
function draw(i){
 tab=i
 el('nav').innerHTML=tabs.map((t,j)=>'<button aria-pressed="'+(i===j)+'">'+t+'</button>').join('')
 el('nav').querySelectorAll('button').forEach((b,j)=>b.onclick=()=>draw(j))
 d.scrollTop=0
 if(i===0){
 const done=new Set(data.map(x=>x.id)),n=lessons.findIndex((_,j)=>!done.has(j)),l=lessons[n]
 m.innerHTML=`<article><small>${l?'PROCHAIN EXERCICE · '+l[2].toUpperCase():'PARCOURS TERMINÉ'}</small><h2>${l?l[1]:'Bravo, six essais réalisés'}</h2><p>${l?['Configure un Gem qui te fait pratiquer sur tes propres applications.','Prépare une demande ciblée avec le crayon.','Teste une relecture sur VoxFlow.','Compare deux solutions sur une recette.','Dessine une connexion sécurisée.','Contrôle un ajout au calendrier.'][n]:'Reprends un exercice et compare tes résultats.'}</p><button>${l?'Commencer  →':'Revoir mes essais'}</button></article>
 <div class="line"><h2>Ma progression</h2><b>${done.size} / ${lessons.length}</b></div><progress max="6" value="${done.size}"></progress><small>Exercices validés sur cet appareil</small><h2>Ateliers pratiques</h2>`+
 lessons.map(([a,b,c,t,p,u],j)=>`<details><summary><small>${done.has(j)?'✓ Validé · ':''}${a} · ${c}</small>${b}</summary><p>${t}</p><textarea aria-label="Consigne">${p}</textarea><button class="copy">Copier</button>${u?'<a class="action" target="_blank" rel="noreferrer" href="'+u+'">Ouvrir '+a+' ↗</a>':''}<p>Qu’as-tu appris ou vérifié ?</p><textarea aria-label="Résultat" placeholder="Mon résultat, ma prochaine amélioration…"></textarea><button class="ok">Valider mon essai</button></details>`).join('')
 m.insertAdjacentHTML('beforeend',`<h2>Repères de tes projets</h2>
 <details><summary>Dashboard · économiser les tokens</summary><p>Pars du crayon sur la page concernée. Indique le geste, le résultat attendu et ce qui doit rester intact. Vérifie le dernier commit avant de retoucher un fichier partagé entre IA.</p></details>
 <details><summary>VoxFlow · isoler le problème</summary><p>Teste séparément la transcription, la traduction et la synchronisation. Si seul le mot souligné arrive en retard, relève le moment exact avant de changer de modèle.</p></details>
 <details><summary>Recettes · comprendre le stockage</summary><p>Modifier le code sur GitHub ne remplit pas le carnet local du téléphone. Prévois un aperçu des données importées et un enregistrement explicite.</p></details>
 <details><summary>Household · confirmer une action</summary><p>Sépare le brouillon proposé par Gemini de l’écriture dans Agenda. Vérifie le calendrier cible et l’heure, puis contrôle le résultat après confirmation.</p></details>
 <details><summary>Olympe · limiter les rendus</summary><p>Valide un portrait et son emblème à la taille réelle avant de produire une série complète. Compare les variantes avec le même cadrage.</p></details>`)
 m.querySelector('article button').onclick=()=>{if(!l)return draw(3);let v=m.querySelectorAll('details')[n];v.open=true;v.scrollIntoView({block:'start'})}
 m.querySelectorAll('details:has(.ok)').forEach((v,j)=>{
 const [p,r]=v.querySelectorAll('textarea')
 v.querySelector('.copy').onclick=async e=>{const b=e.target;try{await navigator.clipboard.writeText(p.value);b.textContent='Copié ✓'}catch{p.focus();p.select();b.textContent='Copie manuelle'}}
 v.querySelector('.ok').onclick=()=>{if(!r.value.trim()){r.focus();return}if(save([{id:j,note:r.value.trim(),at:Date.now()},...data]))draw(0)}
 })
 }else if(i===1){
 m.innerHTML='<input type="search" placeholder="Chercher un outil, une app…" aria-label="Rechercher"><h2>Répertoire · sélection</h2>'+skills.map(([a,b,c])=>'<details><summary><small>'+a+'</small>'+b+'</summary><p>'+c+'</p></details>').join('')
 el('input').oninput=e=>m.querySelectorAll('details').forEach(v=>v.hidden=!v.textContent.toLowerCase().includes(e.target.value.toLowerCase()))
 }else if(i===2){
 m.innerHTML='<h2>Automatismes et assistants</h2><p>État repris du Dashboard. Un lien seul ne confirme aucune exécution.</p><br><div id="live"></div><h2>À essayer ensuite</h2><div class="box">Après chaque modification de Linge, lancer un test mobile avant de publier. Voir Playwright dans Skills.</div>'
 live()
 }else{
 m.innerHTML='<h2>Mes apprentissages</h2><form><textarea required aria-label="Note libre" placeholder="Une astuce, une erreur, un progrès…"></textarea><button>Ajouter au journal</button></form><p><small>Notes locales sur cet appareil · sans synchronisation</small></p><br><div id="notes"></div><h2>Activité des IA</h2><div id="live"></div>'
 el('form').onsubmit=e=>{e.preventDefault();const note=el('textarea').value.trim();if(note&&save([{note,at:Date.now()},...data]))draw(3)}
 data.forEach((x,j)=>{const v=document.createElement('div');v.className='box';v.innerHTML='<small></small><p></p><button>Supprimer</button>';v.firstChild.textContent=new Date(x.at).toLocaleDateString('fr-CH')+' · '+(lessons[x.id]?.[1]||'Note');v.children[1].textContent=x.note;v.lastChild.onclick=()=>{if(confirm('Supprimer cette entrée et recalculer la progression ?')&&save(data.filter((_,z)=>z!==j)))draw(3)};el('#notes').append(v)})
 live()
 }
}
function live(){
 if(tab<2)return
 const src=document.getElementById(tab===2?'jobs':'activity'),dest=el('#live')
 dest.replaceChildren(...Array.from(src.children,x=>x.cloneNode(true)))
 if(!dest.children.length)dest.textContent='Aucune donnée disponible pour le moment.'
}
const obs=new MutationObserver(live)
d.onclose=()=>obs.disconnect()
document.getElementById('learnOpen').onclick=e=>{
 e.preventDefault()
 if(!accountId){alert('Connecte-toi au Dashboard pour accéder au parcours.');return}
 k='learning-v1:'+accountId
 try{data=JSON.parse(localStorage.getItem(k)||'[]');if(!Array.isArray(data))throw Error()}catch{alert('Notes locales inaccessibles.');return}
 draw(0);d.showModal()
 for(const id of ['jobs','activity'])obs.observe(document.getElementById(id),{childList:true,subtree:true,characterData:true})
}
})()
