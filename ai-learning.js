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
.comparison article h2{margin:0 0 9px}
.compare-brief{margin-top:14px}.comparison label{display:block;font-weight:650;font-size:13px}
.comparison input,.comparison textarea,.comparison select{font-weight:400}
.comparison textarea{min-height:86px}.providers summary{position:relative;padding-right:20px}.providers summary:after{position:absolute;right:0;top:50%;transform:translateY(-50%);float:none}.comparison select{display:block;width:100%;font-size:16px;padding:8px;margin:6px 0 10px;border:1px solid #ccd3c2;border-radius:10px;background:white}
.metrics{display:grid;grid-template-columns:1fr 1fr;gap:8px}.metrics label{min-width:0}
.compare-entry{display:block;text-align:left;width:100%;border-radius:12px;margin-bottom:8px}
.compare-status{margin-top:8px}.compare-verdict{margin-top:16px}
</style><dialog aria-label="AI Learning"><header><h1>AI Learning</h1><button aria-label="Fermer">×</button></header><nav></nav><div role="status" id="msg"></div><main></main></dialog>`
const el=s=>root.querySelector(s),d=el('dialog'),m=el('main'),tabs=['Parcours','Skills','Automatismes','Journal','Comparer']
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
 const done=new Set(data.map(x=>x.id).filter(id=>Number.isInteger(id)&&id>=0&&id<lessons.length)),n=lessons.findIndex((_,j)=>!done.has(j)),l=lessons[n]
 m.innerHTML=`<article><small>${l?'PROCHAIN EXERCICE · '+l[2].toUpperCase():'PARCOURS TERMINÉ'}</small><h2>${l?l[1]:'Bravo, six essais réalisés'}</h2><p>${l?['Configure un Gem qui te fait pratiquer sur tes propres applications.','Prépare une demande ciblée avec le crayon.','Teste une relecture sur VoxFlow.','Compare deux solutions sur une recette.','Dessine une connexion sécurisée.','Contrôle un ajout au calendrier.'][n]:'Reprends un exercice et compare tes résultats.'}</p><button>${l?'Commencer  →':'Revoir mes essais'}</button></article>
 <div class="line"><h2>Ma progression</h2><b>${done.size} / ${lessons.length}</b></div><progress max="6" value="${done.size}"></progress><small>Exercices validés sur cet appareil</small><h2>Ateliers pratiques</h2>`+
 lessons.map(([a,b,c,t,p,u],j)=>`<details><summary><small>${done.has(j)?'✓ Validé · ':''}${a} · ${c}</small>${b}</summary><p>${t}</p><textarea aria-label="Consigne">${p}</textarea><button class="copy">Copier</button>${u?'<a class="action" target="_blank" rel="noreferrer" href="'+u+'">Ouvrir '+a+' ↗</a>':''}<p>Qu’as-tu appris ou vérifié ?</p><textarea aria-label="Résultat" placeholder="Mon résultat, ma prochaine amélioration…"></textarea><button class="ok">Valider mon essai</button></details>`).join('')
 m.insertAdjacentHTML('beforeend',`<h2>Repères de tes projets</h2>
 <details><summary>Dashboard · économiser les tokens</summary><p>Pars du crayon sur la page concernée. Indique le geste, le résultat attendu et ce qui doit rester intact. Vérifie le dernier commit avant de retoucher un fichier partagé entre IA.</p></details>
 <details><summary>VoxFlow · isoler le problème</summary><p>Teste séparément la transcription, la traduction et la synchronisation. Si seul le mot souligné arrive en retard, relève le moment exact avant de changer de modèle.</p></details>
 <details><summary>Recettes · comprendre le stockage</summary><p>Modifier le code sur GitHub ne remplit pas le carnet local du téléphone. Prévois un aperçu des données importées et un enregistrement explicite.</p></details>
 <details><summary>Household · confirmer une action</summary><p>Sépare le brouillon proposé par Gemini de l’écriture dans Agenda. Vérifie le calendrier cible et l’heure, puis contrôle le résultat après confirmation.</p></details>
 <details><summary>Olympe · limiter les rendus</summary><p>Valide un portrait et son emblème à la taille réelle avant de produire une série complète. Compare les variantes avec le même cadrage.</p></details>`)
 const compareLesson=m.querySelectorAll('details:has(.ok)')[3]
 compareLesson.querySelector('.copy').insertAdjacentHTML('afterend','<button type="button" class="open-comparison">Ouvrir le comparateur</button>')
 compareLesson.querySelector('.open-comparison').onclick=()=>draw(4)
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
 }else if(i===4){
 showComparison()
 }else{
 m.innerHTML='<h2>Mes apprentissages</h2><form><textarea required aria-label="Note libre" placeholder="Une astuce, une erreur, un progrès…"></textarea><button>Ajouter au journal</button></form><p><small>Notes locales sur cet appareil · sans synchronisation</small></p><br><div id="notes"></div><h2>Activité des IA</h2><div id="live"></div>'
 el('form').onsubmit=e=>{e.preventDefault();const note=el('textarea').value.trim();if(note&&save([{note,at:Date.now()},...data]))draw(3)}
 data.forEach((x,j)=>{const v=document.createElement('div');v.className='box';v.innerHTML='<small></small><p></p><button>Supprimer</button>';v.firstChild.textContent=new Date(x.at).toLocaleDateString('fr-CH')+' · '+(lessons[x.id]?.[1]||'Note');v.children[1].textContent=x.note;v.lastChild.onclick=()=>{if(confirm('Supprimer cette entrée et recalculer la progression ?')&&save(data.filter((_,z)=>z!==j)))draw(3)};el('#notes').append(v)})
 live()
 }
}
const providers = [
  ['ChatGPT', 'https://chatgpt.com/'],
  ['Claude', 'https://claude.ai/new'],
  ['Gemini', 'https://gemini.google.com/']
];
let comparisons = [], comparisonDraft = null;

function showComparison() {
  if (!comparisonDraft) comparisonDraft = newComparison();
  const draft = comparisonDraft;
  m.innerHTML = `
  <div class="comparison">
    <article><h2>Comparateur IA</h2><p>Teste le même brief sur ChatGPT, Claude et Gemini. Garde le verdict pour la prochaine tâche similaire.</p></article>
    <form>
      <div class="box compare-brief">
        <label>Tâche<input name="task" maxlength="120" required placeholder="Ex. Relire un diff VoxFlow"></label>
        <label>Brief commun<textarea name="brief" required placeholder="Objectif, contraintes et test attendu…"></textarea></label>
        <button type="button" id="copy-brief">Copier le brief</button>
      </div>
      <h2>Résultats</h2>
      <div class="providers">${providers.map(([name, url]) => `
        <details data-provider="${name}">
          <summary>${name}<small></small></summary>
          <a class="action" href="${url}" target="_blank" rel="noreferrer">Ouvrir ${name} ↗</a>
          <label>Modèle et réglage<input data-field="model" placeholder="Ex. modèle et niveau utilisés"></label>
          <label>Qualité<select data-field="quality">
            <option value="">Non évaluée</option><option value="1">1 / 5 · inutilisable</option>
            <option value="2">2 / 5 · refonte nécessaire</option><option value="3">3 / 5 · à corriger</option>
            <option value="4">4 / 5 · retouches mineures</option><option value="5">5 / 5 · validé au test</option>
          </select></label>
          <div class="metrics">
            <label>Correction (min)<input data-field="minutes" type="number" min="0" step="any" inputmode="decimal" placeholder="Inconnu"></label>
            <label>Coût réel (CHF)<input data-field="cost" type="number" min="0" step="any" inputmode="decimal" placeholder="Inconnu"></label>
          </div>
          <label>Résultat ou observation<textarea data-field="note" placeholder="Ce qui a marché, ce qui a dû être corrigé…"></textarea></label>
        </details>`).join('')}</div>
      <div class="box compare-verdict">
        <label>Mon verdict<select name="winner"><option value="">Pas encore de verdict</option>
          ${providers.map(([name]) => '<option>'+name+'</option>').join('')}<option>Égalité</option>
        </select></label>
        <label>Pourquoi ?<textarea name="reason" placeholder="Ex. Le défaut a été détecté et confirmé par le test."></textarea></label>
        <button class="action" type="submit">Enregistrer l’essai</button>
        <button type="button" id="compare-new">Nouvel essai</button>
      </div>
      <small class="compare-status" role="status">Stockage sur cet appareil · saisie manuelle</small>
    </form>
    <h2>Essais enregistrés</h2><div id="compare-history"></div>
  </div>`;
  const form = m.querySelector('form');
  const status = m.querySelector('.compare-status');
  for (const name of ['task', 'brief', 'winner', 'reason']) {
    form.elements[name].value = draft[name];
    form.elements[name].addEventListener('input', e => { draft[name] = e.target.value; });
  }
  for (const card of m.querySelectorAll('[data-provider]')) {
    const result = draft.results[card.dataset.provider];
    const metricText = () => [
      result.quality && result.quality + ' / 5',
      result.minutes !== '' && result.minutes + ' min',
      result.cost !== '' && result.cost + ' CHF'
    ].filter(Boolean).join(' · ');
    const refresh = () => {
      card.querySelector('small').textContent = metricText() || (result.note ? 'Observation saisie' : 'À évaluer');
    };
    for (const field of card.querySelectorAll('[data-field]')) {
      const key = field.dataset.field;
      field.value = result[key];
      field.addEventListener('input', () => { result[key] = field.value; refresh(); });
    }
    refresh();
  }
  m.querySelector('#copy-brief').onclick = async () => {
    if (!draft.brief.trim()) return form.elements.brief.focus();
    try {
      await navigator.clipboard.writeText(draft.brief);
      status.textContent = 'Brief copié.';
    } catch {
      form.elements.brief.focus();
      form.elements.brief.select();
      status.textContent = 'Brief sélectionné. Utilise la commande Copier.';
    }
  };
  m.querySelector('#compare-new').onclick = () => {
    if (!canLeaveComparison()) return;
    comparisonDraft = newComparison();
    showComparison();
  };
  form.onsubmit = event => {
    event.preventDefault();
    if (!draft.task.trim() || !draft.brief.trim()) {
      status.textContent = 'Indique une tâche et un brief.';
      return;
    }
    const tested = name => {
      const { quality, minutes, cost, note } = draft.results[name];
      return Boolean(quality || minutes !== '' || cost !== '' || note.trim());
    };
    if (draft.winner && (providers.filter(([name]) => tested(name)).length < 2 ||
        (draft.winner !== 'Égalité' && !tested(draft.winner)))) {
      status.textContent = 'Évalue au moins deux IA, dont celle que tu as choisie.';
      return;
    }
    const entry = { ...draft, id: draft.id || crypto.randomUUID(), at: Date.now() };
    const next = [entry, ...comparisons.filter(item => item.id !== entry.id)];
    try {
      localStorage.setItem(k + ':comparisons', JSON.stringify(next));
      comparisons = next;
      comparisonDraft = structuredClone(entry);
      showComparison();
      m.querySelector('.compare-status').textContent = 'Essai enregistré sur cet appareil.';
    } catch {
      status.textContent = 'Stockage indisponible. Le formulaire conserve ta saisie.';
    }
  };
  const history = m.querySelector('#compare-history');
  if (!comparisons.length) history.textContent = 'Aucun essai pour le moment.';
  for (const entry of comparisons) {
    const button = document.createElement('button');
    button.className = 'compare-entry';
    button.textContent = entry.task + ' · ' + (entry.winner || 'En cours');
    button.title = new Date(entry.at).toLocaleString('fr-CH');
    button.onclick = () => {
      if (!canLeaveComparison()) return;
      comparisonDraft = structuredClone(entry);
      showComparison();
      m.querySelector('input[name="task"]').focus();
    };
    history.append(button);
  }
}

function newComparison() {
  return {
    id: '', task: '', brief: '', winner: '', reason: '',
    results: Object.fromEntries(providers.map(([name]) => [name, {
      model: '', quality: '', minutes: '', cost: '', note: ''
    }]))
  };
}

function canLeaveComparison() {
  const saved = comparisons.find(entry => entry.id === comparisonDraft.id) || newComparison();
  return JSON.stringify(saved) === JSON.stringify(comparisonDraft) ||
    confirm('Quitter cet essai et perdre les modifications en cours ?');
}

function live(){
 if(tab!==2&&tab!==3)return
 const src=document.getElementById(tab===2?'jobs':'activity'),dest=el('#live')
 dest.replaceChildren(...Array.from(src.children,x=>x.cloneNode(true)))
 if(!dest.children.length)dest.textContent='Aucune donnée disponible pour le moment.'
}
const obs=new MutationObserver(live)
d.onclose=()=>obs.disconnect()
document.getElementById('learnOpen').onclick=e=>{
 e.preventDefault()
 if(!accountId){alert('Connecte-toi au Dashboard pour accéder au parcours.');return}
 const nextKey='learning-v1:'+accountId
 if(k!==nextKey){
   comparisonDraft=null
   try{
     comparisons=JSON.parse(localStorage.getItem(nextKey+':comparisons')||'[]')
     if(!Array.isArray(comparisons)) comparisons=[]
   }catch{comparisons=[]}
 }
 k=nextKey
 try{data=JSON.parse(localStorage.getItem(k)||'[]');if(!Array.isArray(data))throw Error()}catch{alert('Notes locales inaccessibles.');return}
 draw(0);d.showModal()
 for(const id of ['jobs','activity'])obs.observe(document.getElementById(id),{childList:true,subtree:true,characterData:true})
}
})()
