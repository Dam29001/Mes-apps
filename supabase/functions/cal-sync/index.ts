// Fonction Supabase "cal-sync" : reçoit l'agenda Google envoyé par Google Apps Script
// et l'écrit dans la collection household/calendar. Protégée par un mot de passe (secret SYNC_TOKEN).
const json = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "Content-Type": "application/json" } });

function same(a: string, b: string) {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return json({ error: "method" }, 405);
  const token = Deno.env.get("SYNC_TOKEN") || "";
  const got = req.headers.get("x-sync-token") || "";
  if (token.length < 16 || !same(token, got)) return json({ error: "forbidden" }, 403);

  const raw = await req.text();
  if (raw.length > 900000) return json({ error: "too_big" }, 413);
  let body: any;
  try { body = JSON.parse(raw); } catch { return json({ error: "json" }, 400); }

  const rows: any[] = [];
  for (const id of ["family", "personal"]) {
    const ev = body && body.calendars && body.calendars[id];
    if (!Array.isArray(ev)) continue;
    rows.push({ app: "household", coll: "calendar", id, data: { events: ev.slice(0, 2000), syncedAt: new Date().toISOString() }, updated_at: new Date().toISOString() });
  }
  if (!rows.length) return json({ error: "empty" }, 400);

  const r = await fetch(`${Deno.env.get("SUPABASE_URL")}/rest/v1/docs?on_conflict=app,coll,id`, {
    method: "POST",
    headers: {
      apikey: Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
      Authorization: `Bearer ${Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")}`,
      "Content-Type": "application/json",
      Prefer: "resolution=merge-duplicates,return=minimal",
    },
    body: JSON.stringify(rows),
  });
  if (!r.ok) return json({ error: "db", status: r.status, detail: (await r.text()).slice(0, 300) }, 500);
  return json({ ok: true, family: rows.find((x) => x.id === "family")?.data.events.length ?? null, personal: rows.find((x) => x.id === "personal")?.data.events.length ?? null });
});
