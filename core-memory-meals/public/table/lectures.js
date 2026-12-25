// Les recettes lues une fois restent lues : étapes et ingrédients trouvés, gardés ici et partagés en famille.
import { trouver, garder, cleLien } from "./noyau.js";
import { docs, session } from "./nuage.js";
import { lireLien, pendant } from "./importer.js";

const CLE = "mijote.lues.v1", MAX = 200, COLL = "recettes_lues", CHAMPS = ["title", "servings", "prep", "cook", "total", "kcal", "proteines", "category", "ingredients", "steps", "notes"];
let L = {}; try { L = JSON.parse(localStorage.getItem(CLE)) || {}; } catch { L = {}; }
const cours = new Map(), rates = new Map();
const noter = () => { try { localStorage.setItem(CLE, JSON.stringify(L)); } catch { /* reste en mémoire */ } };
const cle = (x) => cleLien(x?.url) || cleLien(x?.video);
const bonne = (d) => Array.isArray(d?.steps) && d.steps.length && Array.isArray(d.ingredients) && [...d.steps, ...d.ingredients].every((t) => typeof t === "string");

export const lecture = (x) => { const k = cle(x); return { lu: L[k], lit: cours.has(k), erreur: rates.get(k) || "" }; };
// Lit la recette d'un lien : légende, vidéo, commentaires, site. Une seule lecture à la fois par lien.
export function lireEtapes(x) {
  const k = cle(x); if (!k) return Promise.reject(Error("Cette recette n’a pas de lien à lire."));
  if (L[k]) return Promise.resolve(L[k]);
  if (cours.has(k)) return cours.get(k);
  rates.delete(k);
  const p = pendant(lireLien(x.video || x.url)).then(({ r }) => {
    if (!r.steps.length) throw Error("Étapes non trouvées. Regarde la vidéo.");
    const d = { maj: Date.now() }; for (const c of CHAMPS) if (r[c]?.length) d[c] = r[c];
    if (!d.ingredients) d.ingredients = []; if (r.vo) d.vo = r.vo;
    L = Object.fromEntries([[k, d], ...Object.entries(L)].slice(0, MAX)); noter(); envoyer([[k, d]]); return d;
  }).catch((e) => { rates.set(k, e.message); throw e; }).finally(() => cours.delete(k));
  cours.set(k, p); return p;
}
const envoyer = async (l) => { try { if (l.length && (await session())) await docs.ecrire(l.map(([id, data]) => ({ coll: COLL, id, data }))); } catch { /* prochaine fois */ } };
export async function synchroniserLectures() {
  try {
    if (!navigator.onLine || !(await session())) return;
    const la = new Map((await docs.lire(COLL)).filter((d) => bonne(d.data)).map((d) => [d.id, d.data])), ici = Object.entries(L).filter(([k]) => !la.has(k));
    L = Object.fromEntries([...Object.entries(L), ...[...la].filter(([k]) => !L[k])].slice(0, MAX)); noter(); await envoyer(ici);
  } catch { /* hors ligne */ }
}
// Une fiche complétée par sa lecture. Ce qui est déjà bon ne change pas ; une liste polluée par la légende est remplacée.
const SALE = /commente|comment [“"«]|kommentiere|follow @|abonne|link in bio/i;
export function completee(x, lu = lecture(x).lu) {
  if (!lu) return x;
  const garde = (x.ingredients || []).length > 1 && !x.ingredients.some((l) => SALE.test(l)), y = { ...x };
  if (!garde && lu.ingredients.length) y.ingredients = lu.ingredients;
  if (!x.steps?.length) { y.steps = lu.steps; if (lu.notes) y.notes = [x.notes, lu.notes].filter(Boolean).join("\n"); }
  for (const c of ["servings", "prep", "cook", "total", "kcal", "proteines"]) if (!x[c] && lu[c]) y[c] = lu[c];
  if (!x.vo && lu.vo) y.vo = lu.vo;
  return y;
}
// Une recette de Ma table à qui il manque les étapes : on les cherche et on les enregistre.
export async function completer(id) {
  const lu = await lireEtapes(trouver(id)), r = trouver(id); // relue : elle a pu changer pendant la lecture
  return r && !r.steps.length ? garder(completee(r, lu)) : r;
}
