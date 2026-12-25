// Fonction Supabase "grok-dispatch" : relaie une demande du Dashboard perso vers Grok Bot.
// L'URL et le secret du webhook restent dans GROK_WEBHOOK_URL / GROK_WEBHOOK_SECRET, jamais dans le code public.
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...CORS, "Content-Type": "application/json" } });
const ACTIONS = new Set(["brainstorm_triage", "dashboard_sync", "targeted_audit", "prepare_prompt", "custom_task"]);
const SOURCES = new Set(["cockpit", "brainstorm"]);
const MAX_BODY = 32 * 1024;

function clip(value: unknown, max: number) {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, max);
}

// 20 demandes par minute au plus, comptées par instance (« au mieux »), pour protéger le quota si la page boucle.
let recent: number[] = [];
function limited(now = Date.now()) {
  recent = recent.filter((t) => now - t < 60_000);
  if (recent.length >= 20) return true;
  recent.push(now);
  return false;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "method" }, 405);
  try {
    const auth = (req.headers.get("Authorization") || "").trim();
    if (!auth) return json({ error: "unauthorized" }, 401);

    const supabaseUrl = Deno.env.get("SUPABASE_URL") || "";
    if (!supabaseUrl) return json({ error: "server" }, 500);
    const member = await fetch(`${supabaseUrl}/rest/v1/rpc/is_member`, {
      method: "POST",
      headers: {
        apikey: Deno.env.get("SUPABASE_ANON_KEY") || req.headers.get("apikey") || "",
        Authorization: auth,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ a: "cockpit" }),
    });
    if (!member.ok || (await member.json()) !== true) return json({ error: "forbidden" }, 403);
    if (limited()) return json({ error: "rate_limited" }, 429);

    const raw = await req.text();
    if (raw.length > MAX_BODY) return json({ error: "too_big" }, 413);
    let body: Record<string, unknown>;
    try { body = JSON.parse(raw); } catch { return json({ error: "json" }, 400); }
    if (!body || typeof body !== "object" || Array.isArray(body)) return json({ error: "json" }, 400);

    const action = clip(body.action, 40);
    if (!ACTIONS.has(action)) return json({ error: "action" }, 400);
    const source = clip(body.source, 20);
    if (source && !SOURCES.has(source)) return json({ error: "source" }, 400);
    const project = clip(body.project, 80);
    const title = clip(body.title, 200);
    const details = clip(body.details, 24000);

    const webhook = Deno.env.get("GROK_WEBHOOK_URL") || "";
    const secret = Deno.env.get("GROK_WEBHOOK_SECRET") || "";
    if (!webhook || !secret) return json({ error: "not_configured" }, 500);

    const dispatch_id = crypto.randomUUID();
    const requested_at = new Date().toISOString();
    const payload: Record<string, string> = { dispatch_id, requested_at, action };
    if (project) payload.project = project;
    if (title) payload.title = title;
    if (details) payload.details = details;
    if (source) payload.source = source;

    const forwarded = await fetch(webhook, {
      method: "POST",
      headers: { Authorization: `Bearer ${secret}`, "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(15_000),
    });
    if (!forwarded.ok) return json({ error: "upstream", status: forwarded.status }, 502);
    return json({ ok: true, dispatch_id, status: forwarded.status });
  } catch {
    return json({ error: "server" }, 500);
  }
});
