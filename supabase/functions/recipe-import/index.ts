// Fonction Supabase "recipe-import" pour Core Memory Meals.
// Lit une page (Instagram compris) côté serveur, ou des captures, puis demande à Gemini
// de ne garder que l'essentiel : titre, catégorie, portions, temps, ingrédients, étapes.
// La clé Gemini reste secrète (GEMINI_API_KEY). Aucune donnée n'est stockée ici.
const PUBLISHABLE = "sb_publishable_VSal70syHDNt3GMsVMKPxw_oe31qY58";
const MODELS = [Deno.env.get("GEMINI_MODEL"), "gemini-3.8-flash", "gemini-3.5-flash-lite", "gemini-2.5-flash"].filter(Boolean) as string[];
const CATEGORIES = ["Petit déjeuner", "Entrée", "Plat principal", "Pâtes", "Salade", "Soupe", "Accompagnement", "Dessert", "Goûter", "Apéritif", "Boisson", "Sauce"];
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...CORS, "Content-Type": "application/json" } });
const BROWSER = "Mozilla/5.0 (Linux; Android 15; Pixel 9a) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36";

class Problem extends Error {}
class NoKey extends Problem {}

function entities(s: string) {
  return s
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d))
    .replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&");
}
function plain(html: string) {
  return entities(html.replace(/<br\s*\/?>/gi, "\n").replace(/<\/(p|div|li|h\d)>/gi, "\n").replace(/<[^>]+>/g, ""))
    .replace(/[ \t]+/g, " ").replace(/\n\s*\n+/g, "\n").trim();
}
function meta(html: string, name: string) {
  const re = new RegExp(`<meta[^>]+(?:property|name)=["']${name}["'][^>]*>`, "i");
  const tag = html.match(re)?.[0] || "";
  return entities(tag.match(/content=["']([^"']*)["']/i)?.[1] || "");
}
// --- Anti-SSRF : chaque adresse (y compris après redirection) doit viser un hôte public. ---
const BLOCKED_SUFFIXES = [".localhost", ".local", ".internal", ".lan", ".home", ".home.arpa", ".intranet", ".corp"];
function privateIp(ip: string) {
  const v4 = ip.match(/^(?:::ffff:)?(\d+)\.(\d+)\.(\d+)\.(\d+)$/i);
  if (v4) {
    const [a, b] = [+v4[1], +v4[2]];
    return a === 0 || a === 10 || a === 127 || a >= 224 || (a === 100 && b >= 64 && b <= 127) ||
      (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) ||
      (a === 192 && b === 0) || (a === 198 && (b === 18 || b === 19));
  }
  const h = ip.toLowerCase();
  return h === "::" || h === "::1" || /^f[cd]/.test(h) || /^fe[89ab]/.test(h) || h.startsWith("::ffff:") || h.startsWith("64:ff9b:");
}
async function safeTarget(raw: string) {
  let u: URL;
  try { u = new URL(raw); } catch { throw new Problem("Adresse invalide."); }
  if (!["https:", "http:"].includes(u.protocol)) throw new Problem("Adresse invalide.");
  if (u.username || u.password) throw new Problem("Adresse non autorisée.");
  if (u.port && !["80", "443"].includes(u.port)) throw new Problem("Adresse non autorisée.");
  const h = u.hostname.toLowerCase().replace(/\.$/, "");
  // IP littérales (v4, toutes formes normalisées par URL, et v6), localhost, noms sans domaine, suffixes internes.
  if (h === "localhost" || !h.includes(".") || BLOCKED_SUFFIXES.some((x) => h.endsWith(x)) ||
      /^(\d+\.){3}\d+$/.test(h) || h.includes(":") || h.startsWith("["))
    throw new Problem("Adresse non autorisée.");
  // Un nom public qui pointe vers une adresse privée (ex. 127.0.0.1.nip.io) est aussi refusé.
  const ips: string[] = [];
  for (const type of ["A", "AAAA"] as const) {
    try { ips.push(...(await Deno.resolveDns(h, type)) as string[]); } catch { /* pas d'enregistrement de ce type */ }
  }
  if (ips.some(privateIp)) throw new Problem("Adresse non autorisée.");
  return u;
}
// fetch sans suivi automatique : chaque redirection est vérifiée par safeTarget (5 au plus).
const MAX_REDIRECTS = 5;
async function safeFetch(raw: string, init: RequestInit) {
  let url = raw;
  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    const u = await safeTarget(url);
    const r = await fetch(u.href, { ...init, redirect: "manual" });
    const loc = r.headers.get("Location");
    if (r.status >= 300 && r.status < 400 && loc) {
      await r.body?.cancel();
      url = new URL(loc, u).href;
      continue;
    }
    return { r, url: u.href };
  }
  throw new Problem("Trop de redirections.");
}
async function get(url: string, ua = BROWSER) {
  const { r, url: finalUrl } = await safeFetch(url, {
    headers: { "User-Agent": ua, "Accept-Language": "fr-CH,fr;q=0.9,en;q=0.6", Accept: "text/html,application/xhtml+xml" },
    signal: AbortSignal.timeout(15000),
  });
  if (!r.ok) throw new Problem("La page ne répond pas (" + r.status + ").");
  const text = await r.text();
  return { html: text.slice(0, 3_000_000), url: finalUrl };
}
async function picture(url: string) {
  if (!url) return "";
  try {
    const { r } = await safeFetch(url, { headers: { "User-Agent": BROWSER }, signal: AbortSignal.timeout(10000) });
    const type = r.headers.get("Content-Type") || "";
    if (!r.ok || !type.startsWith("image/") || +(r.headers.get("Content-Length") || 0) > 1_500_000) { await r.body?.cancel(); return ""; }
    const buf = new Uint8Array(await r.arrayBuffer());
    if (buf.length > 1_500_000) return "";
    let bin = "";
    for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode(...buf.subarray(i, i + 0x8000));
    return `data:${type.split(";")[0]};base64,${btoa(bin)}`;
  } catch {
    return "";
  }
}

// Instagram : la page d'intégration « captioned » contient la légende complète et l'image.
async function instagram(u: URL) {
  const code = u.pathname.match(/\/(?:p|reels?|tv)\/([\w-]+)/)?.[1];
  if (!code) throw new Problem("Lien Instagram sans publication. Partagez la publication elle-même.");
  let caption = "", image = "", author = "", handle = "";
  try {
    const { html } = await get(`https://www.instagram.com/p/${code}/embed/captioned/`);
    const block = html.match(/<div class="Caption">([\s\S]*?)<div class="CaptionComments">/)?.[1] || "";
    if (block) {
      author = plain(block.match(/<a[^>]*class="CaptionUsername"[^>]*>([\s\S]*?)<\/a>/)?.[1] || "");
      handle = author;
      caption = plain(block.replace(/<a[^>]*class="CaptionUsername"[^>]*>[\s\S]*?<\/a>/, ""));
    }
    if (!caption) {
      const j = html.match(/edge_media_to_caption\\?"\s*:\s*\{\\?"edges\\?"\s*:\s*\[\{\\?"node\\?"\s*:\s*\{\\?"text\\?"\s*:\s*\\?"((?:[^"\\]|\\.)*)/);
      if (j) {
        try { caption = JSON.parse('"' + j[1].replace(/\\\\/g, "\\") + '"'); } catch { caption = j[1]; }
      }
    }
    image = entities(html.match(/class="EmbeddedMediaImage"[^>]*src="([^"]+)"/)?.[1] || html.match(/<img[^>]+class="EmbeddedMediaImage"[^>]*>/)?.[0]?.match(/src="([^"]+)"/)?.[1] || "");
  } catch { /* on tente la page publique ci-dessous */ }
  if (!caption || !image) {
    try {
      const { html } = await get(`https://www.instagram.com/p/${code}/`, "facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)");
      if (!caption) {
        const d = meta(html, "og:description") || meta(html, "description");
        caption = d.replace(/^[\s\S]*?\b(?:on|le|am|il)\s+[^:"]{3,40}:\s*"?/, "").replace(/"\.?\s*$/, "") || d;
      }
      image ||= meta(html, "og:image");
      author ||= meta(html, "og:title").replace(/\s+(on|sur|auf) Instagram[\s\S]*$/i, "").slice(0, 40);
    } catch { /* rien */ }
  }
  if (!caption.trim()) throw new Problem("Instagram ne donne pas la légende de cette publication. Faites des captures de la recette.");
  handle ||= caption.match(/@([\w.]{3,30})/)?.[1] || "";
  return { text: caption, image, handle: handle.replace(/^@/, ""), source: author ? "Instagram · " + author : "Instagram" };
}

function findRecipe(v: any): any {
  if (!v || typeof v !== "object") return;
  if ([v["@type"]].flat().includes("Recipe")) return v;
  for (const c of Object.values(v)) { const m = findRecipe(c); if (m) return m; }
}
function lines(v: any): string[] {
  return [v].flat().filter(Boolean).flatMap((i: any) => {
    if (i.itemListElement) return lines(i.itemListElement);
    return String(i.text || i.name || (typeof i === "string" ? i : "")).split(/\n|<br\s*\/?>/i).map((s) => plain(s)).filter(Boolean);
  });
}
function iso(v: any) {
  const m = String(v || "").match(/^PT(?:(\d+)H)?(?:(\d+)M)?/i);
  if (!m || (!m[1] && !m[2])) return "";
  const min = (+(m[1] || 0)) * 60 + +(m[2] || 0);
  return min >= 60 ? `${Math.floor(min / 60)} h${min % 60 ? " " + (min % 60) : ""}` : `${min} min`;
}

async function page(u: URL, french = true): Promise<any> {
  const { html, url } = await get(u.href);
  // Le blog existe en français : on prend cette version.
  if (french) {
    const fr = html.match(/<link[^>]+hreflang=["']fr(?:-[a-z]+)?["'][^>]*>/i)?.[0]?.match(/href=["']([^"']+)["']/i)?.[1];
    if (fr && new URL(fr, url).href !== url && !/^fr/i.test(html.match(/<html[^>]+lang=["']([^"']+)/i)?.[1] || "")) {
      try { return await page(new URL(entities(fr), url), false); } catch { /* on garde la page lue */ }
    }
  }
  const image = meta(html, "og:image");
  for (const m of html.matchAll(/<script[^>]+application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) {
    let r;
    try { r = findRecipe(JSON.parse(m[1])); } catch { continue; }
    if (!r) continue;
    const ingredients = lines(r.recipeIngredient), steps = lines(r.recipeInstructions);
    if (!ingredients.length && !steps.length) continue;
    const imgs = [r.image].flat().map((x: any) => x?.url || x).filter((x: any) => typeof x === "string");
    const video = [r.video].flat().map((v: any) => v?.contentUrl || "").find((v: string) => /^https:\/\//.test(v)) || "";
    return {
      structured: {
        title: plain(String(r.name || "")), ingredients, steps,
        servings: String(r.recipeYield ? [r.recipeYield].flat()[0] : "").match(/\d+/)?.[0] || "",
        prep: iso(r.prepTime), cook: iso(r.cookTime),
        category: [r.recipeCategory].flat()[0] || "",
      },
      image: imgs[0] ? new URL(imgs[0], url).href : image,
      source: u.hostname.replace(/^www\./, ""),
      url, video,
    };
  }
  const body = (html.match(/<article[\s\S]*?<\/article>/i)?.[0] || html.match(/<main[\s\S]*?<\/main>/i)?.[0] || html)
    .replace(/<(script|style|nav|footer|header|aside|form|svg|noscript)[\s\S]*?<\/\1>/gi, "");
  return { text: (meta(html, "og:title") + "\n" + plain(body)).slice(0, 24000), image, source: u.hostname.replace(/^www\./, "") };
}

// --- Recette complète sur le site du créateur (lien Instagram). ---
const SOCIAL = /(^|\.)(instagram|facebook|fb|tiktok|youtube|youtu|pinterest|twitter|x|threads|whatsapp|t|linktr|beacons|lnk|snapchat|amazon|amzn)\.[a-z.]+$/i;
const STOP = new Set("this that with your from have will more like recipe recette recettes holiday holidays dish main easy best looking vegetarian vegan avec pour dans plus cette votre comment under post link bio blog french francais classic classique authentic authentique traditionnel traditional maison facile simple ultimate rapide quick".split(" "));
const STOP6 = new Set([...STOP].map((w) => w.replace(/(es|s)$/, "").slice(0, 6)));
// Petit dictionnaire anglais → français pour comparer une légende anglaise à un blog français.
const EN_FR: Record<string, string> = { mushroom: "champignon", chicken: "poulet", beef: "boeuf", pork: "porc", lamb: "agneau", carrot: "carotte",
  potato: "pomme", apple: "pomme", onion: "oignon", cheese: "fromage", salmon: "saumon", shrimp: "crevette", pasta: "pates", soup: "soupe",
  tart: "tarte", cake: "gateau", chocolate: "chocolat", lemon: "citron", garlic: "ail", leek: "poireau", pumpkin: "potiron", squash: "courge",
  spinach: "epinard", eggplant: "aubergine", zucchini: "courgette", strawberry: "fraise", pear: "poire", bread: "pain", stew: "ragout", lentil: "lentille", bean: "haricot", rice: "riz" };
const MEATS = ["boeuf", "beef", "poulet", "chicken", "porc", "pork", "agneau", "lamb", "veau", "canard", "duck", "saumon", "salmon", "thon", "crevette", "shrimp", "lardon", "jambon", "bacon"];
const stems = (s: string) => {
  const out = new Set<string>();
  for (const w of s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/œ/g, "oe").match(/[a-z]{3,}/g) || []) {
    const b = w.replace(/(es|s)$/, "");
    out.add(b.slice(0, 6));
    if (EN_FR[b]) out.add(EN_FR[b].slice(0, 6));
  }
  return out;
};
// Ressemblance entre la publication et une page : mots communs du titre, viande absente de la publication = pénalité.
function likeness(keys: Set<string>, title: string) {
  const t = stems(title);
  let score = 0;
  for (const w of t) if (w.length >= 4 && keys.has(w) && !STOP6.has(w)) score++;
  for (const m of MEATS) if (t.has(m.slice(0, 6)) && !keys.has(m.slice(0, 6))) score -= 2;
  return score;
}
const words = (s: string) => [...new Set(s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").match(/[a-z]{5,}/g) || [])].filter((w) => !STOP.has(w));
// 1) le site : lien de la bio Instagram (ou page « link in bio »), sinon recherche Google via Gemini.
async function creatorSite(handle: string, caption: string): Promise<string[]> {
  const sites: string[] = [];
  const add = (raw?: string) => { try { const u = new URL(raw || ""); if (/^https?:$/.test(u.protocol) && !SOCIAL.test(u.hostname) && !sites.includes(u.origin)) sites.push(u.origin); } catch { /* ignoré */ } };
  for (const m of caption.matchAll(/https?:\/\/[^\s"'<>]+/g)) add(m[0]);
  if (handle) {
    try {
      const r = await fetch(`https://i.instagram.com/api/v1/users/web_profile_info/?username=${encodeURIComponent(handle)}`, {
        headers: { "x-ig-app-id": "936619743392459", "User-Agent": BROWSER }, signal: AbortSignal.timeout(8000),
      });
      if (r.ok) {
        const user = (await r.json())?.data?.user || {};
        const links = [user.external_url, ...(user.bio_links || []).map((l: any) => l.url)].filter(Boolean);
        for (const l of links) {
          const host = (() => { try { return new URL(l).hostname; } catch { return ""; } })();
          if (/linktr\.ee|beacons\.ai|lnk\.bio|linkin\.bio|campsite\.bio|bio\.link/i.test(host)) {
            try { const { html } = await get(l); for (const m of html.matchAll(/href=["'](https?:\/\/[^"']+)["']/gi)) add(entities(m[1])); } catch { /* ignoré */ }
          } else add(l);
        }
      }
    } catch { /* Instagram ne répond pas */ }
  }
  return sites.slice(0, 3);
}
// 2) la page de la recette sur ce site (recherche WordPress gratuite), sinon Google via Gemini.
async function blogRecipe(found: any, title = "") {
  const head = found.text.split(/[.!?\n]/).slice(0, 3).join(" ") + " " + title;
  const keys = stems(head + " " + found.text.slice(0, 600));
  const terms = [...new Set([title, ...words(head).sort((a, b) => b.length - a.length).slice(0, 3)].filter(Boolean))];
  let best: any, bestScore = 0;
  const tried = new Set<string>();
  const tryPage = async (href: string, slugHint = "") => {
    if (tried.has(href) || tried.size >= 6) return;
    if (likeness(keys, slugHint || decodeURIComponent(new URL(href).pathname).replace(/[-/_]/g, " ")) < 1) return;
    tried.add(href);
    try {
      const r = await page(await safeTarget(href));
      if (!r?.structured || r.structured.ingredients.length < 3 || r.structured.steps.length < 2) return;
      const sc = likeness(keys, r.structured.title + " " + r.url.replace(/[-/_]/g, " "));
      if (sc > bestScore) { best = r; bestScore = sc; }
    } catch { /* page suivante */ }
  };
  for (const site of await creatorSite(found.handle || "", found.text)) {
    for (const t of terms) {
      try {
        const { html } = await get(`${site}/wp-json/wp/v2/search?search=${encodeURIComponent(t)}&per_page=5&subtype=post`, BROWSER);
        for (const h of JSON.parse(html)) if (typeof h?.url === "string") await tryPage(h.url, String(h.title || "") + " " + h.url);
      } catch { /* pas WordPress ou rien trouvé */ }
      if (bestScore >= 2) return best;
    }
  }
  if (best) return best;
  // Dernier recours : demander à Google (via Gemini) le lien de la recette sur le site du créateur.
  try {
    const t = await gemini([{ text: `Trouve l'adresse exacte de cette recette sur le site ou blog personnel de son auteur (pas Instagram, Pinterest ni YouTube). Auteur Instagram : @${found.handle || "?"}. Légende : ${found.text.slice(0, 1200)}\nRéponds uniquement par l'URL, ou NONE.` }], true);
    for (const m of String(t).matchAll(/https:\/\/[^\s"'<>)\]]+/g)) {
      try { if (SOCIAL.test(new URL(m[0]).hostname)) continue; } catch { continue; }
      await tryPage(m[0], m[0].replace(/[-/_]/g, " ") + " " + title);
    }
  } catch { /* pas de clé ou pas trouvé */ }
  return best;
}

const schema = {
  type: "OBJECT",
  properties: {
    isRecipe: { type: "BOOLEAN" },
    title: { type: "STRING" },
    category: { type: "STRING", enum: CATEGORIES },
    servings: { type: "INTEGER" },
    prep: { type: "STRING" },
    cook: { type: "STRING" },
    ingredients: { type: "ARRAY", items: { type: "STRING" } },
    steps: { type: "ARRAY", items: { type: "STRING" } },
  },
  required: ["isRecipe", "title", "category", "ingredients", "steps"],
};
const RULES = `Tu extrais une recette pour un carnet personnel en français. Mode strict : garde UNIQUEMENT l'essentiel pour cuisiner.
Titre : le nom du plat, 2 à 6 mots, sans adjectif publicitaire (ex. « Bourguignon de champignons »).
Ingrédients : un par ligne, « quantité unité ingrédient » (ex. « 200 g de farine »), en unités métriques. Pas de marque, pas de commentaire entre parenthèses sauf s'il change l'achat (ex. « (ou huile d'olive) »). Garde exactement les quantités, n'invente rien.
Étapes : 8 au plus, dans l'ordre, sans numéro. Une action par étape, 20 mots au plus, à l'impératif. Garde toutes les températures, durées et quantités utiles. Fusionne les micro-étapes.
Supprime tout le reste : anecdotes (« personnellement… »), introduction, conseils de service facultatifs, marketing, hashtags, emojis, mentions @, appels à commenter ou à s'abonner.
Si la source est dans une autre langue, traduis en français. portions = 0 si inconnu ; prep et cook au format « 15 min » ou vide.
Si aucune recette n'est présente (par exemple « recette en commentaire » ou « lien en bio »), isRecipe = false et listes vides.`;

async function gemini(parts: any[], search = false) {
  const key = Deno.env.get("GEMINI_API_KEY");
  if (!key) throw new NoKey("Analyse indisponible (clé manquante).");
  for (const model of MODELS) {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: "POST",
      headers: { "x-goog-api-key": key, "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: RULES }] },
        contents: [{ role: "user", parts }],
        ...(search
          ? { tools: [{ google_search: {} }], generationConfig: { temperature: 0 } }
          : { generationConfig: { temperature: 0.1, responseMimeType: "application/json", responseSchema: schema } }),
      }),
      signal: AbortSignal.timeout(45000),
    });
    if (r.ok) {
      const j = await r.json();
      const t = j.candidates?.[0]?.content?.parts?.map((p: any) => p.text || "").join("") || "{}";
      return search ? t : JSON.parse(t);
    }
    if (r.status === 429) throw new Problem("Trop d'imports d'un coup. Réessayez dans une minute.");
    if (r.status !== 404 && r.status !== 400) break;
  }
  throw new Problem("Analyse indisponible pour le moment.");
}

function clean(x: any) {
  const list = (a: any) => (Array.isArray(a) ? a.map((s) => String(s).trim()).filter(Boolean).slice(0, 80) : []);
  return {
    title: String(x.title || "").trim().slice(0, 140),
    category: CATEGORIES.includes(x.category) ? x.category : "Plat principal",
    servings: x.servings > 0 && x.servings < 100 ? String(Math.round(x.servings)) : "",
    prep: String(x.prep || "").trim().slice(0, 30),
    cook: String(x.cook || "").trim().slice(0, 30),
    ingredients: list(x.ingredients),
    steps: list(x.steps),
  };
}

async function run(body: any) {
  try {
    if (Array.isArray(body.images) && body.images.length) {
      const imgs = body.images.slice(0, 8).filter((i: any) => typeof i?.data === "string" && /^image\/(jpeg|png|webp)$/.test(i.mime));
      if (imgs.reduce((n: number, i: any) => n + i.data.length, 0) > 9_000_000) throw new Problem("Images trop lourdes.");
      const r = clean(await gemini([{ text: "Captures d'écran d'une recette, dans l'ordre :" }, ...imgs.map((i: any) => ({ inlineData: { mimeType: i.mime, data: i.data } }))]));
      if (!r.ingredients.length && !r.steps.length) throw new Problem("Aucune recette lisible sur ces captures.");
      return json({ kind: "recipe", ...r, source: "Captures" });
    }
    if (typeof body.text === "string" && body.text.trim()) {
      const r = clean(await gemini([{ text: body.text.slice(0, 24000) }]));
      if (!r.ingredients.length && !r.steps.length) throw new Problem("Ce texte ne contient pas de recette.");
      return json({ kind: "recipe", ...r });
    }
    const u = await safeTarget(String(body.url || ""));
    const ig = /(^|\.)instagram\.com$/i.test(u.hostname);
    let found: any = ig ? await instagram(u) : await page(u);
    let pre: any;
    if (ig) {
      try { pre = clean(await gemini([{ text: found.text }])); } catch { /* sans clé : recherche sur la légende seule */ }
      const blog = await blogRecipe(found, pre?.title || "");
      if (blog) found = { ...blog, source: blog.source + " · blog de l’auteur", video: blog.video, igUrl: u.href };
    }
    let r;
    if (found.structured) {
      r = found.structured;
      // Mode strict : on resserre aussi les recettes déjà structurées (titre, ingrédients, étapes).
      try {
        const short = clean(await gemini([{ text: `Titre : ${r.title}\nPortions : ${r.servings}\nIngrédients :\n${r.ingredients.join("\n")}\nÉtapes :\n${r.steps.join("\n")}` }]));
        if (short.ingredients.length && short.steps.length) r = { ...r, ...short, servings: short.servings || r.servings, prep: short.prep || r.prep, cook: short.cook || r.cook };
      } catch { r = { ...r, steps: r.steps.filter((x: string) => !/^(personnellement|perso|astuce|note|bon app)/i.test(x)) }; }
      if (!CATEGORIES.includes(r.category)) r.category = "Plat principal";
    } else {
      try {
        r = pre || clean(await gemini([{ text: found.text }]));
      } catch (e) {
        if (!(e instanceof NoKey)) throw e;
        return json({ kind: "text", text: found.text, source: found.source, photo: await picture(found.image), photoUrl: found.image || "", video: ig ? u.href : "" });
      }
      if (!r.ingredients.length && !r.steps.length)
        throw new Problem(ig ? "La légende ne contient pas la recette (souvent « en commentaire » ou « en bio »). Faites des captures." : "Pas de recette trouvée sur cette page.");
    }
    const video = found.video || (ig ? u.href : "");
    return json({ kind: "recipe", ...r, source: found.source, photo: await picture(found.image), photoUrl: found.image || "",
      url: found.igUrl ? found.url : "", video, videoDirect: /\.(mp4|webm|m4v)(\?|$)/i.test(video) });
  } catch (e) {
    if (e instanceof NoKey) return json({ error: e.message, nokey: true }, 503);
    return json({ error: e instanceof Problem ? e.message : "Lecture impossible : " + String(e).slice(0, 160) }, 422);
  }
}

// --- Accès : compte Supabase connecté (JWT) ET membre de la famille. ---
// Le JWT est vérifié par Supabase Auth (/auth/v1/user), l'appartenance par la fonction SQL is_member().
const APPS = ["recettes", "household", "moi"]; // « recettes » n'existe pas encore dans members : sans effet tant qu'il n'est pas ajouté.
async function caller(req: Request): Promise<{ id: string } | Response> {
  const auth = (req.headers.get("Authorization") || "").trim();
  const token = auth.match(/^Bearer\s+(\S+)$/i)?.[1] || "";
  // La clé publique seule n'est pas une connexion : il faut un jeton de session (3 parties séparées par des points).
  if (!token || token.split(".").length !== 3 || token === PUBLISHABLE)
    return json({ error: "Connectez-vous pour utiliser l’import en ligne.", auth: "login" }, 401);
  const base = Deno.env.get("SUPABASE_URL") || "";
  const key = Deno.env.get("SUPABASE_ANON_KEY") || PUBLISHABLE;
  if (!base) return json({ error: "Service mal configuré." }, 500);
  const headers = { apikey: key, Authorization: "Bearer " + token, "Content-Type": "application/json" };
  const who = await fetch(base + "/auth/v1/user", { headers, signal: AbortSignal.timeout(8000) }).catch(() => null);
  if (!who?.ok) return json({ error: "Session expirée. Reconnectez-vous pour utiliser l’import en ligne.", auth: "login" }, 401);
  const user = await who.json().catch(() => ({}));
  if (!user?.id) return json({ error: "Session expirée. Reconnectez-vous pour utiliser l’import en ligne.", auth: "login" }, 401);
  for (const a of APPS) {
    const m = await fetch(base + "/rest/v1/rpc/is_member", { method: "POST", headers, body: JSON.stringify({ a }), signal: AbortSignal.timeout(8000) }).catch(() => null);
    if (m?.ok && (await m.json().catch(() => false)) === true) return { id: user.id };
  }
  return json({ error: "Ce compte n’a pas accès à l’import en ligne des recettes.", auth: "member" }, 403);
}

// --- Limite de débit par utilisateur : 8 imports par minute et 40 par heure. ---
// Compteur en mémoire de l'instance : il suffit à freiner un usage abusif d'un compte ;
// une instance neuve repart de zéro (limite « au mieux », sans table ni service payant).
const LIMITS = [{ ms: 60_000, max: 8 }, { ms: 3_600_000, max: 40 }];
const hits = new Map<string, number[]>();
function limited(id: string, now = Date.now()) {
  const list = (hits.get(id) || []).filter((t) => now - t < LIMITS[LIMITS.length - 1].ms);
  const over = LIMITS.find((l) => list.filter((t) => now - t < l.ms).length >= l.max);
  if (!over) list.push(now);
  hits.set(id, list);
  if (hits.size > 500) for (const [k, v] of hits) if (!v.length || now - v[v.length - 1] > 3_600_000) hits.delete(k);
  return over ? Math.ceil(over.ms / 60_000) : 0;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "Méthode non permise." }, 405);
  const who = await caller(req);
  if (who instanceof Response) return who;
  const wait = limited(who.id);
  if (wait) return json({ error: wait === 1 ? "Trop d’imports en peu de temps. Réessayez dans une minute." : "Limite d’imports atteinte pour l’heure. Réessayez plus tard." }, 429);
  let body;
  try { body = await req.json(); } catch { return json({ error: "Requête illisible." }, 400); }
  return run(body);
});
