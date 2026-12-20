// Household · page Projets
// Chargé avant le script principal de index.html : ces fonctions utilisent
// ses variables (S, $, esc…) au moment où elles sont appelées.

function projets() {
  $('v-projets').innerHTML = PROJ.map(p => { const done = p.steps.filter(s => s.d).length, n = p.steps.find(s => !s.d), open = OPENP === p.id;
    return `<div class="proj"><div class="ph" data-openp="${p.id}"><span class="pico">${icoSvg(p.ico)}</span><span class="t"><h3>${esc(p.name || p.title)}</h3><span class="d">${done}/${p.steps.length} étapes · priorité ${esc(({haute:'haute', moyenne:'moyenne', basse:'basse'})[p.prio] || p.prio) }${done === p.steps.length ? ' · terminé ✓' : ''}</span></span></div>
    <div class="steps">${p.steps.map(s => `<i class="${s.d ? 'on' : ''}"></i>`).join('')}</div>
    ${n ? `<div class="pnext">Prochaine étape <b>${esc(n.t)}</b></div>` : '<div class="pnext"><b>Projet terminé</b></div>'}
    ${open ? `<div class="pbody ${OPENED ? 'fx-open' : ''}"><p class="note" style="margin:8px 0">Objectif · ${esc(p.goal)}</p>${p.steps.map((s, i) => `<div class="row ${s.d ? 'done' : ''}"><button class="ck" data-step="${p.id}|${i}" aria-label="${s.d ? 'Décocher' : 'Cocher'} step">${s.d ? '✓' : ''}</button><span class="t"><span class="h">${esc(s.t)}</span></span><button class="icon-btn" data-delstep="${p.id}|${i}" aria-label="Delete step"><svg class="ic s" viewBox="0 0 24 24"><path d="M6 19a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V7H6zM19 4h-3.5l-1-1h-5l-1 1H5v2h14z"/></svg></button></div>`).join('')}
    <div class="addrow"><input id="ns-${p.id}" placeholder="Nouvelle étape…" aria-label="Nouvelle étape"><button class="btn acc sm" data-addstep="${p.id}">Ajouter</button></div>
    <div class="lbl">Journal et décisions</div>${(p.log || []).map(l => `<div class="note" style="margin:4px 0">${ddmm(l[0])} · ${esc(l[1])}</div>`).join('') || '<div class="note" style="margin:4px 0">Pas encore de note.</div>'}
    <div class="addrow"><input id="nl-${p.id}" placeholder="Ajouter une note…" aria-label="Log note"><button class="btn sm" data-addlog="${p.id}">Enregistrer</button></div>
    <div class="acts"><button class="btn out sm" data-ptask="${p.id}">+ Tâche liée au projet</button><button class="btn danger sm" data-delp="${p.id}" data-hold data-hold-text="Supprimer le projet">Supprimer le projet</button></div></div>` : ''}</div>`; }).join('')
  + `<button class="btn acc block" data-newp style="margin-top:12px">+ Nouveau projet</button>`;
}

function newProject() {
  openSheet('Nouveau projet', `<label class="lbl" for="pt">Nom du projet</label><input class="fld" id="pt" placeholder="Réaménager la chambre">
  <label class="lbl" for="pg">Objectif</label><input class="fld" id="pg" placeholder="Une chambre bien rangée">
  <label class="lbl" for="ps">Étapes, une par ligne</label><textarea class="fld" id="ps" placeholder="Vider l’armoire&#10;Trier les vêtements&#10;…"></textarea>
  <label class="lbl">Priorité</label><div class="chips">${[['haute','haute'],['moyenne','moyenne'],['basse','basse']].map(([p, l]) => `<button class="chip" data-pprio="${p}" aria-pressed="${p === 'moyenne'}">${l}</button>`).join('')}</div>
  <div class="acts"><button class="btn acc" data-psave>Créer le projet</button></div>`);
}

function buildProject(p) {
  const done = p.steps.filter(s => s.d).length, n = p.steps.find(s => !s.d);
  const statut = done === p.steps.length && p.steps.length ? 'terminé' : done ? 'en cours' : 'à planifier';
  const last = (p.log || []).length ? p.log[p.log.length - 1] : null;
  return ['---', 'type: projet', 'domaine: "[[Household]]"', 'source: appli', `statut: ${statut}`, `priorité: ${p.prio}`, `prochaine: ${n ? n.t.replace(/:/g, ' ') : '—'}`, `créé: ${p.created}`, `maj: ${T0}`, `tags: [${(p.tags || ['projet']).join(', ')}]`, '---', '',
    `# ${p.em || '📦'} ${p.name || p.title}`, '', `🎯 **Objectif** · ${p.goal}`, '', '## 🔁 Reprise', `- **Où j'en suis** · ${done}/${p.steps.length} étapes faites`, `- **Dernière décision** · ${last ? ddmm(last[0]) + ' : ' + last[1] : '—'}`, `- **Prochaine action** · ${n ? n.t : 'projet terminé'}`, '', `Suivi dans l'appli [Household](${APP_URL}) : coche les étapes là-bas, cette note se met à jour toute seule.`, '', '## Étapes',
    ...p.steps.map(s => `- [${s.d ? 'x' : ' '}] ${s.t}`), '', '## Journal et décisions', ...((p.log || []).length ? p.log.map(l => `- ${ddmm(l[0])} : ${l[1]}`) : ['- ']), '', '---', '[[Projets]] · [[Household]] · [[Accueil]]'].join('\n');
}
