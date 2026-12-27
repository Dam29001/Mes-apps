/* Moteur des séances : une file d’écrans (cartes, règles, questions), correction immédiate, erreurs reposées à la fin. */
'use strict';
let E = null; // séance en cours
const NOTES = ['choix', 'gap', 'ordre', 'dictee', 'genre', 'paires', 'image'];

function seance(o) { // {titre, items, media, fin(resultat)}
  E = {titre: o.titre, file: o.items.slice(), i: 0, media: o.media || '', fin: o.fin, juste: 0, notes: 0, ratees: [], bis: o.bis !== false, neuf: true};
  ouvrirPlein(); ecran();
}
function ecran() {
  const q = E.file[E.i]; if (!q) { const f = E.fin, r = {juste: E.juste, notes: E.notes, pct: E.notes ? Math.round(E.juste / E.notes * 100) : 100, ratees: E.ratees}; taire(); return f(r); }
  E.etat = 'attente'; E.choix = null;
  const v = VUES[q.k](q), media = E.media && !E.neuf && $('#media'); E.neuf = false;
  const corps = `<div class="q" data-k="${q.k}">${v.html}</div>`;
  const pied = `<footer class="pied"><div class="verdict" hidden></div><button class="grand" data-a="valider" ${v.libre ? '' : 'disabled'}>${v.bouton || 'Vérifier'}</button></footer>`;
  if (media) { // garder le lecteur vivant entre deux questions
    $('.pt').outerHTML = tete(E.i, E.file.length, E.titre); $('.corps .q').outerHTML = corps; $('.pied').outerHTML = pied;
  } else plein(tete(E.i, E.file.length, E.titre) + `<div class="corps${E.media ? ' avec-media' : ''}">${E.media ? `<div id="media">${E.media}</div>` : ''}${corps}</div>` + pied, E.quit);
  if (v.apres) v.apres();
  const c = $('.corps'); if (!media) c.scrollTop = 0; else $('.corps .q').scrollIntoView({block: 'nearest'});
  const t = $('.q h2'); if (t) { t.tabIndex = -1; if (!$('.q input')) t.focus({preventScroll: true}); }
}
const pret = oui => { const b = $('.pied .grand'); if (b) b.disabled = !oui; };
const trou = q => esc(q).replace(/___/g, '<span class="trou"></span>');
const consigne = t => `<p class="consigne">${t}</p>`;

const VUES = {
  carte(q) {
    const [a, m, pl, fr, im] = q.w;
    return {libre: 1, bouton: 'Suivant', html: `<div class="carte">${img(im, 144)}<h2 class="mot">${mot(a, m)}</h2><p class="pl">${pl && pl !== '—' && pl !== '(pl.)' ? `<span lang="de">${esc(pl)}</span>` : '&nbsp;'}</p><p class="fr">${esc(fr)}</p>${ecouter((a ? a + ' ' : '') + m, 'Écouter le mot')}</div>`, apres: () => parler((a ? a + ' ' : '') + m, $('.carte .hp'))};
  },
  info: q => ({libre: 1, bouton: q.bouton || 'Compris', html: q.html}),
  choix(q) {
    q.o = q.o || melange(q.opts.map((t, i) => [t, i === 0]));
    return {html: consigne(q.c || 'Choisis la bonne réponse') + `<h2>${trou(q.q)}</h2>${q.dire ? `<button class="large" data-dire="${esc(q.dire)}">${ic('son')}Écouter</button>` : ''}<div class="opts">${q.o.map((x, i) => `<button class="opt" data-a="choisir:${i}" aria-pressed="false">${esc(x[0])}</button>`).join('')}</div>`, apres: () => q.dire && parler(q.dire)};
  },
  image(q) {
    q.o = q.o || melange([[q.w, true]].concat(q.autres.map(w => [w, false]))); const t = (q.w[0] ? q.w[0] + ' ' : '') + q.w[1];
    return {html: consigne('Écoute et touche la bonne image') + `<h2 class="mot">${mot(q.w[0], q.w[1])}</h2>${ecouter(t)}<div class="imgs">${q.o.map((x, i) => `<button class="opt im" data-a="choisir:${i}" aria-pressed="false" aria-label="${esc(x[0][3])}">${img(x[0][4], 88)}</button>`).join('')}</div>`, apres: () => parler(t, $('.q .hp'))};
  },
  genre(q) {
    q.o = [['der'], ['die'], ['das']].map(x => [x[0], x[0] === q.w[0]]);
    return {html: consigne('der, die ou das ?') + `<div class="carte petite">${img(q.w[4], 112)}<h2 class="mot"><span lang="de">${esc(q.w[1])}</span></h2><p class="fr">${esc(q.w[3])}</p></div><div class="trio">${q.o.map((x, i) => `<button class="opt ${x[0]}" data-a="choisir:${i}" aria-pressed="false">${x[0]}</button>`).join('')}</div>`};
  },
  gap(q) {
    return {html: consigne('Complète la phrase') + `<h2>${trou(q.q)}</h2>${champ('Ta réponse')}`, apres: () => $('#rep').focus({preventScroll: true})};
  },
  dictee(q) {
    return {html: consigne('Écris ce que tu entends') + `<h2 class="sr">Dictée</h2><div class="duo"><button class="large" data-dire="${esc(q.de)}">${ic('son')}Écouter</button><button class="large fin" data-a="lent">Plus lent</button></div>${champ('La phrase en allemand')}`, apres: () => { parler(q.de); $('#rep').focus({preventScroll: true}); }};
  },
  ordre(q) {
    const m = q.de.replace(/[.!?]$/, '').split(' '); q.m = q.m || melange(m.slice(1).map((t, i) => [t, i])); q.pose = []; q.un = m[0];
    return {html: consigne('Remets la phrase dans l’ordre') + `<h2>${esc(q.fr)}</h2><div class="ligne-mots" id="pose" lang="de" aria-live="polite"></div><div class="jetons" id="reste" lang="de"></div>`, apres: () => jetons(q)};
  },
  paires(q) {
    q.g = q.g || melange(q.l.map((x, i) => i)); q.d = q.d || melange(q.l.map((x, i) => i)); q.fait = 0; q.faux = 0; q.sel = null;
    return {bouton: 'Continuer', html: consigne('Relie chaque mot à sa traduction') + `<h2 class="sr">Paires</h2><div class="paires"><div>${q.g.map(i => `<button class="opt" data-a="paire:g:${i}" lang="de" aria-pressed="false">${esc(q.l[i][0])}</button>`).join('')}</div><div>${q.d.map(i => `<button class="opt" data-a="paire:d:${i}" aria-pressed="false">${esc(q.l[i][1])}</button>`).join('')}</div></div>`};
  }
};
const champ = lib => `<input id="rep" class="champ" type="text" lang="de" aria-label="${lib}" placeholder="${lib}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done"><div class="touches" aria-label="Lettres spéciales">${['ä', 'ö', 'ü', 'ß'].map(l => `<button data-a="lettre:${l}" lang="de">${l}</button>`).join('')}</div>`;
function jetons(q) {
  $('#pose').innerHTML = `<span class="fixe">${esc(q.un)}</span>` + q.pose.map((i, n) => `<button class="jeton" data-a="retirer:${n}">${esc(q.m[i][0])}</button>`).join('');
  $('#reste').innerHTML = q.m.map((x, i) => `<button class="jeton" data-a="poser:${i}" ${q.pose.includes(i) ? 'disabled' : ''}>${esc(x[0])}</button>`).join('');
  pret(q.pose.length === q.m.length);
}

Object.assign(ACT, {
  choisir(i) {
    if (E.etat !== 'attente') return; E.choix = +i;
    $$('.opt').forEach((b, n) => b.setAttribute('aria-pressed', n === E.choix)); const q = E.file[E.i];
    if (q.k === 'image' || q.k === 'genre' || q.direct) ACT.valider(); else pret(true);
  },
  lettre(l) { const c = $('#rep'); if (c.readOnly) return; const a = c.selectionStart, b = c.selectionEnd; c.value = c.value.slice(0, a) + l + c.value.slice(b); c.focus(); c.setSelectionRange(a + 1, a + 1); pret(true); },
  lent() { parler(E.file[E.i].de, null, .6); },
  poser(i) { if (E.etat !== 'attente') return; const q = E.file[E.i]; q.pose.push(+i); jetons(q); },
  retirer(n) { if (E.etat !== 'attente') return; const q = E.file[E.i]; q.pose.splice(+n, 1); jetons(q); },
  paire(r, b) {
    const q = E.file[E.i], [c, i] = r.split(':'); if (b.classList.contains('ok')) return;
    if (c === 'g') parler(q.l[i][0]);
    if (!q.sel || q.sel.c === c) { $$('.paires .opt').forEach(x => x.setAttribute('aria-pressed', x === b)); q.sel = {c, i, b}; return; }
    const juste = q.l[q.sel.i][0] === q.l[i][0] || q.l[q.sel.i][1] === q.l[i][1];
    [q.sel.b, b].forEach(x => { x.setAttribute('aria-pressed', false); x.classList.add(juste ? 'ok' : 'non'); if (!juste) setTimeout(() => x.classList.remove('non'), 500); });
    q.sel = null; if (juste) q.fait++; else q.faux++;
    if (q.fait === q.l.length) { E.etat = 'fini'; noter(q, q.faux < 2); pret(true); $('.pied .grand').focus(); }
  },
  valider() {
    const q = E.file[E.i]; if (!q) return;
    if (E.etat === 'fini' || !NOTES.includes(q.k)) { E.i++; return ecran(); }
    let juste = false, bonne = '', dit = '';
    if (q.o) {
      if (E.choix == null) return; juste = q.o[E.choix][1]; const n = q.o.findIndex(x => x[1]);
      $$('.opt').forEach((b, i) => { b.disabled = true; if (i === n) b.classList.add('ok'); else if (i === E.choix) b.classList.add('non'); });
      bonne = q.k === 'choix' ? q.o[n][0] : q.k === 'genre' ? `${q.w[0]} ${q.w[1]}` : q.w[3];
      if (q.k === 'genre') dit = `${q.w[0]} ${q.w[1]}`; else if (q.k === 'choix' && /___/.test(q.q)) dit = q.q.replace(/\s*\([^)]*\)/g, '').replace('___', bonne.replace(' … ', ' '));
      if (q.k === 'choix' && /[éèàçù«»]|\b(le|la|les|une?)\b/i.test(dit)) dit = '';
      if (/ … /.test(bonne)) dit = '';
    } else if (q.k === 'ordre') {
      const m = q.de.replace(/[.!?]$/, ''); juste = [q.un].concat(q.pose.map(i => q.m[i][0])).join(' ') === m; bonne = q.de; dit = q.de;
      $$('.jeton').forEach(b => { b.disabled = true; }); $('#pose').classList.add(juste ? 'ok' : 'non');
    } else {
      const c = $('#rep'); if (!c.value.trim()) return; c.readOnly = true; c.blur();
      const l = q.k === 'gap' ? q.ok.split('|') : [q.de]; juste = l.some(x => pareil(x, c.value)); bonne = l[0];
      dit = q.k === 'gap' ? (/→|=/.test(q.q) ? bonne : q.q.replace(/\s*\([^)]*\)/g, '').replace(' ___', (/^\w+$/.test(l[0]) && /\w___/.test(q.q) ? '' : ' ') + l[0]).replace('___', l[0])) : q.de;
      c.classList.add(juste ? 'ok' : 'non');
    }
    E.etat = 'fini'; noter(q, juste); const ex = q.ex || (q.k === 'dictee' ? q.fr : '');
    const v = $('.verdict'); v.hidden = false; v.className = 'verdict ' + (juste ? 'ok' : 'non');
    v.innerHTML = `${ic(juste ? 'check' : 'x', 22)}<div><b>${juste ? (q.bis ? 'Cette fois, c’est bon' : 'Juste') : 'Pas encore'}</b>${!juste && q.k !== 'image' ? `<p lang="de">${esc(bonne)}</p>` : ''}${ex ? `<p>${ex}</p>` : ''}</div>${dit ? ecouter(dit) : ''}`;
    dire((juste ? 'Juste. ' : 'Pas encore. Réponse : ' + bonne + '. ') + nu(ex));
    const g = $('.pied .grand'); g.textContent = 'Continuer'; g.disabled = false; g.focus({preventScroll: true});
    if (dit && q.k !== 'dictee') parler(dit, $('.verdict .hp'));
  }
});
function noter(q, juste) {
  if (q.note) q.note(juste);
  if (!q.bis) { E.notes++; if (juste) E.juste++; }
  if (!juste) { if (!q.bis) E.ratees.push(q); if (E.bis && !q.bis) { const r = {...q, bis: 1, note: null}; delete r.o; delete r.m; delete r.g; delete r.d; E.file.push(r); } }
}
document.addEventListener('input', e => { if (e.target.id === 'rep') pret(!!e.target.value.trim()); });
document.addEventListener('keydown', e => {
  if ($('#plein').hidden) return;
  if (e.key === 'Escape') { ACT.fermer(); return; }
  if (e.key === 'Enter' && e.target.id === 'rep') { e.preventDefault(); const g = $('.pied .grand'); if (g && !g.disabled) g.click(); return; }
  if (/^[1-4]$/.test(e.key) && e.target.id !== 'rep') { const b = $$('.opts .opt, .trio .opt, .imgs .opt')[e.key - 1]; if (b) b.click(); return; }
  if (e.key === 'Tab') { const f = $$('#plein button:not([disabled]), #plein input, #plein a, #plein iframe'); if (!f.length) return; const a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } }
});
