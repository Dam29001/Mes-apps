// Core Memory Meals, « Ma table » A8 : navigation, gestes et minuteurs.
import { $, S, placerMessage, carnet, illisible, trouver, ouvrirCarnet, garder, poser, poserTout, surTable, aimes, aimer, aimerIdee, supprimer, remettre, exporter, restaurer, synchroniserFaites, cuisinee, lireMuse, doublon, dire, aller, lienSur, image, esc, ic, assiette, volet, bulle, fermer, enClair, suivrePhotos } from "./noyau.js";
import { validRecipe, chrono, blank, normalize } from "./recette.js";
import { smallPhoto, cloudCreateur } from "./nuage.js";
import * as V from "./vues.js";
import { vueFiche } from "./fiche.js";
import { vueCuisine, voletRobot } from "./cuisine.js";
import { vuePlanning, listeJour, actionsAccueil, brancherAccueil, verifierJour, poserVol } from "./accueil.js";
import { actualiserFamille, suivreFamille } from "./liaison.js";
import { vueReserves, vueCourses, actionsReserves, brancherReserves, saisieReserves, photoReserves, enregistrerAliment, lireAjout, cocherCourse, ecrireCourse, modifierAliment, courseRecette, proposerRetrait, aRemplacer, remplacants } from "./reserves.js";
import { vuePrepa, actionsFamille, brancherFamille, saisieFoyer } from "./famille.js";
import { vueTicket, vueBudget, actionsTickets, brancherTickets, saisieTicket, photoTicket, photoACote, lireColle, enregistrerLigne, enregistrerProduit } from "./tickets.js";
import { vuePlat, vueMois, actionsAssiettes, brancherAssiettes, brancherVolet, ouvrirAppareil, ouvrirPlats, noterPlat, photoPlat, zoomer } from "./assiettes.js";
import { vueLearning, actionsLearning, brancherLearning, connaitre } from "./learning.js";
import { actionsAdapter, saisieAdapter, brancher } from "./adapter.js";
import * as K from "./cuisson.js";
import { perso, noterPerso, versionDe, synchroniserPerso } from "./perso.js";
import { cite } from "./appareils.js";
import { T, langueUI, choisirLangueUI, locale, canonique } from "./textes.js";
import { choisirLangue } from "./langue.js";
import { vueParler, peindre, taire, vider, saisieParler, photoParler, actionsParler } from "./parler.js";
import { vueCreateurs, vueSuivre, createur, createurs, deja, recettesDe, nouveau, suivre, relireAnciens, synchroniserCreateurs, actionsCreateurs } from "./createurs.js";
import { vueImporter, recevoir, nouvelImport, actionsImporter, joindre, joindreEnFond, photoImport, photoEtape, recevoirLue, ouvrirLigne, envoyerLien, saisieImporter, lireLien, enFond, ouvrirPret, pendant, peindreLogo, pomper, jeterImport, rattraper, fermerFaits } from "./importer.js";
import { lecture, lireEtapes, completee, completer, synchroniserLectures } from "./lectures.js";
import { vueMixer, saisieMixer, actionsMixer } from "./mixer.js";
import { synchroniserCollections, toutesCollections, recevoirCollections, actionsCollections, creerDepuis, renommerDepuis } from "./collections.js";
import { extrait, preparer, boucler, actionsExtraits } from "./extraits.js";
import { vueCombo, recetteCombo, saisieCombo, actionsCombo, creerCombo, revoir } from "./combo.js";
import { vueMuse, etatMuse, actionsMuse } from "./muse.js";

const doux = matchMedia("(prefers-reduced-motion:reduce)");
let vue = "", id = "", portions = 0, coches = new Set(), charge = false, attente = null;
const LISTES = ["", "accueil", "planning", "mois", "reserves", "courses", "budget", "prepa", "learning", "decouvrir", "createur", "bibliotheque", "favoris", "cuisinees"], BIBLIO = ["accueil", "bibliotheque", "favoris", "cuisinees"], hauts = new Map(), otees = new Map();
Object.assign(S, { choix: null, dq: "", dcherche: false, trouve: null });
const idee = (i) => [...(S.trouve || []), ...createurs().flatMap(recettesDe), ...aimes.map((x) => ({ ...blank(), ...x }))].find((y) => y.id === i) || otees.get(i);
const plat = (i) => (i === "combo" ? recetteCombo() : versionDe(trouver(i))); // le combo en cours se cuisine sans être gardé
let film = ""; // la vidéo ouverte
const etapeDe = (r) => Math.min(K.C?.etape || 0, Math.max(0, (r?.steps.length || 1) - 1)); // la recette a pu raccourcir
const alertes = () => "Notification" in window && Notification.permission === "default";

function lireAdresse() {
  let [, v = "", i = ""] = location.hash.split("/");
  try { i = decodeURIComponent(i); } catch { i = ""; }
  return [v === "createurs" ? "decouvrir" : v, i]; // « Pour toi » est devenu Découvrir
}
function html() {
  const r = vue === "cuisine" ? plat(id) : trouver(id);
  if (illisible && vue !== "reglages") return `<div class="rien depart"><h2>${T("Carnet illisible", "Recipe book unreadable", "Rezeptbuch nicht lesbar")}</h2><p>${T("Restaure ta copie de sécurité pour le retrouver.", "Restore your backup to get it back.", "Stelle deine Sicherung wieder her, um es zurückzuholen.")}</p><a class="go" href="#/reglages">${T("Restaurer", "Restore", "Wiederherstellen")}</a></div>`;
  switch (vue) {
    case "recette": return r ? vueFiche(versionDe(r), { portions, coches, film: film === id }) : null;
    case "cuisine": return r?.steps.length ? vueCuisine(r, etapeDe(r), { portions: K.C?.portions || 0, o: id === "combo" ? r : trouver(id), alertes: alertes() }) : null;
    case "verifier": return S.brouillon ? vueFiche(S.brouillon, { portions, coches, neuf: true, film: film === vue }) : null;
    case "modifier": { const x = id ? r : S.brouillon; return x ? V.vueModifier((edite = edite?.id === x.id ? edite : structuredClone(x)), !id) : null; }
    case "decouvrir": return S.dcherche ? V.vueDecouvrir() : vueCreateurs(V.cartes);
    case "idee": { const x = idee(id); return x ? V.vueIdee(x, { charge, film: film === id, ...lecture(x) }) : null; }
    case "createur": { const c = createur(id); return c ? vueCreateurs(V.cartes, c) : null; }
    case "accueil": case "bibliotheque": case "favoris": case "cuisinees": Object.assign(S.b, { vue, fav: vue === "favoris", fait: vue === "cuisinees" ? "oui" : S.b.fait === "oui" ? "" : S.b.fait }); return V.vueBiblio();
    case "planning": return vuePlanning();
    case "reserves": return vueReserves();
    case "learning": return vueLearning();
    case "courses": return vueCourses();
    case "mois": return vueMois(id);
    case "plat": return vuePlat(id);
    case "budget": return vueBudget();
    case "ticket": return vueTicket(id);
    case "prepa": return vuePrepa(id);
    case "combo": return vueCombo(coches);
    case "mixer": return vueMixer();
    case "suivre": return vueSuivre();
    case "muse": return vueMuse();
    case "parler": return vueParler();
    case "importer": return vueImporter();
    case "reglages": return V.vueReglages(attente);
    default: return V.vueTable();
  }
}
let edite = null;
S.rendu = () => {
  const h = html();
  if (h === null) { history.replaceState(null, "", "#/accueil"); vue = "accueil"; id = ""; return S.rendu(); }
  const rangs = [...document.querySelectorAll("[data-rang]")].map((x) => [x.dataset.rang, x.scrollLeft]);
  const lue = $("#extrait");
  $("#app").innerHTML = h; if (vue === "cuisine") { const r = plat(id), o = id === "combo" ? r : trouver(id); if (o.steps.length === r.steps.length) boucler(lue, extrait(o, etapeDe(r))); }
  document.documentElement.lang = langueUI(); document.body.dataset.vue = vue || "table";
  const la = $(".rayons [aria-current]"); if (la && !rangs.some(([k]) => k === "ray")) la.parentElement.scrollLeft = la.previousElementSibling ? la.offsetLeft - 72 : 0;
  for (const [k, x] of rangs) { const el = document.querySelector(`[data-rang="${k}"]`); if (el) el.scrollLeft = x; }
  if (la && (la.offsetLeft < la.parentElement.scrollLeft || la.offsetLeft+la.offsetWidth > la.parentElement.scrollLeft+la.parentElement.clientWidth))
    la.parentElement.scrollLeft = la.offsetLeft - 16;
  $("#maj").hidden = vue !== "reglages"; placerMessage();
  if (vue === "parler") peindre();
  if (vue === "modifier") cadrer();
};
const NOMS = { accueil: T("Accueil", "Home", "Start"), planning: T("Planning", "Planner", "Wochenplan"), reserves: T("Réserves", "Pantry", "Vorrat"), learning: T("Apprendre", "Learn", "Lernen"), courses: T("Courses", "Shopping", "Einkaufen"), budget: "Budget", ticket: T("Ticket", "Receipt", "Kassenzettel"), prepa: T("Prépa", "Prep", "Vorbereiten"), mois: T("Ce qu’on a mangé", "What we ate", "Was wir gegessen haben"), plat: T("Ton plat", "Your dish", "Dein Gericht"), cuisinees: T("Cuisinées", "Cooked", "Gekocht"), recette: T("Recette", "Recipe", "Rezept"), cuisine: T("En cuisine", "Cooking", "Am Kochen"), verifier: T("À garder", "To keep", "Zum Behalten"), modifier: T("Modifier", "Edit", "Bearbeiten"), decouvrir: T("Découvrir", "Discover", "Entdecken"), idee: T("Découvrir", "Discover", "Entdecken"), createur: T("Découvrir", "Discover", "Entdecken"), bibliotheque: T("Bibliothèque", "Library", "Bibliothek"), favoris: T("Favoris", "Favourites", "Favoriten"), combo: "Combo", mixer: T("Mixer", "Mix", "Mixen"), suivre: T("Nouveau créateur", "New creator", "Neuer Creator"), muse: "Muse", parler: T("Parler", "Speak", "Sprechen"), importer: T("Importer", "Import", "Importieren"), reglages: T("Réglages", "Settings", "Einstellungen") };

// Passage d'un écran à l'autre. L'assiette touchée grandit jusqu'à la fiche.
function naviguer() {
  if (location.hash.startsWith("#partage?")) return partage();
  const [v, i] = lireAdresse(), avant = vue, avantId = id;
  if (v === "cuisine" && K.C && K.C.id !== i) { // une autre cuisson attend : on ne l'efface jamais sans demander
    history.replaceState(null, "", "#/recette/" + encodeURIComponent(i)); naviguer(); return demanderCuisson(i);
  }
  if (v === "partage") return;
  if (LISTES.includes(avant)) hauts.set(avant + "/" + avantId, scrollY);
  if (v === "suivre" && avant !== "suivre" || v === "decouvrir") nouveau();
  if (["createur", "decouvrir"].includes(v)) relireAnciens();
  if (BIBLIO.includes(v) && BIBLIO.includes(avant) && v !== avant) A.bvider(); // chaque onglet repart sans filtre
  if (avant === "parler" && v !== "parler") taire();
  if (v !== "modifier") edite = null;
  if (["suivre", "createur"].includes(v) && !["suivre", "createur", "idee", "recette"].includes(avant)) S.retour = avant === "reglages" ? "#/reglages" : "#/decouvrir";
  film = "";
  if (v === "importer" && avant !== "importer") nouvelImport();
  if (v) S.choix = null;
  fermer();
  const change = () => {
    vue = NOMS[v] ? v : ""; id = i;
    if (LISTES.includes(vue)) S.liste = "#/" + vue + (id ? "/" + encodeURIComponent(id) : "");
    if (["recette", "verifier"].includes(vue) && !(avant === "cuisine" && avantId === id)) { const r = vue === "verifier" ? S.brouillon : trouver(id); portions = vue === "recette" && perso(id).portions || Number(r?.servings) || 0; coches = new Set(); }
    if (vue === "cuisine" && avant !== "cuisine") { if (!K.C && plat(id)?.steps.length) K.demarrer(id, perso(id).portions || Number(plat(id).servings) || 0); veiller(true); preparer(id === "combo" ? plat(id) : trouver(id)); }
    if (avant === "cuisine" && vue !== "cuisine") veiller(false); // l'étape et les minuteurs restent (cuisson.js)
    S.rendu();
    document.title = (NOMS[vue] || T("Ma table", "My table", "Mein Tisch")) + " · Essai v3";
    // Une recette sans étapes se complète toute seule, une fois. En cas d'échec, le bouton reste.
    if (vue === "idee" && navigator.onLine) { const x = idee(id), l = x && lecture(x); if (x?.insta && !l.lu && !l.lit && !l.erreur && !x.steps.length && !deja(x)) A.etapes(); }
    scrollTo(0, !vue || LISTES.includes(vue) && ["idee", "recette"].includes(avant) ? hauts.get(vue + "/" + id) || 0 : 0);
  };
  const vu = (x) => document.querySelector(`[data-plat="${CSS.escape(x)}"] :is(.as,.ph)`);
  const L = LISTES, ouvre = ["recette", "idee"].includes(v) && L.includes(avant), ferme = ["recette", "idee"].includes(avant) && L.includes(NOMS[v] ? v : "");
  if (!document.startViewTransition || doux.matches || !(ouvre || ferme) || document.hidden) return change();
  if (ouvre) vu(i)?.style.setProperty("view-transition-name", "plat");
  const t = document.startViewTransition(() => { change(); if (ferme) vu(avantId)?.style.setProperty("view-transition-name", "plat"); });
  t.finished.finally(() => vu(ferme ? avantId : i)?.style.removeProperty("view-transition-name"));
}
function partage() {
  const f = new URLSearchParams(location.hash.slice("#partage?".length));
  history.replaceState(null, "", "#/");
  recevoir(["title", "text", "url"].map((k) => (f.get(k) || "").trim()).filter(Boolean).join("\n"));
}

// ---------- Minuteurs ----------
let horloge, verrou, son;
async function veiller(on) {
  try { if (on) verrou = await navigator.wakeLock?.request("screen"); else { await verrou?.release(); verrou = null; } } catch { /* écran non verrouillable */ }
}
function sonner() {
  navigator.vibrate?.([300, 150, 300, 150, 600]);
  if (!son) return;
  for (let i = 0; i < 6; i++) { const o = son.createOscillator(), g = son.createGain(), t = son.currentTime + i * 0.35; o.frequency.value = i % 2 ? 1046 : 784; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.4, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3); o.connect(g).connect(son.destination); o.start(t); o.stop(t + 0.32); }
}
const nomMinuteur = (m) => `${T("Étape", "Step", "Schritt")} ${m.e + 1}`;
// Un seul battement pour tous les minuteurs, sur toutes les pages. L'heure de fin fait foi : une veille ne les décale pas.
function battre() {
  const finis = K.battre();
  for (const m of finis) {
    const mot = `${nomMinuteur(m)} : ${T("c’est prêt.", "ready.", "fertig.")}`; dire(mot);
    if (document.hidden && "Notification" in window && Notification.permission === "granted") navigator.serviceWorker?.ready.then((s) => s.showNotification(T("Ma table", "My table", "Mein Tisch"), { body: mot, tag: "mn-" + m.i, icon: "./assets/icon-192.png", vibrate: [300, 150, 600] })).catch(() => {});
  }
  if (finis.length) { sonner(); if (["cuisine", "accueil"].includes(vue)) garderVue(); }
  for (const m of K.actifs()) if (m.marche) for (const b of document.querySelectorAll(`[data-mn="${m.i}"]`)) b.textContent = chrono(Math.ceil(m.reste));
  for (const m of K.actifs()) for (const b of document.querySelectorAll(`[data-arc="${m.i}"]`)) b.style.setProperty("--p", (m.reste / m.s).toFixed(4));
  if (!K.enMarche()) { clearInterval(horloge); horloge = null; }
}
const compter = () => { if (K.enMarche()) { battre(); horloge ||= setInterval(battre, 500); } };
function allerEtape(n) {
  const r = plat(id), avant = etapeDe(r); if (!r) return;
  if (n < 0 || n === avant || n >= r.steps.length) return; // glisser ne termine pas : il faut toucher « Terminer »
  const sens = Math.sign(n - avant); K.changer({ etape: n }); S.rendu(); scrollTo(0, 0);
  if (doux.matches) return;
  const o = { duration: 180, easing: "cubic-bezier(.2,.8,.2,1)" }, N = r.steps.length;
  $("#pas")?.animate([{ opacity: 0, transform: `translateX(${sens * 24}px)` }, { opacity: 1, transform: "none" }], o);
  $(".avance i")?.animate([{ transform: `scaleX(${(avant + 1) / N})` }, { transform: `scaleX(${(n + 1) / N})` }], o);
}
// Une seule cuisson à la fois : commencer un autre plat demande d'abord.
function ouvrirCuisson(v) { const n = vue === "recette" && id === v ? portions : perso(v).portions || Number(plat(v)?.servings) || 0; if (K.C?.id === v) { if (vue === "recette") K.changer({ portions: n }); } else K.demarrer(v, n); aller("#/cuisine/" + encodeURIComponent(v)); }
function demanderCuisson(v) {
  const r = plat(K.C.id); if (!r) { K.finir(); return ouvrirCuisson(v); } const n = K.C.minuteurs.filter((m) => m.marche).length;
  volet(`<div class="vtete"><h2>${T("Une cuisson est en cours", "Cooking in progress", "Es wird schon gekocht")}</h2><button class="rond" data-a="fermer" aria-label="${T("Fermer", "Close", "Schließen")}">${ic("x")}</button></div><p class="aide">${esc(r.title)} · ${T("étape", "step", "Schritt")} ${etapeDe(r) + 1} / ${r.steps.length}${n ? `, ${n} ${T(n > 1 ? "minuteurs" : "minuteur", n > 1 ? "timers" : "timer", "Timer")}` : ""}.</p><div class="deux"><button class="second" data-a="cuisiner" data-v="${esc(K.C.id)}">${T("La reprendre", "Resume it", "Fortsetzen")}</button><button class="go" data-a="remplacercuisson" data-v="${esc(v)}">${T("La remplacer", "Replace it", "Ersetzen")}</button></div>`);
}
const remplacerAdresse = (h) => location.replace(h); // sans laisser la cuisine derrière : « Retour » ne la rouvre pas

// ---------- Cadrage de la photo ----------
function cadrer() {
  const boite = $("#cadreur"), img = boite?.querySelector("img"), z = $("#zoom"); if (!img) return;
  const poser = (c) => { edite.cadre = c; img.style.cssText = `width:${50 / c.r}%;transform:translate(${-c.x * 100}%,${-c.y * 100}%)`; boite.firstElementChild.classList.replace("bord", "cadre"); };
  const pret = () => {
    const a = img.naturalHeight / img.naturalWidth, max = Math.min(0.5, a / 2), min = 0.08;
    const borner = (c) => { const r = Math.min(max, Math.max(min, c.r)); return { r, x: Math.min(1 - r, Math.max(r, c.x)), y: Math.min(1 - r / a, Math.max(r / a, c.y)) }; };
    let c = borner(edite.cadre || { x: 0.5, y: 0.5, r: max });
    z.value = Math.round((max - c.r) / (max - min) * 100);
    z.oninput = () => poser((c = borner({ ...c, r: max - z.value / 100 * (max - min) })));
    boite.onpointerdown = (e) => {
      e.preventDefault(); boite.setPointerCapture(e.pointerId); let x = e.clientX, y = e.clientY; const L = boite.clientWidth;
      boite.onpointermove = (m) => { const k = 2 * c.r / L; c = borner({ ...c, x: c.x - (m.clientX - x) * k, y: c.y - (m.clientY - y) * k / a }); x = m.clientX; y = m.clientY; poser(c); };
      boite.onpointerup = boite.onpointercancel = () => { boite.onpointermove = null; };
    };
  };
  if (img.complete && img.naturalWidth) pret(); else img.onload = pret;
}
function lireForme() {
  for (const el of $("#forme").elements) if (el.name) edite[el.name] = ["ingredients", "steps", "equipment"].includes(el.name) ? el.value.split("\n").map((s) => s.trim()).filter(Boolean).map((s) => (el.name === "equipment" ? canonique(s) : s)) : el.name === "source" ? canonique(el.value.trim()) : el.value.trim();
}

// ---------- Actions ----------
const A = {
  actualiserFamille() { actualiserFamille(true); },
  ...actionsParler, ...actionsImporter, ...actionsCreateurs, ...actionsCombo, ...actionsMixer, ...actionsCollections, ...actionsExtraits, ...actionsMuse, ...actionsAccueil, ...actionsAdapter, ...actionsReserves, ...actionsFamille, ...actionsTickets, ...actionsLearning, ...actionsAssiettes,
  courserecette(v) { const r = plat(v); if (r) courseRecette(r, portions); },
  // Il manque un ingrédient : Adapter s'ouvre dessus, avec ce que tu as déjà en réserve.
  remplacer(i) { const x = aRemplacer(i); if (!x || !trouver(id)) return; actionsAdapter["adapter-a8"](id, null, portions); actionsAdapter.admode("ingredient"); const l = (plat(id).ingredients || []).find((y) => y === x.ligne || normalize(y).includes(normalize(x.nom))); if (l) actionsAdapter.adquoi(l); const p = remplacants(x.nom), c = $("#adpar"); if (p.length && c) c.closest(".champ").insertAdjacentHTML("afterend", `<div class="jetons">${p.map((n) => `<button data-a="adavec" data-v="${esc(n)}">${esc(n)}</button>`).join("")}</div>`); },
  adavec(v) { const c = $("#adpar"); c.value = v; saisieAdapter(c); },
  extraitencore() { preparer(id === "combo" ? plat(id) : trouver(id), true); },
  "adapter-a8"(v, b) { actionsAdapter["adapter-a8"](v, b, portions); },
  // Dicter une recherche. Sans reconnaissance vocale, le micro du clavier fait la même chose.
  dicter(v, b) {
    const Rec = window.SpeechRecognition || window.webkitSpeechRecognition, el = $("#" + v); el.focus(); if (!Rec) return dire(T("Utilise le micro du clavier.", "Use the keyboard’s microphone.", "Nutze das Mikrofon der Tastatur."));
    const r = new Rec(); r.lang = locale(); b.setAttribute("aria-pressed", "true");
    r.onresult = (e) => { const x = $("#" + v); if (x) { x.value = e.results[0][0].transcript; chercherPlat(x.value); } };
    r.onerror = (e) => { if (e.error !== "aborted" && e.error !== "no-speech") dire(T("Micro refusé. Utilise celui du clavier.", "Microphone blocked. Use the keyboard’s one.", "Mikrofon blockiert. Nutze das der Tastatur.")); }; r.onend = () => b.setAttribute("aria-pressed", "false");
    try { r.start(); } catch { /* déjà lancé */ }
  },
  // Ta note : à toi seul, la recette de la famille ne change pas.
  noteperso(v) { volet(`<div class="vtete"><h2>${T("Ma note", "My note", "Meine Notiz")}</h2><button class="rond" data-a="fermer" aria-label="${T("Fermer", "Close", "Schließen")}">${ic("x")}</button></div><label class="champ"><textarea id="mnote" rows="4" placeholder="${T("Moins de sel, 5 min de plus…", "Less salt, 5 min longer…", "Weniger Salz, 5 Min. länger…")}" aria-label="${T("Ma note", "My note", "Meine Notiz")}">${esc(perso(v).note)}</textarea></label><p class="aide">${T("Pour toi seul. L’original ne change pas.", "Just for you. The original does not change.", "Nur für dich. Das Original bleibt.")}</p><button class="go plein-l" data-a="noteok" data-v="${esc(v)}">${T("Enregistrer", "Save", "Speichern")}</button>`); $("#mnote").focus(); },
  noteok(v) { const defaire = noterPerso(v, { note: $("#mnote").value.trim() }); fermer(); garderVue(); dire(T("Note enregistrée.", "Note saved.", "Notiz gespeichert."), () => { defaire(); garderVue(); }); },
  bphotos() { S.b.photos = !S.b.photos; S.rendu(); },
  // Un cœur, partout pareil : recette du carnet, ou carte gardée dans la Bibliothèque.
  async coeur(v, b) {
    const x = idee(v), r = trouver(v) || (x && deja(x)); if (!r && !x) return;
    if (!r && aimes.some((a) => a.id === v)) otees.set(v, x); // retouchable tant que la carte est à l'écran
    const on = r ? aimer(r.id) : await aimerIdee(x);
    battreCoeur(b, on); if (on && !r) dire(T("Dans ta Bibliothèque.", "In your Library.", "In deiner Bibliothek."));
  },
  // La croix, sortie par un appui long : supprimée tout de suite, « Annuler » la remet comme avant.
  async otercarte(v, b) {
    const r = trouver(v), x = r || idee(v); if (!x) return; b.disabled = true;
    const garde = { ...enClair(x), photo: image(x) || x.photo || "" }, carte = b.closest(".carte");
    if (!doux.matches) await carte.animate([{ opacity: 1, scale: 1 }, { opacity: 0, scale: 0.9 }], { duration: 160, easing: "ease-in", fill: "forwards" }).finished.catch(() => {});
    if (r) { if (!supprimer(v)) return garderVue(); } else if (aimes.some((a) => a.id === v)) await aimerIdee(x);
    navigator.vibrate?.(10); garderVue();
    dire(r ? T("Recette supprimée pour la famille.", "Recipe deleted for the family.", "Rezept für die Familie gelöscht.") : T("Retirée de tes favoris.", "Removed from your favourites.", "Aus deinen Favoriten entfernt."), async () => { if (r) await remettre(garde); else if (!aimes.some((a) => a.id === v)) await aimerIdee(garde); if (LISTES.includes(vue)) garderVue(); });
  },
  bloupe() { S.b.cherche = !(S.b.cherche || S.b.q); if (!S.b.cherche) S.b.q = ""; S.rendu(); if (S.b.cherche) $("#bq")?.focus(); }, bplus() { const on = S.b.plus || S.b.ouvert; A.bvider(); S.b.plus = !on; S.rendu(); },
  bvider() { Object.assign(S.b, { q: "", photos: false, fait: "", ouvert: "", col: "", cat: "", qui: "", temps: "", app: "" }); }, btout() { A.bvider(); if (vue === "cuisinees") aller("#/bibliotheque"); else S.rendu(); },
  bfait(v) { S.b.fait = S.b.fait === v ? "" : v; S.rendu(); }, bouvre(v) { S.b.ouvert = S.b.ouvert === v ? "" : v; S.rendu(); },
  bchoix(v) { const b = S.b; b[b.ouvert] = b[b.ouvert] === v ? "" : v; if (b[b.ouvert]) b.ouvert = ""; S.rendu(); },
  dchercher() { S.dcherche = !S.dcherche; S.dq = ""; S.trouve = null; S.rendu(); $("#dq")?.focus(); },
  async chezeux(_, b) {
    if (S.dq.trim().length < 3) return dire(T("Écris d’abord un plat.", "Type a dish first.", "Gib zuerst ein Gericht ein.")); if (b) { b.disabled = true; b.textContent = T("Je cherche…", "Searching…", "Ich suche…"); }
    const c = createurs().filter((x) => x.site);
    try { const d = await cloudCreateur({ chercher: S.dq, sites: c.map((x) => ({ id: x.id, site: x.site })) }); S.trouve = d.recettes.map((r) => { const q = createur(r.qui); return recettesDe({ ...q, recettes: [r] })[0]; }); if (!S.trouve.length) dire(T("Rien de plus dans leurs sites.", "Nothing more on their sites.", "Nichts Weiteres auf ihren Seiten.")); }
    catch (e) { dire(e.message); }
    if (vue === "decouvrir") S.rendu();
  },
  chercher() { S.chercher = !S.chercher; if (!S.chercher) Object.assign(S, { q: "", cat: "", fav: false, appareil: "" }); S.rendu(); $("#q")?.focus(); },
  tout() { Object.assign(S, { cat: "", fav: false, appareil: "" }); S.rendu(); },
  toutvoir() { Object.assign(S, { q: "", cat: "", fav: false, appareil: "", chercher: false }); S.rendu(); },
  fav() { S.fav = !S.fav; S.rendu(); }, cat(v) { S.cat = S.cat === v ? "" : v; S.rendu(); }, app(v) { S.appareil = S.appareil === v ? "" : v; S.rendu(); },
  aimer(_, b) { battreCoeur(b, aimer(id)); garderVue(); },
  plus() { portions++; garderVue(); }, moins() { portions = Math.max(1, portions - 1); garderVue(); },
  // Appui long sur Ma table, ou bouton de la fiche : même volet, même confirmation.
  supprimer(v) { const r = trouver(v); if (r) volet(`${teteVolet(r)}<p class="aide">${T("La supprimer ? Elle disparaît pour toute la famille.", "Delete it? It disappears for the whole family.", "Löschen? Es verschwindet für die ganze Familie.")}</p><div class="deux"><button class="second" data-a="fermer">${T("Garder", "Keep", "Behalten")}</button><button class="go rouge" data-a="ouisupprimer" data-v="${esc(v)}">${ic("corbeille", 20)}${T("Supprimer", "Delete", "Löschen")}</button></div>`); },
  ouisupprimer(v) { if (!supprimer(v)) return; fermer(); if (vue === "recette") aller(S.liste); else garderVue(); dire(T("Recette supprimée.", "Recipe deleted.", "Rezept gelöscht.")); },
  fermer, versmodifier(v) { aller("#/modifier/" + encodeURIComponent(v)); },
  // Bouton + : que veux-tu ajouter ? Puis le champ, dans la même bulle.
  ajouterlien(v, b) {
    if (v) return A.champplus(v, b);
    bulle(b, `${[["recette", "lien", T("Lien de recette", "Recipe link", "Rezept-Link")], ["createur", "toque", T("Créateur", "Creator", "Creator")]].map(([k, i, t]) => `<button data-a="champplus" data-v="${k}"><span>${ic(i, 20)}</span><b>${t}</b></button>`).join("")}<label><span>${ic("photo", 20)}</span><b>${T("Photo ou PDF", "Photo or PDF", "Foto oder PDF")}</b><input type="file" id="joindrefond" multiple accept="image/*,application/pdf,video/mp4,video/webm,video/quicktime,text/plain"></label>`);
  },
  champplus(v, b) {
    const c = v === "createur";
    bulle(b.closest("#bulle") ? null : b, `<form id="fond"><input id="lienfond" type="text" inputmode="url" enterkeyhint="go" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${c ? T("@nom ou lien Instagram", "@name or Instagram link", "@Name oder Instagram-Link") : T("Colle le lien", "Paste the link", "Link einfügen")}" aria-label="${c ? T("Créateur : son @nom ou son lien", "Creator: their @name or link", "Creator: @Name oder Link") : T("Lien de la recette", "Recipe link", "Link zum Rezept")}"><button aria-label="${T("Ajouter", "Add", "Hinzufügen")}">${ic("plus", 24)}</button><p id="fondmot" role="alert" hidden></p></form>`, "ajout-b"); $("#lienfond")?.focus();
  },
  logo() { ouvrirPret(); },
  jeter() { jeterImport(S.brouillon?.id); S.brouillon = null; aller(S.liste); },
  corriger() { aller("#/modifier"); },
  async garder(_, b) { b.disabled = true; const biblio = S.origine === "importer", r = await garder({ ...S.brouillon, horsTable: biblio }); b.disabled = false; if (!r) return; S.brouillon = null; if (S.origine === "parler") vider(); history.replaceState(null, "", S.liste); aller("#/recette/" + encodeURIComponent(r.id)); dire(biblio ? T("Dans ta Bibliothèque.", "In your Library.", "In deiner Bibliothek.") : T("Sur ta table.", "On your table.", "Auf deinem Tisch.")); },
  annuler() { edite = null; aller(id ? "#/recette/" + encodeURIComponent(id) : S.origine === "parler" ? "#/parler" : S.saisie ? "#/importer" : "#/verifier"); },
  async enregistrer(_, b) {
    lireForme();
    if (!edite.title) { $("#forme").title.focus(); return dire(T("Donne un nom au plat.", "Give the dish a name.", "Gib dem Gericht einen Namen.")); }
    if (edite.servings && !/^[1-9]\d?$/.test(edite.servings)) { $("#forme").servings.focus(); return dire(T("Personnes : un nombre entre 1 et 99.", "People: a number from 1 to 99.", "Personen: eine Zahl von 1 bis 99.")); }
    for (const k of ["url", "video"]) if (edite[k] && !lienSur(edite[k])) return dire(T("Vérifie le lien, ou laisse-le vide.", "Check the link, or leave it empty.", "Prüfe den Link oder lass ihn leer."));
    if (!validRecipe(edite)) return dire(T("Un champ n’est pas lisible. Vérifie la recette.", "One field can’t be read. Check the recipe.", "Ein Feld ist nicht lesbar. Prüfe das Rezept."));
    const j = !id && doublon(edite); if (j && !confirm(T(`« ${j.title} » est déjà dans ta Bibliothèque. L’ajouter quand même ?`, `“${j.title}” is already in your Library. Add it anyway?`, `„${j.title}“ ist schon in deiner Bibliothek. Trotzdem hinzufügen?`))) return;
    suivrePhotos(edite, id ? trouver(id) : S.brouillon); if (id) edite = revoir(edite, trouver(id));
    const biblio = !id && S.origine === "importer"; if (!id) edite.horsTable = biblio;
    b.disabled = true; const r = await garder(edite); b.disabled = false; if (!r) return;
    if (!id && S.origine === "parler") vider();
    if (S.saisie) { S.saisie = null; fermerFaits(); } edite = null; S.brouillon = null; history.replaceState(null, "", S.liste); aller("#/recette/" + encodeURIComponent(r.id)); dire(id ? T("Enregistré.", "Saved.", "Gespeichert.") : biblio ? T("Dans ta Bibliothèque.", "In your Library.", "In deiner Bibliothek.") : T("Sur ta table.", "On your table.", "Auf deinem Tisch."));
  },
  // Dernière étape : une note pour la prochaine fois, puis la recette est comptée comme cuisinée. « Quitter » ne compte rien.
  terminercuisson(_, b) {
    if (id === "combo") return A.fini(_, b); const n = K.C.minuteurs.filter((m) => m.marche).length;
    volet(`<div class="vtete"><h2>${T("Repas terminé", "Meal finished", "Fertig gekocht")}</h2><button class="rond" data-a="fermer" aria-label="${T("Continuer à cuisiner", "Keep cooking", "Weiterkochen")}">${ic("x")}</button></div>${n ? `<p class="notice-a">${ic("minuterie", 20)}<span>${n} ${T(n > 1 ? "minuteurs tournent encore : ils seront arrêtés." : "minuteur tourne encore : il sera arrêté.", "timer(s) still running: they will stop.", "Timer laufen noch: sie werden gestoppt.")}</span></p>` : ""}<label class="photo-fin">${ic("photo", 34)}<b>${T("Photo de mon plat", "Photo of my dish", "Foto von meinem Gericht")}</b><input type="file" accept="image/*" id="photofin" hidden></label><label class="champ">${T("Une amélioration pour la prochaine fois ?", "Anything to improve next time?", "Was nächstes Mal verbessern?")}<textarea id="mnote" rows="3" placeholder="${T("Facultatif", "Optional", "Freiwillig")}">${esc(perso(id).note)}</textarea></label><button class="second plein-l" data-a="fini">${ic("ok", 22)}${T("Terminer sans photo", "Finish without photo", "Ohne Foto beenden")}</button>`);
  },
  async fini(_, b, ensuite) {
    if (b) b.disabled = true; const cuisine = plat(id), parts = K.C?.portions || Number(cuisine?.servings) || 0; let ids = [id]; const fiche = "#/recette/" + encodeURIComponent(id);
    if (id === "combo") { const r = await creerCombo(); if (!r) { if (b) b.disabled = false; return; } ids = [...new Set([r.id, ...r.combo.plats.map((p) => p.id)])].filter(trouver); K.finir(); }
    else { const note = $("#mnote")?.value.trim(); if (note !== undefined && note !== (perso(id).note || "")) noterPerso(id, { note }); K.finir(); fermer(); remplacerAdresse(fiche); }
    const a1 = cuisinee(ids), a2 = noterPlat(ids.filter((i) => !trouver(i)?.combo)), defaire = () => { a1(); a2(); }; navigator.vibrate?.(20);
    const fete = (rendre = () => {}) => ensuite ? ensuite() : dire(T("Bon appétit ! Rangée dans Cuisinées.", "Enjoy! Added to Cooked.", "Guten Appetit! Unter Gekocht gespeichert."), () => { defaire(); rendre(); if (vue === "recette" || LISTES.includes(vue)) garderVue(); });
    setTimeout(() => { if (!cuisine || !proposerRetrait(cuisine, parts, fete)) fete(); }, 260); // après le changement d'écran
  },
  cuisiner(v) { fermer(); if (K.C && K.C.id !== v) return demanderCuisson(v); ouvrirCuisson(v); },
  remplacercuisson(v) { K.finir(); fermer(); ouvrirCuisson(v); },
  quitter() { remplacerAdresse("#/accueil"); },
  avant() { allerEtape(etapeDe(plat(id)) - 1); }, apres() { allerEtape(etapeDe(plat(id)) + 1); },
  versetape(v) { if (vue === "cuisine") return allerEtape(+v); K.changer({ etape: +v }); aller("#/cuisine/" + encodeURIComponent(K.C.id)); },
  // Plusieurs minuteurs tournent ensemble ; chacun se met en pause ou s'arrête seul.
  lancer(v) { son ||= new (window.AudioContext || window.webkitAudioContext)(); son.resume?.(); K.lancer(etapeDe(plat(id)), +v); compter(); garderVue(); },
  mnpause(v) { K.basculer(v); compter(); garderVue(); }, mnstop(v) { K.arreter(v); garderVue(); },
  autreduree() { volet(`<div class="vtete"><h2>${T("Autre durée", "Other time", "Andere Zeit")}</h2><button class="rond" data-a="fermer" aria-label="${T("Fermer", "Close", "Schließen")}">${ic("x")}</button></div><form id="fduree"><label class="champ">${T("Minutes", "Minutes", "Minuten")}<input id="mduree" type="number" inputmode="numeric" min="1" max="600" required></label><button class="go plein-l">${T("Lancer", "Start", "Starten")}</button></form>`); $("#mduree").focus(); },
  async alertes() { const p = await Notification.requestPermission().catch(() => ""); dire(p === "granted" ? T("Alertes activées.", "Notifications on.", "Benachrichtigungen an.") : T("Alertes refusées par le téléphone.", "Notifications blocked by the phone.", "Vom Handy blockiert.")); garderVue(); },
  appareil(v) { const la = K.C.appareil ?? (Object.keys({ mc: 1, hys: 1, cookeo: 1 }).find((k) => cite(k, plat(id))) || ""); K.changer({ appareil: la === v ? "" : v }); garderVue(); A.robot(); },
  robot() { const r = plat(id); volet(voletRobot(r, etapeDe(r))); },
  langue(v) { choisirLangue(v); fermer(); garderVue(); },
  // L'app se recharge : chaque écran, minuteur et message repart dans la langue choisie. Marche aussi hors ligne.
  interface(v) { if (v === langueUI()) return; if (choisirLangueUI(v)) location.reload(); else dire(T("Ce téléphone ne garde pas ce choix.", "This phone can’t save this choice.", "Dieses Handy kann die Wahl nicht speichern.")); },
  film() { const k = id || vue; film = film === k ? "" : k; S.rendu(); scrollTo(0, 0); },
  async etapes() { // lire la recette complète sans la mettre sur la table
    const x = idee(id); if (!x || lecture(x).lit) return;
    const p = lireEtapes(x).catch(() => {}); garderVue(); await p; if (vue === "idee" && id === x.id) garderVue();
  },
  async completer() { // la recette est sur la table, sans étapes : on les cherche et on les enregistre
    const v = id, p = completer(v).then((r) => dire(r ? T("Étapes ajoutées.", "Steps added.", "Schritte hinzugefügt.") : T("Recette introuvable.", "Recipe not found.", "Rezept nicht gefunden.")), (e) => dire(e.message)); garderVue(); await p; if (vue === "recette" && id === v) garderVue();
  },
  // Le + d'une recette : elle est choisie en premier, les autres s'ajoutent d'un appui.
  cumuler(v) { const y = scrollY; navigator.vibrate?.(10); A.combo(v); scrollTo(0, y); },
  // Vider la table : la table est partagée, on demande d'abord. Rien n'est supprimé, et un appui remet tout.
  toutoter() {
    const l = surTable(), n = l.length; if (!n) return;
    volet(`<div class="vtete"><h2>${T("Vider Ma table ?", "Clear My table?", "Mein Tisch leeren?")}</h2><button class="rond" data-a="fermer" aria-label="${T("Fermer", "Close", "Schließen")}">${ic("x")}</button></div><div class="plats-v" aria-hidden="true">${l.slice(0, 4).map((r) => `<span class="plato">${assiette(r)}</span>`).join("")}${n > 4 ? `<b>+${n - 4}</b>` : ""}</div><p class="aide">${n > 1 ? T(`Les ${n} plats seront retirés pour <b>toute la famille</b>. Les recettes restent dans la Bibliothèque.`, `The ${n} dishes will be removed for <b>the whole family</b>. The recipes stay in the Library.`, `Die ${n} Gerichte werden für <b>die ganze Familie</b> entfernt. Die Rezepte bleiben in der Bibliothek.`) : T("Le plat sera retiré pour <b>toute la famille</b>. La recette reste dans la Bibliothèque.", "The dish will be removed for <b>the whole family</b>. The recipe stays in the Library.", "Das Gericht wird für <b>die ganze Familie</b> entfernt. Das Rezept bleibt in der Bibliothek.")}</p><div class="deux"><button class="second" data-a="fermer">${T("Garder", "Keep", "Behalten")}</button><button class="go rouge" data-a="ouitoutoter">${T("Tout effacer", "Clear all", "Alles löschen")}</button></div>`);
  },
  ouitoutoter() {
    const ids = surTable().map((r) => r.id); fermer(); if (!poserTout(ids, false)) return;
    navigator.vibrate?.(10); Object.assign(S, { q: "", cat: "", fav: false, appareil: "" }); garderVue();
    dire(T("Table vidée. Tes recettes restent dans la Bibliothèque.", "Table cleared. Your recipes stay in the Library.", "Tisch geleert. Deine Rezepte bleiben in der Bibliothek."), () => { if (poserTout(ids, true)) garderVue(); });
  },
  ajouter() { ouvrirAppareil(); }, parlerici() { fermer(); aller("#/parler"); },
  plustable() { volet(V.voletTable()); },
  // Poser ou retirer : la recette reste toujours dans la Bibliothèque.
  poser(v, b) {
    const r = trouver(v), on = !!r?.horsTable; if (!r || !poser(v, on)) return;
    navigator.vibrate?.(10); garderVue();
    if (b.closest("#tliste")) return b.setAttribute("aria-pressed", on);
    fermer(); dire(on ? T("Sur ta table.", "On your table.", "Auf deinem Tisch.") : T("Retirée de ta table. Elle reste dans ta Bibliothèque.", "Removed from your table. It stays in your Library.", "Vom Tisch entfernt. Es bleibt in deiner Bibliothek."));
  },
  poseraimee(v) { fermer(); A.prendre(v); }, // une recette aimée, pas encore lue
  versimporter() { fermer(); aller("#/importer"); },
  async prendre(v) {
    const x = idee(v || id); if (!x || charge) return;
    const { lu } = lecture(x);
    if (lu && x.insta) { // déjà lue : pas de deuxième lecture, seulement une photo à chaque étape
      const { texte, date, createur: c, insta, aime, ...y } = completee(x, lu);
      const r = { ...y, id: crypto.randomUUID(), photo: image(x) || x.photo, video: x.url, category: lu.category || x.category };
      dire(T("Je prends une photo de chaque étape.", "Taking a photo of each step.", "Ich mache ein Foto von jedem Schritt.")); await recevoirLue(x.url, { r, manque: [], film: true }); return garderVue();
    }
    if (x.insta) { const mot = enFond(x.url, true); return mot ? dire(mot) : 0; } // un Reel passe par les 5 vérifications, sans bloquer l'app
    const parti = () => vue !== "idee" || id !== x.id;
    charge = true; if (parti()) dire(T("Je lis la recette…", "Reading the recipe…", "Ich lese das Rezept…")); else S.rendu();
    try {
      const { r, film, manque } = await pendant(lireLien(x.url));
      Object.assign(r, { photo: image(x) || r.photo, cadre: x.photo ? x.cadre : r.cadre, source: x.source, kcal: r.kcal || String(x.kcal || ""), proteines: r.proteines || String(x.proteines || ""), total: r.total || x.total });
      const X = await recevoirLue(x.url, { r, film, manque }); charge = false; if (!parti()) ouvrirLigne(X);
    } catch (e) { charge = false; if (!parti()) S.rendu(); dire(e.login ? e.message : T("Lecture impossible. Ouvre l’original en haut à droite.", "Can’t read it. Open the original, top right.", "Nicht lesbar. Öffne das Original oben rechts.")); }
  },
  exporter() {
    const u = URL.createObjectURL(new Blob([JSON.stringify({ ...exporter(), collections: toutesCollections() }, null, 2)], { type: "application/json" })), a = document.createElement("a");
    a.href = u; a.download = "core-memory-meals-" + new Date().toISOString().slice(0, 10) + ".json"; a.click(); setTimeout(() => URL.revokeObjectURL(u), 10000);
  },
  async ouirestaurer() { const l = attente; attente = null; if (await restaurer(l)) { recevoirCollections(l.collections); aller("#/"); dire(T("Carnet restauré.", "Recipe book restored.", "Rezeptbuch wiederhergestellt.")); } }, nonrestaurer() { attente = null; S.rendu(); },
};
brancher((maj) => { if (maj && vue === "recette") portions = perso(id).portions || Number(trouver(id)?.servings) || 0; garderVue(); });
brancherAccueil(() => garderVue()); brancherAssiettes(() => garderVue()); brancherVolet(volet); [brancherReserves, brancherTickets, brancherLearning].forEach((f) => f(() => garderVue())); brancherFamille(() => garderVue(), poserVol);
function chercherPlat(q) { A.bvider(); S.b.q = q.trim(); if (BIBLIO.includes(vue)) S.rendu(); else aller("#/accueil"); document.activeElement?.blur(); }
const battreCoeur = (b, on) => { b.setAttribute("aria-pressed", !!on); if (!doux.matches) b.firstElementChild.animate([{ scale: 1 }, { scale: 1.35 }, { scale: 1 }], { duration: 320, easing: "cubic-bezier(.34,1.56,.64,1)" }); };
const garderVue = () => { const y = scrollY; S.rendu(); scrollTo(0, y); };
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-a]"); if (!b || b.disabled) return;
  if (b.tagName === "A") e.preventDefault();
  A[b.dataset.a]?.(b.dataset.v, b);
});
const teteVolet = (r) => `<div class="vtete plat-v"><span class="plato">${assiette(r)}</span><h2>${esc(r.title || T("Sans titre", "Untitled", "Ohne Titel"))}</h2><button class="rond" data-a="fermer" aria-label="${T("Fermer", "Close", "Schließen")}">${ic("x")}</button></div>`;
const lancerFond = (t) => { const mot = enFond(t), p = $("#fondmot"); if (!mot) return fermer(); p.textContent = mot; p.hidden = false; };
$("#volet").addEventListener("click", (e) => { if (e.target.id === "volet") fermer(); }); // toucher à côté ferme

// Appui long sur une assiette de Ma table : que faire de cette recette ?
let tenu = null, avale = false;
function voletPlat(v) {
  const r = trouver(v); if (!r) return; navigator.vibrate?.(15);
  volet(`${teteVolet(r)}<div class="choix-v">${r.horsTable ? "" : `<button data-a="poser" data-v="${esc(v)}">${ic("moins", 24)}${T("Retirer de ma table", "Remove from my table", "Vom Tisch nehmen")}</button>`}<button data-a="versmodifier" data-v="${esc(v)}">${ic("crayon", 24)}${T("Modifier", "Edit", "Bearbeiten")}</button>${r.steps.length && !r.combo ? `<button data-a="mixer" data-v="${esc(v)}">${ic("combo", 24)}${T("Mixer avec une autre", "Mix with another", "Mit anderem mixen")}</button><button data-a="combo" data-v="${esc(v)}">${ic("couverts", 24)}${T("Cuisiner avec un autre plat", "Cook with another dish", "Mit anderem Gericht kochen")}</button>` : ""}<button class="danger" data-a="supprimer" data-v="${esc(v)}">${ic("corbeille", 24)}${T("Supprimer la recette", "Delete the recipe", "Rezept löschen")}</button></div>`);
}
// Appui long sur une carte de la Bibliothèque ou des Favoris : la croix paraît sur la photo. Toucher ailleurs la range.
let croisee = null;
const rangerCroix = () => { croisee?.classList.remove("ote"); croisee?.querySelector(".jette")?.remove(); croisee = null; };
function sortirCroix(carte) {
  const a = carte?.querySelector("[data-plat]"); if (!a) return; rangerCroix(); navigator.vibrate?.(15); croisee = carte; carte.classList.add("ote");
  carte.insertAdjacentHTML("beforeend", `<button class="jette" data-a="otercarte" data-v="${esc(a.dataset.plat)}" aria-label="${T("Supprimer", "Delete", "Löschen")} : ${esc(a.querySelector("b")?.textContent)}"><i>${ic("x", 30)}</i></button>`);
}
const TENIR = "#table .plat[data-plat],#biblio .carte a,.alim", tenirSur = (el) => (el.matches(".alim") ? modifierAliment(el.dataset.v) : el.closest("#biblio") ? sortirCroix(el.closest(".carte")) : voletPlat(el.dataset.plat));
const lacher = () => { if (!tenu) return; clearTimeout(tenu.t); tenu.el.classList.remove("tenu"); tenu = null; };
document.addEventListener("pointerdown", (e) => {
  avale = false; lacher(); if (!croisee?.isConnected) croisee = null; // la carte a été supprimée ou redessinée
  if (croisee && !e.target.closest(".jette")) { rangerCroix(); avale = true; return; }
  const el = e.target.closest(TENIR); if (!el || S.choix || e.button) return;
  el.classList.add("tenu"); tenu = { el, x: e.clientX, y: e.clientY, t: setTimeout(() => { avale = true; lacher(); tenirSur(el); }, 480) };
});
document.addEventListener("pointermove", (e) => { if (tenu && Math.hypot(e.clientX - tenu.x, e.clientY - tenu.y) > 10) lacher(); });
for (const t of ["pointerup", "pointercancel"]) document.addEventListener(t, lacher);
document.addEventListener("contextmenu", (e) => { if (e.target.closest(".jette")) return e.preventDefault();
  const el = e.target.closest(TENIR); if (!el) return; e.preventDefault(); if (!avale && !S.choix) { avale = e.pointerType === "touch"; lacher(); tenirSur(el); } });
document.addEventListener("click", (e) => { if (avale) { avale = false; if (!e.target.closest("#volet [data-a]")) { e.preventDefault(); e.stopImmediatePropagation(); } } }, true);
document.addEventListener("submit", (e) => { e.preventDefault(); const f = e.target.id; if (f === "falim") enregistrerAliment(e.target); if (f === "fajout") lireAjout(); if (f === "fcourse") ecrireCourse(); if (f === "fcolle") lireColle(); if (f === "fligne") enregistrerLigne(); if (f === "fproduit") enregistrerProduit(e.target); if (f === "fhq" || f === "fbq") chercherPlat(e.target.querySelector("input").value); if (f === "fduree") { const m = +$("#mduree").value; if (m > 0 && m <= 600) { fermer(); A.lancer(Math.round(m * 60)); } } if (f === "fond") lancerFond($("#lienfond").value); if (f === "lire") envoyerLien($("#lien").value); if (f === "suivreform") suivre($("#profil").value); if (f === "suivresite") actionsCreateurs.resuivre(); if (f === "colneuve") creerDepuis($("#colnom").value); if (f === "colrenom") renommerDepuis($("#colnom").value); });
document.addEventListener("paste", (e) => { if (!["lien", "lienfond"].includes(e.target.id)) return; const t = e.clipboardData?.getData("text/plain") || ""; if (/https?:\/\//.test(t)) { e.preventDefault(); if (e.target.id === "lien") envoyerLien(t); else { e.target.value = t.trim(); lancerFond(t); } } });
document.addEventListener("input", (e) => {
  const el = e.target;
  if (el.id === "tq") $("#tliste").innerHTML = V.choixTable(el.value); if (el.id === "jq") $("#jliste").innerHTML = listeJour(el.value); if (el.id === "adpar") saisieAdapter(el); if (el.dataset.vi) saisieReserves(el); if (el.dataset.pi) saisieFoyer(el); if (el.dataset.tc) saisieTicket(el); if (el.id === "pzoom") zoomer(el);
  if (el.id === "q") { S.q = el.value; $("#table").innerHTML = V.corpsTable(); }
  else if (el.id === "dq") { S.dq = el.value; S.trouve = null; $("#idees").innerHTML = V.corpsDecouvrir(); }
  else if (el.id === "bq") { S.b.q = el.value; $("#biblio").innerHTML = V.corpsBiblio(); }
  else if (el.id === "parquoi") saisieCombo(el); else if (el.id === "mxq" || el.id === "mxdemande") saisieMixer(el);
  else if (el.id === "ecrit") saisieParler(el); else if (el.id === "texte" || el.id === "lien") saisieImporter(el);
});
document.addEventListener("change", async (e) => {
  const el = e.target;
  if (el.dataset.coche !== undefined) return el.checked ? coches.add(+el.dataset.coche) : coches.delete(+el.dataset.coche);
  if (el.dataset.course !== undefined) return cocherCourse(el);
  if (el.dataset.platPhoto && el.files[0]) return photoPlat(el.files[0], el.dataset.platPhoto);
  if (el.id === "photofin" && el.files[0]) { const f = el.files[0], i = id; return A.fini(null, null, () => photoPlat(f, i)); }
  if ("photofrigo" in el.dataset && el.files[0]) return photoReserves(el.files[0]);
  if ("photocote" in el.dataset && el.files[0]) return photoACote(el.files[0]);
  if ("phototicket" in el.dataset && el.files[0]) return photoTicket(el.files[0]);
  if (el.id === "joindre") return joindre(el.files);
  if (el.id === "photoimport" || el.dataset.photoimport !== undefined) return photoImport(el.files[0]);
  if (el.dataset.photoetape !== undefined) return photoEtape(+el.dataset.photoetape, el.files[0]);
  if (el.id === "joindrefond") { const f = [...el.files]; fermer(); if (f.length) { joindreEnFond(f); dire(T("Lecture lancée. Continue ta visite.", "Reading started. Keep browsing.", "Lesen gestartet. Stöbere ruhig weiter.")); } return; }
  if (el.id === "photoparler" && el.files[0]) return photoParler(el.files[0]);
  if (el.dataset.photo !== undefined && el.files[0]) { try { lireForme(); edite.photo = await smallPhoto(el.files[0], 900); delete edite.cadre; garderVue(); } catch { dire(T("Photo illisible. Essaie un fichier JPEG ou PNG.", "Photo unreadable. Try a JPEG or PNG file.", "Foto nicht lesbar. Versuche JPEG oder PNG.")); } }
  if (el.id === "restaurer" && el.files[0]) {
    try {
      const b = JSON.parse(await el.files[0].text());
      if (b.format !== "mijote" || b.version !== 1 || !Array.isArray(b.recipes) || !b.recipes.every(validRecipe) || new Set(b.recipes.map((r) => r.id)).size !== b.recipes.length) throw 0;
      attente = Object.assign(b.recipes, { collections: b.collections }); S.rendu();
    } catch { dire(T("Ce fichier ne contient pas de sauvegarde Ma Table.", "This file has no Ma Table backup.", "Diese Datei enthält keine Ma-Table-Sicherung.")); }
  }
});
// Photo d'étape introuvable (site hors ligne, lien mort) : la place reste, et le dit.
document.addEventListener("error", (e) => { const i = e.target; if (i.tagName !== "IMG" || !i.closest(".medias,.etapes.a8")) return; if (i.dataset.secours) { i.src = i.dataset.secours; delete i.dataset.secours; i.insertAdjacentHTML("afterend", `<span class="etq bas-g">${ic("photo", 18)}${T("Photo du plat", "Photo of the dish", "Foto des Gerichts")}</span>`); return; } const en = !!i.closest(".medias"), v = document.createElement(en ? "div" : "span"); v.className = en ? "vide-m" : "vide-p"; v.innerHTML = ic("photo", 24) + (en ? `<span>${T("Photo introuvable", "Photo not found", "Foto nicht gefunden")}</span>` : ""); if (!en) v.setAttribute("aria-label", T("Photo introuvable", "Photo not found", "Foto nicht gefunden")); const m = i.closest(".medias:not(.deux-m)"); i.replaceWith(v); m?.classList.add("rien-m"); }, true);
document.addEventListener("error", (e) => { const p = e.target.tagName === "IMG" && e.target.closest(".as,.ph"); if (p) { p.classList.add("perdue"); e.target.remove(); } }, true);
// En cuisine : glisser à gauche ou à droite change d'étape.
let depart = null;
document.addEventListener("pointerdown", (e) => { depart = vue === "cuisine" && !e.target.closest(".barre,.rayons,input,dialog,button") ? [e.clientX, e.clientY] : null; });
document.addEventListener("pointerup", (e) => { if (!depart) return; const dx = e.clientX - depart[0], dy = e.clientY - depart[1]; depart = null; if (Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(dy) * 1.6) allerEtape(etapeDe(plat(id)) + (dx < 0 ? 1 : -1)); });
document.addEventListener("keydown", (e) => { if (vue === "cuisine" && !e.target.closest("input,textarea")) { if (e.key === "ArrowRight") A.apres(); if (e.key === "ArrowLeft") A.avant(); } });

addEventListener("hashchange", naviguer);
addEventListener("extraits", () => { if (vue === "cuisine") garderVue(); });
addEventListener("traduit", () => { if ([...LISTES, "recette", "idee", "cuisine", "verifier"].includes(vue) && !/^(?:q|dq|bq|hq)$/.test(document.activeElement?.id || "")) garderVue(); });
addEventListener("carnet", () => { fermerFaits(); if ([...LISTES, "reglages", "muse"].includes(vue) && !/^(?:q|dq|bq|hq|profil|sonsite)$/.test(document.activeElement?.id || "")) garderVue(); });
let L0 = document.documentElement.clientWidth;
addEventListener("resize", () => { if (document.documentElement.clientWidth === L0) return; L0 = document.documentElement.clientWidth; if (["", "cuisine"].includes(vue)) garderVue(); });
const reveil = () => { if (document.hidden) return; pomper(); peindreLogo(); actualiserFamille(); lireMuse(); etatMuse(); synchroniserLectures(); synchroniserFaites(); synchroniserPerso(); connaitre(); synchroniserCollections(); verifierJour(); compter(); synchroniserCreateurs().then(() => ["createur", "decouvrir"].includes(vue) && relireAnciens()); if (vue === "cuisine") veiller(true); };
document.addEventListener("visibilitychange", reveil); addEventListener("online", reveil);

// Partage Android (?title=…&text=…&url=…) : traité une seule fois, puis retiré de l'adresse.
{ const q = new URLSearchParams(location.search); if (["title", "text", "url"].some((k) => q.get(k))) { const p = new URLSearchParams(); for (const k of ["title", "text", "url"]) if (q.get(k)) p.set(k, q.get(k)); history.replaceState(null, "", location.pathname + "#partage?" + p); } }
// L'app s'ouvre sur l'Accueil.
if (!location.hash) history.replaceState(null, "", location.pathname + location.search + "#/accueil");
// Les textes posés hors des écrans : panneaux, suivi, et le panneau de mise à jour commun aux apps.
$("#volet").setAttribute("aria-label", T("Choix", "Options", "Auswahl")); $("#bulle").setAttribute("aria-label", T("Choix", "Options", "Auswahl"));
$("#suivi").setAttribute("aria-label", T("Suivi des imports", "Imports in progress", "Laufende Importe"));
window.majTexte = (cle, ia = "") => ({
  page: T("Mettre à jour cette page avec une IA", "Update this page with an AI", "Diese Seite mit einer KI ändern"), ia: T("Modifier cette page avec ", "Edit this page with ", "Diese Seite ändern mit ") + ia,
  copie: T("Copie cette demande pour ", "Copy this request for ", "Kopiere diese Anfrage für ") + ia, colle: T("Demande copiée · colle-la dans ", "Request copied · paste it into ", "Anfrage kopiert · füge sie ein in ") + ia,
  ouvre: T(`Ouverture de ${ia} · écris ce que tu veux changer`, `Opening ${ia} · write what you want to change`, `${ia} wird geöffnet · schreib, was du ändern willst`) })[cle];
peindreLogo();
await ouvrirCarnet(); await ouvrirPlats();
document.fonts?.load('700 17px Figtree').then(() => vue === "" && garderVue());
setInterval(() => { if (!document.hidden) verifierJour(); }, 30_000); // minuit à Zurich : la prépa du moment passe devant
await rattraper().catch(() => {});
suivreFamille(); naviguer(); reveil();
navigator.serviceWorker?.register("./sw.js").catch(() => {});
