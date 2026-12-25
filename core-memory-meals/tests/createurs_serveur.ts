// Essai local de la fonction recipe-createurs : pages fournies en fichiers, réseau simulé.
// deno run -A core-memory-meals/tests/createurs_serveur.ts <dossier avec createurs-insta.json et createurs-site.json>
const D = Deno.args[0], insta = JSON.parse(Deno.readTextFileSync(D + "/createurs-insta.json")), wp = JSON.parse(Deno.readTextFileSync(D + "/createurs-site.json"));
Deno.env.set("SUPABASE_URL", "https://projet.test");
(Deno as any).resolveDns = async (_h: string, t: string) => (t === "A" ? ["93.184.216.34"] : []);
const rep = (x: unknown, t = "application/json", s = 200) => new Response(typeof x === "string" ? x : JSON.stringify(x), { status: s, headers: { "Content-Type": t } });
let mode = "embed", robots = false;
const noeud = (p: any) => ({ shortcode_media: { shortcode: p.code, display_url: "https://img.test/" + p.code + ".jpg", taken_at_timestamp: p.date, is_video: true, edge_media_to_caption: { edges: [{ node: { text: p.legende } }] } } });
globalThis.fetch = (async (q: any, o: any = {}) => {
  const u = String(q?.url || q), h = u.match(/instagram\.com\/([\w.]+)\/embed/)?.[1] || u.match(/username=([\w.]+)/)?.[1];
  if (u.includes("/auth/v1/user")) return rep({ id: "essai" });
  if (u.includes("is_member")) return rep("true");
  if (u.includes("/embed/captioned")) return rep('<a class="CaptionUsername" href="x">megalowfood</a>', "text/html");
  if (u.includes("/embed/") && mode === "embed" && insta[h!]) { const p = insta[h!]; return rep('<script>s.handle({"contextJSON":' + JSON.stringify(JSON.stringify({ context: { username: h, full_name: p.nom, profile_pic_url: "https://img.test/p.jpg", graphql_media: p.pubs.map(noeud) } })) + "})</script>", "text/html"); }
  if (u.includes("web_profile_info") && mode === "profil" && insta[h!]) { const p = insta[h!]; return rep({ data: { user: { username: h, full_name: p.nom, profile_pic_url_hd: "https://img.test/p.jpg", bio_links: [], edge_owner_to_timeline_media: { edges: p.pubs.map((x: any) => ({ node: noeud(x).shortcode_media })) } } } }); }
  if (u.includes("api.firecrawl.dev")) { const p = insta[JSON.parse(o.body).alexandria.options.handle]; return rep({ data: { alexandria: [{ data: { user: { username: "megalowfood", full_name: p.nom, profile_pic_url: "https://img.test/p.jpg" }, items: p.pubs.map((x: any) => ({ code: x.code, taken_at: x.date, media_type: 2, caption: { text: x.legende }, image_versions2: { candidates: [{ url: "https://img.test/" + x.code + ".jpg", width: 640, height: 1136 }] } })) } }] } }); }
  if (u.startsWith("https://img.test/")) return new Response(new Uint8Array(400), { headers: { "Content-Type": "image/jpeg" } });
  if (u.startsWith("https://healthyfoodcreation.fr") && robots) return rep("Please wait while your request is being verified...", "text/html");
  if (u === "https://megalowfood.com/") return rep("<title>Megalow Food – Recettes à IG bas</title>", "text/html");
  if (u.startsWith("https://megalowfood.com/wp-json")) return rep(u.includes("search=") ? wp.filter((x: any) => /muffin/i.test(x.title.rendered)) : wp);
  return rep("", "text/html", 404);
}) as typeof fetch;
let traiter: (r: Request) => Promise<Response>;
(Deno as any).serve = (h: any) => { traiter = h; };
await import("../../supabase/functions/recipe-createurs/index.ts");
const appel = async (c: unknown, jeton = "a.b.c") => { const r = await traiter(new Request("http://127.0.0.1/", { method: "POST", headers: { Authorization: "Bearer " + jeton }, body: JSON.stringify(c) })); return { s: r.status, ...(await r.json()) }; };
const ok = (c: unknown, m: string, x?: any) => { console.log((c ? "OK  " : "NON ") + m); if (!c) { console.log(JSON.stringify(x, (k, v) => (k === "photo" || k === "portrait" ? String(v).slice(0, 30) : v)).slice(0, 1500)); Deno.exitCode = 1; } };

robots = true;
let r = await appel({ lien: "https://www.instagram.com/healthyfood_creation?igsh=abc" });
ok(r.nom === "Lucie" && r.recettes.length === 4 && !r.recettes.some((x: any) => /concours/i.test(x.titre)), "lien de profil : Lucie, 4 recettes, concours écartés", r);
ok(r.site === "https://healthyfoodcreation.fr" && r.checks.at(-1).note.includes("filtre les robots"), "site cité dans la légende, et son filtre annoncé", r.checks);
console.log("    " + r.recettes.map((x: any) => x.titre).join(" · "));
r = await appel({ lien: "https://www.instagram.com/reel/DhN6RpLyljB/" });
ok(r.handle === "megalowfood" && r.nom === "Ella Hagege" && r.site === "https://megalowfood.com", "lien de Reel : sa créatrice, et son site retrouvé", r);
ok(!r.recettes.some((x: any) => /&\w+;/.test(x.titre)) && r.recettes.filter((x: any) => x.src === "site").length === wp.length && r.recettes.every((x: any) => x.photo && x.lien && x.titre), "recettes du site avec photo et lien", r);
console.log("    " + r.recettes.map((x: any) => x.titre).join(" · "));
mode = "profil"; r = await appel({ lien: "@megalowfood" }); ok(r.recettes.some((x: any) => x.src === "instagram"), "@nom : profil Instagram", r);
mode = "rien"; r = await appel({ lien: "@megalowfood" }); ok(r.s === 200 && r.recettes.length === wp.length, "Instagram fermé : le site suffit", r);
Deno.env.set("FIRECRAWL_API_KEY", "x"); r = await appel({ lien: "@megalowfood" }); ok(r.recettes.some((x: any) => x.src === "instagram"), "Instagram fermé : secours facultatif", r); Deno.env.delete("FIRECRAWL_API_KEY");
r = await appel({ lien: "@inconnu.total" }); ok(r.s === 422 && r.checks.length === 3, "créateur introuvable : 3 raisons", r);
r = await appel({ lien: "megalowfood.com" }); ok(r.s === 200 && r.handle === "" && r.recettes.length === wp.length, "adresse du site seule", r);
r = await appel({ chercher: "muffin", sites: [{ id: "megalowfood", site: "https://megalowfood.com" }] }); ok(r.recettes.length === 1 && r.recettes[0].qui === "megalowfood", "recherche d'un plat dans leurs sites", r);
r = await appel({ lien: "http://127.0.0.1/x" }); ok(r.s === 422, "adresse interne refusée", r);
r = await appel({ lien: "@megalowfood" }, "cle"); ok(r.s === 401, "sans connexion : refusé", r);
Deno.exit(Deno.exitCode || 0);
