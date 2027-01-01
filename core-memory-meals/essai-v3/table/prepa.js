// Proposer une semaine, préparer un groupe, savoir garder. Calcul seul.
import { minutes, partager } from "./recette.js";
import { besoins, face, regrouper, cleDe, noyauDe, proteineDe, feculentDe } from "./aliments.js";
import { prepaDe, ecartJours } from "./semaine.js";

// Une recette par jour vide. Compte : ce que tu as déjà, les ingrédients communs avec les autres plats, et de la variété d'un jour à l'autre.
export function proposer(jours, prevus, recettes, reserves, portions, pas = 0) {
  const l = recettes.filter((r) => r.steps?.length && r.ingredients?.length), choix = { ...prevus }, dit = {};
  jours.forEach((d, i) => {
    if (choix[d] || !l.length) return;
    const autres = jours.map((x) => l.find((r) => r.id === choix[x])).filter(Boolean), veille = l.find((r) => r.id === choix[jours[i - 1]]);
    const notes = l.map((r) => {
      const b = face(besoins(r, portions), reserves), as = b.filter((x) => x.stock).length, commun = [...new Set(b.map((x) => x.nom).filter((n) => autres.some((o) => o.id !== r.id && besoins(o).some((y) => cleDe(y.nom) === cleDe(n)))))];
      const p = proteineDe(r), f = feculentDe(r);
      return { r, as, sur: b.length, commun, note: (b.length ? (as / b.length) * 3 : 0) + Math.min(commun.length, 4) * 0.5 - (autres.some((o) => o.id === r.id) ? 6 : 0) - (veille && p && proteineDe(veille) === p ? 1.5 : 0) - (veille && f && feculentDe(veille) === f ? 1 : 0) };
    }).sort((a, b) => b.note - a.note || (a.r.id < b.r.id ? -1 : 1));
    const libres = notes.filter((x) => !autres.some((o) => o.id === x.r.id)), x = (libres.length ? libres : notes)[pas % (libres.length || notes.length)];
    choix[d] = x.r.id; dit[d] = { as: x.as, sur: x.sur, commun: x.commun };
  });
  return { choix, dit };
}
// Plat cuit : environ 2 jours au frigo sous 5 °C, le lendemain pour épinards et champignons ; après, au congélateur. Source : Migros iMpuls.
export const SOURCE_FROID = "https://impuls.migros.ch/fr/alimentation/connaissances-nutritionnelles/refrigerer-aliments";
export function garde(r, d) {
  const n = ecartJours(prepaDe(d), d), vite = (r.ingredients || []).some((l) => noyauDe(l).some((w) => ["epinard", "champignon"].includes(w)));
  return { jours: n, ou: !n ? "jour" : n > (vite ? 1 : 2) ? "congelateur" : "frigo" };
}
// Enfant de moins de 3 ans : ce que la recette contient et qui peut étouffer s'il est entier. Source : HUG.
export const SOURCE_ENFANT = "https://enfants-ados.hug.ch/sante-votre-enfant/alimentation-du-nourrisson-du-petit-enfant";
const ETOUFFE = new Set("noi noisette cacahuete amande cajou pistache pecan raisin baie myrtille framboise".split(" "));
export const risquesEnfant = (r) => [...new Set((r.ingredients || []).filter((l) => !/poudre|moulu|pur[ée]e|beurre de|huile|laits? d|noix de (?:coco|muscade)/i.test(l) && noyauDe(l).some((w) => ETOUFFE.has(w))).map((l) => partager(l).nom.toLowerCase()))];
// L'ordre pour cuisiner plusieurs plats : le plus long d'abord. Un temps inconnu passe à la fin, et c'est dit.
export const ordre = (plats) => [...plats].sort((a, b) => (minutes(b.r) || 0) - (minutes(a.r) || 0));
export function achats(plats, reserves) { // [{ r, portions }] → ce qui manque, réuni
  const b = regrouper(plats.map(({ r, portions, nom }) => ({ de: nom || r.title, liste: besoins(r, portions) })));
  return face(b, reserves).filter((x) => x.manque !== null).map((x) => ({ nom: x.nom, q: x.manque || "", de: x.de }));
}
export const communs = (plats) => regrouper(plats.map(({ r, portions, nom }) => ({ de: nom || r.title, liste: besoins(r, portions) }))).filter((x) => x.de.length > 1);
