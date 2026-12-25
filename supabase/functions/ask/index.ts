// Fonction Supabase "ask" : relaie les messages du chat Household vers Gemini.
// La clé Gemini reste secrète (variable GEMINI_API_KEY), jamais dans le code public.
const PUBLISHABLE = "sb_publishable_VSal70syHDNt3GMsVMKPxw_oe31qY58";
// Le modèle léger d'abord, comme agenda-ask : 3.8-flash dépasse parfois 10 s.
const MODELS = [Deno.env.get("GEMINI_MODEL"), "gemini-3.5-flash-lite", "gemini-3.8-flash", "gemini-2.5-flash"].filter(Boolean) as string[];
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...CORS, "Content-Type": "application/json" } });

// Gemini veut des types en MAJUSCULES et ignore certains mots-clés
function fixSchema(x: any): any {
  if (Array.isArray(x)) return x.map(fixSchema);
  if (x && typeof x === "object") {
    const o: any = {};
    for (const k of Object.keys(x)) {
      if (k === "additionalProperties" || k === "$schema") continue;
      o[k] = k === "type" && typeof x[k] === "string" ? x[k].toUpperCase() : fixSchema(x[k]);
    }
    return o;
  }
  return x;
}

// 20 demandes par minute au plus, comptées par instance (« au mieux »), pour protéger le quota si la page boucle.
let recent: number[] = [];
function limited(now = Date.now()) {
  recent = recent.filter((t) => now - t < 60_000);
  if (recent.length >= 20) return true;
  recent.push(now);
  return false;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "method" }, 405);
  const end = Date.now() + 13_000; // budget total, tous modèles compris
  try {
    const auth = req.headers.get("Authorization") || "";
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") return json({ error: "input" }, 400);
    if (body.app !== "household") return json({ error: "app" }, 400);

    // Seuls les comptes autorisés sur l'app peuvent appeler Gemini
    const m = await fetch(`${Deno.env.get("SUPABASE_URL")}/rest/v1/rpc/is_member`, {
      method: "POST",
      headers: { apikey: PUBLISHABLE, Authorization: auth, "Content-Type": "application/json" },
      body: JSON.stringify({ a: body.app }),
    });
    if (!m.ok || (await m.json()) !== true) return json({ error: "forbidden" }, 403);
    if (limited()) return json({ error: "rate_limited" }, 429);

    const contents = Array.isArray(body.contents) ? body.contents.slice(-30) : [];
    const decls = Array.isArray(body.tools) ? body.tools.slice(0, 10).map((t: any) => ({ name: t.name, description: t.description, parameters: fixSchema(t.parameters) })) : [];
    const payload: any = { contents, generationConfig: { temperature: 0.3 } };
    if (decls.length) payload.tools = [{ functionDeclarations: decls }];
    if (JSON.stringify(payload).length > 120000) return json({ error: "too_big" }, 413);

    const key = Deno.env.get("GEMINI_API_KEY");
    if (!key) return json({ error: "no_key" }, 503);
    let last = 0; // dernier statut Gemini ; 0 = pas de réponse à temps
    for (const model of MODELS) {
      const left = end - Date.now();
      if (left < 1000) break;
      let r: Response, j: any;
      try {
        r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
          method: "POST",
          headers: { "x-goog-api-key": key, "Content-Type": "application/json" },
          body: JSON.stringify(payload),
          signal: AbortSignal.timeout(Math.min(6_000, left)),
        });
        j = r.ok ? await r.json() : await r.json().catch(() => null); // une panne peut répondre en HTML
      } catch (e) {
        last = 0;
        console.error("gemini", model, (e as Error)?.name); // TimeoutError, TypeError… : essayer le suivant
        continue;
      }
      if (!r.ok) {
        last = r.status;
        console.error("gemini", model, r.status, String(j?.error?.status ?? "").slice(0, 40)); // jamais le message : il peut citer la clé
        if (r.status === 401 || r.status === 403) break; // clé refusée : inutile d'essayer un autre modèle
        continue; // modèle inconnu, limite atteinte ou panne : essayer le suivant
      }
      const content = j?.candidates?.[0]?.content;
      return json({ content: content || { role: "model", parts: [{ text: "" }] }, model });
    }
    return last === 429 ? json({ error: "rate_limited" }, 429) : json({ error: "gemini", status: last }, 502);
  } catch (e) {
    console.error("ask", e);
    return json({ error: "server" }, 500);
  }
});
