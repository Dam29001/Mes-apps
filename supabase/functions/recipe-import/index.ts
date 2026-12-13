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
function safeTarget(raw: string) {
  let u: URL;
  try { u = new URL(raw); } catch { throw new Problem("Adresse invalide."); }
  if (!["https:", "http:"].includes(u.protocol)) throw new Problem("Adresse invalide.");
  const h = u.hostname.toLowerCase();
  if (h === "localhost" || h.endsWith(".local") || h.endsWith(".internal") || /^(\d+\.){3}\d+$/.test(h) || h.includes(":"))
    throw new Problem("Adresse non autorisée.");
  return u;
}
async function get(url: string, ua = BROWSER) {
  const r = await fetch(url, {
    headers: { "User-Agent": ua, "Accept-Language": "fr-CH,fr;q=0.9,en;q=0.6", Accept: "text/html,application/xhtml+xml" },
    redirect: "follow",
    signal: AbortSignal.timeout(15000),
  });
  if (!r.ok) throw new Problem("La page ne répond pas (" + r.status + ").");
  const text = await r.text();
  return { html: text.slice(0, 3_000_000), url: r.url };
}
async function picture(url: string) {
  if (!url) return "";
  try {
    const r = await fetch(url, { headers: { "User-Agent": BROWSER }, signal: AbortSignal.timeout(10000) });
    const type = r.headers.get("Content-Type") || "";
    if (!r.ok || !type.startsWith("image/")) return "";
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
  let caption = "", image = "", author = "";
  try {
    const { html } = await get(`https://www.instagram.com/p/${code}/embed/captioned/`);
    const block = html.match(/<div class="Caption">([\s\S]*?)<div class="CaptionComments">/)?.[1] || "";
    if (block) {
      author = plain(block.match(/<a[^>]*class="CaptionUsername"[^>]*>([\s\S]*?)<\/a>/)?.[1] || "");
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
      author ||= meta(html, "og:title").replace(/ on Instagram.*$/i, "");
    } catch { /* rien */ }
  }
  if (!caption.trim()) throw new Problem("Instagram ne donne pas la légende de cette publication. Faites des captures de la recette.");
  return { text: caption, image, source: author ? "Instagram · " + author : "Instagram" };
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

async function page(u: URL) {
  const { html, url } = await get(u.href);
  const image = meta(html, "og:image");
  for (const m of html.matchAll(/<script[^>]+application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) {
    let r;
    try { r = findRecipe(JSON.parse(m[1])); } catch { continue; }
    if (!r) continue;
    const ingredients = lines(r.recipeIngredient), steps = lines(r.recipeInstructions);
    if (!ingredients.length && !steps.length) continue;
    const imgs = [r.image].flat().map((x: any) => x?.url || x).filter((x: any) => typeof x === "string");
    return {
      structured: {
        title: plain(String(r.name || "")), ingredients, steps,
        servings: String(r.recipeYield ? [r.recipeYield].flat()[0] : "").match(/\d+/)?.[0] || "",
        prep: iso(r.prepTime), cook: iso(r.cookTime),
        category: [r.recipeCategory].flat()[0] || "",
      },
      image: imgs[0] ? new URL(imgs[0], url).href : image,
      source: u.hostname.replace(/^www\./, ""),
    };
  }
  const body = (html.match(/<article[\s\S]*?<\/article>/i)?.[0] || html.match(/<main[\s\S]*?<\/main>/i)?.[0] || html)
    .replace(/<(script|style|nav|footer|header|aside|form|svg|noscript)[\s\S]*?<\/\1>/gi, "");
  return { text: (meta(html, "og:title") + "\n" + plain(body)).slice(0, 24000), image, source: u.hostname.replace(/^www\./, "") };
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
const RULES = `Tu extrais une recette de cuisine pour un carnet personnel en français.
Garde uniquement l'essentiel : titre court, catégorie, portions, temps, ingrédients avec quantités, étapes.
Ingrédients : un par ligne, quantité puis unité puis ingrédient (ex. « 200 g de farine »). Garde exactement les quantités de la source, n'invente rien.
Étapes : une action par étape, phrases courtes à l'impératif ou à l'infinitif, dans l'ordre, sans numéro. Garde toutes les étapes, températures et durées.
Supprime tout le reste : introduction, histoire, résumé, conseils marketing, hashtags, emojis, mentions @, appels à s'abonner, commentaires.
Si la source est dans une autre langue, traduis en français. portions = 0 si inconnu ; prep et cook au format « 15 min » ou vide.
Si aucune recette n'est présente (par exemple « recette en commentaire » ou « lien en bio »), isRecipe = false et listes vides.`;

async function gemini(parts: any[]) {
  const key = Deno.env.get("GEMINI_API_KEY");
  if (!key) throw new NoKey("Analyse indisponible (clé manquante).");
  for (const model of MODELS) {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: "POST",
      headers: { "x-goog-api-key": key, "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: RULES }] },
        contents: [{ role: "user", parts }],
        generationConfig: { temperature: 0.1, responseMimeType: "application/json", responseSchema: schema },
      }),
      signal: AbortSignal.timeout(45000),
    });
    if (r.ok) {
      const j = await r.json();
      const t = j.candidates?.[0]?.content?.parts?.map((p: any) => p.text || "").join("") || "{}";
      return JSON.parse(t);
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
    const u = safeTarget(String(body.url || ""));
    const ig = /(^|\.)instagram\.com$/i.test(u.hostname);
    const found: any = ig ? await instagram(u) : await page(u);
    let r;
    if (found.structured) {
      r = found.structured;
      if (!CATEGORIES.includes(r.category)) {
        try { r.category = clean(await gemini([{ text: `Titre : ${r.title}\nIngrédients :\n${r.ingredients.join("\n")}\nÉtapes :\n${r.steps.join("\n")}` }])).category; }
        catch { r.category = "Plat principal"; }
      }
    } else {
      try {
        r = clean(await gemini([{ text: found.text }]));
      } catch (e) {
        if (!(e instanceof NoKey)) throw e;
        return json({ kind: "text", text: found.text, source: found.source, photo: await picture(found.image), photoUrl: found.image || "" });
      }
      if (!r.ingredients.length && !r.steps.length)
        throw new Problem(ig ? "La légende ne contient pas la recette (souvent « en commentaire » ou « en bio »). Faites des captures." : "Pas de recette trouvée sur cette page.");
    }
    return json({ kind: "recipe", ...r, source: found.source, photo: await picture(found.image), photoUrl: found.image || "" });
  } catch (e) {
    if (e instanceof NoKey) return json({ error: e.message, nokey: true }, 503);
    return json({ error: e instanceof Problem ? e.message : "Lecture impossible : " + String(e).slice(0, 160) }, 422);
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "Méthode non permise." }, 405);
  if (req.headers.get("apikey") !== PUBLISHABLE) return json({ error: "Accès refusé." }, 401);
  let body;
  try { body = await req.json(); } catch { return json({ error: "Requête illisible." }, 400); }
  return run(body);
});
