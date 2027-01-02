// Cœur de l'app : carnet local, photos, partage en famille, outils d'affichage.
import { dater, maintenant } from "./heure.js";
import { samples } from "../samples.js";
import { validRecipe, normalize, blank } from "./recette.js";
import { session, docs, categories, guessCategory } from "./nuage.js";
import { T, langueUI, message } from "./textes.js";

export const $ = (s, el = document) => el.querySelector(s);
export const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const TRAITS = {
  legume: '<path d="M14 10c-3-3-6 0-8 4l-3 7 7-3c4-2 7-5 4-8zM14 10l3-3M15 3c0 3 1 4 2 4s3 1 4 2M9 12l2 2"/>', fruit: '<path d="M12 8c-2-2-8-1-8 5 0 5 4 9 6 8q2-1 4 0c2 1 6-3 6-8 0-6-6-7-8-5zM12 8q0-4 3-5"/>',
  viande: '<path d="M13 4c4-3 9 2 7 6-2 5-7 6-10 5l-3 3a2.500 2.500 0 1 1-3-1 2.500 2.500 0 1 1 1-3l3-3c-1-2 1-5 5-7z"/>', poisson: '<path d="M2 12c4-7 11-7 15-1l5-4v10l-5-4c-4 6-11 6-15-1zM7 11v1"/>',
  frais: '<path d="M8 2h8v4l2 4v11H6V10l2-4zM8 6h8M6 14h12"/>', epicerie: '<path d="M7 3h10v4H7zM6 7h12v14H6zM6 12h12v5H6z"/>', feculent: '<path d="M12 22V8M12 8q-3-2 0-6 3 4 0 6zM12 13q-5 0-5-5 5 0 5 5zM12 13q5 0 5-5-5 0-5 5zM12 18q-5 0-5-5 5 0 5 5zM12 18q5 0 5-5-5 0-5 5z"/>',
  pain: '<path d="M4 9a4 4 0 0 1 4-4h8a4 4 0 0 1 2 7.500V20H6v-7.500A4 4 0 0 1 4 9zM10 9v3m4-3v3"/>', surgele: '<path d="M12 2v20M3.500 7l17 10M20.500 7l-17 10M9 3.500l3 3 3-3M9 20.500l3-3 3 3"/>', boisson: '<path d="M10 2h4v5l2 4v11H8V11l2-4zM8 14h8"/>',
  menage: '<path d="M9 3h7l2 3h-6v4M9 3v7h3M8 10h6l2 5v6H6v-6zM20 6h1"/>', panier: '<path d="M3 9h18l-2 11H5zM8 9l3-6m5 6-3-6M9 13v3m6-3v3"/>', placard: '<path d="M4 3h16v18H4zM12 3v18M9 11v2m6-2v2"/>', ticket: '<path d="M5 2h14v20l-2.500-2-2 2-2.500-2-2.500 2-2-2L5 22zM9 7h6m-6 4h6m-6 4h3"/>',
  couteau: '<path d="M3 21 14 10M14 10l-2-2 9-6q1 7-5 10zM5 15l4 4"/>', flamme: '<path d="M12 22c-5 0-7-3-7-7 0-5 5-6 5-13 5 3 9 8 9 13 0 4-2 7-7 7zM12 22c-3 0-3-4 0-7 3 3 3 7 0 7z"/>', goutte: '<path d="M12 2c5 6 7 9 7 13a7 7 0 0 1-14 0c0-4 2-7 7-13z"/>', sel: '<path d="M8 8h8l2 14H6zM8 8q0-6 4-6t4 6M11 5h.100M13 5h.100"/>', piment: '<path d="M17 7c2 7-4 14-14 14 7-3 8-7 9-12 1-3 4-4 5-2zM16 6q0-3 3-4"/>', fouet: '<path d="M3 21l7-7M10 14c-2-5 3-12 10-11 1 7-6 12-10 11zM10 14c1-4 5-8 10-11"/>',
  famille: '<circle cx="8" cy="7" r="3.500"/><circle cx="17" cy="10" r="2.500"/><path d="M2 21c0-9 12-9 12 0M14 21c0-3 .500-5 3-5s5 1 5 5"/>',
  mic: '<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10v1a7 7 0 0 0 14 0v-1M12 18v4"/>',
  lien: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.700 1.700M14 11a5 5 0 0 0-7.500-.5l-3 3a5 5 0 0 0 7 7l1.700-1.700"/>',
  boussole: '<circle cx="12" cy="12" r="10"/><path d="m16 8-2 6-6 2 2-6z"/>',
  coeur: '<path d="M19 14c1.500-1.500 3-3.200 3-5.500A5.500 5.500 0 0 0 16.500 3c-1.800 0-3 .5-4.500 2-1.500-1.500-2.700-2-4.500-2A5.500 5.500 0 0 0 2 8.500c0 2.300 1.500 4 3 5.500l7 7z"/>',
  thermo: '<path d="M14 14.500V5a2 2 0 0 0-4 0v9.500a4.500 4.500 0 1 0 4 0zM12 9v8"/>', vitesse: '<path d="M4 18a9 9 0 1 1 16 0M12 14l4-5"/><circle cx="12" cy="14" r="1.500"/>', gauche: '<path d="M4 12a8 8 0 1 0 3-6.200M7 2v4h4"/>',
  cloche: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4"/>', robot: '<path d="M7 3h10l-1 11H8zM17 6h3v5h-3.300M6 14h12v7H6zM10 17.500h4"/>', turbo: '<path d="M13 2 5 14h6l-1 8 9-12h-6z"/>',
  maison: '<path d="M3 10l9-7 9 7v11h-6v-8H9v8H3Z"/>', livre: '<path d="M12 6Q8 3 2 5v15q6-2 10 1 4-3 10-1V5q-6-2-10 1v15"/>', agenda: '<path d="M3 5h18v16H3ZM7 3v4m10-4v4M3 10h18"/>',
  frigo: '<path d="M5 3h14v18H5ZM5 11h14M8 7v1m0 6v2"/>', ecole: '<path d="M1 9l11-6 11 6-11 6ZM6 12v6q6 5 12 0v-6m4-8v8"/>', bol: '<path d="M2 11h20q-1 9-10 9T2 11M9 7Q6 5 9 2M15 7Q12 5 15 2"/>',
  fleche: '<path d="M20 12H4m7-7-7 7 7 7"/>', cadenas: '<path d="M5 11h14v10H5ZM8 11V7a4 4 0 0 1 8 0v4"/>', adapter: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>', minuterie: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2M9 2h6"/>',
  retour: '<path d="m15 18-6-6 6-6"/>', suite: '<path d="m9 18 6-6-6-6"/>',
  galerie: '<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="8.500" cy="9.500" r="1.500"/><path d="m21 16-5-5L6 20"/>', filtre: '<path d="M4 7h10m4 0h2M4 17h2m4 0h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>', bilan: '<path d="M5 20v-7m7 7V5m7 15v-10"/>',
  loupe: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.500-3.500"/>', x: '<path d="M18 6 6 18M6 6l12 12"/>',
  ok: '<path d="M20 6 9 17l-5-5"/>', plus: '<path d="M12 5v14M5 12h14"/>', moins: '<path d="M5 12h14"/>',
  trombone: '<path d="m21 11-9 9a6 6 0 0 1-8.500-8.500l9-9a4 4 0 0 1 5.700 5.700l-9 9a2 2 0 0 1-2.800-2.800l8.200-8.200"/>',
  lecture: '<path d="M7 4v16l13-8z" fill="currentColor"/>', pause: '<path d="M8 5v14M16 5v14" stroke-width="4"/>',
  photo: '<path d="M14.500 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3z"/><circle cx="12" cy="13" r="3"/>',
  sortie: '<path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
  crayon: '<path d="M17 3a2.800 2.800 0 0 1 4 4L7.500 20.500 2 22l1.500-5.500z"/>', corbeille: '<path d="M3 6h18M8 6V4h8v2M6 6l1 15h10l1-15"/>',
  couverts: '<path d="M4 3v6q3 4 6 0V3M7 3v18M19 21V3q-6 4-5 12h5"/>', video: '<rect x="2" y="6" width="14" height="12" rx="2"/><path d="m16 11 6-4v10l-6-4z"/>',
  assiette: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="5"/>',
  livres: '<path d="m16 6 4 14M12 6v14M8 8v12M4 4v16"/>',
  toque: '<path d="M17 21a1 1 0 0 0 1-1v-5.300c0-.5.300-.9.700-1.100a4 4 0 0 0-2.100-7.600 5 5 0 0 0-9.200 0 4 4 0 0 0-2.100 7.600c.4.200.7.600.7 1.100V20a1 1 0 0 0 1 1zM6 17h12"/>',
  tour: '<path d="M3 12a9 9 0 0 1 15.500-6.200L21 8M21 3v5h-5M21 12a9 9 0 0 1-15.500 6.200L3 16M3 21v-5h5"/>',
  combo: '<circle cx="8.500" cy="12" r="6.500"/><path d="M13 6.200a6.500 6.500 0 1 1 0 11.600"/>',
  reglages: '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
  change: '<path d="M4 8h13l-3-3M20 16H7l3 3"/>', dossier: '<path d="M3 7a2 2 0 0 1 2-2h4l2 3h8a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>', bas: '<path d="m6 9 6 6 6-6"/>',
  son: '<path d="M11 5 6 9H2v6h4l5 4zM16 9a4 4 0 0 1 0 6M19 6a8 8 0 0 1 0 12"/>', attente: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
};
export const ic = (n, t = 22) => `<svg class="ic" width="${t}" height="${t}" viewBox="0 0 24 24" aria-hidden="true">${TRAITS[n]}</svg>`;
export const lienSur = (s) => { try { const u = new URL(s); return /^https?:$/.test(u.protocol) ? u.href : ""; } catch { return ""; } };

// Le message se pose au-dessus des boutons du bas, quelle que soit leur hauteur : il n'en couvre jamais un.
export function placerMessage() { const b = $(".barre") || $(".dock"); $("#notice").style.bottom = b ? Math.min(innerHeight * 0.7, innerHeight - b.getBoundingClientRect().top + 12) + "px" : ""; }
let fin;
// `annuler` : un geste qui se défait. Le message reste alors plus longtemps, avec son bouton.
export function dire(t, annuler) {
  const el = $("#notice"); placerMessage(); el.textContent = message(t); el.classList.add("on");
  if (annuler) { const b = document.createElement("button"); b.textContent = T("Annuler", "Cancel", "Abbrechen"); b.onclick = () => { el.classList.remove("on"); annuler(); }; el.append(b); }
  clearTimeout(fin); fin = setTimeout(() => el.classList.remove("on"), annuler ? 7000 : 3200);
}
export const aller = (h) => { if (location.hash === h) dispatchEvent(new HashChangeEvent("hashchange")); else location.hash = h; };

// ---------- Photos : dans IndexedDB, pour ne pas remplir le stockage du navigateur ----------
export const PHOTOS = new Map();
let base;
const ouvrir = () => (base ||= new Promise((ok, ko) => {
  const r = indexedDB.open("core-memory-meals", 1);
  r.onupgradeneeded = () => { r.result.createObjectStore("photos"); r.result.createObjectStore("copies"); };
  r.onsuccess = () => ok(r.result); r.onerror = () => ko(r.error);
}));
export const magasin = async (nom, mode, fn) => {
  const db = await ouvrir();
  return new Promise((ok, ko) => { const t = db.transaction(nom, mode), q = fn(t.objectStore(nom)); t.oncomplete = () => ok(q?.result); t.onerror = t.onabort = () => ko(t.error); });
};
async function chargerPhotos() {
  try {
    const cles = await magasin("photos", "readonly", (s) => s.getAllKeys()), vals = await magasin("photos", "readonly", (s) => s.getAll());
    cles.forEach((k, i) => PHOTOS.set(k, vals[i]));
  } catch { /* navigation privée : les photos restent dans la fiche */ }
}
// ---------- Photos des étapes : `etapesPhotos` relie une étape à sa photo par son texte. Une étape modifiée ou déplacée ne montre jamais la photo d'une autre. ----------
export const cleEtape = (t) => { let h = 5381; for (const c of String(t).replace(/\s+/g, " ").trim()) h = (h * 33 ^ c.codePointAt(0)) >>> 0; return h.toString(36); };
export const imageEtape = (r, t) => image({ photo: r?.etapesPhotos?.[cleEtape(t)] });
export const illustree = (r) => (r?.steps || []).every((t) => imageEtape(r, t));
// La photo d'une étape, même dans un combo (elle vient alors du plat d'origine). « doc » : elle arrive de la famille.
function lienPhoto(r, e) {
  const o = r?.combo?.ordre?.[e], b = o && trouver(r.combo.plats[o.p]?.id), t = r?.steps?.[e];
  return (b && b.steps[o.e] === t ? b : r)?.etapesPhotos?.[cleEtape(t)] || "";
}
export const photoEtape = (r, e) => image({ photo: lienPhoto(r, e) });
// Étapes sans photo, ou qui répètent la photo d'une autre étape : { total, bonnes, vides, repetees }.
export function photosEtapes(r) {
  const vues = new Map(), vides = [], repetees = [], n = r?.steps?.length || 0;
  for (let e = 0; e < n; e++) {
    const brut = lienPhoto(r, e), p = image({ photo: brut }); if (brut === "doc") continue;
    if (!p) vides.push(e); else if (vues.has(p)) repetees.push(e); else vues.set(p, e);
  }
  return { total: n, bonnes: n - vides.length - repetees.length, vides, repetees };
}
export const relier = (steps, photos) => Object.fromEntries(steps.map((t, i) => [cleEtape(t), photos[i]]).filter(([, p]) => p));
// La même recette avec ses photos en clair, pour la copier, l'exporter ou la ranger ailleurs.
export function enClair(r) {
  const clair = (p) => (/^idb:/.test(p || "") && image({ photo: p })) || p;
  return { ...r, photo: clair(r.photo), ...(r.etapesPhotos && { etapesPhotos: Object.fromEntries(Object.entries(r.etapesPhotos).map(([k, p]) => [k, clair(p)])) }) };
}
// « Modifier » : une étape reformulée à la même place garde sa photo.
export function suivrePhotos(r, avant) {
  if (avant?.etapesPhotos && avant.steps.length === r.steps.length) r.steps.forEach((t, i) => { const k = cleEtape(t), p = avant.etapesPhotos[cleEtape(avant.steps[i])]; if (p && !r.etapesPhotos?.[k]) r.etapesPhotos = { ...r.etapesPhotos, [k]: p }; });
  return r;
}
const cleRangee = (id, k) => `e:${id}:${k}`;
export async function rangerEtapes(r, cle = cleRangee) {
  const l = Object.entries(r.etapesPhotos || {}).filter(([, p]) => /^data:image\//.test(p)); if (!l.length) return r;
  try {
    await magasin("photos", "readwrite", (s) => { for (const [k, p] of l) s.put(p, cle(r.id, k)); }); const y = { ...r.etapesPhotos };
    for (const [k, p] of l) { PHOTOS.set(cle(r.id, k), p); y[k] = "idb:" + cle(r.id, k); } return { ...r, etapesPhotos: y };
  } catch { return r; }
}
// Celles que la recette ne montre plus s'en vont.
const trierEtapes = (id, garde = {}) => { const l = new Set(Object.values(garde)); jeterImages([...PHOTOS.keys()].filter((k) => k.startsWith(`e:${id}:`) && !l.has("idb:" + k))); };
async function rangerPhoto(x) {
  const r = await rangerEtapes(x);
  if (!/^data:image\//.test(r.photo || "")) return r;
  try { await magasin("photos", "readwrite", (s) => s.put(r.photo, r.id)); PHOTOS.set(r.id, r.photo); return { ...r, photo: "idb:" + r.id }; }
  catch { return r; }
}
// Images des recettes de créateurs : même magasin, clé « c:créateur:recette ».
export async function rangerImage(cle, src) { await magasin("photos", "readwrite", (s) => s.put(src, cle)); PHOTOS.set(cle, src); return "idb:" + cle; }
export function jeterImages(cles) { if (!cles.length) return; cles.forEach((c) => PHOTOS.delete(c)); magasin("photos", "readwrite", (s) => { cles.forEach((c) => s.delete(c)); }).catch(() => {}); }
// Vidéos des étapes : dans le magasin « copies », jamais chargées en mémoire à l'ouverture. Les 12 dernières restent.
const FILM = "film:", MAX_FILMS = 12;
export const lireFilm = async (cle) => { try { return (await magasin("copies", "readonly", (s) => s.get(FILM + cle)))?.film || null; } catch { return null; } };
export async function rangerFilm(cle, film) {
  try {
    await magasin("copies", "readwrite", (s) => s.put({ film, t: Date.now() }, FILM + cle));
    const cles = (await magasin("copies", "readonly", (s) => s.getAllKeys())).filter((k) => String(k).startsWith(FILM)); if (cles.length <= MAX_FILMS) return;
    const ages = []; for (const k of cles) ages.push([k, (await magasin("copies", "readonly", (s) => s.get(k)))?.t || 0]);
    await magasin("copies", "readwrite", (s) => { ages.sort((a, b) => a[1] - b[1]).slice(0, cles.length - MAX_FILMS).forEach(([k]) => s.delete(k)); });
  } catch { /* plus de place : la vidéo sert cette fois, sans être gardée */ }
}
export const image = (r) => {
  const p = r?.photo || "";
  if (p.startsWith("idb:")) return PHOTOS.get(p.slice(4)) || "";
  if (/^\/assets\/[\w-]+\.jpg$/.test(p)) return "." + p;
  return /^data:image\/(?:jpeg|png|webp);base64,[\w+/=]+$/.test(p) ? p : lienSur(p);
};
// « 10 min » ne se coupe jamais en fin de ligne.
export const lie = (s) => esc(s).replace(/(\d) (?=(?:min|h|s|g|kg|ml|cl|dl|l|cs|cc|cm|°C|kcal|pers)\b)/g, "$1\u00a0");

// ---------- Volet du bas : un seul, partagé par toutes les pages ----------
export const volet = (html) => { const d = $("#volet"); d.innerHTML = html; if (!d.open) d.showModal(); };
export const fermer = () => { if ($("#volet").open) $("#volet").close(); if ($("#bulle").matches(":popover-open")) { $("#bulle").hidePopover(); fermeA = 0; } };
// Petite bulle, posée sous le bouton touché. Un second appui sur ce bouton la referme.
let dequi = "", fermeA = 0;
$("#bulle").addEventListener("beforetoggle", (e) => { if (e.newState === "closed") fermeA = performance.now(); });
// Toucher à côté ferme la bulle, sans ouvrir la recette qui est dessous.
document.addEventListener("click", (e) => { if (performance.now() - fermeA < 350 && !e.target.closest("#bulle,[data-a=ajouterlien],[aria-haspopup]")) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
export function bulle(b, html, classe = "") {
  const d = $("#bulle"); b ||= $(`[data-a="${dequi}"]`); // sans bouton : on change le contenu de la bulle ouverte
  const qui = b.dataset.a; if (dequi === qui && performance.now() - fermeA < 350) return void (dequi = ""); // le même appui vient de la fermer
  dequi = qui; d.className = classe; d.innerHTML = html; if (!d.matches(":popover-open")) d.showPopover();
  const r = b.getBoundingClientRect(), l = document.documentElement.clientWidth, w = d.offsetWidth, x = Math.max(12, Math.min(l - w - 12, r.left + r.width / 2 > l * 0.6 ? r.right - w : r.left));
  d.style.left = x + "px"; d.style.top = r.bottom + scrollY + 8 + "px"; d.style.setProperty("--x", r.left + r.width / 2 - x + "px");
}

// Une assiette : la photo recadrée en rond. `cadre` = centre et rayon de l'assiette dans la photo (0 à 1).
// Un combo montre une part de chacun de ses plats.
export function assiette(r, classe = "") {
  const p = r?.combo?.plats || [];
  if (p.length > 1) return `<span class="as duo ${classe}">${p.map((x, i) => `<span class="part" style="clip-path:inset(0 ${(100 - (i + 1) * 100 / p.length).toFixed(1)}% 0 ${(i * 100 / p.length + (i ? 0.7 : 0)).toFixed(1)}%)">${assiette({ ...(trouver(x.id) || x), combo: null })}</span>`).join("")}</span>`;
  const src = image(r), c = r?.cadre;
  if (!src) return `<span class="as sans ${classe}">${ic("couverts", 30)}</span>`;
  const st = c ? ` style="width:${(50 / c.r).toFixed(2)}%;transform:translate(${(-c.x * 100).toFixed(2)}%,${(-c.y * 100).toFixed(2)}%)"` : "";
  return `<span class="as ${c ? "cadre" : "bord"} ${classe}"><img src="${esc(src)}" alt="" decoding="async"${st}></span>`;
}

// La photo telle quelle, sans assiette : partout sauf sur Ma table. `h` = hauteur / largeur du cadre à remplir.
export function photo(r, h = 1, classe = "") {
  const src = image(r), c = r?.cadre;
  if (!src) return `<span class="ph sans ${classe}">${ic("couverts", 34)}</span>`;
  const st = c ? ` style="width:${(50 / c.r * Math.max(1, h)).toFixed(2)}%;transform:translate(${(-c.x * 100).toFixed(2)}%,${(-c.y * 100).toFixed(2)}%)"` : "";
  return `<span class="ph ${c ? "cadre" : ""} ${classe}"><img src="${esc(src)}" alt="" decoding="async"${st}></span>`;
}

// ---------- En-tête et barre d'onglets ----------
export const large = () => Math.min(document.documentElement.clientWidth, 560);
export const enTete = (g, m = "", d = "") => `<header class="haut">${g}<b class="mil">${m}</b><span class="dr">${d}</span></header>`;
// Un film se reconnaît à son triangle ; les autres liens gardent la flèche.
const estFilm = (u) => /(?:instagram\.com\/(?:[\w.]+\/)?(?:reels?|tv)|youtube\.com|youtu\.be|tiktok\.com)\//i.test(u);
export const boutonOrigine = (u) => (u ? `<a class="rond" href="${esc(u)}" target="_blank" rel="noreferrer" aria-label="${estFilm(u) ? T("Voir la vidéo", "Watch the video", "Video ansehen") : T("Ouvrir l’original", "Open the original", "Original öffnen")}">${ic(estFilm(u) ? "lecture" : "sortie", estFilm(u) ? 24 : 20)}</a>` : "");
// La vidéo lue dans l'app : adresse du lecteur d'Instagram ou de YouTube, sinon rien.
export function lecteur(r) {
  const u = lienSur(r?.video) || (estFilm(r?.url || "") ? lienSur(r.url) : ""), i = r?.insta || u.match(/instagram\.com\/(?:[\w.]+\/)?(?:p|reels?|tv)\/([\w-]+)/i)?.[1], y = u.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/))([\w-]{6,})/i)?.[1];
  return i ? `https://www.instagram.com/reel/${encodeURIComponent(i)}/embed/` : y ? `https://www.youtube-nocookie.com/embed/${encodeURIComponent(y)}?playsinline=1` : "";
}
export const famillelien = `<a class="retour" href="../../">${ic("retour", 20)}${T("Famille", "Family", "Familie")}</a>`;
export const importerlien = `<a class="rond" href="#/importer" aria-label="${T("Importer une recette", "Import a recipe", "Rezept importieren")}">${ic("lien")}</a>`;
export const reglageslien = `<a class="rond" href="#/reglages" aria-label="${T("Réglages", "Settings", "Einstellungen")}">${ic("reglages")}</a>`;
export const croix = (h, nom = T("Fermer", "Close", "Schließen")) => `<a class="rond" href="${h}" aria-label="${nom}">${ic("x")}</a>`;
// En-tête épuré : le titre de l'écran et ses outils. `retour` : une flèche ronde à la place.
const langueLien = () => `<a class="rond" href="#/reglages" aria-label="${T("Langue et réglages", "Language and settings", "Sprache und Einstellungen")}">${langueUI().toUpperCase()}</a>`;
export const hautA8 = (retour = "") => `<header class="haut a8${retour ? "" : " nu"}">${retour ? `<a class="rond" href="${esc(retour)}" aria-label="${T("Retour", "Back", "Zurück")}">${ic("fleche", 24)}</a>` : "<i></i>"}<span class="dr">${langueLien()}</span></header>`;
export const titreEcran = (t, outils = "") => `<header class="ecran"><h1>${t}</h1><span>${outils}${langueLien()}</span></header>`;
const ONGLETS = [["accueil", "livre", () => T("Mes recettes", "My recipes", "Meine Rezepte")], ["planning", "agenda", () => T("Planning", "Plan", "Plan")], ["", "plus", () => T("Ajouter", "Add", "Neu")], ["reserves", "frigo", () => T("Réserves", "Pantry", "Vorrat")], ["learning", "ecole", () => T("Apprendre", "Learning", "Lernen")]];
export const pastille = { reserves: () => 0 }; // ce qui attend ton accord, compté sur l’onglet
export const dock = (ici) => { const la = ici && ONGLETS.some(([v]) => v === ici) ? ici : "accueil"; return `<nav class="dock nav" aria-label="Navigation">${ONGLETS.map(([v, i, t]) => v ? `<a href="#/${v}" aria-label="${t()}${pastille[v]?.() ? `, ${pastille[v]()} ${T("à confirmer", "to confirm", "zu bestätigen")}` : ""}"${v === la ? ' aria-current="page"' : ""}>${ic(i, 26)}${pastille[v]?.() ? `<i class="pastille" aria-hidden="true">${pastille[v]()}</i>` : ""}</a>` : `<button data-a="ajouter" aria-label="${t()}">${ic(i, 28)}</button>`).join("")}</nav>`; };
// Recettes : toutes, favoris, cuisinées, Ma table, Découvrir, et Parler.
export const rayons = (ici, n = 0) => `<div class="rayons" data-rang="ray">${[["accueil", T("Toutes", "All", "Alle") + (n ? ` (${n})` : "")], ["favoris", ic("coeur", 22), T("Favoris", "Favourites", "Favoriten")], ["cuisinees", T("Cuisinées", "Cooked", "Gekocht")], ["decouvrir", T("Découvrir", "Discover", "Entdecken")], ["", T("Ma table", "My table", "Mein Tisch")]].map(([v, t, nom]) => `<a href="#/${v}"${nom ? ` aria-label="${nom}"` : ""}${v === ici ? ' aria-current="true"' : ""}>${t}</a>`).join("")}</div>`;

// ---------- Carnet ----------
const CLE = "mijote.carnet.v1", SYNC = "mijote.famille.v1";
export let carnet = [];
export let illisible = false;
export const S = { q: "", cat: "", fav: false, appareil: "", brouillon: null, liste: "#/accueil" };
// Le carnet est la Bibliothèque. Ma table n’en montre qu’une partie : tout, sauf ce qui porte `horsTable`.
export const surTable = () => carnet.filter((r) => !r.horsTable);
export const trouver = (id) => carnet.find((r) => r.id === id);
export const memoire = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
function ecrire(liste) {
  if (illisible) { dire(T("Restaure d’abord ta sauvegarde : le carnet de ce téléphone est illisible.", "Restore your backup first: the recipe book on this phone can’t be read.", "Stelle zuerst deine Sicherung wieder her: Das Rezeptbuch auf diesem Handy ist nicht lesbar.")); return false; }
  try { localStorage.setItem(CLE, JSON.stringify(liste)); carnet = liste; return true; }
  catch { dire(T("Plus de place sur ce téléphone. Exporte ton carnet, puis supprime des recettes.", "No space left on this phone. Export your recipe book, then delete some recipes.", "Kein Platz mehr auf diesem Handy. Exportiere dein Rezeptbuch und lösche dann Rezepte.")); return false; }
}
const parDate = (l) => [...l].sort((a, b) => (b.cree || 0) - (a.cree || 0));
export async function ouvrirCarnet() {
  await chargerPhotos();
  const brut = localStorage.getItem(CLE);
  if (brut === null) { carnet = []; return; }
  let l;
  try { l = JSON.parse(brut); if (!Array.isArray(l) || !l.every(validRecipe)) throw 0; }
  catch { illisible = true; return; }
  if (l.some((r) => !r.cree)) { // premier passage en V2
    try { await magasin("copies", "readwrite", (s) => s.put(brut, "avant-v2")); } catch { /* sans copie, rien n'est effacé */ }
    // Les 6 recettes d'exemple n'ont pas de créateur : on les retire, sauf si tu les as modifiées ou aimées.
    const pareil = (r) => { const s = samples.find((x) => x.id === r.id); return s && !r.favorite && r.title === s.title && r.ingredients.join() === s.ingredients.join() && r.steps.join() === s.steps.join(); };
    l = l.filter((r) => !pareil(r));
    const t = Date.now();
    l = await Promise.all(l.map((r, i) => rangerPhoto({ ...r, cree: r.cree || t - i * 1000, maj: r.maj || 1 })));
    carnet = l; ecrire(l);
  } else carnet = parDate(l);
}
export async function garder(r) {
  const utiles = r.etapesPhotos && Object.fromEntries(r.steps.map(cleEtape).filter((k) => r.etapesPhotos[k]).map((k) => [k, r.etapesPhotos[k]]));
  const neuf = await rangerPhoto({ ...r, ...(utiles && { etapesPhotos: utiles }), cree: r.cree || Date.now(), maj: dater(r.maj, trouver(r.id)?.maj) });
  // Une recette aimée dans Découvrir garde son cœur quand elle arrive dans le carnet.
  const aimee = !trouver(r.id) && aimes.find((x) => doublon(neuf, [x]));
  if (aimee) neuf.favorite = true;
  const l = trouver(r.id) ? carnet.map((x) => (x.id === r.id ? neuf : x)) : [neuf, ...carnet];
  if (!ecrire(l)) return null;
  trierEtapes(neuf.id, neuf.etapesPhotos);
  if (aimee) { noterAimes(aimes.filter((x) => x !== aimee)); pousserFavoris(); }
  pousser(neuf);
  return neuf;
}
export function poser(id, oui) {
  if (!ecrire(carnet.map((r) => (r.id === id ? { ...r, horsTable: !oui, maj: dater(r.maj) } : r)))) return false;
  pousser(trouver(id)); return true;
}
// Toute la table d'un coup : les recettes restent dans la Bibliothèque. Rend ce qui a bougé, pour pouvoir annuler.
export function poserTout(ids, oui) {
  const l = new Set(ids); if (!l.size || !ecrire(carnet.map((r) => (l.has(r.id) ? { ...r, horsTable: !oui, maj: dater(r.maj) } : r)))) return false;
  for (const id of l) if (trouver(id)) pousser(trouver(id)); return true;
}
export function aimer(id) {
  if (ecrire(carnet.map((r) => (r.id === id ? { ...r, favorite: !r.favorite } : r)))) pousserFavoris();
  return trouver(id)?.favorite;
}
// Cœur sur une recette pas encore dans le carnet : on garde sa carte (titre, lien, photo), pas son texte.
const AIMES = "mijote.aimes.v1";
export let aimes = memoire(AIMES, []);
if (!Array.isArray(aimes)) aimes = [];
function noterAimes(l) {
  try { localStorage.setItem(AIMES, JSON.stringify(l)); } catch { dire(T("Plus de place sur ce téléphone.", "No space left on this phone.", "Kein Platz mehr auf diesem Handy.")); return false; }
  const reste = new Set(l.map((x) => x.id)); jeterImages(aimes.filter((x) => !reste.has(x.id) && x.photo?.startsWith("idb:aime:")).map((x) => "aime:" + x.id));
  aimes = l; return true;
}
export async function aimerIdee(x) {
  if (aimes.some((a) => a.id === x.id)) { noterAimes(aimes.filter((a) => a.id !== x.id)); pousserFavoris(); return false; }
  const a = { aime: Date.now() }, src = image(x);
  for (const k of ["id", "title", "url", "photo", "cadre", "source", "total", "kcal", "proteines", "insta", "createur"]) if (x[k]) a[k] = x[k];
  if (src.startsWith("data:")) { try { a.photo = await rangerImage("aime:" + x.id, src); } catch { delete a.photo; } }
  if (!noterAimes([a, ...aimes])) return false;
  pousserFavoris(); return true;
}
export function supprimer(id) {
  const t = dater(trouver(id)?.maj);
  if (!ecrire(carnet.filter((r) => r.id !== id))) return false;
  PHOTOS.delete(id); magasin("photos", "readwrite", (s) => s.delete(id)).catch(() => {}); trierEtapes(id);
  effaces.add(id); noterSync({ supprimes: { ...memoire(SYNC, {}).supprimes, [id]: t } });
  synchroniser();
  return true;
}
// Suppression annulée : la recette revient telle quelle, ici et dans la famille.
export function remettre(r) {
  const { [r.id]: t, ...supprimes } = memoire(SYNC, {}).supprimes || {}; effaces.delete(r.id); noterSync({ supprimes });
  return garder({ ...r, maj: Math.max(r.maj || 0, t || 0) });
}
export const exporter = () => ({ format: "mijote", version: 1, recipes: carnet.map(enClair) });
export async function restaurer(l) {
  illisible = false;
  const t = Date.now();
  const prets = await Promise.all(l.map((r, i) => rangerPhoto({ ...r, cree: r.cree || t - i * 1000, maj: dater(trouver(r.id)?.maj) })));
  if (ecrire(parDate(prets))) { synchroniser(); return true; }
}

// ---------- Doublons ----------
export function cleLien(url) {
  const href = lienSur(url); if (!href) return "";
  const u = new URL(href);
  u.hash = ""; u.protocol = "https:"; u.hostname = u.hostname.replace(/^(www|m)\./, "");
  for (const k of [...u.searchParams.keys()]) if (/^(utm_|fbclid$|gclid$|igsh(id)?$|mc_[ce]id$|si$|_ga$)/i.test(k)) u.searchParams.delete(k);
  u.searchParams.sort();
  const ig = u.hostname === "instagram.com" && u.pathname.match(/^\/(?:[\w.]+\/)?(?:p|reels?|tv)\/([\w-]+)/);
  if (ig) u.pathname = "/p/" + ig[1];
  u.pathname = u.pathname.replace(/\/+$/, "") || "/";
  return u.href.replace(/\/(?=$|\?)/, "");
}
// Pour les doublons seulement : Instagram ajoute à chaque partage un paramètre au nom changeant. `cleLien` reste la clé des extraits et lectures gardés.
export const cleDoublon = (url) => cleLien(url).replace(/^(https:\/\/instagram\.com\/p\/[\w-]+)\?.*$/, "$1");
export const cleTitre = (s) => normalize(String(s || "")).replace(/[^a-z0-9]+/g, " ").trim();
export function doublon(r, l = carnet) {
  const urls = [r.url, r.video].map(cleDoublon).filter(Boolean), t = cleTitre(r.title);
  return l.find((o) => o.id !== r.id && ([o.url, o.video].map(cleDoublon).some((u) => u && urls.includes(u)) || (t && cleTitre(o.title) === t)));
}

// ---------- Partage en famille : table docs (household / recettes), favoris par personne ----------
export const famille = { etat: "local", a: 0 };
const enDoc = (p) => (/^(?:idb|data):/.test(p || "") ? "doc" : p);
const effaces = new Set(); // supprimées depuis l'ouverture : un envoi parti juste avant ne doit pas les faire revenir
const noterSync = (x) => localStorage.setItem(SYNC, JSON.stringify({ ...memoire(SYNC, {}), ...x }));
const nu = ({ favorite, ...r }) => ({ ...r, photo: enDoc(r.photo), ...(r.etapesPhotos && { etapesPhotos: Object.fromEntries(Object.entries(r.etapesPhotos).map(([k, p]) => [k, enDoc(p)])) }) });
async function pousser(r, verifier = false) {
  try {
    if (!(await session())) return;
    const p = image(r);
    if (p.startsWith("data:")) await docs.ecrire([{ coll: "recettes_photos", id: r.id, data: { src: p } }]);
    // Les photos d'étapes ont leur propre ligne. Une photo pas encore reçue ici : on n'écrit pas par-dessus celles de la famille.
    const e = Object.entries(r.etapesPhotos || {}), l = e.map(([k, p]) => [k, image({ photo: p })]).filter(([, p]) => p.startsWith("data:"));
    if (l.length && !e.some(([, p]) => p === "doc")) await docs.ecrire([{ coll: "recettes_etapes", id: r.id, data: { photos: Object.fromEntries(l) } }]);
    await docs.ecrire([{ coll: "recettes", id: r.id, data: nu(r) }]);
    if (effaces.has(r.id) && !trouver(r.id)) { noterSync({ supprimes: { ...memoire(SYNC, {}).supprimes, [r.id]: dater(r.maj) } }); synchroniser(); }
  } catch (e) { if(verifier) throw e; dispatchEvent(new Event("partage-local")); }
}
async function pousserFavoris(maj = dater(memoire(SYNC, {}).favoris)) {
  noterSync({ favoris: maj });
  try { const s = await session(); if (s) await docs.ecrire([{ coll: "recettes_favoris", id: s.id, data: { ids: carnet.filter((r) => r.favorite).map((r) => r.id), idees: aimes.map((x) => ({ ...x, photo: /^idb:/.test(x.photo || "") ? "" : x.photo })), maj } }]); } catch { /* idem */ }
}
// ---------- Cuisinées : ce que tu as terminé, compté par personne (docs, recettes_cuisinees) ----------
const FAITES = "mijote.cuisinees.v1";
const lireFaites = (x) => (x && typeof x === "object" && !Array.isArray(x) ? x : {});
let faites = lireFaites(memoire(FAITES, {})); // recette → { n: fois, t: dernière fois, maj }
export const fois = (id) => faites[id]?.n || 0;
function noterFaites(x) { faites = x; try { localStorage.setItem(FAITES, JSON.stringify(x)); } catch { /* reste en mémoire */ } }
const pousserFaites = async () => { try { const s = await session(); if (s) await docs.ecrire([{ coll: "recettes_cuisinees", id: s.id, data: { liste: faites } }]); } catch { /* renvoyé au prochain réveil */ } };
// « Terminé » : compte une fois de plus. Rend de quoi l'annuler.
export function cuisinee(ids) {
  const t = Date.now(), avant = ids.map((id) => [id, faites[id]]);
  noterFaites({ ...faites, ...Object.fromEntries(ids.map((id) => [id, { n: fois(id) + 1, t, maj: dater(faites[id]?.maj) }])) }); pousserFaites();
  return () => { noterFaites({ ...faites, ...Object.fromEntries(avant.map(([id, x]) => [id, { n: x?.n || 0, t: x?.t || 0, maj: dater(faites[id]?.maj) }])) }); pousserFaites(); };
}
export async function synchroniserFaites() { // recette par recette, la dernière modification gagne
  try {
    const s = navigator.onLine && (await session()); if (!s) return;
    const la = lireFaites((await docs.lire("recettes_cuisinees", s.id))[0]?.data?.liste), tout = { ...faites }; let ici = false;
    for (const [id, x] of Object.entries(la)) if (Number.isInteger(x?.n) && x.n >= 0 && (x.maj || 0) > (tout[id]?.maj || 0)) { tout[id] = x; ici = true; }
    if (ici) { noterFaites(tout); dispatchEvent(new Event("carnet")); }
    if (Object.entries(tout).some(([id, x]) => (x.maj || 0) > (la[id]?.maj || 0))) await pousserFaites();
  } catch { /* hors ligne */ }
}

let encours;
export function synchroniser() { return (encours ||= echanger().finally(() => { encours = null; })); }
async function echanger() {
  const s = await session().catch(() => null);
  if (!s) { famille.etat = "local"; return false; }
  if (!navigator.onLine || illisible) return false;
  const depart = carnet;
  try {
    const [loin, fav] = await Promise.all([docs.lire("recettes"), docs.lire("recettes_favoris", s.id)]);
    const supprimes = { ...memoire(SYNC, {}).supprimes }, regle = {}; // regle : suppressions que la famille connaît déjà
    const la = new Map(loin.map((d) => [d.id, d.data])), envoyer = [];
    let l = [...carnet], change = false; const muse = [];
    for (const [id, d] of la) {
      const ici = l.find((r) => r.id === id);
      if (d.supprime) { if (ici && (ici.maj || 0) <= d.maj) { l = l.filter((r) => r.id !== id); change = true; } if (supprimes[id]) regle[id] = supprimes[id]; continue; }
      if (supprimes[id]) continue;
      const r = { ...blank(), ...d, id, favorite: !!ici?.favorite };
      if (!validRecipe(r)) continue;
      if (!ici) {
        // La même recette existe déjà ici sous un autre numéro : on garde celle de la famille, avec ton cœur.
        const jumelle = l.find((x) => !la.has(x.id) && doublon(r, [x]));
        if (jumelle) { r.favorite = jumelle.favorite; l = l.filter((x) => x !== jumelle); }
        l.push(r); change = true; if (d.par === "Muse" && Date.now() - d.cree < 2 * 864e5) muse.push(r.title);
      } else if ((d.maj || 0) > (ici.maj || 0)) { l = l.map((x) => (x.id === id ? r : x)); change = true; }
    }
    for (const r of l) if ((!la.has(r.id) || (r.maj || 0) > (la.get(r.id).maj || 0)) && r.photo !== "doc") envoyer.push(r);
    // Photos des recettes de la famille
    const photos = l.filter((r) => r.photo === "doc");
    for (let i = 0; i < photos.length; i += 6) {
      for (const d of await docs.lireIds("recettes_photos", photos.slice(i, i + 6).map((r) => r.id))) {
        const r = await rangerPhoto({ ...l.find((x) => x.id === d.id), photo: d.data?.src || "" });
        l = l.map((x) => (x.id === d.id ? r : x)); change = true;
      }
    }
    const etapes = l.filter((r) => Object.values(r.etapesPhotos || {}).includes("doc"));
    for (let i = 0; i < etapes.length; i += 3) for (const d of await docs.lireIds("recettes_etapes", etapes.slice(i, i + 3).map((r) => r.id))) {
      const x = l.find((r) => r.id === d.id), r = await rangerEtapes({ ...x, etapesPhotos: Object.fromEntries(Object.entries(x.etapesPhotos).map(([k, p]) => [k, p === "doc" && /^data:image\//.test(d.data?.photos?.[k] || "") ? d.data.photos[k] : p])) });
      l = l.map((y) => (y.id === d.id ? r : y)); change = true;
    }
    if (carnet !== depart) return echanger(); // tu as modifié le carnet entre-temps : on recommence
    // Favoris : la dernière modification gagne, téléphone ou famille.
    const mien = fav[0]?.data, recu = !!mien && (mien.maj || 0) > (memoire(SYNC, {}).favoris || 0);
    if (recu) { l = l.map((r) => ({ ...r, favorite: mien.ids.includes(r.id) })); change = true; }
    const ecrit = !change || ecrire(parDate(l)), apres = carnet;
    if(!ecrit) throw Error("Carnet local indisponible");
    if (recu && ecrit) {
      if (Array.isArray(mien.idees)) noterAimes(mien.idees.filter((x) => x?.id && x.title && lienSur(x.url)).map((x) => ({ ...x, photo: x.photo || aimes.find((a) => a.id === x.id)?.photo || "" })));
      noterSync({ favoris: mien.maj });
    }
    for (const { id } of envoyer) if (trouver(id)) await pousser(trouver(id),true);
    // Suppressions relues maintenant : une annulée n'est pas envoyée, une nouvelle attend le tour suivant si elle arrive pendant l'envoi.
    const attente = () => Object.entries(memoire(SYNC, {}).supprimes || {});
    const morts = attente().filter(([id, maj]) => regle[id] !== maj && !trouver(id));
    if (morts.length) await docs.ecrire(morts.map(([id, maj]) => ({ coll: "recettes", id, data: { id, supprime: true, maj } })));
    const faits = { ...regle, ...Object.fromEntries(morts) };
    noterSync({ supprimes: Object.fromEntries(attente().filter(([id, maj]) => faits[id] !== maj && !trouver(id))) });
    // Tes cœurs plus récents que ceux en ligne, ou jamais envoyés, repartent avec leur date.
    const coeurs = memoire(SYNC, {}).favoris || 0;
    if (mien ? coeurs > (mien.maj || 0) : coeurs || aimes.length || carnet.some((r) => r.favorite)) await pousserFavoris(coeurs || maintenant());
    const encore = carnet !== apres || attente().length > 0; // changé pendant l'envoi : un tour de plus
    famille.etat = "partage"; famille.a = Date.now();
    if (change) dispatchEvent(new Event("carnet"));
    if (muse.length) dire(muse.length === 1 ? T(`Muse a ajouté « ${muse[0]} ».`, `Muse added “${muse[0]}”.`, `Muse hat „${muse[0]}“ hinzugefügt.`) : T(`Muse a ajouté ${muse.length} recettes.`, `Muse added ${muse.length} recipes.`, `Muse hat ${muse.length} Rezepte hinzugefügt.`));
    return encore ? echanger() : true;
  } catch { famille.etat = "attente"; return false; }
}

// ---------- Muse : dépôt public muse.json (inchangé) ----------
const MUSE = CLE + ".muse.v1";
export async function lireMuse() {
  if (!navigator.onLine || illisible || document.hidden) return;
  try {
    const rep = await fetch("./muse.json", { cache: "no-store", signal: AbortSignal.timeout(12000) });
    const flux = rep.ok ? await rep.json() : [];
    if (!Array.isArray(flux) || !flux.length) return;
    const vus = new Set(memoire(MUSE, [])); let n = 0;
    for (const x of flux) {
      if (!x || !/^[a-z0-9-]{1,100}$/.test(x.id || "") || vus.has("muse-" + x.id)) continue;
      const r = { ...blank(), id: "muse-" + x.id };
      for (const k of ["title", "source", "url", "photo", "prep", "cook", "notes", "category"]) if (typeof x[k] === "string") r[k] = x[k].trim();
      r.servings = String(x.servings ?? "");
      for (const k of ["ingredients", "steps", "equipment"]) r[k] = (Array.isArray(x[k]) ? x[k] : []).filter((s) => typeof s === "string" && s.trim()).map((s) => s.trim());
      if (!r.title || !r.ingredients.length || !r.steps.length || !validRecipe(r)) continue;
      vus.add(r.id);
      if (!categories.includes(r.category)) r.category = guessCategory(r);
      if (!doublon(r) && (await garder(r))) n++;
    }
    localStorage.setItem(MUSE, JSON.stringify([...vus]));
    if (n) { dire(n === 1 ? T("Muse a ajouté une recette.", "Muse added a recipe.", "Muse hat ein Rezept hinzugefügt.") : T(`Muse a ajouté ${n} recettes.`, `Muse added ${n} recipes.`, `Muse hat ${n} Rezepte hinzugefügt.`)); dispatchEvent(new Event("carnet")); }
  } catch { /* hors ligne */ }
}
