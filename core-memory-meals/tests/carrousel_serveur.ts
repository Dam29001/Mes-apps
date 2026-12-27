// Essai local : un carrousel de photos est lu, une panne passagère est retentée, la vraie raison est affichée.
// deno run -A core-memory-meals/tests/carrousel_serveur.ts   (Instagram, Firecrawl et Gemini simulés)
Deno.env.set("SUPABASE_URL", "https://projet.test"); Deno.env.set("GEMINI_API_KEY", "x"); Deno.env.set("FIRECRAWL_API_KEY", "fc-essai1234");
(Deno as any).resolveDns = async (_h: string, t: string) => (t === "A" ? ["93.184.216.34"] : []);
const rep = (x: unknown, t = "application/json", o = {}) => new Response(typeof x === "string" ? x : JSON.stringify(x), { headers: { "Content-Type": t }, ...o });
let media: any, pannes = 0, appels: string[] = [], envois: any[] = [], poids = 2000, n = 0;
const VIDE = { isRecipe: false, title: "", category: "Plat principal", ingredients: [], steps: [] };
const FICHE = { isRecipe: true, title: "Herb Butter Chicken", category: "Plat principal", servings: 4, ingredients: ["600 g de poulet", "500 g de pommes de terre", "30 g de beurre"], steps: ["Sale le poulet.", "Enfourne 30 min."] };
globalThis.fetch = (async (q: any, o: any = {}) => {
  const u = String(q?.url || q);
  if (u.includes("/auth/v1/user")) return rep({ id: "essai" + n });
  if (u.includes("is_member")) return rep("true");
  if (u.includes("/rest/v1/docs")) return new Response(null, { status: 204 });
  if (u.includes("generativelanguage")) {
    const c = JSON.parse(o.body); envois.push(c); const p = c.contents[0].parts, photos = p.some((x: any) => /^Photo 1 :/.test(x.text || ""));
    return rep({ candidates: [{ content: { parts: [{ text: JSON.stringify(photos ? FICHE : c.systemInstruction.parts[0].text.includes("localises") ? { box_2d: [] } : VIDE) }] } }] });
  }
  if (u.includes("api.firecrawl.dev")) {
    const c = JSON.parse(o.body).alexandria.capability; appels.push(c);
    if (pannes-- > 0) return rep({}, "application/json", { status: 503 });
    return rep({ data: { alexandria: [{ data: c.endsWith("comments") ? { comments: [{ text: "Cookbook", user: {} }] } : { data: { xdt_shortcode_media: media } } }] } });
  }
  if (u.endsWith(".mp4")) return new Response(new Uint8Array(100), { headers: { "Content-Type": "video/mp4", "Content-Length": String(poids) } });
  if (u.endsWith(".jpg")) return new Response(new Uint8Array(500), { headers: { "Content-Type": "image/jpeg" } });
  return new Response("", { status: 404 });
}) as typeof fetch;
let traiter: (r: Request) => Promise<Response>;
(Deno as any).serve = (h: any) => { traiter = h; };
await import("../../supabase/functions/recipe-import/index.ts");
const lire = async (url: string) => { n++; appels = []; envois = []; const r = await traiter(new Request("http://127.0.0.1/", { method: "POST", headers: { Authorization: "Bearer a.b.c" }, body: JSON.stringify({ url, v: 2, flux: true }) })); return (await r.text()).trim().split("\n").map((l) => JSON.parse(l)); };
const ok = (c: unknown, m: string, x?: unknown) => { console.log((c ? "OK  " : "NON ") + m); if (!c) { console.log(JSON.stringify(x)?.slice(0, 900)); Deno.exitCode = 1; } };
const note = (l: any[], id: string) => l.find((x) => x.check?.id === id)?.check;
const legende = { edges: [{ node: { text: "Christmas Day, sorted. Comment COOKBOOK. Full recipes are on the slides." } }] }, owner = { username: "essai" };

media = { edge_media_to_caption: legende, owner, video_url: null, edge_sidecar_to_children: { edges: [1, 2, 3].map((i) => ({ node: { is_video: false, display_url: `https://photo.test/${i}.jpg` } })) } };
let l = await lire("https://www.instagram.com/p/DhTidTbCvo6/?img_index=2"), f = l.at(-1);
ok(f.ingredients?.length === 3 && !f.manque.length, "carrousel : recette lue sur les photos", l);
ok(note(l, "ecran")?.ok && note(l, "paroles")?.note === "photos, pas de vidéo", "carrousel : dit que ce sont des photos", l);
const demande = envois.find((c) => c.contents[0].parts.some((x: any) => /^Photo 1/.test(x.text || ""))).contents[0].parts;
ok(demande.filter((x: any) => x.inlineData).length === 3 && demande.at(-1).text.includes("celle de la photo 2"), "carrousel : la photo partagée est demandée", demande.at(-1));

media = { edge_media_to_caption: legende, owner, video_url: "https://video.test/a.mp4" }; pannes = 1;
l = await lire("https://www.instagram.com/reel/AAAAAAAAAA1/");
ok(appels.filter((x) => x === "instagram/post").length === 2 && !/non donnée/.test(note(l, "ecran")?.note), "panne passagère : un second essai trouve la vidéo", [appels, l]);
pannes = 0; poids = 20_000_000; l = await lire("https://www.instagram.com/reel/AAAAAAAAAA2/");
ok(note(l, "ecran")?.note === "vidéo trop lourde", "vidéo de 20 Mo : raison affichée", l);
media = { edge_media_to_caption: legende, owner, video_url: null }; l = await lire("https://www.instagram.com/reel/AAAAAAAAAA3/");
ok(note(l, "ecran")?.note === "vidéo non donnée par Instagram", "vidéo absente : raison affichée", l);
