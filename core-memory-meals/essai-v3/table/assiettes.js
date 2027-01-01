// Mes plats : la photo prise par la famille remplace celle de la recette, dans la forme choisie.
// Une ligne par plat et par jour (`recettes_plats`) ; la photo est à part (`recettes_plats_photos`), gardée sur le téléphone, jamais dans le dépôt.
import { $, esc, ic, carnet, trouver, image, dire, aller, hautA8, titreEcran, dock, magasin, volet, fermer, garder as garderRecette, supprimer, fois, doublon } from "./noyau.js";
import { blank } from "./recette.js";
import { partage } from "./partage.js";
import { docs, session } from "./nuage.js";
import { aujourdhui, choisirPlat, platDu } from "./semaine.js";
import { titre } from "./langue.js";
import { T, langueUI, libelle } from "./textes.js";

const P = partage("recettes_plats"), COLL = "recettes_plats_photos", ATTENTE = "mijote.plats.attente", IMG = new Map();
let redessiner = () => {}; export const brancherAssiettes = (f) => { redessiner = f; };
const attente = () => { try { const x = JSON.parse(localStorage.getItem(ATTENTE)); return Array.isArray(x) ? x : []; } catch { return []; } };
const noterAttente = (l) => { localStorage.setItem(ATTENTE, JSON.stringify(l)); };
const PHOTO = /^data:image\/(?:jpeg|webp);base64,[\w+/=]+$/;
// Photos déjà sur ce téléphone, lues une fois à l'ouverture.
export async function ouvrirPlats() { try { const k = await magasin("photos", "readonly", (s) => s.getAllKeys()), v = await magasin("photos", "readonly", (s) => s.getAll()); k.forEach((x, i) => String(x).startsWith("plat:") && IMG.set(String(x).slice(5), v[i])); } catch { /* elles reviendront du nuage */ } }
const garderImage = async (cle, src) => { await magasin("photos", "readwrite", (s) => s.put(src, "plat:" + cle)); IMG.set(cle, src); };
// Envoie ce qui attend, puis va chercher les photos prises sur l'autre téléphone.
export async function synchroniserPlats() {
  try {
    if (!navigator.onLine || !(await session())) return false;
    for (const cle of attente()) { if(!P.tous().some(x=>x.p===cle)){noterAttente(attente().filter(x=>x!==cle));continue} if (!IMG.has(cle)) return false; await docs.ecrire([{ coll: COLL, id: cle, data: { src: IMG.get(cle) } }]); noterAttente(attente().filter((x) => x !== cle)); }
    const l = P.tous().filter((x) => x.p && !IMG.has(x.p)).map((x) => x.p); let n = 0;
    for (let i = 0; i < l.length; i += 6) for (const d of await docs.lireIds(COLL, l.slice(i, i + 6))) if (PHOTO.test(d.data?.src || "")) { await garderImage(d.id, d.data.src); n++; }
    if (n) dispatchEvent(new Event("carnet"));
    return !attente().length && P.tous().every(x=>!x.p || IMG.has(x.p));
  } catch { return false; }
}

// ---------- Ce qu'on montre ----------
const ligneDe = (r, d) => d + "_" + r;
export const platsCuisines = () => P.tous().filter((x) => x.d && x.r).sort((a, b) => (a.d < b.d ? 1 : a.d > b.d ? -1 : (b.maj || 0) - (a.maj || 0)));
// Une recette terminée et photographiée le même jour ne compte pas deux fois.
export const nombreServi = id => id ? Math.max(fois(id), platsCuisines().filter(x=>x.r===id).length) : 0;
const derniere = (id) => platsCuisines().find((x) => x.r === id && IMG.has(x.p));
// La photo garde la forme choisie : ronde, naturelle (bord doux, comme servi), fleur ou carrée.
const FORMES = { rond: () => T("Ronde", "Round", "Rund"), nature: () => T("Naturelle", "Natural", "Natürlich"), fleur: () => T("Fleur", "Flower", "Blume"), carre: () => T("Carrée", "Square", "Quadrat") }, forme = (x) => "f-" + (FORMES[x.f] ? x.f : "rond");
const servie = (x) => `<span class="assiette bord"><img class="${forme(x)}" src="${esc(IMG.get(x.p))}" alt="" decoding="async"></span>`;
// Cuisiné et photographié : ta photo. Sinon : celle de la recette, en rond.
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
// ---------- L'atelier : ta photo, puis ton assiette ----------
let K = null, geste = null; // { id, img, url, x, y, r, a } ; x, y, r : cercle gardé, en pixels de la photo
// Une assiette ronde et verte remplit la photo ? On centre le cercle dessus, seul.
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
  if (!f) return; const r = trouver(id);
  try {
    const b = await createImageBitmap(f, { imageOrientation: "from-image" }), q = Math.min(1, 1400 / Math.max(b.width, b.height)), c = document.createElement("canvas"); c.width = Math.round(b.width * q); c.height = Math.round(b.height * q); c.getContext("2d").drawImage(b, 0, 0, c.width, c.height); b.close();
    const v = trouverAssiette(c); K = { id: r ? id : "", creation: !r, f: "rond", nom: "", produits: "", categorie:"Plat principal", note:"", diner:false, img: c, url: c.toDataURL("image/jpeg", 0.86), trouvee: !!v, ...(v || { x: c.width / 2, y: c.height / 2, r: Math.min(c.width, c.height) * 0.42 }) }; aller("#/plat/" + (r ? encodeURIComponent(id) : "neuf"));
  } catch { dire(T("Photo illisible. Essaie une autre.", "Unreadable photo. Try another.", "Foto nicht lesbar. Nimm ein anderes.")); }
}
const style = () => { const k = 50 / K.r; return `width:${(K.img.width * k).toFixed(2)}%;height:auto;left:${(50 - K.x * k).toFixed(2)}%;top:${(50 - K.y * k).toFixed(2)}%`; };
const borner = () => { const m = Math.min(K.img.width, K.img.height); K.r = Math.min(m * 0.5, Math.max(m * 0.12, K.r)); K.x = Math.min(K.img.width - K.r, Math.max(K.r, K.x)); K.y = Math.min(K.img.height - K.r, Math.max(K.r, K.y)); };
const placer = () => { borner(); const i = $("#metsv"); if (i) i.style.cssText = style(); const z = $("#pzoom"); if (z) z.value = zoom(); };
const zoom = () => Math.round(100 * (1 - (K.r / Math.min(K.img.width, K.img.height) - 0.12) / 0.38));
export function vuePlat(id) {
  const neuf = id === "neuf" && K, r = trouver(neuf ? K.id : id); if (!r && !neuf) return null;
  if (!K || (!neuf && K.id !== id)) return `${hautA8("#/recette/" + encodeURIComponent(id))}<div class="accueil"><h1>${esc(titre(r))}</h1><div class="scene-p">${rond(r)}</div><button class="go plein-l" data-a="photoplat" data-v="${esc(id)}">${ic("photo", 24)}${T("Photo de mon plat", "Photo of my dish", "Foto von meinem Gericht")}</button></div><div class="pied"></div>${dock("accueil")}`;
  borner();
  return `<header class="haut a8 ajout"><a class="rond plein" href="${r ? "#/recette/" + encodeURIComponent(r.id) : "#/accueil"}" aria-label="${T("Annuler", "Cancel", "Abbrechen")}">${ic("x", 24)}</a><b>${T("Ajouter un plat", "Add a dish", "Gericht hinzufügen")}</b><button class="rond valide" data-a="pgarder" aria-label="${T("Garder", "Keep", "Behalten")}">${ic("ok", 24)}</button></header>
  <div class="accueil atelier"><div class="scene-p" id="atelier"><span class="assiette bord"><span class="mets"><span class="taille f-${K.f}"><img id="metsv" src="${K.url}" alt="${T("Ta photo", "Your photo", "Dein Foto")}" draggable="false" style="${style()}"></span></span></span></div>
  <label class="zoom-p">${ic("moins", 20)}<input type="range" id="pzoom" min="0" max="100" value="${zoom()}" aria-label="${T("Agrandir la photo", "Zoom photo", "Foto vergrößern")}">${ic("plus", 20)}</label>
  <div class="deplacer" aria-label="${T("Déplacer le cadrage", "Move the framing", "Ausschnitt verschieben")}">${[["g","←",T("Gauche", "Left", "Links")],["h","↑",T("Haut", "Up", "Hoch")],["b","↓",T("Bas", "Down", "Runter")],["d","→",T("Droite", "Right", "Rechts")]].map(([v,s,t])=>`<button data-a="pcadre" data-v="${v}" aria-label="${t}">${s}</button>`).join("")}</div>
  <section><h2 class="lab">${T("Plat", "Dish", "Gericht")}</h2>${!r?`<input class="nom-p" type="text" data-photo-champ="nom" maxlength="80" value="${esc(K.nom)}" placeholder="${T("Nom de ton plat", "Name of your dish", "Name deines Gerichts")}" aria-label="${T("Nom du plat", "Dish name", "Name des Gerichts")}">`:""}
  ${carnet.length?`<button class="nom-p" data-a="pquel">${r?esc(titre(r)):T("Choisir dans mes recettes", "Choose from my recipes", "Aus meinen Rezepten wählen")}${ic("bas",20)}</button>`:""}</section>
  <section><h2 class="lab">${T("Forme", "Shape", "Form")}</h2><div class="choix-p">${Object.entries(FORMES).map(([k, t]) => `<button data-a="pforme" data-v="${k}" aria-pressed="${K.f === k}" aria-label="${t()}"><i class="f-${k}"></i></button>`).join("")}</div></section>
  ${!r?`<div class="details-photo">
    <label>${T("Catégorie", "Category", "Kategorie")}<select class="nom-p" data-photo-champ="categorie">${["Plat principal","Petit déjeuner","Goûter","Entrée","Dessert","Accompagnement"].map(s=>`<option value="${s}" ${K.categorie===s?"selected":""}>${libelle(s)}</option>`).join("")}</select></label>
    <label>${T("Ingrédients", "Ingredients", "Zutaten")}<input class="nom-p" data-photo-champ="produits" maxlength="480" value="${esc(K.produits)}" placeholder="${T("Riz, carottes, poulet", "Rice, carrots, chicken", "Reis, Karotten, Poulet")}"></label>
    <label>${T("Note familiale", "Family note", "Familiennotiz")}<textarea class="nom-p" data-photo-champ="note" maxlength="1200" rows="2" placeholder="${T("Pour la prochaine fois", "For next time", "Für das nächste Mal")}">${esc(K.note)}</textarea></label>
  </div>`:""}
  ${!platDu(aujourdhui(),"soir")?`<label class="diner-p"><input type="checkbox" data-photo-champ="diner" ${K.diner?"checked":""}> ${T("Ajouter au dîner de ce soir", "Add to tonight’s dinner", "Zum heutigen Abendessen")}</label>`:""}
  <button data-a="pgarder" class="go plein-l">${ic("ok",22)}${T("Enregistrer", "Save", "Speichern")}</button></div><div class="pied court"></div>`;
}
// ---------- L'appareil photo rond, ouvert par le + ----------
let FLUX = null, POUR = "", FACE = "environment";
const couper = () => { FLUX?.getTracks().forEach((t) => t.stop()); FLUX = null; };
$("#volet")?.addEventListener("close", couper);
document.addEventListener("visibilitychange",()=>{if(document.hidden){couper();$("#viseur")?.parentElement.classList.remove("vif")}});
async function filmer() {
  couper(); let f; try { f = await navigator.mediaDevices.getUserMedia({ video: { facingMode: FACE, width: { ideal: 1440 }, height: { ideal: 1440 } } }); } catch { return dire(T("Appareil photo bloqué. Choisis une photo.", "Camera blocked. Pick a photo.", "Kamera blockiert. Wähle ein Foto.")); }
  const v = $("#viseur"); if (!v || !$("#volet").open) return f.getTracks().forEach((t) => t.stop()); FLUX = f; v.srcObject = f; v.play().catch(() => {}); v.parentElement.classList.add("vif");
}
export async function ouvrirAppareil(id = "") {
  POUR = id;
  volet(`<div class="appareil"><div class="vtete"><h2>${id?T("Photo de mon plat", "Photo of my dish", "Foto meines Gerichts"):T("Ajouter un plat", "Add a dish", "Gericht hinzufügen")}</h2><button data-a="fermer" class="rond" aria-label="${T("Fermer", "Close", "Schließen")}">${ic("x",22)}</button></div><div class="oeil"><video id="viseur" playsinline muted></video><button data-a="filmer">${ic("photo", 40)}<span>${T("Ouvrir l’appareil photo", "Open camera", "Kamera öffnen")}</span></button></div>
  <div class="declenche"><label class="rond plein" aria-label="${T("Choisir une photo", "Pick a photo", "Foto wählen")}">${ic("galerie", 24)}<input type="file" accept="image/*" data-plat-photo="${esc(id || "neuf")}" hidden></label><button class="obturateur" data-a="declencher" aria-label="${T("Photographier", "Take photo", "Fotografieren")}"></button><button class="rond plein" data-a="retourner" aria-label="${T("Changer de caméra", "Switch camera", "Kamera wechseln")}">${ic("change", 24)}</button></div>
  ${id ? "" : `<div class="autres"><button data-a="versimporter">${ic("lien", 22)}${T("Lien de recette", "Recipe link", "Rezeptlink")}</button><button data-a="parler">${ic("mic", 22)}${T("Parler", "Speak", "Sprechen")}</button></div>`}</div>`);
  // L'appareil s'ouvre seul si Damien l'a déjà autorisé. Sinon il attend son appui.
  try { if ((await navigator.permissions.query({ name: "camera" })).state === "granted") filmer(); } catch { /* il touchera le rond */ }
}
function declencher() {
  const v = $("#viseur"); if (!FLUX || !v?.videoWidth) return filmer();
  const n = Math.min(v.videoWidth, v.videoHeight), c = document.createElement("canvas"); c.width = c.height = n; c.getContext("2d").drawImage(v, (v.videoWidth - n) / 2, (v.videoHeight - n) / 2, n, n, 0, 0, n, n);
  navigator.vibrate?.(15); const id = POUR; c.toBlob((b) => { fermer(); photoPlat(b, id); }, "image/jpeg", 0.92);
}
const quelPlat = () => montrer(`${tete(T("Quel plat ?", "Which dish?", "Welches Gericht?"))}<button class="second plein-l" data-a="pnouveau">${ic("plus",20)}${T("Créer un nouveau plat", "Create a new dish", "Neues Gericht erstellen")}</button><div class="vscroll grille-3">${[...carnet].sort((a, b) => titre(a).localeCompare(titre(b), "fr")).map((r) => `<button class="choix-j" data-a="pplat" data-v="${esc(r.id)}" aria-pressed="${K.id === r.id}">${rond(r)}<span>${esc(titre(r) || T("Sans titre", "Untitled", "Ohne Titel"))}</span></button>`).join("")}</div>`);
document.addEventListener("input",e=>{
  const cle=e.target.dataset.photoChamp;
  if(K && ["nom","produits","categorie","note","diner"].includes(cle)) K[cle]=cle==="diner"?e.target.checked:e.target.value;
});
let enregistrement=false;
async function enregistrerPhoto() {
  if(!K || enregistrement)return;
  enregistrement=true;
  try { await garder(); }catch { dire(T("Enregistrement impossible. Réessaie sans fermer la photo.", "Couldn’t save. Try again without closing the photo.", "Speichern nicht möglich. Versuch es nochmals, ohne das Foto zu schließen.")); }
  finally { enregistrement=false; }
}
async function garder() {
  const k=K;
  let cree;
  if(!trouver(k.id)){
    if(!k.nom.trim()){dire(T("Donne un nom à ton plat ou sélectionne une recette.", "Name your dish or select a recipe.", "Gib deinem Gericht einen Namen oder wähle ein Rezept."));$('[data-photo-champ="nom"]')?.focus();return}
    const r={...blank(),title:k.nom.trim(),source:"Cuisine familiale",category:k.categorie,
      ingredients:k.produits.split(/[,;\n]/).map(x=>x.trim()).filter(Boolean),notes:k.note.trim()};
    if(doublon(r,carnet)){dire(T("Ce nom existe déjà. Choisis la recette ou précise le nom.", "This name already exists. Choose the recipe or change the name.", "Diesen Namen gibt es schon. Wähle das Rezept oder ändere den Namen."));return}
    const enregistre=await garderRecette(r);if(!enregistre)return;
    k.id=enregistre.id; cree=enregistre;
  }
  const c = document.createElement("canvas"); c.width = c.height = 520; c.getContext("2d").drawImage(k.img, k.x - k.r, k.y - k.r, 2 * k.r, 2 * k.r, 0, 0, 520, 520);
  const src = c.toDataURL("image/jpeg", 0.82), d = aujourdhui(), l = platsCuisines().find((x) => x.r === k.id && x.d === d) || { id: ligneDe(k.id, d), r: k.id, d }, p = l.id.replace(/[^\w-]/g, "").slice(0, 60) + "-" + crypto.randomUUID();
  await garderImage(p, src); noterAttente([...attente(), p]); const defaire = P.ecrire({ [l.id]: { r: l.r, d: l.d, f: k.f, p } }); const planifier=k.diner&&!platDu(d,"soir"); const retirer=planifier?choisirPlat(d,k.id,"soir"):null; K = null; navigator.vibrate?.(20);
  location.replace(k.creation?"#/accueil":"#/recette/"+encodeURIComponent(k.id));
  const confirmation = planifier ? T("Plat ajouté au dîner.", "Dish added to dinner.", "Gericht zum Abendessen hinzugefügt.") : k.diner ? T("Photo gardée. Le dîner est déjà prévu.", "Photo saved. Dinner is already planned.", "Foto gespeichert. Das Abendessen ist schon geplant.") : cree ? T("Plat ajouté au carnet.", "Dish added to your recipe book.", "Gericht im Rezeptbuch gespeichert.") : T("Photo enregistrée.", "Photo saved.", "Foto gespeichert.");
  setTimeout(()=>dire(confirmation,()=>{
    defaire(); retirer?.();
    if (cree && trouver(k.id)?.maj===cree.maj && !platsCuisines().some(x=>x.r===k.id)) supprimer(k.id);
    redessiner();
  }),200);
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
  return `<section class="mes-p">${l.length ? `<div class="titre"><h2>${T("Mes photos", "My photos", "Meine Fotos")}</h2></div>` : ""}<div>${l.map((x) => `<button data-a="pvoir" data-v="${esc(x.id)}" aria-label="${T("Photo du", "Photo of", "Foto vom")} ${joli(x.d)}">${servie(x)}<small>${joli(x.d)}</small></button>`).join("")}<button class="plus-p" data-a="photoplat" data-v="${id}"><span>${ic("photo", 28)}</span><small>${l.length ? T("Ajouter", "Add", "Neu") : T("Photo de mon plat", "Photo of my dish", "Foto von meinem Gericht")}</small></button></div></section>`;
}
const locale = () => ({ fr: "fr-CH", en: "en-GB", de: "de-CH" })[langueUI()], fmt = (d, o) => new Intl.DateTimeFormat(locale(), { timeZone: "UTC", ...o }).format(Date.parse(d + "T00:00:00Z")), joli = (d) => fmt(d, { day: "numeric", month: "short" });

// ---------- Le mois : ce qu'on a mangé ----------
const CHIFFRES = (l) => `<div class="chiffres">${[[new Set(l.map((x) => x.r)).size, T("plats", "dishes", "Gerichte")], [l.length, T("repas", "meals", "Mahlzeiten")], [new Set(l.map((x) => x.d)).size, T("jours", "days", "Tage")]].map(([n, t]) => `<div><b>${n}</b><span>${t}</span></div>`).join("")}</div>`;
const palmares = (l) => { const par = new Map(); for (const x of l) par.set(x.r, (par.get(x.r) || 0) + 1); return `<section><h2 class="h-m">${T("Les plus cuisinés", "Most cooked", "Am meisten gekocht")}</h2><ol class="palmares">${[...par].sort((a, b) => b[1] - a[1]).slice(0, 5).map(([id, c], i) => `<li><a href="#/recette/${encodeURIComponent(id)}"><i>${i + 1}</i><span>${esc(titre(trouver(id)))}</span><b>${c} ${T("fois", "×", "×")}</b></a></li>`).join("")}</ol></section>`; };
const barresMois = (t, v, ici) => { const M = Math.max(1, ...v); return `<section><h2 class="h-m">${t}</h2><div class="barres-m" role="img" aria-label="${esc(t)} : ${v.map((n, i) => `${i + 1}: ${n}`).join(", ")}">${v.map((n, i) => `<div${i === ici ? ' class="la"' : ""}><b>${n || ""}</b><i style="height:${n ? Math.max(18, Math.round(n / M * 96)) : 0}px"></i><span>${i + 1}</span></div>`).join("")}</div></section>`; };
const rienMange = () => `<div class="bientot petit">${ic("couverts", 44)}<p>${T("Cuisine un plat : il viendra se poser ici.", "Cook a dish: it will land here.", "Koche etwas: es landet hier.")}</p></div>`;
export function vueMois(m) {
  const auj = aujourdhui(), an = /^20\d{2}$/.test(m || "") ? m : "", ici = /^20\d{2}-(?:0[1-9]|1[0-2])$/.test(m || "") ? m : auj.slice(0, 7), un = ici + "-01", t0 = new Date(Date.parse(un + "T00:00:00Z")), n = new Date(Date.UTC(t0.getUTCFullYear(), t0.getUTCMonth() + 1, 0)).getUTCDate(), vide = (t0.getUTCDay() + 6) % 7;
  const autre = (k) => (an ? String(+an + k) : new Date(Date.UTC(t0.getUTCFullYear(), t0.getUTCMonth() + k, 1)).toISOString().slice(0, 7)), tous = platsCuisines().filter((x) => trouver(x.r)), l = tous.filter((x) => x.d.startsWith(an || ici)), nom = an || fmt(un, { month: "long", year: "numeric" }), dernier = (an || ici) >= auj.slice(0, an ? 4 : 7);
  const vu = (x) => (IMG.has(x.p) ? servie(x) : rond({ ...trouver(x.r), id: "" })), y = an || ici.slice(0, 4);
  const tete = `<header class="haut a8 mois-t"><a class="rond plein" href="#/planning" aria-label="${T("Retour", "Back", "Zurück")}">${ic("fleche", 24)}</a><span class="ma"><a href="#/mois/${an ? (auj.startsWith(an) ? auj.slice(0, 7) : an + "-12") : ici}"${an ? "" : ' aria-current="true"'}>${T("Mois", "Month", "Monat")}</a><a href="#/mois/${y}"${an ? ' aria-current="true"' : ""}>${T("Année", "Year", "Jahr")}</a></span></header><div class="accueil"><div class="tete-m"><h1>${nom[0].toUpperCase() + nom.slice(1)}</h1><a class="rond" href="#/mois/${autre(-1)}" aria-label="${T("Avant", "Previous", "Zurück")}"><i class="vers-g">${ic("suite", 22)}</i></a>${dernier ? `<i class="rond eteint">${ic("suite", 22)}</i>` : `<a class="rond" href="#/mois/${autre(1)}" aria-label="${T("Après", "Next", "Weiter")}">${ic("suite", 22)}</a>`}</div>${CHIFFRES(l)}`, fin = `</div><div class="pied"></div>${dock("planning")}`;
  if (an) { const par = (f) => Array.from({ length: 12 }, (_, i) => f(`${an}-${String(i + 1).padStart(2, "0")}`)), la = auj.startsWith(an) ? +auj.slice(5, 7) - 1 : -1, premier = new Map(); for (const x of tous) premier.set(x.r, x.d); return `${tete}${l.length ? barresMois(T("Nouveaux plats", "New dishes", "Neue Gerichte"), par((k) => [...premier.values()].filter((d) => d.startsWith(k)).length), la) + barresMois(T("Repas", "Meals", "Mahlzeiten"), par((k) => l.filter((x) => x.d.startsWith(k)).length), la) + palmares(l) : rienMange()}${fin}`; }
  return `${tete}<div class="cal">${[4, 5, 6, 7, 8, 9, 10].map((d) => `<i>${fmt(`2027-01-${String(d).padStart(2, "0")}`, { weekday: "narrow" })}</i>`).join("")}${"<i></i>".repeat(vide)}${Array.from({ length: n }, (_, i) => { const d = `${ici}-${String(i + 1).padStart(2, "0")}`, x = l.filter((y) => y.d === d); return x.length ? `<button class="${x.length > 1 ? "multi" : ""}" data-a="mjour" data-v="${d}" aria-label="${fmt(d, { day: "numeric", month: "long" })} : ${esc(x.map((y) => titre(trouver(y.r))).join(", "))}">${x.slice(0, 4).map(vu).join("")}</button>` : `<span${d === auj ? ' class="auj"' : ""}>${i + 1}</span>`; }).join("")}</div>
  ${l.length ? palmares(l) : rienMange()}${fin}`;
}
let montrer = () => {}; export const brancherVolet = (f) => { montrer = f; };
const tete = (t) => `<div class="vtete"><h2>${t}</h2><button class="rond" data-a="fermer" aria-label="${T("Fermer", "Close", "Schließen")}">${ic("x")}</button></div>`;
export const actionsAssiettes = {
  pforme(f) { K.f = f; redessiner(); }, pgarder() { enregistrerPhoto(); },
  pnouveau(){K.id="";K.creation=true;fermer();history.replaceState(null,"","#/plat/neuf");redessiner()},
  pcadre(v){if(!K)return;const p=K.r*.12;K.x+=v==="g"?-p:v==="d"?p:0;K.y+=v==="h"?-p:v==="b"?p:0;placer()}, pquel() { quelPlat(); },
  pplat(id) { K.id = id; fermer(); history.replaceState(null, "", "#/plat/neuf"); redessiner(); }, photoplat(id) { ouvrirAppareil(id); }, filmer() { filmer(); }, declencher() { declencher(); }, retourner() { FACE = FACE === "user" ? "environment" : "user"; filmer(); },
  mjour(d) { const l = platsCuisines().filter((x) => x.d === d && trouver(x.r)); montrer(`${tete(fmt(d, { weekday: "long", day: "numeric", month: "long" }).replace(/^./, (c) => c.toUpperCase()))}<div class="jour-m">${l.map((x) => `<a href="#/recette/${encodeURIComponent(x.r)}">${IMG.has(x.p) ? servie(x) : rond({ ...trouver(x.r), id: "" })}<b>${esc(titre(trouver(x.r)))}</b></a>`).join("")}</div>`); },
  pvoir(v) { const x = P.lire(v); if (!x) return; montrer(`${tete(joli(x.d))}<div class="scene-p">${servie(x)}</div><button class="second plein-l danger" data-a="poter" data-v="${esc(v)}">${ic("corbeille", 22)}${T("Retirer cette photo", "Remove this photo", "Foto entfernen")}</button>`); },
  poter(v) { const { maj, id, a, f, p, ...x } = P.lire(v) || {}, d = P.ecrire({ [v]: x }); $("#volet").close(); redessiner(); dire(T("Photo retirée.", "Photo removed.", "Foto entfernt."), () => { d(); redessiner(); }); },
};
