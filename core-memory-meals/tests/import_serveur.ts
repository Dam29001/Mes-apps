// Essai local de la fonction recipe-import : pages et publication fournies en fichiers, Gemini simulé.
// deno run -A core-memory-meals/tests/import_serveur.ts <dossier des pages d'essai>
const D = Deno.args[0], lire = (f: string) => Deno.readTextFileSync(D + "/" + f);
const reel = JSON.parse(lire("reels.json")); // { code: { legende, auteur, commentaires[], site? } } ; site.html et site-recherche.json : la recette sur le site d'un créateur
const vues: string[] = [];
const notes: any[] = []; // ce que le suivi enregistre
const envois: any[] = []; // chaque appel à Gemini, pour compter ce qui part
let gem: (corps: any) => any = () => ({});
const pages: Record<string, string> = {}, refus = new Set<string>(); let photos: string[] = []; // pages servies telles quelles, images refusées, images demandées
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
    return rep({ success: true, data: { alexandria: [{ data: a.capability.endsWith("comments") ? { comments: r.commentaires.map((text: string) => ({ text, user: {} })) } : { data: { xdt_shortcode_media: { edge_media_to_caption: { edges: [{ node: { text: r.legende } }] }, video_url: "https://video.test/a.mp4", display_url: r.vignette || "", owner: { username: r.auteur } } } } }] } });
  }
  if (u.includes("web_profile_info")) { const x = Object.values(reel).find((r: any) => r.site && u.endsWith("=" + r.auteur)) as any; return x ? rep({ data: { user: { external_url: x.site } } }) : new Response("", { status: 401 }); }
  if (pages[u]) return rep(pages[u], pages[u][0] === "[" ? "application/json" : "text/html");
  if (u.includes("/wp-json/wp/v2/search")) return rep(u.includes("bourguignon") ? lire("site-recherche.json") : "[]");
  if (u.includes("bourguignon-champignons")) return rep(lire("site.html"), "text/html");
  if (u === "https://video.test/a.mp4" || u.includes("cdninstagram.com/v.mp4")) return new Response(new Uint8Array(2000), { headers: { "Content-Type": "video/mp4" } });
  if (u.includes("migusto")) return rep(lire("migusto.html"), "text/html");
  if (/\.(webp|jpe?g)/.test(u)) photos.push(u);
  if (/\.(webp|jpe?g)/.test(u)) return refus.has(u) ? new Response("", { status: 403 }) : new Response(new Uint8Array(500), { headers: { "Content-Type": "image/jpeg" } });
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

const mots = (l: string[]) => Math.max(...l.map((x) => x.split(/\s+/).length));
// 1. Site suisse : quantités exactes, étapes découpées sans aucun appel à Gemini quand elles sont déjà courtes.
gem = (c) => c.systemInstruction.parts[0].text.includes("localises") ? { box_2d: [100, 50, 900, 850] } : { isRecipe: true, title: "Poulet citron", category: "Plat principal", ingredients: ["2 citrons", "480 g de poulet"], steps: ["Saisis le poulet 10 min.", "Fais gonfler le couscous 10 min."] };
let r = await appel({ url: "https://migusto.migros.ch/fr/recettes/poulet-au-citron-avec-couscous/3264822", v: 2 });
ok(r.ingredients.length === 11 && r.ingredients.includes("200 g de couscous") && !r.ingredients.join().includes("480"), "site : 11 ingrédients d'origine, rien de réécrit", r);
ok(partis().filter((x) => x !== "photo").join() === "texte,texte", "site : 15 petits gestes, un appel et un seul nouvel essai quand un temps manque");
ok(r.steps[0] === "Râper fin le zeste des citrons et le réserver. Exprimer le jus des citrons." && r.steps.length === 8 && mots(r.steps) <= 34 && ["10 min", "5 min"].every((x) => r.steps.join().includes(x)) && r.kcal === "350" && r.proteines === "36" && r.total === "30 min" && !r.manque.length, "site : 8 étapes avec les mots du créateur, calories, temps", r);
ok(r.etapesPhotos.length === 8 && !r.etapesPhotos.some(Boolean), "site sans photo d'étape : c'est dit, rien n'est inventé", r.etapesPhotos);
ok(r.photo.startsWith("data:image/") && r.photoUrl.includes("recipeimages.migros.ch"), "site : photo prise dans la recette du site", r.photoUrl);
ok(r.cadre?.r === 0.4, "site : assiette repérée dans la photo", r.cadre);
// 1 bis. Étapes longues (vraie page, avec récit) : seules les étapes partent. Un nombre inventé ou perdu : le texte du créateur, découpé.
const longue = "https://lacuisinedegeraldine.fr/bourguignon-champignons", bonnes = ["Coupe les carottes, les échalotes et les champignons.", "Fais revenir les champignons en plusieurs fois.", "Fais revenir carottes et échalotes.", "Ajoute l’ail haché après 5 minutes.", "Déglace au vin et laisse frémir 2 minutes.", "Laisse mijoter 30 minutes à feu doux."];
let envoi = ""; gem = (c) => c.systemInstruction.parts[0].text.includes("localises") ? { box_2d: [] } : (envoi = c.contents[0].parts[0].text, { steps: bonnes });
partis(); r = await appel({ url: longue, v: 2 });
ok(partis().filter((x) => x !== "photo").join() === "texte" && r.steps.join() === bonnes.join() && !/Personnellement/.test(envoi) && r.ingredients.includes("350 ml vin rouge (type Pinot Noir)"), "étapes longues : un seul appel, étapes courtes, ingrédients du créateur", r.steps);
for (const [cas, l] of [["inventé", [...bonnes, "Enfourne à 180 °C."]], ["perdu", bonnes.filter((x) => !x.includes("30"))]] as const) {
  gem = () => ({ steps: l }); r = await appel({ url: longue, v: 2 });
  ok(!r.steps.join().includes("180") && ["5 minutes", "2 minutes", "30 minutes"].every((x) => r.steps.join().includes(x)) && !/Personnellement|vaut la peine/.test(r.steps.join()), `étapes longues : temps ${cas}, version de Gemini refusée`, r.steps);
}
// Une recette anglaise : un seul appel si rien n'est perdu ; sinon un second, puis le texte d'origine découpé.
const anglais = '<html lang="en"><meta property="og:image" content="https://blog.test/x.jpg"><script type="application/ld+json">' + JSON.stringify({ "@type": "Recipe", name: "Lentil soup", recipeIngredient: ["1 cup lentils", "1 onion"], recipeInstructions: ["Cook the onion for 5-6 minutes until soft. I love this smell!", "Bake at 350°F for 1 1/2 hours."] }) + "</script></html>"; pages["https://blog.test/soup"] = anglais;
const fr = (steps: string[]) => (c: any) => c.systemInstruction.parts[0].text.includes("localises") ? { box_2d: [] } : { isRecipe: true, title: "Soupe de lentilles", category: "Soupe", ingredients: ["240 ml de lentilles", "1 oignon"], steps };
partis(); gem = fr(["Cuis l’oignon 5 à 6 min.", "Enfourne 1 h 30 à 180 °C."]); r = await appel({ url: "https://blog.test/soup", v: 2 });
ok(partis().join() === "texte,photo" && r.steps.length === 2 && r.title === "Soupe de lentilles" && r.vo?.steps.length === 2, "recette anglaise : un seul appel, traduite et courte", r);
gem = fr(["Cuis l’oignon."]); r = await appel({ url: "https://blog.test/soup", v: 2 });
ok(partis().join() === "texte,texte,photo" && r.steps.join("|") === "Cook the onion for 5-6 minutes until soft.|Bake at 350°F for 1 1/2 hours.", "recette anglaise : temps perdu deux fois, texte d'origine découpé", r.steps);
// 1 bis bis. Vraie page dont chaque étape a sa photo (boeuf.html, facultative) : la photo suit son étape, même réunie avec une autre.
const existe = (f: string) => { try { Deno.statSync(D + "/" + f); return true; } catch { return false; } };
if (existe("boeuf.html")) {
  pages["https://lacuisinedegeraldine.fr/boeuf-bourguignon-traditionnel"] = lire("boeuf.html");
  const court = [["Sale et poivre le bœuf.", [1]], ["Fais dorer les lardons à l’huile, réserve.", [2, 3]], ["Saisis le bœuf en plusieurs fois, réserve.", [4, 5]], ["Fais revenir oignon, carottes, ail et beurre.", [6, 7]]] as [string, number[]][];
  gem = (c) => c.systemInstruction.parts[0].text.includes("localises") ? { box_2d: [] } : (envoi = c.contents[0].parts.at(-1).text, { steps: court.map(([texte, de]) => ({ texte, de, photo: 0 })) });
  partis(); r = await appel({ url: "https://lacuisinedegeraldine.fr/boeuf-bourguignon-traditionnel", v: 2 });
  ok(partis().filter((x) => x !== "photo").join() === "texte,texte" && r.steps.join().includes("160 °C") && r.steps.join().includes("2,5 à 3 heures"), "étapes oubliées par Gemini : refusées, texte du créateur", r.steps);
  ok(r.etapesPhotos.length === r.steps.length && r.etapesPhotos.filter((x: string) => /Boeuf-Bourguignon-04\d+/.test(x)).length >= r.steps.length - 2, "photos d'étapes : celles de la source, une par étape", r.etapesPhotos);
  const num = envoi.split("\n").filter((x) => /^\d+\. /.test(x)).slice(0, 23); // tout repris, étape par étape : accepté
  gem = (c) => c.systemInstruction.parts[0].text.includes("localises") ? { box_2d: [] } : { steps: num.map((x, i) => ({ texte: x.replace(/^\d+\. /, ""), de: [i + 1], photo: 0 })) };
  r = await appel({ url: "https://lacuisinedegeraldine.fr/boeuf-bourguignon-traditionnel", v: 2 });
  ok(partis().filter((x) => x !== "photo").length === 1 && r.etapesPhotos.length === r.steps.length && r.etapesPhotos[0].includes("04119") && r.steps[0].startsWith("Saler, poivrer le bœuf. Faire revenir les lardons"), "étapes toutes reprises : version de Gemini gardée, photos suivies", r.etapesPhotos);
}
// Pas-à-pas dans l'article : la photo dont parle l'étape. Une photo sans rapport est refusée, le plat fini n'est jamais proposé.
const pasApas = (e: unknown[]) => '<html lang="fr"><script type="application/ld+json">' + JSON.stringify({ "@type": "Recipe", name: "Curry", image: "https://blog.test/plat.jpg", recipeIngredient: ["2 oignons", "200 g de lentilles"], recipeInstructions: e }) + '</script><main><img src="/plat-800x600.jpg" alt="Curry"><p>Coupe les oignons en dés.</p><img src="/a.jpg" alt="Oignons coupés"><p>Ajoute les lentilles.</p><img src="/b.jpg" alt="Lentilles dans la casserole"></main></html>';
const deux = ["Coupe les oignons.", "Cuis les lentilles 15 min."];
pages["https://blog.test/pas"] = pasApas(deux); gem = (c) => c.systemInstruction.parts[0].text.includes("localises") ? { box_2d: [] } : (envoi = c.contents[0].parts.at(-1).text, { steps: [{ texte: deux[0], de: [1], photo: 1 }, { texte: deux[1], de: [2], photo: 2 }] });
r = await appel({ url: "https://blog.test/pas", v: 2 }); ok(r.etapesPhotos.join() === "https://blog.test/a.jpg,https://blog.test/b.jpg" && !envoi.includes("Curry —"), "pas-à-pas de l'article : chaque photo à son étape", r.etapesPhotos);
gem = (c) => c.systemInstruction.parts[0].text.includes("localises") ? { box_2d: [] } : { steps: [{ texte: deux[0], de: [1], photo: 2 }, { texte: deux[1], de: [2], photo: 2 }] };
r = await appel({ url: "https://blog.test/pas", v: 2 }); ok(r.etapesPhotos.join() === ",https://blog.test/b.jpg", "photo d'un autre geste : refusée", r.etapesPhotos);
const sec = (n: number) => ({ "@type": "HowToSection", itemListElement: deux.map((text, i) => ({ "@type": "HowToStep", text, image: n ? { "@type": "ImageObject", url: "/plat.jpg" } : ["/e" + i + ".jpg"] })) });
pages["https://blog.test/pas"] = pasApas([sec(0)]); partis(); r = await appel({ url: "https://blog.test/pas", v: 2 }); ok(r.etapesPhotos.join() === "https://blog.test/e0.jpg,https://blog.test/e1.jpg" && !partis().includes("texte"), "photos déjà rangées par étape : aucun appel à Gemini", r.etapesPhotos);
gem = () => ({ box_2d: [], steps: [] }); pages["https://blog.test/pas"] = pasApas([sec(1)]); r = await appel({ url: "https://blog.test/pas", v: 2 }); ok(!r.etapesPhotos.some(Boolean), "la photo du plat répétée partout n'est pas une photo d'étape", r.etapesPhotos);
partis();
// 1 ter. Photo : image de partage, puis image de l'article, puis même recette ailleurs sur le site. Sinon rien, et c'est dit.
const ld = { "@type": "Recipe", name: "Curry de lentilles corail", recipeIngredient: ["200 g de lentilles", "1 oignon", "400 ml de lait de coco"], recipeInstructions: ["Cuis 15 min à 95 °C."] }, site = "https://blog.test";
const pageDe = (tete = "", corps = "", x = {}) => `<html lang="fr"><head><title>Curry de lentilles corail – Blog</title>${tete}<script type="application/ld+json">${JSON.stringify({ ...ld, ...x })}</script></head><body><article>${corps}</article></body></html>`;
const photoDe = async (html: string) => { pages[site + "/curry"] = html; photos = []; return await appel({ url: site + "/curry", v: 2 }); };
gem = () => ({ box_2d: [] });
r = await photoDe(pageDe('<meta property="og:image" content="https://blog.test/curry.jpg">')); ok(r.photo && r.photoUrl.endsWith("/curry.jpg"), "photo : image de partage", r);
r = await photoDe(pageDe('<meta property="og:image" content="https://blog.test/logo-site.jpg">', '<img src="/pub-montre.jpg" alt="Montre"><img data-src="/img/curry-lentilles.jpg" src="data:,x" alt="">')); ok(r.photoUrl === site + "/img/curry-lentilles.jpg" && photos.length === 1, "photo : image du plat dans l'article, logo et publicité écartés", photos);
r = await photoDe(pageDe('<meta property="og:image" content="https://blog.test/b.jpg">', "", { image: { "@type": "ImageObject", url: "https://blog.test/refusee.jpg" } })); ok(r.photoUrl.endsWith("refusee.jpg"), "photo : celle de la recette d'abord", r.photoUrl);
refus.add("https://blog.test/refusee.jpg"); r = await photoDe(pages[site + "/curry"]); ok(r.photoUrl.endsWith("/b.jpg"), "photo refusée : la suivante", r.photoUrl);
r = await photoDe(pageDe("", "", { image: "https://blog.test/refusee.jpg" })); ok(!r.photo && !r.photoUrl && r.photos[0].endsWith("refusee.jpg"), "photo refusée au service : le téléphone pourra l'essayer", r);
r = await photoDe(pageDe()); ok(!r.photo && !r.photoUrl && !r.photos.length && r.steps.length === 1 && !r.manque.length, "page sans photo : recette lue, photo absente", r);
pages[site + "/wp-json/wp/v2/search?search=Curry%20de%20lentilles%20corail&per_page=5&subtype=post"] = JSON.stringify([{ title: "Curry de lentilles vertes", url: site + "/vertes" }, { title: "Mon curry de lentilles corail", url: site + "/autre" }]);
pages[site + "/vertes"] = '<html><meta property="og:image" content="https://blog.test/vertes.jpg"></html>'; pages[site + "/autre"] = '<html><meta property="og:image" content="https://blog.test/autre.jpg"></html>';
r = await photoDe(pageDe()); ok(r.photoUrl === site + "/autre.jpg", "photo : même recette ailleurs sur le site, jamais un plat voisin", r.photoUrl);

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
gem = (c) => c.systemInstruction.parts[0].text.includes("localises") ? { box_2d: [100, 50, 900, 850] } : c.systemInstruction.parts[0].text.startsWith("Raccourcis") ? { steps: bonnes } : { isRecipe: true, title: "Bourguignon de champignons", category: "Plat principal", ingredients: ["1 kg de champignons", "3 carottes"], steps: [] };
vues.length = 0;
l = await appel({ url: "https://www.instagram.com/reel/DhAOzfKJ1jI/", v: 2, flux: true }); r = l.at(-1); p = partis();
ok(l.filter((x: any) => x.check).map((x: any) => x.check.id).join() === "legende,site" && l[1].check.ok, "site du créateur : on s'arrête là", l);
ok(!r.manque.length && r.ingredients.length > 5 && r.steps.length > 1 && r.url.includes("bourguignon-champignons"), "site du créateur : recette complète, étapes découpées", r);
ok(p.filter((x) => x !== "photo").join() === "texte,texte" && !vues.some((x) => x.endsWith("comments")) && !/Personnellement/.test(r.steps.join()) && r.photo, "site du créateur : la légende, puis ses étapes longues ; photo du site", p);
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
// 4 quinquies. Vignette Instagram : gardée si elle répond. Refusée : photo du site du créateur, sinon l'app prendra une image de la vidéo.
gem = (c) => c.systemInstruction.parts[0].text.includes("localises") ? { box_2d: [] } : { isRecipe: true, title: "Bourguignon de champignons", category: "Plat principal", ingredients: ["1 kg de champignons", "3 carottes"], steps: ["1. Coupe tout. Fais mijoter 30 min 🍲"] };
const geraldine = reel["DhAOzfKJ1jI"], granola = reel["DgnQDrIOgyB"]; geraldine.vignette = "https://cdn.test/v.jpg"; granola.vignette = "https://cdn.test/g.jpg"; granola.legende = "300 g d'avoine, 2 cuillères de miel. Enfourne.";
r = (await appel({ url: "https://www.instagram.com/reel/DhAOzfKJ1jI/", v: 2, flux: true })).at(-1); ok(r.photoUrl === geraldine.vignette && r.steps.join("|") === "Coupe tout. Fais mijoter 30 min." && r.film === true && r.clip === "https://video.test/a.mp4", "Reel : vignette gardée, étape nettoyée, vidéo proposée pour les photos d'étapes", r);
refus.add(geraldine.vignette).add(granola.vignette);
r = (await appel({ url: "https://www.instagram.com/reel/DhAOzfKJ1jI/", v: 2, flux: true })).at(-1); ok(r.photo && r.photoUrl.includes("lacuisinedegeraldine.fr"), "Reel sans vignette : photo de la même recette sur le site du créateur", r.photoUrl);
r = (await appel({ url: "https://www.instagram.com/reel/DgnQDrIOgyB/", v: 2, flux: true })).at(-1); ok(!r.photo && !r.photoUrl && r.film === true, "Reel sans aucune photo : la vidéo reste possible", r);
granola.legende = avantL; delete granola.vignette; delete geraldine.vignette; partis();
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
// Photos d'un Reel : la vidéo déjà trouvée ressert, seulement si elle vient d'Instagram. Une vidéo jointe rend ses passages.
gem = () => ({ passages: [{ etape: 1, debut: "00:04", fin: "00:07", visible: true }, { etape: 2, debut: "00:09", fin: "00:12", visible: false }] }); vues.length = 0;
const brute = async (extraits: unknown) => { n++; return await traiter(new Request("http://127.0.0.1/", { method: "POST", headers: { Authorization: "Bearer a.b.c" }, body: JSON.stringify({ extraits }) })); };
const lien = "https://www.instagram.com/reel/DgnQDrIOgyB/";
let v = await brute({ url: lien, steps: ["Mélange.", "Enfourne."], clip: "https://scontent-1.cdninstagram.com/v.mp4" }); await v.body?.cancel();
ok(v.headers.get("x-extraits") === "[[4,7],null]" && !vues.length, "photos d'un Reel : passages rendus, publication pas relue", v.headers.get("x-extraits"));
v = await brute({ url: lien, steps: ["Mélange."], clip: "https://pirate.test/v.mp4" }); await v.body?.cancel(); ok(v.ok && vues.length === 1, "adresse de vidéo étrangère : ignorée", vues);
v = await brute({ steps: ["Mélange.", "Enfourne."], fichier: { mime: "video/mp4", data: "AAAA" } }); ok(JSON.stringify((await v.json()).passages) === "[[4,7],null]", "vidéo jointe : passages rendus");
Deno.exit(Deno.exitCode || 0);
