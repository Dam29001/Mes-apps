// Essai local de la fonction recipe-import : pages et publication fournies en fichiers, Gemini simulé.
// deno run -A core-memory-meals/tests/import_serveur.ts <dossier des pages d'essai>
const D = Deno.args[0], lire = (f: string) => Deno.readTextFileSync(D + "/" + f);
const reel = JSON.parse(lire("reels.json")); // { code: { legende, auteur, commentaires[], site? } } ; site.html et site-recherche.json : la recette sur le site d'un créateur
const vues: string[] = [];
const notes: any[] = []; // ce que le suivi enregistre
const envois: any[] = []; // chaque appel à Gemini, pour compter ce qui part
let gem: (corps: any) => any = () => ({});
Deno.env.set("SUPABASE_URL", "https://projet.test"); Deno.env.set("GEMINI_API_KEY", "x");
(Deno as any).resolveDns = async (_h: string, t: string) => (t === "A" ? ["93.184.216.34"] : []);
const vrai = globalThis.fetch, rep = (x: unknown, t = "application/json") => new Response(typeof x === "string" ? x : JSON.stringify(x), { headers: { "Content-Type": t } });
globalThis.fetch = (async (q: any, o: any = {}) => {
  const u = String(q?.url || q);
  if (u.startsWith("http://127.0.0.1")) return vrai(q, o);
  if (u.includes("/auth/v1/user")) return rep({ id: "essai" + n });
  if (u.includes("is_member")) return rep("true");
  if (u.includes("/rest/v1/docs")) { if (o.method === "POST") notes.push(JSON.parse(o.body)); return new Response(null, { status: 204 }); }
  if (u.includes("generativelanguage")) envois.push(JSON.parse(o.body));
  if (u.includes("generativelanguage")) return rep({ candidates: [{ content: { parts: [{ text: JSON.stringify(gem(JSON.parse(o.body))) }] } }] });
  if (u.includes("api.firecrawl.dev")) {
    const a = JSON.parse(o.body).alexandria, r = reel[a.options.url.match(/\/p\/([\w-]+)/)[1]]; vues.push(a.capability);
    return rep({ success: true, data: { alexandria: [{ data: a.capability.endsWith("comments") ? { comments: r.commentaires.map((text: string) => ({ text, user: {} })) } : { data: { xdt_shortcode_media: { edge_media_to_caption: { edges: [{ node: { text: r.legende } }] }, video_url: "https://video.test/a.mp4", owner: { username: r.auteur } } } } }] } });
  }
  if (u.includes("web_profile_info")) { const x = Object.values(reel).find((r: any) => r.site && u.endsWith("=" + r.auteur)) as any; return x ? rep({ data: { user: { external_url: x.site } } }) : new Response("", { status: 401 }); }
  if (u.includes("/wp-json/wp/v2/search")) return rep(u.includes("bourguignon") ? lire("site-recherche.json") : "[]");
  if (u.includes("bourguignon-champignons")) return rep(lire("site.html"), "text/html");
  if (u === "https://video.test/a.mp4") return new Response(new Uint8Array(2000), { headers: { "Content-Type": "video/mp4" } });
  if (u.includes("migusto")) return rep(lire("migusto.html"), "text/html");
  if (/\.(webp|jpe?g)/.test(u)) return new Response(new Uint8Array(500), { headers: { "Content-Type": "image/jpeg" } });
  return new Response("", { status: 404 });
}) as typeof fetch;
let traiter: (r: Request) => Promise<Response>;
(Deno as any).serve = (h: any) => { traiter = h; };
await import("../../supabase/functions/recipe-import/index.ts");
let n = 0;
// Ce qui est parti à Gemini depuis le dernier appel : « film », « google », « photo » ou « texte ».
const partis = () => envois.splice(0).map((c) => c.tools ? "google" : c.contents[0].parts[0].inlineData?.mimeType.startsWith("video") ? "film" : c.contents[0].parts[0].inlineData ? "photo" : "texte");
const appel = async (corps: unknown) => { n++; const r = await traiter(new Request("http://127.0.0.1/", { method: "POST", headers: { Authorization: `Bearer a.b.c` }, body: JSON.stringify(corps) })); const t = await r.text(); return t.includes("\n") ? t.trim().split("\n").map((l) => JSON.parse(l)) : JSON.parse(t); };
const ok = (c: unknown, m: string, x?: unknown) => { console.log((c ? "OK  " : "NON ") + m); if (!c) { console.log(JSON.stringify(x).slice(0, 900)); Deno.exitCode = 1; } };

// 1. Site suisse : quantités exactes, étapes raccourcies seulement si elles sont fidèles.
gem = (c) => c.systemInstruction.parts[0].text.includes("localises") ? { box_2d: [100, 50, 900, 850] } : { isRecipe: true, title: "Poulet citron", category: "Plat principal", ingredients: ["2 citrons", "480 g de poulet"], steps: ["Saisis le poulet 10 min.", "Fais gonfler le couscous 10 min."] };
let r = await appel({ url: "https://migusto.migros.ch/fr/recettes/poulet-au-citron-avec-couscous/3264822", v: 2 });
ok(r.ingredients.length === 11 && r.ingredients.includes("200 g de couscous") && !r.ingredients.join().includes("480"), "site : 11 ingrédients d'origine, rien de réécrit", r);
ok(r.steps[0] === "Saisis le poulet 10 min." && r.kcal === "350" && r.proteines === "36" && r.total === "30 min" && !r.manque.length, "site : étapes courtes, calories, temps", r);
ok(r.cadre?.r === 0.4, "site : assiette repérée dans la photo", r.cadre);
gem = () => ({ isRecipe: true, title: "Poulet", category: "Plat principal", ingredients: ["2 citrons"], steps: ["Cuis 25 min à 180 °C.", "Sers."] });
r = await appel({ url: "https://migusto.migros.ch/fr/recettes/x/1", v: 2 });
ok(!r.steps.join().includes("180") && r.steps.length === 5, "site : une étape avec un nombre inventé est refusée", r.steps);

// 2. Reel où la recette part en DM, d'après la vraie publication.
const film = (e: any, p: any, motcle = "") => (c: any) => JSON.stringify(c).includes("ecran") && c.contents[0].parts[0].inlineData ? { title: "Granola", ecran: e, paroles: p, motcle } : { isRecipe: false, title: "", category: "Petit déjeuner", ingredients: [], steps: [] };
Deno.env.set("FIRECRAWL_API_KEY", "fc-essai1234");
gem = film({ recette: true, note: "ingrédients et gestes", ingredients: ["miel", "compote", "noisettes", "flocons d'avoine"], steps: ["Étale et tasse."] }, { recette: false, note: "musique seulement", ingredients: [], steps: [] });
partis();
let l = await appel({ url: "https://www.instagram.com/reel/DgnQDrIOgyB/", v: 2, flux: true });
console.log("    " + l.filter((x: any) => x.check).map((x: any) => `${x.check.id} ${x.check.ok ? "✓" : "✗"} ${x.check.note}`).join(" · "));
r = l.at(-1);
ok(l.filter((x: any) => x.check).map((x: any) => x.check.id).join() === "legende,site,commentaires,ecran,paroles,gestes", "Reel : 6 vérifications, de la moins chère à la plus chère", l);
let p = partis();
ok(p.join() === "film", "Reel renvoyé au DM : un seul appel à Gemini, la vidéo", p);
ok(r.dm === "GRANOLA" && r.manque.join() === "les quantités" && r.steps.length === 1, "Reel : quantités manquantes et mot GRANOLA repérés", r);
// 3. Le DM joint complète la fiche.
gem = () => ({ isRecipe: true, title: "Granola", category: "Petit déjeuner", ingredients: ["300 g de flocons d'avoine", "100 g de noisettes", "2 cs de miel"], steps: ["Mélange.", "Enfourne 20 min."] });
r = await appel({ files: [{ mime: "image/jpeg", data: "AAAA" }], partiel: { title: "Granola", ingredients: r.ingredients, steps: r.steps }, v: 2 });
ok(!r.manque.length && r.ingredients[0].startsWith("300 g"), "DM joint : fiche complète", r);
// 4. Reel parlé sans quantités.
gem = film({ recette: false, note: "aucun texte", ingredients: [], steps: [] }, { recette: true, note: "recette dite", ingredients: ["sardines", "citron", "fromage frais", "concombre"], steps: ["Écrase les sardines avec le citron.", "Tartine."] });
l = await appel({ url: "https://www.instagram.com/reel/Das3WRssHvI/", v: 2, flux: true }); r = l.at(-1);
console.log("    " + l.filter((x: any) => x.check).map((x: any) => `${x.check.id} ${x.check.ok ? "✓" : "✗"} ${x.check.note}`).join(" · "));
ok(l[4].check.id === "paroles" && l[4].check.ok && r.manque.join() === "les quantités", "Reel parlé : étapes lues, quantités signalées", r);
p = partis();
ok(!p.includes("google"), "Reel sans blog cité : pas de recherche Google", p);
// 4 bis. La recette complète est en français sur le site du créateur : la vidéo et les commentaires ne sont pas lus.
gem = (c) => c.systemInstruction.parts[0].text.includes("localises") ? { box_2d: [100, 50, 900, 850] } : { isRecipe: true, title: "Bourguignon de champignons", category: "Plat principal", ingredients: ["1 kg de champignons", "3 carottes"], steps: [] };
vues.length = 0;
l = await appel({ url: "https://www.instagram.com/reel/DhAOzfKJ1jI/", v: 2, flux: true }); r = l.at(-1); p = partis();
ok(l.filter((x: any) => x.check).map((x: any) => x.check.id).join() === "legende,site" && l[1].check.ok, "site du créateur : on s'arrête là", l);
ok(!r.manque.length && r.ingredients.length > 5 && r.steps.length > 1 && r.url.includes("bourguignon-champignons"), "site du créateur : recette complète, mot pour mot", r);
ok(p.filter((x) => x !== "photo").join() === "texte" && !vues.some((x) => x.endsWith("comments")), "site du créateur : un seul appel texte (la légende), étapes non renvoyées à Gemini", p);
// 4 ter. Commentaires : seuls ceux qui ressemblent à une recette partent, 6000 caractères au plus ; légende de contexte à 1000.
const pub = reel["DgnQDrIOgyB"], avantC = pub.commentaires, avantL = pub.legende;
pub.commentaires = [...avantC, ...Array(12).fill("300 g de flocons d'avoine, 100 g de noisettes, 2 cuillères de miel. " + "Mélange puis enfourne. ".repeat(30))]; pub.legende = avantL + "\n" + "Un petit mot sur ma journée. ".repeat(80);
gem = film({ recette: false, note: "aucun texte", ingredients: [], steps: [] }, { recette: false, note: "musique", ingredients: [], steps: [] });
await appel({ url: "https://www.instagram.com/reel/DgnQDrIOgyB/", v: 2, flux: true });
const [com, vid] = envois.splice(0).map((c) => c.contents[0].parts.at(-1).text);
ok(com.length < 6200 && com.includes("300 g") && !/granola stp/i.test(com), "commentaires : triés et plafonnés", com?.length);
ok(vid.split("ingrédients :\n").at(-1).length <= 1000, "vidéo : légende de contexte plafonnée", vid?.length);
Object.assign(pub, { commentaires: avantC, legende: avantL });
// 4 quater. Une légende qui renvoie au DM mais donne la recette est bien lue.
pub.legende = "Granola : 300 g d'avoine, 2 cuillères de miel. Commente GRANOLA pour la vidéo."; gem = () => ({ isRecipe: true, title: "Granola", category: "Petit déjeuner", ingredients: ["300 g d'avoine", "2 cuillères de miel"], steps: ["Enfourne."] });
l = await appel({ url: "https://www.instagram.com/reel/DgnQDrIOgyB/", v: 2, flux: true }); p = partis();
ok(l[0].check.ok && p.join().startsWith("texte") && !p.includes("film"), "légende avec DM et ingrédients : lue, puis arrêt", l);
pub.legende = avantL;
// 5. Sans service ni accès : échec expliqué, pas de message vide.
Deno.env.delete("FIRECRAWL_API_KEY"); gem = () => ({ isRecipe: false, title: "", category: "Plat principal", ingredients: [], steps: [] });
l = await appel({ url: "https://www.instagram.com/reel/AAAAAAAAAAA/", v: 2, flux: true });
ok(l.filter((x: any) => x.check).length === 5 && l.at(-1).manque.length === 2, "Instagram fermé : 5 raisons données", l);

// Combo : remplacer un ingrédient. Les règles d'adaptation partent bien, une demande vide est refusée.
let regles = "", demande = "";
gem = (c) => { regles = c.systemInstruction.parts[0].text; demande = c.contents[0].parts[0].text; return { isRecipe: true, title: "Bourguignon et mille-feuille", category: "Plat principal", ingredients: ["1 kg de champignons", "600 g de pommes de terre"], steps: ["Mijote 30 min.", "Enfourne 40 min à 180 °C."] }; };
const base = { title: "Bourguignon", servings: 4, ingredients: ["1 kg de champignons", "200 g de polenta"], steps: ["Mijote 30 min.", "Cuis la polenta 5 min."] };
r = await appel({ adapter: { ...base, enlever: "200 g de polenta", mettre: "mille-feuille" } });
ok(r.kind === "adapte" && r.ingredients.length === 2 && regles.startsWith("Tu adaptes") && demande.includes("Remplaçant : mille-feuille"), "combo : recette adaptée", r);
r = await appel({ adapter: { ...base, enlever: "", mettre: "x" } });
ok(/remplacer/.test(r.error || ""), "combo : demande incomplète refusée", r);
gem = () => ({ isRecipe: false, title: "", ingredients: [], steps: [] });
r = await appel({ adapter: { ...base, enlever: "polenta", mettre: "gravier" } });
ok(/ne marche pas/.test(r.error || ""), "combo : remplacement absurde refusé", r);
// Suivi : le téléphone quitte l'app dès la première vérification, la lecture va au bout et le résultat est noté.
Deno.env.set("FIRECRAWL_API_KEY", "fc-essai1234"); notes.length = 0; n++;
gem = film({ recette: false, note: "aucun texte", ingredients: [], steps: [] }, { recette: true, note: "", ingredients: ["300 g d'avoine"], steps: ["Enfourne."] });
let lecture: Promise<unknown> | undefined; (globalThis as any).EdgeRuntime = { waitUntil: (x: Promise<unknown>) => { lecture = x; } };
const coupee = await traiter(new Request("http://127.0.0.1/", { method: "POST", headers: { Authorization: "Bearer a.b.c" }, body: JSON.stringify({ url: "https://www.instagram.com/reel/DgnQDrIOgyB/", v: 2, flux: true, suivi: "essai-suivi-1" }) }));
const lu = coupee.body!.getReader(); await lu.read(); await lu.cancel(); await lecture;
const der = notes.at(-1);
ok(der?.coll === "recettes_imports" && der.id === "essai-suivi-1" && der.data.checks.length > 2 && der.data.reponse?.ingredients?.length === 1 && der.data.auteur.includes("fitmum"), "app quittée : la lecture finit et le résultat est gardé", notes);
notes.length = 0; await appel({ url: "https://www.instagram.com/reel/DgnQDrIOgyB/", v: 2, flux: true });
ok(!notes.length, "sans suivi : rien n'est noté", notes);
Deno.exit(Deno.exitCode || 0);
