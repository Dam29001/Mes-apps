// Adapter : panneau du bas, avant et après. Le résultat est ta version (perso.js) ; la recette d'origine ne change jamais.
import { $, esc, ic, trouver, volet, fermer, dire, lie } from "./noyau.js";
import { scaled, partager } from "./recette.js";
import { ecarts } from "./plan.js";
import { cloudImport } from "./nuage.js";
import { nomDe } from "./combo.js";
import { perso, noterPerso, versionDe } from "./perso.js";
import { T, message } from "./textes.js";

let A = null, redessiner = () => {}; // { id, mode, n, quoi, par, etat, r, erreur }
export const brancher = (f) => { redessiner = f; };
const tete = (t) => `<div class="vtete"><h2>${t}</h2><button class="rond" data-a="fermer" aria-label="${T("Fermer", "Close", "Schließen")}">${ic("x")}</button></div>`;
const AV = () => `<span>${T("Avant", "Before", "Vorher")}</span><span>${T("Après", "After", "Nachher")}</span>`;
function portionsHtml(r) {
  const base = Number(r.servings), de = A.depart;
  const l = r.ingredients.map((x) => [partager(scaled(x, base, de)), partager(scaled(x, base, A.n))]).filter(([a, b]) => a.q !== b.q);
  return `<div class="titre"><h3>${T("Portions", "Servings", "Portionen")}</h3><span class="parts"><button data-a="adn" data-v="-1" aria-label="${T("Moins", "Less", "Weniger")}" ${A.n <= 1 ? "disabled" : ""}>${ic("moins", 20)}</button><b aria-live="polite">${A.n}</b><button data-a="adn" data-v="1" aria-label="${T("Plus", "More", "Mehr")}">${ic("plus", 20)}</button></span></div>
  <div class="vscroll">${l.length ? `<div class="avap tete-av"><i></i>${AV()}</div>${l.map(([a, b]) => `<div class="avap"><i>${lie(b.nom)}</i><span>${lie(a.q)}</span><strong>${lie(b.q)}</strong></div>`).join("")}` : `<p class="aide">${T("Change le nombre : les quantités avant et après s’affichent ici.", "Change the number to compare quantities here.", "Zahl ändern: Mengen vorher und nachher erscheinen hier.")}</p>`}</div>
  <button class="go plein-l" data-a="adportions" ${A.n === de ? "disabled" : ""}>${T("Appliquer à ma version", "Apply to my version", "Auf meine Version anwenden")}</button>`;
}
function ingredientHtml(r) {
  if (A.etat === "lecture") return `<div class="lit">${ic("tour", 40)}</div><p class="aide centre" role="status">${esc(nomDe(A.quoi))} → ${esc(A.par)}</p>`;
  if (A.etat === "propo") {
    const bloc = (t, k) => { const { moins, plus } = ecarts(r[k], A.r[k]); return moins.length + plus.length ? `<h3>${t}</h3><ul class="ecart">${moins.map((l) => `<li class="moins"><b>${T("Avant", "Before", "Vorher")}</b>${lie(l)}</li>`).join("")}${plus.map((l) => `<li class="plus"><b>${T("Après", "After", "Nachher")}</b>${lie(l)}</li>`).join("")}</ul>` : ""; };
    return `<p class="notice-a">${ic("adapter", 20)}<span>${T("Proposé par l’IA. Vérifie les quantités avant de cuisiner.", "Suggested by AI. Check quantities before cooking.", "KI-Vorschlag. Mengen vor dem Kochen prüfen.")}</span></p><div class="vscroll">${bloc(T("Ingrédients", "Ingredients", "Zutaten"), "ingredients")}${bloc(T("Étapes", "Steps", "Schritte"), "steps")}</div><div class="deux"><button class="second" data-a="adretour">${T("Autre chose", "Something else", "Etwas anderes")}</button><button class="go" data-a="adappliquer">${T("Appliquer", "Apply", "Anwenden")}</button></div>`;
  }
  const noms = r.ingredients.filter((l) => !/^\s*(?:sel|poivre|salt|salz)\b/i.test(l));
  return `<p class="aide">${T("Quel ingrédient remplacer ?", "Which ingredient to replace?", "Welche Zutat ersetzen?")}</p><div class="jetons">${noms.map((l) => `<button data-a="adquoi" data-v="${esc(l)}" aria-pressed="${A.quoi === l}">${esc(nomDe(l))}</button>`).join("")}</div>
  ${A.quoi ? `<label class="champ">${esc(nomDe(A.quoi))} → ${T("par quoi ?", "replace with?", "womit ersetzen?")}<input id="adpar" autocomplete="off" enterkeyhint="done" value="${esc(A.par)}" placeholder="${T("yaourt nature", "plain yoghurt", "Naturjoghurt")}"></label>` : ""}${A.erreur ? `<p class="alerte" role="alert">${esc(message(A.erreur))}</p>` : ""}
  <button class="go plein-l" id="adgo" data-a="adlancer" ${A.quoi && A.par.trim().length > 1 ? "" : "disabled"}>${T("Voir avant / après", "See before / after", "Vorher / nachher")}</button>`;
}
function peindre() {
  const o = trouver(A.id); if (!o) return fermer(); const r = versionDe(o), p = perso(A.id);
  const onglet = (m, t) => `<button data-a="admode" data-v="${m}" aria-pressed="${A.mode === m}">${t}</button>`;
  volet(`${tete(T("Adapter", "Adapt", "Anpassen"))}<div class="rayons serre">${Number(r.servings) ? onglet("portions", T("Portions", "Servings", "Portionen")) : ""}${onglet("ingredient", T("Un ingrédient", "An ingredient", "Eine Zutat"))}</div>${A.mode === "portions" ? portionsHtml(r) : ingredientHtml(r)}
  ${p.adapte || p.portions ? `<button class="second plein-l" data-a="adoriginal">${ic("tour", 20)}${T("Revenir à l’original", "Back to the original", "Zurück zum Original")}</button>` : ""}<p class="aide centre">${T("La recette d’origine ne change pas.", "The original recipe does not change.", "Das Originalrezept bleibt unverändert.")}</p>`);
}
export const saisieAdapter = (el) => { A.par = el.value; $("#adgo").disabled = el.value.trim().length < 2; };
const poser = (x, mot) => { const defaire = noterPerso(A.id, x); fermer(); redessiner(true); dire(mot, () => { defaire(); redessiner(true); }); };
export const actionsAdapter = {
  "adapter-a8"(id, b, portions) { const r = trouver(id); if (!r) return; const n = portions || Number(r.servings) || 0; A = { id, mode: n ? "portions" : "ingredient", n, depart: n, quoi: "", par: "", etat: "choix", r: null, erreur: "" }; peindre(); },
  admode(v) { A.mode = v; peindre(); }, adn(v) { A.n = Math.max(1, A.n + +v); peindre(); },
  adquoi(v) { A.quoi = v; A.erreur = ""; peindre(); $("#adpar")?.focus(); },
  adretour() { A.etat = "choix"; peindre(); },
  adportions() { poser({ portions: A.n }, T(`Ta version : ${A.n} portions.`, `Your version: ${A.n} servings.`, `Deine Version: ${A.n} Portionen.`)); },
  adoriginal() { poser({ adapte: null, portions: 0 }, T("Recette d’origine.", "Original recipe.", "Originalrezept.")); },
  adappliquer() { const { r, quoi, par } = A; poser({ adapte: { title: r.title, ingredients: r.ingredients, steps: r.steps, de: nomDe(quoi), par } }, T("Ta version est prête.", "Your version is ready.", "Deine Version ist bereit.")); },
  async adlancer() {
    const moi = A, r = versionDe(trouver(A.id)); if (A.etat === "lecture" || A.par.trim().length < 2) return;
    Object.assign(A, { par: A.par.trim(), etat: "lecture", erreur: "" }); peindre();
    try {
      const d = await cloudImport({ adapter: { title: r.title, servings: +r.servings || 0, ingredients: r.ingredients, steps: r.steps, enlever: A.quoi, mettre: A.par } }, AbortSignal.timeout(70000));
      if (d.kind !== "adapte" || !d.ingredients?.length || !d.steps?.length) throw Error(T("Adaptation impossible pour le moment.", "Cannot adapt right now.", "Anpassung derzeit nicht möglich."));
      moi.r = { title: d.title || r.title, ingredients: d.ingredients, steps: d.steps }; moi.etat = "propo";
    } catch (e) { moi.etat = "choix"; moi.erreur = e.message; }
    if (A === moi && $("#volet").open) peindre();
  },
};
