// Langue des recettes : VO, français, anglais ou allemand. Un seul choix pour toute l'app, français au départ.
// La recette enregistrée ne change jamais : seul l'affichage est traduit. Chaque ligne traduite est gardée sur le téléphone.
import { esc, dire } from "./noyau.js";
import { legende } from "./recette.js";
import { cloudTraduire } from "./nuage.js";
import { T } from "./textes.js";

const CLE = "mijote.langue.v1", MEMO = "mijote.traductions.v1", MAX = 3000;
export const LANGUES = { vo: ["VO", T("Langue d’origine", "Original language", "Originalsprache")], fr: ["FR", T("Français", "French", "Französisch")], en: ["EN", T("Anglais", "English", "Englisch")], de: ["DE", T("Allemand", "German", "Deutsch")] };
const lire = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
let L = Object.hasOwn(LANGUES, lire(CLE) || "") ? lire(CLE) : "fr", memo = {};
try { memo = JSON.parse(lire(MEMO)) || {}; } catch { memo = {}; }
for (const l of ["fr", "en", "de"]) memo[l] = new Map(Array.isArray(memo[l]) ? memo[l] : []);
export const langue = () => L;
function noter() {
  for (const l of ["fr", "en", "de"]) if (memo[l].size > MAX) memo[l] = new Map([...memo[l]].slice(-MAX));
  try { localStorage.setItem(MEMO, JSON.stringify({ fr: [...memo.fr], en: [...memo.en], de: [...memo.de] })); } catch { /* reste en mémoire */ }
}

// ---------- La file : ce qui s'affiche sans traduction part tout seul, en un ou deux envois ----------
const file = new Set(); let court = false, prevu = 0, pause = 0, erreur = "", demande = false;
const LOT = 60, TEXTE = 9000;
function tr(s) {
  const t = String(s || "").trim(); if (!/\p{L}{2}/u.test(t)) return s;
  const v = memo[L].get(t); if (v !== undefined) return v;
  if (Date.now() >= pause && navigator.onLine) { file.add(t); clearTimeout(prevu); prevu = setTimeout(vider, 30); }
  return s;
}
async function vider() {
  if (court || !file.size) return;
  court = true; const l = L;
  try {
    while (file.size && l === L) {
      const lot = []; let n = 0;
      for (const t of file) { if (lot.length && (lot.length >= LOT || n + t.length > TEXTE)) break; lot.push(t); n += t.length; }
      const r = await cloudTraduire(l, lot);
      lot.forEach((t, i) => memo[l].set(t, r[i] || t));
      if (l === L) lot.forEach((t) => file.delete(t));
      noter();
    }
    if (l === L) erreur = "";
  } catch (e) { if (l === L) { file.clear(); pause = Date.now() + 60_000; erreur = e.message; if (demande) dire(e.message); } }
  court = false; if (l === L) demande = false;
  dispatchEvent(new Event("traduit"));
  if (file.size) vider();
}
export function choisirLangue(l) {
  if (!Object.hasOwn(LANGUES, l)) return;
  L = l; file.clear(); pause = 0; erreur = ""; demande = true;
  try { localStorage.setItem(CLE, l); } catch { /* valable jusqu'à la fermeture */ }
}

// ---------- Une recette dans la langue choisie ----------
// En français, une recette déjà en français n'est pas envoyée. Son titre l'est une fois : « Overnight Oats » se glisse souvent dedans.
const AILLEURS = /(?<!\p{L})(?:the|and|with|until|into|cups?|tbsp|tsp|teaspoons?|tablespoons?|ounces?|oz|lbs?|cream|cheese|chicken|beef|oats|butter|garlic|onions?|sugar|flour|milk|eggs?|salt|pepper|water|potato(?:es)?|chopped|sliced|stir|bake|und|mit|oder|zwiebeln?|knoblauch|mehl|zucker|eier|salz|pfeffer|milch|wasser|aglio|olio|cipolla|farina|zucchero|aceite|harina|cebolla|huevos?|azúcar)(?!\p{L})/iu;
const premiere = (t) => (String(t).split("\n").find((x) => /\p{L}{2}/u.test(x)) || "").replace(/[\p{Extended_Pictographic}\uFE0F\u200D\u20E3\u{1F1E6}-\u{1F1FF}]/gu, " ").replace(/#[\p{L}\d_]+/gu, " ").replace(/\s(?:chez|avec|by|with)?\s*@[\w.]+/gi, " ").replace(/\s(?:recette|recipe|rezept)\s*:?\s*$/i, "").replace(/\s+/g, " ").trim();
// VO : ce que le créateur a écrit (`vo`, gardé à la lecture). Sans `vo`, la recette est déjà dans sa langue.
function origine(r) {
  const v = r.vo; if (!v) return r;
  if (!v.texte) return { ...r, ...v };
  const g = legende(v.texte), t = premiere(v.texte);
  return { ...r, title: t && t.length < 90 ? t : r.title, ...(g.ingredients.length ? { ingredients: g.ingredients } : {}), ...(g.steps.length ? { steps: g.steps } : {}) };
}
export const titre = (r) => (r.combo ? r.title : L === "vo" ? origine(r).title : tr(r.title));
export function traduite(r) {
  if (!r || r.combo || r.id === "combo") return r; // un combo mélange plusieurs recettes : il reste tel quel
  if (L === "vo") return origine(r);
  const y = { ...r, title: tr(r.title) };
  if (L === "fr" && !AILLEURS.test([...r.ingredients, ...r.steps, r.notes, r.texte].join("\n"))) return y;
  return { ...y, ingredients: r.ingredients.map(tr), steps: r.steps.map(tr), notes: tr(r.notes), ...(r.texte ? { texte: tr(r.texte) } : {}) };
}
// Pour la recherche : le titre affiché, s'il est déjà traduit.
export const titreVu = (r) => (L === "vo" ? "" : memo[L].get(String(r.title || "").trim()) || "");
// VO · FR · EN · DE, sous le nom du plat. À appeler après traduite() : l'attente est alors connue.
export const choixLangue = () => `<div class="langues" role="group" aria-label="${T("Langue de la recette", "Recipe language", "Sprache des Rezepts")}">${Object.entries(LANGUES).map(([k, [c, n]]) => `<button data-a="langue" data-v="${k}" aria-pressed="${k === L}" aria-label="${n}">${c}</button>`).join("")}<span role="status">${file.size || court ? T("Je traduis…", "Translating…", "Ich übersetze…") : esc(erreur && L !== "vo" ? T("Non traduit", "Not translated", "Nicht übersetzt") : "")}</span></div>`;
