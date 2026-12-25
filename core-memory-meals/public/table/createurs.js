// Créateurs : tu suis quelqu'un avec son lien Instagram, ses recettes arrivent dans Découvrir.
// La liste est commune à la famille (docs, household/recettes_createurs) ; chaque téléphone lit les recettes lui-même.
import { $, esc, ic, S, carnet, aimes, image, rangerImage, jeterImages, dire, aller, doublon, enTete, croix, dock, famillelien } from "./noyau.js";
import { blank, mots } from "./recette.js";
import { cloudCreateur, session, docs, smallPhoto } from "./nuage.js";

const CLE = "mijote.createurs.v1", JOUR = 12 * 3600_000, MAX = 48;
const lire = () => { try { const x = JSON.parse(localStorage.getItem(CLE)); return Array.isArray(x?.liste) ? x : null; } catch { return null; } };
let E = lire() || { liste: [], supprimes: {} };
export const createurs = () => E.liste;
export const createur = (id) => E.liste.find((c) => c.id === id);
function noter(liste, supprimes = E.supprimes) {
  E = { liste, supprimes };
  try { localStorage.setItem(CLE, JSON.stringify(E)); return true; } catch { dire("Plus de place sur ce téléphone."); return false; }
}

// Une recette de créateur, présentée comme une assiette. `code` sert à montrer la vidéo dans l'app.
const versIdee = (c, r) => ({ ...blank(), id: c.id + "~" + r.id, title: r.titre, url: r.lien, photo: r.photo, date: r.date, createur: c.id, insta: r.src === "instagram" ? r.id : "",
  source: r.src === "instagram" ? `${c.nom} · Instagram` : `${c.nom} · ${c.site.replace(/^https?:\/\/(www\.)?/, "")}` });
export const recettesDe = (c) => c.recettes.map((r) => versIdee(c, r));
// Toutes les nouveautés, une par créateur à tour de rôle, pour que personne ne prenne toute la place.
export function nouveautes(filtre = "") {
  const l = E.liste.filter((c) => !filtre || c.id === filtre).map(recettesDe), out = [];
  for (let i = 0; i < MAX; i++) for (const x of l) if (x[i]) out.push(x[i]);
  return out;
}
// Suggestions : pas encore gardées, proches de ce que tu gardes ou aimes, récentes, un créateur à la fois. Elles changent chaque jour.
export function suggestions(n = 5) {
  const gouts = new Map(), jour = Math.floor(Date.now() / 864e5), t = Date.now();
  for (const r of [...carnet, ...aimes]) for (const m of new Set(mots(r.title))) gouts.set(m, (gouts.get(m) || 0) + (r.favorite || r.aime ? 2 : 1));
  const tirage = (s) => { let h = jour; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return (h % 1000) / 1000; };
  const note = (x) => Math.min(4, [...new Set(mots(x.title))].reduce((s, m) => s + (gouts.get(m) || 0), 0)) + (x.date ? Math.max(0, 2 - (t - x.date) / (45 * 864e5)) : 0) + tirage(x.id) * 1.5 + (image(x) ? 2 : 0);
  const l = E.liste.map((c) => recettesDe(c).filter((x) => !deja(x) && !aimes.some((a) => a.id === x.id)).map((x) => [note(x), x]).sort((a, b) => b[0] - a[0]).map((x) => x[1])).filter((x) => x.length).sort((a, b) => tirage(a[0].createur) - tirage(b[0].createur)), out = [];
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
    neuves.push({ id: r.id, titre: r.titre, lien: r.lien, date: r.date || 0, src: r.src, photo: photo || (/^https:/.test(r.photo) ? r.photo : "") });
    vues.delete(r.id);
  }
  // Les anciennes restent : plus tu suis longtemps, plus il y a de choix.
  const tout = [...neuves, ...vues.values()].sort((a, b) => b.date - a.date);
  jeterImages(tout.slice(MAX).map((r) => `c:${id}:${r.id}`));
  let portrait = avant?.portrait || "";
  if (/^data:image\//.test(d.portrait || "")) { try { portrait = await smallPhoto(d.portrait, 220, 0.82); } catch { /* on garde l'ancien */ } }
  return { id, nom: d.nom || avant?.nom || id, handle: d.handle || avant?.handle || "", site: d.site || avant?.site || "", portrait, cree: avant?.cree || Date.now(), maj: Date.now(), vu: Date.now(), recettes: tout.slice(0, MAX) };
}
const partage = (c) => { const { recettes, vu, ...d } = c; return { coll: "recettes_createurs", id: c.id, data: d }; };
const envoyer = async (l) => { try { if (l.length && (await session())) await docs.ecrire(l); } catch { /* prochaine fois */ } };

// ---------- Suivre, relire, retirer ----------
let A = { etat: "saisie", lien: "", site: "", erreur: "", checks: [], handle: "" }, tour = 0;
export const nouveau = () => { if (A.etat !== "lecture") A = { etat: "saisie", lien: "", site: "", erreur: "", checks: [], handle: "" }; };
export async function suivre(lien, site = "") {
  lien = String(lien || "").trim();
  if (!lien && !site) return dire("Colle le lien de son profil Instagram.");
  const moi = ++tour; Object.assign(A, { etat: "lecture", lien, site, erreur: "", checks: [] }); S.rendu();
  try {
    const d = await cloudCreateur({ lien, site }), id = (d.handle || d.site.replace(/^https?:\/\/(www\.)?/, "")).toLowerCase(), avant = createur(id);
    const c = await ranger(id, d, avant);
    if (moi !== tour) return;
    const { [id]: _, ...reste } = E.supprimes;
    if (!noter([c, ...E.liste.filter((x) => x.id !== id)], reste)) return;
    A.etat = "saisie"; nouveau(); envoyer([partage(c)]);
    aller("#/createur/" + encodeURIComponent(id));
  } catch (e) {
    if (moi !== tour) return;
    Object.assign(A, { etat: "echec", erreur: e.message, checks: e.checks || [], handle: e.handle || "" }); S.rendu();
  }
}
async function relire(c) {
  const d = await cloudCreateur({ lien: c.handle ? "@" + c.handle : c.site, site: c.handle ? c.site : "" });
  const n = await ranger(c.id, d, c); if (createur(c.id)) noter(E.liste.map((x) => (x.id === c.id ? n : x)));
}
let enCours = false;
export async function relireAnciens() { // deux fois par jour, sans rien demander
  if (enCours || !navigator.onLine || document.hidden || !(await session().catch(() => null))) return;
  enCours = true;
  try { for (const c of [...E.liste]) if (Date.now() - (c.vu || 0) > JOUR) { try { await relire(c); dispatchEvent(new Event("carnet")); } catch { noter(E.liste.map((x) => (x.id === c.id ? { ...x, vu: Date.now() - JOUR + 3600_000 } : x))); } } } finally { enCours = false; }
}
export async function synchroniserCreateurs() {
  try {
    if (!navigator.onLine || !(await session())) return;
    const la = new Map((await docs.lire("recettes_createurs")).map((d) => [d.id, d.data])); let l = [...E.liste], change = false; const supprimes = { ...E.supprimes };
    for (const [id, d] of la) {
      const ici = l.find((c) => c.id === id);
      if (d.supprime) { if (ici && ici.cree <= d.maj) { l = l.filter((c) => c !== ici); change = true; } delete supprimes[id]; continue; }
      if (supprimes[id] || ici || !d.nom) continue;
      l.push({ ...d, id, site: d.site || "", handle: d.handle || "", recettes: [], vu: 0 }); change = true;
    }
    const morts = Object.entries(supprimes).filter(([id]) => la.has(id));
    await envoyer([...l.filter((c) => !la.has(c.id) || la.get(c.id).supprime).map(partage), ...morts.map(([id, maj]) => ({ coll: "recettes_createurs", id, data: { supprime: true, maj } }))]);
    if (change || morts.length) noter(l, {});
    if (change) dispatchEvent(new Event("carnet"));
  } catch { /* hors ligne */ }
}
export const actionsCreateurs = {
  suivre(v) { suivre(v || $("#profil")?.value, $("#sonsite")?.value); },
  resuivre() { suivre(A.lien, $("#sonsite")?.value); },
  recommencer() { A.etat = "saisie"; nouveau(); S.rendu(); },
  async relirecreateur(id, b) { b.disabled = true; b.lastChild.textContent = "Lecture…"; try { await relire(createur(id)); dire("Recettes à jour."); } catch (e) { dire(e.message); } S.rendu(); },
  retirer(id) {
    const c = createur(id); if (!c || !confirm(`Ne plus suivre ${c.nom} ? Les recettes déjà sur ta table restent.`)) return;
    jeterImages(c.recettes.map((r) => `c:${id}:${r.id}`)); const t = Date.now();
    noter(E.liste.filter((x) => x.id !== id), { ...E.supprimes, [id]: t }); envoyer([{ coll: "recettes_createurs", id, data: { supprime: true, maj: t } }]);
    aller("#/createurs"); dire(`${c.nom} est retiré.`);
  },
};

// ---------- Écrans ----------
const portrait = (c) => { const p = c.portrait || c.recettes.map(image).find(Boolean); return `<span class="ph">${p ? `<img src="${esc(p)}" alt="">` : ic("toque", 30)}</span>`; }; // sans portrait : son dernier plat
const PREMIERS = [["healthyfood_creation", "Lucie", "plats sains"], ["megalowfood", "Ella", "cuisine à IG bas"]];
// Les créateurs Instagram des recettes déjà dans ton carnet, le plus présent d'abord.
function connus() {
  const m = new Map();
  for (const r of carnet) {
    if (!/instagram\.com/i.test(r.url + r.video)) continue;
    const h = String(r.source).match(/@([a-z0-9._]{3,30})/i)?.[1].replace(/\.+$/, "").toLowerCase(); if (!h || createur(h)) continue;
    const nom = String(r.source).match(/^(?:Instagram\s*·\s*)?([^:@\n]{2,40}?)\s+sur Instagram/)?.[1] || "@" + h;
    m.set(h, [h, nom, (m.get(h)?.[2] || 0) + 1]);
  }
  return [...m.values()].sort((a, b) => b[2] - a[2]).slice(0, 3).map(([h, nom, n]) => [h, nom, n > 1 ? n + " recettes dans ton carnet" : "déjà dans ton carnet"]);
}
const NOMS = { profil: "Profil", publications: "Publications", site: "Site" };
function formulaire() {
  if (A.etat === "lecture") return `<div class="lit">${ic("tour", 44)}</div><section class="fiche"><h2 class="nom" role="status">Je cherche ses recettes…</h2></section>`;
  if (A.etat === "echec") return `<section class="fiche saisie"><h2 class="nom">${esc(A.erreur)}</h2>${A.checks.map((c) => `<p class="verif ${c.ok ? "oui" : "non"}"><b>${ic(c.ok ? "ok" : "x", 20)}${NOMS[c.id] || esc(c.id)}</b><span>${esc(c.note)}</span></p>`).join("")}
    <form id="suivresite"><label class="champ">Son site de recettes<input id="sonsite" inputmode="url" autocomplete="off" placeholder="exemple.fr" value="${esc(A.site)}"></label><button class="go">Réessayer</button></form><button class="texte" data-a="recommencer">Un autre créateur</button></section>`;
  const la = connus(), reste = [...la, ...PREMIERS.filter(([h]) => !createur(h) && !la.some((x) => x[0] === h))];
  return `<section class="fiche saisie"><h2 class="nom">Colle son lien Instagram</h2><form id="suivreform"><input id="profil" class="long" inputmode="url" autocomplete="off" autocapitalize="off" spellcheck="false" value="${esc(A.lien)}" placeholder="instagram.com/…" aria-label="Lien Instagram du créateur"><button class="go">Trouver ses recettes</button></form>
    <p class="aide">Un Reel, un @nom ou son site marchent aussi.</p>
    ${reste.length ? `<div class="titre"><h3>Pour commencer</h3></div>${reste.map(([h, n, q]) => `<button class="ligne" data-a="suivre" data-v="@${h}">${ic("plus", 20)}<span><b>${esc(n)}</b>, ${esc(q)}</span></button>`).join("")}` : ""}</section>`;
}
// Tes créateurs en haut, leurs recettes dessous, et rien d'autre. Toucher un visage ne montre que ses recettes.
const plusLien = `<button class="rond ajout" data-a="ajouterlien" aria-label="Coller le lien d’une recette">${ic("plus", 26)}</button>`;
export function vueCreateurs(cartes, c) {
  const l = E.liste; if (!l.length) return `${enTete(famillelien, "", plusLien)}<h1>Pour toi</h1>${formulaire()}${dock("createurs")}`;
  const tout = c ? recettesDe(c) : nouveautes(), toi = c || tout.length < 6 ? [] : suggestions(), r = toi.length === 5 ? tout.filter((x) => !toi.some((y) => y.id === x.id)) : tout, ig = c && (c.handle ? "https://www.instagram.com/" + c.handle + "/" : c.site);
  const lien = (x) => { const d = deja(x); return d ? "#/recette/" + encodeURIComponent(d.id) : "#/idee/" + encodeURIComponent(x.id); };
  const tete = (h, on, img, nom, x = "") => `<a href="${h}" ${on ? 'aria-current="true"' : ""} ${x}>${img}<b>${esc(nom)}</b></a>`;
  return `${enTete(famillelien, "", c ? `<a class="rond" href="${esc(ig)}" target="_blank" rel="noreferrer" aria-label="Ouvrir ${c.handle ? "son Instagram" : "son site"}">${ic("sortie", 20)}</a>${plusLien}` : plusLien)}<h1>Pour toi</h1>
    <nav class="visages" data-rang="v" aria-label="Tes créateurs">${l.length > 1 ? tete("#/createurs", !c, `<span class="ph">${ic("toque", 28)}</span>`, "Tous") : ""}${l.map((x) => tete(x === c && l.length === 1 ? "#/createurs" : "#/createur/" + encodeURIComponent(x.id), x === c, portrait(x), x.nom)).join("")}${tete("#/suivre", false, `<span class="ph plus">${ic("plus", 26)}</span>`, "Ajouter")}</nav>
    ${toi.length === 5 ? `<h2 class="sect">Suggestions du jour</h2>${cartes(toi, { une: true, lien })}<h2 class="sect">Toutes leurs recettes</h2>` : ""}
    ${r.length ? cartes(r, { nom: !c, lien }) : `<div class="rien"><p>${(c ? [c] : l).some((x) => x.vu) ? "Pas de recette dans les dernières publications." : "Les recettes arrivent…"}</p></div>`}
    ${c ? `<div class="actes bas"><button data-a="relirecreateur" data-v="${esc(c.id)}">${ic("tour", 18)}<span>Relire</span></button><button data-a="retirer" data-v="${esc(c.id)}">${ic("corbeille", 18)}<span>Ne plus suivre</span></button></div>` : ""}<div class="pied"></div>${dock("createurs")}`;
}
export const vueSuivre = () => `${enTete(croix("#/createurs", "Revenir à Pour toi"), "Nouveau créateur")}${formulaire()}`;
