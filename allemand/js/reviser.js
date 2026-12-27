/* Réviser : cartes espacées dans le temps, jeu des articles, mots personnels. */
'use strict';
const PAUSES = [0, 1, 3, 7, 16, 35, 80], NEUFS = 10;
const cleMot = w => (w[0] ? w[0] + ' ' : '') + w[1];
const appris = () => LECONS.filter(u => vu(u.id).mots).flatMap(u => u.v).concat(S.mots.map(m => [m[0], m[1], m[2], m[3], ''])).filter((w, i, l) => l.findIndex(x => cleMot(x) === cleMot(w)) === i);
function cartesDues() {
  const j = jour(); if (S.neuf.j !== j) S.neuf = {j, n: 0};
  const l = appris(), vieux = l.filter(w => S.cartes[cleMot(w)] && S.cartes[cleMot(w)].d <= j), neufs = l.filter(w => !S.cartes[cleMot(w)]).slice(0, Math.max(0, NEUFS - S.neuf.n));
  return {vieux, neufs, total: vieux.length + neufs.length, tous: l.length};
}
const rangerCarte = (w, note) => { const k = cleMot(w), c = S.cartes[k] || {b: 0}; if (!S.cartes[k]) S.neuf.n++; const b = Math.min(PAUSES.length - 1, note === 0 ? 0 : c.b + note); S.cartes[k] = {b, d: plus(jour(), PAUSES[b])}; venu(); garder(); };
let C = null;
function carteSuivante() {
  const w = C.file[C.i];
  if (!w) { plein(tete(1, 1) + `<div class="corps fin"><div class="anneau"><b>${C.n}</b></div><h2 tabindex="-1">Révision terminée</h2><p>${C.su} ${C.su > 1 ? 'sues' : 'sue'} du premier coup</p></div><footer class="pied"><button class="grand" data-a="fermer">Terminer</button></footer>`, route); $('.fin h2').focus(); return; }
  C.sens = !w.vers && (S.cartes[cleMot(w)] || {b: 0}).b % 2 === 0; C.vu = false;
  plein(tete(C.i, C.file.length, 'Révision') + `<div class="corps"><button class="flash" data-a="retourner">${w[4] ? img(w[4], 128) : ''}<span class="mot">${C.sens ? mot('', w[1]) : esc(w[3])}</span><small>${C.sens ? 'Que veut dire ce mot ?' : 'Comment dit-on en allemand ?'}</small></button></div><footer class="pied"><button class="grand" data-a="retourner">Voir la réponse</button></footer>`, route);
  if (C.sens) parler(w[1]);
}
Object.assign(ACT, {
  reviser() { const d = cartesDues(); C = {file: melange(d.vieux).concat(d.neufs), i: 0, n: d.total, su: 0, rate: new Set()}; if (!C.n) return; ouvrirPlein(); carteSuivante(); },
  retourner() {
    if (C.vu) return; C.vu = true; const w = C.file[C.i];
    $('.flash').innerHTML = `${w[4] ? img(w[4], 128) : ''}<span class="mot">${mot(w[0], w[1])}</span><small>${w[2] && w[2] !== '—' ? esc(w[2]) + ' · ' : ''}${esc(w[3])}</small>`; $('.flash').classList.add('vu');
    $('.pied').innerHTML = `<div class="notes3"><button data-a="noteCarte:0"><b>Pas su</b><small>tout de suite</small></button><button data-a="noteCarte:1"><b>Su</b><small>${delai(w, 1)}</small></button><button data-a="noteCarte:2"><b>Facile</b><small>${delai(w, 2)}</small></button></div>`;
    parler(cleMot(w)); $('.notes3 button:nth-child(2)').focus({preventScroll: true});
  },
  noteCarte(n) { n = +n; const w = C.file[C.i], k = cleMot(w); if (n && !C.rate.has(k)) C.su++; if (!n) { C.rate.add(k); C.file.push(w); } rangerCarte(w, C.rate.has(k) && n ? 1 : n); C.i++; carteSuivante(); },
  articles() { const l = melange(LECONS.filter(u => vu(u.id).mots).flatMap(u => u.v).concat(LECONS[1].v, LECONS[2].v).filter(w => w[0] && w[4]).filter((w, i, t) => t.findIndex(x => x[1] === w[1]) === i)); jeuArticles(l.sort((a, b) => (S.jeu.rate[b[1]] || 0) - (S.jeu.rate[a[1]] || 0)).slice(0, 6).concat(l.slice(6, 12))); },
  articlesRates() { const r = S.jeu.rate; jeuArticles(LECONS.flatMap(u => u.v).filter((w, i, t) => r[w[1]] && t.findIndex(x => x[1] === w[1]) === i).slice(0, 12)); },
  ajouterMot() {
    const f = $('#fmot'), de = f.de.value.trim(), fr = f.fr.value.trim(); if (!de || !fr) { $('#fmot .erreur').textContent = 'Il faut le mot allemand et sa traduction.'; return; }
    const m = de.match(/^(der|die|das)\s+(.+)$/i), w = [f.art.value || (m ? m[1].toLowerCase() : ''), m ? m[2] : de, '', fr];
    if (appris().some(x => cleMot(x) === cleMot(w))) { $('#fmot .erreur').textContent = 'Ce mot est déjà dans tes cartes.'; return; }
    S.mots.unshift(w); garder(); pageReviser(); $('#fmot').de.focus(); dire('Mot ajouté');
  },
  oterMot(i) { const w = S.mots.splice(+i, 1)[0]; if (w) delete S.cartes[cleMot(w)]; garder(); pageReviser(); dire('Mot retiré'); }
});
const delai = (w, n) => { const c = S.cartes[cleMot(w)] || {b: 0}, j = PAUSES[Math.min(PAUSES.length - 1, c.b + n)]; return j === 1 ? 'demain' : j < 30 ? `dans ${j} jours` : `dans ${Math.round(j / 30)} mois`; };
// ---------- der, die, das ----------
function regleGenre(w) { const m = w[1].toLowerCase(), r = REGLES.find(x => new RegExp(x[0], x[0][0] === '^' ? '' : 'i').test(x[0][0] === '^' ? w[1] : m)); return r && r[1] === w[0] ? r[2] : ''; }
function noterGenre(w, juste) { const j = S.jeu; j.n++; if (juste) { j.ok++; if (j.rate[w[1]]) { j.rate[w[1]]--; if (!j.rate[w[1]]) delete j.rate[w[1]]; } } else j.rate[w[1]] = 2; garder(); }
function jeuArticles(l) {
  if (!l.length) return; venu();
  seance({titre: 'der, die, das', items: melange(l).map(w => ({k: 'genre', w, ex: regleGenre(w), note: j => noterGenre(w, j)})), fin: r => { S.jeu.rec = Math.max(S.jeu.rec, r.pct); garder(); plein(tete(1, 1) + `<div class="corps fin"><div class="anneau${r.pct < 60 ? ' bof' : ''}"><b>${r.pct} %</b></div><h2 tabindex="-1">${r.juste} articles sur ${r.notes}</h2><p>${r.ratees.length ? 'Tes erreurs reviendront dans la prochaine partie' : 'Sans faute'}</p></div><footer class="pied"><button class="grand" data-a="articles">Rejouer</button><button class="second" data-a="fermer">Terminer</button></footer>`, route); $('.fin h2').focus(); }}); quitter = route;
}
function pageReviser() {
  const d = cartesDues(), nr = Object.keys(S.jeu.rate).length, su = Object.values(S.cartes).filter(c => c.b >= 3).length;
  $('#vue').innerHTML = `<div class="page"><h1>Réviser</h1>
<section class="vedette"><div><b class="chiffre">${d.total}</b><p>${d.total > 1 ? 'cartes' : 'carte'} pour aujourd’hui</p><small>${d.tous ? `${su} sur ${d.tous} mots bien ancrés` : 'Les mots de tes leçons arrivent ici'}</small></div><div class="pile" aria-hidden="true">${(d.vieux.concat(d.neufs).filter(w => w[4]).slice(0, 3).map(w => w[4]).concat(d.total ? [] : ['1f4d6', '1f3d9-fe0f', '1f3b5'])).slice(0, 3).map(c => `<span>${img(c, 56)}</span>`).join('')}</div></section>
${d.total ? `<button class="grand" data-a="reviser">Réviser maintenant</button>` : d.tous ? '<p class="info">Tout est à jour. Reviens demain.</p>' : `<button class="grand" data-a="etape:${courante().id}:0">Apprendre les premiers mots</button>`}
<section class="bloc"><h2>der, die ou das</h2><p>${S.jeu.n ? `${Math.round(S.jeu.ok / S.jeu.n * 100)} % de bonnes réponses sur ${S.jeu.n}` : 'Douze mots, trois couleurs, deux minutes.'}</p><div class="genres"><span class="der">der</span><span class="die">die</span><span class="das">das</span></div><div class="duo"><button class="large" data-a="articles">Jouer</button>${nr ? `<button class="large fin" data-a="articlesRates">Mes ${nr} erreurs</button>` : ''}</div></section>
<section class="bloc"><h2>Mes mots</h2><p>Ajoute les mots de ta vie : ils rejoignent tes cartes et restent sur ton téléphone.</p><form id="fmot" class="fmot" onsubmit="return false"><label>Article<select name="art"><option value="">aucun</option><option>der</option><option>die</option><option>das</option></select></label><label>Allemand<input name="de" lang="de" autocomplete="off" autocapitalize="off"></label><label>Français<input name="fr" autocomplete="off" autocapitalize="off"></label><button class="large" data-a="ajouterMot">${ic('plus')}Ajouter</button><p class="erreur" role="status"></p></form>${S.mots.length ? `<ul class="liste serree">${S.mots.map((m, i) => `<li class="mm">${ecouter(cleMot(m))}<span><b>${mot(esc(m[0]), m[1])}</b><small>${esc(m[3])}</small></span><button class="rond" data-a="oterMot:${i}" aria-label="Retirer ${esc(m[1])}">${ic('corbeille')}</button></li>`).join('')}</ul>` : ''}</section></div>`;
}
