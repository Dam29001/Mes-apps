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
  constructor(message, { final = false } = {}) {
    super(message);
    this.final = final; // vrai : la source a été lue mais ne contient pas de recette
  }
}

// Message bref sous l'écran (même zone que les toasts de l'appli), sans bloquer le repli sur l'appareil.
let noticeTimer;
function notice(text) {
  const el = document.getElementById("notice");
  if (!el) return;
  el.textContent = text;
  el.classList.add("on");
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => el.classList.remove("on"), 5200);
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

const LOGIN = "Import en ligne réservé aux comptes de la famille : connectez-vous dans une app Mes-apps (Dashboard).";

export async function cloudImport(payload, signal) {
  const token = await accessToken();
  if (!token) {
    notice(LOGIN);
    throw new CloudError(LOGIN);
  }
  let res;
  try {
    res = await fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", apikey: KEY, Authorization: "Bearer " + token },
      body: JSON.stringify(payload),
      signal,
    });
  } catch (e) {
    if (e.name === "AbortError" || e.name === "TimeoutError") throw e;
    throw new CloudError("Connexion impossible au service d’import.");
  }
  let data = {};
  try { data = await res.json(); } catch {}
  if (res.ok) return data;
  if (res.status === 401 || res.status === 403) {
    const text = res.status === 401
      ? "Session expirée : reconnectez-vous dans une app Mes-apps pour l’import en ligne."
      : "Ce compte n’a pas accès à l’import en ligne des recettes.";
    notice(text);
    throw new CloudError(text);
  }
  if (res.status === 429) notice(data.error || "Trop d’imports en peu de temps. Réessayez dans une minute.");
  // 422 = la source a répondu mais sans recette exploitable : inutile de réessayer ailleurs.
  throw new CloudError(data.error || "Service d’import indisponible.", { final: res.status === 422 && !!data.error });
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
  ["Dessert", /g[aâ]teau|tarte (?:aux|au) (?:pomme|fraise|citron|chocolat|poire)|cookie|brownie|mousse au|tiramisu|fondant|cheesecake|muffin|clafoutis|crumble|dessert|glace|cake/],
  ["Soupe", /soupe|velout[ée]|potage|bouillon|gaspacho/],
  ["Salade", /salade|bowl|taboul[ée]|poke/],
  ["Pâtes", /p[aâ]tes|spaghett|tagliatell|farfalle|penne|lasagne|linguine|fusilli|gnocchi|ravioli|macaroni/],
  ["Sauce", /sauce|pesto|vinaigrette|mayonnaise|houmous|dip\b/],
  ["Boisson", /smoothie|jus de|cocktail|limonade|th[ée] glac|latte|milkshake/],
  ["Apéritif", /ap[ée]ro|amuse|toast|tapas|feuillet[ée]s? |verrine|cake sal[ée]/],
  ["Accompagnement", /pur[ée]e|gratin|l[ée]gumes r[oô]tis|frites|riz pilaf|polenta/],
];
export function guessCategory(r) {
  const text = [r.title, ...(r.ingredients || []).slice(0, 4)].join(" ").toLowerCase();
  for (const [cat, re] of guesses) if (re.test(text)) return cat;
  return "Plat principal";
}
