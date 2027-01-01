// Une liste commune à la famille : réserves, courses, planning, tickets… Chaque ligne se synchronise seule, la dernière modification gagne.
// Ajout seulement : une ligne retirée est marquée `supprime`, jamais effacée. Sans réseau, tout marche et part au prochain réveil.
import { docs, session } from "./nuage.js";
const bonne = (x) => x && typeof x === "object" && !Array.isArray(x);
const toutes = [];
export function partage(coll) {
  const cle = "mijote." + coll + ".v1";
  let M = {}; try { const x = JSON.parse(localStorage.getItem(cle)); if (bonne(x)) M = Object.fromEntries(Object.entries(x).filter(([, y]) => bonne(y))); } catch { M = {}; }
  const noter = (x) => { M = x; try { localStorage.setItem(cle, JSON.stringify(M)); } catch { /* reste en mémoire */ } };
  const envoyer = async (ids) => { try { if (ids.length && await session()) await docs.ecrire(ids.map((id) => ({ coll, id, data: M[id] }))); } catch { /* renvoyé au prochain réveil */ } };
  const l = {
    lire: (id) => (M[id] && !M[id].supprime ? M[id] : null),
    tous: () => Object.entries(M).filter(([, x]) => !x.supprime).map(([id, x]) => ({ ...x, id })),
    // { id: données | null }. null retire. Rend de quoi annuler.
    ecrire(x, t = Date.now()) {
      const avant = Object.fromEntries(Object.keys(x).map((id) => [id, M[id]])), y = { ...M };
      for (const [id, d] of Object.entries(x)) y[id] = d ? { ...d, maj: t } : { supprime: true, maj: t };
      noter(y); envoyer(Object.keys(x));
      return () => l.ecrire(Object.fromEntries(Object.entries(avant).map(([id, d]) => { if (!d || d.supprime) return [id, null]; const { maj, ...z } = d; return [id, z]; })), Math.max(Date.now(), t + 1));
    },
    // Des lignes venues d'ailleurs, sans jamais remplacer une ligne connue.
    amorcer(x) { const y = { ...x, ...M }; if (Object.keys(y).length > Object.keys(M).length) noter(y); },
    async synchroniser() {
      const la = Object.fromEntries((await docs.lire(coll)).filter((d) => bonne(d.data)).map((d) => [d.id, d.data])), y = { ...M }; let ici = false;
      for (const [id, d] of Object.entries(la)) if ((d.maj || 0) > (y[id]?.maj || 0)) { y[id] = d; ici = true; }
      if (ici) noter(y);
      await envoyer(Object.keys(y).filter((id) => (y[id].maj || 0) > (la[id]?.maj || 0)));
      return ici;
    },
  };
  toutes.push(l); return l;
}
export async function synchroniserPartages() {
  try { if (!navigator.onLine || !(await session())) return; } catch { return; }
  const r = await Promise.all(toutes.map((l) => l.synchroniser().catch(() => false))); if (r.some(Boolean)) dispatchEvent(new Event("carnet"));
}
