/* Accueil : le pont, la station du jour, puis la ligne et ses stations. */
'use strict';
let dernierP = null;
function pageParcours() {
  const n = faites(), p = n / LECONS.length, u = courante(), commence = S.test || LECONS.some(x => vu(x.id).s.some(Boolean)), e = prochaineEtape(u.id), entame = vu(u.id).s.some(Boolean);
  const niv = S.vue || u.lvl, du = cartesDues().total, sr = serie();
  $('#vue').innerHTML = `<section class="hero">${scene(dernierP == null ? p : dernierP)}<div class="ciel"><div class="barre"><span class="marque"><i></i>Allemand</span><button class="rond" data-a="reglages" aria-label="Réglages">${ic('regle', 22)}</button></div>${commence ? `<p class="sous">${u.lvl} · station ${numero(u.id)}</p><h1 lang="de">${esc(u.t)}</h1><p class="lead">${esc(u.fr)}</p>` : '<h1>L’allemand,<br>station par station</h1><p class="lead">De A1 à B2 avec Easy German</p>'}</div></section>
<div class="page serre"><div class="depart">${commence ? `<button class="grand" data-a="etape:${u.id}:${e}">${entame ? 'Continuer' : 'Commencer'} : ${ETAPES[e]}</button>` : `<button class="grand" data-a="test">Trouver mon niveau</button><button class="second" data-a="aZero">Je débute, départ en A1</button>`}</div>
${commence ? `<ul class="chiffres"><li><b>${n}</b><span>sur ${LECONS.length} stations</span></li><li><b>${sr}</b><span>${sr > 1 ? 'jours' : 'jour'} de suite</span></li><li><button data-a="aller:reviser"><b>${du}</b><span>${du > 1 ? 'cartes' : 'carte'} à revoir</span></button></li></ul>` : ''}
<div class="onglets" role="tablist" aria-label="Niveau">${NIVEAUX.map(x => `<button role="tab" aria-selected="${x === niv}" data-a="niveau:${x}"><b>${x}</b><small>${faites(deNiveau(x))}/${deNiveau(x).length}</small></button>`).join('')}</div>
<ol class="ligne">${deNiveau(niv).map((x, i) => { const f = finie(x.id), ici = commence && x.id === u.id, s = vu(x.id).s.filter(Boolean).length; return `<li class="${f ? 'fait' : ici ? 'ici' : ''}"><a href="#lecon/${x.id}"><span class="rail"><i>${f ? ic('check', 14) : ''}</i></span><span class="et"><b lang="de">${esc(x.t)}</b><small>${esc(x.fr)}</small></span><span class="fin-l">${f ? '' : s ? `${s}/5` : ''}</span>${img(x.img, 40)}</a></li>`; }).join('')}</ol>
${S.test ? `<button class="second" data-a="voirTest">Voir mon résultat du test</button>` : commence ? '<button class="second" data-a="test">Trouver mon niveau</button>' : ''}</div>`;
  if (dernierP != null && dernierP !== p) { const m = $$('.metro'), x = 566 + p * 236; requestAnimationFrame(() => requestAnimationFrame(() => { m[0].style.transform = `translate(${x}px,437px)`; m[1].style.transform = `translate(${x}px,0)`; })); }
  dernierP = p;
}
ACT.niveau = (n, b) => { S.vue = n; const y = scrollY; pageParcours(); scrollTo(0, y); const t = $(`[data-a="niveau:${n}"]`); if (t) t.focus({preventScroll: true}); delete S.vue; S.vue = n; };
ACT.aZero = () => { location.hash = '#lecon/k1'; };
