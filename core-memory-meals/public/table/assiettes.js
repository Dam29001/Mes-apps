// Nos assiettes : elles ne servent que pour un plat cuisiné et photographié. Une recette à essayer reste une photo ronde, sans assiette.
// Une ligne par plat et par jour (`recettes_plats`) ; la photo est à part (`recettes_plats_photos`), gardée sur le téléphone, jamais dans le dépôt.
import { $, esc, ic, carnet, trouver, image, dire, aller, hautA8, dock, magasin } from "./noyau.js";
import { partage } from "./partage.js";
import { docs, session } from "./nuage.js";
import { aujourdhui } from "./semaine.js";
import { titre } from "./langue.js";
import { noyauDe } from "./aliments.js";
import { partager } from "./recette.js";
import { T, langueUI } from "./textes.js";

const P = partage("recettes_plats"), COLL = "recettes_plats_photos", ATTENTE = "mijote.plats.attente", IMG = new Map();
let redessiner = () => {}; export const brancherAssiettes = (f) => { redessiner = f; };
const attente = () => { try { const x = JSON.parse(localStorage.getItem(ATTENTE)); return Array.isArray(x) ? x : []; } catch { return []; } };
const noterAttente = (l) => { try { localStorage.setItem(ATTENTE, JSON.stringify(l)); } catch { /* renvoyé si la page reste ouverte */ } };
const PHOTO = /^data:image\/(?:jpeg|webp);base64,[\w+/=]+$/;
// Photos déjà sur ce téléphone, lues une fois à l'ouverture.
export async function ouvrirPlats() { try { const k = await magasin("photos", "readonly", (s) => s.getAllKeys()), v = await magasin("photos", "readonly", (s) => s.getAll()); k.forEach((x, i) => String(x).startsWith("plat:") && IMG.set(String(x).slice(5), v[i])); } catch { /* elles reviendront du nuage */ } }
const garderImage = async (cle, src) => { IMG.set(cle, src); try { await magasin("photos", "readwrite", (s) => s.put(src, "plat:" + cle)); } catch { /* reste en mémoire */ } };
// Envoie ce qui attend, puis va chercher les photos prises sur l'autre téléphone.
export async function synchroniserPlats() {
  try {
    if (!navigator.onLine || !(await session())) return;
    for (const cle of attente()) { if (IMG.has(cle)) await docs.ecrire([{ coll: COLL, id: cle, data: { src: IMG.get(cle) } }]); noterAttente(attente().filter((x) => x !== cle)); }
    const l = P.tous().filter((x) => x.p && !IMG.has(x.p)).map((x) => x.p); let n = 0;
    for (let i = 0; i < l.length; i += 6) for (const d of await docs.lireIds(COLL, l.slice(i, i + 6))) if (PHOTO.test(d.data?.src || "")) { await garderImage(d.id, d.data.src); n++; }
    if (n) dispatchEvent(new Event("carnet"));
  } catch { /* au prochain réveil */ }
}

// ---------- Ce qu'on montre ----------
const ligneDe = (r, d) => d + "_" + r;
export const platsCuisines = () => P.tous().filter((x) => x.d && x.r).sort((a, b) => (a.d < b.d ? 1 : a.d > b.d ? -1 : (b.maj || 0) - (a.maj || 0)));
const derniere = (id) => platsCuisines().find((x) => x.r === id && IMG.has(x.p));
const servie = (x) => x.a === "bord" ? `<span class="assiette bord"><img src="${esc(IMG.get(x.p))}" alt="" decoding="async"></span>` : `<span class="assiette ${x.a}"><img class="fa" src="./assets/assiette-${x.a}.webp" alt="" decoding="async"><img class="mets" src="${esc(IMG.get(x.p))}" alt="" decoding="async"></span>`;
// Cuisiné et photographié : dans l'assiette. Sinon : la photo de la recette, ronde, sans assiette.
export function rond(r) {
  const x = r && derniere(r.id); if (x) return servie(x);
  const src = image(r), c = r?.cadre, parts = r?.combo?.plats; if (!src && parts?.length) { const s = parts.map((p) => trouver(p.id)).find((p) => p && image(p)); if (s) return rond({ ...s, id: "" }); }
  if (!src) return `<span class="nue sans">${ic("couverts", 30)}</span>`;
  const st = c ? ` style="object-position:${Math.round(c.x * 100)}% ${Math.round(c.y * 100)}%"` : "";
  return `<span class="nue"><img src="${esc(src)}" alt="" decoding="async"${st}></span>`;
}
export const aSaPhoto = (id) => !!derniere(id);

// ---------- Cuisiné aujourd'hui ----------
export function noterPlat(ids) { const d = aujourdhui(), x = {}; for (const r of ids) if (!P.lire(ligneDe(r, d))) x[ligneDe(r, d)] = { r, d }; return Object.keys(x).length ? P.ecrire(x) : () => {}; }
// Soupe, curry, mijoté : creuse. Le reste : plate. Une proposition, à changer d'un appui.
export function conseillee(r) {
  const t = noyauDe([r?.title, r?.category].join(" ")).join(" "), ing = (r?.ingredients || []).map((l) => partager(l).nom).join(" ");
  return /soupe|suppe|soup|veloute|curry|potage|bouillon|ramen|chili|ragout|mijot|risotto|dal|daal|porridge|bowl|stew|eintopf/.test(t) || /lait de coco|bouillon|brühe/i.test(ing) ? "creuse" : "plate";
}

// ---------- L'atelier : ta photo, puis ton assiette ----------
let K = null, geste = null; // { id, img, url, x, y, r, a } ; x, y, r : cercle gardé, en pixels de la photo
// Une assiette ronde et verte comme les tiennes remplit la photo ? On la trouve seul.
function trouverAssiette(img) {
  const n = 160, k = n / Math.max(img.width, img.height), w = Math.round(img.width * k), h = Math.round(img.height * k), c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(img, 0, 0, w, h);
  const d = g.getImageData(0, 0, w, h).data, col = new Uint16Array(w), lig = new Uint16Array(h); let tot = 0;
  for (let i = 0; i < w * h; i++) { const [r, v, b] = [d[i * 4], d[i * 4 + 1], d[i * 4 + 2]], M = Math.max(r, v, b), m = Math.min(r, v, b); if (v === M && M > 45 && M - m > M * 0.16 && v - r > 6) { col[i % w]++; lig[i / w | 0]++; tot++; } }
  if (tot < w * h * 0.06) return null;
  const bord = (t, seuil) => { let a = t.findIndex((x) => x > seuil), b = t.length - 1; while (b > a && t[b] <= seuil) b--; return [a, b]; }, [x0, x1] = bord(col, h * 0.05), [y0, y1] = bord(lig, w * 0.05), W = x1 - x0 + 1, H = y1 - y0 + 1;
  if (x0 < 0 || y0 < 0 || W < w * 0.35 || W / H < 0.8 || W / H > 1.25) return null;
  // Du vert tout autour du bord, et pas dans les coins : c'est bien une assiette, pas une salade.
  const vert = (x, y) => { const i = (Math.round(y) * w + Math.round(x)) * 4, r = d[i], v = d[i + 1], b = d[i + 2]; return v >= r && v >= b && v - r > 4; }, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2; let ok = 0;
  for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12; if (vert(Math.min(w - 1, Math.max(0, cx + Math.cos(a) * W * 0.455)), Math.min(h - 1, Math.max(0, cy + Math.sin(a) * H * 0.455)))) ok++; }
  return ok >= 17 ? { x: cx / k, y: cy / k, r: Math.min(W, H) / 2 / k * 0.975 } : null;
}
export async function photoPlat(f, id) {
  if (!f || !trouver(id)) return;
  try {
    const b = await createImageBitmap(f, { imageOrientation: "from-image" }), q = Math.min(1, 1400 / Math.max(b.width, b.height)), c = document.createElement("canvas"); c.width = Math.round(b.width * q); c.height = Math.round(b.height * q); c.getContext("2d").drawImage(b, 0, 0, c.width, c.height); b.close();
    const v = trouverAssiette(c); K = { id, img: c, url: c.toDataURL("image/jpeg", 0.86), a: v ? "bord" : conseillee(trouver(id)), trouvee: !!v, ...(v || { x: c.width / 2, y: c.height / 2, r: Math.min(c.width, c.height) * 0.42 }) }; aller("#/plat/" + encodeURIComponent(id));
  } catch { dire(T("Photo illisible. Essaie une autre.", "Unreadable photo. Try another.", "Foto nicht lesbar. Nimm ein anderes.")); }
}
const style = () => { const k = 50 / K.r; return `width:${(K.img.width * k).toFixed(2)}%;height:auto;left:${(50 - K.x * k).toFixed(2)}%;top:${(50 - K.y * k).toFixed(2)}%`; };
const borner = () => { const m = Math.min(K.img.width, K.img.height); K.r = Math.min(m * 0.5, Math.max(m * 0.12, K.r)); K.x = Math.min(K.img.width - K.r, Math.max(K.r, K.x)); K.y = Math.min(K.img.height - K.r, Math.max(K.r, K.y)); };
const placer = () => { borner(); const i = $("#metsv"); if (i) i.style.cssText = style(); const z = $("#pzoom"); if (z) z.value = zoom(); };
const zoom = () => Math.round(100 * (1 - (K.r / Math.min(K.img.width, K.img.height) - 0.12) / 0.38));
export function vuePlat(id) {
  const r = trouver(id); if (!r) return null;
  const champ = (t, cls, i) => `<label class="${cls}">${ic(i, 24)}${t}<input type="file" accept="image/*" data-plat-photo="${esc(id)}" hidden></label>`;
  if (!K || K.id !== id) return `${hautA8("#/recette/" + encodeURIComponent(id))}<div class="accueil"><h1>${T("Ton plat", "Your dish", "Dein Gericht")}</h1><p class="sous-h">${esc(titre(r))}</p><div class="scene-p">${rond(r)}</div>${champ(T("Photo de mon plat", "Photo of my dish", "Foto von meinem Gericht"), "go plein-l", "photo")}<p class="aide centre">${T("Prise du dessus, c’est le plus beau.", "Best taken from above.", "Am schönsten von oben.")}</p></div><div class="pied"></div>${dock("bibliotheque")}`;
  borner(); const ch = (a, t) => `<button data-a="passiette" data-v="${a}" aria-pressed="${K.a === a}">${a === "bord" ? `<span class="assiette bord"><img src="${K.url}" alt="" style="position:absolute;max-width:none;${style()}"></span>` : `<span class="assiette ${a}"><img class="fa" src="./assets/assiette-${a}.webp" alt=""></span>`}${t}</button>`;
  return `${hautA8("#/recette/" + encodeURIComponent(id))}<div class="accueil"><h1>${T("Ton plat", "Your dish", "Dein Gericht")}</h1><p class="sous-h">${esc(titre(r))}</p>
  <div class="scene-p" id="atelier"><span class="assiette ${K.a}">${K.a === "bord" ? "" : `<img class="fa" src="./assets/assiette-${K.a}.webp" alt="">`}<span class="mets"><img id="metsv" src="${K.url}" alt="${T("Ta photo", "Your photo", "Dein Foto")}" draggable="false" style="${style()}"></span></span></div>
  <label class="zoom-p">${ic("moins", 20)}<input type="range" id="pzoom" min="0" max="100" value="${zoom()}" aria-label="${T("Agrandir la photo", "Zoom photo", "Foto vergrößern")}">${ic("plus", 20)}</label>
  <div class="choix-p" role="group" aria-label="${T("Assiette", "Plate", "Teller")}">${ch("creuse", T("Creuse", "Deep", "Tief"))}${ch("plate", T("Plate", "Flat", "Flach"))}${ch("bord", T("Ma photo", "My photo", "Mein Foto"))}</div>
  </div><div class="pied"></div><div class="barre">${champ(T("Reprendre", "Retake", "Neu"), "second", "photo")}<button class="go" data-a="pgarder">${ic("ok", 22)}${T("Garder", "Keep", "Behalten")}</button></div>`;
}
async function garder() {
  const k = K, c = document.createElement("canvas"); c.width = c.height = 520; c.getContext("2d").drawImage(k.img, k.x - k.r, k.y - k.r, 2 * k.r, 2 * k.r, 0, 0, 520, 520);
  const src = c.toDataURL("image/jpeg", 0.82), d = aujourdhui(), l = platsCuisines().find((x) => x.r === k.id && !x.p) || { id: ligneDe(k.id, d), r: k.id, d }, p = l.id.replace(/[^\w-]/g, "").slice(0, 60) + "-" + Date.now().toString(36);
  await garderImage(p, src); noterAttente([...attente(), p]); const defaire = P.ecrire({ [l.id]: { r: l.r, d: l.d, a: k.a, p } }); synchroniserPlats(); K = null; navigator.vibrate?.(20);
  location.replace("#/recette/" + encodeURIComponent(k.id)); setTimeout(() => dire(T("Ton plat est servi.", "Your dish is served.", "Dein Gericht ist serviert."), () => { defaire(); redessiner(); }), 200);
}
export const zoomer = (el) => { if (!K) return; const m = Math.min(K.img.width, K.img.height); K.r = m * (0.12 + 0.38 * (1 - el.value / 100)); placer(); };
// Glisser pour centrer, écarter deux doigts pour agrandir.
const doigts = new Map();
document.addEventListener("pointerdown", (e) => { const s = K && e.target.closest("#atelier"); if (!s) return; e.preventDefault(); s.setPointerCapture(e.pointerId); doigts.set(e.pointerId, [e.clientX, e.clientY]); geste = s.querySelector(".mets").clientWidth; });
document.addEventListener("pointermove", (e) => {
  const a = doigts.get(e.pointerId); if (!a || !K) return; const autres = [...doigts].filter(([i]) => i !== e.pointerId).map((x) => x[1])[0], n = [e.clientX, e.clientY];
  if (autres) { const av = Math.hypot(a[0] - autres[0], a[1] - autres[1]), ap = Math.hypot(n[0] - autres[0], n[1] - autres[1]); if (av > 8) K.r *= av / Math.max(8, ap); } else { const k = 2 * K.r / geste; K.x -= (n[0] - a[0]) * k; K.y -= (n[1] - a[1]) * k; }
  doigts.set(e.pointerId, n); placer();
});
for (const t of ["pointerup", "pointercancel"]) document.addEventListener(t, (e) => doigts.delete(e.pointerId));

// Sur la fiche : tes photos de ce plat.
export function mesPhotos(r) {
  const l = platsCuisines().filter((x) => x.r === r.id && IMG.has(x.p)).slice(0, 12), id = esc(r.id);
  return `<section class="mes-p">${l.length ? `<div class="titre"><h2>${T("Mes photos", "My photos", "Meine Fotos")}</h2></div>` : ""}<div>${l.map((x) => `<button data-a="pvoir" data-v="${esc(x.id)}" aria-label="${T("Photo du", "Photo of", "Foto vom")} ${joli(x.d)}">${servie(x)}<small>${joli(x.d)}</small></button>`).join("")}<label class="plus-p"><span>${ic("photo", 28)}</span><small>${l.length ? T("Ajouter", "Add", "Neu") : T("Photo de mon plat", "Photo of my dish", "Foto von meinem Gericht")}</small><input type="file" accept="image/*" data-plat-photo="${id}" hidden></label></div></section>`;
}
const locale = () => ({ fr: "fr-CH", en: "en-GB", de: "de-CH" })[langueUI()], fmt = (d, o) => new Intl.DateTimeFormat(locale(), { timeZone: "UTC", ...o }).format(Date.parse(d + "T00:00:00Z")), joli = (d) => fmt(d, { day: "numeric", month: "short" });

// ---------- Le mois : ce qu'on a mangé ----------
export function vueMois(m) {
  const auj = aujourdhui(), ici = /^20\d{2}-(?:0[1-9]|1[0-2])$/.test(m || "") ? m : auj.slice(0, 7), un = ici + "-01", t0 = new Date(Date.parse(un + "T00:00:00Z")), n = new Date(Date.UTC(t0.getUTCFullYear(), t0.getUTCMonth() + 1, 0)).getUTCDate(), vide = (t0.getUTCDay() + 6) % 7;
  const autre = (k) => new Date(Date.UTC(t0.getUTCFullYear(), t0.getUTCMonth() + k, 1)).toISOString().slice(0, 7), l = platsCuisines().filter((x) => x.d.startsWith(ici) && trouver(x.r)), nom = fmt(un, { month: "long", year: "numeric" }), par = new Map();
  for (const x of l) par.set(x.r, (par.get(x.r) || 0) + 1);
  const vu = (x) => (IMG.has(x.p) ? servie(x) : rond({ ...trouver(x.r), id: "" }));
  return `${hautA8("#/planning")}<div class="accueil"><div class="tete-m"><a class="carre" href="#/mois/${autre(-1)}" aria-label="${T("Mois précédent", "Previous month", "Voriger Monat")}"><i class="vers-g">${ic("suite", 22)}</i></a><h1>${nom[0].toUpperCase() + nom.slice(1)}</h1>${ici < auj.slice(0, 7) ? `<a class="carre" href="#/mois/${autre(1)}" aria-label="${T("Mois suivant", "Next month", "Nächster Monat")}">${ic("suite", 22)}</a>` : `<i class="carre nu"></i>`}</div>
  <div class="cal">${[4, 5, 6, 7, 8, 9, 10].map((d) => `<i>${fmt(`2027-01-${String(d).padStart(2, "0")}`, { weekday: "narrow" })}</i>`).join("")}${"<i></i>".repeat(vide)}${Array.from({ length: n }, (_, i) => { const d = `${ici}-${String(i + 1).padStart(2, "0")}`, x = l.filter((y) => y.d === d), v = x.find((y) => IMG.has(y.p)) || x[0]; return v ? `<button data-a="mjour" data-v="${d}" aria-label="${fmt(d, { day: "numeric", month: "long" })} : ${esc(x.map((y) => titre(trouver(y.r))).join(", "))}">${vu(v)}${x.length > 1 ? `<b>${x.length}</b>` : ""}</button>` : `<span${d === auj ? ' class="auj"' : ""}>${i + 1}</span>`; }).join("")}</div>
  ${l.length ? `<section><div class="titre"><h2>${T("Les plus cuisinés", "Most cooked", "Am meisten gekocht")}</h2><span>${l.length} ${T(l.length > 1 ? "plats" : "plat", "dishes", "Gerichte")}</span></div>${[...par].sort((a, b) => b[1] - a[1]).slice(0, 5).map(([id, c]) => `<a class="rang-m" href="#/recette/${encodeURIComponent(id)}">${rond(trouver(id))}<span>${esc(titre(trouver(id)))}</span><b>× ${c}</b></a>`).join("")}</section>` : `<div class="bientot petit">${ic("couverts", 44)}<p>${T("Cuisine un plat : il viendra se poser ici.", "Cook a dish: it will land here.", "Koche etwas: es landet hier.")}</p></div>`}</div><div class="pied"></div>${dock("planning")}`;
}
let montrer = () => {}; export const brancherVolet = (f) => { montrer = f; };
const tete = (t) => `<div class="vtete"><h2>${t}</h2><button class="rond" data-a="fermer" aria-label="${T("Fermer", "Close", "Schließen")}">${ic("x")}</button></div>`;
export const actionsAssiettes = {
  passiette(a) { K.a = a; redessiner(); }, pgarder(_, b) { b.disabled = true; garder(); },
  mjour(d) { const l = platsCuisines().filter((x) => x.d === d && trouver(x.r)); montrer(`${tete(fmt(d, { weekday: "long", day: "numeric", month: "long" }).replace(/^./, (c) => c.toUpperCase()))}<div class="jour-m">${l.map((x) => `<a href="#/recette/${encodeURIComponent(x.r)}">${IMG.has(x.p) ? servie(x) : rond({ ...trouver(x.r), id: "" })}<b>${esc(titre(trouver(x.r)))}</b></a>`).join("")}</div>`); },
  pvoir(v) { const x = P.lire(v); if (!x) return; montrer(`${tete(joli(x.d))}<div class="scene-p">${servie(x)}</div><button class="second plein-l danger" data-a="poter" data-v="${esc(v)}">${ic("corbeille", 22)}${T("Retirer cette photo", "Remove this photo", "Foto entfernen")}</button>`); },
  poter(v) { const { maj, id, a, p, ...x } = P.lire(v) || {}, d = P.ecrire({ [v]: x }); $("#volet").close(); redessiner(); dire(T("Photo retirée.", "Photo removed.", "Foto entfernt."), () => { d(); redessiner(); }); },
};
