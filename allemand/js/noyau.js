/* Base commune : mémoire locale, icônes, voix allemande, écran plein, dates. */
'use strict';
const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const nu = s => String(s).replace(/<[^>]+>/g, '');
const UN = Object.fromEntries(LECONS.map(u => [u.id, u]));
const NIVEAUX = ['A1', 'A2', 'B1', 'B2'];
const deNiveau = n => LECONS.filter(u => u.lvl === n);
const numero = id => deNiveau(UN[id].lvl).findIndex(u => u.id === id) + 1;
const ETAPES = ['Mots', 'Règle', 'Écoute', 'Exercices', 'Parler'];

// ---------- mémoire (sur cet appareil) ----------
const CLE = 'allemand.v1';
const VIDE = {v: 1, test: null, u: {}, cartes: {}, neuf: {j: '', n: 0}, jours: [], jeu: {n: 0, ok: 0, rec: 0, rate: {}}, mots: [], ep: {}, reg: {vit: .9, voix: ''}, niv: ''};
let S = lire();
function lire() {
  try { return Object.assign(structuredClone(VIDE), JSON.parse(localStorage.getItem(CLE) || '{}')); }
  catch (_) { return structuredClone(VIDE); }
}
let alerteMemoire = false;
function garder() {
  try { localStorage.setItem(CLE, JSON.stringify(S)); }
  catch (_) { if (!alerteMemoire) { alerteMemoire = true; dire('La progression ne peut pas être enregistrée sur cet appareil'); } }
}
const jour = d => { d = d || new Date(); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
const plus = (j, n) => { const d = new Date(j + 'T12:00'); d.setDate(d.getDate() + n); return jour(d); };
const venu = () => { const j = jour(); if (!S.jours.includes(j)) { S.jours.push(j); garder(); } };
const serie = () => { let n = 0, j = jour(); if (!S.jours.includes(j)) j = plus(j, -1); while (S.jours.includes(j)) { n++; j = plus(j, -1); } return n; };

// ---------- avancement ----------
const etat = id => S.u[id] || (S.u[id] = {s: [0, 0, 0, 0, 0]});
const vu = id => S.u[id] || {s: [0, 0, 0, 0, 0]};
const finie = id => !!vu(id).test || vu(id).s.every(Boolean);
const faites = l => (l || LECONS).filter(u => finie(u.id)).length;
const prochaineEtape = id => { const i = vu(id).s.findIndex(x => !x); return i < 0 ? 0 : i; };
function courante() {
  const i = Math.max(0, S.test ? LECONS.findIndex(u => u.id === S.test.depart) : 0);
  return LECONS.slice(i).find(u => !finie(u.id)) || LECONS.find(u => !finie(u.id)) || LECONS[LECONS.length - 1];
}

// ---------- icônes ----------
const TRACES = {
  play: '<path d="M7 4.5v15l12-7.5z" fill="currentColor" stroke-linejoin="round"/>', pause: '<path d="M8 5v14M16 5v14" stroke-width="3"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>', check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', droite: '<path d="M9 5l7 7-7 7"/>', gauche: '<path d="M15 5l-7 7 7 7"/>',
  son: '<path d="M11 5L6 9H3v6h3l5 4zM15.5 8.5a5 5 0 010 7M18.5 5.5a9 9 0 010 13"/>', micro: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3"/>',
  ligne: '<circle cx="6" cy="19" r="2.5"/><circle cx="18" cy="5" r="2.5"/><path d="M8.5 19H16a3.5 3.5 0 000-7H8a3.5 3.5 0 010-7h7.5"/>', casque: '<path d="M4 15v-3a8 8 0 0116 0v3M4 15a2 2 0 012-2h1v7H6a2 2 0 01-2-2zM20 15a2 2 0 00-2-2h-1v7h1a2 2 0 002-2z"/>',
  cartes: '<rect x="4" y="7" width="12" height="13" rx="2"/><path d="M8 4h10a2 2 0 012 2v10"/>', livre: '<path d="M12 7c-2-1.7-4.700-2-8-2v13c3.300 0 6 .3 8 2 2-1.700 4.700-2 8-2V5c-3.300 0-6 .3-8 2zM12 7v13"/>',
  regle: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>', loupe: '<circle cx="11" cy="11" r="6.500"/><path d="M16 16l4.500 4.500"/>', lien: '<path d="M14 5h5v5M19 5l-8 8M17 14v4a1 1 0 01-1 1H6a1 1 0 01-1-1V8a1 1 0 011-1h4"/>',
  moins10: '<path d="M4 5v5h5M4.500 10a8 8 0 112 6.500"/>', refaire: '<path d="M4 5v5h5M4.500 10a8 8 0 112 6.500"/>', idee: '<path d="M9 18h6M10 21h4M8.500 15A6 6 0 1115.500 15c-.6.6-.5 1.500-.5 3H9c0-1.500.1-2.400-.5-3z"/>', attention: '<path d="M12 4l9 16H3zM12 10v4M12 17v.1"/>', flamme: '<path d="M12 3c1 4 5 5.500 5 10.500a5 5 0 01-10 0c0-2 1-3 2-4 .3 1.500 1 2 1.500 2C11 8.500 10.500 6 12 3z"/>', plus: '<path d="M12 5v14M5 12h14"/>', corbeille: '<path d="M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12"/>'
};
const ic = (n, t) => `<svg class="ic" viewBox="0 0 24 24" width="${t || 20}" height="${t || 20}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${TRACES[n]}</svg>`;
const img = (c, t, alt) => `<img class="obj" src="img/${c}.webp" width="${t}" height="${t}" alt="${esc(alt || '')}" loading="lazy" decoding="async">`;
const mot = (a, m) => (a ? `<b class="${a}">${a}</b> ` : '') + `<span lang="de">${esc(m)}</span>`;
const ecouter = (t, lib) => `<button class="hp" data-dire="${esc(nu(t))}" aria-label="${lib || 'Écouter'}">${ic('son')}</button>`;
const dire = t => { const z = $('#annonce'); z.textContent = ''; setTimeout(() => { z.textContent = t; }, 30); };
const melange = l => { l = l.slice(); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };

// ---------- voix allemande du téléphone ----------
// Chrome Android : relancer trop vite coupe la voix, d’où le petit délai et la lecture phrase par phrase.
const voixDe = () => { try { return speechSynthesis.getVoices().filter(v => /^de/i.test(v.lang)); } catch (_) { return []; } };
const note = v => (/natural|neural|premium|enhanced|online/i.test(v.name) ? 4 : 0) + (/google/i.test(v.name) ? 2 : 0) + (/^de[-_]DE/i.test(v.lang) ? 1 : 0);
const voix = () => { const l = voixDe(); return l.find(v => v.name === S.reg.voix) || l.sort((a, b) => note(b) - note(a))[0] || null; };
let sayGen = 0, sayT = 0;
const taire = () => { sayGen++; clearTimeout(sayT); try { speechSynthesis.cancel(); } catch (_) {} $$('.hp.on').forEach(b => b.classList.remove('on')); };
function parler(txt, bouton, vit) {
  if (!('speechSynthesis' in window)) { dire('Ce navigateur n’a pas de voix'); return; }
  const audio = $('#son'); if (!audio.paused) audio.pause();
  taire(); const gen = sayGen, bouts = nu(txt).replace(/___/g, '…').match(/[^.!?]+[.!?]*/g) || [txt]; let i = 0;
  if (bouton) bouton.classList.add('on');
  const suite = () => {
    if (gen !== sayGen) return;
    if (i >= bouts.length) { if (bouton) bouton.classList.remove('on'); return; }
    const p = bouts[i++].trim(); if (!p) return suite();
    const u = new SpeechSynthesisUtterance(p), v = voix(); let fin = false;
    u.lang = v ? v.lang : 'de-DE'; if (v) u.voice = v; u.rate = vit || S.reg.vit;
    u.onend = u.onerror = () => { if (fin) return; fin = true; sayT = setTimeout(suite, 120); };
    speechSynthesis.speak(u);
  };
  sayT = setTimeout(suite, 180);
}
document.addEventListener('click', e => { const b = e.target.closest('[data-dire]'); if (b) { e.stopPropagation(); parler(b.dataset.dire, b.classList.contains('hp') ? b : null); } }, true);

// ---------- comparer une réponse tapée ----------
const plat = s => String(s).toLowerCase().normalize('NFC').replace(/[.,!?;:„“"«»…–—-]/g, ' ').replace(/\s+/g, ' ').trim();
const large = s => plat(s).replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss');
const pareil = (a, b) => large(a) === large(b);

// ---------- écran plein (leçon, test, révision) ----------
let quitter = null, avantFocus = null;
function plein(html, onQuit) {
  const p = $('#plein'); if (p.hidden) { avantFocus = document.activeElement; p.hidden = false; document.body.classList.add('bloque'); $('.nav').inert = $('#vue').inert = true; }
  p.innerHTML = html; quitter = onQuit || quitter;
}
function fermer() {
  const p = $('#plein'); if (p.hidden) return;
  taire(); p.hidden = true; p.innerHTML = ''; document.body.classList.remove('bloque'); $('.nav').inert = $('#vue').inert = false;
  const q = quitter; quitter = null; if (q) q(); if (avantFocus && document.contains(avantFocus)) avantFocus.focus({preventScroll: true});
}
const tete = (fait, total, titre) => `<header class="pt"><button class="rond" data-a="fermer" aria-label="Fermer">${ic('x', 22)}</button><div class="voie" role="progressbar" aria-label="${esc(titre || 'Avancement')}" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${fait}"><i style="transform:scaleX(${total ? fait / total : 0})"></i></div><span class="cpt">${fait}/${total}</span></header>`;

// ---------- actions : data-a="nom:argument" ----------
const ACT = {fermer: () => { if (location.hash.startsWith('#jeu')) history.back(); else fermer(); }, aller: h => { location.hash = h; }};
// Les touches ä ö ü ß gardent le clavier du téléphone ouvert.
document.addEventListener('pointerdown', e => { if (e.target.closest('.touches')) e.preventDefault(); });
document.addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b || b.disabled) return;
  const [n, ...r] = b.dataset.a.split(':'); if (ACT[n]) { e.preventDefault(); ACT[n](r.join(':'), b, e); }
});
// La touche retour d’Android ferme l’écran plein au lieu de quitter l’app.
function ouvrirPlein() { $('#son').pause(); if (!location.hash.startsWith('#jeu')) history.pushState(null, '', '#jeu'); }
