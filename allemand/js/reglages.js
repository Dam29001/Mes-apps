/* Réglages : voix, vitesse, sauvegarde, crédits. */
'use strict';
const MAJ = $('#maj'); // bouton commun shared/update.js, rangé ici
function ouvrirReglages() {
  const l = voixDe(), v = voix();
  ouvrirPlein();
  plein(`<header class="pt"><button class="rond" data-a="fermer" aria-label="Fermer">${ic('x', 22)}</button><b class="pt-t">Réglages</b></header><div class="corps"><div class="q reg">
<section class="bloc"><h2>Voix allemande</h2>${l.length ? `<label class="champ-l">Voix<select id="voix">${l.map(x => `<option value="${esc(x.name)}" ${v && x.name === v.name ? 'selected' : ''}>${esc(x.name.replace(/^Microsoft |^Google /, ''))}</option>`).join('')}</select></label>` : '<p>Aucune voix allemande trouvée. Sur Android : Paramètres, Synthèse vocale, ajoute l’allemand.</p>'}<label class="champ-l">Vitesse<input id="vit" class="curseur" type="range" min="0.6" max="1.1" step="0.1" value="${S.reg.vit}"></label><button class="large" data-dire="Guten Tag. Heute lernen wir zusammen Deutsch.">${ic('son')}Essayer</button></section>
<section class="bloc"><h2>Ta progression</h2><p>Elle reste sur cet appareil. Garde une copie avant de changer de téléphone.</p><div class="duo"><button class="large" data-a="sauver">Enregistrer une copie</button><label class="large">Reprendre une copie<input type="file" id="copie" accept="application/json,.json" class="sr"></label></div><p class="erreur" role="status" id="msgCopie"></p><button class="second" data-a="test">Refaire le test de niveau</button><button class="second" data-a="effacer">Tout effacer</button></section>
<section class="bloc"><h2>Sources</h2><p>Vidéos et podcast : <a href="https://www.easygerman.org" target="_blank" rel="noopener">Easy German</a>, lus depuis leurs liens publics. Les transcriptions sont sur leur site.</p><p>Audio du livre : <a href="https://www.schubert-verlag.de" target="_blank" rel="noopener">Schubert-Verlag</a>. Images : Fluent Emoji de Microsoft (licence MIT).</p><p>Application personnelle, sans lien avec ces éditeurs.</p></section>
<section class="bloc"><h2>Modifier l’app</h2><div id="majIci"></div></section></div></div>`, route);
  MAJ.hidden = false; $('#majIci').append(MAJ);
}
Object.assign(ACT, {
  reglages: ouvrirReglages,
  sauver() { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(S)], {type: 'application/json'})); a.download = `allemand-${jour()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); $('#msgCopie').textContent = 'Copie enregistrée dans tes téléchargements.'; },
  effacer(_, b) { if (b.dataset.sur) { localStorage.removeItem(CLE); S = structuredClone(VIDE); dernierP = null; ACT.fermer(); return; } b.dataset.sur = 1; b.textContent = 'Toucher encore pour tout effacer'; b.classList.add('danger'); }
});
// Une copie valable : listes et objets au bon format, sinon l’app planterait après l’import.
const objet = x => !!x && typeof x === 'object' && !Array.isArray(x);
const copieValable = o => objet(o) && o.v === 1 && ['jours', 'mots'].every(k => Array.isArray(o[k])) && ['cartes', 'ep', 'u', 'reg', 'jeu', 'neuf'].every(k => objet(o[k]));
document.addEventListener('change', e => {
  if (e.target.id === 'voix') { S.reg.voix = e.target.value; garder(); parler('Guten Tag. Ich bin deine neue Stimme.'); }
  if (e.target.id === 'vit') { S.reg.vit = +e.target.value; garder(); parler('Guten Tag. Wie geht es dir heute?'); }
  if (e.target.id === 'copie' && e.target.files[0]) e.target.files[0].text().then(t => { const o = JSON.parse(t); if (!copieValable(o)) throw 0; S = Object.assign(structuredClone(VIDE), o); garder(); $('#msgCopie').textContent = 'Copie reprise.'; }).catch(() => { $('#msgCopie').textContent = 'Ce fichier n’est pas une copie de l’app.'; });
});
