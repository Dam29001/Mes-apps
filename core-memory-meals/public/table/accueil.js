// Accueil : le plat du jour, la cuisine à reprendre, la semaine, les derniers imports. Et le Planning de la famille.
import { $, esc, ic, carnet, trouver, titreEcran, dock, volet, fermer, dire } from "./noyau.js";
import { titre } from "./langue.js";
import { normalize } from "./recette.js";
import { C, actifs } from "./cuisson.js";
import { lignesMinuteurs } from "./cuisine.js";
import { aujourdhui, groupes, platDu, choisirPlat, repasActifs, plusTard, jourDe } from "./semaine.js";
import { nomRepas } from "./famille.js";
import { enReserve, aAcheter } from "./reserves.js";
import { besoins, face } from "./aliments.js";
import { recetteCombo } from "./combo.js";
import { rond } from "./assiettes.js";
import { T, langueUI } from "./textes.js";

const locale = () => ({ fr: "fr-CH", en: "en-GB", de: "de-CH" })[langueUI()];
const nomJour = (d, long) => { const s = new Intl.DateTimeFormat(locale(), { timeZone: "UTC", weekday: long ? "long" : "short" }).format(Date.parse(d + "T00:00:00Z")).replace(".", ""); return s[0].toUpperCase() + s.slice(1); };
let vole = new Set(), R = "soir", D = ""; // les plats qui viennent se poser, le repas et le jour montrés
export const poserVol = (l) => l.forEach((d) => vole.add(d));
const plat = (d, m = "soir") => { const id = platDu(d, m); return id ? trouver(id) : null; };
// Jusqu'à trois plats faisables avec ce qu'il y a déjà : au moins la moitié des ingrédients en réserve, le moins de manques d'abord.
function ideesReserves(sauf) {
  const s = enReserve(); if (s.length < 3) return [];
  return carnet.filter((r) => r.id !== sauf && !r.combo && r.steps.length && r.ingredients.length).map((r) => { const f = face(besoins(r), s); return { r, manque: f.filter((x) => !x.stock).length, sur: f.length }; }).filter((x) => x.sur && x.manque * 2 <= x.sur).sort((a, b) => a.manque - b.manque || (a.r.id < b.r.id ? -1 : 1)).slice(0, 3);
}
// Une cuisson en cours : elle se reprend depuis la cuisine.
export function reprise() {
  const r = C && (C.id === "combo" ? recetteCombo() : trouver(C.id)); if (!r) return "";
  return `<section class="reprise"><button class="reprend" data-a="cuisiner" data-v="${esc(C.id)}">${rond(r)}<span><b>${T("Reprendre la cuisine", "Resume cooking", "Weiterkochen")}</b>${T("Étape", "Step", "Schritt")} ${Math.min(C.etape + 1, r.steps.length)} / ${r.steps.length}</span>${ic("suite", 22)}</button>${actifs().length ? `<div id="mns">${lignesMinuteurs()}</div>` : ""}</section>`;
}
// Le planning : deux semaines en ronds, puis les repas du jour touché.
function jour(d, auj, m, i) {
  const r = plat(d, m);
  return `<button class="jour-c${d === auj ? " auj" : ""}${d < auj ? " passe" : ""}" data-a="pjour" data-v="${d}" aria-pressed="${d === D}" aria-label="${esc(`${nomJour(d, true)} ${+d.slice(8)}${r ? " : " + titre(r) : ""}`)}"><i>${nomJour(d)[0]}</i><span class="${r && vole.has(d) ? "vole" : ""}" style="--i:${i}">${r ? rond(r) : +d.slice(8)}</span></button>`;
}
// Vue uniquement. La priorité trie des groupes entiers, jamais les repas enregistrés.
function apercuSemaine(auj, m) {
  const { ordre } = groupes(auj);
  const groupe = ({ k, jours }, rang) => {
    const nom = k === "dim" ? T("Prépa dimanche", "Sunday prep", "Prep Sonntag") : T("Prépa mercredi", "Wednesday prep", "Prep Mittwoch");
    const cases = jours.map((d,i) => {
      const r = plat(d,m), date = nomJour(d) + " " + Number(d.slice(-2));
      const nomPlat = r ? titre(r) : T("Choisir", "Choose", "Wählen");
      return `<button data-a="jour" data-v="${d}" data-r="${m}" aria-label="${esc(date+" · "+nomRepas(m)+" · "+nomPlat)}">
        <span>${esc(date)}</span><span class="ap-photo${r && vole.has(d)?" vole":""}" style="--i:${i}">${r?rond(r):ic("plus",24)}</span>
        <span class="ap-plat">${esc(nomPlat)}</span></button>`;
    }).join("");
    return `<section data-prepa="${k}" class="ap-groupe${rang?"":" prioritaire"}">
      <h3><a href="#/prepa/${k}">${nom}${ic("suite",20)}</a></h3><div class="ap-cases">${cases}</div></section>`;
  };
  return `<section class="apercu"><div class="lab"><h2>${T("Ma semaine", "My week", "Meine Woche")}</h2><span>${nomRepas(m)}</span></div>
    ${ordre.map(groupe).join("")}<p class="aide">${T("Week-end libre", "Free weekend", "Freies Wochenende")}</p></section>`;
}

export function vuePlanning() {
  const auj = aujourdhui(), lundi = plusTard(auj, -jourDe(auj)), rs = repasActifs(), m = rs.includes("soir") ? "soir" : rs[0]; if (D < lundi || D > plusTard(lundi, 13)) D = auj;
  const nom = new Intl.DateTimeFormat(locale(), { timeZone: "UTC", weekday: "short", day: "numeric", month: "long" }).format(Date.parse(D + "T00:00:00Z")).replace(".", ""), idees = ideesReserves(platDu(D, m)), courses = aAcheter().length;
  const semaine = (k) => `<div>${Array.from({ length: 7 }, (_, i) => jour(plusTard(lundi, k * 7 + i), auj, m, i)).join("")}</div>`, h = `${titreEcran(nom[0].toUpperCase() + nom.slice(1), `<a class="rond" href="#/mois" aria-label="${T("Ce qu’on a mangé", "What we ate", "Was wir gegessen haben")}">${ic("bilan", 24)}</a><button class="rond" data-a="foyer" aria-label="${T("Qui mange", "Who eats", "Wer isst")}">${ic("famille", 24)}</button>`)}
  <div class="bande" id="semaine" data-rang="jours">${semaine(0)}${semaine(1)}</div><i class="poignee"></i>
  <div class="accueil">${rs.map((x) => { const r = plat(D, x), lab = nomRepas(x); return `<section class="repas-d"><div class="lab"><h2>${lab}</h2><button class="rond" data-a="jour" data-r="${x}" data-v="${D}" aria-label="${r ? T("Changer", "Change", "Ändern") : T("Choisir un plat", "Choose a dish", "Gericht wählen")} · ${lab}">${ic(r ? "change" : "plus", 24)}</button></div>${r ? `<a class="servi" href="#/recette/${encodeURIComponent(r.id)}" data-plat="${esc(r.id)}">${rond(r)}<b>${esc(titre(r))}</b></a>` : `<button class="vide-r" data-a="jour" data-r="${x}" data-v="${D}" aria-label="${T("Choisir un plat", "Choose a dish", "Gericht wählen")} · ${lab}">${ic("plus", 28)}</button>`}</section>`; }).join("")}
  ${idees.length ? `<section><div class="lab"><h2>${T("Avec mes réserves", "From my pantry", "Aus meinem Vorrat")}</h2></div><div class="idees-r">${idees.map(({ r: x, manque }) => `<a href="#/recette/${encodeURIComponent(x.id)}" data-plat="${esc(x.id)}">${rond(x)}<b>${esc(titre(x))}</b><span aria-label="${manque} ${T("à acheter", "to buy", "zu kaufen")}">${manque ? `${ic("panier", 18)}${manque}` : ic("ok", 18)}</span></a>`).join("")}</div></section>` : ""}
  <div class="choix-3"><button data-a="proposer" data-v="${m}">${ic("toque", 26)}${T("Proposer", "Suggest", "Vorschlag")}</button><a href="#/prepa/${groupes(auj).ordre[0].k}">${ic("couverts", 26)}${T("Prépa", "Prep", "Prep")}</a>${courses ? `<a href="#/courses">${ic("panier", 26)}${T("Courses", "Shopping", "Einkauf")} · ${courses}</a>` : `<button data-a="coursesemaine">${ic("panier", 26)}${T("Courses", "Shopping", "Einkauf")}</button>`}</div>${apercuSemaine(auj,m)}</div><div class="pied"></div>${dock("planning")}`;
  vole = new Set(); return h;
}

// ---------- Choisir le plat d'un jour ----------
let J = "";
export function listeJour(q = "") {
  const n = normalize(q.trim()), l = carnet.filter((r) => !n || normalize([r.title, titre(r), ...r.ingredients].join(" ")).includes(n));
  return l.map((r) => `<button class="choix-j" data-a="jourplat" data-v="${esc(r.id)}" aria-pressed="${platDu(J, R) === r.id}">${rond(r)}<span>${esc(titre(r) || T("Sans titre", "Untitled", "Ohne Titel"))}</span></button>`).join("") || `<p class="aide">${T("Aucune recette trouvée.", "No recipe found.", "Kein Rezept gefunden.")}</p>`;
}
let redessiner = () => {};
export const brancherAccueil = (f) => { redessiner = f; };
const changer = (d, id, mot) => { const defaire = choisirPlat(d, id, R); if (id) vole.add(d); fermer(); redessiner(); dire(mot, () => { defaire(); redessiner(); }); };
function ouvrirJour(d) {
  J = d; const r = plat(d, R);
  volet(`<div class="vtete"><h2>${nomJour(d, true)} ${+d.slice(8)}${R === "soir" ? "" : " · " + nomRepas(R)}</h2><button class="rond" data-a="fermer" aria-label="${T("Fermer", "Close", "Schließen")}">${ic("x")}</button></div>${carnet.length > 6 ? `<label class="champ"><input id="jq" type="search" autocomplete="off" placeholder="${T("Chercher un plat", "Search a dish", "Gericht suchen")}" aria-label="${T("Chercher un plat", "Search a dish", "Gericht suchen")}"></label>` : ""}<div class="vscroll grille-3" id="jliste">${listeJour()}</div>${r ? `<div class="deux"><button class="second" data-a="jourplat" data-v="">${T("Retirer", "Remove", "Entfernen")}</button><a class="go" href="#/recette/${encodeURIComponent(r.id)}">${T("Voir la recette", "Open recipe", "Rezept öffnen")}</a></div>` : ""}`);
}
export const actionsAccueil = {
  jour(d, b) { R = b?.dataset.r || "soir"; ouvrirJour(d); }, pjour(d) { D = d; redessiner(); },
  jourplat(id) { changer(J, id, id ? `${nomJour(J, true)} : ${titre(trouver(id))}` : T("Plat retiré.", "Dish removed.", "Gericht entfernt.")); },
};
// Minuit ou retour dans l'app : le planning revient sur aujourd'hui.
let vu = aujourdhui();
export function verifierJour() { const auj = aujourdhui(); if (auj === vu) return; vu = auj; D = auj; if (!$("#semaine")) return;
  const positions = new Map([...document.querySelectorAll("[data-prepa]")].map(el=>[el.dataset.prepa,el.getBoundingClientRect().top]));
  const premier = $("[data-prepa]")?.dataset.prepa;
  redessiner();
  if (premier === $("[data-prepa]")?.dataset.prepa || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  for (const el of document.querySelectorAll("[data-prepa]")){
    const dy = positions.get(el.dataset.prepa) - el.getBoundingClientRect().top;
    if (dy) el.animate([{transform:"translateY("+dy+"px)"},{transform:"none"}],{duration:180,easing:"cubic-bezier(.2,.8,.2,1)"});
  } }
