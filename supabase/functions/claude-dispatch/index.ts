// Fonction Supabase "claude-dispatch" : lance la routine Claude Code « Mes-apps · tâche du Dashboard »
// avec le contexte de la tâche. L'URL et le jeton de la routine restent dans CLAUDE_ROUTINE_URL / CLAUDE_ROUTINE_TOKEN,
// jamais dans le code public. Réservé aux membres du Cockpit.
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...CORS, "Content-Type": "application/json" } });
const MAX_TEXT = 60_000;
const recent = new Map<string, number[]>();

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "method" }, 405);
  try {
    const auth = (req.headers.get("Authorization") || "").trim();
    if (!/^Bearer\s+\S+\.\S+\.\S+$/.test(auth)) return json({ error: "unauthorized" }, 401);
    const supabaseUrl = Deno.env.get("SUPABASE_URL") || "";
    const anon = Deno.env.get("SUPABASE_ANON_KEY") || req.headers.get("apikey") || "";
    if (!supabaseUrl) return json({ error: "server" }, 500);

    const user = await fetch(`${supabaseUrl}/auth/v1/user`, { headers: { apikey: anon, Authorization: auth } });
    if (!user.ok) return json({ error: "unauthorized" }, 401);
    const id = String((await user.json())?.id || "");
    const member = await fetch(`${supabaseUrl}/rest/v1/rpc/is_member`, {
      method: "POST",
      headers: { apikey: anon, Authorization: auth, "Content-Type": "application/json" },
      body: JSON.stringify({ a: "cockpit" }),
    });
    if (!member.ok || (await member.json()) !== true) return json({ error: "forbidden" }, 403);

    // Au plus 10 lancements par heure et par compte (la routine en accepte 30).
    const now = Date.now(), list = (recent.get(id) || []).filter((t) => now - t < 3_600_000);
    if (list.length >= 10) return json({ error: "rate_limited" }, 429);

    const raw = await req.text();
    if (raw.length > MAX_TEXT + 2000) return json({ error: "too_big" }, 413);
    let body: Record<string, unknown>;
    try { body = JSON.parse(raw); } catch { return json({ error: "json" }, 400); }
    const text = typeof body?.text === "string" ? body.text.trim().slice(0, MAX_TEXT) : "";
    if (!text) return json({ error: "text" }, 400);

    const url = Deno.env.get("CLAUDE_ROUTINE_URL") || "";
    const token = Deno.env.get("CLAUDE_ROUTINE_TOKEN") || "";
    if (!/^https:\/\/api\.anthropic\.com\/v1\/claude_code\/routines\/trig_[A-Za-z0-9]+\/fire$/.test(url) || !token) {
      return json({ error: "not_configured" }, 503);
    }
    const fired = await fetch(url, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "anthropic-version": "2023-06-01", "anthropic-beta": "experimental-cc-routine-2026-04-01", "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    });
    if (!fired.ok) return json({ error: "upstream", status: fired.status }, 502);
    list.push(now); recent.set(id, list);
    const out = await fired.json().catch(() => ({}));
    const session = typeof out?.claude_code_session_url === "string" && out.claude_code_session_url.startsWith("https://claude.ai/code/") ? out.claude_code_session_url : "";
    return json({ ok: true, session });
  } catch {
    return json({ error: "server" }, 500);
  }
});
