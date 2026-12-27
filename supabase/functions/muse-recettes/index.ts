// Fonction Supabase "muse-recettes" : la porte par laquelle Muse (l'assistant de Meta) pose une recette dans le carnet.
// C'est un petit serveur MCP (HTTP « streamable », sans session) avec UN seul outil : ajouter_recette.
// Il ne sait ni lire le carnet, ni modifier, ni supprimer. La clé est créée par Damien dans l'app (Réglages › Muse) ;
// seule son empreinte SHA-256 est gardée (docs : household / recettes_cles / muse). « Déconnecter » l'efface aussitôt.
const REST = () => `${Deno.env.get("SUPABASE_URL")}/rest/v1/docs`;
const H = () => ({ apikey: Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, Authorization: `Bearer ${Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")}`, "Content-Type": "application/json" });
const rep = (o: unknown, s = 200, plus: Record<string, string> = {}) => new Response(o === null ? null : JSON.stringify(o), { status: s, headers: { "Content-Type": "application/json", "Cache-Control": "no-store", ...plus } });
const BROWSER = "Mozilla/5.0 (Linux; Android 15; Pixel 9a) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36";
const CATEGORIES = ["Petit déjeuner", "Entrée", "Plat principal", "Pâtes", "Salade", "Soupe", "Accompagnement", "Dessert", "Goûter", "Apéritif", "Boisson", "Sauce"];

const OUTIL = {
  name: "ajouter_recette",
  title: "Mettre une recette dans Core Memory Meals",
  description: "Ajoute UNE recette au carnet de recettes de la famille de Damien. Lis d'abord toute la source : vidéo, texte à l'écran, voix, légende, commentaires du créateur, puis son site. " +
    "Recopie les ingrédients et leurs quantités exactes, en français et en unités métriques. Raccourcis les étapes, dans l'ordre, une action chacune, avec les durées et les températures. " +
    "N'invente rien : si une quantité n'est donnée nulle part, écris l'ingrédient seul et cite-le dans « a_verifier ». Donne toujours le lien de la publication d'origine. Une collection : un appel par recette.",
  inputSchema: {
    type: "object", additionalProperties: false, required: ["titre", "ingredients", "etapes", "lien"],
    properties: {
      titre: { type: "string", description: "Nom du plat, 2 à 6 mots, sans emoji ni adjectif publicitaire." },
      ingredients: { type: "array", minItems: 2, maxItems: 60, items: { type: "string" }, description: "Un par ligne : « 200 g de farine ». Quantité exacte de la source, sinon l'ingrédient seul." },
      etapes: { type: "array", minItems: 1, maxItems: 20, items: { type: "string" }, description: "Dans l'ordre, sans numéro, une action par étape, 20 mots au plus." },
      lien: { type: "string", description: "Adresse https de la publication ou de la page d'origine." },
      createur: { type: "string", description: "Nom ou @nom du créateur." },
      portions: { type: "integer", minimum: 1, maximum: 99, description: "Nombre de personnes, seulement s'il est donné." },
      preparation: { type: "string", description: "Ex. « 15 min », seulement si c'est donné." },
      cuisson: { type: "string", description: "Ex. « 20 min », seulement si c'est donné." },
      categorie: { type: "string", enum: CATEGORIES },
      photo: { type: "string", description: "Adresse https de la photo du plat, si tu l'as." },
      a_verifier: { type: "string", description: "Ce qui manque ou reste incertain, en une phrase courte." },
    },
  },
  annotations: { title: "Mettre une recette dans Core Memory Meals", readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
};

// --- Adresses : https seulement, vers un hôte public (redirections comprises). ---
function privee(ip: string) {
  const v = ip.match(/^(?:::ffff:)?(\d+)\.(\d+)\.(\d+)\.(\d+)$/i);
  if (v) { const a = +v[1], b = +v[2]; return a === 0 || a === 10 || a === 127 || a >= 224 || (a === 100 && b >= 64 && b <= 127) || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && (b === 168 || b === 0)) || (a === 198 && (b === 18 || b === 19)); }
  const h = ip.toLowerCase(); return h === "::" || h === "::1" || /^f[cd]/.test(h) || /^fe[89ab]/.test(h) || h.startsWith("::ffff:") || h.startsWith("64:ff9b:");
}
async function cible(brut: string) {
  const u = new URL(brut), h = u.hostname.toLowerCase().replace(/\.$/, "");
  if (u.protocol !== "https:" || u.username || u.password || (u.port && u.port !== "443") || !h.includes(".") || /\.(?:localhost|local|internal|lan|home|arpa|intranet|corp)$/.test(h) || /^(\d+\.){3}\d+$/.test(h) || h.startsWith("[")) throw Error("adresse");
  const ips: string[] = []; for (const t of ["A", "AAAA"] as const) { try { ips.push(...(await Deno.resolveDns(h, t)) as string[]); } catch { /* aucun */ } }
  if (ips.some(privee)) throw Error("adresse");
  return u;
}
async function ouvrir(brut: string) {
  let url = brut;
  for (let i = 0; i < 5; i++) {
    const u = await cible(url), r = await fetch(u.href, { redirect: "manual", signal: AbortSignal.timeout(9000), headers: { "User-Agent": BROWSER, "Accept-Language": "fr-CH,fr;q=0.9" } }), ou = r.headers.get("Location");
    if (r.status >= 300 && r.status < 400 && ou) { await r.body?.cancel(); url = new URL(ou, u).href; continue; }
    return r;
  }
  throw Error("redirections");
}
async function image(url: string) {
  try {
    const r = await ouvrir(url), t = (r.headers.get("Content-Type") || "").split(";")[0];
    if (!r.ok || !/^image\/(?:jpeg|png|webp)$/.test(t) || +(r.headers.get("Content-Length") || 0) > 1_200_000) { await r.body?.cancel(); return ""; }
    const b = new Uint8Array(await r.arrayBuffer()); if (b.length < 200 || b.length > 1_200_000) return "";
    let s = ""; for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000));
    return `data:${t};base64,${btoa(s)}`;
  } catch { return ""; }
}
// Pas de photo donnée, ou photo fermée : celle de la publication ou de la page.
async function photoDe(lien: string) {
  try {
    const code = lien.match(/instagram\.com\/(?:[\w.]+\/)?(?:p|reels?|tv)\/([\w-]+)/)?.[1];
    const r = await ouvrir(code ? `https://www.instagram.com/p/${code}/embed/captioned/` : lien); if (!r.ok) return "";
    const h = (await r.text()).slice(0, 2_000_000), vu = (x?: string) => (x || "").replace(/&amp;/g, "&");
    const u = code ? vu(h.match(/class="EmbeddedMediaImage"[^>]*src="([^"]+)"/)?.[1]) : vu(h.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)/i)?.[1] || h.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/i)?.[1]);
    return u ? await image(new URL(u, lien).href) : "";
  } catch { return ""; }
}

// --- La recette ---
const net = (x: unknown, n: number) => String(x ?? "").replace(/[\u0000-\u001f\u007f]+/g, " ").replace(/\s+/g, " ").trim().slice(0, n);
const liste = (x: unknown, n: number, long: number) => (Array.isArray(x) ? x.map((s) => net(s, long).replace(/^(?:\d{1,2}\s*[.)]|[-•*])\s+/, "")).filter(Boolean).slice(0, n) : []);
const cleTitre = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
function cleLien(s: string) {
  try {
    const u = new URL(s), ig = u.hostname.replace(/^(www|m)\./, "") === "instagram.com" && u.pathname.match(/^\/(?:[\w.]+\/)?(?:p|reels?|tv)\/([\w-]+)/);
    if (ig) return "ig:" + ig[1];
    for (const k of [...u.searchParams.keys()]) if (/^(utm_|fbclid$|gclid$|igsh(id)?$|si$)/i.test(k)) u.searchParams.delete(k);
    return u.hostname.replace(/^(www|m)\./, "") + u.pathname.replace(/\/+$/, "") + u.search;
  } catch { return ""; }
}
async function ajouter(a: any): Promise<{ ok: boolean; texte: string }> {
  const non = (texte: string) => ({ ok: false, texte });
  const title = net(a?.titre, 140), ingredients = liste(a?.ingredients, 60, 200), steps = liste(a?.etapes, 20, 400);
  let lien = ""; try { const u = new URL(net(a?.lien, 600)); if (u.protocol === "https:") lien = u.href; } catch { /* absent */ }
  if (title.length < 3) return non("Il manque le titre du plat.");
  if (!lien) return non("Il manque le lien https de la publication d'origine.");
  if (ingredients.length < 2) return non("Il manque les ingrédients. Relis la vidéo, la légende, les commentaires et le site du créateur. Si la recette part en message privé, dis-le à Damien.");
  if (!steps.length) return non("Il manque les étapes. Relis la vidéo, la légende, les commentaires et le site du créateur.");
  const r0 = await fetch(`${REST()}?app=eq.household&coll=eq.recettes&select=id,titre:data->>title,url:data->>url,video:data->>video,supprime:data->>supprime`, { headers: H() });
  if (!r0.ok) return non("Le carnet ne répond pas. Réessaie dans une minute.");
  const la = (await r0.json()).filter((x: any) => x.supprime !== "true"), cle = cleLien(lien);
  const deja = la.find((x: any) => (cle && [x.url, x.video].some((y: string) => y && cleLien(y) === cle)) || cleTitre(x.titre || "") === cleTitre(title));
  if (deja) return { ok: true, texte: `« ${deja.titre} » est déjà dans le carnet. Rien n'a été ajouté.` };

  const film = /(^|\.)(instagram\.com|youtube\.com|youtu\.be|tiktok\.com|facebook\.com)$/i.test(new URL(lien).hostname), t = Date.now(), id = "m-" + crypto.randomUUID();
  const src = (typeof a?.photo === "string" && await image(net(a.photo, 1200))) || await photoDe(lien), qui = net(a?.createur, 60);
  const n = Number(a?.portions), v = net(a?.a_verifier, 240);
  const data = {
    id, title, source: qui || new URL(lien).hostname.replace(/^www\./, ""), url: film ? "" : lien, video: film ? lien : "", videoDirect: false, photo: src ? "doc" : "", photos: [], horsTable: true,
    servings: Number.isInteger(n) && n > 0 && n < 100 ? String(n) : "", prep: net(a?.preparation, 30), cook: net(a?.cuisson, 30), equipment: [], ingredients, steps,
    notes: v ? "À vérifier : " + v : "", category: CATEGORIES.includes(a?.categorie) ? a.categorie : "Plat principal", par: "Muse", cree: t, maj: t,
  };
  const quand = new Date(t).toISOString(), lignes = [...(src ? [{ app: "household", coll: "recettes_photos", id, data: { src }, updated_at: quand }] : []), { app: "household", coll: "recettes", id, data, updated_at: quand }];
  const w = await fetch(REST(), { method: "POST", headers: { ...H(), Prefer: "return=minimal" }, body: JSON.stringify(lignes) });
  if (!w.ok) return non("Le carnet n'a pas pu enregistrer la recette. Réessaie dans une minute.");
  await signer({ relie: carte.relie || t, vu: t, derniere: title });
  return { ok: true, texte: `« ${title} » est dans la Bibliothèque de Damien : ${ingredients.length} ingrédients, ${steps.length} étapes${src ? ", avec photo" : ", sans photo"}. Elle s'affiche à la prochaine ouverture de l'app.` };
}

// --- La clé ---
let carte: any = {};
// Laisse une trace pour l'app. Filtré sur l'empreinte : une clé retirée entre-temps ne revient jamais.
async function signer(plus: Record<string, unknown>) {
  carte = { ...carte, ...plus };
  await fetch(`${REST()}?app=eq.household&coll=eq.recettes_cles&id=eq.muse&data->>hash=eq.${carte.hash}`, { method: "PATCH", headers: { ...H(), Prefer: "return=minimal" }, body: JSON.stringify({ data: carte, updated_at: new Date().toISOString() }), signal: AbortSignal.timeout(8000) }).catch(() => {});
}
const empreinte = async (s: string) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)))].map((b) => b.toString(16).padStart(2, "0")).join("");
function memes(a: string, b: string) { if (a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; }
async function autorise(req: Request) {
  const cle = (req.headers.get("x-api-key") || req.headers.get("Authorization")?.replace(/^Bearer\s+/i, "") || "").trim();
  if (!/^cmm_[\w-]{43}$/.test(cle)) return false;
  const r = await fetch(`${REST()}?app=eq.household&coll=eq.recettes_cles&id=eq.muse&select=data`, { headers: H(), signal: AbortSignal.timeout(8000) }).catch(() => null);
  const d = r?.ok ? (await r.json())[0]?.data : null;
  if (!d?.hash || d.supprime || !memes(await empreinte(cle), String(d.hash))) return false;
  carte = d; return true;
}
let passages: number[] = []; // 30 recettes par heure (compteur en mémoire)
const trop = (t = Date.now()) => { passages = passages.filter((x) => t - x < 3_600_000); if (passages.length >= 30) return true; passages.push(t); return false; };

async function repondre(m: any) {
  const oui = (result: unknown) => ({ jsonrpc: "2.0", id: m.id, result }), erreur = (code: number, message: string) => ({ jsonrpc: "2.0", id: m?.id ?? null, error: { code, message } });
  if (!m || m.jsonrpc !== "2.0" || typeof m.method !== "string") return erreur(-32600, "Requête illisible.");
  if (m.id === undefined) return null; // notification
  switch (m.method) {
    case "initialize": { const v = m.params?.protocolVersion; return oui({ protocolVersion: ["2025-11-25", "2025-06-18", "2025-03-26", "2024-11-05"].includes(v) ? v : "2025-06-18", capabilities: { tools: { listChanged: false } }, serverInfo: { name: "core-memory-meals", title: "Core Memory Meals", version: "1.0.0" }, instructions: "Carnet de recettes de la famille de Damien. Quand il t'envoie un Reel, un lien ou une collection de recettes, lis la source en entier puis utilise ajouter_recette. Réponds-lui en français, en une phrase." }); }
    case "ping": return oui({});
    case "tools/list": if (!carte.relie) await signer({ relie: Date.now() }); return oui({ tools: [OUTIL] });
    case "resources/list": return oui({ resources: [] });
    case "prompts/list": return oui({ prompts: [] });
    case "tools/call": {
      if (m.params?.name !== OUTIL.name) return erreur(-32602, "Outil inconnu.");
      const r = trop() ? { ok: false, texte: "30 recettes par heure au plus. Continue plus tard." } : await ajouter(m.params?.arguments).catch(() => ({ ok: false, texte: "Ajout impossible pour le moment. Réessaie dans une minute." }));
      return oui({ content: [{ type: "text", text: r.texte }], isError: !r.ok });
    }
    default: return erreur(-32601, "Méthode inconnue.");
  }
}
Deno.serve(async (req) => {
  if (!(await autorise(req))) return rep({ error: "Clé absente ou retirée. Damien peut en créer une dans l'app : Réglages › Muse." }, 401, { "WWW-Authenticate": 'Bearer realm="core-memory-meals"' });
  if (req.method !== "POST") return rep({ error: "Utilise POST." }, 405, { Allow: "POST" });
  const brut = await req.text(); if (brut.length > 60_000) return rep({ error: "Trop long." }, 413);
  let m: any; try { m = JSON.parse(brut); } catch { return rep({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "JSON illisible." } }, 400); }
  if (Array.isArray(m)) { const l = []; for (const x of m.slice(0, 20)) { const r = await repondre(x); if (r) l.push(r); } return l.length ? rep(l) : rep(null, 202); }
  const r = await repondre(m);
  return r ? rep(r) : rep(null, 202);
});
