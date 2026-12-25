// Créateurs : tu suis quelqu'un avec son lien Instagram, ses recettes arrivent dans Découvrir.
// La liste est commune à la famille (docs, household/recettes_createurs) ; chaque téléphone lit les recettes lui-même.
import { $, esc, ic, S, carnet, assiette, image, rangerImage, jeterImages, dire, aller, doublon, enTete, croix, dock, famillelien, large } from "./noyau.js";
import { blank } from "./recette.js";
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
const pluriel = (n) => (n ? `${n} recette${n > 1 ? "s" : ""}` : "");
const portrait = (c) => (c.portrait ? `<span class="as bord"><img src="${esc(c.portrait)}" alt=""></span>` : `<span class="as sans">${ic("toque", 40)}</span>`);
// Un couvert : le portrait, et ses trois derniers plats servis à côté. Un créateur sur deux est en miroir.
const COUVERT = [[96, 104, 154, 0], [262, 84, 146, -6], [338, 190, 104, 10], [222, 208, 92, -12]];
function couvert(c, i) {
  const k = large() / 390, l = recettesDe(c).filter((x) => image(x)).slice(0, 3), mir = i % 2;
  const pose = ([x, y, d, a]) => `left:${(((mir ? 390 - x : x) - d / 2) * k).toFixed(1)}px;top:${((y - d / 2) * k).toFixed(1)}px;width:${(d * k).toFixed(1)}px;height:${(d * k).toFixed(1)}px;--a:${mir ? -a : a}deg`;
  const [x, y, d] = COUVERT[0], cx = (mir ? 390 - x : x) * k, cy = y * k, r = (d / 2 + 17) * k, t = Math.min(16 * k, 18);
  return `<a class="couvert" href="#/createur/${encodeURIComponent(c.id)}" style="height:${(276 * k).toFixed(0)}px" aria-label="${esc(c.nom)}, ${pluriel(c.recettes.length) || "aucune recette"}">
    ${l.map((p, j) => `<span class="plat" style="${pose(COUVERT[j + 1])}">${assiette(p)}</span>`).join("")}<span class="plat qui" style="${pose(COUVERT[0])}">${portrait(c)}</span>
    <svg class="noms" width="${large()}" height="${(276 * k).toFixed(0)}" aria-hidden="true"><path id="q${i}" d="M${(cx - r).toFixed(1)} ${cy.toFixed(1)}A${r.toFixed(1)} ${r.toFixed(1)} 0 0 0 ${(cx + r).toFixed(1)} ${cy.toFixed(1)}"/><text font-size="${t}"><textPath href="#q${i}" startOffset="50%">${esc(c.nom)}<tspan class="or" dx="7">${pluriel(c.recettes.length)}</tspan></textPath></text></svg></a>`;
}
const PREMIERS = [["healthyfood_creation", "Lucie", "plats sains"], ["megalowfood", "Ella", "cuisine à IG bas"]];
const NOMS = { profil: "Profil", publications: "Publications", site: "Site" };
function formulaire() {
  if (A.etat === "lecture") return `<div class="grande lit"><span class="as sans tourneur">${ic("toque", 44)}</span></div><section class="fiche"><h2 class="nom" role="status">Je cherche ses recettes…</h2></section>`;
  if (A.etat === "echec") return `<section class="fiche saisie"><h2 class="nom">${esc(A.erreur)}</h2>${A.checks.map((c) => `<p class="verif ${c.ok ? "oui" : "non"}"><b>${ic(c.ok ? "ok" : "x", 20)}${NOMS[c.id] || esc(c.id)}</b><span>${esc(c.note)}</span></p>`).join("")}
    <form id="suivresite"><label class="champ">Son site de recettes<input id="sonsite" inputmode="url" autocomplete="off" placeholder="exemple.fr" value="${esc(A.site)}"></label><button class="go">Réessayer</button></form><button class="texte" data-a="recommencer">Un autre créateur</button></section>`;
  const reste = PREMIERS.filter(([h]) => !createur(h));
  return `<section class="fiche saisie"><h2 class="nom">Colle son lien Instagram</h2><form id="suivreform"><input id="profil" class="long" inputmode="url" autocomplete="off" autocapitalize="off" spellcheck="false" value="${esc(A.lien)}" placeholder="instagram.com/…" aria-label="Lien Instagram du créateur"><button class="go">Trouver ses recettes</button></form>
    <p class="aide">Un Reel, un @nom ou son site marchent aussi.</p>
    ${reste.length ? `<div class="titre"><h3>Pour commencer</h3></div>${reste.map(([h, n, q]) => `<button class="ligne" data-a="suivre" data-v="@${h}">${ic("plus", 20)}<span><b>${n}</b>, ${q}</span></button>`).join("")}` : ""}</section>`;
}
export function vueCreateurs() {
  const l = E.liste;
  return `${enTete(famillelien, "", l.length ? `<a class="rond" href="#/suivre" aria-label="Ajouter un créateur">${ic("plus")}</a>` : "")}<h1>Créateurs</h1>
    ${l.length ? `<div class="couverts">${l.map(couvert).join("")}</div><p class="pied"><a class="ajout" href="#/suivre">${ic("plus", 20)}Ajouter un créateur</a></p>` : formulaire()}${dock("createurs")}`;
}
export const vueSuivre = () => `${enTete(croix("#/createurs", "Revenir aux créateurs"), "Nouveau créateur")}${formulaire()}`;
export function vueCreateur(c, table) {
  const l = recettesDe(c), ig = c.handle ? "https://www.instagram.com/" + c.handle + "/" : c.site;
  return `${enTete(croix("#/createurs", "Revenir aux créateurs"), "", `<a class="rond" href="${esc(ig)}" target="_blank" rel="noreferrer" aria-label="Ouvrir ${c.handle ? "son Instagram" : "son site"}">${ic("sortie", 20)}</a>`)}
    <div class="tete"><span class="plat qui">${portrait(c)}</span><div><h1>${esc(c.nom)}</h1><p class="src">${esc(c.handle ? "@" + c.handle : c.site.replace(/^https?:\/\/(www\.)?/, ""))}</p></div></div>
    ${l.length ? table(l, { lien: (r) => { const d = deja(r); return d ? "#/recette/" + encodeURIComponent(d.id) : "#/idee/" + encodeURIComponent(r.id); } }) : `<div class="rien"><p>${c.vu ? "Pas de recette dans ses dernières publications." : "Ses recettes arrivent…"}</p></div>`}
    <div class="actes bas"><button data-a="relirecreateur" data-v="${esc(c.id)}">${ic("tour", 18)}<span>Relire</span></button><button data-a="retirer" data-v="${esc(c.id)}">${ic("corbeille", 18)}<span>Ne plus suivre</span></button></div>`;
}
