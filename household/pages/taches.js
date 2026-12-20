// Household · page Tâches
// Chargé avant le script principal de index.html : ces fonctions utilisent
// ses variables (S, $, esc…) au moment où elles sont appelées.

function taches() {
  let body = '';
  if (TSEG === 'avenir') {
    const list = TASKS.filter(t => !t.done && !t.rec).sort((a, b) => (a.due || '9') < (b.due || '9') ? -1 : 1), groups = {};
    list.forEach(t => { const k = !t.due ? 'Sans date' : t.due < T0 ? 'En retard' : t.due === T0 ? 'Aujourd’hui' : t.due === addD(T0, 1) ? 'Demain' : longDate(t.due); (groups[k] = groups[k] || []).push(t); });
    body = Object.keys(groups).length ? Object.entries(groups).map(([k, v]) => `<div class="sect"><b>${k}</b><span>${v.length}</span></div><div class="card">${v.map(t => taskRow(t)).join('')}</div>`).join('') : '<div class="card"><div class="empty">Aucune tâche ponctuelle en attente.</div></div>';
  }
  if (TSEG === 'routine') {
    body = ['week'].map(r => { const v = TASKS.filter(t => t.rec === r && !t.done); return v.length ? `<div class="sect"><b>${REC[r]}</b><span>${v.length}</span></div><div class="card">${v.map(t => taskRow(t)).join('')}</div>` : ''; }).join('') || '<div class="card"><div class="empty">Aucune routine.</div></div>';
  }
  if (TSEG === 'fait') {
    const out = []; for (let i = 0; i < 14; i++) { const d = addD(T0, -i), v = doneOn(d); if (v.length) out.push(`<div class="sect"><b>${i === 0 ? 'Aujourd’hui' : i === 1 ? 'Hier' : longDate(d)}</b><span>${v.length}</span></div><div class="card">${v.map(t => taskRow(t, d)).join('')}</div>`); }
    body = out.join('') || '<div class="card"><div class="empty">Aucune tâche terminée ces 14 derniers jours.</div></div>';
  }
  $('v-taches').innerHTML = `<div class="seg" role="group" aria-label="Filtrer">${[['avenir','À faire'],['routine','Semaine'],['fait','Terminées']].map(s => `<button data-tseg="${s[0]}" aria-pressed="${TSEG === s[0]}">${s[1]}</button>`).join('')}</div>${body}
  `;
}

function toggleTask(id, day) {
  const t = TASKS.find(x => x.id === id); if (!t) return;
  const d = day || T0;
  if (t.rec) {
    t.hist = t.hist || [];
    if (t.hist.includes(d)) { t.hist = t.hist.filter(x => x !== d); if (t.due > d) t.due = d; }
    else { t.hist.push(d); t.hist = t.hist.slice(-60); if (!t.due || t.due <= d) t.due = nextDue(t, d); }
  } else { t.done = !t.done; t.doneAt = t.done ? T0 : null; }
  JUST = id; render(); JUST = null; putT(t);
}

function editTask(t, isNew) {
  ED = Object.assign({id: uid(), t:'', cat:'maison', due:T0, rec:TAB==='taches'&&TSEG==='routine'?'week':'', prio:'', note:''}, t || {}); ED.isNew = !!isNew;
  openSheet(isNew ? 'Nouvelle tâche' : 'Modifier la tâche', `<label class="lbl" for="ft">Tâche</label><input class="fld" id="ft" value="${esc(ED.t)}" placeholder="Changer les draps">
  <label class="lbl" for="fd">Date</label><input class="fld" type="date" id="fd" value="${esc(ED.due || '')}">
  <div class="chips" style="margin-top:8px">${[['Aujourd’hui',T0],['Demain',addD(T0,1)],['Samedi',addD(monday(T0),5)],['Sans date','']].map(c => `<button class="chip" data-fd="${c[1]}">${c[0]}</button>`).join('')}</div>
  <label class="lbl">Répétition</label><div class="chips">${Object.entries(REC).map(([k, v]) => `<button class="chip" data-frec="${k}" aria-pressed="${ED.rec === k}">${v}</button>`).join('')}</div>
  <label class="lbl">Catégorie</label><div class="chips">${Object.entries(CATS).filter(c => c[0] !== 'projet').map(([k, v]) => `<button class="chip" data-fcat="${k}" aria-pressed="${ED.cat === k}">${icoSvg(v[1])}${v[0]}</button>`).join('')}</div>
  <label class="lbl">Qui est concerné ?</label><div class="chips">${[['D', FOYER.adulte1], ['J', FOYER.adulte2]].map(([k, n]) => `<button class="chip" data-fwho="${k}" aria-pressed="${(ED.who || '').includes(k)}">${esc(n)}</button>`).join('')}</div>
  <label class="lbl">Priorité</label><div class="chips"><button class="chip" data-fprio="" aria-pressed="${ED.prio !== 'h'}">Normal</button><button class="chip" data-fprio="h" aria-pressed="${ED.prio === 'h'}">Important</button></div>
  <div class="acts"><button class="btn acc" data-fsave>Enregistrer</button></div>
  ${isNew ? '' : `<div class="acts"><button class="btn out" data-fmove="1">Reporter à demain</button><button class="btn danger" data-fdel data-hold data-hold-text="Supprimer">Supprimer</button></div>`}`);
  setTimeout(() => { const f = $('ft'); if (f && isNew) f.focus(); }, 50);
}

function buildTasks() {
  const open = TASKS.filter(t => !t.done), one = open.filter(t => !t.rec && t.prio !== 'h').sort((a, b) => (a.due || '9') < (b.due || '9') ? -1 : 1);
  const imp = open.filter(t => !t.rec && t.prio === 'h').sort((a, b) => (a.due || '9') < (b.due || '9') ? -1 : 1), rec = open.filter(t => t.rec);
  const recent = TASKS.filter(t => t.done && t.doneAt && t.doneAt >= addD(T0, -14)).sort((a, b) => a.doneAt < b.doneAt ? 1 : -1);
  return ['---', 'type: note', 'statut: en cours', 'créé: 2026-11-24', `maj: ${T0}`, 'domaine: "[[Household]]"', 'source: appli', 'tags: [household, taches-maison]', '---', '', '# Tâches maison', '',
    `Écrite par l'appli [Household](${APP_URL}) : coche et ajoute tes tâches dans l'appli, cette note se met à jour toute seule. Le tableau de bord [[Household]] l'affiche (Aujourd'hui, Cette semaine, calendrier).`, '',
    '## Du jour', ...(one.length ? one.map(taskLine) : ['- (rien)']), '', ...(rec.length ? ['## Routine', ...rec.map(taskLine), ''] : []), '## À ne pas oublier', ...(imp.length ? imp.map(taskLine) : ['- (rien)']), '',
    '## Linge', '**À laver** (niveau du panier)', ...LG.map(x => { const n = Math.max(0, Math.min(4, +LINGE.lv[x.k] || 0)); return `- ${x.fr} : ${x.guest ? (LINGE.ready[x.k] === false ? 'à laver' : 'prêt') : ''}${x.bar ? '▰'.repeat(n) + '▱'.repeat(4 - n) + (n === 4 ? ' (plein)' : '') : ''}${LINGE.last[x.k] ? (x.bar || x.guest ? ' · ' : '') + 'dernier lavage ' + ddmm(LINGE.last[x.k]) + '.' + LINGE.last[x.k].slice(0, 4) : (x.bar || x.guest ? '' : 'à faire')}`; }), '',
    '**À étendre / en train de sécher**', ...(LINGE.loads.some(l => l.st === 'etendre') ? LINGE.loads.filter(l => l.st === 'etendre').map(l => `- [ ] ${lgFr(l.k)} (lavé le ${ddmm(l.w)})`) : ['- (rien)']), '',
    ...LINGE.loads.filter(l=>['laver','machine'].includes(l.st)).map(l=>`- [ ] ${lgFr(l.k)} · ${l.st==='machine'?'En machine':'À laver'}`),
    '**À sécher**', ...(LINGE.loads.some(l => l.st === 'secher') ? LINGE.loads.filter(l => l.st === 'secher').map(l => `- [ ] ${lgFr(l.k)} (lavé le ${ddmm(l.w)})`) : ['- (rien)']), '',
    '**À ranger**', ...(LINGE.loads.some(l => l.st === 'ranger') ? LINGE.loads.filter(l => l.st === 'ranger').map(l => `- [ ] ${lgFr(l.k)} (lavé le ${ddmm(l.w)})`) : ['- (rien)']), '',
    '## Fait ces 14 derniers jours', ...(recent.length ? recent.map(taskLine) : ['- (rien)']), '', '---', '[[Household]] · [[Index]]'].join('\n');
}
