/* Une leçon : page d’aperçu et ses 5 étapes (Mots, Règle, Écoute, Exercices, Parler). */
'use strict';
const ETAPE_TXT = [u => `${u.v.length} mots en images`, u => nu(u.g.t), u => u.src.y ? 'Une vidéo Easy German' : `Podcast Easy German, épisode ${u.src.p}`, () => 'Trous, ordre, dictée, articles', u => `${u.ph.length} phrases à dire`];
const ETAPE_IC = ['cartes', 'livre', 'casque', 'regle', 'micro'];

function pageLecon(id) {
  const u = UN[id]; if (!u) return pageParcours();
  const s = vu(id).s, n = prochaineEtape(id), fini = s.every(Boolean), t = vu(id).test && !s.some(Boolean);
  $('#vue').innerHTML = `<div class="page lecon"><a class="retour" href="#parcours">${ic('gauche')}Parcours</a>
<header class="tl">${img(u.img, 88)}<div><p class="sous">${u.lvl} · station ${numero(id)}</p><h1 lang="de">${esc(u.t)}</h1><p class="lead">${esc(u.fr)}</p></div></header>
${t ? `<p class="info">${ic('check')}Validée par ton test. Tu peux la refaire quand tu veux.</p>` : ''}
<ol class="etapes">${ETAPES.map((e, i) => `<li><button data-a="etape:${id}:${i}" class="${s[i] ? 'fait' : i === n && !fini ? 'ici' : ''}"><span class="rail"><i>${s[i] ? ic('check', 14) : ''}</i></span><span class="et"><b>${e}</b><small>${esc(ETAPE_TXT[i](u))}</small></span>${ic(ETAPE_IC[i])}</button></li>`).join('')}</ol>
<button class="grand" data-a="etape:${id}:${n}">${fini ? 'Refaire la leçon' : s.some(Boolean) ? 'Continuer : ' + ETAPES[n] : 'Commencer'}</button>
<section class="bloc"><h2>À faire en vrai</h2><p>${u.mission}</p></section>
${u.vid.length ? `<section class="bloc"><h2>Expliqué en français</h2><ul class="liste">${u.vid.map(v => `<li><a href="https://www.youtube.com/watch?v=${v[0]}" target="_blank" rel="noopener"><span><b>${esc(v[2])}</b><small>${esc(v[1])} · ${v[3]}</small></span>${ic('lien')}</a></li>`).join('')}</ul></section>` : ''}</div>`;
}

const tableau = b => { if (!b.tbl) return ''; const r = b.tbl.map((l, i) => { const h = b.th && i === 0; return `<tr>${l.map((c, j) => h ? `<th scope="col">${genreTete(c)}</th>` : `<${j ? 'td' : 'th scope="row"'}>${c}</${j ? 'td' : 'th'}>`).join('')}</tr>`; }).join(''); return `<div class="tab" tabindex="0" role="region" aria-label="${esc(nu(b.h))}"><table>${r}</table></div>`; };
const genreTete = c => ({'m.': '<span class="der">m.</span>', 'masculin': '<span class="der">masculin</span>', 'f.': '<span class="die">f.</span>', 'féminin': '<span class="die">féminin</span>', 'n.': '<span class="das">n.</span>', 'neutre': '<span class="das">neutre</span>'}[c] || c);
const exemples = l => l ? `<ul class="ex">${l.map(e => `<li>${ecouter(nu(e[0]).replace(/\s*\([^)]*\)/g, '').replace(/[…,]\s*$/, ''))}<div><p lang="de">${e[0]}</p><small>${e[1]}</small></div></li>`).join('')}</ul>` : '';
const blocRegle = b => `<section class="regle"><h2>${b.h}</h2>${b.p ? `<p>${b.p}</p>` : ''}${tableau(b)}${exemples(b.ex)}</section>`;
const notes = g => `<section class="regle"><h2>À retenir</h2><div class="note">${ic('idee', 22)}<div><b>Astuce</b><p>${g.astuce}</p></div></div><div class="note mal">${ic('attention', 22)}<div><b>Piège</b><p>${g.piege}</p></div></div></section>`;
const choixQ = (q, c) => ({k: 'choix', q: q[0], opts: q[1], ex: q[2], c});

// Une question « ordre » propre : phrases courtes de la leçon.
const etapesLecon = [
  u => { // Mots : 5 cartes, puis 3 questions sur ces 5 mots
    const l = [], autres = u.v.concat(LECONS.filter(x => x.lvl === u.lvl).flatMap(x => x.v));
    for (let i = 0; i < u.v.length; i += 5) {
      const g = u.v.slice(i, i + 5); g.forEach(w => l.push({k: 'carte', w}));
      melange(g).slice(0, 3).forEach((w, n) => {
        const faux = melange(autres.filter(x => x[4] !== w[4] && x[3] !== w[3] && x[1] !== w[1])), un = []; faux.forEach(x => { if (un.length < 3 && !un.some(y => y[4] === x[4] || y[1] === x[1])) un.push(x); });
        l.push(n < 2 ? {k: 'image', w, autres: un} : {k: 'choix', q: w[3], c: 'Comment dit-on en allemand ?', opts: [w].concat(un.slice(0, 2)).map(x => (x[0] ? x[0] + ' ' : '') + x[1]), ex: w[2] && !/^[—(]/.test(w[2]) ? `Au pluriel : ${w[2]}` : ''});
      });
    }
    return {items: l};
  },
  u => ({items: [{k: 'info', html: `<section class="regle"><p class="consigne">${esc(u.fr)}</p><h2>${u.g.t}</h2><p class="intro">${u.g.intro}</p></section>`}].concat(u.g.blocks.map(b => ({k: 'info', html: blocRegle(b)})), [{k: 'info', html: notes(u.g)}], u.g.quiz.slice(0, 2).map(q => choixQ(q)))}),
  u => ({media: lecteurLecon(u), items: u.lq.map((q, i) => choixQ(q, `Écoute, puis réponds (${i + 1} sur ${u.lq.length})`))}),
  u => {
    const g = u.v.filter(w => w[0]), genres = melange(g).slice(0, 3).map(w => ({k: 'genre', w, ex: regleGenre(w), note: j => noterGenre(w, j)}));
    const vus = new Set(), p = melange(u.v).filter(w => { if (vus.has(w[3]) || vus.has(w[1])) return false; vus.add(w[3]); vus.add(w[1]); return true; }).slice(0, 4);
    const trous = u.gap.map(x => ({k: 'gap', q: x[0], ok: x[1]})), qz = melange(u.g.quiz).map(q => choixQ(q)), ph = melange(u.ph);
    return {items: [{k: 'paires', l: p.map(w => [(w[0] ? w[0] + ' ' : '') + w[1], w[3]])}, qz[0], trous[0], {k: 'ordre', de: ph[0][0], fr: ph[0][1]}, ...genres.slice(0, 1), qz[1], trous[1], {k: 'dictee', de: ph[1][0], fr: ph[1][1]}, ...genres.slice(1, 2), qz[2], {k: 'ordre', de: ph[2][0], fr: ph[2][1]}, trous[2], ...genres.slice(2), ...qz.slice(3, 4)].filter(Boolean)};
  }
];

Object.assign(ACT, {
  etape(r) {
    const [id, i] = r.split(':'), n = +i, u = UN[id]; venu();
    if (n === 4) return parlerEtape(u);
    const x = etapesLecon[n](u);
    seance({titre: `${u.t} · ${ETAPES[n]}`, items: x.items, media: x.media, fin: res => finEtape(u, n, res)}); quitter = route;
  }
});
function finEtape(u, n, res) {
  if (A && A.lecon) ACT.fermerSon();
  const e = etat(u.id); e.s[n] = 1; if (n === 3) e.pct = Math.max(e.pct || 0, res.pct); e.d = jour();
  if (n === 0) e.mots = 1; venu(); garder();
  const reste = e.s.findIndex(x => !x), fini = reste < 0, suite = fini ? courante() : null;
  const t = fini ? 'Station terminée' : `${ETAPES[n]} : c’est fait`;
  const l = n === 0 ? `${u.v.length} mots rejoignent tes révisions` : n === 4 ? 'Ta voix en allemand, c’est le plus dur' : `${res.juste} sur ${res.notes} du premier coup`;
  $('#plein').innerHTML = tete(1, 1) + `<div class="corps fin">${fini ? img(u.img, 144) : `<div class="anneau${res.pct < 60 ? ' bof' : ''}">${n === 4 ? ic('micro', 40) : `<b>${n === 0 ? u.v.length : res.pct + ' %'}</b>`}</div>`}<h2 tabindex="-1">${t}</h2><p>${l}</p>${res.ratees.length ? `<div class="arevoir"><h3>À revoir</h3><ul>${res.ratees.slice(0, 4).map(q => `<li lang="de">${esc(q.k === 'gap' ? q.q.replace(/\s*\([^)]*\)/g, '').replace('___', q.ok.split('|')[0]) : q.k === 'choix' ? (/___/.test(q.q) ? q.q.replace('___', q.opts[0]) : q.opts[0]) : q.w ? (q.w[0] ? q.w[0] + ' ' : '') + q.w[1] : q.de || '')}</li>`).join('')}</ul></div>` : ''}</div>
<footer class="pied">${fini ? (suite.id !== u.id ? `<button class="grand" data-a="versLecon:${suite.id}">Station suivante : ${esc(suite.t)}</button>` : '') : `<button class="grand" data-a="etape:${u.id}:${reste}">Continuer : ${ETAPES[reste]}</button>`}<button class="second" data-a="fermer">Arrêter là</button></footer>`;
  $('.fin h2').focus({preventScroll: true}); dire(t);
}
ACT.versLecon = id => { fermerSec(); history.replaceState(null, '', '#lecon/' + id); route(); window.scrollTo(0, 0); };

// ---------- étape 5 : parler ----------
const Reco = window.SpeechRecognition || window.webkitSpeechRecognition;
let P = null, reco = null;
function parlerEtape(u) { P = {u, i: 0, juste: 0, notes: 0}; ouvrirPlein(); phraseOrale(); quitter = () => { stopReco(); route(); }; }
const stopReco = () => { if (reco) { const r = reco; reco = null; try { r.abort(); } catch (_) {} } };
function phraseOrale() {
  stopReco(); const [de, fr] = P.u.ph[P.i] || [];
  if (!de) return finEtape(P.u, 4, {juste: P.juste, notes: P.notes, pct: P.notes ? Math.round(P.juste / P.notes * 100) : 100, ratees: []});
  P.essai = 0;
  plein(tete(P.i, P.u.ph.length, 'Parler') + `<div class="corps"><div class="q oral">${consigne('Écoute, puis dis la phrase à voix haute')}<h2 lang="de" id="cible">${de.split(' ').map(m => `<span>${esc(m)}</span>`).join(' ')}</h2><p class="fr">${esc(fr)}</p><div class="duo"><button class="large" data-dire="${esc(de)}">${ic('son')}Écouter</button>${Reco ? `<button class="large parle" data-a="micro">${ic('micro')}<span>Parler</span></button>` : ''}</div><p class="entendu" id="entendu" aria-live="polite">${Reco ? '' : 'Ton navigateur ne reconnaît pas la voix. Répète la phrase deux fois à voix haute.'}</p></div></div><footer class="pied"><button class="grand" data-a="oralSuite">${Reco ? 'Passer' : 'Je l’ai dite'}</button></footer>`);
  parler(de);
}
Object.assign(ACT, {
  oralSuite() { P.i++; phraseOrale(); },
  micro(_, b) {
    if (reco) { try { reco.stop(); } catch (_) {} return; }
    taire(); const z = $('#entendu'), r = reco = new Reco(), lib = $('span', b), cible = P.u.ph[P.i][0]; let dit = false;
    r.lang = 'de-DE'; r.interimResults = false; r.maxAlternatives = 3; b.classList.add('on'); lib.textContent = 'J’écoute'; z.textContent = '';
    r.onresult = e => {
      dit = true; const alt = [...e.results[0]].map(x => x.transcript), mots = cible.split(' ').map(large);
      const score = t => { const l = large(t).split(' '); return mots.map(m => { const k = l.indexOf(m.trim()); if (k < 0) return false; l.splice(k, 1); return true; }); };
      const best = alt.map(score).sort((a, c) => c.filter(Boolean).length - a.filter(Boolean).length)[0], ok = best.filter(Boolean).length / mots.length;
      $$('#cible span').forEach((s, i) => { s.className = best[i] ? 'ok' : 'non'; });
      if (!P.essai) { P.notes++; if (ok >= .75) P.juste++; } P.essai++;
      z.innerHTML = `Entendu : <span lang="de">${esc(alt[0])}</span>`; $('.pied .grand').textContent = 'Continuer'; dire(ok >= .75 ? 'Bien prononcé' : 'Réessaie les mots en rouge');
    };
    r.onerror = e => { z.textContent = e.error === 'not-allowed' || e.error === 'service-not-allowed' ? 'Le micro est bloqué. Autorise-le dans le navigateur, ou passe cette phrase.' : e.error === 'network' ? 'Pas de réseau : la voix ne peut pas être vérifiée.' : e.error === 'aborted' ? '' : 'Je n’ai rien entendu. Réessaie plus près du téléphone.'; dit = true; };
    r.onend = () => { if (reco === r) reco = null; b.classList.remove('on'); lib.textContent = 'Réessayer'; if (!dit) z.textContent = 'Je n’ai rien entendu. Réessaie plus près du téléphone.'; };
    try { r.start(); } catch (_) { reco = null; z.textContent = 'Le micro ne démarre pas.'; b.classList.remove('on'); }
  }
});
