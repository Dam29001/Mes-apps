/* Barre de navigation et pages (l’adresse après # choisit la page). */
'use strict';
const PAGES = [['parcours', 'Parcours', 'ligne', pageParcours], ['ecoute', 'Écoute', 'casque', pageEcoute], ['reviser', 'Réviser', 'cartes', pageReviser], ['grammaire', 'Grammaire', 'livre', pageGrammaire]];
let pageAvant = '';
function route() {
  const [p, id] = location.hash.slice(1).split('/'); if (p === 'jeu') return;
  if (!$('#plein').hidden) fermerSec();
  const actif = p === 'lecon' ? 'parcours' : PAGES.some(x => x[0] === p) ? p : 'parcours', x = PAGES.find(y => y[0] === actif);
  $('.nav').innerHTML = `<span class="marque"><i></i>Allemand</span>` + PAGES.map(y => `<a href="#${y[0]}" ${y[0] === actif ? 'aria-current="page"' : ''}>${ic(y[2], 22)}<span>${y[1]}</span></a>`).join('');
  document.body.dataset.page = p === 'lecon' ? 'lecon' : actif;
  if (p === 'lecon') pageLecon(id); else x[3](id);
  if (pageAvant !== location.hash) { scrollTo(0, 0); $('#vue').classList.remove('entre'); void $('#vue').offsetWidth; $('#vue').classList.add('entre'); } pageAvant = location.hash;
  document.title = (p === 'lecon' && UN[id] ? UN[id].t : x[1]) + ' · Allemand'; if (A) majLecteur();
}
// Fermer l’écran plein sans redessiner deux fois.
function fermerSec() { quitter = null; stopReco(); if (A && A.lecon) { son.pause(); A.lecon = 0; ACT.fermerSon(); } fermer(); }
addEventListener('popstate', route); addEventListener('hashchange', route);
if (location.hash.startsWith('#jeu')) history.replaceState(null, '', '#parcours');
route();
