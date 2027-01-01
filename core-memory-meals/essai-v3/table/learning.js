// Learning : le geste en vidéo, tes appareils, et quoi faire quand ça rate. Chaque contenu dit d'où il vient.
import { esc, ic, volet, titreEcran, dock, lienSur } from "./noyau.js";
import { partage } from "./partage.js";
import { session } from "./nuage.js";
import { APPAREILS } from "./appareils.js";
import { tete } from "./reserves.js";
import { normalize } from "./recette.js";
import { T } from "./textes.js";

const F = partage("recettes_gestes"); let redessiner = () => {}, onglet = "gestes", qui = "moi"; export const brancherLearning = (f) => { redessiner = f; };
export const connaitre = async () => { try { qui = (await session())?.id || "moi"; } catch { /* reste local */ } };
// Vidéos vérifiées une par une : elles existent et leur auteur autorise l'intégration (30.12.2026).
export const GESTES = [
  { k: "couteau", n: 1, nom: ["Choisir son couteau", "Pick your knife", "Messer wählen"], v: "SJv2MulGjDc", de: "L’atelier des Chefs", l: "fr" },
  { k: "emincer", n: 1, nom: ["Émincer", "Slice", "In Scheiben schneiden"], v: "svsuSUyFmMQ", de: "L’Académie du Goût", l: "fr", re: /\b(?:eminc|lamelle)/ },
  { k: "ciseler", n: 1, nom: ["Couper en dés", "Dice", "Würfeln"], v: "dCGS067s0zo", de: "Gordon Ramsay", l: "en", re: /\b(?:cisel|coup\w* (?:l\w*|\w+ )?.{0,30}\b(?:des|cubes)\b|en petits des|en cubes)/ },
  { k: "pates", n: 1, nom: ["Cuire des pâtes", "Cook pasta", "Pasta kochen"], v: "JshsjyFn_A4", de: "750g", l: "fr", re: /\b(?:cui\w*|cuire|plong\w*|egoutt\w*).{0,30}\b(?:pates|spaghetti|penne|linguine|tagliatelle)\b/ },
  { k: "riz", n: 2, nom: ["Riz pilaf", "Pilaf rice", "Pilawreis"], v: "XIcRcogzkvM", de: "750g", l: "fr", re: /\briz\b.{0,40}\b(?:cui|nacr|translucid)|\bcui\w*.{0,20}\briz\b/ },
  { k: "verts", n: 2, nom: ["Blanchir des légumes", "Blanch vegetables", "Gemüse blanchieren"], v: "T_vHTORdcLI", de: "750g", l: "fr", re: /\bblanchi/ },
  { k: "lentilles", n: 2, nom: ["Cuire des lentilles", "Cook lentils", "Linsen kochen"], v: "WNzulyejYw8", de: "750g", l: "fr", re: /\bcui\w*.{0,30}\blentille/ },
  { k: "champignons", n: 2, nom: ["Dorer des champignons", "Brown mushrooms", "Pilze braten"], v: "L8A_G04vb1Q", de: "L’atelier des Chefs", l: "fr", re: /\bchampignon/ },
  { k: "deglacer", n: 3, nom: ["Déglacer", "Deglaze", "Ablöschen"], v: "B23K0E0xUPI", de: "Martha Stewart", l: "en", re: /\bdeglac/ },
  { k: "reduire", n: 3, nom: ["Réduire une sauce", "Reduce a sauce", "Sauce einkochen"], v: "WIvHQoAVOtg", de: "750g", l: "fr", re: /\b(?:redui\w*\b(?! (?:le|la|a|en) (?:feu|temperature|puree|poudre))|reduct)/ },
  { k: "bechamel", n: 3, nom: ["Béchamel", "Béchamel", "Béchamel"], v: "80ymSKMw6HM", de: "750g", l: "fr", re: /\bbechamel/ },
  { k: "neige", n: 3, nom: ["Blancs en neige", "Whip egg whites", "Eischnee schlagen"], v: "GRj1Hbrc16Q", de: "750g", l: "fr", re: /\bblancs? .{0,20}\bneige/ },
];
// Le geste utile à cette étape, ou rien.
export const gesteDe = (etape) => { const t = normalize(String(etape || "")); return GESTES.find((g) => g.re?.test(t)) || null; };
const cle = (k) => k + ":" + qui, acquis = (k) => !!F.lire(cle(k));
const nom = (g) => T(...g.nom);
const NIVEAUX = () => ["", T("Les bases", "Basics", "Grundlagen"), T("Les cuissons", "Cooking", "Garen"), T("Les sauces et textures", "Sauces and textures", "Saucen und Texturen")];
export function ouvrirGeste(k) {
  const g = GESTES.find((x) => x.k === k); if (!g) return; const ok = acquis(k);
  volet(`${tete(nom(g))}<iframe class="film leçon" src="https://www.youtube-nocookie.com/embed/${g.v}?rel=0&playsinline=1" title="${esc(nom(g))}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe><p class="sources"><a href="https://www.youtube.com/watch?v=${g.v}" target="_blank" rel="noreferrer">${ic("video", 20)}${esc(g.de)}${g.l === "en" ? " · EN" : ""}</a></p><button class="${ok ? "second" : "go"} plein-l" data-a="acquis" data-v="${k}">${ic("ok", 22)}${ok ? T("Acquis. À revoir ?", "Learned. Review?", "Gelernt. Nochmal?") : T("Je sais faire", "I can do it", "Kann ich")}</button>`);
}
const SOS = [
  ["sel", ["Trop salé", "Too salty", "Versalzen"], ["Allonge avec de l’eau, du lait ou des légumes sans sel. La pomme de terre seule ne suffit pas.", "Stretch with water, milk or unsalted vegetables. A potato alone is not enough.", "Mit Wasser, Milch oder ungesalzenem Gemüse strecken. Kartoffel allein reicht nicht."], "https://ptitchef.com/dossiers/sauce-trop-liquide-trop-salee-ou-trop-epicee-comment-la-rattraper-sans-tout-recommencer-aid-41503", "Ptitchef"],
  ["piment", ["Trop épicé", "Too spicy", "Zu scharf"], ["Remplace une louche de sauce par du yaourt nature.", "Swap a ladle of sauce for plain yoghurt.", "Eine Kelle Sauce durch Naturjoghurt ersetzen."], "https://marmiton.org/trucs-et-astuces/11-astuces-pour-rattraper-un-plat-rate-s4052065.html", "Marmiton"],
  ["goutte", ["Sauce trop liquide", "Sauce too thin", "Sauce zu dünn"], ["Laisse réduire sans couvercle, ou lie avec un peu de fécule délayée à froid.", "Reduce uncovered, or thicken with starch mixed in cold water.", "Offen einkochen oder mit kalt angerührter Stärke binden."], "https://ptitchef.com/dossiers/sauce-trop-liquide-trop-salee-ou-trop-epicee-comment-la-rattraper-sans-tout-recommencer-aid-41503", "Ptitchef"],
  ["bol", ["Sauce trop grasse", "Sauce too fatty", "Sauce zu fettig"], ["Laisse reposer 5 min, puis retire le gras à la louche.", "Rest 5 min, then skim the fat with a ladle.", "5 Min. ruhen lassen, dann Fett abschöpfen."], "https://mamiefaitmaison.fr/astuce-rattraper-sauce-salee-liquide-grasse", "Mamie fait maison"],
  ["fouet", ["Mayonnaise ratée", "Split mayonnaise", "Mayo geronnen"], ["Un jaune neuf dans un bol propre, puis verse la sauce ratée en filet en fouettant.", "Fresh yolk in a clean bowl, then whisk in the split sauce slowly.", "Neues Eigelb, dann die Sauce langsam einrühren."], "https://grands-meres.net/mayonnaise", "Grands-mères"],
  ["flamme", ["Fond brûlé", "Burnt bottom", "Angebrannt"], ["Change vite de casserole sans gratter le fond.", "Move to another pot, do not scrape.", "In einen anderen Topf umfüllen, nicht kratzen."], "https://restaurant-tonnelle.fr/astuces-chef/les-methodes-infaillibles-pour-corriger-un-plat-rate-2.php", "La Tonnelle"],
  ["viande", ["Viande trop cuite", "Overcooked meat", "Fleisch zu trocken"], ["Hache-la pour un parmentier ou des lasagnes.", "Mince it for shepherd’s pie or lasagne.", "Hacken, für Auflauf oder Lasagne."], "https://estrepublicain.fr/magazine-cuisine-et-vins/2023/01/31/des-astuces-simples-pour-rattraper-vos-plats-rates", "L’Est Républicain"],
];
const min = (s) => Math.round(s / 60) + " min";
function appareils() {
  return Object.entries(APPAREILS).map(([k, a]) => { const t = [a.vitesse && ["vitesse", "1–" + a.vitesse], a.tempMax && ["thermo", `${a.tempMin}–${a.tempMax} °C`], a.dureeMax && ["minuterie", a.dureeMin ? `${a.dureeMin / 60}–${min(a.dureeMax)}` : "≤ " + min(a.dureeMax)]].filter(Boolean);
    return `<section class="app-f"><h2>${ic(k === "mc" ? "robot" : k === "hys" ? "thermo" : k === "riz" ? "bol" : "minuterie", 30)}${esc(a.nom)}</h2>${t.length ? `<div class="tuiles">${t.map(([i, x]) => `<div>${ic(i, 28)}<strong>${x}</strong></div>`).join("")}</div>` : ""}${lienSur(a.notice) ? `<p class="sources"><a href="${esc(a.notice)}" target="_blank" rel="noreferrer">${ic("livre", 20)}${T("Notice", "Manual", "Anleitung")} ${esc(a.modele)}</a></p>` : `<p class="aide">${T("Modèle inconnu : aucun réglage affiché.", "Model unknown: no setting shown.", "Modell unbekannt: keine Einstellung.")}</p>`}</section>`; }).join("");
}
export function vueLearning() {
  const o = (k, t) => `<button data-a="longlet" data-v="${k}" aria-pressed="${onglet === k}">${t}</button>`, N = NIVEAUX(), su = GESTES.filter((g) => acquis(g.k)).length;
  const corps = onglet === "sos" ? `<div class="sos">${SOS.map(([i, t, x, u, s]) => `<details><summary>${ic(i, 30)}<b>${T(...t)}</b>${ic("bas", 18)}</summary><p>${T(...x)}</p><a href="${u}" target="_blank" rel="noreferrer">${esc(s)}</a></details>`).join("")}</div>` : onglet === "appareils" ? appareils()
    : `<div class="avance" role="progressbar" aria-valuemin="0" aria-valuemax="${GESTES.length}" aria-valuenow="${su}" aria-label="${T("Gestes acquis", "Skills learned", "Gelernt")}"><i style="transform:scaleX(${(su / GESTES.length).toFixed(3)})"></i></div>${[1, 2, 3].map((n) => `<section><div class="titre"><h2>${N[n]}</h2><span>${GESTES.filter((g) => g.n === n && acquis(g.k)).length} / ${GESTES.filter((g) => g.n === n).length}</span></div><div class="gestes">${GESTES.filter((g) => g.n === n).map((g) => `<button data-a="geste" data-v="${g.k}"><span class="ph"><img src="https://i.ytimg.com/vi/${g.v}/hqdefault.jpg" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer"><i>${ic(acquis(g.k) ? "ok" : "lecture", 20)}</i></span><b>${nom(g)}</b></button>`).join("")}</div></section>`).join("")}`;
  return `${titreEcran(T("Apprendre", "Learn", "Lernen"))}<div class="accueil"><div class="rayons serre">${o("gestes", T("Gestes", "Skills", "Techniken"))}${o("appareils", T("Appareils", "Appliances", "Geräte"))}${o("sos", "SOS")}</div>${corps}</div><div class="pied"></div>${dock("learning")}`;
}
export const actionsLearning = {
  longlet(v) { onglet = v; redessiner(); }, geste(v) { ouvrirGeste(v); },
  acquis(v) { F.ecrire({ [cle(v)]: acquis(v) ? null : { ok: true } }); navigator.vibrate?.(10); document.querySelector("#volet").close(); redessiner(); },
};
