// Importer : un lien, plusieurs liens (Muse), un texte ou des fichiers. Chaque vérification est montrée.
import { $, esc, ic, S, dire, aller, garder, doublon, lienSur } from "./noyau.js";
import { blank, fromStructured, extract, liens, manque } from "./recette.js";
import { cloudImport, fichierPourNuage, categories, guessCategory, smallPhoto } from "./nuage.js";
import { enTete, croix } from "./noyau.js";
import { suivre, suivreEnFond, rouvrirEchec, createur } from "./createurs.js";

const NOMS = { legende: "Légende", ecran: "Texte à l’écran", paroles: "Paroles", commentaires: "Commentaires", site: "Site du créateur", gestes: "Gestes de la vidéo" };
const SOCIAL = /(^|\.)(instagram\.com|youtube\.com|youtu\.be|tiktok\.com)$/i;
const vide = () => ({ etat: "saisie", lien: "", texte: "", ecrire: false, checks: {}, r: null, manque: [], dm: "", auteur: "", erreur: "", quoi: "", file: [], stop: false });
let I = vide(), tour = 0;
const hote = (u) => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch { return ""; } };
const social = (u) => SOCIAL.test(hote(u));

const fichiers = (t) => `<label class="go">${ic("trombone", 20)}${t}<input type="file" id="joindre" multiple accept="image/*,application/pdf,video/mp4,video/webm,video/quicktime,text/plain"></label>`;
function verifs() {
  return Object.entries(NOMS).map(([k, n]) => { const c = I.checks[k], fini = I.etat !== "lecture"; return `<p class="verif ${c ? (c.ok ? "oui" : "non") : "att"}"><b>${ic(c ? (c.ok ? "ok" : "x") : fini ? "moins" : "attente", 20)}${n}</b><span>${esc(c?.note || (fini ? "pas nécessaire" : ""))}</span></p>`; }).join("");
}
export function vueImporter() {
  const tete = enTete(croix(S.liste, "Revenir"), I.etat === "liste" ? "Ta collection" : "Importer");
  if (I.etat === "liste") {
    const faits = I.file.filter((x) => x.etat !== "att" && x.etat !== "lit").length, n = I.file.length;
    return `${tete}<section class="fiche"><p class="compte" role="status"><b>${faits}</b> sur ${n}</p><progress max="${n}" value="${faits}"></progress>
    ${I.file.map((x, i) => `<p class="verif ${{ ok: "oui", deja: "oui", trou: "non", ko: "non" }[x.etat] || "att"}"><b>${ic({ ok: "ok", deja: "ok", trou: "x", ko: "x" }[x.etat] || "attente", 20)}<span class="un">${esc(x.titre || hote(x.lien) + new URL(x.lien).pathname)}</span></b>${x.etat === "trou" || x.etat === "ko" ? `<button data-a="ouvrirfile" data-v="${i}">Compléter</button>` : `<span>${{ lit: "lecture…", ok: "sur ta table", deja: "déjà là" }[x.etat] || ""}</span>`}</p>`).join("")}</section>
    <div class="barre">${faits < n ? `<button class="second" data-a="stopfile">Arrêter</button>` : `<a class="go" href="#/">Voir ma table</a>`}</div>`;
  }
  if (I.etat === "lecture") return `${tete}<div class="lit">${ic("tour", 44)}</div><section class="fiche"><h2 class="nom" role="status">${esc(I.quoi)}</h2>${social(I.lien) ? verifs() : ""}<p class="aide">Tu peux te promener dans l’app : le logo te prévient.</p></section>`;
  if (I.etat === "partiel") {
    const p = I.r && (I.r.photo || ""), qq = I.r && (I.r.ingredients.length || I.r.steps.length);
    return `${enTete(croix(S.liste, "Revenir"), "", lienSur(I.lien) ? `<a class="rond" href="${esc(I.lien)}" target="_blank" rel="noreferrer" aria-label="Ouvrir l’original">${ic("sortie", 20)}</a>` : "")}${p ? `<img class="reel" src="${esc(p)}" alt="">` : ""}
    <section class="fiche ${p ? "sous" : ""}">${I.auteur ? `<p class="src">${esc(I.auteur)}</p>` : ""}<h2 class="nom">${esc(I.manque.length ? "Il manque " + I.manque.join(" et ") : I.erreur || "Recette introuvable")}</h2>${Object.keys(I.checks).length ? verifs() : I.manque.length && I.erreur ? `<p>${esc(I.erreur)}</p>` : ""}</section>
    <div class="barre haute"><p>${I.dm ? `Commente <b>${esc(I.dm)}</b> sur Instagram, puis joins le DM reçu.` : "Joins la recette reçue ou des captures."}</p>${fichiers(I.dm ? "Joindre le DM" : "Joindre un fichier")}<div class="liens"><button class="texte" data-a="coller">Coller du texte</button>${qq ? `<button class="texte" data-a="quandmeme">Garder ainsi</button>` : `<button class="texte" data-a="relancer">Réessayer</button>`}</div></div>`;
  }
  return `${tete}<section class="fiche saisie"><h2 class="nom">Colle un lien</h2><form id="lire"><input id="lien" type="text" inputmode="url" autocomplete="off" value="${esc(I.lien)}" placeholder="Instagram, YouTube, site de recettes" aria-label="Lien de la recette"><button class="go">Lire la recette</button></form>
  <p class="aide">Plusieurs liens d’un coup ? Colle-les ensemble.</p>
  <div class="titre"><h3>Pas de lien ?</h3></div><label class="ligne">${ic("trombone", 20)}Captures, PDF ou vidéo<input type="file" id="joindre" multiple accept="image/*,application/pdf,video/mp4,video/webm,video/quicktime,text/plain"></label>
  ${I.ecrire ? `<label class="champ">Texte de la recette<textarea id="texte" rows="7">${esc(I.texte)}</textarea></label><button class="go" data-a="liretexte">Ranger ce texte</button>` : `<button class="ligne" data-a="coller">${ic("crayon", 20)}Coller un texte</button>`}</section>`;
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
  if (!r.photo && d.photoUrl) r.photo = lienSur(d.photoUrl);
  if (!r.category || r.category === "Recette" || !categories.includes(r.category)) r.category = guessCategory(r);
  if (!r.source && r.url) r.source = hote(r.url);
  return r;
}
// Sans le service : lecture directe du site par le navigateur, quand le site l'autorise.
async function surTelephone(url) {
  const { importInBrowser } = await import("../pages.js?v=t1");
  return fromStructured(await importInBrowser("import", JSON.stringify({ url }), AbortSignal.timeout(25000)), url);
}
export async function lireLien(url, suivre) {
  try {
    const d = await cloudImport({ url }, AbortSignal.timeout(150000), suivre);
    const r = await versFiche(d);
    if (!r.url && !r.video) r.url = url;
    return { r, manque: d.manque || manque(r), dm: d.dm || "", auteur: d.auteur || "" };
  } catch (e) {
    if (e.final || e.attendre || social(url)) throw e;
    try { const r = await surTelephone(url); return { r, manque: manque(r), dm: "", auteur: "" }; } catch { throw e; }
  }
}
// ---------- En arrière-plan ----------
// Chaque lecture garde son propre état (X) : tu peux quitter la page, le logo s'illumine, puis te prévient.
const cours = new Set(), prets = [], suite = []; let autres = 0;
const ici = (X) => X === I && location.hash.startsWith("#/importer");
const voir = (X) => { if (ici(X)) S.rendu(); };
export function peindreLogo() {
  const el = $("#logo"), lit = cours.size + autres > 0, n = prets.length;
  el.className = (lit ? "aura " : "") + (n ? "pret" : ""); el.disabled = !lit && !n;
  el.setAttribute("aria-label", n ? `${n > 1 ? n + " lectures finies" : "Lecture finie"} : ouvrir` : lit ? "Lecture en cours" : "Core Memory Meals");
  el.lastElementChild.textContent = n > 1 ? n : "";
}
const debuter = (X) => { X.n = ++tour; cours.add(X); peindreLogo(); return X.n; };
// Fin d'une lecture : sur la page Importer, on montre ; ailleurs, on prévient sans déranger.
function terminer(X) {
  cours.delete(X);
  if (X.etat === "pret" && ici(X)) { S.brouillon = X.r; S.origine = "importer"; I = vide(); aller("#/verifier"); }
  else if (ici(X)) S.rendu();
  else if (X.etat !== "liste" || X.file.some((x) => x.etat === "trou" || x.etat === "ko")) {
    prets.push(X); navigator.vibrate?.(20);
    dire((X.etat === "pret" ? "Recette prête." : X.manque.length ? "Il manque " + X.manque.join(" et ") + "." : X.etat === "liste" ? "Des recettes sont à compléter." : "Lecture impossible.") + " Touche le logo.");
  }
  if (!cours.size && suite.length) { const l = suite.shift(), Y = vide(); if (l.length > 1) lireListe(l, Y); else lire(l[0], Y); }
  peindreLogo();
}
export function ouvrirPret() {
  const X = prets.shift() || [...cours][0]; if (!X) return dire("Je lis encore la recette.");
  if (X.etat === "pret") { S.brouillon = X.r; S.origine = "importer"; peindreLogo(); return aller("#/verifier"); }
  if (X.createur) { peindreLogo(); return rouvrirEchec(); }
  I = X; X.ouvre = true; peindreLogo(); aller("#/importer"); S.rendu();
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
export function enFond(t) {
  const l = liens(t).slice(0, 60), q = versCreateur(t, l);
  if (q) { const h = q.replace(/[?#].*$/, "").replace(/^https?:\/\/(?:www\.)?(?:instagram\.com\/)?|^@|\/$/gi, "").replace(/\/$/, "").toLowerCase(), c = createur(h); if (c) return `${c.nom} est déjà dans tes créateurs.`; creer(q); return ""; }
  if (!l.length) return "Colle un lien, ou écris le @nom d’un créateur.";
  if (l.length === 1) {
    const d = doublon({ id: "", title: "", url: l[0] }); if (d) return `Déjà sur ta table : « ${d.title} ».`;
    if ([...cours].some((X) => X.lien === l[0]) || suite.some((x) => x[0] === l[0])) return "Ce lien est déjà en lecture.";
  }
  if (cours.size) { suite.push(l); dire("Ajoutée à la suite."); } else { const X = vide(); if (l.length > 1) lireListe(l, X); else lire(l[0], X); dire("Lecture lancée. Continue ta visite."); }
  return "";
}

function montrer(X, x) {
  X.r = x.r; X.manque = x.manque; X.dm = x.dm || X.dm; X.auteur = x.auteur || X.auteur;
  X.etat = x.manque.length ? "partiel" : "pret"; terminer(X);
}
const rater = (X, e) => { X.erreur = e.message; X.etat = "partiel"; terminer(X); };
async function lire(url, X = I) {
  Object.assign(X, { etat: "lecture", lien: url, checks: {}, erreur: "", dm: "", auteur: "", r: null, manque: [], quoi: social(url) ? "Je cherche la recette…" : "Lecture de " + hote(url) });
  const moi = debuter(X); voir(X);
  try {
    const x = await lireLien(url, (c) => { if (moi !== X.n) return; X.checks[c.id] = c; voir(X); });
    if (moi === X.n) montrer(X, x);
  } catch (e) {
    if (moi !== X.n) return;
    for (const c of e.checks || []) X.checks[c.id] = c;
    rater(X, e);
  }
}
async function lireFichiers(liste) {
  const X = I, moi = debuter(X), avant = X.r, textes = [];
  try {
    const files = [];
    for (const f of [...liste].slice(0, 8)) if (f.type === "text/plain") textes.push(await f.text()); else files.push(f);
    Object.assign(X, { etat: "lecture", quoi: "Lecture de tes fichiers…" }); const l = X.lien; X.lien = ""; voir(X); X.lien = l;
    const prets = []; for (const f of files) prets.push(await fichierPourNuage(f));
    if (prets.reduce((n, f) => n + f.data.length, 0) > 20_000_000) throw Error("Fichiers trop lourds ensemble. Joins-les en deux fois.");
    const d = await cloudImport({ files: prets, text: textes.join("\n"), partiel: avant ? { title: avant.title, ingredients: avant.ingredients, steps: avant.steps } : undefined }, AbortSignal.timeout(120000));
    const r = await versFiche(d, avant);
    if (!avant && files[0]?.type.startsWith("image/") && files.length === 1 && !r.photo) r.photo = ""; // une capture de texte n'est pas une photo du plat
    if (moi === X.n) montrer(X, { r, manque: manque(r) });
  } catch (e) { if (moi === X.n) { if (avant) X.r = avant; rater(X, e); } }
}
async function lireTexte(t) {
  const X = I, moi = debuter(X), avant = X.r; Object.assign(X, { etat: "lecture", quoi: "Je range ta recette…", texte: t }); const l = X.lien; X.lien = ""; voir(X); X.lien = l;
  let r;
  try { r = await versFiche(await cloudImport({ text: t, partiel: avant ? { title: avant.title, ingredients: avant.ingredients, steps: avant.steps } : undefined }, AbortSignal.timeout(60000)), avant); }
  catch (e) { if (moi !== X.n) return; if (e.final) return rater(X, e); r = { ...extract(t, {}), notes: "" }; if (avant) Object.assign(r, { id: avant.id, photo: avant.photo, video: avant.video, source: avant.source }); r.category = guessCategory(r); }
  if (moi === X.n) montrer(X, { r, manque: manque(r) });
}

// Une collection : les recettes complètes vont sur la table, les autres attendent « Compléter ».
async function lireListe(urls, X = (I = vide())) {
  Object.assign(X, { etat: "liste", file: urls.slice(0, 60).map((lien) => ({ lien, etat: "att" })) }); const moi = debuter(X); voir(X);
  if (urls.length > 60) dire("Je prends les 60 premiers liens.");
  for (const x of X.file) {
    if (moi !== X.n) return;
    const d = doublon({ id: "", title: "", url: x.lien }); if (d) { x.etat = "deja"; x.titre = d.title; voir(X); continue; }
    x.etat = "lit"; voir(X);
    for (let essai = 0; ; essai++) {
      try {
        const y = await lireLien(x.lien, () => {}); x.r = y.r; x.titre = y.r.title; x.y = y;
        if (y.manque.length) x.etat = "trou"; else if (doublon(y.r)) x.etat = "deja"; else x.etat = (await garder(y.r)) ? "ok" : "ko";
      } catch (e) {
        if (e.attendre && essai < 4) { await new Promise((ok) => setTimeout(ok, 20000)); if (moi !== X.n) return; continue; }
        x.etat = "ko"; x.erreur = e.message; x.checks = e.checks;
      }
      break;
    }
    if (moi !== X.n) return; voir(X); if (x.etat === "ok") dispatchEvent(new Event("carnet"));
  }
  const ok = X.file.filter((x) => x.etat === "ok").length; if (ok) dire(ok === 1 ? "1 recette ajoutée à ta table." : ok + " recettes ajoutées à ta table.");
  terminer(X);
}
// Un lien de profil Instagram ne contient pas de recette : c'est un créateur à suivre.
const estProfil = (u) => { try { const x = new URL(u); return /(^|\.)instagram\.com$/i.test(x.hostname) && /^\/(?!p\/|reels?\/|tv\/|explore\/|stories\/)[\w.]{2,30}\/?$/.test(x.pathname); } catch { return false; } };
export function recevoir(texte) { // lien(s) ou texte partagé depuis Android
  const l = liens(texte), reste = l.reduce((t, u) => t.replace(u, ""), texte).trim();
  if (l.length === 1 && estProfil(l[0])) { aller("#/suivre"); return suivre(l[0]); }
  I = vide(); aller("#/importer");
  if (l.length > 1) lireListe(l, I); else if (l.length) lire(l[0]); else if (reste) lireTexte(reste); else dire("Le partage est vide.");
}
// En revenant sur Importer : une lecture en cours ou une liste à compléter reste affichée, sinon page neuve.
export function nouvelImport() { if (I.ouvre) I.ouvre = false; else if (!cours.has(I) && !(I.etat === "liste" && I.file.some((x) => x.etat === "trou" || x.etat === "ko"))) I = vide(); }
export const actionsImporter = {
  coller() { I.ecrire = true; if (I.etat === "partiel") { const { r, lien, auteur, dm } = I; I = { ...vide(), r, lien, auteur, dm, ecrire: true }; } S.rendu(); $("#texte")?.focus(); },
  liretexte() { const t = $("#texte").value.trim(); if (t.length < 20) dire("Colle d’abord le texte de la recette."); else lireTexte(t); },
  quandmeme() { S.brouillon = I.r; S.origine = "importer"; I = vide(); aller("#/verifier"); },
  relancer() { if (lienSur(I.lien)) lire(I.lien); else { I = vide(); S.rendu(); } },
  stopfile() { I.n = ++tour; cours.delete(I); peindreLogo(); for (const x of I.file) if (x.etat === "att" || x.etat === "lit") { x.etat = "ko"; x.erreur = "Arrêté"; } S.rendu(); },
  ouvrirfile(v) { const x = I.file[+v]; I = { ...vide(), etat: "partiel", lien: x.lien, r: x.r || null, manque: x.y?.manque || [], dm: x.y?.dm || "", auteur: x.y?.auteur || "", erreur: x.erreur || "" }; for (const c of x.checks || []) I.checks[c.id] = c; S.rendu(); },
};
export const joindre = (f) => f.length && lireFichiers(f);
// Depuis le bouton + : une lecture à part, sans toucher à ce qui attend sur la page Importer.
export function joindreEnFond(f) { const ici = I; I = vide(); lireFichiers(f); I = ici; }
export function envoyerLien(t) {
  const l = liens(t); if (l.length === 1 && estProfil(l[0])) { aller("#/suivre"); return suivre(l[0]); }
  I.lien = t.trim();
  if (l.length > 1) lireListe(l); else if (l.length) lire(l[0]); else dire("Colle une adresse complète, qui commence par https://");
}
export const saisieImporter = (el) => { if (el.id === "texte") I.texte = el.value; if (el.id === "lien") I.lien = el.value; };
