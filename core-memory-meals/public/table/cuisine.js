// En cuisine : une action à la fois. Photo de l'étape, extrait du Reel, ingrédients utiles, réglages du robot, minuteurs.
import { esc, ic, lie, photoEtape, photosEtapes, lienSur } from "./noyau.js";
import { chrono, durees, ingredientsDe } from "./recette.js";
import { traduite } from "./langue.js";
import { extrait, vueExtrait, etatExtrait } from "./extraits.js";
import { platDe } from "./combo.js";
import { ligneIng, lienOrigine } from "./fiche.js";
import { C, actifs } from "./cuisson.js";
import { APPAREILS, appareilDe, verdict } from "./appareils.js";
import { T } from "./textes.js";

export const duree = (s) => (s >= 3600 ? Math.floor(s / 3600) + " h" + (s % 3600 ? " " + String(Math.round((s % 3600) / 60)).padStart(2, "0") : "") : s >= 60 ? (s % 60 ? chrono(s) : s / 60 + " min") : s + " s");
const etapeN = (e) => `${T("Étape", "Step", "Schritt")} ${e + 1}`;
// Une ligne par minuteur, celui qui sonne en premier. Même bloc en cuisine et sur l'accueil.
export const lignesMinuteurs = (nom = () => "") => actifs().map((m) => `<div class="mn${m.fini ? " fini" : ""}"><button class="mn-e" data-a="versetape" data-v="${m.e}"><span>${esc(nom(m.e) || etapeN(m.e))} · ${duree(m.s)}</span><strong class="tab" data-mn="${m.i}" ${m.fini ? 'role="status"' : ""}>${m.fini ? T("C’est prêt", "Ready", "Fertig") : chrono(Math.ceil(m.reste))}</strong></button>${m.fini ? "" : `<button class="carre" data-a="mnpause" data-v="${m.i}" aria-label="${m.marche ? T("Mettre en pause", "Pause", "Pause") : T("Reprendre", "Resume", "Weiter")}">${ic(m.marche ? "pause" : "lecture", 20)}</button>`}<button class="carre" data-a="mnstop" data-v="${m.i}" aria-label="${m.fini ? T("Fermer", "Close", "Schließen") : T("Arrêter ce minuteur", "Stop this timer", "Timer stoppen")}">${ic(m.fini ? "ok" : "x", 20)}</button></div>`).join("");

function robot(r, e) {
  const k = C?.appareil ?? appareilDe(r), v = k && verdict(k, r, r.steps[e]), a = APPAREILS[k];
  return `<section class="robot"><h2>${T("Appareil", "Appliance", "Gerät")}</h2><div class="rayons serre" data-rang="app">${Object.entries(APPAREILS).map(([x, y]) => `<button data-a="appareil" data-v="${x}" aria-pressed="${x === k}" aria-label="${esc(y.nom)}">${esc(y.court)}</button>`).join("")}</div>
  ${!v ? "" : `${v.badges.length ? `<div class="badges${v.etat === "bloque" ? " bloque" : ""}">${v.badges.map(([n, x]) => `<div><span>${esc(n)}</span><strong>${lie(x)}</strong></div>`).join("")}</div>` : ""}<p class="notice-a">${ic(v.etat === "ok" ? "ok" : "cadenas", 20)}<span>${v.etat === "bloque" ? `<b>${T("Bloqué.", "Blocked.", "Gesperrt.")}</b> ` : ""}${esc(v.raison)}${lienSur(a.notice) && v.badges.length ? ` <a href="${esc(a.notice)}" target="_blank" rel="noreferrer">${T("Notice", "Manual", "Anleitung")}</a>` : ""}</span></p>`}</section>`;
}
// `r` : la recette cuisinée (ta version comprise). `o` : l'originale, à qui appartiennent le Reel et ses passages.
export function vueCuisine(r, e, { portions, o = r, alertes = false }) {
  const x = o.steps.length === r.steps.length ? extrait(o, e) : null, film = x?.src && x.p, brute = r, p = photoEtape(r, e), rep = photosEtapes(r).repetees.includes(e);
  r = traduite(r); const n = r.steps.length, l = r.steps[e], base = Number(r.servings), plat = platDe(r, e), src = lienOrigine(o), long = l.length > 190 ? "long" : l.length > 90 ? "moyen" : "";
  const kr = C?.appareil ?? appareilDe(brute), reglage = kr && verdict(kr, brute, brute.steps[e]).badges.length; // un réglage écrit passe avant les minuteurs
  const vide = (t) => `<div class="vide-m">${ic("photo", 24)}<span>${t}</span></div>`, img = p && !rep ? `<img src="${esc(p)}" alt="${T("Photo de cette étape", "Photo of this step", "Foto dieses Schritts")}">` : vide(rep ? T("Photo répétée, à compléter", "Repeated photo, to replace", "Foto doppelt, ersetzen") : T("Photo de cette étape à compléter", "Photo of this step missing", "Foto dieses Schritts fehlt"));
  const ing = ingredientsDe(l, plat ? plat.ingredients : r.ingredients, 6), ds = durees(l), actif = actifs().length;
  return `<header class="haut a8"><span class="marque"><i>${ic("bol", 24)}</i>Ma table</span><span class="dr"><button class="texte" data-a="quitter">${T("Quitter", "Exit", "Verlassen")}</button></span></header>
  <section class="cuis8"><div class="rang-f"><span>${T("Étape", "Step", "Schritt")} ${e + 1} / ${n}</span><span class="court">${esc(plat?.nom || r.title)}</span></div>
  <div class="avance" role="progressbar" aria-valuemin="1" aria-valuemax="${n}" aria-valuenow="${e + 1}" aria-label="${T("Avancement", "Progress", "Fortschritt")}"><i style="transform:scaleX(${((e + 1) / n).toFixed(4)})"></i></div>
  <div id="pas"><h1 class="${long}">${lie(l)}</h1>
  <div class="medias${film ? " deux-m" : p && !rep ? "" : " rien-m"}">${img}${film ? vueExtrait(x) : ""}</div>${etatExtrait(x)}
  ${!film && src ? `<a class="lien-v" href="${esc(lienSur(o.video) || src)}" target="_blank" rel="noreferrer">${ic(o.video ? "video" : "sortie", 20)}${o.video ? T("Vidéo originale", "Original video", "Originalvideo") : T("Recette d’origine", "Original recipe", "Originalrezept")}</a>` : ""}
  ${ing.length ? `<h2>${T("Pour cette étape", "For this step", "Für diesen Schritt")}</h2><ul class="ing">${ing.map((y) => `<li>${ligneIng(y, base, portions)}</li>`).join("")}</ul>` : ""}</div>
  ${reglage ? robot(brute, e) : ""}<section class="mns"><h2>${actif > 1 ? T("Minuteurs", "Timers", "Timer") : T("Minuteur", "Timer", "Timer")}</h2><div id="mns">${lignesMinuteurs((i) => platDe(r, i)?.nom)}</div>
  <div class="outils">${ds.map((s) => `<button class="bouton" data-a="lancer" data-v="${s}">${ic("lecture", 18)}${duree(s)}</button>`).join("")}<button class="bouton" data-a="autreduree">${T("Autre durée", "Other time", "Andere Zeit")}</button>${alertes ? `<button class="bouton" data-a="alertes">${T("M’avertir", "Notify me", "Benachrichtigen")}</button>` : ""}</div></section>
  ${reglage ? "" : robot(brute, e)}</section>
  <div class="barre pied-c"><button class="second" data-a="avant" ${e ? "" : "disabled"}>${T("Précédent", "Previous", "Zurück")}</button>${e === n - 1 ? `<button class="go" data-a="terminercuisson">${T("Terminer", "Finish", "Fertig")}</button>` : `<button class="go" data-a="apres">${T("Suivant", "Next", "Weiter")}</button>`}</div>`;
}
