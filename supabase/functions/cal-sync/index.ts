// Fonction Supabase "cal-sync" : reçoit l'agenda Google envoyé par Google Apps Script
// et l'écrit dans la collection household/calendar. Protégée par un mot de passe (secret SYNC_TOKEN).
// Elle sert aussi la file des changements confirmés dans le Brainstorm (household/agenda_queue) :
//   {pull: true}            → renvoie les changements en attente
//   {done: [{id, ok, error}]} → les marque faits ou en erreur
// L'ancien script (agenda seul) continue de marcher.
const json = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "Content-Type": "application/json" } });
const REST = () => `${Deno.env.get("SUPABASE_URL")}/rest/v1`;
const H = () => ({
  apikey: Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  Authorization: `Bearer ${Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")}`,
  "Content-Type": "application/json",
});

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
  const out: any = { ok: true };

  // 1. File d'attente : changements confirmés dans le Brainstorm
  if (body && body.pull === true) {
    const r = await fetch(`${REST()}/docs?app=eq.household&coll=eq.agenda_queue&data->>status=eq.pending&select=id,data&order=id.asc&limit=50`, { headers: H() });
    if (!r.ok) return json({ error: "db", status: r.status }, 500);
    out.queue = (await r.json()).map((x: any) => ({ id: x.id, ...x.data }));
  }
  if (body && Array.isArray(body.done)) {
    for (const d of body.done.slice(0, 50)) {
      if (!d || typeof d.id !== "string") continue;
      const cur = await fetch(`${REST()}/docs?app=eq.household&coll=eq.agenda_queue&id=eq.${encodeURIComponent(d.id)}&select=data`, { headers: H() });
      const row = cur.ok ? (await cur.json())[0] : null;
      if (!row) continue;
      const data = { ...row.data, status: d.ok ? "done" : "error", error: d.ok ? null : String(d.error || "").slice(0, 300), applied_at: new Date().toISOString() };
      await fetch(`${REST()}/docs?app=eq.household&coll=eq.agenda_queue&id=eq.${encodeURIComponent(d.id)}`, {
        method: "PATCH", headers: { ...H(), Prefer: "return=minimal" }, body: JSON.stringify({ data, updated_at: new Date().toISOString() }),
      });
    }
    out.done = body.done.length;
  }

  // 2. Agenda complet (comme avant)
  const rows: any[] = [];
  for (const id of ["family", "personal"]) {
    const ev = body && body.calendars && body.calendars[id];
    if (!Array.isArray(ev)) continue;
    rows.push({ app: "household", coll: "calendar", id, data: { events: ev.slice(0, 2000), syncedAt: new Date().toISOString() }, updated_at: new Date().toISOString() });
  }
  if (!rows.length) return out.queue || out.done !== undefined ? json(out) : json({ error: "empty" }, 400);

  const r = await fetch(`${REST()}/docs?on_conflict=app,coll,id`, {
    method: "POST",
    headers: { ...H(), Prefer: "resolution=merge-duplicates,return=minimal" },
    body: JSON.stringify(rows),
  });
  if (!r.ok) return json({ error: "db", status: r.status, detail: (await r.text()).slice(0, 300) }, 500);
  out.family = rows.find((x) => x.id === "family")?.data.events.length ?? null;
  out.personal = rows.find((x) => x.id === "personal")?.data.events.length ?? null;
  return json(out);
});
