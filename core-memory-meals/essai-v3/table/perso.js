// Ta version d'une recette : note, portions, ingrédient remplacé. Une ligne par personne ; la recette d'origine n'est jamais touchée.
import { dater } from "./heure.js";
import { cleEtape, memoire } from "./noyau.js";
import { docs, session } from "./nuage.js";

const CLE = "mijote.perso.v1", COLL = "recettes_perso";
const bonne = (x) => x && typeof x === "object" && !Array.isArray(x);
let P = memoire(CLE, {}); if (!bonne(P)) P = {};
const ecrire = (x) => { P = x; try { localStorage.setItem(CLE, JSON.stringify(P)); } catch { /* reste en mémoire */ } };
const envoyer = async () => { try { const s = await session(); if (s) await docs.ecrire([{ coll: COLL, id: s.id, data: { liste: P } }]); } catch { /* renvoyé au prochain réveil */ } };
export const perso = (id) => P[id] || {};
// Rend de quoi annuler.
export function noterPerso(id, x) {
  const avant = P[id]; ecrire({ ...P, [id]: { ...avant, ...x, maj: dater(avant?.maj) } }); envoyer();
  return () => { ecrire({ ...P, [id]: { note: "", portions: 0, adapte: null, ...avant, maj: dater(P[id]?.maj) } }); envoyer(); };
}
export async function synchroniserPerso() { // recette par recette, la dernière modification gagne
  try {
    const s = navigator.onLine && (await session()); if (!s) return;
    const d = (await docs.lire(COLL, s.id))[0]?.data?.liste, la = bonne(d) ? d : {}, tout = { ...P }; let ici = false;
    for (const [id, x] of Object.entries(la)) if (bonne(x) && (x.maj || 0) > (tout[id]?.maj || 0)) { tout[id] = x; ici = true; }
    if (ici) { ecrire(tout); dispatchEvent(new Event("carnet")); }
    if (Object.entries(tout).some(([id, x]) => (x.maj || 0) > (la[id]?.maj || 0))) await envoyer();
  } catch { /* hors ligne */ }
}
const liste = (l) => Array.isArray(l) && l.length && l.every((x) => typeof x === "string");
// La recette telle que tu la cuisines : une copie. Une étape gardée à la même place garde sa photo.
export function versionDe(r) {
  const a = r && perso(r.id).adapte; if (!a || !liste(a.ingredients) || !liste(a.steps)) return r;
  const photos = { ...r.etapesPhotos };
  if (a.steps.length === r.steps.length) a.steps.forEach((t, i) => { const p = r.etapesPhotos?.[cleEtape(r.steps[i])]; if (p) photos[cleEtape(t)] = p; });
  const { vo, kcal, proteines, ...y } = r;
  return { ...y, title: a.title || r.title, ingredients: a.ingredients, steps: a.steps, etapesPhotos: photos, adaptee: { de: a.de, par: a.par } };
}
