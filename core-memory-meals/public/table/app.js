// Core Memory Meals V2 « Ma table » : navigation, gestes et minuteurs.
import { $, S, carnet, illisible, trouver, ouvrirCarnet, garder, poser, poserTout, surTable, aimes, aimer, aimerIdee, supprimer, remettre, exporter, restaurer, synchroniser, synchroniserFaites, cuisinee, lireMuse, doublon, dire, aller, lienSur, image, esc, ic, assiette, volet, bulle, fermer, enClair, suivrePhotos } from "./noyau.js";
import { validRecipe, minuteur, chrono, blank } from "./recette.js";
import { smallPhoto, cloudCreateur } from "./nuage.js";
import * as V from "./vues.js";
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
let vue = "", id = "", portions = 0, coches = new Set(), etape = 0, charge = false, attente = null;
const LISTES = ["", "decouvrir", "createur", "bibliotheque", "favoris"], hauts = new Map(), otees = new Map();
Object.assign(S, { choix: null, dq: "", dcherche: false, trouve: null });
const idee = (i) => [...(S.trouve || []), ...createurs().flatMap(recettesDe), ...aimes.map((x) => ({ ...blank(), ...x }))].find((y) => y.id === i) || otees.get(i);
const plat = (i) => (i === "combo" ? recetteCombo() : trouver(i)); // le combo en cours se cuisine sans être gardé
let film = ""; // la vidéo ouverte
const minuteurs = new Map(); // étape → { reste, marche, fin, fini }

function lireAdresse() {
  let [, v = "", i = ""] = location.hash.split("/");
  try { i = decodeURIComponent(i); } catch { i = ""; }
  return [v === "createurs" ? "decouvrir" : v, i]; // « Pour toi » est devenu Découvrir
}
function html() {
  const r = vue === "cuisine" ? plat(id) : trouver(id);
  if (illisible && vue !== "reglages") return `<div class="rien depart"><h2>Carnet illisible</h2><p>Restaure ta copie de sécurité pour le retrouver.</p><a class="go" href="#/reglages">Restaurer</a></div>`;
  switch (vue) {
    case "recette": return r ? V.vueFiche(r, { portions, coches, film: film === id }) : null;
    case "cuisine": return r?.steps.length ? V.vueCuisine(r, etape, { portions, temps: minuteurs }) : null;
    case "verifier": return S.brouillon ? V.vueFiche(S.brouillon, { portions, coches, neuf: true, film: film === vue }) : null;
    case "modifier": { const x = id ? r : S.brouillon; return x ? V.vueModifier((edite = edite?.id === x.id ? edite : structuredClone(x)), !id) : null; }
    case "decouvrir": return S.dcherche ? V.vueDecouvrir() : vueCreateurs(V.cartes);
    case "idee": { const x = idee(id); return x ? V.vueIdee(x, { charge, film: film === id, ...lecture(x) }) : null; }
    case "createur": { const c = createur(id); return c ? vueCreateurs(V.cartes, c) : null; }
    case "bibliotheque": case "favoris": S.b.fav = vue === "favoris"; return V.vueBiblio();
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
  if (h === null) { history.replaceState(null, "", "#/"); vue = ""; id = ""; return S.rendu(); }
  const rangs = [...document.querySelectorAll("[data-rang]")].map((x) => [x.dataset.rang, x.scrollLeft]);
  const lue = $("#extrait");
  $("#app").innerHTML = h; if (vue === "cuisine") boucler(lue, extrait(plat(id), etape)); document.body.dataset.vue = vue || "table";
  for (const [k, x] of rangs) { const el = document.querySelector(`[data-rang="${k}"]`); if (el) el.scrollLeft = x; }
  $("#maj").hidden = vue !== "reglages";
  if (vue === "parler") peindre();
  if (vue === "modifier") cadrer();
};
const NOMS = { recette: "Recette", cuisine: "En cuisine", verifier: "À garder", modifier: "Modifier", decouvrir: "Découvrir", idee: "Découvrir", createur: "Découvrir", bibliotheque: "Bibliothèque", favoris: "Favoris", combo: "Combo", mixer: "Mixer", suivre: "Nouveau créateur", muse: "Muse", parler: "Parler", importer: "Importer", reglages: "Réglages" };

// Passage d'un écran à l'autre. L'assiette touchée grandit jusqu'à la fiche.
function naviguer() {
  if (location.hash.startsWith("#partage?")) return partage();
  const [v, i] = lireAdresse(), avant = vue, avantId = id;
  if (v === "partage") return;
  if (LISTES.includes(avant)) hauts.set(avant + "/" + avantId, scrollY);
  if (v === "suivre" && avant !== "suivre" || v === "decouvrir") nouveau();
  if (["createur", "decouvrir"].includes(v)) relireAnciens();
  if (["bibliotheque", "favoris"].includes(v) && ["bibliotheque", "favoris"].includes(avant) && v !== avant) A.bvider(); // chaque onglet repart sans filtre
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
    if (["recette", "verifier"].includes(vue) && !(avant === "cuisine" && avantId === id)) { const r = vue === "verifier" ? S.brouillon : trouver(id); portions = Number(r?.servings) || 0; coches = new Set(); }
    if (vue === "cuisine" && avant !== "cuisine") { etape = 0; minuteurs.clear(); if (!portions || id === "combo") portions = Number(plat(id)?.servings) || 0; veiller(true); preparer(plat(id)); }
    if (avant === "cuisine" && vue !== "cuisine") { minuteurs.clear(); veiller(false); }
    S.rendu();
    document.title = (NOMS[vue] || "Ma table") + " · Core Memory Meals";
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
function battre() {
  let actif = false;
  for (const [i, m] of minuteurs) {
    if (!m.marche) continue;
    m.reste = (m.fin - Date.now()) / 1000; actif = true;
    if (m.reste <= 0) { Object.assign(m, { marche: false, fini: true, reste: 0 }); sonner(); dire(`Étape ${i + 1} : c’est prêt.`); if (vue === "cuisine") S.rendu(); continue; }
    if (vue !== "cuisine") continue;
    if (i === etape) { const b = $("#mn .tab"); if (b) b.textContent = chrono(Math.ceil(m.reste)); }
    else { const b = document.querySelector(`[data-t="${i}"]`); if (b) b.textContent = chrono(Math.ceil(m.reste)); }
  }
  if (!actif) { clearInterval(horloge); horloge = null; }
}
function allerEtape(n) {
  const r = plat(id); if (!r) return;
  if (n < 0 || n === etape || n >= r.steps.length) return; // glisser ne termine pas : il faut toucher « Terminé »
  const sens = Math.sign(n - etape), vieux = getComputedStyle($(".tourne") || document.body).rotate;
  etape = n; S.rendu();
  if (doux.matches) return;
  const p = $("#pas"), a = $(".tourne"), courbe = "cubic-bezier(.22,1,.36,1)";
  p.animate([{ opacity: 0, transform: `translateX(${sens * 28}px)` }, { opacity: 1, transform: "none" }], { duration: 260, easing: courbe });
  if (a && vieux && vieux !== "none") a.animate([{ rotate: vieux }, { rotate: getComputedStyle(a).rotate }], { duration: 520, easing: courbe });
}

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
  for (const el of $("#forme").elements) if (el.name) edite[el.name] = ["ingredients", "steps", "equipment"].includes(el.name) ? el.value.split("\n").map((s) => s.trim()).filter(Boolean) : el.value.trim();
}

// ---------- Actions ----------
const A = {
  ...actionsParler, ...actionsImporter, ...actionsCreateurs, ...actionsCombo, ...actionsMixer, ...actionsCollections, ...actionsExtraits, ...actionsMuse, extraitencore() { preparer(plat(id), true); },
  // Un cœur, partout pareil : recette du carnet, ou carte gardée dans la Bibliothèque.
  async coeur(v, b) {
    const x = idee(v), r = trouver(v) || (x && deja(x)); if (!r && !x) return;
    if (!r && aimes.some((a) => a.id === v)) otees.set(v, x); // retouchable tant que la carte est à l'écran
    const on = r ? aimer(r.id) : await aimerIdee(x);
    battreCoeur(b, on); if (on && !r) dire("Dans ta Bibliothèque.");
  },
  // La croix, sortie par un appui long : supprimée tout de suite, « Annuler » la remet comme avant.
  async otercarte(v, b) {
    const r = trouver(v), x = r || idee(v); if (!x) return; b.disabled = true;
    const garde = { ...enClair(x), photo: image(x) || x.photo || "" }, carte = b.closest(".carte");
    if (!doux.matches) await carte.animate([{ opacity: 1, scale: 1 }, { opacity: 0, scale: 0.9 }], { duration: 160, easing: "ease-in", fill: "forwards" }).finished.catch(() => {});
    if (r) { if (!supprimer(v)) return garderVue(); } else if (aimes.some((a) => a.id === v)) await aimerIdee(x);
    navigator.vibrate?.(10); garderVue();
    dire(r ? "Recette supprimée pour la famille." : "Retirée de tes favoris.", async () => { if (r) await remettre(garde); else if (!aimes.some((a) => a.id === v)) await aimerIdee(garde); if (LISTES.includes(vue)) garderVue(); });
  },
  bchercher() { S.b.cherche = !S.b.cherche; S.b.q = ""; S.rendu(); $("#bq")?.focus(); },
  bvider() { Object.assign(S.b, { q: "", cherche: false, fait: "", ouvert: "", col: "", cat: "", qui: "", temps: "", app: "" }); }, btout() { A.bvider(); S.rendu(); },
  bfait(v) { S.b.fait = S.b.fait === v ? "" : v; S.rendu(); }, bouvre(v) { S.b.ouvert = S.b.ouvert === v ? "" : v; S.rendu(); },
  bchoix(v) { const b = S.b; b[b.ouvert] = b[b.ouvert] === v ? "" : v; if (b[b.ouvert]) b.ouvert = ""; S.rendu(); },
  dchercher() { S.dcherche = !S.dcherche; S.dq = ""; S.trouve = null; S.rendu(); $("#dq")?.focus(); },
  async chezeux(_, b) {
    if (S.dq.trim().length < 3) return dire("Écris d’abord un plat."); if (b) { b.disabled = true; b.textContent = "Je cherche…"; }
    const c = createurs().filter((x) => x.site);
    try { const d = await cloudCreateur({ chercher: S.dq, sites: c.map((x) => ({ id: x.id, site: x.site })) }); S.trouve = d.recettes.map((r) => { const q = createur(r.qui); return recettesDe({ ...q, recettes: [r] })[0]; }); if (!S.trouve.length) dire("Rien de plus dans leurs sites."); }
    catch (e) { dire(e.message); }
    if (vue === "decouvrir") S.rendu();
  },
  chercher() { S.chercher = !S.chercher; if (!S.chercher) Object.assign(S, { q: "", cat: "", fav: false, appareil: "" }); S.rendu(); $("#q")?.focus(); },
  tout() { Object.assign(S, { cat: "", fav: false, appareil: "" }); S.rendu(); },
  toutvoir() { Object.assign(S, { q: "", cat: "", fav: false, appareil: "", chercher: false }); S.rendu(); },
  fav() { S.fav = !S.fav; S.rendu(); }, cat(v) { S.cat = S.cat === v ? "" : v; S.rendu(); }, app(v) { S.appareil = S.appareil === v ? "" : v; S.rendu(); },
  aimer(_, b) { battreCoeur(b, aimer(id)); },
  plus() { portions++; garderVue(); }, moins() { portions = Math.max(1, portions - 1); garderVue(); },
  // Appui long sur Ma table, ou bouton de la fiche : même volet, même confirmation.
  supprimer(v) { const r = trouver(v); if (r) volet(`${teteVolet(r)}<p class="aide">La supprimer ? Elle disparaît pour toute la famille.</p><div class="deux"><button class="second" data-a="fermer">Garder</button><button class="go rouge" data-a="ouisupprimer" data-v="${esc(v)}">${ic("corbeille", 20)}Supprimer</button></div>`); },
  ouisupprimer(v) { if (!supprimer(v)) return; fermer(); if (vue === "recette") aller(S.liste); else garderVue(); dire("Recette supprimée."); },
  fermer, versmodifier(v) { aller("#/modifier/" + encodeURIComponent(v)); },
  // Bouton + : que veux-tu ajouter ? Puis le champ, dans la même bulle.
  ajouterlien(v, b) {
    if (v) return A.champplus(v, b);
    bulle(b, `${[["recette", "lien", "Lien de recette"], ["createur", "toque", "Créateur"]].map(([k, i, t]) => `<button data-a="champplus" data-v="${k}"><span>${ic(i, 20)}</span><b>${t}</b></button>`).join("")}<label><span>${ic("photo", 20)}</span><b>Photo ou PDF</b><input type="file" id="joindrefond" multiple accept="image/*,application/pdf,video/mp4,video/webm,video/quicktime,text/plain"></label>`);
  },
  champplus(v, b) {
    const c = v === "createur";
    bulle(b.closest("#bulle") ? null : b, `<form id="fond"><input id="lienfond" type="text" inputmode="url" enterkeyhint="go" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${c ? "@nom ou lien Instagram" : "Colle le lien"}" aria-label="${c ? "Créateur : son @nom ou son lien" : "Lien de la recette"}"><button aria-label="Ajouter">${ic("plus", 24)}</button><p id="fondmot" role="alert" hidden></p></form>`, "ajout-b"); $("#lienfond")?.focus();
  },
  logo() { ouvrirPret(); },
  jeter() { jeterImport(S.brouillon?.id); S.brouillon = null; aller("#/"); },
  corriger() { aller("#/modifier"); },
  async garder(_, b) { b.disabled = true; const biblio = S.origine === "importer", r = await garder({ ...S.brouillon, horsTable: biblio }); b.disabled = false; if (!r) return; S.brouillon = null; if (S.origine === "parler") vider(); history.replaceState(null, "", "#/"); aller("#/recette/" + encodeURIComponent(r.id)); dire(biblio ? "Dans ta Bibliothèque." : "Sur ta table."); },
  annuler() { edite = null; aller(id ? "#/recette/" + encodeURIComponent(id) : S.origine === "parler" ? "#/parler" : "#/verifier"); },
  async enregistrer(_, b) {
    lireForme();
    if (!edite.title) { $("#forme").title.focus(); return dire("Donne un nom au plat."); }
    if (edite.servings && !/^[1-9]\d?$/.test(edite.servings)) { $("#forme").servings.focus(); return dire("Personnes : un nombre entre 1 et 99."); }
    for (const k of ["url", "video"]) if (edite[k] && !lienSur(edite[k])) return dire("Vérifie le lien, ou laisse-le vide.");
    if (!validRecipe(edite)) return dire("Un champ n’est pas lisible. Vérifie la recette.");
    const j = !id && doublon(edite); if (j && !confirm(`« ${j.title} » est déjà dans ta Bibliothèque. L’ajouter quand même ?`)) return;
    suivrePhotos(edite, id ? trouver(id) : S.brouillon); if (id) edite = revoir(edite, trouver(id));
    const biblio = !id && S.origine === "importer"; if (!id) edite.horsTable = biblio;
    b.disabled = true; const r = await garder(edite); b.disabled = false; if (!r) return;
    if (!id && S.origine === "parler") vider();
    edite = null; S.brouillon = null; history.replaceState(null, "", "#/"); aller("#/recette/" + encodeURIComponent(r.id)); dire(id ? "Enregistré." : biblio ? "Dans ta Bibliothèque." : "Sur ta table.");
  },
  // Dernière étape : la recette est comptée comme cuisinée. La croix, elle, quitte sans rien compter.
  async fini(_, b) {
    if (b) b.disabled = true; let ids = [id];
    if (id === "combo") { const r = await creerCombo(); if (!r) { if (b) b.disabled = false; return; } ids = [...new Set([r.id, ...r.combo.plats.map((p) => p.id)])].filter(trouver); }
    else aller("#/recette/" + encodeURIComponent(id));
    const defaire = cuisinee(ids); navigator.vibrate?.(20);
    dire("Bon appétit ! Rangée dans Cuisinées.", () => { defaire(); if (vue === "recette" || LISTES.includes(vue)) garderVue(); });
  },
  avant() { allerEtape(etape - 1); }, apres() { allerEtape(etape + 1); }, versetape(v) { allerEtape(+v); },
  minuteur() {
    son ||= new (window.AudioContext || window.webkitAudioContext)(); son.resume?.();
    const m = minuteurs.get(etape);
    if (!m) { const s = minuteur(plat(id).steps[etape]); minuteurs.set(etape, { reste: s, marche: true, fin: Date.now() + s * 1000 }); }
    else if (m.fini) { minuteurs.delete(etape); return etape === plat(id).steps.length - 1 ? S.rendu() : allerEtape(etape + 1); }
    else if (m.marche) { m.marche = false; m.reste = (m.fin - Date.now()) / 1000; } else { m.marche = true; m.fin = Date.now() + m.reste * 1000; }
    horloge ||= setInterval(battre, 250); S.rendu();
  },
  langue(v) { choisirLangue(v); fermer(); garderVue(); },
  film() { const k = id || vue; film = film === k ? "" : k; S.rendu(); scrollTo(0, 0); },
  async etapes() { // lire la recette complète sans la mettre sur la table
    const x = idee(id); if (!x || lecture(x).lit) return;
    const p = lireEtapes(x).catch(() => {}); garderVue(); await p; if (vue === "idee" && id === x.id) garderVue();
  },
  async completer() { // la recette est sur la table, sans étapes : on les cherche et on les enregistre
    const v = id, p = completer(v).then((r) => dire(r ? "Étapes ajoutées." : "Recette introuvable."), (e) => dire(e.message)); garderVue(); await p; if (vue === "recette" && id === v) garderVue();
  },
  // Le + d'une recette : elle est choisie en premier, les autres s'ajoutent d'un appui.
  cumuler(v) { const y = scrollY; navigator.vibrate?.(10); A.combo(v); scrollTo(0, y); },
  // Vider la table : la table est partagée, on demande d'abord. Rien n'est supprimé, et un appui remet tout.
  toutoter() {
    const l = surTable(), n = l.length; if (!n) return;
    volet(`<div class="vtete"><h2>Vider Ma table ?</h2><button class="rond" data-a="fermer" aria-label="Fermer">${ic("x")}</button></div><div class="plats-v" aria-hidden="true">${l.slice(0, 4).map((r) => `<span class="plato">${assiette(r)}</span>`).join("")}${n > 4 ? `<b>+${n - 4}</b>` : ""}</div><p class="aide">${n > 1 ? `Les ${n} plats seront retirés` : "Le plat sera retiré"} pour <b>toute la famille</b>. ${n > 1 ? "Les recettes restent" : "La recette reste"} dans la Bibliothèque.</p><div class="deux"><button class="second" data-a="fermer">Garder</button><button class="go rouge" data-a="ouitoutoter">Tout effacer</button></div>`);
  },
  ouitoutoter() {
    const ids = surTable().map((r) => r.id); fermer(); if (!poserTout(ids, false)) return;
    navigator.vibrate?.(10); Object.assign(S, { q: "", cat: "", fav: false, appareil: "" }); garderVue();
    dire("Table vidée. Tes recettes restent dans la Bibliothèque.", () => { if (poserTout(ids, true)) garderVue(); });
  },
  plustable() { volet(V.voletTable()); },
  // Poser ou retirer : la recette reste toujours dans la Bibliothèque.
  poser(v, b) {
    const r = trouver(v), on = !!r?.horsTable; if (!r || !poser(v, on)) return;
    navigator.vibrate?.(10); garderVue();
    if (b.closest("#tliste")) return b.setAttribute("aria-pressed", on);
    fermer(); dire(on ? "Sur ta table." : "Retirée de ta table. Elle reste dans ta Bibliothèque.");
  },
  poseraimee(v) { fermer(); A.prendre(v); }, // une recette aimée, pas encore lue
  versimporter() { fermer(); aller("#/importer"); },
  async prendre(v) {
    const x = idee(v || id); if (!x || charge) return;
    const { lu } = lecture(x);
    if (lu && x.insta) { // déjà lue : pas de deuxième lecture, seulement une photo à chaque étape
      const { texte, date, createur: c, insta, aime, ...y } = completee(x, lu);
      const r = { ...y, id: crypto.randomUUID(), photo: image(x) || x.photo, video: x.url, category: lu.category || x.category };
      dire("Je prends une photo de chaque étape."); await recevoirLue(x.url, { r, manque: [], film: true }); return garderVue();
    }
    if (x.insta) { const mot = enFond(x.url, true); return mot ? dire(mot) : 0; } // un Reel passe par les 5 vérifications, sans bloquer l'app
    const parti = () => vue !== "idee" || id !== x.id;
    charge = true; if (parti()) dire("Je lis la recette…"); else S.rendu();
    try {
      const { r, film, manque } = await pendant(lireLien(x.url));
      Object.assign(r, { photo: image(x) || r.photo, cadre: x.photo ? x.cadre : r.cadre, source: x.source, kcal: r.kcal || String(x.kcal || ""), proteines: r.proteines || String(x.proteines || ""), total: r.total || x.total });
      const X = await recevoirLue(x.url, { r, film, manque }); charge = false; if (!parti()) ouvrirLigne(X);
    } catch (e) { charge = false; if (!parti()) S.rendu(); dire(e.login ? e.message : "Lecture impossible. Ouvre l’original en haut à droite."); }
  },
  exporter() {
    const u = URL.createObjectURL(new Blob([JSON.stringify({ ...exporter(), collections: toutesCollections() }, null, 2)], { type: "application/json" })), a = document.createElement("a");
    a.href = u; a.download = "core-memory-meals-" + new Date().toISOString().slice(0, 10) + ".json"; a.click(); setTimeout(() => URL.revokeObjectURL(u), 10000);
  },
  async ouirestaurer() { const l = attente; attente = null; if (await restaurer(l)) { recevoirCollections(l.collections); aller("#/"); dire("Carnet restauré."); } }, nonrestaurer() { attente = null; S.rendu(); },
};
const battreCoeur = (b, on) => { b.setAttribute("aria-pressed", !!on); if (!doux.matches) b.firstElementChild.animate([{ scale: 1 }, { scale: 1.35 }, { scale: 1 }], { duration: 320, easing: "cubic-bezier(.34,1.56,.64,1)" }); };
const garderVue = () => { const y = scrollY; S.rendu(); scrollTo(0, y); };
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-a]"); if (!b || b.disabled) return;
  if (b.tagName === "A") e.preventDefault();
  A[b.dataset.a]?.(b.dataset.v, b);
});
const teteVolet = (r) => `<div class="vtete plat-v"><span class="plato">${assiette(r)}</span><h2>${esc(r.title || "Sans titre")}</h2><button class="rond" data-a="fermer" aria-label="Fermer">${ic("x")}</button></div>`;
const lancerFond = (t) => { const mot = enFond(t), p = $("#fondmot"); if (!mot) return fermer(); p.textContent = mot; p.hidden = false; };
$("#volet").addEventListener("click", (e) => { if (e.target.id === "volet") fermer(); }); // toucher à côté ferme

// Appui long sur une assiette de Ma table : que faire de cette recette ?
let tenu = null, avale = false;
function voletPlat(v) {
  const r = trouver(v); if (!r) return; navigator.vibrate?.(15);
  volet(`${teteVolet(r)}<div class="choix-v">${r.horsTable ? "" : `<button data-a="poser" data-v="${esc(v)}">${ic("moins", 24)}Retirer de ma table</button>`}<button data-a="versmodifier" data-v="${esc(v)}">${ic("crayon", 24)}Modifier</button>${r.steps.length && !r.combo ? `<button data-a="mixer" data-v="${esc(v)}">${ic("combo", 24)}Mixer avec une autre</button><button data-a="combo" data-v="${esc(v)}">${ic("couverts", 24)}Cuisiner avec un autre plat</button>` : ""}<button class="danger" data-a="supprimer" data-v="${esc(v)}">${ic("corbeille", 24)}Supprimer la recette</button></div>`);
}
// Appui long sur une carte de la Bibliothèque ou des Favoris : la croix paraît sur la photo. Toucher ailleurs la range.
let croisee = null;
const rangerCroix = () => { croisee?.classList.remove("ote"); croisee?.querySelector(".jette")?.remove(); croisee = null; };
function sortirCroix(carte) {
  const a = carte?.querySelector("[data-plat]"); if (!a) return; rangerCroix(); navigator.vibrate?.(15); croisee = carte; carte.classList.add("ote");
  carte.insertAdjacentHTML("beforeend", `<button class="jette" data-a="otercarte" data-v="${esc(a.dataset.plat)}" aria-label="Supprimer : ${esc(a.querySelector("b")?.textContent)}"><i>${ic("x", 30)}</i></button>`);
}
const TENIR = "#table .plat[data-plat],#biblio .carte a", tenirSur = (el) => (el.closest("#biblio") ? sortirCroix(el.closest(".carte")) : voletPlat(el.dataset.plat));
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
document.addEventListener("submit", (e) => { e.preventDefault(); const f = e.target.id; if (f === "fond") lancerFond($("#lienfond").value); if (f === "lire") envoyerLien($("#lien").value); if (f === "suivreform") suivre($("#profil").value); if (f === "suivresite") actionsCreateurs.resuivre(); if (f === "colneuve") creerDepuis($("#colnom").value); if (f === "colrenom") renommerDepuis($("#colnom").value); });
document.addEventListener("paste", (e) => { if (!["lien", "lienfond"].includes(e.target.id)) return; const t = e.clipboardData?.getData("text/plain") || ""; if (/https?:\/\//.test(t)) { e.preventDefault(); if (e.target.id === "lien") envoyerLien(t); else { e.target.value = t.trim(); lancerFond(t); } } });
document.addEventListener("input", (e) => {
  const el = e.target;
  if (el.id === "tq") $("#tliste").innerHTML = V.choixTable(el.value);
  if (el.id === "q") { S.q = el.value; $("#table").innerHTML = V.corpsTable(); }
  else if (el.id === "dq") { S.dq = el.value; S.trouve = null; $("#idees").innerHTML = V.corpsDecouvrir(); }
  else if (el.id === "bq") { S.b.q = el.value; $("#biblio").innerHTML = V.corpsBiblio(); }
  else if (el.id === "parquoi") saisieCombo(el); else if (el.id === "mxq" || el.id === "mxdemande") saisieMixer(el);
  else if (el.id === "ecrit") saisieParler(el); else if (el.id === "texte" || el.id === "lien") saisieImporter(el);
});
document.addEventListener("change", async (e) => {
  const el = e.target;
  if (el.dataset.coche !== undefined) return el.checked ? coches.add(+el.dataset.coche) : coches.delete(+el.dataset.coche);
  if (el.id === "joindre") return joindre(el.files);
  if (el.id === "photoimport" || el.dataset.photoimport !== undefined) return photoImport(el.files[0]);
  if (el.dataset.photoetape !== undefined) return photoEtape(+el.dataset.photoetape, el.files[0]);
  if (el.id === "joindrefond") { const f = [...el.files]; fermer(); if (f.length) { joindreEnFond(f); dire("Lecture lancée. Continue ta visite."); } return; }
  if (el.id === "photoparler" && el.files[0]) return photoParler(el.files[0]);
  if (el.dataset.photo !== undefined && el.files[0]) { try { lireForme(); edite.photo = await smallPhoto(el.files[0], 900); delete edite.cadre; garderVue(); } catch { dire("Photo illisible. Essaie un fichier JPEG ou PNG."); } }
  if (el.id === "restaurer" && el.files[0]) {
    try {
      const b = JSON.parse(await el.files[0].text());
      if (b.format !== "mijote" || b.version !== 1 || !Array.isArray(b.recipes) || !b.recipes.every(validRecipe) || new Set(b.recipes.map((r) => r.id)).size !== b.recipes.length) throw 0;
      attente = Object.assign(b.recipes, { collections: b.collections }); S.rendu();
    } catch { dire("Ce fichier n’est pas une copie de Core Memory Meals."); }
  }
});
document.addEventListener("error", (e) => { const p = e.target.tagName === "IMG" && e.target.closest(".as,.ph"); if (p) { p.classList.add("perdue"); e.target.remove(); } }, true);
// En cuisine : glisser à gauche ou à droite change d'étape.
let depart = null;
document.addEventListener("pointerdown", (e) => { depart = vue === "cuisine" && !e.target.closest(".barre") ? [e.clientX, e.clientY] : null; });
document.addEventListener("pointerup", (e) => { if (!depart) return; const dx = e.clientX - depart[0], dy = e.clientY - depart[1]; depart = null; if (Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(dy) * 1.6) allerEtape(etape + (dx < 0 ? 1 : -1)); });
document.addEventListener("keydown", (e) => { if (vue === "cuisine" && !e.target.closest("input,textarea")) { if (e.key === "ArrowRight") allerEtape(etape + 1); if (e.key === "ArrowLeft") allerEtape(etape - 1); } });

addEventListener("hashchange", naviguer);
addEventListener("extraits", () => { if (vue === "cuisine") S.rendu(); });
addEventListener("traduit", () => { if ([...LISTES, "recette", "idee", "cuisine", "verifier"].includes(vue) && !/^(?:q|dq|bq)$/.test(document.activeElement?.id || "")) garderVue(); });
addEventListener("carnet", () => { fermerFaits(); if ([...LISTES, "reglages", "muse"].includes(vue) && !/^(?:q|dq|bq|profil|sonsite)$/.test(document.activeElement?.id || "")) garderVue(); });
let L0 = document.documentElement.clientWidth;
addEventListener("resize", () => { if (document.documentElement.clientWidth === L0) return; L0 = document.documentElement.clientWidth; if (["", "cuisine"].includes(vue)) garderVue(); });
const reveil = () => { if (document.hidden) return; pomper(); peindreLogo(); synchroniser().then(() => vue === "reglages" && S.rendu()); lireMuse(); etatMuse(); synchroniserLectures(); synchroniserFaites(); synchroniserCollections(); synchroniserCreateurs().then(() => ["createur", "decouvrir"].includes(vue) && relireAnciens()); if (vue === "cuisine") veiller(true); };
document.addEventListener("visibilitychange", reveil); addEventListener("online", reveil);

// Partage Android (?title=…&text=…&url=…) : traité une seule fois, puis retiré de l'adresse.
{ const q = new URLSearchParams(location.search); if (["title", "text", "url"].some((k) => q.get(k))) { const p = new URLSearchParams(); for (const k of ["title", "text", "url"]) if (q.get(k)) p.set(k, q.get(k)); history.replaceState(null, "", location.pathname + "#partage?" + p); } }
// L'app s'ouvre sur la Bibliothèque.
if (!location.hash) history.replaceState(null, "", location.pathname + location.search + "#/bibliotheque");
peindreLogo();
await ouvrirCarnet();
document.fonts?.load("600 15px Figtree").then(() => vue === "" && garderVue());
await rattraper().catch(() => {});
naviguer(); reveil();
navigator.serviceWorker?.register("./sw.js").catch(() => {});
