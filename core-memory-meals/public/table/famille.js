// Le planning familial : qui mange, une semaine proposée, et la prépa d'un groupe de jours.
import { $, esc, ic, carnet, trouver, volet, fermer, dire, hautA8, dock, lie } from "./noyau.js";
import { aujourdhui, groupes, platDu, poserPlats, foyer, reglerFoyer, REPAS, repasActifs, portionsDe } from "./semaine.js";
import { proposer, ordre, communs, garde, risquesEnfant, SOURCE_FROID, SOURCE_ENFANT } from "./prepa.js";
import { enReserve, tete, platsPrevus, courseSemaine } from "./reserves.js";
import { minutes, dureeCourte } from "./recette.js";
import { titre } from "./langue.js";
import { rond } from "./assiettes.js";
import { visuel } from "./visuels.js";
import { docs } from "./nuage.js";
import { T, langueUI, libelle, canonique } from "./textes.js";

let redessiner = () => {}, poserVol = () => {}; export const brancherFamille = (f, v) => { redessiner = f; poserVol = v; };
export const nomRepas = (r) => ({ matin: T("Matin", "Breakfast", "Morgen"), midi: T("Midi", "Lunch", "Mittag"), gouter: T("Goûter", "Snack", "Zvieri"), soir: T("Soir", "Dinner", "Abend") })[r];
export const nomJour = (d, long) => { const s = new Intl.DateTimeFormat({ fr: "fr-CH", en: "en-GB", de: "de-CH" }[langueUI()], { timeZone: "UTC", weekday: long ? "long" : "short" }).format(Date.parse(d + "T00:00:00Z")).replace(".", ""); return s[0].toUpperCase() + s.slice(1); };
const part = (n) => ({ 0.25: "¼", 0.5: "½", 0.75: "¾" })[n % 1] ? (Math.floor(n) || "") + { 0.25: "¼", 0.5: "½", 0.75: "¾" }[n % 1] : String(n);

// ---------- Qui mange ----------
let F = null;
async function ouvrirFoyer() {
  const f = foyer(); F = structuredClone({ personnes: f.personnes, restes: !!f.restes }); peindreFoyer();
  if (!f.maj) try { // les prénoms viennent du Dashboard famille ; ils restent dans ton espace privé
    const c = (await docs.lire("config", "famille"))[0]?.data; if (!c || !F || !$("#foyer")) return; F.personnes.forEach((p, i) => { const n = [c.adulte1, c.adulte2, c.enfant][i]; if (n && /^(?:Adulte \d|Enfant)$/.test(p.nom)) p.nom = String(n).slice(0, 20); }); peindreFoyer();
  } catch { /* noms à écrire à la main */ }
}
const peindreFoyer = () => volet(`${tete(T("Qui mange quoi ?", "Who eats what?", "Wer isst was?"))}<div class="vscroll" id="foyer">${F.personnes.map((p, i) => `<section class="pers"><div class="rang-p"><input data-pi="${i}" value="${esc(libelle(p.nom))}" maxlength="20" aria-label="${T("Prénom", "Name", "Name")}"><span class="parts"><button data-a="fpart" data-v="${i}:-1" aria-label="${T("Plus petite part", "Smaller portion", "Kleinere Portion")}" ${p.part <= 0.25 ? "disabled" : ""}>${ic("moins", 20)}</button><b>${part(p.part)}</b><button data-a="fpart" data-v="${i}:1" aria-label="${T("Plus grande part", "Bigger portion", "Größere Portion")}" ${p.part >= 3 ? "disabled" : ""}>${ic("plus", 20)}</button></span></div><div class="repas-p">${REPAS.map((r) => `<button data-a="frepas" data-v="${i}:${r}" aria-pressed="${p.repas.includes(r)}">${nomRepas(r)}</button>`).join("")}</div></section>`).join("")}
  <button class="ligne" data-a="frestes" aria-pressed="${F.restes}">${ic("dossier", 22)}<span>${T("Midi du lendemain : les restes", "Next day’s lunch: leftovers", "Mittag danach: Reste")}</span><b>${F.restes ? T("Oui", "Yes", "Ja") : T("Non", "No", "Nein")}</b></button></div><button class="go plein-l" data-a="fok">${T("Enregistrer", "Save", "Speichern")}</button>`);
export const saisieFoyer = (el) => { if (F) F.personnes[+el.dataset.pi].nom = canonique(el.value); };
export const ligneFoyer = () => { const f = foyer(); return `<button class="ligne" data-a="foyer">${ic("famille", 24)}<span>${f.personnes.map((p) => esc(libelle(p.nom))).join(", ")}</span><b>${portionsDe("soir")} ${T("parts", "servings", "Portionen")}</b>${ic("suite", 18)}</button>`; };

// ---------- Proposer ----------
let P = null; // { jours, repas, avant, choix, dit, pas }
const lundiVendredi = () => groupes(aujourdhui()).ordre.flatMap((x) => x.jours).filter((d) => d >= aujourdhui()).sort();
function calculer() { const r = proposer(P.jours, P.avant, carnet.filter((x) => !x.combo), enReserve(), portionsDe(P.repas)); P.choix = r.choix; P.dit = r.dit; }
function peindreP() {
  volet(`${tete(T("Une idée de semaine", "A week idea", "Eine Wochenidee"))}<div class="vscroll">${P.jours.map((d) => { const r = trouver(P.choix[d]), x = P.dit[d]; return `<div class="propo${x ? "" : " fixe"}"><b>${nomJour(d)}</b>${r ? rond(r) : ""}<span>${esc(r ? titre(r) : "–")}${x ? `<small class="stock" aria-label="${x.as} / ${x.sur} ${T("en réserve", "in stock", "vorrätig")}">${ic("frigo", 18)}${x.as} / ${x.sur}</small>` : `<small>${T("Déjà choisi", "Already set", "Schon gewählt")}</small>`}</span>${x ? `<button class="carre" data-a="pautre" data-v="${d}" aria-label="${T("Autre plat", "Other dish", "Anderes Gericht")}, ${nomJour(d, true)}">${ic("tour", 22)}</button>` : ""}</div>`; }).join("")}</div><button class="go plein-l" data-a="pok" ${Object.keys(P.dit).length ? "" : "disabled"}>${ic("ok", 22)}${T("Poser sur ma semaine", "Put on my week", "In meine Woche")}</button>`);
}

// ---------- Prépa ----------
export function vuePrepa(k) {
  const g = groupes(aujourdhui()).ordre, x = g.find((y) => y.k === k) || g[0], l = platsPrevus(x.jours), par = new Map();
  for (const p of l) { const y = par.get(p.r.id) || { r: p.r, nom: p.nom, portions: 0, jours: [] }; y.portions += p.portions; y.jours.push(p.d); par.set(p.r.id, y); }
  const plats = ordre([...par.values()]), c = communs(plats), e = foyer().personnes.find((p) => p.enfant), risques = e ? [...new Set(plats.flatMap((p) => risquesEnfant(p.r)))] : [], src = (u, n) => `<a href="${u}" target="_blank" rel="noreferrer">${n}</a>`;
  const froid = (p) => { const j = [...new Set(p.jours)], par = (ou) => j.filter((d) => garde(p.r, d).ou === ou).map((d) => nomJour(d)).join(", "), f = par("frigo"), s = par("congelateur"); return `${f ? `<i class="b-g">${ic("frigo", 20)}${f}</i>` : ""}${s ? `<i class="b-g plein">${ic("surgele", 20)}${s}</i>` : ""}`; };
  return `${hautA8("#/planning")}<div class="accueil"><h1>${x.k === "dim" ? T("Prépa dimanche", "Sunday prep", "Prep Sonntag") : T("Prépa mercredi", "Wednesday prep", "Prep Mittwoch")}</h1>
  <div class="rayons serre">${["dim", "mer"].map((y) => `<a href="#/prepa/${y}" ${y === x.k ? 'aria-current="page"' : ""}>${y === "dim" ? T("Lun à mer", "Mon to Wed", "Mo bis Mi") : T("Jeu et ven", "Thu and Fri", "Do und Fr")}</a>`).join("")}</div>
  ${plats.length ? `<ol class="prep">${plats.map((p, i) => { const t = dureeCourte(minutes(p.r)); return `<li><a href="#/recette/${encodeURIComponent(p.r.id)}">${rond(p.r)}<span class="num">${i + 1}</span></a><div><h3>${esc(p.nom)}</h3><p><i class="b-g">${ic("minuterie", 20)}${t || "?"}</i><i class="b-g">${ic("famille", 20)}${p.portions}</i>${froid(p)}</p></div></li>`; }).join("")}</ol>
  ${c.length ? `<section><div class="titre"><h2>${T("À préparer une fois", "Prep once", "Einmal vorbereiten")}</h2></div><ul class="puces-i">${c.map((b) => `<li>${visuel(b.nom, 22)}${b.q ? `<strong>${lie(b.q)}</strong>` : ""}${esc(b.nom)}</li>`).join("")}</ul></section>` : ""}
  ${risques.length ? `<p class="notice-a">${ic("famille", 22)}<span><b>${esc(libelle(e.nom))}, ${T("moins de 3 ans", "under 3", "unter 3")}</b> : ${T("jamais entiers", "never whole", "nie ganz")} : ${esc(risques.join(", "))}. ${src(SOURCE_ENFANT, "HUG")}</span></p>` : ""}
  <p class="notice-a">${ic("frigo", 22)}<span>${T("Plat cuit : environ 2 jours sous 5 °C. Au-delà, congelé. Riz, champignons, épinards : à refroidir vite.", "Cooked food: about 2 days below 5 °C. Longer: freeze. Rice, mushrooms, spinach: cool fast.", "Gekochtes: etwa 2 Tage unter 5 °C. Länger: einfrieren. Reis, Pilze, Spinat: schnell kühlen.")} ${src(SOURCE_FROID, "Migros iMpuls")}</span></p>
  <button class="go plein-l" data-a="prepacourses" data-v="${x.k}">${ic("panier", 22)}${T("Courses", "Shopping", "Einkaufen")}</button>` : `<div class="bientot petit">${ic("agenda", 44)}<p>${T("Aucun plat prévu ces jours-là.", "No dish planned.", "Kein Gericht geplant.")}</p></div><a class="go plein-l" href="#/planning">${T("Choisir les plats", "Choose dishes", "Gerichte wählen")}</a>`}</div><div class="pied"></div>${dock("planning")}`;
}
export const actionsFamille = {
  foyer() { ouvrirFoyer(); }, fpart(v) { const [i, s] = v.split(":").map(Number), p = F.personnes[i]; p.part = Math.min(3, Math.max(0.25, p.part + s * 0.25)); peindreFoyer(); },
  frepas(v) { const [i, r] = v.split(":"), p = F.personnes[+i]; p.repas = p.repas.includes(r) ? p.repas.filter((x) => x !== r) : REPAS.filter((x) => x === r || p.repas.includes(x)); peindreFoyer(); }, frestes() { F.restes = !F.restes; peindreFoyer(); },
  fok() { F.personnes.forEach((p, i) => { p.nom = p.nom.trim() || `${i + 1}`; }); const d = reglerFoyer(F); F = null; fermer(); redessiner(); dire(T("Enregistré.", "Saved.", "Gespeichert."), () => { d(); redessiner(); }); },
  proposer(v) { const repas = v || "soir", jours = lundiVendredi(); if (!carnet.length || !jours.length) return dire(T("Rien à proposer.", "Nothing to suggest.", "Kein Vorschlag.")); P = { jours, repas, avant: Object.fromEntries(jours.map((d) => [d, trouver(platDu(d, repas)) ? platDu(d, repas) : ""]).filter(([, x]) => x)), pas: {} }; calculer(); peindreP(); },
  pautre(d) { P.pas[d] = (P.pas[d] || 0) + 1; const { [d]: _, ...reste } = P.choix, r = proposer(P.jours, reste, carnet.filter((x) => !x.combo), enReserve(), portionsDe(P.repas), P.pas[d]); P.choix = { ...reste, [d]: r.choix[d] }; P.dit[d] = r.dit[d]; peindreP(); },
  pok() { const x = Object.fromEntries(Object.keys(P.dit).map((d) => [d, P.choix[d]])), d = poserPlats(x, P.repas); poserVol(Object.keys(x)); P = null; fermer(); redessiner(); dire(T("Semaine posée.", "Week set.", "Woche gesetzt."), () => { d(); redessiner(); }); },
  prepacourses(k) { courseSemaine(groupes(aujourdhui()).ordre.find((x) => x.k === k).jours); },
};
export { repasActifs };
