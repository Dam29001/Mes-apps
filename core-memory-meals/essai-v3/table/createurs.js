// Créateurs : tu suis quelqu'un avec son lien Instagram, ses recettes arrivent dans Découvrir.
// La liste est commune à la famille (docs, household/recettes_createurs) ; chaque téléphone lit les recettes lui-même.
import { dater } from "./heure.js";
import { $, esc, ic, S, carnet, aimes, image, rangerImage, jeterImages, dire, aller, lienSur, doublon, trouver, enTete, croix, dock, titreEcran, rayons, volet, bulle, fermer } from "./noyau.js";
import { blank, mots, legende } from "./recette.js";
import { langue, LANGUES } from "./langue.js";
import { cloudCreateur, session, docs, smallPhoto, categories, guessCategory } from "./nuage.js";
import { T, libelle, message } from "./textes.js";

const CLE = "mijote.createurs.v1", JOUR = 12 * 3600_000, MAX = 48;
const lire = () => { try { const x = JSON.parse(localStorage.getItem(CLE)); return Array.isArray(x?.liste) ? x : null; } catch { return null; } };
let E = lire() || { liste: [], supprimes: {} };
export const createurs = () => E.liste;
export const createur = (id) => E.liste.find((c) => c.id === id);
function noter(liste, supprimes = E.supprimes) {
  E = { liste, supprimes };
  try { localStorage.setItem(CLE, JSON.stringify(E)); return true; } catch { dire(T("Plus de place sur ce téléphone.", "No space left on this phone.", "Kein Platz mehr auf diesem Handy.")); return false; }
}

// Une recette de créateur, présentée comme une assiette. `code` sert à montrer la vidéo dans l'app.
const rangees = new WeakMap(), ranges = (r) => { if (!r.texte) return {}; if (!rangees.has(r)) rangees.set(r, legende(r.texte)); return rangees.get(r); };
const enMs = (d) => (d && d < 1e11 ? d * 1000 : d || 0); // le service donne des secondes
const versIdee = (c, r) => ({ ...blank(), ...ranges(r), id: c.id + "~" + r.id, title: r.titre, url: r.lien, photo: r.photo, date: enMs(r.date), createur: c.id, ...(r.texte ? { vo: { texte: r.texte } } : {}), insta: r.src === "instagram" ? r.id : "",
  source: r.src === "instagram" ? `${c.nom} · Instagram` : `${c.nom} · ${c.site.replace(/^https?:\/\/(www\.)?/, "")}` });
export const recettesDe = (c) => c.recettes.map((r) => versIdee(c, r));
// Toutes les nouveautés, une par créateur à tour de rôle, pour que personne ne prenne toute la place.
export function nouveautes(filtre = "") {
  const l = E.liste.filter((c) => !filtre || c.id === filtre).map(recettesDe), out = [];
  for (let i = 0; i < MAX; i++) for (const x of l) if (x[i]) out.push(x[i]);
  return out;
}
// Suggestions : pas encore gardées, proches de ce que tu gardes ou aimes, récentes, un créateur à la fois. Elles changent chaque jour.
export function suggestions(n = 5, sauf = []) {
  const gouts = new Map(), jour = Math.floor(Date.now() / 864e5), t = Date.now();
  for (const r of [...carnet, ...aimes]) for (const m of new Set(mots(r.title))) gouts.set(m, (gouts.get(m) || 0) + (r.favorite || r.aime ? 2 : 1));
  const tirage = (s) => { let h = jour; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return (h % 1000) / 1000; };
  const note = (x) => Math.min(4, [...new Set(mots(x.title))].reduce((s, m) => s + (gouts.get(m) || 0), 0)) + (x.date ? Math.max(0, 2 - (t - x.date) / (45 * 864e5)) : 0) + tirage(x.id) * 1.5 + (image(x) ? 2 : 0);
  const l = E.liste.map((c) => recettesDe(c).filter((x) => !sauf.some((y) => y.id === x.id) && !deja(x) && !aimes.some((a) => a.id === x.id)).map((x) => [note(x), x]).sort((a, b) => b[0] - a[0]).map((x) => x[1])).filter((x) => x.length).sort((a, b) => tirage(a[0].createur) - tirage(b[0].createur)), out = [];
  for (let i = 0; out.length < n && l.some((x) => x[i]); i++) for (const x of l) if (x[i] && out.length < n) out.push(x[i]);
  return out;
}
export const deja = (x) => doublon({ id: "", title: x.title, url: x.url });

// Miniature de Reel : un carré centré, un peu resserré, pour laisser dehors le texte écrit en haut.
async function cadrer(src) {
  const b = await createImageBitmap(await (await fetch(src)).blob()), m = Math.min(b.width, b.height), c = m * 0.86, t = Math.min(520, Math.round(c));
  const k = document.createElement("canvas"); k.width = k.height = t;
  k.getContext("2d").drawImage(b, (b.width - c) / 2, Math.min(b.height - c, (b.height - c) / 2 + m * 0.07), c, c, 0, 0, t, t); b.close();
  return k.toDataURL("image/jpeg", 0.82);
}
async function ranger(id, d, avant) {
  const vues = new Map((avant?.recettes || []).map((r) => [r.id, r])), neuves = [];
  for (const r of d.recettes || []) {
    const v = vues.get(r.id); let photo = v?.photo || "";
    if (!photo && /^data:image\//.test(r.photo)) { try { photo = await rangerImage(`c:${id}:${r.id}`, await cadrer(r.photo)); } catch { /* image illisible */ } }
    neuves.push({ id: r.id, titre: r.titre, lien: r.lien, date: r.date || 0, src: r.src, texte: r.texte || v?.texte || "", photo: photo || (/^https:/.test(r.photo) ? r.photo : "") });
    vues.delete(r.id);
  }
  // Les anciennes restent : plus tu suis longtemps, plus il y a de choix.
  const tout = [...neuves, ...vues.values()].sort((a, b) => b.date - a.date);
  jeterImages(tout.slice(MAX).map((r) => `c:${id}:${r.id}`));
  let portrait = avant?.portrait || "";
  if (/^data:image\//.test(d.portrait || "")) { try { portrait = await smallPhoto(d.portrait, 220, 0.82); } catch { /* on garde l'ancien */ } }
  return { id, nom: d.nom || avant?.nom || id, handle: d.handle || avant?.handle || "", site: d.site || avant?.site || "", portrait, cree: avant?.cree || dater(E.supprimes?.[id]), maj: dater(avant?.maj), vu: Date.now(), lu: 2, recettes: tout.slice(0, MAX) };
}
const partage = (c) => { const { recettes, vu, lu, erreur, ...d } = c; return { coll: "recettes_createurs", id: c.id, data: d }; };
const envoyer = async (l) => { try { if (l.length && (await session())) await docs.ecrire(l); } catch { /* prochaine fois */ } };

// ---------- Suivre, relire, retirer ----------
let A = { etat: "saisie", lien: "", site: "", erreur: "", checks: [], handle: "" }, tour = 0;
let tenir = false; // un échec arrivé en arrière-plan reste affiché quand on touche le logo
export const nouveau = () => { if (tenir) { tenir = false; return; } if (A.etat !== "lecture") A = { etat: "saisie", lien: "", site: "", erreur: "", checks: [], handle: "" }; };
export async function suivre(lien, site = "") {
  lien = String(lien || "").trim();
  if (!lien && !site) return dire(T("Colle le lien de son profil Instagram.", "Paste the link to their Instagram profile.", "Füge den Link zum Instagram-Profil ein."));
  const moi = ++tour; Object.assign(A, { etat: "lecture", lien, site, erreur: "", checks: [] }); S.rendu();
  try {
    const c = await ajouter(lien, site, () => moi === tour); if (!c) return;
    A.etat = "saisie"; nouveau(); aller("#/createur/" + encodeURIComponent(c.id));
  } catch (e) {
    if (moi !== tour) return;
    Object.assign(A, { etat: "echec", erreur: e.message, checks: e.checks || [], handle: e.handle || "" }); S.rendu();
  }
}
async function ajouter(lien, site, encore = () => true) {
  const d = await cloudCreateur({ lien, site }), id = (d.handle || d.site.replace(/^https?:\/\/(www\.)?/, "")).toLowerCase(), c = await ranger(id, d, createur(id));
  if (!encore()) return null;
  const { [id]: _, ...reste } = E.supprimes;
  if (!noter([c, ...E.liste.filter((x) => x.id !== id)], reste)) return null;
  envoyer([partage(c)]); return c;
}
// Depuis le bouton + : on ajoute le créateur sans quitter la page. Faux si la lecture a échoué.
export async function suivreEnFond(lien) {
  try { const c = await ajouter(lien, ""); if (c) { dire(c.nom + T(" est ajouté.", " added.", " hinzugefügt.")); dispatchEvent(new Event("carnet")); } return true; }
  catch (e) { if (A.etat !== "lecture") Object.assign(A, { etat: "echec", lien, site: "", erreur: e.message, checks: e.checks || [], handle: e.handle || "" }); return false; }
}
export const rouvrirEchec = () => { tenir = location.hash !== "#/suivre"; aller("#/suivre"); };
async function relire(c) {
  const d = await cloudCreateur({ lien: c.handle ? "@" + c.handle : c.site, site: c.handle ? c.site : "" });
  const n = await ranger(c.id, d, c); if (createur(c.id)) noter(E.liste.map((x) => (x.id === c.id ? n : x)));
}
const rater = (c, e) => noter(E.liste.map((x) => (x.id === c.id ? { ...x, erreur: e.message, vu: Date.now() - JOUR + 3600_000 } : x))); // la raison reste à l'écran
let enCours = false;
export async function relireAnciens() { // deux fois par jour, sans rien demander
  if (enCours || !navigator.onLine || document.hidden || !(await session().catch(() => null))) return;
  enCours = true;
  try { for (const c of [...E.liste]) if (Date.now() - (c.vu || 0) > JOUR || (!c.lu && !c.erreur)) { try { await relire(c); dispatchEvent(new Event("carnet")); } catch (e) { rater(c, e); dispatchEvent(new Event("carnet")); } } } finally { enCours = false; }
}
let echange;
export function synchroniserCreateurs() { return (echange ||= echanger().finally(() => { echange = null; })); }
async function echanger() {
  try {
    if (!navigator.onLine || !(await session())) return;
    const la = new Map((await docs.lire("recettes_createurs")).map((d) => [d.id, d.data])); let l = [...E.liste], change = false; const supprimes = { ...E.supprimes }, regle = {}; // regle : retraits que la famille connaît déjà
    for (const [id, d] of la) {
      const ici = l.find((c) => c.id === id);
      if (d.supprime) { if (ici && ici.cree <= d.maj) { l = l.filter((c) => c !== ici); change = true; } if (supprimes[id]) regle[id] = supprimes[id]; continue; }
      if (supprimes[id] || ici || !d.nom) continue;
      l.push({ ...d, id, site: d.site || "", handle: d.handle || "", recettes: [], vu: 0 }); change = true;
    }
    if (change) noter(l, E.supprimes); // avant l'envoi : ce que tu changes pendant n'est pas écrasé
    const morts = Object.entries(supprimes).filter(([id, maj]) => regle[id] !== maj), ids = () => E.liste.map((c) => c.id).sort().join(), avant = ids();
    const lignes = [...l.filter((c) => !la.has(c.id) || la.get(c.id).supprime).map(partage), ...morts.map(([id, maj]) => ({ coll: "recettes_createurs", id, data: { supprime: true, maj } }))];
    if (change) dispatchEvent(new Event("carnet"));
    if (lignes.length) await docs.ecrire(lignes); // un échec s'arrête ici : les retraits restent en attente
    const faits = { ...regle, ...Object.fromEntries(morts) };
    if (Object.keys(faits).length) noter(E.liste, Object.fromEntries(Object.entries(E.supprimes || {}).filter(([id, maj]) => faits[id] !== maj)));
    if (ids() !== avant || Object.keys(E.supprimes || {}).length) return echanger(); // changé pendant l'envoi : un tour de plus
  } catch { /* hors ligne */ }
}
export const actionsCreateurs = {
  suivre(v) { suivre(v || $("#profil")?.value, $("#sonsite")?.value); },
  resuivre() { suivre(A.lien, $("#sonsite")?.value); },
  recommencer() { A.etat = "saisie"; nouveau(); S.rendu(); },
  async relirecreateur(id, b) { b.disabled = true; b.lastChild.textContent = T("Lecture…", "Reading…", "Lesen…"); try { await relire(createur(id)); dire(T("Recettes à jour.", "Recipes up to date.", "Rezepte aktuell.")); } catch (e) { rater(createur(id), e); dire(e.message); } S.rendu(); },
  ptcat(_, b) { bulle(b, choix("ptc", T("Toutes", "All", "Alle"), S.pt, tri().cats.map(([k, l]) => [k, libelle(k), l]))); },
  ptqui(_, b) { bulle(b, choix("ptq", T("Tous", "All", "Alle"), S.pc, tri().quis.map(([c, l]) => [c.id, c.nom, l, c.portrait]))); },
  ptlangue(_, b) { bulle(b, Object.entries(LANGUES).map(([k, [c, n]]) => `<button data-a="langue" data-v="${k}" aria-pressed="${k === langue()}"><span class="code">${c}</span><b>${n}</b></button>`).join("")); },
  ptc(v) { S.pt = v; fermer(); S.rendu(); scrollTo(0, 0); }, ptq(v) { S.pc = v; fermer(); S.rendu(); scrollTo(0, 0); },
  retirer(id) {
    const c = createur(id); if (!c) return;
    volet(`<div class="vtete"><h2>${T(`Retirer ${esc(c.nom)} ?`, `Remove ${esc(c.nom)}?`, `${esc(c.nom)} entfernen?`)}</h2><button class="rond" data-a="fermer" aria-label="${T("Fermer", "Close", "Schließen")}">${ic("x")}</button></div><p class="aide">${T("Ses recettes quittent Découvrir, pour toute la famille. Celles de ta Bibliothèque restent.", "Their recipes leave Discover for the whole family. Those in your Library stay.", "Die Rezepte verschwinden für die ganze Familie aus Entdecken. Die in deiner Bibliothek bleiben.")}</p><div class="deux"><button class="second" data-a="fermer">${T("Garder", "Keep", "Behalten")}</button><button class="go rouge" data-a="ouiretirer" data-v="${esc(id)}">${ic("corbeille", 20)}${T("Retirer", "Remove", "Entfernen")}</button></div>`);
  },
  ouiretirer(id) {
    const c = createur(id); fermer(); if (!c) return;
    jeterImages(c.recettes.map((r) => `c:${id}:${r.id}`)); const t = dater(c.cree, c.maj);
    noter(E.liste.filter((x) => x.id !== id), { ...E.supprimes, [id]: t }); envoyer([{ coll: "recettes_createurs", id, data: { supprime: true, maj: t } }]);
    if (location.hash === "#/reglages") S.rendu(); else aller(S.retour); dire(`${c.nom} ${T("est retiré.", "removed.", "entfernt.")}`);
  },
};

// ---------- Écrans ----------
const portrait = (c) => { const p = c.portrait || c.recettes.map(image).find(Boolean); return `<span class="ph">${p ? `<img src="${esc(p)}" alt="">` : ic("toque", 30)}</span>`; }; // sans portrait : son dernier plat
const PREMIERS = [["healthyfood_creation", "Lucie", T("plats sains", "healthy dishes", "gesunde Gerichte")], ["megalowfood", "Ella", T("cuisine à IG bas", "low-GI cooking", "Küche mit tiefem GI")]];
// Les créateurs Instagram des recettes déjà dans ton carnet, le plus présent d'abord.
function connus() {
  const m = new Map();
  for (const r of carnet) {
    if (!/instagram\.com/i.test(r.url + r.video)) continue;
    const h = String(r.source).match(/@([a-z0-9._]{3,30})/i)?.[1].replace(/\.+$/, "").toLowerCase(); if (!h || createur(h)) continue;
    const nom = String(r.source).match(/^(?:Instagram\s*·\s*)?([^:@\n]{2,40}?)\s+sur Instagram/)?.[1] || "@" + h;
    m.set(h, [h, nom, (m.get(h)?.[2] || 0) + 1]);
  }
  return [...m.values()].sort((a, b) => b[2] - a[2]).slice(0, 3).map(([h, nom, n]) => [h, nom, n > 1 ? n + T(" recettes dans ton carnet", " recipes in your recipe book", " Rezepte in deinem Rezeptbuch") : T("déjà dans ton carnet", "already in your recipe book", "schon in deinem Rezeptbuch")]);
}
const NOMS = { profil: T("Profil", "Profile", "Profil"), publications: T("Publications", "Posts", "Beiträge"), site: T("Site", "Website", "Website") };
function formulaire() {
  if (A.etat === "lecture") return `<div class="lit">${ic("tour", 44)}</div><section class="fiche"><h2 class="nom" role="status">${T("Je cherche ses recettes…", "Looking for their recipes…", "Ich suche die Rezepte…")}</h2></section>`;
  if (A.etat === "echec") return `<section class="fiche saisie"><h2 class="nom">${esc(message(A.erreur))}</h2>${A.checks.map((c) => `<p class="verif ${c.ok ? "oui" : "non"}"><b>${ic(c.ok ? "ok" : "x", 20)}${NOMS[c.id] || esc(c.id)}</b><span>${esc(message(c.note))}</span></p>`).join("")}
    <form id="suivresite"><label class="champ">${T("Son site de recettes", "Their recipe website", "Die Rezept-Website")}<input id="sonsite" inputmode="url" autocomplete="off" placeholder="${T("exemple.fr", "example.com", "beispiel.ch")}" value="${esc(A.site)}"></label><button class="go">${T("Réessayer", "Try again", "Nochmals versuchen")}</button></form><button class="texte" data-a="recommencer">${T("Un autre créateur", "Another creator", "Anderer Creator")}</button></section>`;
  const la = connus(), reste = [...la, ...PREMIERS.filter(([h]) => !createur(h) && !la.some((x) => x[0] === h))];
  return `<section class="fiche saisie"><h2 class="nom">${T("Colle son lien Instagram", "Paste their Instagram link", "Instagram-Link einfügen")}</h2><form id="suivreform"><input id="profil" class="long" inputmode="url" autocomplete="off" autocapitalize="off" spellcheck="false" value="${esc(A.lien)}" placeholder="instagram.com/…" aria-label="${T("Lien Instagram du créateur", "Creator’s Instagram link", "Instagram-Link des Creators")}"><button class="go">${T("Trouver ses recettes", "Find their recipes", "Rezepte finden")}</button></form>
    <p class="aide">${T("Un Reel, un @nom ou son site marchent aussi.", "A Reel, an @name or their website also work.", "Ein Reel, ein @Name oder die Website gehen auch.")}</p>
    ${reste.length ? `<div class="titre"><h3>${T("Pour commencer", "To get started", "Für den Anfang")}</h3></div>${reste.map(([h, n, q]) => `<button class="ligne" data-a="suivre" data-v="@${h}">${ic("plus", 20)}<span><b>${esc(n)}</b>, ${esc(q)}</span></button>`).join("")}` : ""}</section>`;
}
// Découvrir : des recettes et rien d'autre. Un bouton + pour ajouter, les créateurs se rangent dans Réglages.
const loupe = `<button class="rond" data-a="dchercher" aria-label="${T("Chercher un plat", "Search for a dish", "Gericht suchen")}">${ic("loupe")}</button>`;
const plusLien = `<button class="rond ajout" data-a="ajouterlien" aria-label="${T("Ajouter une recette ou un créateur", "Add a recipe or a creator", "Rezept oder Creator hinzufügen")}">${ic("plus", 26)}</button>`;
const lien = (x) => (x.createur ? "#/idee/" : "#/recette/") + encodeURIComponent(x.id); // un créateur : description et vidéo, même si la recette est déjà sur ta table
export const rayon = (x) => (trouver(x.id) || deja(x))?.category || guessCategory({ title: x.title }); // avant l'import, seul le titre est connu
// Rien à montrer : la lecture a échoué (raison et bouton), n'a rien trouvé, ou n'est pas finie.
const vide = (c) => (c.erreur ? `<h2>${T("Lecture impossible", "Can’t read", "Nicht lesbar")}</h2><p>${esc(message(c.erreur))}</p><button class="go" data-a="relirecreateur" data-v="${esc(c.id)}">${ic("tour", 20)}<span>${T("Réessayer", "Try again", "Nochmals versuchen")}</span></button>` : `<p>${c.vu ? T("Pas de recette dans les dernières publications.", "No recipe in the latest posts.", "Kein Rezept in den letzten Beiträgen.") : T("Les recettes arrivent…", "Recipes are on their way…", "Rezepte kommen gleich…")}</p>`);
// Découvrir : seulement les recettes des créateurs, la plus récente d'abord. Les tiennes sont dans la Bibliothèque.
const toutes = () => nouveautes().sort((a, b) => (b.date || 0) - (a.date || 0));
const estDe = (x, c) => x.createur === c.id;
// Les deux filtres se croisent : chacun ne propose que ce qui existe avec l'autre.
S.pc = "";
const choisi = () => createur(S.pc);
function tri() {
  const tout = toutes().map((x) => [x, rayon(x)]), de = (c, k) => tout.filter(([x, y]) => (!c || estDe(x, c)) && (!k || y === k)).map(([x]) => x);
  if (!choisi() || !de(choisi()).length) S.pc = "";
  if (S.pt && !de(choisi(), S.pt).length) S.pt = "";
  return { tout: de(), r: de(choisi(), S.pt), cats: categories.map((k) => [k, de(choisi(), k)]).filter(([, l]) => l.length), quis: E.liste.map((c) => [c, de(c, S.pt)]).filter(([, l]) => l.length) };
}
const choix = (a, tous, la, l) => [["", tous, l.flatMap((x) => x[2])], ...l].map(([v, nom, r, img]) => { const p = img || r.map(image).find(Boolean); return `<button data-a="${a}" data-v="${esc(v)}" aria-pressed="${v === la}">${p && v ? `<img src="${esc(p)}" alt="">` : `<span>${ic("toque", 20)}</span>`}<b>${esc(nom)}</b><i>${r.length}</i></button>`; }).join("");
const CHEVRON = `<svg class="ic" width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>`;
const filtre = (a, nom, v) => `<button data-a="${a}" aria-haspopup="dialog" class="${v ? "mis" : ""}"${v ? ` aria-label="${esc(nom + " : " + v)}"` : ""}><span>${esc(v || nom)}</span>${CHEVRON}</button>`;
S.pt = ""; S.retour = "#/decouvrir";
export function vueCreateurs(cartes, c) {
  if (c) return vueCreateur(cartes, c);
  const tete = `${titreEcran(T("Découvrir", "Discover", "Entdecken"), loupe + plusLien)}${rayons("decouvrir")}`, { tout, r: vus } = tri();
  const rien = nouveautes().length ? "" : `<div class="rien">${ic("toque", 40)}${E.liste.length ? vide(E.liste.find((x) => x.erreur) || E.liste.find((x) => x.vu) || E.liste[0]) : `<p>${T("Ajoute un créateur que tu aimes : ses recettes arrivent ici.", "Add a creator you like: their recipes show up here.", "Füge einen Creator hinzu: die Rezepte erscheinen hier.")}</p><button class="go" data-a="ajouterlien" data-v="createur">${T("Ajouter un créateur", "Add a creator", "Creator hinzufügen")}</button>`}</div>`;
  if (!tout.length) return `${tete}${rien}${dock("decouvrir")}`;
  // Sans filtre : les 3 dernières arrivées, 5 suggestions, puis le reste. Avec un filtre : tout, la plus récente d'abord.
  const f = S.pt || S.pc, neuves = f || tout.length < 6 ? [] : tout.slice(0, 3), idees = neuves.length ? suggestions(5, neuves) : [], toi = idees.length === 5 ? idees : [];
  const pris = new Set([...neuves, ...toi].map((x) => x.id)), r = vus.filter((x) => !pris.has(x.id)), sect = (t, l, o) => (l.length ? `${t ? `<h2 class="sect">${t}</h2>` : ""}${cartes(l, { une: true, lien, ...o })}` : "");
  return `${tete}<div class="filtres">${filtre("ptcat", T("Catégorie", "Category", "Kategorie"), libelle(S.pt))}${filtre("ptqui", T("Créateur", "Creator", "Creator"), choisi()?.nom)}<button data-a="ptlangue" class="lg" aria-haspopup="dialog" aria-label="${T("Langue des recettes", "Recipe language", "Sprache der Rezepte")} : ${LANGUES[langue()][1]}"><span>${LANGUES[langue()][0]}</span>${CHEVRON}</button></div>
    ${rien}${sect(T("Les plus récentes", "Most recent", "Neueste"), neuves)}${sect(T("Suggestions du jour", "Today’s ideas", "Ideen des Tages"), toi)}${sect(neuves.length ? T("Toutes les recettes", "All recipes", "Alle Rezepte") : "", r)}<div class="pied"></div>${dock("decouvrir")}`;
}
// Un seul créateur, ouvert depuis Réglages.
function vueCreateur(cartes, c) {
  const r = recettesDe(c), ou = lienSur(c.handle ? "https://www.instagram.com/" + encodeURIComponent(c.handle) + "/" : c.site);
  return `${enTete(croix(S.retour, T("Revenir", "Back", "Zurück")), "", ou ? `<a class="rond" href="${esc(ou)}" target="_blank" rel="noreferrer" aria-label="${T("Ouvrir", "Open", "Öffnen")} ${c.handle ? T("son Instagram", "their Instagram", "Instagram") : T("son site", "their website", "Website")}">${ic("sortie", 20)}</a>` : "")}<h1>${esc(c.nom)}</h1>
    ${r.length ? cartes(r, { nom: false, lien }) : `<div class="rien">${vide(c)}</div>`}
    <div class="actes bas"><button data-a="relirecreateur" data-v="${esc(c.id)}">${ic("tour", 18)}<span>${T("Relire", "Refresh", "Neu lesen")}</span></button><button data-a="retirer" data-v="${esc(c.id)}">${ic("corbeille", 18)}<span>${T("Retirer", "Remove", "Entfernen")}</span></button></div><div class="pied"></div>${dock("decouvrir")}`;
}
// La liste dans Réglages : voir, ajouter, retirer.
export const listeCreateurs = () => `<div class="titre"><h3>${T("Tes créateurs", "Your creators", "Deine Creators")}</h3></div>${E.liste.map((c) => { const n = c.recettes.length; return `<div class="ligne qui"><a href="#/createur/${encodeURIComponent(c.id)}">${portrait(c)}<span><b>${esc(c.nom)}</b><i>${n ? `${n} ${n > 1 ? T("recettes", "recipes", "Rezepte") : T("recette", "recipe", "Rezept")}` : c.erreur ? T("Lecture impossible", "Can’t read", "Nicht lesbar") : c.vu ? T("Aucune recette lue", "No recipe read", "Kein Rezept gelesen") : T("Pas encore lu", "Not read yet", "Noch nicht gelesen")}</i></span></a><button class="rond" data-a="retirer" data-v="${esc(c.id)}" aria-label="${T("Retirer", "Remove", "Entfernen")} ${esc(c.nom)}">${ic("corbeille", 20)}</button></div>`; }).join("")}<a class="ligne plus-c" href="#/suivre">${ic("plus", 22)}${T("Ajouter un créateur", "Add a creator", "Creator hinzufügen")}</a>`;
export const vueSuivre = () => `${enTete(croix(S.retour, T("Revenir", "Back", "Zurück")), T("Nouveau créateur", "New creator", "Neuer Creator"))}${formulaire()}`;
