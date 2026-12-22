// Fonction Supabase "agenda-ask" : comprend le chat Agenda avec Claude Haiku 5.5.
// La clé reste secrète (variable ANTHROPIC_API_KEY). Rien n'est enregistré ici : la page affiche une carte à confirmer.
// Reçoit {message, today, history: [{who, text}], cards: [{ref, title, date, …}]} ; renvoie {text, actions: [{name, input}]}.
import Anthropic from "npm:@anthropic-ai/sdk@1.25.0";

const PUBLISHABLE = "sb_publishable_VSal70syHDNt3GMsVMKPxw_oe31qY58";
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...CORS, "Content-Type": "application/json" } });

const FIELDS = {
  title: { type: "string", description: "Titre court, sans la date ni l'heure" },
  date: { type: "string", description: "Premier jour, AAAA-MM-JJ" },
  end_date: { type: "string", description: "Dernier jour inclus, AAAA-MM-JJ, seulement si plusieurs jours" },
  start: { type: "string", description: "Heure de début HH:MM (24 h). Absent pour une journée entière" },
  end: { type: "string", description: "Heure de fin HH:MM, seulement si elle est donnée" },
};
const TOOLS: Anthropic.Tool[] = [
  {
    name: "add_event",
    description: "Propose un nouvel événement. Un appel par événement.",
    strict: true,
    input_schema: { type: "object", properties: FIELDS, required: ["title", "date"], additionalProperties: false },
  },
  {
    name: "update_event",
    description: "Corrige une carte déjà affichée. Ne donner que ce qui change.",
    strict: true,
    input_schema: {
      type: "object",
      properties: { ref: { type: "integer", description: "Numéro de la carte" }, ...FIELDS, all_day: { type: "boolean", description: "true pour passer en journée entière" } },
      required: ["ref"],
      additionalProperties: false,
    },
  },
];
const SYSTEM = `Tu aides une famille à remplir son agenda (Europe/Zurich). Les messages sont en français, parfois mêlés d'anglais ou d'allemand, souvent dictés.
- Nouvel événement avec un titre et une date : appelle add_event. « 8am », « 8h », « 8 Uhr » sont des heures : mets-les dans start, jamais dans le titre. Sans heure, c'est une journée entière.
- Le message corrige ou précise une carte affichée (« non, à 8h », « plutôt vendredi », « la première à 10h ») : appelle update_event avec son numéro. Ne crée pas un deuxième événement. Sans précision, il s'agit de la carte la plus récente.
- N'invente jamais une date : s'il manque le titre ou la date d'un nouvel événement, pose une question courte.
- Tu ne peux pas supprimer. Ne dis jamais que c'est enregistré : la personne confirme elle-même.`;

const DAY = /^\d{4}-\d\d-\d\d$/;
const str = (x: unknown, n: number) => String(x ?? "").slice(0, n);

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "method" }, 405);
  try {
    // Seuls les membres de Household peuvent appeler Claude
    const m = await fetch(`${Deno.env.get("SUPABASE_URL")}/rest/v1/rpc/is_member`, {
      method: "POST",
      headers: { apikey: PUBLISHABLE, Authorization: req.headers.get("Authorization") || "", "Content-Type": "application/json" },
      body: JSON.stringify({ a: "household" }),
    });
    if (!m.ok || (await m.json()) !== true) return json({ error: "forbidden" }, 403);

    const apiKey = Deno.env.get("ANTHROPIC_API_KEY");
    if (!apiKey) return json({ error: "no_key" }, 503);

    const body = await req.json();
    const message = str(body.message, 1000).trim();
    if (!message || !DAY.test(body.today)) return json({ error: "input" }, 400);
    const history = (Array.isArray(body.history) ? body.history : []).slice(-12).map((h: any) => `${h?.who === "user" ? "Personne" : "Assistant"} : ${str(h?.text, 500)}`);
    const cards = (Array.isArray(body.cards) ? body.cards : []).slice(-5).map((c: any) => JSON.stringify({
      ref: Number(c?.ref), title: str(c?.title, 120), date: str(c?.date, 10), end_date: str(c?.end_date, 10), start: str(c?.start, 5), end: str(c?.end, 5),
    }));
    const days = [...Array(15)].map((_, i) => {
      const d = new Date(`${body.today}T12:00:00Z`);
      d.setUTCDate(d.getUTCDate() + i);
      return `${d.toLocaleDateString("fr-CH", { weekday: "long", timeZone: "UTC" })} ${d.toISOString().slice(0, 10)}`;
    });
    const prompt = [
      `Aujourd'hui et les jours suivants : ${days.join(", ")}.`,
      `Cartes affichées, de la plus ancienne à la plus récente :\n${cards.join("\n") || "aucune"}`,
      `Échange précédent :\n${history.join("\n") || "aucun"}`,
      `Nouveau message :\n${message}`,
    ].join("\n\n");

    const client = new Anthropic({ apiKey, timeout: 12_000, maxRetries: 0 }); // la page abandonne après 15 s
    const res = await client.messages.create({
      model: "claude-haiku-5-5",
      max_tokens: 4000,
      system: SYSTEM,
      output_config: { effort: "low" },
      tools: TOOLS,
      messages: [{ role: "user", content: prompt }],
    });
    if (res.stop_reason !== "tool_use" && res.stop_reason !== "end_turn") return json({ error: "stop", detail: res.stop_reason }, 502);
    const actions = [], texts = [];
    for (const b of res.content) {
      if (b.type === "tool_use") actions.push({ name: b.name, input: b.input });
      else if (b.type === "text") texts.push(b.text);
    }
    return json({ text: texts.join(" ").trim(), actions });
  } catch (e) {
    if (e instanceof Anthropic.APIError) {
      console.error("claude", e.status, e.message);
      return json({ error: e instanceof Anthropic.RateLimitError ? "rate_limited" : "claude" }, 502);
    }
    console.error(e);
    return json({ error: "server" }, 500);
  }
});
