// Mixer : une partie d'une recette remplacée par une autre recette. L'IA choisit des lignes, l'app les recopie mot pour mot.
import { $, esc, ic, S, carnet, trouver, assiette, image, garder, dire, aller, volet, fermer, enTete, croix, lie } from "./noyau.js";
import { blank, scaled, normalize } from "./recette.js";
import { court, choisirLignes, adapterEtape } from "./plan.js";
import { cloudImport, smallPhoto } from "./nuage.js";
import { createurs, recettesDe, deja } from "./createurs.js";
import { lireEtapes, completee } from "./lectures.js";
import { fabriquer, nomDe } from "./combo.js";
import { T, message } from "./textes.js";

let M = { a: null, b: null, demande: "", etat: "choix", quoi: "", erreur: "", plan: null, sansIA: false }, tour = 0, q = "", place = "a";
const complet = (r) => r && r.steps.length && r.ingredients.length;
const toutes = () => [...carnet.filter((r) => !r.combo), ...createurs().flatMap(recettesDe).filter((x) => !deja(x))].map((r) => completee(r));
const nomLien = (r) => r.title || T("Lien collé", "Pasted link", "Eingefügter Link");

export function vueMixer() {
  const { a, b, etat } = M, lit = etat === "lit";
  if (etat === "apercu") return apercu();
  const assietteDe = (r, k, t) => `<button class="mx" data-a="mxchoisir" data-v="${k}" ${lit ? "disabled" : ""}><span class="plato ${r ? "" : "vide"}">${r ? assiette(r) : ic("plus", 34)}</span><i>${t}</i><b>${r ? esc(court(nomLien(r))) : T("Choisir", "Choose", "Wählen")}</b></button>`;
  const noms = a ? [...new Set(a.ingredients.filter((l) => l.length < 60 && !/^\s*(?:sel|poivre|salt)\b|\beau\b/i.test(l)).map(nomDe))].slice(0, 24) : [];
  return `${enTete(croix(S.liste, T("Fermer", "Close", "Schließen")), T("Mixer", "Mix", "Mixen"))}
  <div class="mix ${lit ? "tourne-mix" : ""}">${assietteDe(a, "a", T("Ma base", "My base", "Meine Basis"))}<span class="et">${ic("plus", 26)}</span>${assietteDe(b, "b", T("J’ajoute", "I add", "Ich füge hinzu"))}</div>
  <section class="fiche mx-f">${lit ? `<p class="aide centre" role="status">${esc(M.quoi)}</p>` : `
  <label class="champ">${T("Que veux-tu changer ?", "What do you want to change?", "Was willst du ändern?")}<textarea id="mxdemande" rows="3" maxlength="300" placeholder="${T("À la place de la polenta, mets le mille-feuille de pommes de terre", "Instead of the polenta, put the potato bake", "Statt der Polenta den Kartoffelauflauf")}">${esc(M.demande)}</textarea></label>
  ${noms.length ? `<p class="aide">${T("À la place de…", "Instead of…", "Anstelle von…")}</p><div class="jetons">${noms.map((n) => `<button data-a="mxretire" data-v="${esc(n)}">${esc(n)}</button>`).join("")}</div>` : ""}
  ${M.erreur ? `<p class="alerte" role="alert">${esc(message(M.erreur))}</p>` : ""}`}</section>
  <div class="barre"><button class="go" id="mxgo" data-a="mxlancer" ${pretAMixer() ? "" : "disabled"}>${ic("combo", 24)}${lit ? T("Je mixe…", "Mixing…", "Ich mixe…") : T("Mixer", "Mix", "Mixen")}</button></div>`;
}
const pretAMixer = () => M.a && M.b && M.demande.trim().length > 3 && M.etat !== "lit";
export const saisieMixer = (el) => { if (el.id === "mxq") { q = el.value; $("#mxliste").innerHTML = liste(); } else { M.demande = el.value; $("#mxgo").disabled = !pretAMixer(); } };

// ---------- Choisir une recette ----------
function liste() {
  const url = q.trim().match(/https?:\/\/\S+/)?.[0]; if (url) return `<button class="go" data-a="mxlien">${ic("lien", 20)}${T("Prendre ce lien", "Use this link", "Diesen Link nehmen")}</button>`;
  const n = normalize(q.trim()), autre = M[place === "a" ? "b" : "a"]?.id, l = toutes().filter((r) => r.id !== autre && (!n || normalize([r.title, r.source, ...r.ingredients].join(" ")).includes(n))).slice(0, 40);
  return l.length ? `<div class="grille-mx">${l.map((r) => `<button data-a="mxprendre" data-v="${esc(r.id)}"><span class="plato">${assiette(r)}</span><b>${esc(court(r.title))}</b></button>`).join("")}</div>` : `<p class="aide">${T("Aucune recette trouvée. Colle son lien.", "No recipe found. Paste its link.", "Kein Rezept gefunden. Füge den Link ein.")}</p>`;
}

// ---------- L'aperçu : chaque ligne se garde ou se retire d'un appui ----------
const portionsDe = () => +M.a.servings || +M.b.servings || 0;
function lignes(k, champ) {
  const r = M[k], pris = M.plan[k][champ];
  return r[champ].map((l, i) => {
    const on = pris.has(i), t = champ === "ingredients" ? scaled(l, +r.servings, portionsDe()) : k === "a" && on ? etapeA(l) : l;
    return `<li><button data-a="mxligne" data-v="${k}.${champ}.${i}" role="checkbox" aria-checked="${on}" class="${on ? (k === "b" ? "plus" : "") : "moins"}"><span class="coche">${on ? ic("ok", 16) : ""}</span><span>${lie(t)}</span></button></li>`;
  }).join("");
}
const etapeA = (l) => adapterEtape(l, M.a.ingredients.filter((_, i) => !M.plan.a.ingredients.has(i)), M.a.ingredients.filter((_, i) => M.plan.a.ingredients.has(i)), court(M.b.title));
function apercu() {
  const { a, b } = M, bloc = (k, champ) => `<h4 class="tplat"><span class="mini">${assiette(M[k])}</span>${esc(court(M[k].title))}</h4><ul class="mxl">${lignes(k, champ)}</ul>`;
  const vide = ["a", "b"].some((k) => !M.plan[k].steps.size || !M.plan[k].ingredients.size), change = +a.servings && +b.servings && a.servings !== b.servings;
  return `${enTete(`<button class="rond" data-a="mxretour" aria-label="${T("Revenir", "Back", "Zurück")}">${ic("retour")}</button>`, T("Ton mix", "Your mix", "Dein Mix"))}
  <div class="grande">${assiette({ combo: { plats: [a, b] } }, "zoom")}</div>
  <section class="fiche"><h2 class="nom">${esc(court(a.title))} + ${esc(court(b.title))}</h2><p class="src">${T("Rien d’inventé : les lignes viennent de tes deux recettes.", "Nothing made up: the lines come from your two recipes.", "Nichts erfunden: Die Zeilen stammen aus deinen zwei Rezepten.")}</p>
  ${M.sansIA ? `<p class="alerte">${T("Gemini n’a pas répondu. J’ai trié seul : vérifie les lignes.", "Gemini didn’t answer. I sorted it myself: check the lines.", "Gemini hat nicht geantwortet. Ich habe selbst sortiert: Prüfe die Zeilen.")}</p>` : ""}${change ? `<p class="alerte">${T(`Quantités de « ${esc(court(b.title))} » ramenées à ${esc(a.servings)} personnes.`, `Quantities of “${esc(court(b.title))}” adjusted to ${esc(a.servings)} people.`, `Mengen von „${esc(court(b.title))}“ auf ${esc(a.servings)} Personen angepasst.`)}</p>` : +a.servings && !+b.servings ? `<p class="alerte">${T(`Portions inconnues pour « ${esc(court(b.title))} » : quantités laissées telles quelles.`, `Servings unknown for “${esc(court(b.title))}”: quantities left as they are.`, `Portionen für „${esc(court(b.title))}“ unbekannt: Mengen bleiben, wie sie sind.`)}</p>` : ""}
  <p class="aide">${T("Touche une ligne pour la garder ou la retirer.", "Tap a line to keep or remove it.", "Tippe auf eine Zeile, um sie zu behalten oder zu entfernen.")}</p>
  <div class="titre"><h3>${T("Ingrédients", "Ingredients", "Zutaten")}</h3>${portionsDe() ? `<span class="pour">${T("Pour", "For", "Für")} ${portionsDe()}</span>` : ""}</div>${bloc("a", "ingredients")}${bloc("b", "ingredients")}
  <div class="titre"><h3>${T("Étapes", "Steps", "Schritte")}</h3></div>${bloc("a", "steps")}${bloc("b", "steps")}</section>
  <div class="barre"><button class="go" data-a="mxgarder" ${vide ? "disabled" : ""}>${T("Créer la recette", "Create the recipe", "Rezept erstellen")}</button></div>`;
}
const garderY = () => { const y = scrollY; S.rendu(); scrollTo(0, y); };
const ici = () => location.hash === "#/mixer";
const pret = (k, x) => { M[k] = structuredClone(completee(x)); M.erreur = ""; };

export const actionsMixer = {
  mixer(v) { tour++; const r = v && trouver(v); M = { a: r ? structuredClone(r) : null, b: null, demande: "", etat: "choix", quoi: "", erreur: "", plan: null, sansIA: false }; fermer(); aller("#/mixer"); },
  mixerchoix() { const [x, y] = S.choix.map(trouver); S.choix = null; this.mixer(x.id); M.b = structuredClone(y); },
  mxchoisir(k) { place = k; q = ""; volet(`<div class="vtete"><h2>${k === "a" ? T("Ma base", "My base", "Meine Basis") : T("J’ajoute", "I add", "Ich füge hinzu")}</h2><button class="rond" data-a="fermer" aria-label="${T("Fermer", "Close", "Schließen")}">${ic("x")}</button></div><label class="champ">${T("Chercher, ou coller un lien", "Search, or paste a link", "Suchen oder Link einfügen")}<input id="mxq" autocomplete="off" enterkeyhint="search" placeholder="${T("Plat, créateur ou lien", "Dish, creator or link", "Gericht, Creator oder Link")}"></label><div class="vscroll" id="mxliste">${liste()}</div>`); },
  mxprendre(v) { const r = toutes().find((x) => x.id === v); if (!r) return; pret(place, r); fermer(); S.rendu(); },
  mxlien() { const url = q.match(/https?:\/\/\S+/)[0]; pret(place, { ...blank(), id: "lien:" + url, url }); fermer(); S.rendu(); },
  mxretire(v) { M.demande = T(`À la place de « ${v} », mets « ${M.b ? nomLien(M.b) : "…"} »`, `Instead of “${v}”, put “${M.b ? nomLien(M.b) : "…"}”`, `Statt „${v}“ nimm „${M.b ? nomLien(M.b) : "…"}“`); garderY(); if (!M.b) this.mxchoisir("b"); },
  async mxlancer() {
    if (!pretAMixer()) return; const moi = ++tour, encore = () => moi === tour, dit = (t) => { M.quoi = t; if (ici()) garderY(); };
    M.etat = "lit"; M.erreur = "";
    try {
      for (const k of ["a", "b"]) if (!complet(M[k])) {
        dit(T(`Je cherche les étapes de « ${court(nomLien(M[k]))} »…`, `Looking for the steps of “${court(nomLien(M[k]))}”…`, `Ich suche die Schritte von „${court(nomLien(M[k]))}“…`));
        let lu; try { lu = await lireEtapes(M[k]); } catch (e) { throw Error(`« ${court(nomLien(M[k]))} » : ${e.message}`); }
        if (!encore()) return; M[k] = { ...completee(M[k], lu), title: M[k].title || lu.title || T("Recette", "Recipe", "Rezept") };
        if (!complet(M[k])) throw Error(`Il manque les ingrédients de « ${court(M[k].title)} ». Choisis une autre recette.`);
      }
      dit(T("Je choisis les lignes des deux recettes…", "Choosing the lines from both recipes…", "Ich wähle die Zeilen aus beiden Rezepten…"));
      const { a, b } = M, de = (r) => ({ title: r.title, ingredients: r.ingredients, steps: r.steps }); let p; M.sansIA = false;
      try { p = await cloudImport({ mixer: { a: de(a), b: de(b), demande: M.demande } }, AbortSignal.timeout(60000)); if (p.kind !== "mix") throw Error("Réponse illisible."); }
      catch (e) { if (/deux recettes/.test(e.message)) throw e; p = choisirLignes(a, b, M.demande); M.sansIA = true; }
      if (!encore()) return;
      const sauf = (l, x) => new Set(l.map((_, i) => i).filter((i) => !x.includes(i)));
      M.plan = { a: { ingredients: sauf(a.ingredients, p.retireIngredients), steps: sauf(a.steps, p.retireEtapes) }, b: { ingredients: new Set(p.ajouteIngredients), steps: new Set(p.ajouteEtapes) } };
      M.etat = "apercu"; if (ici()) { S.rendu(); scrollTo(0, 0); } else dire(T("Ton mix est prêt.", "Your mix is ready.", "Dein Mix ist bereit."));
    } catch (e) { if (!encore()) return; M.etat = "choix"; M.erreur = e.message; if (ici()) garderY(); else dire(e.message); }
  },
  mxligne(v) { const [k, champ, i] = v.split("."), s = M.plan[k][champ]; s.has(+i) ? s.delete(+i) : s.add(+i); garderY(); },
  mxretour() { M.etat = "choix"; S.rendu(); scrollTo(0, 0); },
  async mxgarder(_, bouton) {
    bouton.disabled = true;
    const plats = []; for (const k of ["a", "b"]) {
      const r = M[k], p = M.plan[k], tout = p.steps.size === r.steps.length, y = { ...r, ingredients: r.ingredients.filter((_, i) => p.ingredients.has(i)), steps: r.steps.filter((_, i) => p.steps.has(i)).map((l) => (k === "a" ? etapeA(l) : l)) };
      if (!tout) Object.assign(y, { total: "", prep: "", cook: "" }); // le temps écrit ne vaut plus
      if (!trouver(r.id) && image(r)) { try { y.photo = await smallPhoto(image(r), 160, 0.7); } catch { /* sans vignette */ } }
      plats.push(y);
    }
    const x = fabriquer(plats, { pers: portionsDe(), dernier: M.plan.a.steps.has(M.a.steps.length - 1) }), d = (r) => `${r.title}${r.source ? " (" + r.source + ")" : ""}`;
    const r = await garder({ ...x, id: crypto.randomUUID(), horsTable: true, source: "Mix", category: M.a.category || x.category, kcal: "", proteines: "", photo: image(M.a) || image(M.b) || "", cadre: image(M.a) ? M.a.cadre : M.b.cadre, notes: T(`Mix de : ${d(M.a)} et ${d(M.b)}.`, `Mix of: ${d(M.a)} and ${d(M.b)}.`, `Mix aus: ${d(M.a)} und ${d(M.b)}.`) });
    bouton.disabled = false; if (r) { M.etat = "choix"; aller("#/recette/" + encodeURIComponent(r.id)); dire(T("Ton mix est dans ta Bibliothèque.", "Your mix is in your Library.", "Dein Mix ist in deiner Bibliothek.")); }
  },
};
