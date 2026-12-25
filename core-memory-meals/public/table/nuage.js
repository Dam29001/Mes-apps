// Import « en ligne » : la fonction Supabase lit la page (Instagram compris) ou les captures
// et renvoie une fiche réduite à l'essentiel. En cas d'échec, l'appli lit sur l'appareil.
const SUPA = "https://pktyosdnzdxybnsdzhle.supabase.co";
const ENDPOINT = SUPA + "/functions/v1/recipe-import";
const KEY = "sb_publishable_VSal70syHDNt3GMsVMKPxw_oe31qY58";
// Session Supabase partagée par toutes les apps Mes-apps (même origine GitHub Pages, clé par défaut de supabase-js).
const SESSION = "sb-pktyosdnzdxybnsdzhle-auth-token";

export const categories = [
  "Petit déjeuner", "Entrée", "Plat principal", "Pâtes", "Salade", "Soupe",
  "Accompagnement", "Dessert", "Goûter", "Apéritif", "Boisson", "Sauce",
];

export class CloudError extends Error {
  constructor(message, { final = false, login = false, attendre = false, checks } = {}) {
    super(message);
    Object.assign(this, { login, attendre, checks });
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
  const r = await fetch(SUPA + "/rest/v1/docs" + chemin, {
    ...init, signal: AbortSignal.timeout(20000),
    headers: { apikey: KEY, Authorization: "Bearer " + s.token, "Content-Type": "application/json", ...init.headers },
  });
  if (!r.ok) throw new CloudError("Partage indisponible (" + r.status + ").");
  return r.status === 201 || r.status === 204 ? [] : r.json();
}
export const docs = {
  lire: (coll, id) => rest(`?app=eq.household&coll=eq.${coll}${id ? "&id=eq." + encodeURIComponent(id) : ""}&select=id,data`),
  lireIds: (coll, ids) => rest(`?app=eq.household&coll=eq.${coll}&id=in.(${ids.map((i) => '"' + encodeURIComponent(i) + '"').join(",")})&select=id,data`),
  ecrire: (lignes) => rest("?on_conflict=app,coll,id", {
    method: "POST", headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
    body: JSON.stringify(lignes.map((l) => ({ app: "household", ...l, updated_at: new Date().toISOString() }))),
  }),
};

const LOGIN = "Connecte-toi une fois sur le Dashboard : la lecture en ligne est réservée à la famille.";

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
    if (e.name === "AbortError" || e.name === "TimeoutError") throw new CloudError("La lecture a pris trop de temps. Réessaie.");
    throw new CloudError("Pas de connexion. Réessaie avec du réseau.");
  }
  if (res.ok && res.body && /ndjson/.test(res.headers.get("Content-Type") || "")) {
    const lecteur = res.body.pipeThrough(new TextDecoderStream()).getReader();
    let reste = "", fin;
    for (;;) {
      const { value, done } = await lecteur.read();
      reste += value || "";
      const l = reste.split("\n"); reste = l.pop();
      for (const x of l) { if (!x.trim()) continue; const o = JSON.parse(x); if (o.check) suivre?.(o.check); else fin = o; }
      if (done) break;
    }
    if (reste.trim()) fin = JSON.parse(reste);
    if (!fin) throw new CloudError("La lecture s’est arrêtée en route. Réessaie.");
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

// Un créateur (lien Instagram, @nom ou site), ou un plat cherché dans les sites des créateurs suivis.
export async function cloudCreateur(payload) {
  const token = await accessToken();
  if (!token) throw new CloudError("Connecte-toi une fois sur le Dashboard pour suivre un créateur.", { login: true });
  let res, d = {};
  try { res = await fetch(SUPA + "/functions/v1/recipe-createurs", { method: "POST", headers: { "Content-Type": "application/json", apikey: KEY, Authorization: "Bearer " + token }, body: JSON.stringify(payload), signal: AbortSignal.timeout(90000) }); }
  catch (e) { throw new CloudError(e.name === "TimeoutError" ? "La lecture a pris trop de temps. Réessaie." : "Pas de connexion. Réessaie avec du réseau."); }
  try { d = await res.json(); } catch { /* réponse vide */ }
  if (res.ok) return d;
  throw Object.assign(new CloudError(res.status === 401 ? "Connecte-toi une fois sur le Dashboard pour suivre un créateur." : d.error || "Lecture des créateurs indisponible.", { login: res.status === 401, checks: d.checks }), { handle: d.handle });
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
