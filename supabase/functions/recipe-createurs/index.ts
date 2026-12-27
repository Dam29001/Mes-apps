// Fonction Supabase "recipe-createurs" pour Core Memory Meals.
// À partir d'un lien Instagram (profil ou Reel), d'un @nom ou d'un site : qui est ce créateur,
// et ses dernières recettes (titre, photo, lien). La recette elle-même est lue ensuite par "recipe-import".
// Rien n'est stocké ici, rien n'est inventé : un titre reprend les mots de la publication.
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...CORS, "Content-Type": "application/json" } });
const BROWSER = "Mozilla/5.0 (Linux; Android 15; Pixel 9a) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36";
const MODELS = [Deno.env.get("GEMINI_MODEL"), "gemini-3.5-flash-lite", "gemini-3.8-flash", "gemini-2.5-flash"].filter(Boolean) as string[];
class Problem extends Error {}

// --- Lecture d'une page : chaque adresse, redirections comprises, doit viser un hôte public. ---
const INTERNE = [".localhost", ".local", ".internal", ".lan", ".home", ".home.arpa", ".intranet", ".corp"];
function privee(ip: string) {
  const v = ip.match(/^(?:::ffff:)?(\d+)\.(\d+)\.(\d+)\.(\d+)$/i);
  if (v) {
    const a = +v[1], b = +v[2];
    return a === 0 || a === 10 || a === 127 || a >= 224 || (a === 100 && b >= 64 && b <= 127) || (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) || (a === 192 && (b === 168 || b === 0)) || (a === 198 && (b === 18 || b === 19));
  }
  const h = ip.toLowerCase();
  return h === "::" || h === "::1" || /^f[cd]/.test(h) || /^fe[89ab]/.test(h) || h.startsWith("::ffff:") || h.startsWith("64:ff9b:");
}
async function cible(brut: string) {
  let u: URL;
  try { u = new URL(brut); } catch { throw new Problem("Adresse invalide."); }
  const h = u.hostname.toLowerCase().replace(/\.$/, "");
  if (!/^https?:$/.test(u.protocol) || u.username || u.password || (u.port && !["80", "443"].includes(u.port)) || !h.includes(".") ||
      INTERNE.some((x) => h.endsWith(x)) || /^(\d+\.){3}\d+$/.test(h) || h.includes(":") || h.startsWith("[")) throw new Problem("Adresse non autorisée.");
  const ips: string[] = [];
  for (const t of ["A", "AAAA"] as const) { try { ips.push(...(await Deno.resolveDns(h, t)) as string[]); } catch { /* aucun */ } }
  if (ips.some(privee)) throw new Problem("Adresse non autorisée.");
  return u;
}
async function ouvrir(brut: string, entetes: Record<string, string> = {}, ms = 12000) {
  let url = brut;
  for (let i = 0; i < 6; i++) {
    const u = await cible(url);
    const r = await fetch(u.href, { redirect: "manual", signal: AbortSignal.timeout(ms), headers: { "User-Agent": BROWSER, "Accept-Language": "fr-CH,fr;q=0.9,en;q=0.6", ...entetes } });
    const ou = r.headers.get("Location");
    if (r.status >= 300 && r.status < 400 && ou) { await r.body?.cancel(); url = new URL(ou, u).href; continue; }
    return { r, url: u.href };
  }
  throw new Problem("Trop de redirections.");
}
async function texte(url: string, entetes: Record<string, string> = {}) {
  const { r } = await ouvrir(url, entetes);
  if (!r.ok) { await r.body?.cancel(); throw new Problem("Réponse " + r.status); }
  return (await r.text()).slice(0, 4_000_000);
}
async function photo(url: string, max = 900_000) {
  if (!url) return "";
  try {
    const { r } = await ouvrir(url, {}, 10000), type = (r.headers.get("Content-Type") || "").split(";")[0];
    if (!r.ok || !type.startsWith("image/") || +(r.headers.get("Content-Length") || 0) > max) { await r.body?.cancel(); return ""; }
    const b = new Uint8Array(await r.arrayBuffer());
    if (!b.length || b.length > max) return "";
    let s = ""; for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000));
    return `data:${type};base64,${btoa(s)}`;
  } catch { return ""; }
}
const NOMMEES: Record<string, string> = { rsquo: "’", lsquo: "‘", ldquo: "“", rdquo: "”", laquo: "«", raquo: "»", ndash: "–", mdash: "—", hellip: "…", eacute: "é", egrave: "è", agrave: "à", ccedil: "ç", ecirc: "ê", ucirc: "û", oelig: "œ" };
const entites = (s: string) => s.replace(/&([a-z]{4,6});/g, (x, n) => NOMMEES[n] ?? x).replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16))).replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d))
  .replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&");
const nu = (s: string) => entites(String(s || "").replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();

// --- Instagram ---
type Pub = { code: string; legende: string; image: string; date: number; video: boolean };
type Profil = { handle: string; nom: string; portrait: string; liens: string[]; pubs: Map<string, Pub>; raison?: string };
// Les pages d'Instagram changent souvent de forme : on cherche les publications où qu'elles soient dans les données.
function fouiller(v: any, p: Profil, n = 0): void {
  if (!v || typeof v !== "object" || n > 40) return;
  if (Array.isArray(v)) { for (const x of v) fouiller(x, p, n + 1); return; }
  const code = v.shortcode || v.code;
  const image = petite(v);
  if (typeof code === "string" && /^[\w-]{8,14}$/.test(code) && image) {
    const legende = v.edge_media_to_caption?.edges?.[0]?.node?.text ?? v.caption?.text ?? (typeof v.caption === "string" ? v.caption : "") ?? "";
    const avant = p.pubs.get(code);
    if (!avant || (legende && !avant.legende)) p.pubs.set(code, { code, legende: String(legende), image, date: +(v.taken_at_timestamp || v.taken_at || 0), video: !!(v.is_video || v.media_type === 2 || v.video_versions) });
    return;
  }
  if (String(v.username || "").toLowerCase() === p.handle.toLowerCase()) {
    p.nom ||= nu(v.full_name || ""); p.portrait ||= v.profile_pic_url_hd || v.profile_pic_url || "";
    for (const l of [v.external_url, ...(Array.isArray(v.bio_links) ? v.bio_links.map((x: any) => x?.url) : [])]) if (typeof l === "string" && l && !p.liens.includes(l)) p.liens.push(l);
  }
  for (const x of Object.values(v)) {
    if (typeof x === "string") { if (/^\s*\{/.test(x) && /shortcode|"code"/.test(x)) { try { fouiller(JSON.parse(x), p, n + 1); } catch { /* texte ordinaire */ } } }
    else fouiller(x, p, n + 1);
  }
}
// Une image de 320 à 720 px suffit pour une assiette.
function petite(v: any): string {
  const l = [...(v.thumbnail_resources || []).map((x: any) => ({ u: x.src, w: x.config_width })), ...(v.display_resources || []).map((x: any) => ({ u: x.src, w: x.config_width })),
    ...(v.image_versions2?.candidates || []).map((x: any) => ({ u: x.url, w: x.width }))].filter((x) => typeof x.u === "string").sort((a, b) => a.w - b.w);
  return l.find((x) => x.w >= 320)?.u || v.thumbnail_src || v.display_url || l.at(-1)?.u || v.display_uri || "";
}
// Toutes les données JSON d'une page, y compris celles rangées dans un script.
function donnees(html: string) {
  const out: any[] = [];
  for (const m of html.matchAll(/<script[^>]*type="application\/json"[^>]*>([\s\S]*?)<\/script>/gi)) if (/shortcode|"code"|username/.test(m[1])) { try { out.push(JSON.parse(m[1])); } catch { /* suivant */ } }
  const c = html.match(/"contextJSON"\s*:\s*("(?:[^"\\]|\\.)*")/)?.[1];
  if (c) { try { out.push(JSON.parse(JSON.parse(c))); } catch { /* autre forme */ } }
  return out;
}
// Secours facultatif : secret FIRECRAWL_API_KEY. S'il échoue, on dit pourquoi (jamais la clé).
type Secours = { d: any; raison: string };
async function service(capability: string, options: Record<string, unknown>): Promise<Secours> {
  const non = (raison: string, detail = "") => { console.warn("firecrawl", capability, raison, detail); return { d: null, raison }; };
  const brut = Deno.env.get("FIRECRAWL_API_KEY") || "", cle = brut.match(/fc-[\w-]{8,}/)?.[0]; // une ligne entière collée par erreur marche aussi
  if (!cle) return non(brut.trim() ? "La valeur FIRECRAWL_API_KEY dans Supabase n’est pas une clé : elle doit commencer par fc-." : "Il manque la clé FIRECRAWL_API_KEY dans Supabase.");
  try {
    const r = await fetch("https://api.firecrawl.dev/v2/scrape", { method: "POST", headers: { Authorization: "Bearer " + cle, "Content-Type": "application/json" },
      body: JSON.stringify({ alexandria: { provider: "scrapecreators", capability, options } }), signal: AbortSignal.timeout(30000) });
    const t = await r.text(); let j: any = null; try { j = JSON.parse(t); } catch { /* pas du JSON */ }
    const un = j?.data?.alexandria?.[0], code = String(un?.error?.code || un?.error || j?.code || j?.error || "").slice(0, 160);
    if (/TERMS_REQUIRED/i.test(t)) return non("Accepte d’abord les conditions « Data sources » dans les réglages Firecrawl.", code);
    if (r.status === 401 || r.status === 403) return non("Firecrawl refuse la clé : supprimée ou mal copiée.", r.status + " " + code);
    if (r.status === 402) return non("Plus de crédits Firecrawl.", code);
    if (r.status === 429) return non("Trop de lectures Firecrawl. Réessaie dans une minute.", code);
    if (!r.ok) return non("Firecrawl a répondu par une erreur (" + r.status + ").", code);
    return un?.data ? { d: un.data, raison: "" } : non(/not_found/i.test(code) ? "Compte Instagram privé ou introuvable." : "Firecrawl n’a rien renvoyé.", code);
  } catch (e) { return non("Firecrawl ne répond pas.", String((e as Error).name)); }
}
async function profil(handle: string) {
  const p: Profil = { handle, nom: "", portrait: "", liens: [], pubs: new Map() };
  await Promise.all([
    texte(`https://www.instagram.com/${handle}/embed/`).then((h) => donnees(h).forEach((d) => fouiller(d, p))).catch(() => {}),
    texte(`https://i.instagram.com/api/v1/users/web_profile_info/?username=${handle}`, { "x-ig-app-id": "936619743392459" }).then((t) => fouiller(JSON.parse(t), p)).catch(() => {}),
  ]);
  if (!p.pubs.size) { const s = await service("instagram/user-posts", { handle }); fouiller(s.d, p); p.raison = s.raison; }
  return p;
}
// Un lien de Reel mène aussi à son créateur.
async function auteur(code: string) {
  const h = await texte(`https://www.instagram.com/p/${code}/embed/captioned/`).catch(() => "");
  const u = nu(h.match(/<a[^>]*class="CaptionUsername"[^>]*>([\s\S]*?)<\/a>/)?.[1] || "") || h.match(/"username\\*"\s*:\s*\\*"([\w.]+)/)?.[1] || "";
  return u || (await service("instagram/post", { url: `https://www.instagram.com/p/${code}/` })).d?.data?.xdt_shortcode_media?.owner?.username || "";
}

// --- Site du créateur ---
const RESEAUX = /(^|\.)(instagram|facebook|fb|tiktok|youtube|youtu|pinterest|twitter|x|threads|whatsapp|t|snapchat|amazon|amzn|spotify|google|apple)\.[a-z.]+$/i;
const PORTAILS = /(^|\.)(linktr\.ee|beacons\.ai|lnk\.bio|linkin\.bio|campsite\.bio|bio\.link|bento\.me|msha\.ke|solo\.to)$/i;
async function site(p: Profil) {
  const ajoute = (l: string) => { try { const u = new URL(l); return /^https?:$/.test(u.protocol) && !RESEAUX.test(u.hostname) && !PORTAILS.test(u.hostname) ? u.origin : ""; } catch { return ""; } };
  // « La recette complète sur mon site exemple. fr » : l'adresse est souvent écrite dans la légende.
  const cites = new Map<string, number>();
  for (const { legende } of p.pubs.values()) {
    const m = legende.match(/(?:mon|le|notre)\s+(?:site|blog)[^\n]{0,24}?\s((?:www\.)?[a-z0-9-]{4,40}(?:\.[a-z0-9-]+)*)\s?\.\s?(fr|com|ch|be|net|org|eu|blog|co\.uk)\b/i);
    if (m) { const u = `https://${m[1].toLowerCase()}.${m[2].toLowerCase()}`; cites.set(u, (cites.get(u) || 0) + 1); }
  }
  const cite = [...cites].sort((a, b) => b[1] - a[1])[0]?.[0];
  if (cite) return ajoute(cite);
  for (const l of p.liens) {
    let h = ""; try { h = new URL(l).hostname; } catch { continue; }
    if (!PORTAILS.test(h)) { const u = ajoute(l); if (u) return u; continue; }
    try { for (const m of (await texte(l)).matchAll(/href=["'](https?:\/\/[^"']+)["']/gi)) { const u = ajoute(entites(m[1])); if (u && !/privacy|terms|legal/i.test(m[1])) return u; } } catch { /* portail fermé */ }
  }
  // Instagram n'a pas donné la bio : on essaie nom.com, nom.fr, nom.ch.
  // Gardé seulement si ce site renvoie vers ce compte, ou porte ce nom et parle de recettes.
  const base = p.handle.toLowerCase().replace(/[^a-z0-9]/g, "");
  if (base.length < 5) return "";
  const essais = await Promise.all(["com", "fr", "ch"].map(async (x) => { const o = `https://${base}.${x}`; try { const h = (await texte(o + "/")).toLowerCase(), t = nu(h.match(/<title[^>]*>([^<]*)/)?.[1] || "").replace(/[^a-z0-9]/g, ""); return h.includes("instagram.com/" + p.handle.toLowerCase()) || (t.includes(base) && /recette|recipe/.test(h)) ? o : ""; } catch { return ""; } }));
  return essais.find(Boolean) || "";
}
type Page = { titre: string; lien: string; image: string; date: number };
const FILTRE = /please wait while your request|just a moment|verify you are human|checking your browser|captcha/i;
async function pages(origine: string, cherche = "", n = 12): Promise<Page[]> {
  const q = `per_page=${n}&_embed=wp:featuredmedia${cherche ? "&search=" + encodeURIComponent(cherche) : ""}`;
  const t = await texte(`${origine}/wp-json/wp/v2/posts?${q}`, { Accept: "application/json" }).catch((e) => String(e));
  if (FILTRE.test(t)) throw new Problem("filtre les robots");
  try {
    const l = JSON.parse(t);
    if (Array.isArray(l)) return l.map((x: any) => { const m = x._embedded?.["wp:featuredmedia"]?.[0], s = m?.media_details?.sizes || {};
      return { titre: nu(x.title?.rendered), lien: String(x.link || ""), image: (s.medium_large || s.large || s.full)?.source_url || m?.source_url || "", date: Date.parse((x.date_gmt || x.date || "") + "Z") / 1000 || 0 }; }).filter((x) => x.titre && x.lien);
  } catch { /* pas WordPress */ }
  if (cherche) return [];
  const f = await texte(`${origine}/feed/`).catch(() => "");
  if (FILTRE.test(f)) throw new Problem("filtre les robots");
  return [...f.matchAll(/<item>([\s\S]*?)<\/item>/gi)].slice(0, n).map(([, x]) => {
    const v = (b: string) => nu((x.match(new RegExp(`<${b}[^>]*>([\\s\\S]*?)</${b}>`, "i"))?.[1] || "").replace(/<!\[CDATA\[|\]\]>/g, ""));
    return { titre: v("title"), lien: v("link"), image: entites(x.match(/<(?:media:content|enclosure)[^>]+url="([^"]+)"/i)?.[1] || entites(x).match(/<img[^>]+src="([^"]+)"/i)?.[1] || ""), date: Date.parse(v("pubDate")) / 1000 || 0 };
  }).filter((x) => x.titre && /^https?:/.test(x.lien));
}

// --- Garder seulement les recettes, avec un titre court. ---
const TRI = `Voici des publications d'un créateur de cuisine, numérotées. Pour chacune :
recette = vrai seulement si elle présente UN plat précis à cuisiner. Faux pour : concours, publicité, livre, compilation de plusieurs recettes, vie personnelle, sport, restaurant.
titre = le nom du plat en français, 2 à 6 mots, avec les mots de la publication, sans adjectif publicitaire, sans emoji (ex. « Gratin de potimarron et châtaignes »). Vide si recette est faux. N'invente rien.`;
const SCHEMA = { type: "ARRAY", items: { type: "OBJECT", properties: { n: { type: "INTEGER" }, recette: { type: "BOOLEAN" }, titre: { type: "STRING" } }, required: ["n", "recette", "titre"] } };
const EMOJI = /[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}\u{FE0F}\u{200D}\u{20E3}]/gu;
function simple(t: string) { // sans Gemini : une liste d'ingrédients = une recette, le titre = la première phrase
  const recette = /ingr[ée]dients?\b|\d\s?(?:g|gr|ml|cl|dl|c[àa]s|c[àa]c)\b/i.test(t) && !/concours|jeu concours|pr[ée]commande|giveaway|compil/i.test(t);
  const l = (t.split(/\n/).find((x) => x.replace(EMOJI, "").trim().length > 5) || "").replace(EMOJI, " ").replace(/\s+/g, " ").split(/[.!?:]|\s[-–(]\s?/)[0].trim();
  return { recette: recette && !!l, titre: l.length > 60 ? l.slice(0, 60).replace(/\s+\S*$/, "") + "…" : l };
}
async function trier(l: string[]): Promise<{ recette: boolean; titre: string }[]> {
  const repli = l.map(simple), cle = Deno.env.get("GEMINI_API_KEY");
  if (!cle || !l.length) return repli;
  for (const m of MODELS) {
    try {
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`, { method: "POST", headers: { "x-goog-api-key": cle, "Content-Type": "application/json" }, signal: AbortSignal.timeout(25000),
        body: JSON.stringify({ systemInstruction: { parts: [{ text: TRI }] }, contents: [{ role: "user", parts: [{ text: l.map((t, i) => `${i + 1}. ${t.slice(0, 420)}`).join("\n\n") }] }], generationConfig: { temperature: 0, responseMimeType: "application/json", responseSchema: SCHEMA } }) });
      if (!r.ok) { console.warn("gemini", m, r.status); await r.body?.cancel(); continue; }
      const d = JSON.parse((await r.json()).candidates[0].content.parts.map((p: any) => p.text || "").join(""));
      return repli.map((x, i) => { const y = d.find((z: any) => z.n === i + 1); return y ? { recette: !!y.recette && !!String(y.titre).trim(), titre: String(y.titre).trim().slice(0, 90) } : x; });
    } catch { /* modèle suivant */ }
  }
  return repli;
}

const court = (s: string, handle: string) => s.replace(EMOJI, "|").split(/\s*(?:[|•·,(]|\s[-–—]\s)\s*/).find((x) => x.trim().length > 1)?.trim().slice(0, 40) || handle;
type Check = { id: string; ok: boolean; note: string };
async function lire(corps: any) {
  const checks: Check[] = [], brut = String(corps.lien || corps.handle || corps.site || "").trim();
  let handle = "", origine = "";
  const ig = brut.match(/instagram\.com\/([^?#]*)/i);
  if (ig) {
    const code = ig[1].match(/(?:^|\/)(?:p|reels?|tv)\/([\w-]+)/)?.[1], premier = ig[1].split("/")[0];
    handle = /^(p|reels?|tv|explore|stories|accounts)$/i.test(premier) ? (/^stories$/i.test(premier) ? ig[1].split("/")[1] || "" : "") : premier;
    if (!handle && code) handle = await auteur(code);
  } else if (/^@?[\w.]{2,30}$/.test(brut) && !/\.(?:fr|com|ch|be|net|org|eu|blog)$/i.test(brut)) handle = brut.replace(/^@/, "");
  else origine = (await cible(/^https?:/i.test(brut) ? brut : "https://" + brut)).origin;
  if (corps.site) origine = (await cible(/^https?:/i.test(corps.site) ? corps.site : "https://" + corps.site)).origin;
  if (!handle && !origine) throw new Problem("Ce lien ne mène à aucun créateur. Colle le lien de son profil.");
  if (handle && !/^[\w.]{1,30}$/.test(handle)) throw new Problem("Nom Instagram invalide.");

  const p: Profil = handle ? await profil(handle) : { handle: "", nom: "", portrait: "", liens: [], pubs: new Map<string, Pub>() };
  const pubs = [...p.pubs.values()].sort((a, b) => b.date - a.date).slice(0, 12);
  origine ||= await site(p);
  let art: Page[] = [], raison = "";
  if (origine) { try { art = await pages(origine); } catch (e) { raison = e instanceof Problem ? e.message : "ne répond pas"; } }
  const tri = await trier([...pubs.map((x) => x.legende || "(sans légende)"), ...art.map((x) => "Article du site : " + x.titre)]);
  const instas = pubs.map((x, i) => ({ x, t: tri[i] })).filter((y) => y.t.recette);
  const hote = origine.replace(/^https?:\/\/(www\.)?/, "");
  const recettes = [
    ...await Promise.all(instas.map(async ({ x, t }) => ({ id: x.code, titre: t.titre, lien: `https://www.instagram.com/${x.video ? "reel" : "p"}/${x.code}/`, photo: await photo(x.image), date: x.date, src: "instagram", texte: x.legende.slice(0, 2200) }))),
    ...art.map((x, i) => ({ x, t: tri[pubs.length + i] })).filter((y) => Deno.env.get("GEMINI_API_KEY") ? y.t.recette : true)
      .map(({ x }) => ({ id: "s" + [...x.lien].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7).toString(36), titre: x.titre.slice(0, 120), lien: x.lien, photo: x.image, date: x.date, src: "site" })),
  ].sort((a, b) => b.date - a.date);
  if (handle) {
    checks.push({ id: "profil", ok: !!(p.nom || pubs.length), note: p.nom ? court(p.nom, handle) : pubs.length ? "@" + handle : "non lisible sans compte" });
    checks.push({ id: "publications", ok: !!instas.length, note: instas.length ? `${instas.length} recette${instas.length > 1 ? "s" : ""} sur ${pubs.length}` : pubs.length ? `aucune recette sur ${pubs.length}` : "non lisibles" });
  }
  checks.push({ id: "site", ok: !!art.length, note: art.length ? hote : origine ? `${hote} ${raison || "sans liste de recettes"}` : "pas de site trouvé" });
  if (handle ? !p.nom && !pubs.length && !art.length : !art.length)
    return json({ error: handle ? `Instagram ne laisse pas lire @${handle}. ${p.raison || ""}`.trim() : `${hote} ${raison || "ne donne pas de liste de recettes"}.`, checks, handle, site: origine }, 422);
  return json({ kind: "createur", handle, nom: court(p.nom, handle || hote), portrait: await photo(p.portrait, 400_000), site: origine, recettes, checks });
}
async function chercher(corps: any) { // un plat, dans les sites des créateurs suivis
  const mot = String(corps.chercher).trim().slice(0, 60), l = (Array.isArray(corps.sites) ? corps.sites : []).slice(0, 8);
  const r = await Promise.all(l.map(async (s: any) => { try { const o = (await cible(String(s.site))).origin; return (await pages(o, mot, 6)).map((x) => ({ id: "q" + [...x.lien].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7).toString(36), qui: String(s.id || ""), titre: x.titre.slice(0, 120), lien: x.lien, photo: x.image, date: x.date, src: "site" })); } catch { return []; } }));
  return json({ kind: "recherche", recettes: r.flat() });
}

// --- Accès : compte connecté ET membre de la famille (is_member), comme "recipe-import". ---
async function membre(req: Request): Promise<string | Response> {
  const jeton = (req.headers.get("Authorization") || "").match(/^Bearer\s+(\S+)$/i)?.[1] || "", base = Deno.env.get("SUPABASE_URL") || "", cle = Deno.env.get("SUPABASE_ANON_KEY") || "";
  if (jeton.split(".").length !== 3) return json({ error: "Connecte-toi une fois sur le Dashboard.", auth: "login" }, 401);
  const h = { apikey: cle, Authorization: "Bearer " + jeton, "Content-Type": "application/json" };
  const qui = await fetch(base + "/auth/v1/user", { headers: h, signal: AbortSignal.timeout(8000) }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
  if (!qui?.id) return json({ error: "Session expirée. Reconnecte-toi sur le Dashboard.", auth: "login" }, 401);
  for (const a of ["household", "moi"]) if ((await fetch(base + "/rest/v1/rpc/is_member", { method: "POST", headers: h, body: JSON.stringify({ a }), signal: AbortSignal.timeout(8000) }).then((r) => (r.ok ? r.json() : false)).catch(() => false)) === true) return qui.id;
  return json({ error: "Ce compte n’a pas accès au carnet de la famille.", auth: "member" }, 403);
}
const passages = new Map<string, number[]>(); // 10 lectures par minute, 60 par heure (compteur en mémoire)
function trop(id: string, t = Date.now()) {
  const l = (passages.get(id) || []).filter((x) => t - x < 3_600_000), plein = l.length >= 60 || l.filter((x) => t - x < 60_000).length >= 10;
  if (!plein) l.push(t);
  passages.set(id, l); return plein;
}
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "Méthode non permise." }, 405);
  const qui = await membre(req);
  if (qui instanceof Response) return qui;
  if (trop(qui)) return json({ error: "Trop de lectures en peu de temps. Réessaie dans une minute." }, 429);
  let corps: any;
  try { corps = await req.json(); } catch { return json({ error: "Requête illisible." }, 400); }
  try { return corps.chercher ? await chercher(corps) : await lire(corps); }
  catch (e) { return json({ error: e instanceof Problem ? e.message : "Lecture impossible pour le moment.", checks: [] }, 422); }
});
