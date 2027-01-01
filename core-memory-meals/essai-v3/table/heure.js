// L'heure commune de la famille : celle du serveur, pas celle du téléphone.
// Deux choix sur le même repas : le dernier gagne, même si une horloge avance. L'écart est gardé pour le hors ligne.
// Limite : une horloge changée pendant la coupure n'est vue qu'au retour du réseau.
const CLE = "mijote.heure.v1", MARGE = 2000; // le serveur donne des secondes entières : sous 2 s, on ne touche à rien
let ecart = 0;
try { const x = Number(localStorage.getItem(CLE)); if (Number.isFinite(x)) ecart = x; } catch { /* l'heure du téléphone suffit */ }
export const maintenant = () => Math.round(Date.now() + ecart);
// Une modification est toujours plus récente que ce qu'elle remplace, même daté trop tard par une horloge en avance.
export const dater = (...avant) => Math.max(maintenant(), ...avant.map((x) => (x || 0) + 1));
// `dit` : l'heure écrite par le serveur ; `depart` et `retour` : l'heure du téléphone autour de sa réponse.
export function reglerHeure(dit, depart, retour = Date.now()) {
  const serveur = Date.parse(dit || ""), trajet = retour - depart;
  if (!Number.isFinite(serveur) || trajet < 0 || trajet > 10_000) return;
  const juste = Math.round(serveur + 500 - (depart + retour) / 2), neuf = Math.abs(juste) < MARGE ? 0 : juste;
  if (neuf === ecart || (neuf && Math.abs(neuf - ecart) < MARGE)) return;
  ecart = neuf; try { localStorage.setItem(CLE, String(neuf)); } catch { /* retrouvé à la prochaine réponse */ }
}
