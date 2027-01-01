// Combo : plusieurs recettes, une seule liste d'étapes. Remplacer un plat (carnet) ou un ingrédient (adapté par l'IA).
// Les recettes d'origine ne changent jamais : un combo travaille sur des copies.
import { $, esc, ic, S, carnet, trouver, assiette, image, garder, dire, aller, volet, fermer, enTete, croix, lie } from "./noyau.js";
import { blank, scaled, normalize, ingredient, dureeCourte } from "./recette.js";
import { planifier, moments, court, ecarts } from "./plan.js";
import { cloudImport } from "./nuage.js";
import { C as cuisson, finir as finirCuisson } from "./cuisson.js";
import { T, message } from "./textes.js";

const CLE = "mijote.combo.v1"; // le combo en cours survit à une fermeture de l'app en pleine cuisine
let C = null; // { plats: [copies de recettes] }
try { C = JSON.parse(localStorage.getItem(CLE)); if (!Array.isArray(C?.plats) || C.plats.length < 2) C = null; } catch { C = null; }
const noter = () => { fiche = null; try { localStorage.setItem(CLE, JSON.stringify(C)); } catch { /* gardé en mémoire */ } };

// Le combo présenté comme une recette : la fiche, la cuisine et le carnet savent déjà la lire.
let fiche = null;
export const recetteCombo = () => (C ? (fiche ||= fabriquer(C.plats)) : null);
// Plusieurs plats deviennent une recette. Aucun texte n'est réécrit : on recopie, on range, on compte les portions.
export function fabriquer(plats, { pers = Math.max(0, ...plats.map((r) => +r.servings || 0)), dernier = false } = {}) {
  const P = planifier(plats, dernier);
  const ing = plats.map((r) => r.ingredients.map((l) => scaled(l, +r.servings, pers))), somme = (k) => (plats.every((r) => +r[k]) ? String(plats.reduce((n, r) => n + +r[k], 0)) : "");
  const photo = plats.find((r) => image(trouver(r.id) || r)) || {};
  return { ...blank(), id: "combo", title: plats.map((r) => court(r.title)).join(" + ").slice(0, 140), source: "Combo", category: "Plat principal", servings: pers ? String(pers) : "", total: dureeCourte(P.total), kcal: somme("kcal"), proteines: somme("proteines"),
    equipment: [...new Set(plats.flatMap((r) => r.equipment))], ingredients: ing.flat(), steps: P.etapes.map((x) => plats[x.p].steps[x.e]), photo: photo.photo || "", cadre: photo.cadre,
    notes: plats.filter((r) => r.adapte).map((r) => `${court(r.title)} : ${r.adapte.de} ${T("remplacé par", "replaced with", "ersetzt durch")} ${r.adapte.par}${T(", quantités proposées par l’IA.", ", quantities suggested by AI.", ", Mengen von der KI vorgeschlagen.")}`).join("\n"),
    combo: { plats: plats.map((r, i) => ({ id: r.id, title: r.title, photo: /^https:/.test(r.photo) || (/^data:/.test(r.photo) && r.photo.length < 24000) ? r.photo : "", cadre: r.cadre, n: ing[i].length })), ordre: P.etapes, servir: P.servir, total: P.total, seuls: P.seuls } };
}
// À quel plat appartient l'étape `e` ? Rien si la liste a été réécrite à la main.
export function platDe(r, e) {
  const c = r.combo, x = c?.ordre?.[e]; if (!x || c.ordre.length !== r.steps.length) return null;
  const p = c.plats[x.p]; if (!p) return null;
  const avant = c.plats.slice(0, x.p).reduce((n, y) => n + y.n, 0), entier = c.plats.reduce((n, y) => n + y.n, 0) === r.ingredients.length;
  return { nom: court(p.title), ingredients: entier ? r.ingredients.slice(avant, avant + p.n) : r.ingredients, r: trouver(p.id) || p };
}
const mini = (p) => `<span class="mini">${assiette({ ...(trouver(p.id) || p), combo: null })}</span>`;
const VERBE = [[/mijot/i, T("mijote", "simmers", "köchelt")], [/au frais/i, T("au frais", "in the fridge", "im Kühlschrank")], [/four|enfourn/i, T("au four", "in the oven", "im Ofen")], [/gonfl/i, T("gonfle", "rises", "geht auf")], [/repos/i, T("repose", "rests", "ruht")], [/marin/i, T("marine", "marinates", "mariniert")]];
export function etapesCombo(r) {
  const c = r.combo; if (c.ordre.length !== r.steps.length) return `<ol class="etapes">${r.steps.map((l) => `<li>${lie(l)}</li>`).join("")}</ol>`;
  return moments(c.ordre, c.servir).map(({ de, etapes }) => {
    const x = c.ordre[de], titre = x ? `${mini(c.plats[x.p])}<span>${VERBE.find(([v]) => v.test(r.steps[de]))?.[1] || T("cuit", "cooks", "gart")} ${lie(dureeCourte(x.attente))}<i>${T("pendant ce temps", "meanwhile", "währenddessen")}</i></span>` : `<span>${{ debut: T("D’abord", "First", "Zuerst"), suite: T("Ensuite", "Then", "Dann"), servir: T("Pour servir", "To serve", "Zum Servieren") }[de]}</span>`;
    return `<section class="moment ${x ? "pendant" : ""}"><h4>${titre}</h4><ol>${etapes.map((i) => `<li>${mini(c.plats[c.ordre[i].p])}<p>${lie(r.steps[i])}</p></li>`).join("")}</ol></section>`;
  }).join("");
}
export function ingredientsCombo(r, portions, coches) {
  const c = r.combo, base = Number(r.servings), entier = c.plats.reduce((n, y) => n + y.n, 0) === r.ingredients.length; let i = 0;
  const ligne = (l, k) => `<li><label><input type="checkbox" data-coche="${k}" ${coches.has(k) ? "checked" : ""}><span>${lie(scaled(l, base, portions || base))}</span></label></li>`;
  if (!entier) return `<ul class="ing">${r.ingredients.map(ligne).join("")}</ul>`;
  return c.plats.map((p) => { const d = i; i += p.n; return `<h4 class="tplat">${mini(p)}${esc(court(p.title))}</h4><ul class="ing">${r.ingredients.slice(d, i).map((l, k) => ligne(l, d + k)).join("")}</ul>`; }).join("");
}

// ---------- L'écran du combo ----------
export function vueCombo(coches) {
  const r = recetteCombo(); if (!r) return null;
  const c = r.combo, duree = c.total;
  const barres = c.plats.map((p, i) => `<div class="voie">${mini(p)}<span>${c.ordre.filter((x) => x.p === i).map((x) => `<i style="left:${(x.debut / duree * 100).toFixed(2)}%;width:${(x.mains / duree * 100).toFixed(2)}%"></i>${x.attente ? `<i class="seul" style="left:${((x.debut + x.mains) / duree * 100).toFixed(2)}%;width:${(Math.min(x.attente, duree - x.debut - x.mains) / duree * 100).toFixed(2)}%"></i>` : ""}`).join("")}</span></div>`).join("");
  return `${enTete(croix("#/", T("Revenir à la table", "Back to the table", "Zurück zum Tisch")))}
  <div class="repas n${c.plats.length}">${C.plats.map((p, i) => `<div><span class="plato">${assiette({ ...(p.adapte ? p : trouver(p.id) || p), combo: null })}</span><b>${esc(court(p.title))}</b>${p.adapte ? `<small>${esc(p.adapte.par)}</small>` : ""}<button data-a="remplacer" data-v="${i}" aria-label="${T("Remplacer dans", "Replace in", "Ersetzen in")} ${esc(p.title)}">${ic("change", 18)}${T("Remplacer", "Replace", "Ersetzen")}</button></div>`).join("")}</div>
  <section class="fiche combo-f"><h2 class="nom">${lie(dureeCourte(duree))} ${T("pour tout", "in total", "insgesamt")}</h2><p class="src">${T(`environ, au lieu de ${lie(dureeCourte(c.seuls))} l’un après l’autre`, `approx., instead of ${lie(dureeCourte(c.seuls))} one after the other`, `etwa, statt ${lie(dureeCourte(c.seuls))} nacheinander`)}</p>
  <div class="voies" aria-hidden="true">${barres}<p><i></i>${T("tu cuisines", "hands-on", "aktiv kochen")}<i class="seul"></i>${T("ça cuit seul", "cooks by itself", "kocht von selbst")}</p></div>
  <div class="titre"><h3>${T("Les étapes, dans l’ordre", "The steps, in order", "Die Schritte der Reihe nach")}</h3></div>${etapesCombo(r)}
  <details><summary>${T("Ingrédients", "Ingredients", "Zutaten")}${r.servings ? ` ${T("pour", "for", "für")} ${r.servings}` : ""}</summary>${ingredientsCombo(r, 0, coches)}</details>${r.notes ? `<p class="note">${esc(r.notes)}</p>` : ""}</section>
  <div class="barre"><button class="second" data-a="gardercombo">${T("Enregistrer", "Save", "Speichern")}</button><button class="go" data-a="cuisiner" data-v="combo">${T("Cuisiner", "Cook", "Kochen")}</button></div>`;
}

// ---------- Remplacer ----------
let R = null; // { p, quoi (ligne d'ingrédient, "" = tout le plat), par, etat, r, erreur }
export const nomDe = (l) => { const n = (ingredient(l).name || l).replace(/^(?:cs|cc|dl|cm|c\. à (?:soupe|café)|bottes?|bouquets?|gousses?|tiges?|feuilles?|pincées?|paquets?|tranches?|graines?)\s+/i, "").replace(/^(?:de |d['’]|du |des )/i, "").replace(/\s*[(,].*$/, "").trim(); return n.length > 30 ? n.slice(0, 28) + "…" : n; };
const choixPlats = () => {
  const q = normalize(R.par.trim()), dedans = new Set(C.plats.map((p) => p.id));
  return carnet.filter((r) => r.steps.length && !r.combo && !dedans.has(r.id) && (!q || normalize(r.title).includes(q)));
};
function suite() {
  if (R.quoi) return `<button class="go" data-a="adapter" ${R.par.trim().length < 2 ? "disabled" : ""}>${T("Adapter la recette", "Adapt the recipe", "Rezept anpassen")}</button>`;
  const l = choixPlats();
  return l.length ? `<div class="rayon">${l.map((r) => `<button data-a="echanger" data-v="${esc(r.id)}"><span class="plato">${assiette(r)}</span><b>${esc(court(r.title))}</b></button>`).join("")}</div>`
    : `<p class="aide">${R.par.trim() ? T(`« ${esc(R.par.trim())} » n’est pas dans ton carnet.`, `“${esc(R.par.trim())}” is not in your recipe book.`, `„${esc(R.par.trim())}“ ist nicht in deinem Rezeptbuch.`) : T("Pas d’autre recette dans ton carnet.", "No other recipe in your recipe book.", "Kein anderes Rezept in deinem Rezeptbuch.")}</p><button class="second" data-a="coller-lien">${ic("lien", 20)}${T("Coller son lien", "Paste its link", "Link einfügen")}</button>`;
}
function peindre() {
  const p = C.plats[R.p], tete = (t) => `<div class="vtete"><h2>${t}</h2><button class="rond" data-a="fermer" aria-label="${T("Fermer", "Close", "Schließen")}">${ic("x")}</button></div>`;
  if (R.etat === "lecture") return volet(`${tete(T("J’adapte la recette…", "Adapting the recipe…", "Ich passe das Rezept an…"))}<div class="lit">${ic("tour", 44)}</div><p class="aide centre">${esc(nomDe(R.quoi))} → ${esc(R.par)}</p>`);
  if (R.etat === "propo") {
    const bloc = (t, k) => { const { moins, plus } = ecarts(p[k], R.r[k]); return moins.length + plus.length ? `<h3>${t}</h3><ul class="ecart">${moins.map((l) => `<li class="moins">${lie(l)}</li>`).join("")}${plus.map((l) => `<li class="plus">${lie(l)}</li>`).join("")}</ul>` : ""; };
    return volet(`${tete(esc(R.r.title))}<p class="alerte">${T("Proposé par l’IA. Vérifie les quantités.", "Suggested by AI. Check the quantities.", "KI-Vorschlag. Prüfe die Mengen.")}</p><div class="vscroll">${bloc(T("Ingrédients", "Ingredients", "Zutaten"), "ingredients")}${bloc(T("Étapes", "Steps", "Schritte"), "steps")}</div><div class="deux"><button class="second" data-a="autrechoix">${T("Autre chose", "Something else", "Etwas anderes")}</button><button class="go" data-a="prendrepropo">${T("Remplacer", "Replace", "Ersetzen")}</button></div>`);
  }
  const noms = p.ingredients.filter((l) => !/^\s*(?:sel|poivre|salt)\b|\beau\b|cuisson|décorer/i.test(l));
  volet(`${tete(T("Remplacer", "Replace", "Ersetzen"))}
  <div class="puces" data-rang="r"><button data-a="quoi" data-v="" aria-pressed="${!R.quoi}">${T("Tout le plat", "The whole dish", "Das ganze Gericht")}</button>${noms.map((l) => `<button data-a="quoi" data-v="${esc(l)}" aria-pressed="${R.quoi === l}">${esc(nomDe(l))}</button>`).join("")}</div>
  <label class="champ">${R.quoi ? `${esc(nomDe(R.quoi))}, ${T("par quoi ?", "replace with what?", "womit ersetzen?")}` : `${esc(court(p.title))}, ${T("par quel plat ?", "replace with which dish?", "durch welches Gericht?")}`}<input id="parquoi" autocomplete="off" enterkeyhint="done" value="${esc(R.par)}" placeholder="${R.quoi ? T("mille-feuille de légumes", "vegetable bake", "Gemüseauflauf") : T("Chercher dans ton carnet", "Search your recipe book", "Im Rezeptbuch suchen")}"></label>
  ${R.erreur ? `<p class="alerte">${esc(message(R.erreur))}</p>` : ""}<div id="vsuite">${suite()}</div>`);
}
export const saisieCombo = (el) => { R.par = el.value; $("#vsuite").innerHTML = suite(); };
async function adapter() {
  const moi = R, p = C.plats[R.p]; if (R.par.trim().length < 2 || R.etat === "lecture") return;
  Object.assign(R, { par: R.par.trim(), etat: "lecture", erreur: "" }); peindre();
  try {
    const d = await cloudImport({ adapter: { title: p.title, servings: +p.servings || 0, ingredients: p.ingredients, steps: p.steps, enlever: R.quoi, mettre: R.par } }, AbortSignal.timeout(70000));
    if (d.kind !== "adapte" || !d.ingredients?.length || !d.steps?.length) throw Error("Adaptation impossible pour le moment.");
    moi.r = { ...p, title: d.title || p.title, ingredients: d.ingredients, steps: d.steps, total: "", kcal: "", proteines: "", adapte: { de: nomDe(moi.quoi), par: moi.par } }; moi.etat = "propo";
  } catch (e) { moi.etat = "choix"; moi.erreur = e.message; }
  if (R === moi && $("#volet").open) peindre();
}
const finir = (p, r) => { C.plats[p] = r; noter(); R = null; fermer(); const y = scrollY; S.rendu(); scrollTo(0, y); };

// Combo fini (« Enregistrer », ou cuisiné jusqu'au bout) : une vraie recette dans la Bibliothèque, une seule fois.
export async function creerCombo() {
  const x = recetteCombo(), cle = (r) => [r.title, r.servings, ...r.ingredients, ...r.steps].join("\n"), deja = carnet.find((r) => r.combo && cle(r) === cle(x));
  const r = deja || (await garder({ ...x, id: crypto.randomUUID(), photo: image(x) || "", horsTable: true }));
  if (r) { aller("#/recette/" + encodeURIComponent(r.id)); dire(deja ? T("Déjà dans ta Bibliothèque.", "Already in your Library.", "Schon in deiner Bibliothek.") : T("Combo ajouté à ta Bibliothèque.", "Combo added to your Library.", "Combo in deiner Bibliothek gespeichert.")); }
  return r;
}
export const actionsCombo = {
  combo(v) { S.choix = v ? [v] : []; Object.assign(S, { q: "", cat: "", fav: false, appareil: "", chercher: false }); fermer(); if (location.hash === "#/") S.rendu(); else aller("#/"); },
  fincombo() { S.choix = null; S.rendu(); },
  choisir(v) {
    const r = trouver(v), i = S.choix.indexOf(v);
    if (r.combo) return dire(T("C’est déjà un combo.", "It is already a combo.", "Das ist schon ein Combo."));
    if (!r.steps.length) return dire(T("Il lui manque les étapes. Appui long, puis Modifier.", "Its steps are missing. Long press, then Edit.", "Die Schritte fehlen. Lang drücken, dann Bearbeiten."));
    if (i >= 0) S.choix.splice(i, 1); else if (S.choix.length >= 4) return dire(T("4 plats au plus.", "4 dishes at most.", "Höchstens 4 Gerichte.")); else S.choix.push(v);
    const y = scrollY; S.rendu(); scrollTo(0, y);
  },
  regrouper() { if (cuisson?.id === "combo") finirCuisson(); C = { plats: S.choix.map((v) => structuredClone(trouver(v))) }; S.choix = null; noter(); aller("#/combo"); },
  remplacer(v) { R = { p: +v, quoi: "", par: "", etat: "choix", r: null, erreur: "" }; peindre(); },
  quoi(v) { R.quoi = v; R.par = ""; R.erreur = ""; const x = $(".puces")?.scrollLeft; peindre(); $(".puces").scrollLeft = x; if (v) $("#parquoi").focus(); },
  adapter, autrechoix() { R.etat = "choix"; peindre(); },
  prendrepropo() { finir(R.p, R.r); dire(T("Recette adaptée, étapes regroupées.", "Recipe adapted, steps combined.", "Rezept angepasst, Schritte zusammengefasst.")); },
  echanger(v) { const r = structuredClone(trouver(v)); finir(R.p, r); dire(T("Plat remplacé, étapes regroupées.", "Dish replaced, steps combined.", "Gericht ersetzt, Schritte zusammengefasst.")); },
  async gardercombo(_, b) { b.disabled = true; await creerCombo(); b.disabled = false; },
};
// Après une retouche à la main, les étapes ne correspondent plus : la liste redevient simple, sans mélanger les plats.
export const revoir = (r, avant) => { if (r.combo && (r.steps.join("\n") !== avant.steps.join("\n"))) { const { combo, ...x } = r; return x; } return r; };
