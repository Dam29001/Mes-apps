// Fonction Supabase "recipe-import" pour Core Memory Meals.
// Lit une page, un Reel Instagram ou une vidéo YouTube, des fichiers joints ou une dictée,
// puis demande à Gemini de ne garder que l'essentiel : titre, portions, temps, ingrédients, étapes.
// Vidéo : vérifications de la moins chère à la plus chère en jetons (légende, site du créateur, commentaires,
// puis la vidéo : texte à l'écran, paroles, gestes). On s'arrête dès que la recette est complète.
// Chacune est annoncée à l'app dès qu'elle est faite. Ce qui manque est dit, jamais inventé.
// La clé Gemini reste secrète (GEMINI_API_KEY). Seule une lecture en cours est notée, le temps que l'app la reprenne.
const PUBLISHABLE = "sb_publishable_VSal70syHDNt3GMsVMKPxw_oe31qY58";
// gemini-2.5-flash n'est plus dans la liste : Google le renvoie vers 3.5 flash-lite, ce serait essayer deux fois le même.
const MODELS = [...new Set([Deno.env.get("GEMINI_MODEL"), "gemini-3.8-flash", "gemini-3.5-flash-lite", "gemini-helium"].filter(Boolean))] as string[];
const CATEGORIES = ["Petit déjeuner", "Entrée", "Plat principal", "Pâtes", "Salade", "Soupe", "Accompagnement", "Dessert", "Goûter", "Apéritif", "Boisson", "Sauce"];
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Expose-Headers": "x-extraits",
};
const json = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...CORS, "Content-Type": "application/json" } });
const BROWSER = "Mozilla/5.0 (Linux; Android 15; Pixel 9a) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36";

class Problem extends Error { checks?: Check[]; }
type Check = { id: string; ok: boolean; note: string };
type Say = (c: Check) => void;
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

const b64 = (buf: Uint8Array) => {
  let bin = "";
  for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode(...buf.subarray(i, i + 0x8000));
  return btoa(bin);
};
// Vidéo courte (14 Mo au plus) pour la montrer à Gemini : texte à l'écran et paroles.
async function movie(url: string, pourquoi?: (raison: string) => void) {
  const v = await octets(url, pourquoi);
  return v ? { inlineData: { mimeType: v.type, data: b64(v.buf) } } : null;
}
const LOURDE = 14_000_000;
async function octets(url: string, pourquoi?: (raison: string) => void) {
  if (!url) { pourquoi?.("vidéo non donnée par Instagram"); return null; }
  try {
    const { r } = await safeFetch(url, { headers: { "User-Agent": BROWSER }, signal: AbortSignal.timeout(25000) });
    const type = (r.headers.get("Content-Type") || "").split(";")[0];
    if (!r.ok || !type.startsWith("video/")) { await r.body?.cancel(); pourquoi?.("vidéo refusée par Instagram"); return null; }
    if (+(r.headers.get("Content-Length") || 0) > LOURDE) { await r.body?.cancel(); pourquoi?.("vidéo trop lourde"); return null; }
    const buf = new Uint8Array(await r.arrayBuffer());
    if (buf.length > LOURDE) pourquoi?.("vidéo trop lourde");
    return buf.length && buf.length <= LOURDE ? { type, buf } : null;
  } catch { pourquoi?.("vidéo trop lente à charger"); return null; }
}
// Secours facultatif : si le secret FIRECRAWL_API_KEY existe, Firecrawl lit la publication et ses commentaires.
async function service(capability: string, options: Record<string, unknown>) {
  const key = (Deno.env.get("FIRECRAWL_API_KEY") || "").match(/fc-[\w-]{8,}/)?.[0]; // une ligne entière collée par erreur marche aussi
  if (!key) return null;
  // Une panne passagère ne doit pas faire perdre un Reel : un second essai, sauf si la demande elle-même est refusée.
  for (let essai = 0; essai < 2; essai++) try {
    const r = await fetch("https://api.firecrawl.dev/v2/scrape", {
      method: "POST", headers: { Authorization: "Bearer " + key, "Content-Type": "application/json" },
      body: JSON.stringify({ alexandria: { provider: "scrapecreators", capability, options } }), signal: AbortSignal.timeout(30000),
    });
    const d = r.ok ? (await r.json())?.data?.alexandria?.[0]?.data ?? null : null;
    if (d) return d;
    console.warn("firecrawl", capability, r.status);
    if (r.status >= 400 && r.status < 500 && r.status !== 429) return null;
  } catch (e) { console.warn("firecrawl", capability, (e as Error).name); }
  return null;
}
const unescapeJs = (s: string) => { let t = s; for (let i = 0; i < 2 && t.includes("\\"); i++) { try { t = JSON.parse('"' + t.replace(/(?<!\\)"/g, '\\"') + '"'); } catch { t = t.replace(/\\u0026/g, "&").replace(/\\\//g, "/"); } } return t; };

// Instagram : la page d'intégration « captioned » contient la légende complète et l'image.
async function instagram(u: URL) {
  const code = u.pathname.match(/\/(?:p|reels?|tv)\/([\w-]+)/)?.[1];
  if (!code) throw new Problem("Lien Instagram sans publication. Partage la publication elle-même.");
  let caption = "", image = "", author = "", handle = "", video = "", hidden = false, photos: string[] = [];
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
    video = unescapeJs(html.match(/video_url\\*"\s*:\s*\\*"(https?:.+?)\\*"/)?.[1] || "");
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
  if (!caption.trim() || !video) {
    const m = (await service("instagram/post", { url: `https://www.instagram.com/p/${code}/`, include_play_count: false }))?.data?.xdt_shortcode_media;
    if (m) {
      caption = caption.trim() || m.edge_media_to_caption?.edges?.[0]?.node?.text || "";
      video ||= m.video_url || ""; image ||= m.display_url || m.thumbnail_src || ""; author ||= m.owner?.username || ""; handle ||= m.owner?.username || "";
      // Carrousel : pas de vidéo, la recette est souvent écrite sur les photos.
      photos = (m.edge_sidecar_to_children?.edges || []).map((e: any) => (e.node?.is_video ? "" : String(e.node?.display_url || "")));
    }
  }
  hidden = !caption.trim() && !video;
  handle ||= caption.match(/@([\w.]{3,30})/)?.[1] || "";
  return { text: caption, image, video, photos, vue: +(u.searchParams.get("img_index") || 0), hidden, handle: handle.replace(/^@/, ""), author: handle || author, source: author ? "Instagram · " + author : "Instagram",
    comments: async () => {
      const d = await service("instagram/post-comments", { url: `https://www.instagram.com/p/${code}/` });
      const l = (d?.comments || []).flatMap((c: any) => [c, ...(c.replies || [])]);
      // Les réponses du créateur d'abord : c'est là que se cache la recette.
      return l.sort((a: any, b: any) => +(b.user?.username === handle) - +(a.user?.username === handle)).map((c: any) => String(c.text || "").trim()).filter(Boolean).slice(0, 60);
    } };
}

// YouTube : la description, puis la vidéo elle-même (Gemini lit une vidéo publique par son adresse).
async function youtube(u: URL) {
  const id = u.hostname.endsWith("youtu.be") ? u.pathname.slice(1) : u.searchParams.get("v") || u.pathname.match(/\/(?:shorts|embed|live)\/([\w-]+)/)?.[1] || "";
  if (!/^[\w-]{6,20}$/.test(id)) throw new Problem("Lien YouTube sans vidéo.");
  const link = "https://www.youtube.com/watch?v=" + id;
  let title = "", author = "", text = "";
  try { const j = JSON.parse((await get("https://www.youtube.com/oembed?format=json&url=" + encodeURIComponent(link))).html); title = j.title || ""; author = j.author_name || ""; } catch { /* vidéo privée ou retirée */ }
  try { const { html } = await get(link); text = unescapeJs(html.match(/"shortDescription":"((?:[^"\\]|\\.)*)"/)?.[1] || "") || meta(html, "og:description"); } catch { /* page de consentement */ }
  return { text: [title, text].filter(Boolean).join("\n"), image: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`, handle: "", author, hidden: false, part: { fileData: { fileUri: link } }, video: "", source: author ? "YouTube · " + author : "YouTube", comments: async () => [] as string[] };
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
// Photos que le site montre à chaque étape : [texte de l'étape, adresse de sa photo ou ""].
function photosDuSite(v: any, base: string): [string, string][] {
  return [v].flat().filter(Boolean).flatMap((i: any): [string, string][] => {
    if (i.itemListElement) return photosDuSite(i.itemListElement, base);
    const src = [i.image].flat().map((x: any) => x?.url || x?.contentUrl || x).find((x: any) => typeof x === "string" && x) || "";
    let photo = ""; try { const u = src && new URL(src, base); if (u && u.protocol === "https:") photo = u.href; } catch { /* sans photo */ }
    return lines(i).map((t) => [t, photo]);
  });
}
// Les étapes ont pu être raccourcies ou regroupées : chaque photo suit les mots de son étape, dans l'ordre. Dans le doute, pas de photo.
export function photosDesEtapes(steps: string[], site: [string, string][] = []): string[] {
  if (!site.some(([, p]) => p)) return [];
  const utiles = (t: string) => new Set([...stems(t)].filter((w) => !/^(?:les?|des?|une?|dans?|aux|avec|sur|pour|puis?|tres|bien|son|ses|leur|que|qui|est|tout|jusqu|the|and|with|into)$/.test(w)));
  const mots = site.map(([t]) => utiles(t)); let la = 0;
  const l = steps.map((s) => {
    const m = utiles(s); let ou = -1, mieux = 0;
    for (let i = la; i < site.length; i++) {
      const communs = [...m].filter((x) => mots[i].has(x)).length, note = site[i][0] === s ? 2 : communs / Math.max(1, Math.min(m.size, mots[i].size));
      if ((note === 2 || communs >= 2 && note >= 0.4) && note > mieux) { ou = i; mieux = note; }
    }
    if (ou < 0) return ""; la = ou; return site[ou][1];
  });
  return l.some(Boolean) ? l : [];
}
function iso(v: any) {
  const m = String(v || "").match(/^PT(?:(\d+)H)?(?:(\d+)M)?/i);
  if (!m || (!m[1] && !m[2])) return "";
  const min = (+(m[1] || 0)) * 60 + +(m[2] || 0);
  return min >= 60 ? `${Math.floor(min / 60)} h${min % 60 ? " " + (min % 60) : ""}` : `${min} min`;
}

// Temps total ; si une longue pause est comprise (nuit au frais), on montre la préparation et on note le reste.
function times(r: any) {
  const total = iso(r.totalTime), long = /^(\d+) h/.test(total) && +total.split(" ")[0] >= 3;
  return long && iso(r.prepTime) ? { total: "", repos: total } : { total, repos: "" };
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
        prep: iso(r.prepTime), cook: iso(r.cookTime), ...times(r),
        kcal: String(r.nutrition?.calories || "").match(/\d+/)?.[0] || "", proteines: String(r.nutrition?.proteinContent || "").match(/\d+/)?.[0] || "",
        category: [r.recipeCategory].flat()[0] || "",
      },
      author: [r.author].flat().map((a: any) => a?.name || (typeof a === "string" ? a : "")).find(Boolean) || "",
      french: /^fr/i.test(html.match(/<html[^>]+lang=["']([^"']+)/i)?.[1] || ""),
      image: imgs[0] ? new URL(imgs[0], url).href : image,
      etapes: photosDuSite(r.recipeInstructions, url),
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
const VERS_SITE = /\b(?:blog|site|website)\b|https?:\/\/|(?<![@\w.-])[\w-]+\.(?:com|fr|ch|be|net|org)\b/i;
const VERS_BIO = /\b(?:en|dans|in|sur)\s+(?:(?:la|ma|mon|notre|my|the|our)\s+)?(?:bio|profile?)\b/i;
// Un texte ressemble à une recette : une quantité (hors valeurs nutritives), une liste, ou au moins deux gestes de cuisine. Gratuit, sans IA.
const QUANTITE = /(?:\d|[¼½¾⅓⅔])\s*(?:kg|gr?|grammes?|ml|cl|dl|l|litres?|cs|cc|c\.?\s?à|cuill\p{L}*|cuiller\p{L}*|tbsp|tsp|cups?|oz|lbs?|gousses?|pinc[ée]es?|tranches?|sachets?|[œo]e?ufs?|eggs?|cloves?)(?![\p{L}\d])/iu;
const GESTES = /\b(?:melang|ajout|cuire|cuis(?!in)|enfourn|decoup|coupe|eminc|revenir|mijot|verse[zr]?\b|prechauff|fouett|petri|hach|epluch|rape|etale|mixe|stir|bake|chop|whisk|simmer|fry|preheat|boil|pour (?:the|in|over)\b)/g;
function sembleRecette(t: string) {
  if (QUANTITE.test(t.replace(/\d+\s*(?:g|gr|kcal)?\s*(?:de\s+|of\s+)?(?:prot|glucide|lipide|carb|fat|fibre)\p{L}*/giu, " "))) return true;
  if (/(?:ingr[ée]dients?|zutaten|pr[ée]paration|[ée]tapes)[^\n]{0,20}(?::|\n)/i.test(t) || (t.match(/^\s*(?:[-•·*–▪]|\d{1,2}\s*[.)]?\s)\s*\p{L}/gmu) || []).length >= 3) return true;
  return new Set(t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").match(GESTES) || []).size >= 2;
}
const words = (s: string) => [...new Set(s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").match(/[a-z]{5,}/g) || [])].filter((w) => !STOP.has(w));
// 1) le site : lien de la bio Instagram (ou page « link in bio »).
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
// 2) la page de la recette sur ce site (recherche WordPress gratuite), sinon Google via Gemini si la légende parle du blog ou du site.
// « sur » : au moins deux mots du plat en commun, ou tout le titre. Un titre moins proche n'est gardé qu'en réserve.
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
      if (sc > bestScore) {
        const titre = r.structured.title + " " + new URL(r.url).pathname.replace(/[-/_]/g, " "), mots = [...stems(r.structured.title)].filter((w) => w.length >= 4 && !STOP6.has(w));
        best = { ...r, sur: likeness(keys, titre) >= 2 || (mots.length > 0 && mots.every((w) => keys.has(w))) }; bestScore = sc;
      }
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
  // Demander à Google (via Gemini) coûte un appel : seulement si la légende renvoie au blog ou au site.
  if (VERS_SITE.test(found.text)) try {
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
Une quantité absente de la source reste absente : écris l'ingrédient seul. Ne complète jamais avec tes connaissances.
Si aucune recette n'est présente (par exemple « recette en commentaire » ou « lien en bio »), isRecipe = false et listes vides.`;

const part = { type: "OBJECT", properties: { recette: { type: "BOOLEAN" }, note: { type: "STRING" }, ingredients: { type: "ARRAY", items: { type: "STRING" } }, steps: { type: "ARRAY", items: { type: "STRING" } } }, required: ["recette", "note", "ingredients", "steps"] };
const filmSchema = { type: "OBJECT", properties: { title: { type: "STRING" }, servings: { type: "INTEGER" }, ecran: part, paroles: part,
  gestes: { type: "ARRAY", items: { type: "OBJECT", properties: { moment: { type: "STRING" }, geste: { type: "STRING" }, net: { type: "BOOLEAN" } }, required: ["moment", "geste", "net"] } }, motcle: { type: "STRING" } }, required: ["title", "ecran", "paroles", "gestes"] };
const FILM = `Regarde et écoute cette vidéo de cuisine. Sépare deux sources.
« ecran » : uniquement ce qui est ÉCRIT à l'image (sous-titres, étiquettes, listes). « paroles » : uniquement ce qui est DIT à voix haute (pas les chansons).
Pour chacune : recette = vrai si elle donne des ingrédients ou des étapes ; note = 2 à 5 mots en français (ex. « ingrédients et gestes », « musique seulement », « aucun texte ») ; ingredients et steps selon tes règles, sans rien déduire de l'image.
« gestes » : ce que la personne FAIT à l'image, dans l'ordre, 10 au plus. moment = MM:SS où on le voit ; geste = une action à l'impératif (tutoiement), 16 mots au plus, avec les ingrédients de la légende que tu reconnais ; net = vrai seulement si tu vois clairement l'action.
Dans « gestes », aucune durée, température ni quantité, sauf si elle est écrite ou dite. Ce qui n'est pas montré n'existe pas : ne comble aucun trou. Ignore la dégustation et la présentation.
motcle : le mot à écrire en commentaire pour recevoir la recette, si la vidéo le demande, sinon vide.`;
const voixSchema = { type: "OBJECT", properties: { titre: { type: "STRING" }, categorie: { type: "STRING", enum: CATEGORIES }, portions: { type: "STRING" }, prep: { type: "STRING" }, cuisson: { type: "STRING" },
  ingredients: { type: "ARRAY", items: { type: "OBJECT", properties: { nom: { type: "STRING" }, quantite: { type: "STRING" } }, required: ["nom", "quantite"] } }, etapes: { type: "ARRAY", items: { type: "STRING" } } }, required: ["titre", "categorie", "ingredients", "etapes"] };
const VOIX = `Quelqu'un raconte SA recette à voix haute, dans le désordre. Range-la, sans rien ajouter.
ingredients : tous ceux cités, dans l'ordre d'utilisation. « nom » sans quantité ni article, « quantite » exactement comme elle est dite, chiffres en chiffres (« 400 g », « 1 cuillère », « 2 ») ; chaîne vide si elle n'est pas dite. N'estime jamais une quantité.
etapes : dans l'ordre logique de A à Z, une action par étape, 16 mots au plus, à l'impératif (tutoiement), avec durées et températures dites. N'invente aucune étape.
portions, prep, cuisson : seulement s'ils sont dits, sinon vide. titre : 2 à 6 mots. « Combien de … ? » suivi d'une réponse = la quantité de cet ingrédient. Une correction (« non, plutôt 300 ») remplace la valeur d'avant.`;
// Combo : un ingrédient ou un accompagnement est remplacé dans une recette du carnet. L'app montre l'écart avant de l'appliquer.
const ADAPTER = `Tu adaptes une recette existante, en français : un élément est remplacé par un autre.
Retire l'élément de la liste d'ingrédients et de toutes les étapes, avec ce qui ne servait qu'à lui (son liquide de cuisson, sa garniture).
Ajoute le remplaçant avec des quantités réalistes pour le même nombre de personnes, et les étapes, durées et températures pour le préparer, au bon moment de la recette.
Toutes les autres lignes restent mot pour mot : ne reformule pas, ne change aucune quantité, n'ajoute rien d'autre.
Ingrédients : un par ligne, « quantité unité ingrédient », unités métriques. Étapes nouvelles : une action, 20 mots au plus, à l'impératif (tutoiement).
title : le nom du plat adapté, 2 à 6 mots. isRecipe = false si le remplacement n'a pas de sens ou n'est pas comestible.`;
// Mixer : deux recettes existantes. L'IA ne renvoie que des numéros de lignes ; l'app recopie le texte d'origine. Rien ne peut donc être inventé.
const nombres = { type: "ARRAY", items: { type: "INTEGER" } };
const mixSchema = { type: "OBJECT", properties: { possible: { type: "BOOLEAN" }, retireIngredients: nombres, retireEtapes: nombres, ajouteIngredients: nombres, ajouteEtapes: nombres }, required: ["possible", "retireIngredients", "retireEtapes", "ajouteIngredients", "ajouteEtapes"] };
const MIXER = `Deux recettes, A et B, aux lignes numérotées. La demande dit quel élément de A est remplacé par un élément de B, ou simplement ajouté. Réponds uniquement par des numéros de lignes.
retireIngredients et retireEtapes : lignes de A qui ne servent qu'à l'élément retiré, avec son liquide de cuisson et sa garniture. Un ingrédient de A encore utile ailleurs reste. Une étape de A qui parle aussi d'autre chose, comme le dressage, reste. Rien à retirer si la demande est un simple ajout.
ajouteIngredients et ajouteEtapes : lignes de B nécessaires pour préparer l'élément demandé, du début à la fin. Si l'élément est tout le plat B, prends toutes ses lignes de cuisine. Laisse la publicité, les conseils et les appels à commenter.
possible = faux si l'élément à retirer n'est pas dans A ou si l'élément demandé n'est pas dans B.`;
const plateSchema = { type: "OBJECT", properties: { box_2d: { type: "ARRAY", items: { type: "INTEGER" } } }, required: ["box_2d"] };

async function gemini(parts: any[], search = false, how: { rules?: string; schema?: any } = {}): Promise<any> {
  const key = Deno.env.get("GEMINI_API_KEY");
  if (!key) throw new NoKey("Analyse indisponible (clé manquante).");
  // Un modèle refuse, sature ou tarde : on passe au suivant, puis on retente une fois ceux qui saturaient.
  const debut = Date.now(), raisons: string[] = [];
  let essais = MODELS;
  for (let tour = 0; tour < 2 && essais.length; tour++) {
    const encore: string[] = [];
    for (const model of essais) {
      const reste = 100_000 - (Date.now() - debut); if (reste < 5_000) break;
      try {
        const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
          method: "POST",
          headers: { "x-goog-api-key": key, "Content-Type": "application/json" },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: how.rules || RULES }] },
            contents: [{ role: "user", parts }],
            ...(search
              ? { tools: [{ google_search: {} }], generationConfig: { temperature: 0 } }
              : { generationConfig: { temperature: 0.1, responseMimeType: "application/json", responseSchema: how.schema || schema } }),
          }),
          signal: AbortSignal.timeout(Math.min(60_000, reste)),
        });
        if (r.ok) {
          const j = await r.json();
          const t = j.candidates?.[0]?.content?.parts?.map((p: any) => p.text || "").join("") || "{}";
          return search ? t : JSON.parse(t);
        }
        raisons.push(`${model} ${r.status}`); await r.body?.cancel();
        if (r.status >= 500) encore.push(model);
      } catch (e) { raisons.push(`${model} ${(e as Error).name}`); }
    }
    essais = encore;
    if (essais.length && !tour) await new Promise((ok) => setTimeout(ok, 1500));
  }
  console.warn("gemini", raisons.join(", ")); // la cause reste dans les journaux, jamais la clé
  throw new Problem(raisons.length && raisons.every((x) => x.endsWith(" 429")) ? "Gemini a atteint sa limite gratuite. Réessaie dans une minute, ou demain." : "Gemini est surchargé. Réessaie dans une minute.");
}
// Sans Gemini : les ingrédients écrits dans une légende, repris mot pour mot. Rien n'est deviné, le reste est annoncé manquant.
function surLegende(t: string): Fiche | null {
  const l = t.split(/\n+/).map((x) => x.replace(/[\p{Extended_Pictographic}\uFE0F\u200D]/gu, " ").replace(/#[\p{L}\d_]+/gu, " ").replace(/\s@[\w.]+(?=\s*$)/, "").replace(/^[\s•·*–-]+/, "").replace(/\s+/g, " ").trim()).filter((x) => x.length > 1);
  const ingredients: string[] = []; let servings = "";
  for (const x of l) {
    const p = x.match(/(?:^pour\s+|\()(\d+)\s*(?:parts?|portions?|pi[èe]ces?|personnes?)/i); if (p) servings ||= p[1];
    if (p || /\d\s*kcal/i.test(x) || /^\d{1,2}\s*[.)]\s/.test(x)) continue;
    if (/livre de recettes|disponible|\blien\b|abonne|commente|enregistre/i.test(x)) { if (ingredients.length) break; continue; }
    if (x.length < 90 && (/^(?:\d|[¼½¾⅓⅔])/.test(x) || (ingredients.length && !/[.!?:]$/.test(x)))) ingredients.push(x);
  }
  const title = (l[0] || "").replace(/\s*recette\s*[^\p{L}]*$/iu, "").slice(0, 60);
  return ingredients.length > 1 ? { title, category: "Plat principal", servings, prep: "", cook: "", ingredients, steps: [] } : null;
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

// --- Ce qui manque pour cuisiner. ---
type Fiche = { title: string; category?: string; servings?: string; prep?: string; cook?: string; ingredients: string[]; steps: string[] };
const DOSE = /\d|[¼½¾⅓⅔]|(?:^|[\s'’])(?:une?|demi|quelques|pinc[ée]e|go[uû]t|sel|poivre|huile|eau)(?=[\s,.]|$)/i;
function lacks(r?: Fiche | null) {
  const out: string[] = [], ing = r?.ingredients || [];
  if (ing.length < 2) out.push("les ingrédients");
  else if (ing.filter((l) => DOSE.test(l)).length < ing.length * 0.6) out.push("les quantités");
  if (!r?.steps?.length) out.push("les étapes");
  return out;
}
// Garde la fiche la plus complète et complète ses trous avec l'autre, liste par liste (jamais de mélange inventé).
const doses = (l: string[]) => l.filter((x) => DOSE.test(x)).length;
function merge(a: Fiche | null, b: Fiche | null): Fiche | null {
  if (!a || !b) return a || b;
  const category = a.category || b.category;
  const ingredients = doses(b.ingredients) > doses(a.ingredients) || (!a.ingredients.length && b.ingredients.length) ? b.ingredients : a.ingredients;
  const steps = a.steps.length >= 2 || a.steps.length >= b.steps.length ? a.steps : b.steps;
  return { ...b, ...a, category, title: a.title || b.title, servings: a.servings || b.servings, prep: a.prep || b.prep, cook: a.cook || b.cook, ingredients, steps };
}
const keyword = (t: string) => (t.match(/(?:comment(?:e|ez)?|[ée]cris|[ée]crivez|tape|tapez)\s+(?:le mot\s+|juste\s+|simplement\s+)?[«"“'‘]?\s*([\p{L}\d]{2,20})\s*[»"”'’]?/iu)?.[1] || "").replace(/^(?:moi|en|et|pour|si|la|le|ce|ta|ton|votre)$/i, "").toUpperCase();
// Chaque nombre d'une étape raccourcie doit exister dans la source : sinon on garde l'étape d'origine.
const nums = (l: string[]) => new Set(l.join(" ").replace(/,/g, ".").match(/\d+(?:\.\d+)?/g) || []);
const faithful = (short: string[], source: string[]) => { const n = nums(source); return [...nums(short)].every((x) => n.has(x)); };

async function plate(photo: string) {
  const m = photo.match(/^data:(image\/[a-z]+);base64,(.+)$/);
  if (!m) return undefined;
  try {
    const { box_2d: b } = await gemini([{ inlineData: { mimeType: m[1], data: m[2] } }, { text: "Encadre l'assiette, le bol ou le plat principal, bord compris. box_2d = [ymin, xmin, ymax, xmax] entre 0 et 1000." }], false, { rules: "Tu localises un objet dans une photo.", schema: plateSchema });
    const [y0, x0, y1, x1] = b.map((n: number) => n / 1000), r = (x1 - x0) / 2;
    return b.length === 4 && r > 0.12 && r < 0.6 && y1 > y0 ? { x: +((x0 + x1) / 2).toFixed(3), y: +((y0 + y1) / 2).toFixed(3), r: +Math.min(r, 0.5).toFixed(3) } : undefined;
  } catch { return undefined; }
}

// --- Un Reel ou une vidéo : de la vérification la moins chère à la plus chère, on s'arrête dès que la recette est complète. ---
const MAX_COMMENTAIRES = 6000, MAX_CONTEXTE = 1000; // caractères envoyés à Gemini
// Carrousel de photos : Gemini lit le texte écrit dessus. Plusieurs recettes : celle de la photo partagée (img_index), sinon la première.
async function carrousel(post: any, legende: string): Promise<Fiche | null> {
  const vues = await Promise.all(post.photos.slice(0, 20).map(async (x: string, i: number) => ({ n: i + 1, m: (await picture(x)).match(/^data:(image\/[a-z]+);base64,(.+)$/) })));
  const parts = vues.filter((x) => x.m).flatMap((x) => [{ text: `Photo ${x.n} :` }, { inlineData: { mimeType: x.m![1], data: x.m![2] } }]);
  if (!parts.length) return null;
  const r = await gemini([...parts, { text: `Ces photos viennent d'une même publication de cuisine. Lis la recette écrite dessus ; elle peut continuer sur la photo suivante. S'il y a plusieurs recettes, rends une seule recette : ${post.vue ? `celle de la photo ${post.vue}` : "la première complète"}, sans mélanger. Rien d'écrit : isRecipe = false.${legende ? "\nLégende, pour reconnaître le plat :\n" + legende.slice(0, MAX_CONTEXTE) : ""}` }]);
  return r.isRecipe === false ? null : clean(r);
}
async function film(u: URL, post: any, say: Say) {
  const legende = String(post.text || "").trim();
  let best: Fiche | null = null, dm = keyword(legende);
  const add = (r: Fiche | null) => { best = merge(best, r); return !lacks(best).length; };
  const read = (r: Fiche) => (r.ingredients.length || r.steps.length ? (lacks(r).length ? "sans " + lacks(r).map((x) => x.replace(/^les /, "")).join(" ni ") : "recette complète") : "");
  let done = false, clipLu = false, gestes: string[] = [];
  // 1. Légende. Elle renvoie au DM ou à la bio, sans rien qui ressemble à une recette : pas d'appel à Gemini.
  if (!legende) say({ id: "legende", ok: false, note: "non lisible" });
  else if ((dm || VERS_BIO.test(legende)) && !sembleRecette(legende)) say({ id: "legende", ok: false, note: dm ? "renvoie au DM" : "renvoie à la bio" });
  else {
    let r: Fiche;
    try { r = clean(await gemini([{ text: post.text }])); }
    catch (e) { const x = e instanceof NoKey ? null : surLegende(post.text); if (!x) throw e; r = x; } // Gemini absent : la légende seule
    done = add(r);
    say({ id: "legende", ok: !!read(r), note: read(r) || (dm ? "renvoie au DM" : "pas de recette") });
  }
  // 2. Lien en bio, puis site du créateur. Une page au titre trop peu ressemblant attend en réserve.
  let reserve: any = null;
  if (!done) {
    const plat = (best as Fiche | null)?.title || (STOP.has(dm.toLowerCase()) ? "" : dm.toLowerCase());
    const site = await blogRecipe({ text: legende, handle: post.handle }, plat).catch(() => null);
    say({ id: "site", ok: !!site?.sur, note: site?.sur ? site.source : site ? "recette pas sûre" : "recette non trouvée" });
    if (site?.sur) return { site, dm: "" };
    reserve = site;
  }
  // 3. Commentaires : seulement ceux qui ressemblent à une recette (ceux du créateur sont déjà en tête).
  if (!done) {
    const l: string[] = await post.comments(), utiles = l.filter(sembleRecette);
    let r: Fiche | null = null;
    if (utiles.length) { try { r = clean(await gemini([{ text: "Commentaires sous une vidéo de cuisine (ceux du créateur d'abord). Garde la recette seulement si le créateur la donne :\n" + utiles.join("\n---\n").slice(0, MAX_COMMENTAIRES) }])); } catch { /* illisible */ } }
    if (r && read(r)) done = add(r);
    say({ id: "commentaires", ok: !!(r && read(r)), note: r && read(r) ? read(r) : l.length ? `${l.length} lus, pas de recette` : "non lisibles sans compte" });
  }
  // 4 et 5. La vidéo, le plus cher : texte à l'écran et paroles dans le même appel.
  if (!done) {
    let raison = "vidéo non accessible";
    const clip = post.part || (post.photos?.some(Boolean) && !post.video ? null : await movie(post.video, (x) => { raison = x; }));
    if (!clip && post.photos?.some(Boolean)) {
      const r = await carrousel(post, legende).catch(() => null);
      if (r && read(r)) done = add(r);
      say({ id: "ecran", ok: !!(r && read(r)), note: r && read(r) ? "photos : " + read(r) : "photos sans recette" });
      say({ id: "paroles", ok: false, note: "photos, pas de vidéo" });
    } else if (!clip) { say({ id: "ecran", ok: false, note: raison }); say({ id: "paroles", ok: false, note: raison }); }
    else {
      try {
        const f = await gemini([clip, { text: FILM + (legende ? "\nLégende, pour reconnaître les ingrédients :\n" + legende.slice(0, MAX_CONTEXTE) : "") }], false, { schema: filmSchema });
        // La vidéo ne dit pas la catégorie : vide, l'app la devine d'après le titre.
        const vu = (x: any): Fiche => ({ ...clean({ ...x, title: f.title, servings: f.servings }), category: "" });
        for (const [id, x] of [["ecran", f.ecran], ["paroles", f.paroles]] as const) {
          const r = vu(x), got = read(r);
          if (x?.recette && got) done = add(r) || done;
          say({ id, ok: !!(x?.recette && got), note: x?.recette && got ? got : String(x?.note || "rien").slice(0, 40) });
        }
        add(vu({})); // le titre du plat, même si rien n'est écrit ni dit
        clipLu = true;
        // Les gestes vus servent en dernier recours. Un chiffre qui n'est ni écrit ni dit est retiré.
        const dits = [post.text || "", ...[f.ecran, f.paroles].flatMap((x: any) => [...(x?.ingredients || []), ...(x?.steps || [])]).map(String)];
        gestes = (Array.isArray(f.gestes) ? f.gestes : []).filter((g: any) => g?.net === true && /^\d{1,2}:\d{2}/.test(String(g.moment)) && String(g.geste || "").trim())
          .map((g: any) => String(g.geste).trim()).filter((g: string) => faithful([g], dits)).slice(0, 12);
        dm ||= String(f.motcle || "").trim().toUpperCase().slice(0, 24);
      } catch { say({ id: "ecran", ok: false, note: "lecture impossible" }); say({ id: "paroles", ok: false, note: "lecture impossible" }); }
    }
  }
  // Rien de complet ailleurs : la page du site gardée en réserve vaut mieux qu'une fiche à trous.
  if (!done && reserve) { say({ id: "site", ok: true, note: reserve.source }); return { site: reserve, dm: "" }; }
  // 6. Aucune étape écrite ni dite : ce que la vidéo montre, annoncé comme tel.
  let vues = false; const b = best as Fiche | null;
  if (gestes.length > 1 && b && !b.steps.length) { b.steps = gestes; vues = true; }
  if (clipLu) say({ id: "gestes", ok: vues, note: vues ? `${gestes.length} gestes vus` : b?.steps.length ? "pas nécessaire" : "pas assez nets" });
  return { best: b, dm, vues };
}

// --- En cuisine : où voit-on chaque étape dans le Reel ? Rend la vidéo, et le passage de chaque étape dans l'en-tête x-extraits. ---
const extraitSchema = { type: "OBJECT", properties: { passages: { type: "ARRAY", items: { type: "OBJECT", properties: { etape: { type: "INTEGER" }, debut: { type: "STRING" }, fin: { type: "STRING" }, visible: { type: "BOOLEAN" } }, required: ["etape", "debut", "fin", "visible"] } } }, required: ["passages"] };
const EXTRAITS = `Tu reçois une vidéo de cuisine et les étapes numérotées de sa recette.
Pour chaque étape, donne le passage où l'on VOIT le mieux ce geste précis : debut et fin en MM:SS, 3 à 5 secondes.
visible = vrai seulement si le geste de cette étape est clairement à l'image, avec les bons ingrédients. Sinon visible = faux : ne propose jamais un passage voisin, le plat fini ou la dégustation à la place.
Une étape a un seul passage. Ne change ni l'ordre ni les numéros.`;
const secondes = (t: unknown) => { const m = String(t).match(/^(\d{1,2}):(\d{2})(?:\.\d+)?$/); return m && +m[2] < 60 ? +m[1] * 60 + +m[2] : -1; };
async function extraits(x: any) {
  const u = await safeTarget(String(x.url || ""));
  if (!/(^|\.)instagram\.com$/i.test(u.hostname)) throw new Problem("Seuls les Reels Instagram donnent des extraits.");
  const steps: string[] = (Array.isArray(x.steps) ? x.steps : []).slice(0, 40).map((s: unknown) => String(s).slice(0, 400));
  const v = await octets((await instagram(u)).video);
  if (!v) throw new Problem("Instagram ne donne pas cette vidéo.");
  let l: ([number, number] | null)[] | null = null; // sans étapes : un autre téléphone connaît déjà les passages, seule la vidéo est demandée
  if (steps.length) {
    const d = await gemini([{ inlineData: { mimeType: v.type, data: b64(v.buf) } }, { text: "Étapes :\n" + steps.map((s, i) => `${i + 1}. ${s}`).join("\n") }], false, { rules: EXTRAITS, schema: extraitSchema });
    l = steps.map((_, i) => {
      const p = (Array.isArray(d.passages) ? d.passages : []).find((y: any) => y?.etape === i + 1 && y.visible === true), a = secondes(p?.debut), b = secondes(p?.fin);
      return a < 0 || b < a ? null : [a, Math.min(a + 6, Math.max(a + 2, b))];
    });
  }
  return new Response(v.buf, { headers: { ...CORS, "Content-Type": v.type, "Cache-Control": "no-store", "x-extraits": JSON.stringify(l) } });
}

async function run(body: any, tell?: Say, qui?: (auteur: string) => void) {
  const checks: Check[] = [];
  const say: Say = (c) => { checks.push(c); tell?.(c); };
  try {
    // Dictée : la voix devient ingrédients et étapes.
    if (typeof body.dictee === "string" && body.dictee.trim())
      return json({ kind: "dictee", ...(await gemini([{ text: body.dictee.slice(0, 8000) }], false, { rules: VOIX, schema: voixSchema })) });
    if (body.extraits && typeof body.extraits === "object") return await extraits(body.extraits);
    // Combo : remplacer un élément d'une recette (« polenta » par « mille-feuille »).
    if (body.adapter && typeof body.adapter === "object") {
      const a = body.adapter, de = clean(a), enlever = String(a.enlever || "").trim().slice(0, 160), mettre = String(a.mettre || "").trim().slice(0, 160);
      if (!enlever || !mettre || !de.ingredients.length || !de.steps.length) throw new Problem("Dis ce qu’il faut remplacer, et par quoi.");
      const x = await gemini([{ text: `Titre : ${de.title}\nPersonnes : ${de.servings || "inconnu"}\nIngrédients :\n${de.ingredients.join("\n")}\nÉtapes :\n${de.steps.join("\n")}\n\nÀ remplacer : ${enlever}\nRemplaçant : ${mettre}` }], false, { rules: ADAPTER }), r = clean(x);
      if (x.isRecipe === false || !r.ingredients.length || !r.steps.length) throw new Problem("Ce remplacement ne marche pas dans cette recette. Essaie autre chose.");
      return json({ kind: "adapte", title: r.title || de.title, ingredients: r.ingredients, steps: r.steps });
    }
    // Mixer : on renvoie des numéros de lignes vérifiés, jamais du texte.
    if (body.mixer && typeof body.mixer === "object") {
      const a = clean(body.mixer.a || {}), b = clean(body.mixer.b || {}), demande = String(body.mixer.demande || "").trim().slice(0, 300);
      if (!demande || !a.ingredients.length || !a.steps.length || !b.ingredients.length || !b.steps.length) throw new Problem("Il faut deux recettes complètes et ta demande.");
      const num = (l: string[]) => l.map((x, i) => `${i + 1}. ${x}`).join("\n"), fiche = (n: string, f: Fiche) => `RECETTE ${n} : ${f.title}\nIngrédients :\n${num(f.ingredients)}\nÉtapes :\n${num(f.steps)}`;
      const x = await gemini([{ text: `${fiche("A", a)}\n\n${fiche("B", b)}\n\nDemande : ${demande}` }], false, { rules: MIXER, schema: mixSchema });
      const lignes = (l: any, max: number) => [...new Set((Array.isArray(l) ? l : []).map(Number))].filter((n) => Number.isInteger(n) && n >= 1 && n <= max).map((n) => n - 1).sort((p, q) => p - q);
      const plan = { retireIngredients: lignes(x.retireIngredients, a.ingredients.length), retireEtapes: lignes(x.retireEtapes, a.steps.length), ajouteIngredients: lignes(x.ajouteIngredients, b.ingredients.length), ajouteEtapes: lignes(x.ajouteEtapes, b.steps.length) };
      if (x.possible === false || !plan.ajouteEtapes.length || !plan.ajouteIngredients.length) throw new Problem("Je ne trouve pas cet élément dans tes deux recettes.");
      return json({ kind: "mix", ...plan });
    }
    // Fichiers joints (captures, PDF, vidéo) et texte, pour créer ou compléter une fiche.
    const files = [...(Array.isArray(body.images) ? body.images : []), ...(Array.isArray(body.files) ? body.files : [])].slice(0, 8)
      .filter((i: any) => typeof i?.data === "string" && /^(?:image\/(?:jpeg|png|webp)|application\/pdf|video\/(?:mp4|webm|quicktime|3gpp))$/.test(i.mime));
    const text = typeof body.text === "string" ? body.text.trim() : "";
    if (files.length || text) {
      if (files.reduce((n: number, i: any) => n + i.data.length, 0) > 20_500_000) throw new Problem("Fichiers trop lourds ensemble. Joins-les en deux fois.");
      const p = body.partiel, before: Fiche | null = p ? clean(p) : null;
      const parts = [
        ...(files.length ? [{ text: "Documents d'une même recette, dans l'ordre :" }, ...files.map((i: any) => ({ inlineData: { mimeType: i.mime, data: i.data } }))] : []),
        ...(text ? [{ text: text.slice(0, 24000) }] : []),
        ...(before ? [{ text: `Une première lecture avait donné ceci. Les documents ci-dessus font foi ; garde de la première lecture seulement ce qu'ils ne contredisent pas.\nTitre : ${before.title}\nIngrédients :\n${before.ingredients.join("\n")}\nÉtapes :\n${before.steps.join("\n")}` }] : []),
      ];
      const r = merge(clean(await gemini(parts)), before)!;
      if (!r.ingredients.length && !r.steps.length) throw new Problem(files.length ? "Aucune recette lisible dans ces fichiers." : "Ce texte ne contient pas de recette.");
      return json({ kind: "recipe", ...r, manque: lacks(r), source: files.length && !before ? (body.v === 2 ? "" : "Captures") : undefined });
    }
    const u = await safeTarget(String(body.url || ""));
    const ig = /(^|\.)instagram\.com$/i.test(u.hostname), yt = /(^|\.)(?:youtube\.com|youtu\.be)$/i.test(u.hostname);
    let found: any, r: any, dm = "", auteur = "";
    if (ig || yt) {
      const post = ig ? await instagram(u) : await youtube(u);
      auteur = (ig ? "Reel de @" : "Vidéo de ") + (post.author || "?"); if (auteur.endsWith("?")) auteur = ""; else qui?.(auteur);
      const f = await film(u, post, say);
      if (f.site) found = { ...f.site, source: f.site.source + " · blog de l’auteur", igUrl: u.href };
      else {
        const photo = await picture(post.image), best = f.best, miss = lacks(best);
        const reply = { kind: "recipe", ...(best || { title: "", ingredients: [], steps: [] }), source: post.source, photo, photoUrl: post.image || "", url: "", video: u.href, videoDirect: false, manque: miss, dm: f.dm, vues: !!f.vues, auteur, checks, vo: post.text?.trim() ? { texte: String(post.text).slice(0, 3000) } : undefined };
        // L'ancienne version de l'app ne connaît pas les fiches incomplètes : elle reçoit un message.
        if (body.v !== 2 && !best?.ingredients.length) throw new Problem("La légende ne contient pas la recette (souvent « en commentaire » ou « en bio »). Faites des captures.");
        if (photo && !miss.length) (reply as any).cadre = await plate(photo);
        return json(reply);
      }
    } else found = await page(u);
    if (found.structured) {
      const full = r = found.structured, sansNotes = (l: string[]) => l.filter((x) => !/^(personnellement|perso|astuce|note|bon app)/i.test(x));
      // Reel dont le site donne la recette complète en français : reprise telle quelle, sans appel à Gemini.
      const telleQuelle = !!found.igUrl && found.french && !lacks({ ...full, steps: sansNotes(full.steps) }).length;
      if (telleQuelle) r = { ...full, steps: sansNotes(full.steps) };
      else try {
        const short = clean(await gemini([{ text: `Titre : ${r.title}\nPortions : ${r.servings}\nIngrédients :\n${r.ingredients.join("\n")}\nÉtapes :\n${r.steps.join("\n")}` }]));
        if (short.ingredients.length && short.steps.length) {
          // Site en français : ingrédients et quantités restent exactement ceux du créateur.
          r = { ...r, ...short, ingredients: found.french ? full.ingredients : short.ingredients, servings: short.servings || r.servings, prep: short.prep || r.prep, cook: short.cook || r.cook, title: found.french ? full.title : short.title || r.title };
          if (found.french && !faithful(short.steps, [...full.steps, ...full.ingredients])) r.steps = full.steps;
        }
      } catch { r = { ...r, steps: sansNotes(r.steps) }; }
      if (!CATEGORIES.includes(r.category)) r.category = telleQuelle ? "" : "Plat principal"; // vide : l'app la devine d'après le titre
      if (found.author && !found.source.toLowerCase().includes(found.author.toLowerCase()) && body.v === 2) found.source = found.author.slice(0, 60);
    } else {
      try { r = clean(await gemini([{ text: found.text }])); }
      catch (e) {
        if (!(e instanceof NoKey)) throw e;
        return json({ kind: "text", text: found.text, source: found.source, photo: await picture(found.image), photoUrl: found.image || "", video: "" });
      }
      if (!r.ingredients.length && !r.steps.length) throw new Problem("Pas de recette trouvée sur cette page.");
    }
    const video = found.video || (ig || yt ? u.href : ""), photo = await picture(found.image);
    return json({ kind: "recipe", ...r, source: found.source, photo, photoUrl: found.image || "", cadre: photo && body.v === 2 ? await plate(photo) : undefined, manque: lacks(r), auteur, checks, photos: photosDesEtapes(r.steps, found.etapes),
      vo: found.structured && !found.french ? { title: found.structured.title, ingredients: found.structured.ingredients, steps: found.structured.steps } : undefined, // la version d'origine, si elle n'est pas en français
      url: found.igUrl ? found.url : "", video, videoDirect: /\.(mp4|webm|m4v)(\?|$)/i.test(video) });
  } catch (e) {
    if (e instanceof NoKey) return json({ error: e.message, nokey: true, checks }, 503);
    return json({ error: e instanceof Problem ? e.message : "Lecture impossible : " + String(e).slice(0, 160), checks }, 422);
  }
}

// --- Accès : compte Supabase connecté (JWT) ET membre de la famille. ---
// Le JWT est vérifié par Supabase Auth (/auth/v1/user), l'appartenance par la fonction SQL is_member().
const APPS = ["recettes", "household", "moi"]; // « recettes » n'existe pas encore dans members : sans effet tant qu'il n'est pas ajouté.
async function caller(req: Request): Promise<{ id: string; base: string; headers: Record<string, string> } | Response> {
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
    if (m?.ok && (await m.json().catch(() => false)) === true) return { id: user.id, base, headers };
  }
  return json({ error: "Ce compte n’a pas accès à l’import en ligne des recettes.", auth: "member" }, 403);
}

// --- Limite de débit par utilisateur : 8 lectures par minute et 80 par heure. ---
// Compteur en mémoire de l'instance : il suffit à freiner un usage abusif d'un compte ;
// une instance neuve repart de zéro (limite « au mieux », sans table ni service payant).
const LIMITS = [{ ms: 60_000, max: 8 }, { ms: 3_600_000, max: 80 }];
const hits = new Map<string, number[]>();
function limited(id: string, now = Date.now()) {
  const list = (hits.get(id) || []).filter((t) => now - t < LIMITS[LIMITS.length - 1].ms);
  const over = LIMITS.find((l) => list.filter((t) => now - t < l.ms).length >= l.max);
  if (!over) list.push(now);
  hits.set(id, list);
  if (hits.size > 500) for (const [k, v] of hits) if (!v.length || now - v[v.length - 1] > 3_600_000) hits.delete(k);
  return over ? Math.ceil(over.ms / 60_000) : 0;
}

// --- Suivi : la lecture est notée au fur et à mesure dans docs (household / recettes_imports), avec les droits du compte. ---
// Si le téléphone quitte l'app, la lecture va au bout ici et l'app reprend le résultat, puis efface la ligne.
const VIEUX = 2 * 86_400_000;
function carnetDe(who: { base: string; headers: Record<string, string> }, id: string) {
  const table = who.base + "/rest/v1/docs", garde: any = { checks: [], auteur: "" };
  let file: Promise<unknown> = Promise.resolve();
  const ecrire = () => {
    const data = structuredClone(garde);
    return file = file.then(() => fetch(table + "?on_conflict=app,coll,id", { method: "POST", signal: AbortSignal.timeout(10000),
      headers: { ...who.headers, Prefer: "resolution=merge-duplicates,return=minimal" },
      body: JSON.stringify({ app: "household", coll: "recettes_imports", id, data, updated_at: new Date().toISOString() }) }))
      .then((r) => r.body?.cancel()).catch(() => { /* sans suivi, la lecture continue quand même */ });
  };
  ecrire();
  // Les lectures jamais reprises partent au bout de deux jours.
  fetch(`${table}?app=eq.household&coll=eq.recettes_imports&updated_at=lt.${new Date(Date.now() - VIEUX).toISOString()}`, { method: "DELETE", headers: who.headers, signal: AbortSignal.timeout(10000) }).then((r) => r.body?.cancel()).catch(() => {});
  return {
    check: (c: Check) => { garde.checks.push(c); ecrire(); },
    auteur: (a: string) => { garde.auteur = a; ecrire(); },
    fin: (reponse: unknown) => { garde.reponse = reponse; return ecrire(); },
  };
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
  if (!body.flux) return run(body);
  // Réponse au fil de l'eau (une ligne JSON par vérification, la fiche à la fin).
  const enc = new TextEncoder();
  const suivi = typeof body.suivi === "string" && /^[\w-]{8,64}$/.test(body.suivi) ? carnetDe(who, body.suivi) : null;
  return new Response(new ReadableStream({
    start(c) {
      const line = (o: unknown) => { try { c.enqueue(enc.encode(JSON.stringify(o) + "\n")); } catch { /* l'app a fermé la page */ } };
      const lecture = (async () => {
        const r = await run(body, (check) => { line({ check }); suivi?.check(check); }, suivi ? (auteur) => { line({ info: { auteur } }); suivi.auteur(auteur); } : undefined);
        const fin = await r.json();
        await suivi?.fin(fin); // noté avant d'être envoyé : l'app efface la ligne dès qu'elle a la fiche
        line(fin);
        try { c.close(); } catch { /* déjà fermé */ }
      })();
      // Le service reste debout jusqu'au bout, même si le téléphone est parti.
      (globalThis as any).EdgeRuntime?.waitUntil?.(lecture);
    },
  }), { headers: { ...CORS, "Content-Type": "application/x-ndjson", "Cache-Control": "no-store" } });
});
