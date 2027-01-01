// Importer : un lien, plusieurs liens (Muse), un texte ou des fichiers. Chaque vérification est montrée.
import { $, esc, ic, S, dire, aller, garder, doublon, lienSur, image, imageEtape, illustree, relier, cleEtape, enClair, trouver, memoire, cleDoublon } from "./noyau.js";
import { blank, fromStructured, extract, liens, manque, mettreEnFile } from "./recette.js";
import { cloudImport, cloudExtraits, repriseImport, fichierPourNuage, categories, guessCategory, smallPhoto, photoDuLien, photoDuFilm, photosDuFilm } from "./nuage.js";
import { essentiel, pas, rejoindre } from "./etapes.js";
import { garderPassages } from "./extraits.js";
import { enTete, croix, boutonOrigine, lie } from "./noyau.js";
import { NOMS, L, enCours, statut, noter, noterPhoto, ajouterLigne, oter, parLien, lignes, aVoir, peindreSuivi, etapeDe, pourquoi, temps, tarde, arret, court, rien, sansPhoto, sansEtapes, sansPhotos, motPhotos, SANS_ETAPES } from "./suivi.js";
import { nomCol, dans, choisirCollection, garderVue } from "./collections.js";
import { suivre, suivreEnFond, rouvrirEchec, createur } from "./createurs.js";

const SOCIAL = /(^|\.)(instagram\.com|youtube\.com|youtu\.be|tiktok\.com)$/i;
const vide = () => ({ etat: "saisie", lien: "", texte: "", ecrire: false, checks: {}, r: null, manque: [], dm: "", auteur: "", erreur: "", quoi: "", col: "" });
let I = vide(), tour = 0;
let vers = ""; // collection choisie au-dessus du champ, le temps de la visite
const hote = (u) => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch { return ""; } };
const social = (u) => SOCIAL.test(hote(u));

const fichiers = (t, c = "go") => `<label class="${c}">${ic("trombone", 20)}${t}<input type="file" id="joindre" multiple accept="image/*,application/pdf,video/mp4,video/webm,video/quicktime,text/plain"></label>`;
function verifs() {
  // En lecture : l'étape en cours et son temps. À l'arrêt : l'étape exacte, et celles jamais atteintes.
  const fini = I.etat !== "lecture", ici = fini ? "" : etapeDe(I), a = arret(I);
  return Object.entries(NOMS).map(([k, n]) => { const c = I.checks[k], stop = a?.k === k, la = k === ici; return `<p class="verif ${stop ? "stop" : la ? "la" : c ? (c.ok ? "oui" : "non") : "att"}"><b>${ic(stop ? "x" : c ? (c.ok ? "ok" : "x") : la ? "tour" : fini ? "moins" : "attente", 20)}${n}</b><span>${la ? temps(I) : esc(stop && !c ? "arrêt ici" : c?.note || (fini ? (a ? "pas atteinte" : "pas nécessaire") : ""))}</span></p>`; }).join("");
}
// ---------- File d'attente : les liens partagés attendent « Importer tout » ----------
// Relue sur le téléphone à chaque geste : chaque partage Android rouvre l'app. `col` = le choix du dernier partage, repris au suivant.
const FILE = "mijote.file.v1", MAX = 60;
const file = () => { const f = memoire(FILE, null), l = Array.isArray(f?.liens) ? f.liens.filter((x) => x?.id && lienSur(x.lien)) : []; return { col: l.length && nomCol(f.col) ? f.col : "", liens: l }; };
const ecrireFile = (f) => { try { localStorage.setItem(FILE, JSON.stringify(f)); return true; } catch { dire("Plus de place sur ce téléphone. Exporte ton carnet, puis supprime des recettes."); return false; } };
export const enFile = () => file().liens.length;
const plusieurs = (n) => `${n} lien${n > 1 ? "s" : ""}`;
function vueFile() {
  const l = file().liens; if (!l.length) return "";
  return `<div class="titre"><h3>File d’attente</h3><span class="nb">${plusieurs(l.length)}</span></div>${l.map((x) => `<div class="imp"><button data-a="colfile" data-v="${esc(x.id)}" aria-label="${esc(court(x.lien))} : changer de collection"><span class="rd"><span>${ic(social(x.lien) ? "video" : "lien", 20)}</span></span><span class="tx"><strong>${esc(court(x.lien))}</strong>${dans(x.col) || `<small class="dans vide">${ic("dossier", 16)}Aucune collection</small>`}</span></button><button class="ot" data-a="oterfile" data-v="${esc(x.id)}" aria-label="Retirer ${esc(court(x.lien))} de la file">${ic("x", 18)}</button></div>`).join("")}`;
}
const REFUS = { file: "Déjà dans la file.", biblio: "Déjà dans ta Bibliothèque.", cours: "Déjà dans tes imports." };
const dejaPris = (u) => { if (doublon({ id: "", title: "", url: u })) return "biblio"; const v = parLien(u); return v && (enCours(v) || statut(v) === "pret") ? "cours" : ""; };
// Partage Android : le lien est gardé tout de suite, puis l'app demande la collection. Fermer le volet garde le choix d'avant.
function partager(l) {
  const f = file(), r = mettreEnFile(f.liens, l, f.col, cleDoublon, dejaPris), n = r.neufs.length, ids = new Set(r.neufs.map((x) => x.id));
  const mot = r.refus.length ? (n || r.refus.length > 1 ? `${plusieurs(r.refus.length)} déjà là, pas ajouté${r.refus.length > 1 ? "s" : ""}.` : REFUS[r.refus[0]]) : "";
  if (n && !ecrireFile({ ...f, liens: r.file })) return aller("#/importer");
  // Après le changement de page, qui ferme les volets.
  addEventListener("hashchange", () => (n ? choisirCollection(f.col, (col) => { const g = file(); ecrireFile({ col, liens: g.liens.map((x) => (ids.has(x.id) ? { ...x, col } : x)) }); garderVue(); }, n > 1 ? `${n} liens dans la file` : "Lien dans la file", mot || "Choisis sa collection, ou ferme.") : dire(mot)), { once: true });
  aller("#/importer");
}
export function vueImporter() {
  // Depuis une ligne du suivi, la croix ramène à la liste ; ailleurs, elle quitte la page.
  const sortir = L.length > 1 && L.includes(I) ? `<button class="rond" data-a="listeimports" aria-label="Revenir à tes imports">${ic("x")}</button>` : croix(S.liste, "Revenir");
  const tete = enTete(sortir, "Importer");
  if (I.etat === "lecture") return `${tete}<div class="lit">${ic("tour", 44)}</div><section class="fiche"><h2 class="nom" role="status">${esc(I.quoi)}</h2>${L.includes(I) && !I.ailleurs ? `<p class="raison">${esc(pourquoi(I))}${tarde(I)}</p>` : ""}${social(I.lien) ? verifs() : L.includes(I) && !I.ailleurs ? `<p class="verif la"><b>${ic("tour", 20)}Lecture du site</b><span>${temps(I)}</span></p>` : ""}<p class="aide">Tu peux quitter l’app : la lecture continue.</p>${L.includes(I) ? `<button class="go autre" data-a="autrelien">${ic("plus", 20)}Ajouter un autre lien</button>` : ""}</section>`;
  if (I.etat === "partiel") {
    const p = I.r && (I.r.photo || ""), qq = I.r && (I.r.ingredients.length || I.r.steps.length);
    const a = arret(I), nul = rien(I), sans = sansPhoto(I), etapes = !I.manque.length && sansEtapes(I), seule = (sans || etapes) && !I.manque.length;
    const ajout = (c) => `<label class="${c}">${ic("photo", 20)}Ajouter une photo<input type="file" id="photoimport" accept="image/*"></label>`;
    // Il ne manque que la photo : sa place vide se touche, comme le bouton.
    // Photo du plat là, mais pas à chaque étape : les étapes sont montrées, une place vide par photo manquante.
    if (seule && etapes) return `${enTete(sortir, "", boutonOrigine(lienSur(I.lien)))}${sans ? `<label class="videphoto">${ic("photo", 44)}<span>Photo du plat</span><input type="file" data-photoimport accept="image/*" aria-label="Ajouter la photo du plat"></label>` : `<img class="reel" src="${esc(image(I.r))}" alt="">`}
    <section class="fiche${sans ? "" : " sous"}"><p class="src">${esc(I.r.source || I.auteur || "")}</p><h2 class="nom">${esc(I.r.title || "Recette")}</h2>${dans(I.col)}<p class="raison" role="status"><b>${esc(sans ? SANS_ETAPES : motPhotos(I))}</b></p>
    <ol class="etapes">${I.r.steps.map((l, i) => { const src = imageEtape(I.r, l); return `<li class="vu"><p>${lie(l)}</p>${src ? `<img src="${esc(src)}" alt="">` : `<label class="manque">${ic("photo", 26)}<input type="file" data-photoetape="${i}" accept="image/*" aria-label="Ajouter ta photo de l’étape ${i + 1}"></label>`}</li>`; }).join("")}</ol></section>
    <div class="barre haute">${I.erreurPhotos && I.suite ? `<button class="go" data-a="relirephotos">${ic("tour", 20)}Réessayer</button>` : `<a class="go" href="#/decouvrir">${ic("loupe", 20)}Chercher une autre recette</a>`}<div class="liens"><button class="texte danger" data-a="jeterpartiel">${ic("x", 18)}Supprimer</button></div></div>`;
    if (seule) return `${enTete(sortir, "", boutonOrigine(lienSur(I.lien)))}<label class="videphoto">${ic("photo", 44)}<span>À compléter</span><input type="file" data-photoimport accept="image/*" aria-label="Ajouter une photo"></label>
    <section class="fiche"><p class="src">${esc(I.r.source || I.auteur || "")}</p><h2 class="nom">${esc(I.r.title || "Recette")}</h2>${dans(I.col)}<p class="raison" role="status">${esc(motPhotos(I))}</p></section>
    <div class="barre haute">${ajout("go")}<div class="liens"><button class="texte danger" data-a="jeterpartiel">${ic("x", 18)}Supprimer</button></div></div>`;
    return `${enTete(sortir, "", boutonOrigine(lienSur(I.lien)))}${p ? `<img class="reel" src="${esc(p)}" alt="">` : ""}
    <section class="fiche ${p ? "sous" : ""}">${I.auteur ? `<p class="src">${esc(I.auteur)}</p>` : ""}${dans(I.col)}<h2 class="nom">${esc(I.manque.length ? "Il manque " + [...I.manque, ...(sans ? ["une photo"] : [])].join(" et ") : a ? "Recette introuvable" : I.erreur || "Recette introuvable")}</h2>${a ? `<p class="raison">Arrêt à l’étape <b>${esc(a.nom)}</b> : ${esc(a.note)}</p>` : I.manque.length && I.erreur ? `<p>${esc(I.erreur)}</p>` : ""}${Object.keys(I.checks).length ? verifs() : ""}</section>
    <div class="barre haute"><p>${I.dm ? `Commente <b>${esc(I.dm)}</b> sur Instagram, puis joins le DM reçu.` : "Joins la recette reçue ou des captures."}</p>${social(I.lien) ? `<a class="second" href="${esc(lienSur(I.lien))}" target="_blank" rel="noreferrer">${ic("video", 20)}Vidéo originale</a>` : ""}${fichiers(I.dm ? "Joindre le DM" : "Joindre un fichier", nul ? "second" : "go")}<button class="second" data-a="completermain">${ic("crayon", 20)}Compléter à la main</button><div class="liens"><button class="texte" data-a="coller">Coller du texte</button>${social(I.lien) ? `<button class="texte" data-a="demandermuse" data-v="${esc(I.lien)}">Demander à Muse</button>` : ""}${sans ? ajout("texte") : qq ? `<button class="texte" data-a="quandmeme">Garder ainsi</button>` : `<button class="texte" data-a="relancer">Réessayer</button>`}<button class="texte danger" data-a="jeterpartiel">${ic("x", 18)}Supprimer</button></div></div>`;
  }
  return `${tete}<section class="fiche saisie"><h2 class="nom">Colle un lien</h2><button class="ligne vers" data-a="colvers">${ic("dossier", 20)}<span>Collection</span><b>${esc(nomCol(I.col || vers) || "Aucune")}</b>${ic("bas", 16)}</button><form id="lire"><input id="lien" type="text" inputmode="url" autocomplete="off" value="${esc(I.lien)}" placeholder="Instagram, YouTube, site de recettes" aria-label="Lien de la recette"><button class="go">Lire la recette</button></form>
  <p class="aide">Plusieurs liens d’un coup ? Colle-les ensemble.</p>
  ${vueFile()}
  <div id="suivis">${lignes()}</div>
  <div class="titre"><h3>Pas de lien ?</h3></div><a class="ligne" href="#/parler" data-a="parler">${ic("mic", 20)}Dicter une recette</a><label class="ligne">${ic("trombone", 20)}Captures, PDF ou vidéo<input type="file" id="joindre" multiple accept="image/*,application/pdf,video/mp4,video/webm,video/quicktime,text/plain"></label>
  ${I.ecrire ? `<label class="champ">Texte de la recette<textarea id="texte" rows="7">${esc(I.texte)}</textarea></label><button class="go" data-a="liretexte">Ranger ce texte</button>` : `<button class="ligne" data-a="coller">${ic("crayon", 20)}Coller un texte</button>`}</section>${enFile() ? `<div class="barre"><button class="go" data-a="importertout">${ic("lien", 20)}Importer tout · ${enFile()}</button></div>` : ""}`;
}

// La réponse du service devient une fiche ; la photo est réduite et gardée sur le téléphone.
async function versFiche(d, avant) {
  const r = fromStructured({ title: d.title || avant?.title || "", ingredients: d.ingredients || [], steps: d.steps || [], servings: d.servings || avant?.servings || "", prep: d.prep || "", cook: d.cook || "", category: d.category || "", source: d.source || avant?.source || "" }, lienSur(d.url) || avant?.url || "");
  if (avant) { r.id = avant.id; r.cree = avant.cree; r.photo = avant.photo; r.cadre = avant.cadre; r.video = avant.video; r.videoDirect = avant.videoDirect; }
  for (const k of ["total", "kcal", "proteines"]) if (d[k]) r[k] = String(d[k]);
  if (d.repos) r.notes = [r.notes, `Avec le repos : ${d.repos}.`].filter(Boolean).join("\n");
  if (d.vues) r.notes = [r.notes, "Étapes relevées en regardant la vidéo. Vérifie-les avant de cuisiner."].filter(Boolean).join("\n");
  if (d.cadre && d.cadre.r > 0.1 && d.cadre.r <= 0.6) r.cadre = d.cadre;
  if (lienSur(d.video)) { r.video = lienSur(d.video); r.videoDirect = !!d.videoDirect; }
  if (!r.photo && d.photo) { try { r.photo = await smallPhoto(d.photo); } catch { /* photo illisible */ } }
  for (const u of [d.photoUrl, ...(d.photos || [])]) if (!r.photo && lienSur(u)) r.photo = await photoDuLien(lienSur(u));
  // Photo de chaque étape : copiée sur le téléphone. Une adresse qui ne s'affiche pas compte comme absente.
  const photos = await Promise.all(r.steps.map((_, i) => (lienSur(d.etapesPhotos?.[i]) ? photoDuLien(lienSur(d.etapesPhotos[i]), 480) : "")));
  r.etapesPhotos = { ...avant?.etapesPhotos, ...relier(r.steps, photos) };
  r.film = d.film ? d.clip || true : false; // une vidéo lisible : de quoi trouver les images qui manquent
  if (!r.category || r.category === "Recette" || !categories.includes(r.category)) r.category = guessCategory(r);
  if (!r.source && r.url) r.source = hote(r.url);
  if (d.vo) r.vo = d.vo; else if (avant?.vo) r.vo = avant.vo; // le texte du créateur, pour l’afficher en VO
  return r;
}
const texteDe = (h) => new DOMParser().parseFromString(h, "text/html").body.textContent.replace(/\s+/g, " ").trim();
async function etapesDuSite(steps, instructions, url) {
  const l = pas(instructions, texteDe, (i) => { try { const s = i?.url || i?.contentUrl || i; return typeof s === "string" ? lienSur(new URL(s, url).href) : ""; } catch { return ""; } }), source = l.length ? l : steps.map((t) => ({ t, photo: "" }));
  return Promise.all(essentiel(source.map((x) => x.t)).map(async (x) => { const p = x.de.map((i) => source[i].photo).findLast(Boolean); return { t: x.t, photo: p ? await photoDuLien(p, 480) : "" }; }));
}
// Sans le service : lecture directe du site par le navigateur, quand le site l'autorise.
async function surTelephone(url) {
  const { importInBrowser } = await import("../pages.js?v=t34");
  const lu = await importInBrowser("import", JSON.stringify({ url }), AbortSignal.timeout(25000)), r = fromStructured(lu, url);
  const l = await etapesDuSite(r.steps, lu.instructions, url); r.steps = l.map((x) => x.t); r.etapesPhotos = relier(r.steps, l.map((x) => x.photo));
  if (r.photo) r.photo = await photoDuLien(r.photo); return r;
}
// `suivi` = { id, debut } : la lecture continue sur le service si le téléphone la coupe, et se reprend ici.
export async function lireLien(url, suivre, suivi) {
  try {
    const d = (suivi?.debut && await repriseImport(suivi.id, suivi.debut, suivre)) || await cloudImport({ url, suivi: suivi?.id }, AbortSignal.timeout(150000), suivre);
    const r = await versFiche(d);
    if (!r.url && !r.video) r.url = url;
    const film = r.film; delete r.film;
    return { r, manque: d.manque || manque(r), dm: d.dm || "", auteur: d.auteur || "", film };
  } catch (e) {
    if (e.final || e.attendre || social(url)) throw e;
    try { const r = await surTelephone(url); return { r, manque: manque(r), dm: "", auteur: "" }; } catch { throw e; }
  }
}
// ---------- En arrière-plan ----------
// Un lien = une ligne du suivi (suivi.js), qui garde son propre état (X). Tu peux quitter la page, et même l'app.
const cours = new Set(), prets = []; let autres = 0;
const ici = (X) => X === I && location.hash.startsWith("#/importer");
const voir = (X) => { if (ici(X)) S.rendu(); peindreLogo(); };
export function peindreLogo() {
  const el = $("#logo"), lit = cours.size + autres > 0 || L.some(enCours), n = prets.length + aVoir().length;
  el.className = (lit ? "aura " : "") + (n ? "pret" : ""); el.disabled = !lit && !n;
  el.setAttribute("aria-label", n ? `${n > 1 ? n + " lectures finies" : "Lecture finie"} : ouvrir` : lit ? "Lecture en cours" : "Core Memory Meals");
  el.lastElementChild.textContent = n > 1 ? n : "";
  peindreSuivi();
}
const debuter = (X) => { X.n = ++tour; cours.add(X); peindreLogo(); return X.n; };
const montrerRecette = (X) => { S.saisie = null; S.brouillon = enClair(X.r); S.origine = "importer"; aller("#/verifier"); };
// Fin d'une lecture : sur sa page, on montre ; ailleurs, on prévient sans déranger.
function terminer(X) {
  cours.delete(X);
  const suivi = L.includes(X), s = suivi ? statut(X) : X.etat;
  if (ici(X)) X.vu = true;
  if (s === "pret" && ici(X)) { I = vide(); montrerRecette(X); }
  else if (s === "table" && ici(X)) { I = vide(); aller("#/recette/" + encodeURIComponent(X.r.id)); dire("Dans ta Bibliothèque."); }
  else if (ici(X)) S.rendu();
  else if (!enCours(X)) {
    if (!suivi) prets.push(X); navigator.vibrate?.(20);
    dire(s === "table" ? `« ${X.r.title} » est ${X.table ? "sur ta table" : "dans ta Bibliothèque"}.` : s === "deja" ? "Déjà dans ta Bibliothèque." : s === "pret" ? "Recette prête." : X.manque.length ? "Il manque " + X.manque.join(" et ") + "." : sansPhotos(X) ? motPhotos(X) + "." : "Lecture impossible.");
  }
  if (suivi) { noterPhoto(X); noter(); }
  pomper(); peindreLogo();
}
// La file : deux lectures à la fois. Une lecture coupée attend que l'app soit de nouveau à l'écran, avec du réseau.
const ENSEMBLE = 2;
let reveil = 0;
export function pomper() {
  const t = Date.now(); clearTimeout(reveil);
  for (const X of L) {
    if (L.filter((x) => x.etat === "lecture").length >= ENSEMBLE) break;
    if (X.etat !== "attente" || X.apres > t || X.coupes && (document.hidden || !navigator.onLine)) continue;
    lire(X);
  }
  const apres = L.filter((x) => x.etat === "attente" && x.apres > t).map((x) => x.apres);
  if (apres.length) reveil = setTimeout(pomper, Math.min(...apres) - t + 50);
}
// Un lien, ou { lien, col } : la collection suit la ligne jusqu'à la recette, même incomplète.
function ajouter(liens, auto = false, table = false) {
  const t = Date.now(); // même heure pour tout le lot : la liste garde ton ordre
  return liens.map((x) => {
    const { lien, col = "" } = x.lien ? x : { lien: x };
    const v = parLien(lien); if (v && (enCours(v) || statut(v) === "pret")) return v;
    if (v) oter(v);
    const X = { ...vide(), id: crypto.randomUUID(), t, lien, col, etat: "attente", auto, table, coupes: 0, apres: 0, debut: 0, vu: false };
    const d = doublon({ id: "", title: "", url: lien }); if (d) Object.assign(X, { etat: "deja", titre: d.title });
    ajouterLigne(X); return X;
  });
}
export function ouvrirPret() {
  const X = prets.shift();
  if (X?.createur) { peindreLogo(); return rouvrirEchec(); }
  if (X) { if (X.etat === "pret") { peindreLogo(); return montrerRecette(X); } I = X; X.ouvre = true; peindreLogo(); aller("#/importer"); return S.rendu(); }
  const l = aVoir(); if (l.length === 1 && !L.some(enCours)) return ouvrirLigne(l[0]);
  if (l.length || L.some(enCours)) return aller("#/importer");
  dire("Je lis encore la recette.");
}
export function ouvrirLigne(X) {
  const s = statut(X); X.vu = !enCours(X); noter(); peindreLogo();
  if (s === "table" || s === "deja") { const r = trouver(X.r?.id) || doublon({ id: "", title: X.titre || "", url: X.lien }); return r ? aller("#/recette/" + encodeURIComponent(r.id)) : dire("Cette recette n’est plus dans ta Bibliothèque."); }
  if (s === "pret") return montrerRecette(X);
  if (X.r) X.r = enClair(X.r);
  I = X; X.ouvre = true; aller("#/importer"); S.rendu();
}
// Pour une lecture lancée ailleurs dans l'app : le logo s'illumine pareil.
export async function pendant(p) { autres++; peindreLogo(); try { return await p; } finally { autres--; peindreLogo(); } }
// Un créateur : profil Instagram, @nom, ou page d'accueil de son site.
const versCreateur = (t, l) => { t = t.trim(); if (!l.length) return /^@?[\w.-]{2,40}\/?$/.test(t) && /[@_.\d]/.test(t) ? t.replace(/\/$/, "") : ""; return l.length === 1 && (estProfil(l[0]) || !social(l[0]) && new URL(l[0]).pathname === "/") ? l[0] : ""; };
async function creer(q) {
  dire("Je cherche ses recettes. Continue ta visite.");
  if (await pendant(suivreEnFond(q))) return;
  prets.push({ createur: true }); peindreLogo(); dire("Créateur non trouvé. Touche le logo.");
}
// Bouton + : la lecture démarre sans quitter l'écran. Renvoie une phrase si le lien ne va pas.
export function enFond(t, table = false) {
  const l = liens(t).slice(0, 60), q = versCreateur(t, l);
  if (q) { const h = q.replace(/[?#].*$/, "").replace(/^https?:\/\/(?:www\.)?(?:instagram\.com\/)?|^@|\/$/gi, "").replace(/\/$/, "").toLowerCase(), c = createur(h); if (c) return `${c.nom} est déjà dans tes créateurs.`; creer(q); return ""; }
  if (!l.length) return "Colle un lien, ou écris le @nom d’un créateur.";
  if (l.length === 1) {
    const d = doublon({ id: "", title: "", url: l[0] }); if (d) return `Déjà dans ta Bibliothèque : « ${d.title} ».`;
    const v = parLien(l[0]); if (v && enCours(v)) return "Ce lien est déjà en lecture."; if (v && statut(v) === "pret") return "Cette recette est déjà prête.";
  }
  ajouter(l, l.length > 1, table); pomper(); peindreLogo(); dire(l.length > 1 ? l.length + " liens ajoutés au suivi." : "Lecture lancée. Suis-la en bas.");
  return "";
}

// La vidéo d'un Reel et ses passages, demandés une seule fois par lecture.
async function videoDe(X, clip) { const steps = X.manque.length || illustree(X.r) ? [] : X.r.steps; if (lues.get(X)?.steps !== steps) lues.set(X, { steps, ...(await cloudExtraits(X.r.video, steps, typeof clip === "string" ? clip : "")) }); return lues.get(X); }
const lues = new WeakMap();
// Une photo à chaque étape : celles de la source, sinon l'image de la vidéo au moment du geste. Un geste jamais montré rejoint l'étape voisine ; s'il en reste un seul sans photo, la recette attend.
async function illustrer(X, film) {
  const r = X.r, steps = r.steps, photos = steps.map((l) => imageEtape(r, l));
  let l = rejoindre(steps, photos), m = null, v = null;
  if (!l && film) {
    if (film instanceof Blob) v = { film, ...(await cloudExtraits("", steps, "", await fichierPourNuage(film))) };
    else v = await videoDe(X, film);
    m = v.m; if (!Array.isArray(m) || m.length !== steps.length) throw Error("lecture impossible.");
    const vues = await photosDuFilm(v.film, m.map((p, i) => (photos[i] ? null : p))); vues.forEach((p, i) => { photos[i] ||= p; });
    l = rejoindre(steps, photos);
  }
  if (X.r !== r) return;
  if (!l) { r.etapesPhotos = { ...r.etapesPhotos, ...relier(steps, photos) }; return; }
  r.steps = l.map((e) => e.t); r.etapesPhotos = relier(r.steps, l.map((e) => e.photo)); lues.delete(X);
  if (m && !(film instanceof Blob)) garderPassages(r, l.map((e) => e.de.map((i) => m[i]).findLast(Boolean) || null), v.film);
}
async function montrer(X, x) {
  X.r = x.r; X.manque = x.manque; X.dm = x.dm || X.dm; X.auteur = x.auteur || X.auteur;
  if (X.col) X.r.collection = X.col;
  X.suite = null; X.erreurPhotos = ""; X.film = x.film instanceof Blob ? false : x.film || false;
  // Ce qui manque encore est noté : si l'app se ferme pendant les photos, la recette n'est pas relue.
  if (!x.manque.length && !(image(X.r) && illustree(X.r)) && L.includes(X) && !(x.film instanceof Blob)) { X.suite = { manque: [], film: X.film }; await noterPhoto(X); noter(); voir(X); }
  // Dernier recours pour la photo : une image de la vidéo. Rien : la recette attend dans « À compléter », jamais gardée en silence.
  if (!image(X.r) && x.film && (X.r.ingredients.length || X.r.steps.length)) { const n = X.n; try { X.r.photo = await photoDuFilm(x.film instanceof Blob ? x.film : (await videoDe(X, x.film)).film); } catch { /* vidéo refusée */ } if (n !== X.n) return; }
  if (!x.manque.length && !illustree(X.r)) { const n = X.n; try { await illustrer(X, x.film); } catch (e) { if (n === X.n && e.coupe && X.suite && X.coupes < 6) return patienter(X, e); X.erreurPhotos = e.message; } if (n !== X.n) return; }
  if (!X.erreurPhotos) X.suite = null;
  X.etat = x.manque.length || !image(X.r) || !illustree(X.r) ? "partiel" : "pret";
  if (sansPhotos(X) && !L.includes(X)) { const v = L.find((y) => y.id === X.de); if (v) oter(v); Object.assign(X, { id: v?.id || crypto.randomUUID(), t: Date.now(), coupes: 0, apres: 0, debut: 0, vu: false, texte: "", ecrire: false }); ajouterLigne(X); }
  // Un lien complet va seul dans la Bibliothèque. Déjà là sous un autre lien : une collection passe, un lien seul te demande.
  if (L.includes(X) && X.etat === "pret") { if (doublon(X.r)) { if (X.auto) { X.etat = "deja"; X.titre = X.r.title; } } else if (await garder({ ...X.r, horsTable: !X.table })) dispatchEvent(new Event("carnet")); }
  terminer(X);
}
// Depuis Découvrir : une recette déjà lue suit la même règle. Rend sa ligne ; elle n'est dans le carnet que si chaque étape a sa photo.
export async function recevoirLue(lien, x) {
  const [X] = ajouter([lien], false, true); if (X.etat !== "attente") return X;
  X.etat = "lecture"; X.debut = Date.now(); debuter(X); await montrer(X, x); return X;
}
// Coupée en route : la ligne reprend sa place dans la file.
function patienter(X, e) {
  X.coupes++; X.etat = "attente"; X.motif = e.attendre ? "Trop de lectures d’un coup" : "Connexion coupée"; X.apres = Date.now() + (e.attendre ? 20_000 : 2_000);
  cours.delete(X); noter(); voir(X); pomper();
}
const rater = (X, e) => { X.erreur = e.message; X.etat = "partiel"; terminer(X); };
async function lire(X) {
  // Recette déjà lue, coupée pendant ses photos : seules les photos sont reprises.
  if (X.suite && X.r) { Object.assign(X, { etat: "lecture", ailleurs: false, vu: false, quoi: "Photos des étapes…", r: enClair(X.r) }); debuter(X); X.depuis = X.debut = Date.now(); noter(); voir(X); return montrer(X, { r: X.r, ...X.suite }); }
  // Déjà lancée puis coupée il y a moins de 10 minutes : on reprend son résultat, sans relire (ni repayer) la vidéo.
  const reprise = X.debut && Date.now() - X.debut < 600_000;
  Object.assign(X, { etat: "lecture", ailleurs: false, erreur: "", dm: "", r: null, manque: [], vu: false, quoi: social(X.lien) ? "Je cherche la recette…" : "Lecture de " + hote(X.lien) });
  if (!reprise) { X.checks = {}; X.debut = 0; }
  const suivi = { id: X.id, debut: X.debut }; X.debut ||= Date.now(); X.depuis = Date.now();
  const moi = debuter(X); noter(); voir(X);
  try {
    const x = await lireLien(X.lien, (c) => { if (moi !== X.n) return; if (c.auteur) X.auteur = c.auteur; else { X.checks[c.id] = c; X.depuis = Date.now(); } noter(); voir(X); }, suivi);
    if (moi === X.n) await montrer(X, x);
  } catch (e) {
    if (moi !== X.n) return;
    for (const c of e.checks || []) X.checks[c.id] = c;
    if ((e.coupe || e.attendre) && X.coupes < 6) { // coupée ou trop de lectures à la fois : elle attend son tour
      if (e.attendre) X.debut = 0;
      return patienter(X, e);
    }
    X.debut = 0; rater(X, e);
  }
}
async function lireFichiers(liste) {
  const X = I, moi = debuter(X), avant = X.r, textes = [];
  try {
    const files = [];
    for (const f of [...liste].slice(0, 8)) if (f.type === "text/plain") textes.push(await f.text()); else files.push(f);
    Object.assign(X, { etat: "lecture", ailleurs: true, quoi: "Lecture de tes fichiers…" }); const l = X.lien; X.lien = ""; voir(X); X.lien = l;
    const prets = []; for (const f of files) prets.push(await fichierPourNuage(f));
    if (prets.reduce((n, f) => n + f.data.length, 0) > 20_000_000) throw Error("Fichiers trop lourds ensemble. Joins-les en deux fois.");
    const d = await cloudImport({ files: prets, text: textes.join("\n"), partiel: avant ? { title: avant.title, ingredients: avant.ingredients, steps: avant.steps } : undefined }, AbortSignal.timeout(120000));
    const r = await versFiche(d, avant); delete r.film;
    if (!avant && files[0]?.type.startsWith("image/") && files.length === 1 && !r.photo) r.photo = ""; // une capture de texte n'est pas une photo du plat
    if (moi === X.n) await montrer(X, { r, manque: manque(r), film: files.find((f) => f.type.startsWith("video/")) });
  } catch (e) { if (moi === X.n) { if (avant) X.r = avant; rater(X, e); } }
}
async function lireTexte(t) {
  const X = I, moi = debuter(X), avant = X.r; Object.assign(X, { etat: "lecture", ailleurs: true, quoi: "Je range ta recette…", texte: t }); const l = X.lien; X.lien = ""; voir(X); X.lien = l;
  let r;
  try { r = await versFiche(await cloudImport({ text: t, partiel: avant ? { title: avant.title, ingredients: avant.ingredients, steps: avant.steps } : undefined }, AbortSignal.timeout(60000)), avant); delete r.film; }
  catch (e) { if (moi !== X.n) return; if (e.final) return rater(X, e); r = { ...extract(t, {}), notes: "" }; r.steps = essentiel(r.steps).map((e) => e.t); if (avant) Object.assign(r, { id: avant.id, etapesPhotos: avant.etapesPhotos, photo: avant.photo, video: avant.video, source: avant.source }); r.category = guessCategory(r); }
  if (moi === X.n) montrer(X, { r, manque: manque(r) });
}

// Un lien de profil Instagram ne contient pas de recette : c'est un créateur à suivre.
const estProfil = (u) => { try { const x = new URL(u); return /(^|\.)instagram\.com$/i.test(x.hostname) && /^\/(?!p\/|reels?\/|tv\/|explore\/|stories\/)[\w.]{2,30}\/?$/.test(x.pathname); } catch { return false; } };
// Un lien : sa page de lecture. Plusieurs : la liste du suivi, sous le champ.
function seulOuListe(l, col = I.col || vers) {
  if (l.length > 60) dire("Je prends les 60 premiers liens.");
  const t = ajouter(l.slice(0, 60).map((lien) => ({ lien, col })), l.length > 1);
  if (l.length > 1) { I = vide(); pomper(); S.rendu(); return peindreLogo(); }
  I = t[0]; if (["pret", "deja"].includes(statut(I))) return ouvrirLigne(I);
  if (I.etat === "attente") lire(I); else S.rendu();
}
export function recevoir(texte) { // lien(s) ou texte partagé depuis Android
  const l = liens(texte), reste = l.reduce((t, u) => t.replace(u, ""), texte).trim();
  if (l.length === 1 && estProfil(l[0])) { aller("#/suivre"); return suivre(l[0]); }
  I = vide(); if (l.length) return partager(l);
  aller("#/importer"); if (reste) lireTexte(reste); else dire("Le partage est vide.");
}
// En revenant sur Importer : le champ et le suivi, sauf si une ligne vient d'être ouverte.
export function nouvelImport() { vers = ""; if (I.ouvre) I.ouvre = false; else if (L.includes(I) || !cours.has(I)) I = vide(); }
// Lues par une ancienne version et restées « à garder » : elles rejoignent la Bibliothèque à l’ouverture.
export async function rattraper() {
  let n = 0;
  for (const X of L) if (statut(X) === "pret" && !(image(X.r) && illustree(X.r))) { X.etat = "partiel"; n++; }
  for (const X of [...L]) if (statut(X) === "pret" && !X.manque.length && !doublon(X.r) && (await garder({ ...enClair(X.r), horsTable: true }))) n++;
  if (n) { noter(); peindreLogo(); }
}
// Un lien resté incomplet, puis ajouté par Muse : sa ligne se ferme toute seule.
export function fermerFaits() {
  let n = 0;
  for (const X of L) { const d = X.etat === "partiel" && !X.ouvre && doublon({ id: "", title: "", url: X.lien }); if (d) { Object.assign(X, { etat: "deja", titre: d.title }); n++; } }
  if (n) { noter(); peindreLogo(); }
}
export const actionsImporter = {
  // Saisie assistée : ce qui a été lu est déjà rempli, le lien et la vidéo restent, tu complètes le reste.
  completermain() {
    const X = I, u = lienSur(X.lien), r = X.r ? enClair(X.r) : { ...blank(), source: X.auteur || hote(u), category: "Plat principal" };
    if (u) { if (social(u)) r.video ||= u; r.url ||= u; } if (X.col) r.collection = X.col;
    S.saisie = { manque: X.manque.length ? X.manque : manque(r), lien: u }; S.brouillon = r; S.origine = "importer"; I = vide(); aller("#/modifier");
  },
  coller() { I.ecrire = true; if (I.etat === "partiel") { const { r, lien, auteur, dm, col } = I; I = { ...vide(), r, lien, auteur, dm, col, ecrire: true, de: I.id || I.de }; } S.rendu(); $("#texte")?.focus(); },
  liretexte() { const t = $("#texte").value.trim(); if (t.length < 20) dire("Colle d’abord le texte de la recette."); else { avecCol(); lireTexte(t); } },
  // Quantités absentes, mais tu la gardes : d'abord une photo à chaque étape, comme les autres.
  quandmeme() { const X = I; if (illustree(X.r)) { I = vide(); return montrerRecette(X); } X.suite = { manque: [], film: X.film || false }; X.auto = false; lire(X); },
  relirephotos() { const X = I; if (L.includes(X) && X.suite) { X.erreurPhotos = ""; lire(X); } },
  relancer() { if (L.includes(I)) { I.debut = 0; I.coupes = 0; lire(I); } else if (lienSur(I.lien)) seulOuListe([I.lien]); else { I = vide(); S.rendu(); } },
  colvers() { choisirCollection(I.col || vers, (id) => { vers = I.col = id; S.rendu(); }); },
  colfile(v) { const x = file().liens.find((y) => y.id === v); if (x) choisirCollection(x.col, (col) => { const f = file(); ecrireFile({ ...f, liens: f.liens.map((y) => (y.id === v ? { ...y, col } : y)) }); garderVue(); }); },
  oterfile(v) { const f = file(); if (ecrireFile({ ...f, liens: f.liens.filter((x) => x.id !== v) })) garderVue(); },
  // Toute la file part dans le suivi, qui la lit deux par deux. Au-delà de 60 liens, le reste attend le prochain appui.
  importertout() {
    const f = file(), l = f.liens.slice(0, MAX), reste = f.liens.slice(MAX); if (!l.length) return;
    ajouter(l, true); ecrireFile({ ...f, liens: reste }); navigator.vibrate?.(10);
    I = vide(); pomper(); S.rendu(); peindreLogo(); scrollTo(0, 0);
    dire(reste.length ? `${plusieurs(l.length)} en lecture, ${reste.length} restent dans la file.` : `${plusieurs(l.length)} en lecture.`);
  },
  listeimports() { I = vide(); S.rendu(); peindreLogo(); scrollTo(0, 0); },
  autrelien() { I = vide(); S.rendu(); peindreLogo(); $("#lien")?.focus(); },
  ouvririmport(v) { const X = L.find((x) => x.id === v); if (X) ouvrirLigne(X); },
  jeterpartiel() { const X = I; I = vide(); actionsImporter.oterimport(L.includes(X) ? X.id : X.de); aller(S.liste); },
  oterimport(v) { const X = L.find((x) => x.id === v); if (!X) return; const court = X.etat === "lecture" || X.etat === "attente"; X.n = ++tour; cours.delete(X); oter(X); pomper(); peindreLogo();
    dire("Import supprimé.", () => { if (L.includes(X)) return; if (court) X.etat = "attente"; ajouterLigne(X); noterPhoto(X); pomper(); peindreLogo(); }); },
};
// Recette refusée ou gardée sous « À garder » : sa ligne du suivi s'en va avec elle.
export function jeterImport(id) { const X = L.find((x) => x.r?.id === id); if (X) { oter(X); peindreLogo(); } }
const avecCol = () => { if (I.etat === "saisie") I.col ||= vers; };
// La photo choisie à la main complète la recette : s'il ne manque rien d'autre, elle va dans la Bibliothèque.
export async function photoImport(f) {
  const X = I; if (!X.r || !f) return;
  try { X.r.photo = await smallPhoto(f, 900); delete X.r.cadre; } catch { return dire("Photo illisible. Essaie un fichier JPEG ou PNG."); }
  await finirPhotos(X);
}
// Ta propre photo d'une étape, à la place vide. La dernière posée, la recette va dans la Bibliothèque.
export async function photoEtape(i, f) {
  const X = I, l = X.r?.steps[i]; if (!l || !f) return;
  try { X.r.etapesPhotos = { ...X.r.etapesPhotos, [cleEtape(l)]: await smallPhoto(f, 480) }; } catch { return dire("Photo illisible. Essaie un fichier JPEG ou PNG."); }
  await finirPhotos(X);
}
async function finirPhotos(X) {
  if (!X.manque.length && image(X.r) && illustree(X.r)) return montrer(X, { r: X.r, manque: [] });
  if (L.includes(X)) { await noterPhoto(X); noter(); } garderVue();
}
export const joindre = (f) => { if (f.length) { avecCol(); lireFichiers(f); } };
// Depuis le bouton + : une lecture à part, sans toucher à ce qui attend sur la page Importer.
export function joindreEnFond(f) { const ici = I; I = vide(); lireFichiers(f); I = ici; }
export function envoyerLien(t) {
  const l = liens(t); if (l.length === 1 && estProfil(l[0])) { aller("#/suivre"); return suivre(l[0]); }
  if (l.length) return seulOuListe(l);
  I.lien = t.trim(); dire("Colle une adresse complète, qui commence par https://");
}
export const saisieImporter = (el) => { if (el.id === "texte") I.texte = el.value; if (el.id === "lien") I.lien = el.value; };
