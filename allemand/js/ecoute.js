/* Écoute : lecteur du podcast (flux public d’Easy German), vidéos, tous les épisodes, pistes du livre. */
'use strict';
const FLUX = 'https://easy-german.cdn.svmaudio.com/secure/af6cfb97-64a0-421a-aeab-b7531633e485/', SPEKTRUM = 'https://www.schubert-verlag.de/spektrum/audio/';
const urlEp = e => FLUX + (e[3].startsWith('egp-') ? e[3] : 'egp' + e[3]) + '.mp3?dest-id=3776181';
const pageEp = e => { const s = e[4] || e[3]; return (/^bookclub|r$/.test(s) || +/^\d*/.exec(s)[0] > 340 ? 'https://www.easygerman.fm/' : 'https://www.easygerman.org/podcast/episodes/') + s; }; // même adresse que dans le flux
const min = s => { s = Math.max(0, Math.floor(s || 0)); const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(s % 60).padStart(2, '0'); };
const son = $('#son'); let A = null, episodes = null;
const VITS = [.75, .9, 1, 1.25];

// ---------- lecteur ----------
function charger(o, jouerTout) { // {cle, src, t, s, page, a, b}
  if (!A || A.cle !== o.cle) { A = o; son.src = o.src; son.preload = 'metadata'; const d = S.ep[o.cle], debut = o.a != null ? o.a : d ? d.p : 0; son.onloadedmetadata = () => { if (debut && debut < son.duration - 5) son.currentTime = debut; majLecteur(); }; son.playbackRate = son.defaultPlaybackRate = A.v = 1; A.err = ''; }
  if (jouerTout) jouer();
  majLecteur();
}
function jouer() { taire(); A.err = ''; son.play().catch(e => { if (e.name === 'AbortError') return; A.err = navigator.onLine ? 'Le son ne se charge pas. Ouvre l’épisode sur le site.' : 'Pas de réseau.'; majLecteur(); }); }
const piste = () => { const d = son.duration || A.d || 0, t = d ? son.currentTime || 0 : 0; return `<input class="piste" type="range" min="0" max="${Math.round(d) || 1}" value="${Math.round(t)}" step="1" aria-label="Position" aria-valuetext="${min(t)}" style="--p:${d ? t / d * 100 : 0}%;--a:${A.b && d ? A.a / d * 100 : 0}%;--b:${A.b && d ? A.b / d * 100 : 0}%"><div class="temps"><span>${min(t)}</span><span>${d ? min(d) : ''}</span></div>`; };
const boutons = () => `<div class="cmd"><button class="rond" data-a="reculer" aria-label="Reculer de 10 secondes">${ic('moins10', 22)}<small>10</small></button><button class="jouer" data-a="lecture" aria-label="${son.paused ? 'Lire' : 'Pause'}">${ic(son.paused ? 'play' : 'pause', 26)}</button><button class="rond vit" data-a="vitesse" aria-label="Vitesse ${A.v}">${String(A.v).replace('.', ',')}×</button></div>`;
function lecteurLecon(u) {
  const s = u.src;
  if (s.y) return `<div class="video"><iframe src="https://www.youtube-nocookie.com/embed/${s.y}?rel=0&hl=fr&playsinline=1" title="${esc(s.t)}" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen loading="lazy" referrerpolicy="strict-origin-when-cross-origin"></iframe></div><p class="credit"><a href="https://www.youtube.com/watch?v=${s.y}" target="_blank" rel="noopener">${esc(s.t)}${ic('lien', 16)}</a><span>Easy German${s.d ? ' · ' + s.d : ''} · sous-titres allemand et anglais</span></p>`;
  charger({cle: 'p' + s.p, src: FLUX + 'egp' + s.p + '.mp3?dest-id=3776181', t: s.t, s: `Épisode ${s.p}`, page: pageEp(['', '', 0, String(s.p)]), a: s.a, b: s.b, lecon: 1}); if (son.readyState) son.currentTime = s.a;
  A.a = s.a; A.b = s.b; A.lecon = 1;
  return `<div class="pod" id="pod">${podHtml()}</div>`;
}
const podHtml = () => `<div class="pod-t"><b lang="de">${esc(A.t)}</b><small>Easy German Podcast · ${esc(A.s)}</small></div>${piste()}${boutons()}<p class="credit"><span>Écoute de ${min(A.a)} à ${min(A.b)}, la partie claire de la ligne.</span><a href="${A.page}" target="_blank" rel="noopener">Transcription officielle${ic('lien', 16)}</a></p>${A.err ? `<p class="erreur" role="status">${A.err}</p>` : ''}`;
function majLecteur() {
  const pod = $('#pod'), z = $('#lecteur'); if (!A) return;
  if (pod) { pod.innerHTML = podHtml(); z.hidden = true; return; }
  z.hidden = false; document.body.classList.add('avec-lecteur');
  z.innerHTML = `<div class="lc"><div class="lc-t"><b lang="de">${esc(A.t)}</b><small>${esc(A.s)}</small></div>${A.page ? `<a class="rond" href="${A.page}" target="_blank" rel="noopener" aria-label="Page et transcription">${ic('lien')}</a>` : ''}<button class="rond" data-a="fermerSon" aria-label="Fermer le lecteur">${ic('x')}</button></div>${piste()}${boutons()}${A.err ? `<p class="erreur" role="status">${A.err}</p>` : ''}`;
}
let dernT = 0;
son.addEventListener('timeupdate', () => {
  if (!A) return; const p = $('.piste'); if (p && document.activeElement !== p || p && !son.paused) { const d = son.duration || 0; p.max = Math.round(d) || 1; p.value = Math.round(son.currentTime); p.style.setProperty('--p', (d ? son.currentTime / d * 100 : 0) + '%'); const t = $('.temps span'); if (t) t.textContent = min(son.currentTime); }
  if (A.lecon && $('#pod') && A.b && son.currentTime >= A.b && !A.stop) { A.stop = 1; son.pause(); }
  if (Math.abs(son.currentTime - dernT) > 8 && !A.lecon) { dernT = son.currentTime; S.ep[A.cle] = {p: Math.round(son.currentTime), d: Math.round(son.duration || 0)}; garder(); }
});
['play', 'pause', 'ended'].forEach(ev => son.addEventListener(ev, () => { if (ev === 'play') venu(); if (ev === 'ended' && A) { S.ep[A.cle] = {p: 0, fini: 1}; garder(); } majLecteur(); }));
son.addEventListener('error', () => { if (A && son.getAttribute('src')) { A.err = navigator.onLine ? 'Le son ne se charge pas. Ouvre l’épisode sur le site.' : 'Pas de réseau.'; majLecteur(); } });
document.addEventListener('input', e => { if (e.target.classList.contains('piste')) { const t = +e.target.value; if (A) A.stop = t >= A.b ? 1 : 0; son.currentTime = t; e.target.style.setProperty('--p', t / (son.duration || 1) * 100 + '%'); } });
Object.assign(ACT, {
  lecture() { if (!son.paused) return son.pause(); if (A.lecon && A.b && son.currentTime >= A.b - .5) { son.currentTime = A.a; A.stop = 0; } jouer(); },
  reculer() { son.currentTime = Math.max(0, son.currentTime - 10); if (A) A.stop = 0; majLecteur(); },
  vitesse() { A.v = VITS[(VITS.indexOf(A.v) + 1) % VITS.length]; son.playbackRate = son.defaultPlaybackRate = A.v; majLecteur(); const b = $('[data-a=vitesse]'); if (b) b.focus({preventScroll: true}); },
  fermerSon() { son.pause(); son.removeAttribute('src'); A = null; $('#lecteur').hidden = true; document.body.classList.remove('avec-lecteur'); },
  episode(i) { const e = EPISODES[i]; charger({cle: 'p' + e[3], src: urlEp(e), t: e[0].replace(/^\d+r?:\s*/, ''), s: `${/^\d+r?$/.test(e[3]) ? 'Épisode ' + e[3] : 'Easy German'} · ${e[2]} min`, page: pageEp(e)}, true); },
  piste(r) { const [c, i] = r.split(':'), ch = LIVRE[c], p = ch.tr[i]; charger({cle: `s${c}-${i}`, src: SPEKTRUM + p[1], t: p[0], s: `Spektrum A1+ · chapitre ${ch.n}`, page: 'https://www.schubert-verlag.de/'}, true); },
  ecouteOnglet(o) { S.ecoute = o; garder(); pageEcoute(); },
  plusEp() { limite += 30; listeEp(); }
});

// ---------- page ----------
let limite = 30, cherche = '';
async function chargerEpisodes() { if (window.EPISODES) return true; if (!episodes) episodes = new Promise(r => { const s = document.createElement('script'); s.src = 'donnees/episodes.js'; s.onload = () => r(true); s.onerror = () => { episodes = null; r(false); }; document.head.append(s); }); return episodes; }
function pageEcoute() {
  const o = S.ecoute || 'niveau', u = courante();
  $('#vue').innerHTML = `<div class="page"><h1>Écoute</h1><div class="onglets texte" role="tablist">${[['niveau', 'Pour toi'], ['podcast', 'Podcast'], ['livre', 'Livre']].map(x => `<button role="tab" aria-selected="${x[0] === o}" data-a="ecouteOnglet:${x[0]}"><b>${x[1]}</b></button>`).join('')}</div><div id="ecoute"></div></div>`;
  const z = $('#ecoute');
  if (o === 'niveau') {
    z.innerHTML = `<p class="lead">Un extrait par leçon, avec ses questions.</p>` + NIVEAUX.slice().sort((a, b) => (a === u.lvl ? -1 : b === u.lvl ? 1 : 0)).map(n => `<h2 class="titre-l">${n}</h2><ul class="liste">${deNiveau(n).map(x => `<li><button data-a="etape:${x.id}:2">${x.src.y ? `<img class="vign" src="https://i.ytimg.com/vi/${x.src.y}/mqdefault.jpg" width="96" height="54" alt="" loading="lazy" onerror="this.style.visibility='hidden'">` : `<span class="vign num">${x.src.p}</span>`}<span><b lang="${x.src.y ? 'en' : 'de'}">${esc(x.src.t)}</b><small>${esc(x.fr)} · ${x.src.y ? 'vidéo' + (x.src.d ? ' ' + x.src.d : '') : 'extrait de ' + min(x.src.b - x.src.a)}</small></span>${vu(x.id).s[2] ? `<span class="okk">${ic('check')}</span>` : ic('droite')}</button></li>`).join('')}</ul>`).join('');
  } else if (o === 'livre') {
    z.innerHTML = `<p class="lead">Les pistes officielles du livre Spektrum Deutsch A1+.</p>` + LIVRE.map((c, i) => `<details class="chap" ${i === 0 ? 'open' : ''}><summary><span><b lang="de">${esc(c.t)}</b><small>Chapitre ${c.n} · ${c.tr.length} pistes</small></span>${ic('droite')}</summary><ul class="liste serree">${c.tr.map((p, k) => `<li><button data-a="piste:${i}:${k}">${ic('play', 18)}<span><b lang="de">${esc(p[0])}</b></span></button></li>`).join('')}</ul></details>`).join('');
  } else {
    z.innerHTML = `<label class="cherche">${ic('loupe')}<input type="search" id="cherche" placeholder="Chercher un épisode" value="${esc(cherche)}" autocomplete="off"></label><div id="eps"><p class="info">Chargement des épisodes</p></div>`;
    chargerEpisodes().then(ok => { if (!$('#eps')) return; if (ok) listeEp(); else $('#eps').innerHTML = '<p class="info">La liste ne se charge pas. <button class="lien" data-a="ecouteOnglet:podcast">Réessayer</button></p>'; });
  }
}
function listeEp() {
  const z = $('#eps'), q = large(cherche).split(' ').filter(Boolean), l = EPISODES.map((e, i) => [e, i]).filter(([e]) => q.every(m => large(e[0]).includes(m)));
  z.innerHTML = l.length ? `<p class="compte">${l.length} épisode${l.length > 1 ? 's' : ''}</p><ul class="liste">${l.slice(0, limite).map(([e, i]) => { const d = S.ep['p' + e[3]]; return `<li><button data-a="episode:${i}">${ic('play', 18)}<span><b lang="de">${esc(e[0].replace(/^\d+r?:\s*/, ''))}</b><small>${/^\d+r?$/.test(e[3]) ? e[3] + ' · ' : ''}${new Date(e[1] + 'T12:00').toLocaleDateString('fr-CH', {day: 'numeric', month: 'long', year: 'numeric'})} · ${d && d.p ? 'reprendre à ' + min(d.p) : e[2] + ' min'}</small></span>${d && d.fini ? `<span class="okk">${ic('check')}</span>` : ''}</button></li>`; }).join('')}</ul>${l.length > limite ? '<button class="second" data-a="plusEp">Voir plus</button>' : ''}` : '<p class="info">Aucun épisode avec ces mots. Essaie un seul mot, en allemand.</p>';
}
document.addEventListener('input', e => { if (e.target.id === 'cherche') { cherche = e.target.value; limite = 30; if (window.EPISODES) listeEp(); } });
