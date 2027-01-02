// Mes réserves et mes courses, communes à la famille. Un aliment est là ou n'est pas là ; quantité et date sont facultatives.
import { $, esc, ic, volet, fermer, dire, hautA8, titreEcran, dock, trouver, lie } from "./noyau.js";
import { partage } from "./partage.js";
import { cleDe, rayonDe, meme, besoins, face, ajouterQ, ecrireQ, regrouper, propre, lireListe } from "./aliments.js";
import { achats } from "./prepa.js";
import { aujourdhui, ecartJours, groupes, platDu, portionsDe, repasActifs } from "./semaine.js";
import { versionDe } from "./perso.js";
import { titre } from "./langue.js";
import { visuel } from "./visuels.js";
import { cloudVoir } from "./nuage.js";
import { T, langueUI, locale, message } from "./textes.js";
import { cartesScans, scan, oterScan } from "./scans.js";

const R = partage("recettes_reserves"), C = partage("recettes_courses");
let redessiner = () => {}; export const brancherReserves = (f) => { redessiner = f; };
export const enReserve = () => R.tous().filter((x) => !x.utilise); // utilisé : archivé en bas, il ne compte plus
const utilises = () => R.tous().filter((x) => x.utilise).sort((a, b) => b.utilise - a.utilise);
export const LIEUX = ["frigo", "placards", "congelateur"];
export const nomLieu = (l) => ({ frigo: T("Frigo", "Fridge", "Kühlschrank"), placards: T("Placards", "Cupboards", "Vorrat"), congelateur: T("Congélateur", "Freezer", "Gefrierfach") })[l];
const icLieu = { frigo: "frigo", placards: "placard", congelateur: "surgele" };
const nomRayon = (r) => ({ legume: T("Légumes", "Vegetables", "Gemüse"), fruit: T("Fruits", "Fruit", "Obst"), viande: T("Viande", "Meat", "Fleisch"), poisson: T("Poisson", "Fish", "Fisch"), frais: T("Frais", "Dairy", "Frisch"), feculent: T("Féculents", "Starches", "Beilagen"), pain: T("Pain", "Bread", "Brot"), epicerie: T("Épicerie", "Pantry", "Vorrat"), surgele: T("Surgelés", "Frozen", "Tiefkühl"), boisson: T("Boissons", "Drinks", "Getränke"), maison: T("Maison", "Home", "Haushalt"), autre: T("Autres", "Other", "Andere") })[r];
const ORDRE = ["legume", "fruit", "viande", "poisson", "frais", "feculent", "pain", "epicerie", "surgele", "boisson", "maison", "autre"];
export const tete = (t) => `<div class="vtete"><h2>${t}</h2><button class="rond" data-a="fermer" aria-label="${T("Fermer", "Close", "Schließen")}">${ic("x")}</button></div>`;
const joli = (d) => new Intl.DateTimeFormat({ fr: "fr-CH", en: "en-GB", de: "de-CH" }[langueUI()], { timeZone: "UTC", day: "numeric", month: "short" }).format(Date.parse(d + "T00:00:00Z"));

// ---------- Réserves ----------
let lieu = "frigo";
const delai = (d) => { if (!d) return null; const n = ecartJours(aujourdhui(), d); return n < 0 ? T("Date passée", "Past date", "Abgelaufen") : n === 0 ? T("Aujourd’hui", "Today", "Heute") : n <= 3 ? n + T(" j", " d", " T.") : joli(d); };
function tuile(x) {
  const d = delai(x.date), vite = x.date && ecartJours(aujourdhui(), x.date) <= 3;
  return `<button class="alim${x.utilise ? " fait" : vite ? " vite" : ""}" data-a="alim" data-v="${esc(x.id)}" aria-pressed="${!!x.utilise}" aria-label="${esc([x.nom, x.q].filter(Boolean).join(", "))}. ${x.utilise ? T("Utilisé. Toucher pour remettre", "Used. Tap to put back", "Verbraucht. Tippen zum Zurücklegen") : T("Toucher : utilisé. Appui long : modifier", "Tap: used. Long press: edit", "Tippen: verbraucht. Lang drücken: ändern")}">${visuel(x.nom, 44)}<b>${esc(x.nom)}</b>${x.q || d ? `<span>${[x.q && lie(x.q), d].filter(Boolean).join(" · ")}</span>` : ""}</button>`;
}
export function vueReserves() {
  const tous = enReserve(), faits = utilises(), l = tous.filter((x) => x.lieu === lieu).sort((a, b) => (a.date || "9") < (b.date || "9") ? -1 : (a.date || "9") > (b.date || "9") ? 1 : a.nom.localeCompare(b.nom, "fr")), n = aAcheter().length;
  return `${titreEcran(T("Mes réserves", "My pantry", "Mein Vorrat"))}<div class="accueil">${cartesScans()}
  <div class="rayons serre lieux">${LIEUX.map((x) => { const c = tous.filter((y) => y.lieu === x).length; return `<button data-a="lieu" data-v="${x}" aria-pressed="${x === lieu}">${nomLieu(x)}${c ? ` ${c}` : ""}</button>`; }).join("")}</div>
  <div class="choix-3"><button data-a="resajout">${ic("plus", 28)}${T("Ajouter", "Add", "Neu")}</button><button data-a="resdicter">${ic("mic", 28)}${T("Dicter", "Dictate", "Diktat")}</button><button data-a="resphoto">${ic("photo", 28)}${T("Photo", "Photo", "Foto")}</button></div>
  ${l.length ? `<div class="alims">${l.map(tuile).join("")}</div>` : `<div class="bientot petit">${ic(icLieu[lieu], 44)}<p>${T("Rien ici pour l’instant.", "Nothing here yet.", "Noch leer.")}</p></div>`}
  ${l.length ? `<p class="aide geste-r">${T("Toucher : utilisé · Appui long : modifier", "Tap: used · Long press: edit", "Tippen: verbraucht · Lang: ändern")}</p>` : ""}
  ${faits.length ? `<section class="faits"><div class="titre"><h2>${T("Utilisés", "Used", "Verbraucht")} ${faits.length}</h2><button class="texte" data-a="alimvider">${ic("corbeille", 20)}${T("Vider", "Clear", "Leeren")}</button></div><div class="alims">${faits.map(tuile).join("")}</div></section>` : ""}
  <section class="liens-r"><a class="ligne" href="#/courses">${ic("panier", 24)}<span>${T("Mes courses", "Shopping list", "Einkaufsliste")}</span><b>${n || ""}</b>${ic("suite", 18)}</a><a class="ligne" href="#/budget">${ic("ticket", 24)}<span>${T("Tickets et budget", "Receipts and budget", "Belege und Budget")}</span>${ic("suite", 18)}</a></section></div><div class="pied"></div>${dock("reserves")}`;
}
function voletAliment(id) {
  const x = R.lire(id); if (!x) return; navigator.vibrate?.(15);
  volet(`${tete(`${esc(x.nom)}`)}<div class="deux"><button class="second" data-a="alimracheter" data-v="${esc(id)}">${ic("panier", 22)}${T("À racheter", "Buy again", "Nachkaufen")}</button><button class="go" data-a="alim" data-v="${esc(id)}">${ic(x.utilise ? "retour" : "ok", 22)}${x.utilise ? T("Remettre", "Put back", "Zurück") : T("Utilisé", "Used", "Verbraucht")}</button></div>
  <form id="falim" data-id="${esc(id)}"><div class="deux"><label class="champ">${T("Quantité", "Quantity", "Menge")}<input id="aq" value="${esc(x.q || "")}" autocomplete="off" placeholder="${T("facultatif", "optional", "freiwillig")}"></label><label class="champ">${T("À manger avant", "Use by", "Essen bis")}<input id="ad" type="date" value="${esc(x.date || "")}"></label></div>
  <div class="rayons serre" role="group" aria-label="${T("Où ?", "Where?", "Wo?")}">${LIEUX.map((l) => `<button type="button" data-a="alimlieu" data-v="${l}" aria-pressed="${l === x.lieu}">${ic(icLieu[l], 20)}${nomLieu(l)}</button>`).join("")}</div><button class="second plein-l">${T("Enregistrer", "Save", "Speichern")}</button></form>`);
}
export function enregistrerAliment(f) {
  const id = f.dataset.id, { maj, id: _, ...x } = R.lire(id) || {}, l = f.querySelector("[data-a=alimlieu][aria-pressed=true]")?.dataset.v || x.lieu, y = { ...x, q: $("#aq").value.trim(), date: $("#ad").value, lieu: l }, n = l + ":" + id.slice(id.indexOf(":") + 1);
  const defaire = R.ecrire({ ...(n !== id && { [id]: null }), [n]: y }); fermer(); redessiner(); dire(T("Enregistré.", "Saved.", "Gespeichert."), () => { defaire(); redessiner(); });
}
// Un appui : utilisé, il descend dans « Utilisés ». Un autre appui : il revient à sa place, avec sa quantité et sa date.
function basculer(v) {
  const x = R.lire(v); if (!x) return; const { maj, utilise, ...y } = x, ou = () => document.querySelector(`.alim[data-v="${CSS.escape(v)}"]`), a = ou()?.getBoundingClientRect();
  R.ecrire({ [v]: utilise ? y : { ...y, utilise: Date.now() } }); if (utilise) lieu = y.lieu; navigator.vibrate?.(10); fermer(); redessiner();
  const b = ou(), z = b?.getBoundingClientRect(); if (a && z && !matchMedia("(prefers-reduced-motion:reduce)").matches) b.animate([{ transform: `translate(${a.left - z.left}px,${Math.max(-500, Math.min(500, a.top - z.top))}px)`, zIndex: 3 }, { transform: "none", zIndex: 3 }], { duration: 260, easing: "cubic-bezier(.2,.8,.2,1)" });
}
export const modifierAliment = (v) => voletAliment(v);
// Le même aliment au même endroit : on additionne si les unités vont ensemble, sinon les deux restent écrits.
export function mettreEnReserve(l) {
  const x = {};
  for (const { nom, q, lieu: ou, date } of l) {
    const id = (ou || rayonDe(nom).lieu) + ":" + cleDe(nom), b = x[id] || R.lire(id), a = b?.utilise ? null : b, s = a?.q && q ? ajouterQ(a.q, q) : null, { maj, ...reste } = a || {};
    x[id] = { ...reste, nom: a?.nom || nom, lieu: ou || rayonDe(nom).lieu, q: s ? ecrireQ(s) : a?.q && q && a.q !== q ? a.q + " + " + q : q || a?.q || "", date: date || a?.date || "" };
  }
  return R.ecrire(x);
}

// ---------- Ajouter : à la main, à la voix, en photo. Toujours vérifié avant d'entrer ----------
// « Photographier » ouvre l'appareil photo ; « Choisir » ouvre les photos du téléphone. Sans capture, Android ne montre que les fichiers.
export const choixPhoto = (k) => `<label class="app-l">${ic("photo", 34)}${T("Photographier", "Take a photo", "Fotografieren")}<input type="file" accept="image/*" capture="environment" data-${k} hidden></label><label class="app-l">${ic("galerie", 34)}${T("Choisir une photo", "Choose a photo", "Foto wählen")}<input type="file" accept="image/*" data-${k} hidden></label>`;
let V = null; // { titre, lignes: [{ nom, q, lieu, oui }], fin }
export function verifier(l, fin = () => () => {}, note = "") {
  V = { fin, note, lignes: l.map((x) => ({ nom: x.nom, q: x.q || "", lieu: x.lieu || rayonDe(x.nom).lieu, oui: x.oui !== false })) }; peindreV();
}
function peindreV() {
  const n = V.lignes.filter((x) => x.oui && x.nom.trim()).length;
  volet(`${tete(T("C’est juste ?", "Is this right?", "Stimmt das?"))}${V.note ? `<p class="aide">${V.note}</p>` : ""}<div class="vscroll verifs">${V.lignes.map((x, i) => `<div class="v-l${x.oui ? "" : " non"}"><button class="carre" data-a="voui" data-v="${i}" aria-pressed="${x.oui}" aria-label="${esc(x.nom)}">${x.oui ? ic("ok", 22) : ""}</button>${visuel(x.nom, 26)}<input data-vi="${i}" data-c="nom" value="${esc(x.nom)}" aria-label="${T("Aliment", "Item", "Lebensmittel")}"><input data-vi="${i}" data-c="q" value="${esc(x.q)}" placeholder="–" aria-label="${T("Quantité", "Quantity", "Menge")}"><button class="carre" data-a="vlieu" data-v="${i}" aria-label="${nomLieu(x.lieu)}">${ic(icLieu[x.lieu], 22)}</button></div>`).join("")}</div>
  <button class="go plein-l" data-a="vok" ${n ? "" : "disabled"}>${ic("ok", 22)}${T("Ranger", "Store", "Einräumen")} ${n || ""}</button>`);
}
export function saisieReserves(el) { if (el.dataset.vi !== undefined && V) V.lignes[+el.dataset.vi][el.dataset.c] = el.value; }
function voletAjout() {
  volet(`${tete(T("Ajouter des aliments", "Add food", "Lebensmittel hinzufügen"))}<form id="fajout"><label class="champ"><textarea id="ajliste" rows="3" placeholder="${T("lait, 6 œufs, 500 g de pâtes", "milk, 6 eggs, 500 g pasta", "Milch, 6 Eier, 500 g Pasta")}" aria-label="${T("Aliments, séparés par une virgule", "Items, separated by commas", "Lebensmittel, mit Komma getrennt")}"></textarea></label><div class="deux"><button type="button" class="second" data-a="ajmicro">${ic("mic", 22)}${T("Dicter", "Dictate", "Diktat")}</button><button class="go">${T("Vérifier", "Check", "Prüfen")}</button></div></form>`);
  $("#ajliste").focus();
}
export function lireAjout() { const l = lireListe($("#ajliste").value).map((x) => ({ ...x, lieu: rayonDe(x.nom).lieu === "placards" && rayonDe(x.nom).rayon === "autre" ? lieu : rayonDe(x.nom).lieu })); if (l.length) verifier(l); }
export function ecouter(champ, b) { // sans reconnaissance vocale, le micro du clavier fait pareil
  const Rec = window.SpeechRecognition || window.webkitSpeechRecognition, el = $(champ); el.focus(); if (!Rec) return dire(T("Utilise le micro du clavier.", "Use the keyboard mic.", "Nutze das Mikrofon der Tastatur."));
  const r = new Rec(); r.lang = locale(); b?.setAttribute("aria-pressed", "true");
  r.onresult = (e) => { const x = $(champ); if (x) x.value = [x.value.trim(), e.results[0][0].transcript].filter(Boolean).join(", "); };
  r.onerror = (e) => { if (e.error !== "aborted" && e.error !== "no-speech") dire(T("Micro refusé. Utilise celui du clavier.", "Mic refused. Use the keyboard mic.", "Mikrofon abgelehnt. Nutze das der Tastatur.")); }; r.onend = () => b?.setAttribute("aria-pressed", "false");
  try { r.start(); } catch { /* déjà lancé */ }
}
const CONSIGNE = "Regarde cette photo d'un frigo, d'un placard ou de courses. Liste uniquement les aliments que tu vois clairement, en français, au singulier ou au pluriel naturel. N'invente rien. Quantité seulement si elle est comptable ou écrite, sinon vide. Réponds seulement en JSON : [{\"nom\":\"Lait\",\"q\":\"1 l\"}]";
export async function photoReserves(f) {
  volet(`${tete(T("Photo", "Photo", "Foto"))}<div class="lit">${ic("tour", 40)}</div><p class="aide centre" role="status">${T("Je regarde ta photo…", "Looking at your photo…", "Ich sehe mir dein Foto an…")}</p>`);
  try {
    const l = (await cloudVoir(f, CONSIGNE)); if (!$("#volet").open) return;
    const ok = (Array.isArray(l) ? l : []).filter((x) => x && typeof x.nom === "string" && x.nom.trim()).slice(0, 40).map((x) => ({ nom: x.nom.trim().slice(0, 60), q: String(x.q || "").slice(0, 20), lieu: rayonDe(x.nom).rayon === "autre" ? lieu : rayonDe(x.nom).lieu })); if (!ok.length) throw Error(T("Aucun aliment reconnu.", "No food recognised.", "Nichts erkannt."));
    verifier(ok, undefined, T("Lu par l’IA : corrige ou décoche.", "Read by AI: fix or untick.", "Von KI gelesen: korrigieren oder abwählen."));
  } catch (e) { if ($("#volet").open) volet(`${tete(T("Photo", "Photo", "Foto"))}<p class="alerte" role="alert">${esc(message(e.message))}</p><button class="go plein-l" data-a="resajout">${T("Écrire la liste", "Type the list", "Liste schreiben")}</button>`); }
}

// ---------- Courses ----------
const qDe = (x) => regrouper(Object.values(x.par || {}).map((q) => ({ liste: [{ nom: x.nom, q }] })))[0]?.q || "";
const qAchat = (x) => propre(qDe(x), true);
export const aAcheter = () => C.tous().filter((x) => !x.pris).map((x) => ({ ...x, q: qAchat(x) }));
// `src` : d'où vient la demande (une recette, la semaine, toi). La redemander remplace sa part, sans doubler.
export function ajouterCourses(src, l) {
  const x = {};
  for (const { nom, q } of l) { const id = cleDe(nom), a = x[id] || C.lire(id), par = a && !a.pris ? { ...a.par } : {}; par[src] = q || ""; x[id] = { nom: a?.nom || nom, par, pris: false }; }
  if (src !== "moi") for (const { id, maj, ...y } of C.tous()) if (!x[id] && !y.pris && y.par?.[src] !== undefined) { const { [src]: _, ...par } = y.par; x[id] = Object.keys(par).length ? { ...y, par } : null; }
  return Object.keys(x).length ? C.ecrire(x) : () => {};
}
export function platsPrevus(jours) { return jours.flatMap((d) => repasActifs().flatMap((m) => { const r = trouver(platDu(d, m)); return r ? [{ d, repas: m, r: versionDe(r), portions: portionsDe(m), nom: titre(r) || r.title }] : []; })); }
export const joursAVenir = () => { const a = aujourdhui(), g = groupes(a); return [...g.ordre.flatMap((x) => x.jours), ...g.weekend].filter((d) => d >= a).sort(); };
export function courseSemaine(jours = joursAVenir()) {
  const l = achats(platsPrevus(jours), enReserve()); if (!platsPrevus(jours).length) return dire(T("Aucun plat prévu.", "No dish planned.", "Kein Gericht geplant."));
  const defaire = ajouterCourses("semaine", l); if (location.hash !== "#/courses") location.hash = "#/courses"; else redessiner();
  dire(l.length ? `${l.length} ${T("à acheter pour la semaine.", "to buy for the week.", "für die Woche zu kaufen.")}` : T("Tu as déjà tout.", "You have everything.", "Du hast schon alles."), () => { defaire(); redessiner(); });
}
const pourQui = (x) => Object.keys(x.par || {}).map((s) => (s === "semaine" ? T("Semaine", "Week", "Woche") : s === "moi" ? "" : titre(trouver(s) || { title: "" }))).filter(Boolean).join(" · ");
export function vueCourses() {
  const l = C.tous().map((x) => ({ ...x, q: qAchat(x), rayon: rayonDe(x.nom).rayon })), reste = l.filter((x) => !x.pris), pris = l.filter((x) => x.pris);
  const ligne = (x) => `<li><label><input type="checkbox" data-course="${esc(x.id)}" ${x.pris ? "checked" : ""}>${visuel(x.nom, 28)}<span class="nom-i">${esc(x.nom)}${pourQui(x) ? `<small>${esc(pourQui(x))}</small>` : ""}</span>${x.q ? `<strong>${lie(x.q)}</strong>` : ""}</label><button class="carre nu" data-a="courseoter" data-v="${esc(x.id)}" aria-label="${T("Retirer", "Remove", "Entfernen")} ${esc(x.nom)}">${ic("x", 18)}</button></li>`;
  return `${hautA8("#/reserves")}<div class="accueil"><h1>${T("Mes courses", "Shopping list", "Einkaufsliste")}</h1>
  <form class="recherche" id="fcourse"><input id="cq" autocomplete="off" enterkeyhint="done" placeholder="${T("lait, pain, 6 œufs", "milk, bread, 6 eggs", "Milch, Brot, 6 Eier")}" aria-label="${T("Ajouter à la liste", "Add to list", "Zur Liste hinzufügen")}"><button type="button" data-a="cmicro" aria-label="${T("Dicter", "Dictate", "Diktat")}">${ic("mic", 22)}</button><button aria-label="${T("Ajouter", "Add", "Hinzufügen")}">${ic("plus", 24)}</button></form>
  ${reste.length ? ORDRE.filter((r) => reste.some((x) => x.rayon === r)).map((r) => `<section class="ray"><h3>${ic(r === "maison" ? "menage" : r === "autre" ? "panier" : r, 26)}${nomRayon(r)}</h3><ul class="ing">${reste.filter((x) => x.rayon === r).map(ligne).join("")}</ul></section>`).join("") : `<div class="bientot petit">${ic("panier", 44)}<p>${pris.length ? T("Tout est dans le panier.", "Everything is in the cart.", "Alles ist im Korb.") : T("Rien à acheter.", "Nothing to buy.", "Nichts zu kaufen.")}</p></div>`}
  ${pris.length ? `<section class="ray"><h3>${ic("ok", 26)}${T("Dans le panier", "In the cart", "Im Korb")}</h3><ul class="ing">${pris.map(ligne).join("")}</ul></section>` : ""}
  <button class="second plein-l" data-a="coursesemaine">${ic("agenda", 22)}${T("Ajouter ma semaine", "Add my week", "Meine Woche hinzufügen")}</button></div><div class="pied"></div>
  ${pris.length ? `<div class="barre sur-dock"><button class="go" data-a="courseranger">${ic("frigo", 22)}${T("Ranger", "Store", "Einräumen")} ${pris.length}</button></div>` : ""}${dock("reserves")}`;
}
export function cocherCourse(el) { const { id, maj, ...x } = { ...C.lire(el.dataset.course) }; if (!x.nom) return; navigator.vibrate?.(8); C.ecrire({ [el.dataset.course]: { ...x, pris: el.checked } }); setTimeout(redessiner, 220); }
export function ecrireCourse() { const l = lireListe($("#cq").value); if (!l.length) return; ajouterCourses("moi", l); redessiner(); $("#cq").focus(); }

// Une recette : ce que tu as, ce qui manque.
let K = null; // { r, portions, l }
export const manquants = (r, portions) => face(besoins(r, portions), enReserve()).filter((x) => x.manque !== null);
function peindreCourses() {
  const n = K.l.filter((x) => x.oui).length;
  volet(`${tete(T("À acheter ?", "Buy what?", "Was kaufen?"))}<div class="vscroll verifs">${K.l.map((x, i) => `<div class="v-l${x.oui ? "" : " non"}"><button class="carre" data-a="coui" data-v="${i}" aria-pressed="${x.oui}" aria-label="${esc(x.nom)}">${x.oui ? ic("ok", 22) : ""}</button>${visuel(x.nom, 26)}<span class="nom-i">${esc(x.nom)}<small>${x.stock ? x.partiel ? `${T("Tu as", "You have", "Du hast")} ${esc(x.stock.q)}` : T("Déjà là", "In stock", "Vorhanden") : ""}</small></span><strong>${lie(x.manque ?? x.q ?? "")}</strong>${!x.stock && !K.r.combo ? `<button class="carre" data-a="remplacer" data-v="${i}" aria-label="${T("Remplacer", "Replace", "Ersetzen")} ${esc(x.nom)}">${ic("change", 22)}</button>` : ""}</div>`).join("")}</div>
  <button class="go plein-l" data-a="cajouter" ${n ? "" : "disabled"}>${ic("panier", 22)}${T("Ajouter", "Add", "Hinzufügen")} ${n || ""}</button>`);
}
// Pour remplacer : ce que tu as déjà, du même rayon.
export const remplacants = (nom) => { const r = rayonDe(nom).rayon; return r === "autre" || r === "maison" ? [] : enReserve().filter((x) => rayonDe(x.nom).rayon === r && !meme(x.nom, nom)).slice(0, 4).map((x) => x.nom); };
export function courseRecette(r, portions) { K = { r, portions, l: face(besoins(r, portions), enReserve()).map((x) => ({ ...x, oui: x.manque !== null })) }; if (K.l.length) peindreCourses(); }

// ---------- Après la cuisson : rien ne bouge sans ton accord ----------
let U = null;
export function proposerRetrait(r, portions, fin) {
  const l = face(besoins(r, portions), enReserve()).filter((x) => x.stock).map((x) => { const d = x.stock.q && x.q ? ajouterQ(x.stock.q, x.q, -1) : null; return { ...x, reste: d ? (d.n > 0.001 ? ecrireQ(d) : "") : null, oui: !!d }; });
  const vus = new Set(), u = l.filter((x) => !vus.has(x.stock.id) && vus.add(x.stock.id)); if (!u.length) return false;
  U = { l: u, fin }; peindreU(); return true;
}
function peindreU() {
  const n = U.l.filter((x) => x.oui).length;
  volet(`${tete(T("Qu’est-ce qui a servi ?", "What did you use?", "Was wurde verbraucht?"))}<div class="vscroll verifs">${U.l.map((x, i) => `<div class="v-l${x.oui ? "" : " non"}"><button class="carre" data-a="uoui" data-v="${i}" aria-pressed="${x.oui}" aria-label="${esc(x.stock.nom)}">${x.oui ? ic("ok", 22) : ""}</button>${visuel(x.stock.nom, 26)}<span class="nom-i">${esc(x.stock.nom)}</span><strong>${x.reste ? `${lie(x.stock.q)} → ${lie(x.reste)}` : T("Fini ?", "Gone?", "Leer?")}</strong></div>`).join("")}</div><div class="deux"><button class="second" data-a="unon">${T("Ne rien changer", "Change nothing", "Nichts ändern")}</button><button class="go" data-a="uok" ${n ? "" : "disabled"}>${T("Mettre à jour", "Update", "Aktualisieren")} ${n || ""}</button></div>`);
}
const finU = (defaire) => { const f = U?.fin; U = null; fermer(); f?.(defaire); };

const retour = (mot, defaire) => { redessiner(); dire(mot, () => { defaire(); redessiner(); }); };
export const actionsReserves = {
  lieu(v) { lieu = v; redessiner(); }, alim(v) { basculer(v); },
  alimvider() { const l = utilises(), d = R.ecrire(Object.fromEntries(l.map((x) => [x.id, null]))); retour(`${l.length} ${T("effacés.", "cleared.", "gelöscht.")}`, d); },
  alimlieu(v, b) { b.parentElement.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x === b))); },
  alimracheter(v) { const x = R.lire(v), { maj, ...y } = x, a = R.ecrire({ [v]: { ...y, utilise: x.utilise || Date.now() } }), b = ajouterCourses("moi", [{ nom: x.nom, q: "" }]); fermer(); retour(`${x.nom} : ${T("dans tes courses.", "on your list.", "auf der Liste.")}`, () => { a(); b(); }); },
  resajout() { voletAjout(); }, resdicter() { voletAjout(); ecouter("#ajliste", $("[data-a=ajmicro]")); }, ajmicro(_, b) { ecouter("#ajliste", b); }, cmicro(_, b) { ecouter("#cq", b); },
  resphoto() { volet(`${tete(T("Frigo ou placard", "Fridge or cupboard", "Kühlschrank, Vorrat"))}<div class="apps">${choixPhoto("photofrigo")}</div><a class="ligne" href="#/ticket">${ic("ticket", 24)}<span>${T("C’est un ticket de caisse", "It’s a receipt", "Es ist ein Kassenzettel")}</span>${ic("suite", 18)}</a><p class="aide">${T("La photo du frigo est lue en ligne par l’IA, puis oubliée.", "The fridge photo is read online by AI, then forgotten.", "Das Foto wird online von der KI gelesen und nicht gespeichert.")}</p>`); },
  scanfrigo(v) { const x = scan(v); if (x?.aliments) verifier(x.aliments, () => oterScan(v), T("Envoyé depuis le chat : corrige ou décoche.", "Sent from the chat: fix or untick.", "Aus dem Chat gesendet: korrigieren oder abwählen.")); },
  scanoter(v) { const d = oterScan(v); retour(T("Scan ignoré.", "Scan dismissed.", "Scan verworfen."), d); },
  voui(v) { V.lignes[+v].oui = !V.lignes[+v].oui; peindreV(); }, vlieu(v) { const x = V.lignes[+v]; x.lieu = LIEUX[(LIEUX.indexOf(x.lieu) + 1) % 3]; peindreV(); },
  vok() { const l = V.lignes.filter((x) => x.oui && x.nom.trim()).map((x) => ({ ...x, nom: x.nom.trim(), q: x.q.trim() })), a = mettreEnReserve(l), b = V.fin() || (() => {}); lieu = l[0].lieu; V = null; fermer(); retour(`${l.length} ${T(l.length > 1 ? "aliments rangés." : "aliment rangé.", "stored.", "eingeräumt.")}`, () => { a(); b(); }); },
  courseoter(v) { const x = C.lire(v), d = C.ecrire({ [v]: null }); retour(`${x.nom} : ${T("retiré.", "removed.", "entfernt.")}`, d); },
  coursesemaine() { courseSemaine(); },
  courseranger() { const l = C.tous().filter((x) => x.pris); verifier(l.map((x) => ({ nom: x.nom, q: qAchat(x), oui: rayonDe(x.nom).rayon !== "maison" })), () => C.ecrire(Object.fromEntries(l.map((x) => [x.id, null])))); },
  coui(v) { K.l[+v].oui = !K.l[+v].oui; peindreCourses(); },
  cajouter() { const l = K.l.filter((x) => x.oui).map((x) => ({ nom: x.nom, q: x.manque ?? x.q })), d = ajouterCourses(K.r.id, l); fermer(); retour(`${l.length} ${T("dans tes courses.", "on your list.", "auf der Liste.")}`, d); },
  uoui(v) { U.l[+v].oui = !U.l[+v].oui; peindreU(); }, unon() { finU(() => {}); },
  uok() { finU(R.ecrire(Object.fromEntries(U.l.filter((x) => x.oui).map((x) => { const { id, maj, ...y } = x.stock; return [id, x.reste ? { ...y, q: x.reste } : { ...y, utilise: Date.now() }]; })))); },
};
export const aRemplacer = (i) => K.l[+i];
