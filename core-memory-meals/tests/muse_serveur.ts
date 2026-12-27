// Essai local de la fonction muse-recettes avec le vrai client MCP officiel ; base et réseau simulés.
// deno run -A core-memory-meals/tests/muse_serveur.ts
import { Client } from "npm:@modelcontextprotocol/sdk@1/client/index.js";
import { StreamableHTTPClientTransport } from "npm:@modelcontextprotocol/sdk@1/client/streamableHttp.js";
import { validRecipe, manque, blank } from "../public/table/recette.js";
const vrai = globalThis.fetch, base = new Map<string, any>(), k = (c: string, i: string) => c + "/" + i;
Deno.env.set("SUPABASE_URL", "https://projet.test"); Deno.env.set("SUPABASE_SERVICE_ROLE_KEY", "x");
(Deno as any).resolveDns = async (_h: string, t: string) => (t === "A" ? ["93.184.216.34"] : []);
const rep = (x: unknown, t = "application/json") => new Response(typeof x === "string" ? x : JSON.stringify(x), { headers: { "Content-Type": t } });
let reseau: string[] = [];
globalThis.fetch = (async (q: any, o: any = {}) => {
  const u = String(q?.url || q);
  if (u.startsWith("http://127.0.0.1")) return vrai(q, o);
  if (u.startsWith("https://projet.test/rest/v1/docs")) {
    if (o.method === "POST") { for (const l of JSON.parse(o.body)) base.set(k(l.coll, l.id), l.data); return new Response(null, { status: 201 }); }
    if (o.method === "PATCH") { if (base.get("recettes_cles/muse")?.hash === u.split("hash=eq.")[1]) base.set("recettes_cles/muse", JSON.parse(o.body).data); return new Response(null, { status: 204 }); }
    if (u.includes("recettes_cles")) return rep(base.has("recettes_cles/muse") ? [{ data: base.get("recettes_cles/muse") }] : []);
    return rep([...base].filter(([c]) => c.startsWith("recettes/")).map(([, d]) => ({ id: d.id, titre: d.title, url: d.url, video: d.video, supprime: d.supprime ? "true" : null })));
  }
  reseau.push(u);
  if (u.includes("/embed/captioned/")) return rep('<img class="EmbeddedMediaImage" alt="" src="https://img.test/plat.jpg?a=1&amp;b=2"/>', "text/html");
  if (u.startsWith("https://img.test/")) return new Response(new Uint8Array(900), { headers: { "Content-Type": "image/jpeg" } });
  return new Response("", { status: 404 });
}) as typeof fetch;
let traiter: any; const servir = Deno.serve; (Deno as any).serve = (h: any) => { traiter = h; };
await import("../../supabase/functions/muse-recettes/index.ts");
const s = servir({ port: 0, hostname: "127.0.0.1", onListen() {} }, (r: Request) => traiter(r)), url = new URL(`http://127.0.0.1:${(s.addr as Deno.NetAddr).port}/`);
const ok = (c: unknown, m: string, x?: unknown) => { console.log((c ? "OK  " : "NON ") + m); if (!c) { console.log(JSON.stringify(x)?.slice(0, 900)); Deno.exitCode = 1; } };
const cle = "cmm_" + "a".repeat(43), hash = [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(cle)))].map((b) => b.toString(16).padStart(2, "0")).join("");
const relier = async (c: string) => { const m = new Client({ name: "essai", version: "1" }); await m.connect(new StreamableHTTPClientTransport(url, { requestInit: { headers: { "x-api-key": c } } })); return m; };
ok(await relier(cle).then(() => false, () => true), "sans clé créée dans l'app : refusé");
base.set("recettes_cles/muse", { hash, cree: 1 });
ok(await relier("cmm_" + "b".repeat(43)).then(() => false, () => true), "mauvaise clé : refusée");
const m = await relier(cle), outils = (await m.listTools()).tools;
ok(outils.length === 1 && outils[0].name === "ajouter_recette", "connexion réussie, un seul outil : ajouter", outils.map((x) => x.name));
ok(base.get("recettes_cles/muse").relie > 0, "l'app sait que Muse est relié");
const appel = async (a: any) => { const r: any = await m.callTool({ name: "ajouter_recette", arguments: a }); return { ko: !!r.isError, t: r.content[0].text as string }; };
const reel = { titre: "Granola aux noisettes", ingredients: ["300 g de flocons d’avoine", "100 g de noisettes", "2 cs de miel"], etapes: ["1. Mélange tout.", "Enfourne 20 min à 160 °C."], lien: "https://www.instagram.com/reel/AAAAAAAAAAA/?igsh=x", createur: "@exemple", portions: 4, cuisson: "20 min", categorie: "Petit déjeuner" };
let r = await appel(reel); console.log("    " + r.t);
const f = [...base].find(([c]) => c.startsWith("recettes/m-"))![1];
ok(!r.ko && validRecipe({ ...blank(), ...f, favorite: false }) && !manque(f).length && f.steps[0] === "Mélange tout." && f.video.includes("/reel/") && f.servings === "4", "recette acceptée par l'app, complète", f);
ok(f.horsTable === true && r.t.includes("Bibliothèque"), "elle arrive dans la Bibliothèque, pas sur la table", r);
ok(f.photo === "doc" && base.get("recettes_photos/" + f.id)?.src.startsWith("data:image/jpeg"), "photo du Reel récupérée", f.photo);
ok(base.get("recettes_cles/muse").derniere === "Granola aux noisettes" && base.get("recettes_cles/muse").hash === hash, "dernière recette notée, clé intacte");
r = await appel({ ...reel, titre: "Autre titre", lien: "https://www.instagram.com/p/AAAAAAAAAAA/" }); ok(!r.ko && r.t.includes("déjà") && [...base].filter(([c]) => c.startsWith("recettes/")).length === 1, "même Reel : pas de doublon", r);
r = await appel({ ...reel, titre: "Soupe", lien: "https://a.test/x", etapes: [] }); ok(r.ko && r.t.includes("étapes"), "recette sans étapes : refusée avec l'explication", r);
r = await appel({ ...reel, titre: "Salade", lien: "https://a.test/s", photo: "http://127.0.0.1:9/x.jpg" }); ok(!r.ko && !reseau.some((x) => x.includes("127.0.0.1")), "photo vers une adresse interne : ignorée", r);
base.set("recettes_cles/muse", { supprime: true, hash: "" }); ok(await appel(reel).then(() => false, () => true), "« Déconnecter » : accès coupé tout de suite");
const g = await vrai(url, { method: "GET" }); ok(g.status === 401, "sans clé : rien à lire", g.status);
await s.shutdown(); Deno.exit(Deno.exitCode || 0);
