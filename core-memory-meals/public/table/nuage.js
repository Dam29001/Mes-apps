// Import « en ligne » : la fonction Supabase lit la page (Instagram compris) ou les captures
// et renvoie une fiche réduite à l'essentiel. En cas d'échec, l'appli lit sur l'appareil.
import { dater, maintenant, reglerHeure } from "./heure.js";
const SUPA = "https://pktyosdnzdxybnsdzhle.supabase.co";
const ENDPOINT = SUPA + "/functions/v1/recipe-import";
export const ADRESSE_MUSE = SUPA + "/functions/v1/muse-recettes";
const KEY = "sb_publishable_VSal70syHDNt3GMsVMKPxw_oe31qY58";
// Session Supabase partagée par toutes les apps Mes-apps (même origine GitHub Pages, clé par défaut de supabase-js).
const SESSION = "sb-pktyosdnzdxybnsdzhle-auth-token";

export const categories = [
  "Petit déjeuner", "Entrée", "Plat principal", "Pâtes", "Salade", "Soupe",
  "Accompagnement", "Dessert", "Goûter", "Apéritif", "Boisson", "Sauce",
];

export class CloudError extends Error {
  constructor(message, { final = false, login = false, attendre = false, coupe = false, checks } = {}) {
    super(message);
    Object.assign(this, { login, attendre, coupe, checks }); // coupe : le lien avec le service s'est rompu, la lecture peut reprendre
    this.final = final; // vrai : la source a été lue mais ne contient pas de recette
  }
}

let refreshing;
// Jeton de session valide, rafraîchi si besoin ; "" si personne n'est connecté sur cet appareil.
async function accessToken() {
  let s;
  try { s = JSON.parse(localStorage.getItem(SESSION) || "null"); } catch { s = null; }
  s = s?.currentSession || s; // anciens formats de supabase-js
  if (!s?.access_token) return "";
  if ((s.expires_at || 0) * 1000 > Date.now() + 60_000) return s.access_token;
  if (!s.refresh_token || !navigator.onLine) return "";
  refreshing ||= (async () => {
    try {
      const r = await fetch(SUPA + "/auth/v1/token?grant_type=refresh_token", {
        method: "POST",
        headers: { "Content-Type": "application/json", apikey: KEY },
        body: JSON.stringify({ refresh_token: s.refresh_token }),
        signal: AbortSignal.timeout(10000),
      });
      if (!r.ok) return "";
      const fresh = await r.json();
      if (!fresh.access_token) return "";
      fresh.expires_at ||= Math.floor(Date.now() / 1000) + (fresh.expires_in || 3600);
      localStorage.setItem(SESSION, JSON.stringify(fresh)); // les autres apps reprennent la session rafraîchie
      return fresh.access_token;
    } catch {
      return "";
    } finally {
      refreshing = null;
    }
  })();
  return refreshing;
}

// Qui est connecté sur ce téléphone (jeton + identifiant), ou null.
export async function session() {
  const token = await accessToken();
  if (!token) return null;
  try {
    const p = JSON.parse(decodeURIComponent(escape(atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")))));
    return p.sub ? { id: p.sub, email: p.email || "", token } : null;
  } catch { return null; }
}

// Table docs, espace « household » : les mêmes accès que le Dashboard famille.
async function rest(chemin, init = {}) {
  const s = await session();
  if (!s) throw new CloudError("Pas connecté.");
  if (!navigator.onLine || !await membre(s)) throw new CloudError("Partage familial indisponible.");
  const r = await fetch(SUPA + "/rest/v1/docs" + chemin, {
    ...init, signal: AbortSignal.timeout(20000),
    headers: { apikey: KEY, Authorization: "Bearer " + s.token, "Content-Type": "application/json", ...init.headers },
  });
  if (!r.ok) throw new CloudError("Partage indisponible (" + r.status + ").");
  return r.status === 204 || (r.status === 201 && !init.headers?.Prefer?.includes("representation")) ? [] : r.json();
}
// Un GET vide peut simplement signifier que les droits du foyer ont été retirés.
let verification;
async function membre(s, forcer=false) {
  // Le contrôle est partagé entre les requêtes d'un cycle. Les règles RLS restent actives sur chaque ligne.
  if (!verification || verification.token!==s.token || verification.fin<Date.now() || (forcer && verification.termine)) {
    const v=verification={token:s.token,fin:Date.now()+25000,termine:false};
    v.reponse=verifier(s).catch(e=>{v.fin=0;throw e}).finally(()=>{v.termine=true});
  }
  return verification.reponse;
}
export async function accesFoyer() {
  const s=await session();
  return s ? membre(s,true) : false;
}
async function verifier(s){
  const depart=Date.now();
  const r=await fetch(SUPA+"/rest/v1/rpc/is_member",{
    method:"POST", headers:{apikey:KEY,Authorization:"Bearer "+s.token,"Content-Type":"application/json"},
    body:JSON.stringify({a:"household"}),signal:AbortSignal.timeout(12000)
  });
  reglerHeure(r.headers.get("date"),depart);
  if(!r.ok)throw new CloudError("Accès au foyer indisponible.");
  return (await r.json()) === true;
}
export const docs = {
  // Un contrôle peu coûteux entre deux synchronisations, sans rapatrier les photos.
  derniere: async () => (await rest("?app=eq.household&coll=like.recettes*&select=updated_at&order=updated_at.desc&limit=1"))[0]?.updated_at || "",
  async comparer(coll,id,data,avant){
    const updated_at=new Date(dater(Date.parse(avant))).toISOString();
    const retour=avant
      ? await rest(`?app=eq.household&coll=eq.${coll}&id=eq.${encodeURIComponent(id)}&updated_at=eq.${encodeURIComponent(avant)}&select=id`,{
        method:"PATCH",headers:{Prefer:"return=representation"},body:JSON.stringify({data,updated_at})
      })
      : await rest("?on_conflict=app,coll,id&select=id",{
        method:"POST",headers:{Prefer:"resolution=ignore-duplicates,return=representation"},body:JSON.stringify([{app:"household",coll,id,data,updated_at}])
      });
    return retour.some(x=>x.id===id);
  },
  async lire(coll,id){
    const rows=[];
    for(let offset=0;;){
      const page=await rest(`?app=eq.household&coll=eq.${coll}${id ? "&id=eq." + encodeURIComponent(id) : ""}&select=id,data,updated_at&order=id&limit=250&offset=${offset}`);
      rows.push(...page);
      if(id||page.length<250)return rows;
      offset+=page.length;
    }
  },
  lireIds: (coll, ids) => rest(`?app=eq.household&coll=eq.${coll}&id=in.(${ids.map((i) => '"' + encodeURIComponent(i) + '"').join(",")})&select=id,data`),
  ecrire: (lignes) => rest("?on_conflict=app,coll,id", {
    method: "POST", headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
    body: JSON.stringify(lignes.map((l) => ({ app: "household", ...l, updated_at: new Date(maintenant()).toISOString() }))),
  }),
  effacer: (coll, id) => rest(`?app=eq.household&coll=eq.${coll}&id=eq.${encodeURIComponent(id)}`, { method: "DELETE", headers: { Prefer: "return=minimal" } }),
};

// Une lecture coupée (app quittée, réseau perdu) a continué sur le service : on reprend ce qu'il a noté.
// Rend la fiche, ou null s'il n'a rien noté : il faut alors relire le lien.
const IMPORTS = "recettes_imports", MAX_LECTURE = 170_000;
export async function repriseImport(id, debut, suivre) {
  const dit = new Set();
  for (let vide = 0; ;) {
    let d;
    try { d = (await docs.lire(IMPORTS, id))[0]?.data; } catch { throw new CloudError("Pas de connexion. Réessaie avec du réseau.", { coupe: true }); }
    if (d?.auteur) suivre?.({ auteur: d.auteur });
    for (const c of d?.reponse?.checks || d?.checks || []) if (!dit.has(c.id + c.note)) { dit.add(c.id + c.note); suivre?.(c); }
    if (d?.reponse) {
      docs.effacer(IMPORTS, id).catch(() => {});
      if (d.reponse.error) throw new CloudError(d.reponse.error, { final: true, checks: d.reponse.checks });
      return d.reponse;
    }
    if (d ? Date.now() - debut > MAX_LECTURE : ++vide > 2) return null;
    await new Promise((ok) => setTimeout(ok, 2500));
  }
}

const LOGIN = "Connecte-toi une fois sur le tableau de bord : la lecture en ligne est réservée à la famille.";

// Envoie un lien, un texte, des fichiers ou une dictée. `suivre` reçoit chaque vérification dès qu'elle est faite.
export async function cloudImport(payload, signal, suivre) {
  const token = await accessToken();
  if (!token) throw new CloudError(LOGIN, { login: true });
  let res;
  try {
    res = await fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", apikey: KEY, Authorization: "Bearer " + token },
      body: JSON.stringify({ ...payload, flux: !!suivre, v: 2 }),
      signal,
    });
  } catch (e) {
    if (e.name === "AbortError" || e.name === "TimeoutError") throw new CloudError("La lecture a pris trop de temps. Réessaie.", { coupe: true });
    throw new CloudError("Pas de connexion. Réessaie avec du réseau.", { coupe: true });
  }
  if (res.ok && res.body && /ndjson/.test(res.headers.get("Content-Type") || "")) {
    const lecteur = res.body.pipeThrough(new TextDecoderStream()).getReader();
    let reste = "", fin;
    for (;;) {
      let m; try { m = await lecteur.read(); } catch { throw new CloudError("La lecture a été coupée. Réessaie.", { coupe: true }); }
      const { value, done } = m;
      reste += value || "";
      const l = reste.split("\n"); reste = l.pop();
      for (const x of l) { if (!x.trim()) continue; const o = JSON.parse(x); if (o.check) suivre?.(o.check); else if (o.info) suivre?.(o.info); else fin = o; }
      if (done) break;
    }
    if (reste.trim()) fin = JSON.parse(reste);
    if (!fin) throw new CloudError("La lecture s’est arrêtée en route. Réessaie.", { coupe: true });
    if (payload.suivi) docs.effacer(IMPORTS, payload.suivi).catch(() => {}); // reçue : la copie du service ne sert plus
    if (fin.error) throw new CloudError(fin.error, { final: true, checks: fin.checks });
    return fin;
  }
  let data = {};
  try { data = await res.json(); } catch { /* réponse vide */ }
  if (res.ok) return data;
  if (res.status === 401) throw new CloudError(LOGIN, { login: true });
  if (res.status === 403) throw new CloudError("Ce compte n’a pas accès à la lecture en ligne.");
  throw new CloudError(data.error || "Lecture en ligne indisponible.", { final: res.status === 422 && !!data.error, attendre: res.status === 429, checks: data.checks });
}

// Les extraits d'un Reel : la vidéo, et le passage [début, fin] de chaque étape (ou null). Sans étapes : la vidéo seule.
// `clip` : l'adresse de la vidéo déjà trouvée par l'import. `fichier` : une vidéo jointe, dont seuls les passages reviennent.
export async function cloudExtraits(url, steps, clip = "", fichier = null) {
  const token = await accessToken(); if (!token) throw new CloudError(LOGIN, { login: true });
  let res; try { res = await fetch(ENDPOINT, { method: "POST", headers: { "Content-Type": "application/json", apikey: KEY, Authorization: "Bearer " + token }, body: JSON.stringify({ extraits: fichier ? { steps, fichier } : { url, steps, ...(clip && { clip }) } }), signal: AbortSignal.timeout(150000) }); }
  catch (e) { throw new CloudError(e.name === "TimeoutError" ? "La lecture a pris trop de temps." : "Pas de connexion.", { coupe: e.name !== "TimeoutError" }); }
  if (fichier && res.ok) return { m: (await res.json()).passages || null, film: null };
  if (!res.ok || !/^video\//.test(res.headers.get("Content-Type") || "")) { let d = {}; try { d = await res.json(); } catch { /* réponse vide */ } throw new CloudError(d.error || "Extraits indisponibles."); }
  let m = null; try { m = JSON.parse(res.headers.get("x-extraits")); } catch { /* sans passages */ }
  return { m, film: await res.blob() };
}

// Un créateur (lien Instagram, @nom ou site), ou un plat cherché dans les sites des créateurs suivis.
export async function cloudCreateur(payload) {
  const token = await accessToken();
  if (!token) throw new CloudError("Connecte-toi une fois sur le tableau de bord pour suivre un créateur.", { login: true });
  let res, d = {};
  try { res = await fetch(SUPA + "/functions/v1/recipe-createurs", { method: "POST", headers: { "Content-Type": "application/json", apikey: KEY, Authorization: "Bearer " + token }, body: JSON.stringify(payload), signal: AbortSignal.timeout(90000) }); }
  catch (e) { throw new CloudError(e.name === "TimeoutError" ? "La lecture a pris trop de temps. Réessaie." : "Pas de connexion. Réessaie avec du réseau."); }
  try { d = await res.json(); } catch { /* réponse vide */ }
  if (res.ok) return d;
  throw Object.assign(new CloudError(res.status === 401 ? "Connecte-toi une fois sur le tableau de bord pour suivre un créateur." : d.error || "Lecture des créateurs indisponible.", { login: res.status === 401, checks: d.checks }), { handle: d.handle });
}

// Des lignes de recettes dans une autre langue. Rend autant de lignes, dans le même ordre.
export async function cloudTraduire(langue, lignes) {
  const token = await accessToken();
  if (!token) throw new CloudError("Connecte-toi une fois sur le tableau de bord pour traduire.", { login: true });
  let res, d = {};
  try { res = await fetch(SUPA + "/functions/v1/recipe-traduire", { method: "POST", headers: { "Content-Type": "application/json", apikey: KEY, Authorization: "Bearer " + token }, body: JSON.stringify({ langue, lignes }), signal: AbortSignal.timeout(90000) }); }
  catch { throw new CloudError("Pas de connexion pour traduire."); }
  try { d = await res.json(); } catch { /* réponse vide */ }
  if (res.ok && Array.isArray(d.lignes) && d.lignes.length === lignes.length && d.lignes.every((x) => typeof x === "string")) return d.lignes;
  throw new CloudError(d.error || "Traduction indisponible.");
}

// Fichiers joints : images réduites, PDF et courtes vidéos tels quels (15 Mo au total).
export async function fichierPourNuage(f) {
  if (f.type.startsWith("image/")) return captureForCloud(f);
  const mime = f.type || (/\.pdf$/i.test(f.name) ? "application/pdf" : "");
  if (!/^(application\/pdf|video\/(mp4|webm|quicktime|3gpp)|text\/plain)$/.test(mime)) throw new CloudError(`« ${f.name} » : format non lu. Utilise une image, un PDF, une vidéo ou du texte.`);
  if (f.size > 15_000_000) throw new CloudError(`« ${f.name} » dépasse 15 Mo. Fais plutôt des captures.`);
  const url = await new Promise((ok, ko) => { const l = new FileReader(); l.onload = () => ok(l.result); l.onerror = ko; l.readAsDataURL(f); });
  return { mime, data: url.slice(url.indexOf(",") + 1) };
}

// Réduit une image (fichier, blob ou data URL) pour la garder dans le carnet local.
export async function smallPhoto(source, max = 760, quality = 0.78) {
  const blob = typeof source === "string" ? await (await fetch(source)).blob() : source;
  const bitmap = await createImageBitmap(blob, { imageOrientation: "from-image" });
  const ratio = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  const c = document.createElement("canvas");
  c.width = Math.round(bitmap.width * ratio);
  c.height = Math.round(bitmap.height * ratio);
  c.getContext("2d").drawImage(bitmap, 0, 0, c.width, c.height);
  bitmap.close();
  return c.toDataURL("image/jpeg", quality);
}

// Photo d'un lien que le service n'a pas pu lire : copiée ici, sinon son adresse si elle s'affiche. Celles d'Instagram expirent : copie ou rien.
export async function photoDuLien(u, max = 760) {
  try { return await smallPhoto(u, max); } catch { /* copie refusée par le site */ }
  if (/(?:cdninstagram|fbcdn)\.(?:com|net)\//.test(u)) return "";
  return new Promise((ok) => { const i = new Image(), t = setTimeout(() => ok(""), 8000); i.onload = () => { clearTimeout(t); ok(i.naturalWidth >= 200 ? u : ""); }; i.onerror = () => { clearTimeout(t); ok(""); }; i.referrerPolicy = "no-referrer"; i.src = u; });
}
// Dernier recours : une image de la vidéo. Le plat est presque toujours montré à la première seconde ; une image noire est sautée.
export const photoDuFilm = (film) => ouvrirFilm(film, 900, async (prendre, fin) => (await prendre(Math.min(1, fin / 4))) || (await prendre(fin / 2)) || prendre(fin * 0.9));
// Une image par passage [début, fin] : le milieu du geste. Un geste non filmé reste sans photo.
export const photosDuFilm = (film, passages) => ouvrirFilm(film, 480, async (prendre) => {
  const out = []; for (const p of passages) out.push(p ? (await prendre((p[0] + p[1]) / 2)) || (await prendre(p[0])) : ""); return out;
});
async function ouvrirFilm(film, max, faire) {
  const v = document.createElement("video"), src = URL.createObjectURL(film); v.muted = true; v.playsInline = true; v.preload = "auto";
  const attendre = (n, fait) => new Promise((ok, ko) => { const t = setTimeout(() => ko(Error("vidéo lente")), 10000); v.addEventListener(n, () => { clearTimeout(t); ok(); }, { once: true }); v.addEventListener("error", () => { clearTimeout(t); ko(Error("vidéo illisible")); }, { once: true }); fait(); });
  try {
    await attendre("loadeddata", () => { v.src = src; });
    const k = Math.min(1, max / Math.max(v.videoWidth, v.videoHeight)), c = document.createElement("canvas"), g = c.getContext("2d", { willReadFrequently: true }), fin = Number.isFinite(v.duration) ? v.duration : 1;
    c.width = Math.round(v.videoWidth * k); c.height = Math.round(v.videoHeight * k);
    return await faire(async (t) => {
      if (Math.abs(v.currentTime - t) > 0.01) await attendre("seeked", () => { v.currentTime = t; }); g.drawImage(v, 0, 0, c.width, c.height);
      const p = g.getImageData(0, 0, c.width, c.height).data; let l = 0, n = 0; for (let i = 0; i < p.length; i += 4096) { l += p[i] + p[i + 1] + p[i + 2]; n += 3; }
      return l / n > 24 ? c.toDataURL("image/jpeg", 0.8) : ""; // une image noire ne montre rien
    }, fin);
  } finally { v.removeAttribute("src"); URL.revokeObjectURL(src); }
}

// Captures envoyées à l'analyse : JPEG ≤ 1600 px, en base64 sans préfixe.
export async function captureForCloud(file) {
  const url = await smallPhoto(file, 1600, 0.85);
  return { mime: "image/jpeg", data: url.slice(url.indexOf(",") + 1) };
}

const guesses = [
  ["Petit déjeuner", /pancake|cr[eê]pe|porridge|granola|muesli|brioche|petit[- ]d[ée]j|overnight|smoothie bowl/],
  ["Dessert", /g[aâ]teau|tarte (?:aux|au) (?:pomme|fraise|citron|chocolat|poire)|cookie|brownie|mousse au|tiramisu|fondant|cheesecake|muffin|clafoutis|crumble|dessert|glace|cake|b[uû]che|kouglof|mendiant|pain d.[ée]pices|panna cotta|sabl[ée]s|biscuit|caram[ée]lis[ée]es/],
  ["Soupe", /soupe|velout[ée]|potage|bouillon|gaspacho/],
  ["Salade", /salade|bowl|taboul[ée]|poke/],
  ["Pâtes", /p[aâ]tes|spaghett|tagliatell|farfalle|penne|lasagne|linguine|fusilli|gnocchi|ravioli|macaroni/],
  ["Sauce", /^(?:sauce|pesto|vinaigrette|mayonnaise|houmous|dip\b)/],
  ["Boisson", /smoothie|jus de|cocktail|limonade|th[ée] glac|latte|milkshake/],
  ["Apéritif", /ap[ée]ro|amuse|toast|^mini[- ]|pickles|tapas|feuillet[ée]s? |verrine|cake sal[ée]/],
  ["Accompagnement", /pur[ée]e|gratin|l[ée]gumes r[oô]tis|frites|riz pilaf|polenta|smashed potato/],
];
export function guessCategory(r) {
  const text = [r.title, ...(r.ingredients || []).slice(0, 4)].join(" ").toLowerCase();
  for (const [cat, re] of guesses) if (re.test(text)) return cat;
  return "Plat principal";
}

// Une photo regardée en ligne (fonction « ask » déjà en service, réservée à la famille). Rend ce qu'elle a compris, en JSON. Rien n'est gardé.
export async function cloudVoir(fichier, consigne) {
  const token = await accessToken(); if (!token) throw new CloudError(LOGIN, { login: true });
  let p = ""; for (const [max, q] of [[1100, 0.6], [900, 0.55], [760, 0.5], [600, 0.45], [480, 0.4]]) { p = await smallPhoto(fichier, max, q); if (p.length < 110_000) break; }
  if (p.length >= 115_000) throw new CloudError("Photo trop lourde. Recadre-la.");
  let r; try { r = await fetch(SUPA + "/functions/v1/ask", { method: "POST", headers: { "Content-Type": "application/json", apikey: KEY, Authorization: "Bearer " + token }, body: JSON.stringify({ app: "household", contents: [{ role: "user", parts: [{ text: consigne }, { inlineData: { mimeType: "image/jpeg", data: p.slice(p.indexOf(",") + 1) } }] }] }), signal: AbortSignal.timeout(20000) }); } catch { throw new CloudError("Pas de réponse. Réessaie avec du réseau."); }
  if (!r.ok) throw new CloudError(r.status === 429 ? "Trop de photos d’un coup. Réessaie dans une minute." : "Lecture de la photo indisponible.");
  const t = ((await r.json()).content?.parts || []).map((x) => x.text || "").join(""), m = t.match(/[[{][\s\S]*[\]}]/);
  try { return JSON.parse(m[0]); } catch { throw new CloudError("Rien de lisible sur cette photo."); }
}
