// En cuisine : une action à la fois, d'abord l'image. Photo ou extrait du Reel, pictos des réglages, ingrédients utiles, cadrans.
import { esc, ic, lie, image, photoEtape, photosEtapes, lienSur } from "./noyau.js";
import { chrono, durees, ingredientsDe, partager, scaled } from "./recette.js";
import { traduite } from "./langue.js";
import { extrait, vueExtrait, etatExtrait } from "./extraits.js";
import { platDe } from "./combo.js";
import { lienOrigine } from "./fiche.js";
import { C, actifs } from "./cuisson.js";
import { APPAREILS, appareilDe, verdict } from "./appareils.js";
import { visuel, imageDe } from "./visuels.js";
import { T } from "./textes.js";
import { gesteDe } from "./learning.js";

export const duree = (s) => (s >= 3600 ? Math.floor(s / 3600) + " h" + (s % 3600 ? " " + String(Math.round((s % 3600) / 60)).padStart(2, "0") : "") : s >= 60 ? (s % 60 ? chrono(s) : s / 60 + " min") : s + " s");
const etapeN = (e) => `${T("Étape", "Step", "Schritt")} ${e + 1}`;
// Une ligne par minuteur, celui qui sonne en premier. Même bloc en cuisine et sur l'accueil.
export const lignesMinuteurs = (nom = () => "") => actifs().map((m) => `<div class="mn${m.fini ? " fini" : ""}"><button class="mn-e" data-a="versetape" data-v="${m.e}"><span>${esc(nom(m.e) || etapeN(m.e))} · ${duree(m.s)}</span><strong class="tab" data-mn="${m.i}" ${m.fini ? 'role="status"' : ""}>${m.fini ? T("C’est prêt", "Ready", "Fertig") : chrono(Math.ceil(m.reste))}</strong></button>${m.fini ? "" : `<button class="carre" data-a="mnpause" data-v="${m.i}" aria-label="${m.marche ? T("Mettre en pause", "Pause", "Pause") : T("Reprendre", "Resume", "Weiter")}">${ic(m.marche ? "pause" : "lecture", 20)}</button>`}<button class="carre" data-a="mnstop" data-v="${m.i}" aria-label="${m.fini ? T("Fermer", "Close", "Schließen") : T("Arrêter ce minuteur", "Stop this timer", "Timer stoppen")}">${ic(m.fini ? "ok" : "x", 20)}</button></div>`).join("");

const PICTO = [["vitesse", /^(?:Vitesse|Speed|Stufe)$/], ["thermo", /^Temp/], ["gauche", /^(?:Rotation|Blade|Drehung)$/], ["turbo", /^Turbo$/], ["minuterie", /^(?:Durée|Time|Dauer)$/]];
const pictoDe = (n) => PICTO.find(([, re]) => re.test(n))?.[0] || "robot";
const appareilVu = (r) => C?.appareil ?? appareilDe(r);
// Les réglages en grosses tuiles : un picto, une valeur. Le nom reste lu par le lecteur d'écran.
function tuiles(r, e, avecCadran) {
  const k = appareilVu(r), v = k && verdict(k, r, r.steps[e]); if (!v || !v.badges.length) return "";
  const b = v.badges.filter(([n]) => !(avecCadran && pictoDe(n) === "minuterie")), bloque = v.etat === "bloque";
  return `<div class="tuiles${bloque ? " bloque" : ""}">${b.map(([n, x]) => `<div role="img" aria-label="${esc(n)} : ${esc(x)}">${ic(pictoDe(n), 30)}<strong>${lie(x)}</strong></div>`).join("")}${bloque ? `<button data-a="robot" aria-label="${T("Réglage bloqué : pourquoi ?", "Setting blocked: why?", "Einstellung gesperrt: warum?")}">${ic("cadenas", 30)}<strong>${T("Bloqué", "Blocked", "Gesperrt")}</strong></button>` : ""}</div>`;
}
// Le volet du robot : choisir l'appareil, et d'où vient le réglage.
export function voletRobot(r, e) {
  const k = appareilVu(r), v = k && verdict(k, r, r.steps[e]), a = APPAREILS[k];
  return `<div class="vtete"><h2>${T("Appareil", "Appliance", "Gerät")}</h2><button class="rond" data-a="fermer" aria-label="${T("Fermer", "Close", "Schließen")}">${ic("x")}</button></div><div class="apps">${Object.entries(APPAREILS).map(([x, y]) => `<button data-a="appareil" data-v="${x}" aria-pressed="${x === k}">${ic(x === "mc" ? "robot" : x === "hys" ? "thermo" : x === "riz" ? "bol" : "minuterie", 30)}${esc(y.court)}</button>`).join("")}</div>
  ${v ? `<p class="notice-a">${ic(v.etat === "ok" ? "ok" : "cadenas", 20)}<span>${esc(v.raison)}${lienSur(a.notice) && v.badges.length ? ` <a href="${esc(a.notice)}" target="_blank" rel="noreferrer">${T("Notice", "Manual", "Anleitung")}</a>` : ""}</span></p>` : ""}`;
}
// Un cadran par minuteur : le cercle se vide. Toucher = pause. Ceux des autres étapes portent leur numéro.
const cadran = (m, e) => `<div class="mn cad${m.fini ? " fini" : ""}${m.marche || m.fini ? "" : " pause"}"><button class="rond-t" data-a="${m.fini ? "mnstop" : "mnpause"}" data-v="${m.i}" data-arc="${m.i}" style="--p:${(m.reste / m.s).toFixed(4)}" aria-label="${etapeN(m.e)}, ${m.fini ? T("c’est prêt, fermer", "ready, close", "fertig, schließen") : m.marche ? T("mettre en pause", "pause", "Pause") : T("reprendre", "resume", "weiter")}">${m.fini ? ic("ok", 34) : `<strong class="tab" data-mn="${m.i}">${chrono(Math.ceil(m.reste))}</strong>${ic(m.marche ? "pause" : "lecture", 16)}`}</button><button class="sous-c" data-a="${m.e === e ? "mnstop" : "versetape"}" data-v="${m.e === e ? m.i : m.e}" aria-label="${m.e === e ? T("Arrêter ce minuteur", "Stop this timer", "Timer stoppen") : T("Aller à l’étape", "Go to step", "Zu Schritt") + " " + (m.e + 1)}">${m.e === e ? ic("x", 20) : etapeN(m.e)}</button></div>`;
// « Faites mijoter à 100°C/14 minutes/vitesse 1/rotation à gauche. » : si chaque morceau est déjà dans une tuile ou un cadran, il ne s'écrit pas deux fois.
export function alleger(l) {
  const m = l.match(/\s*(?:à\s*)?(\d+\s*°\s*C?(?:\s*\/\s*[^/.]+)+)\.?\s*$/i); if (!m) return l;
  const bon = m[1].split("/").every((x) => /^\s*(?:\d+\s*°\s*C?|\d+\s*(?:s|sec|secondes?|min|minutes?|h|heures?)|vitesse\s*(?:\d+|mijotage\s*\(ou vitesse\s*\d+\))|(?:rotation|marche|sens)\s+à\s+gauche|sens\s+inverse)\s*$/i.test(x));
  return bon && m.index > 3 ? l.slice(0, m.index).trim() + "." : l;
}
// `r` : la recette cuisinée (ta version comprise). `o` : l'originale, à qui appartiennent le Reel et ses passages.
export function vueCuisine(r, e, { portions, o = r, alertes = false }) {
  const x = o.steps.length === r.steps.length ? extrait(o, e) : null, film = x?.src && x.p, brute = r, rep = photosEtapes(r).repetees.includes(e), p = rep ? "" : photoEtape(r, e);
  const k = appareilVu(brute), v = k && verdict(k, brute, brute.steps[e]);
  r = traduite(r); const n = r.steps.length, plein = r.steps[e], base = Number(r.servings), plat = platDe(r, e), src = lienSur(o.video) || lienOrigine(o), ds = durees(plein);
  const l = v?.etat === "ok" ? alleger(plein) : plein, coupe = l.search(/[.!?]\s+(?=\p{Lu})/u), tete = coupe > 0 ? l.slice(0, coupe + 1) : l, suite = coupe > 0 ? l.slice(coupe + 1).trim() : "";
  // Pas de photo pour ce geste : la photo du plat, et c'est écrit dessus. Elle ne passe jamais pour la photo de l'étape.
  const duPlat = image(plat?.r) || image(o) || "", tag = `<span class="etq bas-g">${ic("photo", 18)}${T("Photo du plat", "Photo of the dish", "Foto des Gerichts")}</span>`;
  const img = p ? `<img src="${esc(p)}" data-secours="${esc(duPlat)}" alt="${T("Photo de cette étape", "Photo of this step", "Foto dieses Schritts")}">` : duPlat && !film ? `<img src="${esc(duPlat)}" alt="${T("Photo du plat", "Photo of the dish", "Foto des Gerichts")}">${tag}` : film ? "" : `<div class="vide-m">${ic("photo", 34)}</div>`;
  const ing = ingredientsDe(plein, plat ? plat.ingredients : r.ingredients, 6), la = actifs().sort((a, b) => (b.e === e) - (a.e === e));
  return `<section class="cuis8"><div class="visuel${film && p ? " deux-m" : ""}"><div class="medias">${film ? vueExtrait(x) : ""}${img}</div>
  <span class="etq haut-g" aria-label="${etapeN(e)} / ${n}"><b>${e + 1}</b>/ ${n}</span><button class="etq haut-d" data-a="quitter" aria-label="${T("Quitter, la cuisson est gardée", "Exit, cooking is kept", "Verlassen, Stand bleibt gespeichert")}">${ic("x", 24)}</button>${src ? `<a class="etq bas-d" href="${esc(src)}" target="_blank" rel="noreferrer" aria-label="${o.video ? T("Vidéo originale", "Original video", "Originalvideo") : T("Recette d’origine", "Original recipe", "Originalrezept")}">${ic(o.video ? "video" : "sortie", 22)}</a>` : ""}</div>
  <div class="avance" role="progressbar" aria-valuemin="1" aria-valuemax="${n}" aria-valuenow="${e + 1}" aria-label="${T("Avancement", "Progress", "Fortschritt")}"><i style="transform:scaleX(${((e + 1) / n).toFixed(4)})"></i></div>
  <div class="geste"><div id="pas">${plat ? `<b class="quel">${esc(plat.nom)}</b>` : ""}<h1 class="${tete.length > 120 ? "long" : tete.length > 64 ? "moyen" : ""}">${lie(tete)}</h1>${suite ? `<p class="suite">${lie(suite)}</p>` : ""}${etatExtrait(x)}
  ${tuiles(brute, e, ds.length > 0)}
  ${ing.length ? `<ul class="puces-i">${ing.map((y) => { const { q, nom } = partager(scaled(y, base, portions)); const src = !plat && brute.ingredients.length === r.ingredients.length ? brute.ingredients[r.ingredients.indexOf(y)] : y, de = partager(src).nom; return `<li>${imageDe(de) ? visuel(de, 24) : ""}${q ? `<strong>${lie(q)}</strong>` : ""}${lie(nom)}</li>`; }).join("")}</ul>` : ""}</div>
  <div class="cadrans" id="mns">${ds.filter((s) => !la.some((m) => m.e === e && m.s === s)).map((s) => `<div class="cad"><button class="rond-t neuf" data-a="lancer" data-v="${s}" aria-label="${T("Lancer", "Start", "Starten")} ${duree(s)}">${ic("lecture", 24)}<strong>${duree(s)}</strong></button></div>`).join("")}${la.map((m) => cadran(m, e)).join("")}
  <div class="outils-c">${gesteDe(brute.steps[e]) ? `<button class="carre" data-a="geste" data-v="${gesteDe(brute.steps[e]).k}" aria-label="${T("Voir le geste", "See the technique", "Technik ansehen")} : ${esc(T(...gesteDe(brute.steps[e]).nom))}">${ic("ecole", 24)}</button>` : ""}<button class="carre" data-a="autreduree" aria-label="${T("Autre minuteur", "Other timer", "Anderer Timer")}">${ic("minuterie", 24)}</button><button class="carre${k ? " mis" : ""}" data-a="robot" aria-label="${T("Choisir l’appareil", "Choose appliance", "Gerät wählen")}">${ic("robot", 24)}</button>${alertes ? `<button class="carre" data-a="alertes" aria-label="${T("M’avertir quand un minuteur sonne", "Notify me when a timer ends", "Bei Timer-Ende benachrichtigen")}">${ic("cloche", 24)}</button>` : ""}</div></div></div></section>
  <div class="barre pied-c"><button class="second" data-a="avant" aria-label="${T("Étape précédente", "Previous step", "Vorheriger Schritt")}" ${e ? "" : "disabled"}>${ic("retour", 26)}</button>${e === n - 1 ? `<button class="go" data-a="terminercuisson">${ic("ok", 24)}${T("Terminer", "Finish", "Fertig")}</button>` : `<button class="go" data-a="apres">${T("Suivant", "Next", "Weiter")}${ic("suite", 24)}</button>`}</div>`;
}
