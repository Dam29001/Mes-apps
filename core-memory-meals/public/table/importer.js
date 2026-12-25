// Importer : un lien, plusieurs liens (Muse), un texte ou des fichiers. Chaque vérification est montrée.
import { $, esc, ic, S, dire, aller, garder, doublon, lienSur } from "./noyau.js";
import { blank, fromStructured, extract, liens, manque } from "./recette.js";
import { cloudImport, fichierPourNuage, categories, guessCategory, smallPhoto } from "./nuage.js";
import { enTete, croix } from "./noyau.js";
import { suivre } from "./createurs.js";

const NOMS = { legende: "Légende", ecran: "Texte à l’écran", paroles: "Paroles", commentaires: "Commentaires", site: "Site du créateur" };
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
  const tete = enTete(croix("#/", "Revenir à la table"), I.etat === "liste" ? "Ta collection" : "Importer");
  if (I.etat === "liste") {
    const faits = I.file.filter((x) => x.etat !== "att" && x.etat !== "lit").length, n = I.file.length;
    return `${tete}<section class="fiche"><p class="compte" role="status"><b>${faits}</b> sur ${n}</p><progress max="${n}" value="${faits}"></progress>
    ${I.file.map((x, i) => `<p class="verif ${{ ok: "oui", deja: "oui", trou: "non", ko: "non" }[x.etat] || "att"}"><b>${ic({ ok: "ok", deja: "ok", trou: "x", ko: "x" }[x.etat] || "attente", 20)}<span class="un">${esc(x.titre || hote(x.lien) + new URL(x.lien).pathname)}</span></b>${x.etat === "trou" || x.etat === "ko" ? `<button data-a="ouvrirfile" data-v="${i}">Compléter</button>` : `<span>${{ lit: "lecture…", ok: "sur ta table", deja: "déjà là" }[x.etat] || ""}</span>`}</p>`).join("")}</section>
    <div class="barre">${faits < n ? `<button class="second" data-a="stopfile">Arrêter</button>` : `<a class="go" href="#/">Voir ma table</a>`}</div>`;
  }
  if (I.etat === "lecture") return `${tete}<div class="grande lit"><span class="as sans tourneur">${ic("couverts", 44)}</span></div><section class="fiche"><h2 class="nom" role="status">${esc(I.quoi)}</h2>${social(I.lien) ? verifs() : ""}</section>`;
  if (I.etat === "partiel") {
    const p = I.r && (I.r.photo || ""), qq = I.r && (I.r.ingredients.length || I.r.steps.length);
    return `${enTete(croix("#/", "Revenir à la table"), "", lienSur(I.lien) ? `<a class="rond" href="${esc(I.lien)}" target="_blank" rel="noreferrer" aria-label="Ouvrir l’original">${ic("sortie", 20)}</a>` : "")}${p ? `<img class="reel" src="${esc(p)}" alt="">` : ""}
    <section class="fiche ${p ? "sous" : ""}">${I.auteur ? `<p class="src">${esc(I.auteur)}</p>` : ""}<h2 class="nom">${esc(I.manque.length ? "Il manque " + I.manque.join(" et ") : I.erreur || "Recette introuvable")}</h2>${Object.keys(I.checks).length ? verifs() : I.manque.length && I.erreur ? `<p>${esc(I.erreur)}</p>` : ""}</section>
    <div class="barre haute"><p>${I.dm ? `Commente <b>${esc(I.dm)}</b> sur Instagram, puis joins le DM reçu.` : "Joins la recette reçue ou des captures."}</p>${fichiers(I.dm ? "Joindre le DM" : "Joindre un fichier")}<div class="liens"><button class="texte" data-a="coller">Coller du texte</button>${social(I.lien) ? `<button class="texte" data-a="demandermuse" data-v="${esc(I.lien)}">Demander à Muse</button>` : ""}${qq ? `<button class="texte" data-a="quandmeme">Garder ainsi</button>` : `<button class="texte" data-a="relancer">Réessayer</button>`}</div></div>`;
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
function montrer(x) {
  I.r = x.r; I.manque = x.manque; I.dm = x.dm || I.dm; I.auteur = x.auteur || I.auteur;
  if (!x.manque.length) { S.brouillon = x.r; S.origine = "importer"; I = vide(); return aller("#/verifier"); }
  I.etat = "partiel"; S.rendu();
}
async function lire(url) {
  const moi = ++tour; Object.assign(I, { etat: "lecture", lien: url, checks: {}, erreur: "", dm: "", auteur: "", r: null, manque: [], quoi: social(url) ? "Je cherche la recette…" : "Lecture de " + hote(url) });
  S.rendu();
  try {
    const x = await lireLien(url, (c) => { if (moi !== tour) return; I.checks[c.id] = c; if (location.hash.startsWith("#/importer")) S.rendu(); });
    if (moi === tour) montrer(x);
  } catch (e) {
    if (moi !== tour) return;
    for (const c of e.checks || []) I.checks[c.id] = c;
    I.erreur = e.message; I.etat = "partiel"; S.rendu();
  }
}
async function lireFichiers(liste) {
  const moi = ++tour, avant = I.r, textes = [];
  try {
    const files = [];
    for (const f of [...liste].slice(0, 8)) if (f.type === "text/plain") textes.push(await f.text()); else files.push(f);
    Object.assign(I, { etat: "lecture", quoi: "Lecture de tes fichiers…" }); const l = I.lien; I.lien = ""; S.rendu(); I.lien = l;
    const prets = []; for (const f of files) prets.push(await fichierPourNuage(f));
    if (prets.reduce((n, f) => n + f.data.length, 0) > 20_000_000) throw Error("Fichiers trop lourds ensemble. Joins-les en deux fois.");
    const d = await cloudImport({ files: prets, text: textes.join("\n"), partiel: avant ? { title: avant.title, ingredients: avant.ingredients, steps: avant.steps } : undefined }, AbortSignal.timeout(120000));
    const r = await versFiche(d, avant);
    if (!avant && files[0]?.type.startsWith("image/") && files.length === 1 && !r.photo) r.photo = ""; // une capture de texte n'est pas une photo du plat
    if (moi === tour) montrer({ r, manque: manque(r) });
  } catch (e) { if (moi === tour) { I.erreur = e.message; I.etat = "partiel"; if (avant) I.r = avant; S.rendu(); } }
}
async function lireTexte(t) {
  const moi = ++tour, avant = I.r; Object.assign(I, { etat: "lecture", quoi: "Je range ta recette…", texte: t }); const l = I.lien; I.lien = ""; S.rendu(); I.lien = l;
  let r;
  try { r = await versFiche(await cloudImport({ text: t, partiel: avant ? { title: avant.title, ingredients: avant.ingredients, steps: avant.steps } : undefined }, AbortSignal.timeout(60000)), avant); }
  catch (e) { if (e.final) { I.erreur = e.message; I.etat = "partiel"; return S.rendu(); } r = { ...extract(t, {}), notes: "" }; if (avant) Object.assign(r, { id: avant.id, photo: avant.photo, video: avant.video, source: avant.source }); r.category = guessCategory(r); }
  if (moi === tour) montrer({ r, manque: manque(r) });
}

// Une collection : les recettes complètes vont sur la table, les autres attendent « Compléter ».
async function lireListe(urls) {
  const moi = ++tour; I = { ...vide(), etat: "liste", file: urls.slice(0, 60).map((lien) => ({ lien, etat: "att" })) }; S.rendu();
  if (urls.length > 60) dire("Je prends les 60 premiers liens.");
  const peindre = () => { if (location.hash.startsWith("#/importer") && I.etat === "liste") S.rendu(); };
  for (const x of I.file) {
    if (moi !== tour) return;
    const d = doublon({ id: "", title: "", url: x.lien }); if (d) { x.etat = "deja"; x.titre = d.title; peindre(); continue; }
    x.etat = "lit"; peindre();
    for (let essai = 0; ; essai++) {
      try {
        const y = await lireLien(x.lien, () => {}); x.r = y.r; x.titre = y.r.title; x.y = y;
        if (y.manque.length) x.etat = "trou"; else if (doublon(y.r)) x.etat = "deja"; else x.etat = (await garder(y.r)) ? "ok" : "ko";
      } catch (e) {
        if (e.attendre && essai < 4) { await new Promise((ok) => setTimeout(ok, 20000)); if (moi !== tour) return; continue; }
        x.etat = "ko"; x.erreur = e.message; x.checks = e.checks;
      }
      break;
    }
    if (moi !== tour) return; peindre();
  }
  const ok = I.file.filter((x) => x.etat === "ok").length; if (ok) dire(ok === 1 ? "1 recette ajoutée à ta table." : ok + " recettes ajoutées à ta table.");
}
// Un lien de profil Instagram ne contient pas de recette : c'est un créateur à suivre.
const estProfil = (u) => { try { const x = new URL(u); return /(^|\.)instagram\.com$/i.test(x.hostname) && /^\/(?!p\/|reels?\/|tv\/|explore\/|stories\/)[\w.]{2,30}\/?$/.test(x.pathname); } catch { return false; } };
export function recevoir(texte) { // lien(s) ou texte partagé depuis Android
  const l = liens(texte), reste = l.reduce((t, u) => t.replace(u, ""), texte).trim();
  if (l.length === 1 && estProfil(l[0])) { aller("#/suivre"); return suivre(l[0]); }
  I = vide(); aller("#/importer");
  if (l.length > 1) lireListe(l); else if (l.length) lire(l[0]); else if (reste) lireTexte(reste); else dire("Le partage est vide.");
}
export function nouvelImport() { if (I.etat !== "liste" && I.etat !== "lecture") { I = vide(); } }
export const actionsImporter = {
  coller() { I.ecrire = true; if (I.etat === "partiel") { const { r, lien, auteur, dm } = I; I = { ...vide(), r, lien, auteur, dm, ecrire: true }; } S.rendu(); $("#texte")?.focus(); },
  liretexte() { const t = $("#texte").value.trim(); if (t.length < 20) dire("Colle d’abord le texte de la recette."); else lireTexte(t); },
  quandmeme() { S.brouillon = I.r; S.origine = "importer"; I = vide(); aller("#/verifier"); },
  relancer() { if (lienSur(I.lien)) lire(I.lien); else { I = vide(); S.rendu(); } },
  stopfile() { tour++; for (const x of I.file) if (x.etat === "att" || x.etat === "lit") { x.etat = "ko"; x.erreur = "Arrêté"; } S.rendu(); },
  ouvrirfile(v) { const x = I.file[+v]; tour++; I = { ...vide(), etat: "partiel", lien: x.lien, r: x.r || null, manque: x.y?.manque || [], dm: x.y?.dm || "", auteur: x.y?.auteur || "", erreur: x.erreur || "" }; for (const c of x.checks || []) I.checks[c.id] = c; S.rendu(); },
};
export const joindre = (f) => f.length && lireFichiers(f);
export function envoyerLien(t) {
  const l = liens(t); if (l.length === 1 && estProfil(l[0])) { aller("#/suivre"); return suivre(l[0]); }
  I.lien = t.trim();
  if (l.length > 1) lireListe(l); else if (l.length) lire(l[0]); else dire("Colle une adresse complète, qui commence par https://");
}
export const saisieImporter = (el) => { if (el.id === "texte") I.texte = el.value; if (el.id === "lien") I.lien = el.value; };
