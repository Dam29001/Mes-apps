/* Grammaire : toutes les fiches, les genres, les astuces. */
'use strict';
function pageGrammaire(id) {
  if (UN[id]) return fiche(UN[id]);
  const o = S.gram || 'fiches', c = courante();
  $('#vue').innerHTML = `<div class="page"><h1>Grammaire</h1><div class="onglets texte" role="tablist">${[['fiches', 'Fiches'], ['genres', 'der, die, das'], ['conseils', 'Astuces']].map(x => `<button role="tab" aria-selected="${x[0] === o}" data-a="gramOnglet:${x[0]}"><b>${x[1]}</b></button>`).join('')}</div>${o === 'fiches' ? NIVEAUX.map(n => `<h2 class="titre-l">${n}</h2><ul class="liste">${deNiveau(n).map(u => `<li><a href="#grammaire/${u.id}"><span><b>${u.g.t}</b><small lang="de">${esc(u.t)}</small></span>${u.id === c.id ? '<span class="ici-t">en cours</span>' : ic('droite')}</a></li>`).join('')}</ul>`).join('')
    : o === 'genres' ? `<p class="lead">Le genre se devine souvent à la fin du mot.</p>${['der', 'die', 'das'].map(g => `<section class="genre ${g}"><h2>${GENRES[g].t}</h2><ul>${GENRES[g].items.map(i => `<li>${ecouter(i[1])}<div><b>${esc(i[0])}</b><small lang="de">${esc(i[1])}</small></div></li>`).join('')}</ul></section>`).join('')}<div class="note">${ic('idee', 22)}<div><b>Mots composés</b><p>${COMPOSE}</p></div></div><button class="grand" data-a="articles">M’entraîner</button>`
    : `<ol class="conseils">${CONSEILS.map(x => `<li><h2>${esc(x[0])}</h2><p>${esc(x[1])}</p></li>`).join('')}</ol>`}</div>`;
}
function fiche(u) {
  $('#vue').innerHTML = `<div class="page"><a class="retour" href="#grammaire">${ic('gauche')}Grammaire</a><p class="sous">${u.lvl} · ${esc(u.fr)}</p><h1>${u.g.t}</h1><p class="intro">${u.g.intro}</p>${u.g.blocks.map(blocRegle).join('')}${notes(u.g)}<button class="grand" data-a="quizFiche:${u.id}">${u.g.quiz.length} questions pour vérifier</button><a class="second" href="#lecon/${u.id}">Ouvrir la leçon</a></div>`;
}
Object.assign(ACT, {
  gramOnglet(o) { S.gram = o; garder(); pageGrammaire(); },
  quizFiche(id) { const u = UN[id]; venu(); seance({titre: u.g.t, items: melange(u.g.quiz).map(q => choixQ(q)).concat(u.gap.map(x => ({k: 'gap', q: x[0], ok: x[1]}))), fin: r => { plein(tete(1, 1) + `<div class="corps fin"><div class="anneau${r.pct < 60 ? ' bof' : ''}"><b>${r.pct} %</b></div><h2 tabindex="-1">${r.juste} sur ${r.notes}</h2><p>${r.pct < 60 ? 'Relis la fiche, puis recommence' : 'La règle est là'}</p></div><footer class="pied"><button class="grand" data-a="fermer">Revenir à la fiche</button></footer>`, route); $('.fin h2').focus(); }}); quitter = route; }
});
