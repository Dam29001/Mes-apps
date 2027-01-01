// Ma semaine : quel plat, quel jour, pour qui. À l'heure de Zurich, commun à la famille.
import { partage } from "./partage.js";
const CLE = "mijote.semaine.v1", JOUR = 864e5;
export const aujourdhui = (t = Date.now()) => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Zurich", year: "numeric", month: "2-digit", day: "2-digit" }).format(t);
const utc = (d) => Date.parse(d + "T00:00:00Z"), iso = (t) => new Date(t).toISOString().slice(0, 10);
export const jourDe = (d) => (new Date(utc(d)).getUTCDay() + 6) % 7; // 0 = lundi
// Mardi à jeudi : la prépa de mercredi passe devant. Vendredi à lundi : celle de dimanche.
export const priorite = (d) => ([1, 2, 3].includes(jourDe(d)) ? "mer" : "dim");
// Chaque groupe montre ses jours en cours, ou les prochains quand ils sont passés. Aucune date enregistrée ne bouge.
export function groupes(d) {
  const j = jourDe(d), lundi = utc(d) - j * JOUR, jours = (de, n, dernier) => Array.from({ length: n }, (_, i) => iso(lundi + ((j > dernier ? 7 : 0) + de + i) * JOUR));
  const l = [{ k: "dim", jours: jours(0, 3, 2) }, { k: "mer", jours: jours(3, 2, 4) }];
  return { ordre: priorite(d) === "mer" ? l.reverse() : l, weekend: jours(5, 2, 6) };
}
// Les plats prévus : commun à la famille. Une ligne par jour, { matin, midi, gouter, soir } → recette.
const P = partage("recettes_planning");
try { const v = JSON.parse(localStorage.getItem(CLE)); if (v && typeof v === "object" && !Array.isArray(v)) P.amorcer(Object.fromEntries(Object.entries(v).filter(([, x]) => typeof x === "string" && x).map(([d, x]) => [d, { soir: x, maj: 1 }]))); } catch { /* rien à reprendre */ }
export const REPAS = ["matin", "midi", "gouter", "soir"];
export const platDu = (d, repas = "soir") => P.lire(d)?.[repas] || "";
// { "2027-01-04": id } pour un repas. Rend de quoi annuler.
export function poserPlats(x, repas = "soir") {
  return P.ecrire(Object.fromEntries(Object.entries(x).map(([d, id]) => { const { maj, majRepas, ...j } = P.lire(d) || {}, y = { ...j }; if (id) y[repas] = id; else delete y[repas]; return [d, Object.keys(y).length ? y : null]; })));
}
export const choisirPlat = (d, id, repas) => poserPlats({ [d]: id }, repas);
export const plusTard = (d, n) => iso(utc(d) + n * JOUR);
export const ecartJours = (a, b) => Math.round((utc(b) - utc(a)) / JOUR);
// Le jour où ce plat est préparé : dimanche pour lundi à mercredi, mercredi pour jeudi et vendredi, sinon le jour même.
export const prepaDe = (d) => { const j = jourDe(d); return j <= 2 ? plusTard(d, -(j + 1)) : j <= 4 ? plusTard(d, -(j - 2)) : d; };

// Qui mange quoi : quatre repas, activables pour chacun. `part` : une portion pour un adulte, à régler pour l'enfant.
const F = partage("recettes_foyer"), REPOS = { personnes: [{ k: "a1", nom: "Adulte 1", part: 1, repas: ["soir"] }, { k: "a2", nom: "Adulte 2", part: 1, repas: ["soir"] }, { k: "e", nom: "Enfant", part: 0.5, enfant: true, repas: ["soir"] }], restes: false };
export const foyer = () => { const f = F.lire("foyer"); return f && Array.isArray(f.personnes) && f.personnes.length ? f : REPOS; };
export const reglerFoyer = (x) => { const { maj, ...f } = foyer(); return F.ecrire({ foyer: { ...f, ...x } }); };
export const repasActifs = (f = foyer()) => { const l = REPAS.filter((r) => f.personnes.some((p) => p.repas.includes(r))); return l.length ? l : ["soir"]; };
// Portions d'un repas. « Restes » : le dîner compte aussi le midi du lendemain. Toujours arrondi au-dessus.
export function portionsDe(repas = "soir", f = foyer()) {
  const n = (r) => f.personnes.reduce((s, p) => s + (p.repas.includes(r) ? +p.part || 0 : 0), 0), tous = f.personnes.reduce((s, p) => s + (+p.part || 0), 0);
  return Math.max(1, Math.ceil(n(repas) + (repas === "soir" && f.restes ? n("midi") || tous : 0) - 1e-9));
}
