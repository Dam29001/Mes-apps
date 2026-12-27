/* Test de niveau : une question par leçon. On monte tant que ça passe, on redescend si le départ est trop haut. */
'use strict';
let T = null;
const SEUIL = .7;
const DEPARTS = [['A1', 'Je connais quelques mots'], ['A2', 'Je me présente, je commande au café'], ['B1', 'Je raconte ma journée sans trop chercher'], ['B2', 'Je suis un film ou une réunion']];
function ouvrirTest() {
  ouvrirPlein();
  plein(tete(0, 1, 'Test') + `<div class="corps"><div class="q"><p class="consigne">Test de niveau</p><h2 tabindex="-1">Qu’est-ce qui te ressemble le plus ?</h2><div class="opts">${DEPARTS.map(d => `<button class="opt haut" data-a="testDepart:${d[0]}"><b>${d[1]}</b><small>Commence en ${d[0]}</small></button>`).join('')}</div><p class="aide">8 à 12 questions par niveau. Le test s’adapte : il monte ou il descend tout seul.</p></div></div>`, route);
  $('.q h2').focus({preventScroll: true});
}
ACT.test = ouvrirTest;
ACT.testDepart = n => { T = {n, res: {}, file: [], i: 0, depart: n}; niveauTest(n); };
function niveauTest(n) { T.n = n; T.file = TEST.filter(q => UN[q[0]].lvl === n); T.i = 0; questionTest(); }
function questionTest() {
  const q = T.file[T.i]; if (!q) return finNiveau();
  T.o = melange(q[1 + 1].map((t, i) => [t, i === 0])); T.etat = 'attente';
  plein(tete(T.i, T.file.length, 'Test ' + T.n) + `<div class="corps"><div class="q"><p class="consigne">Niveau ${T.n}</p><h2 tabindex="-1">${trou(q[1])}</h2>${q[4] ? `<button class="large" data-dire="${esc(q[4])}">${ic('son')}Écouter</button>` : ''}<div class="opts">${T.o.map((x, i) => `<button class="opt" data-a="testRep:${i}">${esc(x[0])}</button>`).join('')}</div></div></div><footer class="pied"><button class="second" data-a="testRep:-1">Je ne sais pas</button></footer>`);
  if (q[4]) parler(q[4]); $('.q h2').focus({preventScroll: true});
}
ACT.testRep = i => {
  if (T.etat !== 'attente') return; T.etat = 'fini'; taire(); const q = T.file[T.i], juste = i >= 0 && T.o[i][1], n = T.o.findIndex(x => x[1]);
  T.res[q[0]] = juste; $$('.opts .opt').forEach((b, k) => { b.disabled = true; if (k === n) b.classList.add('ok'); else if (k === +i) b.classList.add('non'); });
  dire(juste ? 'Juste' : 'Réponse : ' + T.o[n][0]);
  if (juste) setTimeout(() => { if (T.file[T.i] === q && !$('#plein').hidden) { T.i++; questionTest(); } }, 650);
  else $('.pied').innerHTML = `<div class="verdict non">${ic('x', 22)}<div><b>${+i < 0 ? 'La réponse' : 'Pas encore'}</b><p>${esc(q[3])}</p></div></div><button class="grand" data-a="testSuite">Continuer</button>`;
  const g = $('.pied .grand'); if (g) g.focus({preventScroll: true});
};
ACT.testSuite = () => { T.i++; questionTest(); };
const partTest = n => { const l = TEST.filter(q => UN[q[0]].lvl === n && q[0] in T.res); return l.length ? l.filter(q => T.res[q[0]]).length / l.length : null; };
function finNiveau() {
  const r = partTest(T.n), k = NIVEAUX.indexOf(T.n);
  if (r >= SEUIL && k < 3 && partTest(NIVEAUX[k + 1]) === null) return niveauTest(NIVEAUX[k + 1]);
  if (r < SEUIL && k > 0 && T.n === T.depart && partTest(NIVEAUX[k - 1]) === null) { T.depart = NIVEAUX[k - 1]; return niveauTest(NIVEAUX[k - 1]); }
  resultat();
}
function resultat() {
  // Niveau en cours = le premier niveau testé non réussi ; les niveaux plus bas que le départ sont acquis.
  const testes = NIVEAUX.filter(n => partTest(n) !== null), rate = testes.find(n => partTest(n) < SEUIL), niv = rate || testes[testes.length - 1], k = NIVEAUX.indexOf(niv);
  const bons = LECONS.filter(u => T.res[u.id] === true || (!(u.id in T.res) && NIVEAUX.indexOf(u.lvl) < NIVEAUX.indexOf(testes[0])));
  const depart = (LECONS.find(u => u.lvl === niv && T.res[u.id] === false) || LECONS.find(u => T.res[u.id] === false) || LECONS[LECONS.length - 1]).id;
  LECONS.forEach(u => { const e = S.u[u.id]; if (e) { delete e.test; if (!e.s.some(Boolean)) delete S.u[u.id]; } });
  bons.forEach(u => { etat(u.id).test = 1; });
  const parts = Object.fromEntries(testes.map(n => { const l = TEST.filter(q => UN[q[0]].lvl === n); return [n, [l.filter(q => T.res[q[0]]).length, l.length]]; }));
  S.test = {date: jour(), niv, reussi: !rate, depart, parts, faible: LECONS.filter(u => T.res[u.id] === false).map(u => u.id)}; S.niv = niv; venu(); garder();
  montrerResultat();
}
const barresTest = () => NIVEAUX.map(n => { const p = S.test.parts[n], acquis = !p && NIVEAUX.indexOf(n) < NIVEAUX.indexOf(Object.keys(S.test.parts)[0]); return `<li class="${p && p[0] / p[1] >= SEUIL || acquis ? 'ok' : p ? 'ici' : ''}"><b>${n}</b><span class="voie"><i style="transform:scaleX(${p ? p[0] / p[1] : acquis ? 1 : 0})"></i></span><span>${p ? `${p[0]} sur ${p[1]}` : acquis ? 'acquis' : 'pas testé'}</span></li>`; }).join('');
function montrerResultat() {
  const t = S.test, d = UN[t.depart];
  plein(tete(1, 1, 'Résultat') + `<div class="corps fin gauche"><p class="consigne">Ton niveau aujourd’hui</p><h2 class="geant" tabindex="-1">${t.reussi && t.niv === 'B2' ? 'B2' : t.niv + ' <small>en cours</small>'}</h2><ul class="niveaux">${barresTest()}</ul>${t.faible.length ? `<h3>À travailler</h3><ul class="mots-ligne">${t.faible.slice(0, 8).map(id => `<li>${esc(UN[id].fr)}</li>`).join('')}</ul>` : ''}</div><footer class="pied"><button class="grand" data-a="versLecon:${d.id}">Partir à la station ${d.lvl} · ${numero(d.id)}</button><button class="second" data-a="fermer">Voir le parcours</button></footer>`);
  $('.geant').focus({preventScroll: true}); dire('Niveau ' + t.niv);
}
ACT.voirTest = () => { ouvrirPlein(); montrerResultat(); quitter = route; };
