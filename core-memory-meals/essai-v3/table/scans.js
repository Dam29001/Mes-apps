// Scans envoyés par l'IA depuis le chat. Rien n'entre dans les réserves ni le budget avant ton appui.
import { esc, ic, dire, pastille } from "./noyau.js";
import { partage } from "./partage.js";
import { lireScan, somme } from "./ticket.js";
import { T, langueUI } from "./textes.js";

const S = partage("recettes_scans");
export const scan = (id) => { const x = S.lire(id); return x && lireScan(x); };
export const scans = () => S.tous().map((x) => ({ ...lireScan(x), id: x.id })).sort((a, b) => (a.id < b.id ? 1 : -1));
export const oterScan = (id) => S.ecrire({ [id]: null });
pastille.reserves = () => scans().length;

const jour = (d) => (d ? new Intl.DateTimeFormat({ fr: "fr-CH", en: "en-GB", de: "de-CH" }[langueUI()], { timeZone: "UTC", day: "numeric", month: "short" }).format(Date.parse(d + "T00:00:00Z")) : "");
export const cartesScans = () => scans().map((x) => {
  const oter = `<button class="rond" data-a="scanoter" data-v="${esc(x.id)}" aria-label="${T("Ignorer ce scan", "Dismiss this scan", "Scan verwerfen")}">${ic("x", 20)}</button>`;
  if (x.type === "illisible") return `<div class="scan"><p>${ic("cloche", 28)}<span><b>${T("Scan illisible", "Unreadable scan", "Scan nicht lesbar")}</b><small>${T("Renvoie-le depuis le chat.", "Send it again from the chat.", "Sende ihn nochmals aus dem Chat.")}</small></span></p>${oter}</div>`;
  const ticket = x.type === "ticket", n = ticket ? x.ticket.lignes.length : x.aliments.length, titre = ticket ? [x.ticket.magasin || T("Ticket", "Receipt", "Beleg"), jour(x.ticket.date)].filter(Boolean).join(" · ") : T("Photo du frigo", "Fridge photo", "Kühlschrankfoto");
  return `<div class="scan"><button data-a="${ticket ? "scanticket" : "scanfrigo"}" data-v="${esc(x.id)}">${ic(ticket ? "ticket" : "frigo", 28)}<span><b>${esc(titre)}</b><small>${[T("À confirmer", "To confirm", "Zu bestätigen"), `${n} ${T(n > 1 ? "articles" : "article", n > 1 ? "items" : "item", "Artikel")}`, ticket && `${(x.ticket.total || somme(x.ticket)).toFixed(2)} CHF`].filter(Boolean).join(" · ")}</small></span>${ic("suite", 20)}</button>${oter}</div>`;
}).join("");

// Un scan arrive pendant que l'app est ouverte : le dire une fois.
const vus = new Set(scans().map((x) => x.id));
addEventListener("carnet", (e) => {
  if (!Array.isArray(e.detail) || !e.detail.includes("recettes_scans")) return;
  const neufs = scans().filter((x) => !vus.has(x.id)); neufs.forEach((x) => vus.add(x.id));
  if (neufs.length) dire(T("Un scan attend ton accord dans Réserves.", "A scan is waiting for your OK in Pantry.", "Ein Scan wartet im Vorrat auf dein OK."));
});
