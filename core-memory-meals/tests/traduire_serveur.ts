// Essai local de la fonction recipe-traduire : réseau et Gemini simulés.
// deno run -A core-memory-meals/tests/traduire_serveur.ts
Deno.env.set("SUPABASE_URL", "https://projet.test"); Deno.env.set("GEMINI_API_KEY", "x");
const rep = (x: unknown, s = 200) => new Response(JSON.stringify(x), { status: s });
let sortie: any[] = [], statut = 200, appels = 0;
globalThis.fetch = (async (q: any) => {
  const u = String(q?.url || q);
  if (u.includes("/auth/v1/user")) return rep({ id: "essai" });
  if (u.includes("is_member")) return rep(true);
  appels++; return statut === 200 ? rep({ candidates: [{ content: { parts: [{ text: JSON.stringify(sortie) }] } }] }) : rep({}, statut);
}) as typeof fetch;
let traiter: (r: Request) => Promise<Response>;
(Deno as any).serve = (h: any) => { traiter = h; };
await import("../../supabase/functions/recipe-traduire/index.ts");
const appel = async (c: unknown, jeton = "a.b.c") => { const r = await traiter(new Request("http://127.0.0.1/", { method: "POST", headers: { Authorization: "Bearer " + jeton }, body: JSON.stringify(c) })); return { s: r.status, ...(await r.json()) }; };
const ok = (c: unknown, m: string, x?: any) => { console.log((c ? "OK  " : "NON ") + m); if (!c) { console.log(JSON.stringify(x)); Deno.exitCode = 1; } };

sortie = [{ n: 2, t: "Bake 20 min at 180 °C" }, { n: 1, t: "1.5 dl of milk" }, { n: 3, t: "2 eggs" }];
let r = await appel({ langue: "en", lignes: ["1,5 dl de lait", "Enfourne 20 min à 180 °C", "3 œufs", "Sel"] });
ok(r.lignes[0] === "1.5 dl of milk" && r.lignes[1] === "Bake 20 min at 180 °C", "lignes remises dans l'ordre", r);
ok(r.lignes[2] === "3 œufs", "quantité changée par l'IA : la ligne d'origine reste", r);
ok(r.lignes[3] === "Sel", "ligne oubliée par l'IA : la ligne d'origine reste", r);
statut = 429; appels = 0; r = await appel({ langue: "de", lignes: ["Sel"] }); ok(r.s === 422 && /limite gratuite/.test(r.error) && appels >= 2, "Gemini à sa limite : autres modèles essayés, raison dite", r);
appels = 0; for (const c of [{ langue: "xx", lignes: ["a"] }, { langue: "constructor", lignes: ["a"] }, { langue: "fr", lignes: [] }, { langue: "fr", lignes: [1] }, { langue: "fr", lignes: ["a".repeat(15000)] }]) { r = await appel(c); if (r.s !== 400) ok(false, "demande non valide", r); }
ok(!appels, "demandes non valides refusées sans appeler Gemini");
r = await appel({ langue: "fr", lignes: ["a"] }, "cle"); ok(r.s === 401, "sans connexion : refusé", r);
Deno.exit(Deno.exitCode || 0);
