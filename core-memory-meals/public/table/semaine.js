// Ma semaine : quel plat, quel jour. Calcul seul, à l'heure de Zurich. Lot 1 : gardé sur ce téléphone ; planning familial complet au lot 2.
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
let M = {}; try { const x = JSON.parse(localStorage.getItem(CLE)); if (x && typeof x === "object" && !Array.isArray(x)) M = x; } catch { M = {}; }
export const platDu = (d) => M[d] || "";
export function choisirPlat(d, id) {
  const avant = { ...M }, vieux = iso(utc(aujourdhui()) - 14 * JOUR);
  const noter = (x) => { M = Object.fromEntries(Object.entries(x).filter(([k, v]) => v && k >= vieux)); try { localStorage.setItem(CLE, JSON.stringify(M)); } catch { /* reste en mémoire */ } };
  noter({ ...M, [d]: id }); return () => noter(avant);
}
