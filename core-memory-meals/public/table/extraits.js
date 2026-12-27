// En cuisine : l'extrait du Reel qui montre l'étape, en boucle et sans le son. Rien n'est créé : c'est la vidéo du créateur.
import { $, esc, ic, trouver, lienSur, cleLien, lireFilm, rangerFilm } from "./noyau.js";
import { cloudExtraits, docs, session } from "./nuage.js";

const CLE = "mijote.extraits.v1", COLL = "recettes_extraits", MAX = 60;
let E = {}; try { E = JSON.parse(localStorage.getItem(CLE)) || {}; } catch { E = {}; } // clé du lien → { m: [[début, fin] | null], h }
const films = new Map(), cours = new Set(), rates = new Map();
const noter = (k, x) => { E = Object.fromEntries([[k, x], ...Object.entries(E).filter(([y]) => y !== k)].slice(0, MAX)); try { localStorage.setItem(CLE, JSON.stringify(E)); } catch { /* reste en mémoire */ } };
// Une étape modifiée ne correspond plus à son passage : l'empreinte change et la vidéo est relue.
const empreinte = (l) => { let h = 5381; for (const c of l.join("\n")) h = (h * 33 ^ c.codePointAt(0)) >>> 0; return l.length + "-" + h.toString(36); };
const bons = (m, n) => Array.isArray(m) && m.length === n && m.every((p) => p === null || Array.isArray(p) && p.length === 2 && p[0] >= 0 && p[1] > p[0]);
const reel = (r) => [r?.video, r?.url].map(lienSur).find((u) => /instagram\.com\/(?:[\w.]+\/)?(?:p|reels?|tv)\//i.test(u)) || "";
// Dans un combo, l'étape vient d'un des plats : on retrouve sa recette et son numéro.
function origine(r, e) {
  const o = r.combo?.ordre?.[e]; if (!r.combo) return { r, i: e };
  const b = o && trouver(r.combo.plats[o.p]?.id); return b && b.steps[o.e] === r.steps[e] ? { r: b, i: o.e } : null;
}
export function extrait(r, e) {
  const o = origine(r, e), u = o && reel(o.r); if (!u) return null;
  const k = cleLien(u), x = E[k], su = x?.h === empreinte(o.r.steps);
  return { k, src: su && films.get(k) || "", p: su ? x.m[o.i] : null, lit: cours.has(k), erreur: rates.get(k) || "" };
}
// Pas d'extrait : la photo que le site montre à cette étape. Restée sur le site, donc absente hors ligne.
const absentes = new Set();
export function photoEtape(r, e) {
  const o = origine(r, e), l = o?.r.photos, u = l?.length === o?.r.steps.length ? lienSur(l?.[o.i]) : "";
  return u && !absentes.has(u) ? u : "";
}
addEventListener("error", (e) => { if (e.target.id !== "photoetape") return; absentes.add(e.target.getAttribute("src")); dispatchEvent(new Event("extraits")); }, true);
addEventListener("online", () => absentes.clear());
export const vuePhoto = (u) => `<div class="extrait"><img id="photoetape" src="${esc(u)}" alt="" referrerpolicy="no-referrer" decoding="async"></div>`;
async function preparerUn(r, force) {
  const u = reel(r), k = cleLien(u); if (!u || cours.has(k) || rates.has(k) && !force) return;
  const h = empreinte(r.steps); if (E[k]?.h === h && films.has(k)) return;
  cours.add(k); rates.delete(k); dispatchEvent(new Event("extraits"));
  try {
    const la = await session();
    if (E[k]?.h !== h && la && navigator.onLine) try { const d = (await docs.lire(COLL, k))[0]?.data; if (d?.h === h && bons(d.m, r.steps.length)) noter(k, { m: d.m, h }); } catch { /* lu ici alors */ }
    const su = E[k]?.h === h; let film = await lireFilm(k);
    if (!su || !film && E[k].m.some(Boolean)) {
      if (!navigator.onLine) throw Error("Pas de réseau.");
      const d = await cloudExtraits(u, su ? [] : r.steps); film = d.film;
      if (!su) { if (!bons(d.m, r.steps.length)) throw Error("Passages illisibles."); noter(k, { m: d.m, h }); docs.ecrire([{ coll: COLL, id: k, data: { m: d.m, h } }]).catch(() => {}); }
      await rangerFilm(k, film);
    }
    if (film) films.set(k, URL.createObjectURL(film));
  } catch (e) { rates.set(k, e.message); }
  finally { cours.delete(k); dispatchEvent(new Event("extraits")); }
}
export async function preparer(r, force = false) {
  const l = r?.combo ? r.combo.plats.map((p) => trouver(p.id)) : [r];
  for (const x of l) if (x?.steps.length) await preparerUn(x, force);
}
export const vueExtrait = (x) => `<div class="extrait" data-a="extraitpause"><video id="extrait" data-cle="${esc(x.k)}" src="${esc(x.src)}" muted playsinline preload="auto" disablepictureinpicture aria-label="Extrait de la vidéo pour cette étape"></video><i>${ic("lecture", 30)}</i></div>`;
export const etatExtrait = (x) => (!x ? "" : x.lit ? `<p class="prepa" role="status">${ic("tour", 16)}Je cherche les extraits dans la vidéo…</p>` : x.erreur ? `<button class="prepa" data-a="extraitencore">${ic("tour", 16)}Extraits : ${esc(x.erreur)} Réessayer</button>` : "");
const calme = matchMedia("(prefers-reduced-motion:reduce)");
// Le passage tourne en boucle. `avant` = la vidéo déjà à l'écran : on la garde, sans la recharger.
export function boucler(avant, x) {
  let v = $("#extrait"); if (!v || !x?.p) return;
  if (avant?.dataset.cle === v.dataset.cle && avant.getAttribute("src") === v.getAttribute("src")) { v.replaceWith(avant); v = avant; }
  const boite = v.parentElement, [a, b] = x.p, meme = v.dataset.p === x.p.join(), arret = meme && v.dataset.arret === "1"; v.muted = true; v.dataset.p = x.p.join();
  const debut = () => Math.min(a, Math.max(0, (v.duration || 1e9) - 1)), va = () => { v.currentTime = debut(); };
  if (!meme) { if (v.readyState) va(); else v.onloadedmetadata = va; }
  v.ontimeupdate = () => { if (v.currentTime >= b || v.currentTime < debut() - 0.6) va(); };
  v.onended = () => { va(); v.play().catch(() => {}); };
  v.onplay = v.onpause = () => boite.classList.toggle("arret", v.paused);
  v.onerror = () => { rates.set(x.k, "vidéo illisible."); films.delete(x.k); dispatchEvent(new Event("extraits")); };
  if (arret || calme.matches && !meme) { v.dataset.arret = "1"; boite.classList.add("arret"); } else { v.dataset.arret = ""; v.play().catch(() => boite.classList.add("arret")); }
}
export const actionsExtraits = { extraitpause() { const v = $("#extrait"); if (!v) return; if (v.paused) { v.dataset.arret = ""; v.play().catch(() => {}); } else { v.dataset.arret = "1"; v.pause(); } } };
