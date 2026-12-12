// Fonction Supabase "ask" : relaie les messages du chat Household vers Gemini.
// La clé Gemini reste secrète (variable GEMINI_API_KEY), jamais dans le code public.
const PUBLISHABLE = "sb_publishable_VSal70syHDNt3GMsVMKPxw_oe31qY58";
const MODELS = [Deno.env.get("GEMINI_MODEL"), "gemini-3.8-flash", "gemini-3.5-flash-lite", "gemini-2.5-flash"].filter(Boolean) as string[];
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

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  try {
    const auth = req.headers.get("Authorization") || "";
    const body = await req.json();
    if (body.app !== "household") return json({ error: "app" }, 400);

    // Seuls les comptes autorisés sur l'app peuvent appeler Gemini
    const m = await fetch(`${Deno.env.get("SUPABASE_URL")}/rest/v1/rpc/is_member`, {
      method: "POST",
      headers: { apikey: PUBLISHABLE, Authorization: auth, "Content-Type": "application/json" },
      body: JSON.stringify({ a: body.app }),
    });
    if (!m.ok || (await m.json()) !== true) return json({ error: "forbidden" }, 403);

    const contents = Array.isArray(body.contents) ? body.contents.slice(-30) : [];
    const decls = Array.isArray(body.tools) ? body.tools.slice(0, 10).map((t: any) => ({ name: t.name, description: t.description, parameters: fixSchema(t.parameters) })) : [];
    const payload: any = { contents, generationConfig: { temperature: 0.3 } };
    if (decls.length) payload.tools = [{ functionDeclarations: decls }];
    if (JSON.stringify(payload).length > 120000) return json({ error: "too_big" }, 413);

    const key = Deno.env.get("GEMINI_API_KEY");
    if (!key) return json({ error: "no_key" }, 500);
    let last = { status: 500, text: "" };
    for (const model of MODELS) {
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: "POST",
        headers: { "x-goog-api-key": key, "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (r.ok) {
        const j = await r.json();
        const content = j.candidates && j.candidates[0] && j.candidates[0].content;
        return json({ content: content || { role: "model", parts: [{ text: "" }] }, model });
      }
      last = { status: r.status, text: (await r.text()).slice(0, 300) };
      if (r.status === 429) return json({ error: "rate_limited" }, 429);
      if (r.status !== 404 && r.status !== 400) break; // modèle inconnu : essayer le suivant
    }
    return json({ error: "gemini", detail: last }, 502);
  } catch (e) {
    return json({ error: "server", detail: String(e) }, 500);
  }
});
