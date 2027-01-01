// Accueil : le plat du jour, la cuisine à reprendre, la semaine, les derniers imports. Et le Planning de la famille.
import { $, esc, ic, carnet, trouver, image, hautA8, dock, volet, fermer, dire, fois } from "./noyau.js";
import { barreRecherche, cartes, gardees } from "./vues.js";
import { titre } from "./langue.js";
import { minutes, dureeCourte, normalize } from "./recette.js";
import { C, actifs } from "./cuisson.js";
import { lignesMinuteurs } from "./cuisine.js";
import { L, statut, court } from "./suivi.js";
import { aujourdhui, groupes, platDu, choisirPlat, repasActifs } from "./semaine.js";
import { nomRepas, ligneFoyer } from "./famille.js";
import { enReserve, aAcheter } from "./reserves.js";
import { besoins, face } from "./aliments.js";
import { recetteCombo } from "./combo.js";
import { rond } from "./assiettes.js";
import { T, langueUI } from "./textes.js";

const locale = () => ({ fr: "fr-CH", en: "en-GB", de: "de-CH" })[langueUI()];
const nomJour = (d, long) => { const s = new Intl.DateTimeFormat(locale(), { timeZone: "UTC", weekday: long ? "long" : "short" }).format(Date.parse(d + "T00:00:00Z")).replace(".", ""); return s[0].toUpperCase() + s.slice(1); };
let vole = new Set(), entree = true, R = "soir"; // les plats qui viennent se poser, et le repas affiché
export const poserVol = (l) => l.forEach((d) => vole.add(d));
const plat = (d, m = "soir") => { const id = platDu(d, m); return id ? trouver(id) : null; };
function jour(d, i, auj, m) {
  const r = plat(d, m), t = r ? titre(r) || "Sans titre" : T("Choisir", "Choose", "Wählen"), pose = r && (entree || vole.has(d));
  return `<button class="repas-j${d === auj ? " auj" : ""}" data-a="jour" data-r="${m}" data-v="${d}" aria-label="${esc(`${nomJour(d, true)} ${+d.slice(8)} : ${r ? titre(r) : T("choisir un plat", "choose a dish", "Gericht wählen")}`)}"><span class="j">${nomJour(d)}</span><span class="pose${pose ? " vole" : ""}" style="--i:${i}">${r ? rond(r) : `<i class="plus-j">${ic("plus", 22)}</i>`}</span><span class="n">${esc(t)}</span></button>`;
}
export function semaine(m = "soir") {
  const auj = aujourdhui(), g = groupes(auj); let i = 0;
  const h = `<div class="prepas">${g.ordre.map(({ k, jours }, n) => `<section class="prepa-g ${k}${n ? "" : " devant"}" data-groupe="${k}"><h3>${k === "dim" ? T("Prépa dimanche", "Sunday prep", "Prep Sonntag") : T("Prépa mercredi", "Wednesday prep", "Prep Mittwoch")}</h3><div>${jours.map((d) => jour(d, i++, auj, m)).join("")}</div></section>`).join("")}</div>`;
  vole = new Set(); entree = false; return h;
}
// Rien de prévu : une recette de ta Bibliothèque, la même toute la journée, d'abord celles jamais cuisinées.
function idee(auj) {
  const l = carnet.filter((r) => r.steps.length && !r.combo && image(r)), neuves = l.filter((r) => !fois(r.id)), c = neuves.length ? neuves : l;
  return c.length ? [...c].sort((a, b) => (a.id < b.id ? -1 : 1))[Math.floor(Date.parse(auj) / 864e5) % c.length] : null;
}
// Jusqu'à trois plats faisables avec ce qu'il y a déjà : au moins la moitié des ingrédients en réserve, le moins de manques d'abord.
function ideesReserves(sauf) {
  const s = enReserve(); if (s.length < 3) return [];
  return carnet.filter((r) => r.id !== sauf && !r.combo && r.steps.length && r.ingredients.length).map((r) => { const f = face(besoins(r), s); return { r, manque: f.filter((x) => !x.stock).length, sur: f.length }; }).filter((x) => x.sur && x.manque * 2 <= x.sur).sort((a, b) => a.manque - b.manque || (a.r.id < b.r.id ? -1 : 1)).slice(0, 3);
}
export function vueAccueil() {
  const auj = aujourdhui(), prevu = plat(auj), r = prevu || idee(auj), enCours = C && (C.id === "combo" ? recetteCombo() : trouver(C.id)), t = r && dureeCourte(minutes(r));
  const attente = L.filter((x) => !["table", "deja"].includes(statut(x))).sort((a, b) => b.t - a.t).slice(0, 2);
  const neufs = gardees().filter((x) => trouver(x.id) && x.id !== r?.id).slice(0, attente.length ? 2 : 4);
  const idees = ideesReserves(r?.id), courses = aAcheter().length;
  return `${hautA8()}<div class="accueil"><h1>${!r ? T("On mange quoi ce soir ?", "What’s for dinner?", "Was essen wir heute?") : prevu ? T("Ce soir, on mange…", "Tonight we eat…", "Heute Abend gibt es…") : T("Une idée pour ce soir", "An idea for tonight", "Eine Idee für heute")}</h1>
  ${enCours ? `<section class="reprise"><button class="notice-a gros" data-a="cuisiner" data-v="${esc(C.id)}">${ic("couverts", 24)}<span><b>${T("Reprendre la cuisine", "Resume cooking", "Weiterkochen")}</b>${esc(titre(enCours))} · ${T("étape", "step", "Schritt")} ${Math.min(C.etape + 1, enCours.steps.length)} / ${enCours.steps.length}</span>${ic("suite", 22)}</button>${actifs().length ? `<div id="mns">${lignesMinuteurs()}</div>` : ""}</section>` : ""}
  ${r ? `<section class="hero sert"><a href="#/recette/${encodeURIComponent(r.id)}" data-plat="${esc(r.id)}" aria-label="${esc(titre(r))}">${rond(r)}</a><div><h2>${esc(titre(r))}</h2>${t || fois(r.id) ? `<span>${[t, fois(r.id) && `${T("Cuisiné", "Cooked", "Gekocht")} ${fois(r.id)} ${T("fois", "×", "×")}`].filter(Boolean).join(" · ")}</span>` : ""}<a class="go" href="#/recette/${encodeURIComponent(r.id)}">${T("Cuisiner", "Cook", "Kochen")}${ic("suite", 20)}</a></div></section>`
    : `<section class="vide-a"><p>${T("Ta Bibliothèque est vide. Colle le lien d’une recette pour commencer.", "Your library is empty. Paste a recipe link to start.", "Deine Bibliothek ist leer. Füge einen Rezeptlink ein.")}</p><a class="go" href="#/importer">${ic("plus", 20)}${T("Importer", "Import", "Import")}</a></section>`}
  ${barreRecherche("hq")}
  ${carnet.length ? `<section><div class="titre"><h2>${T("Ma semaine", "My week", "Meine Woche")}</h2><a class="texte" href="#/planning">${T("Planning", "Plan", "Plan")}${ic("suite", 18)}</a></div><div id="semaine">${semaine()}</div></section>` : ""}
  ${idees.length ? `<section><div class="titre"><h2>${T("Avec mes réserves", "From my pantry", "Aus meinem Vorrat")}</h2><a class="texte" href="#/reserves">${T("Réserves", "Pantry", "Vorrat")}${ic("suite", 18)}</a></div><div class="idees-r">${idees.map(({ r: x, manque }) => `<a href="#/recette/${encodeURIComponent(x.id)}" data-plat="${esc(x.id)}">${rond(x)}<b>${esc(titre(x))}</b><span>${manque ? `${ic("panier", 18)}${manque}` : ic("ok", 18)}</span></a>`).join("")}</div></section>` : ""}
  ${courses ? `<a class="ligne" href="#/courses">${ic("panier", 24)}<span>${T("Mes courses", "Shopping list", "Einkaufsliste")}</span><b>${courses}</b>${ic("suite", 18)}</a>` : ""}
  ${neufs.length || attente.length ? `<section><div class="titre"><h2>${T("Derniers imports", "Recent imports", "Letzte Importe")}</h2><a class="texte" href="#/bibliotheque">${T("Toutes", "All", "Alle")}${ic("suite", 18)}</a></div>${attente.map((x) => `<a class="ligne" href="#/importer">${ic("lien", 20)}<span>${esc(x.r?.title || x.titre || court(x.lien))}</span><b>${x.etat === "partiel" ? T("À compléter", "Incomplete", "Unvollständig") : T("En lecture", "Reading", "Wird gelesen")}</b></a>`).join("")}${neufs.length ? cartes(neufs, { lien: (x) => "#/recette/" + encodeURIComponent(x.id), assiettes: true }) : ""}</section>` : ""}</div><div class="pied"></div>${dock("accueil")}`;
}
export function vuePlanning() {
  const auj = aujourdhui(), g = groupes(auj), rs = repasActifs(); if (!rs.includes(R)) R = rs.includes("soir") ? "soir" : rs[0];
  return `${hautA8()}<div class="accueil"><h1>${T("Ma semaine", "My week", "Meine Woche")}</h1>${rs.length > 1 ? `<div class="rayons serre">${rs.map((r) => `<button data-a="repas" data-v="${r}" aria-pressed="${r === R}">${nomRepas(r)}</button>`).join("")}</div>` : ""}<div id="semaine">${semaine(R)}</div>
  <section><div class="titre"><h2>Week-end</h2><span>${T("Cuisine libre", "Open menu", "Freie Küche")}</span></div><div class="wk">${g.weekend.map((d, i) => { const r = plat(d, R); return `<button data-a="jour" data-r="${R}" data-v="${d}">${r ? rond(r) : `<i class="plus-j">${ic("plus", 22)}</i>`}<span><b>${nomJour(d, true)}</b>${esc(r ? titre(r) : T("Choisir", "Choose", "Wählen"))}</span></button>`; }).join("")}</div></section>
  <div class="choix-3"><button data-a="proposer" data-v="${R}">${ic("toque", 28)}${T("Proposer", "Suggest", "Vorschlag")}</button><a href="#/prepa/${g.ordre[0].k}">${ic("couverts", 28)}${T("Prépa", "Prep", "Prep")}</a><button data-a="coursesemaine">${ic("panier", 28)}${T("Courses", "Shopping", "Einkauf")}</button></div>
  <a class="ligne" href="#/mois">${ic("agenda", 24)}<span>${T("Ce qu’on a mangé", "What we ate", "Was wir gegessen haben")}</span>${ic("suite", 18)}</a>${ligneFoyer()}</div><div class="pied"></div>${dock("planning")}`;
}

// ---------- Choisir le plat d'un jour ----------
let J = "";
export function listeJour(q = "") {
  const n = normalize(q.trim()), l = carnet.filter((r) => !n || normalize([r.title, titre(r), ...r.ingredients].join(" ")).includes(n));
  return l.map((r) => `<button class="choix-j" data-a="jourplat" data-v="${esc(r.id)}" aria-pressed="${platDu(J, R) === r.id}">${rond(r)}<span>${esc(titre(r) || "Sans titre")}</span></button>`).join("") || `<p class="aide">${T("Aucune recette trouvée.", "No recipe found.", "Kein Rezept gefunden.")}</p>`;
}
let redessiner = () => {};
export const brancherAccueil = (f) => { redessiner = f; };
const changer = (d, id, mot) => { const defaire = choisirPlat(d, id, R); if (id) vole.add(d); fermer(); redessiner(); dire(mot, () => { defaire(); redessiner(); }); };
function ouvrirJour(d) {
  J = d; const r = plat(d, R);
  volet(`<div class="vtete"><h2>${nomJour(d, true)} ${+d.slice(8)}${R === "soir" ? "" : " · " + nomRepas(R)}</h2><button class="rond" data-a="fermer" aria-label="${T("Fermer", "Close", "Schließen")}">${ic("x")}</button></div>${carnet.length > 6 ? `<label class="champ"><input id="jq" type="search" autocomplete="off" placeholder="${T("Chercher un plat", "Search a dish", "Gericht suchen")}" aria-label="${T("Chercher un plat", "Search a dish", "Gericht suchen")}"></label>` : ""}<div class="vscroll" id="jliste">${listeJour()}</div>${r ? `<div class="deux"><button class="second" data-a="jourplat" data-v="">${T("Retirer", "Remove", "Entfernen")}</button><a class="go" href="#/recette/${encodeURIComponent(r.id)}">${T("Voir la recette", "Open recipe", "Rezept öffnen")}</a></div>` : ""}`);
}
export const actionsAccueil = {
  jour(d, b) { R = b?.dataset.r || "soir"; ouvrirJour(d); }, repas(v) { R = v; redessiner(); },
  jourplat(id) { changer(J, id, id ? `${nomJour(J, true)} : ${titre(trouver(id))}` : T("Plat retiré.", "Dish removed.", "Gericht entfernt.")); },
};
// Minuit ou retour dans l'app : si la priorité a changé, les groupes entiers glissent à leur nouvelle place.
let vu = aujourdhui();
export function verifierJour() {
  const auj = aujourdhui(); if (auj === vu) return; vu = auj;
  const el = $("#semaine"); if (!el) return;
  const avant = [...el.querySelectorAll("[data-groupe]")].map((x) => [x.dataset.groupe, x.getBoundingClientRect()]);
  redessiner(); if (matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  for (const [k, a] of avant) { const x = document.querySelector(`[data-groupe="${k}"]`), b = x?.getBoundingClientRect(); if (x && (a.left !== b.left)) x.animate([{ transform: `translateX(${a.left - b.left}px)` }, { transform: "none" }], { duration: 180, easing: "cubic-bezier(.2,.8,.2,1)" }); }
}
