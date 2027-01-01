// La cuisson en cours : recette, étape, portions et minuteurs. Gardée sur le téléphone : sortir ou fermer l'app ne perd rien.
// Un minuteur garde son heure de fin, pas un compte à rebours : il reste juste après une fermeture.
const CLE = "mijote.cuisson.v1";
export function relire(brut, t = Date.now()) {
  let c; try { c = JSON.parse(brut); } catch { return null; }
  if (!c || typeof c.id !== "string" || !Number.isInteger(c.etape) || c.etape < 0 || !Array.isArray(c.minuteurs)) return null;
  const n = (x) => Number.isFinite(x);
  return avancer({ ...c, minuteurs: c.minuteurs.filter((m) => m && typeof m.i === "string" && Number.isInteger(m.e) && n(m.s) && n(m.reste)) }, t).cuisson;
}
// Met les minuteurs à l'heure `t`. Rend aussi ceux qui viennent de finir.
export function avancer(c, t = Date.now()) {
  const finis = [];
  const minuteurs = c.minuteurs.map((m) => {
    if (!m.marche) return m;
    const reste = Math.max(0, (m.fin - t) / 1000); if (reste > 0) return { ...m, reste };
    const y = { ...m, reste: 0, marche: false, fini: true }; finis.push(y); return y;
  });
  return { cuisson: { ...c, minuteurs }, finis };
}
export let C = (() => { try { return relire(localStorage.getItem(CLE)); } catch { return null; } })();
const noter = () => { try { if (C) localStorage.setItem(CLE, JSON.stringify(C)); else localStorage.removeItem(CLE); } catch { /* reste en mémoire */ } };
export function demarrer(id, portions) { C = { id, etape: 0, portions, appareil: null, minuteurs: [], t: Date.now() }; noter(); }
export function finir() { C = null; noter(); }
export function changer(x) { if (C) { C = { ...C, ...x, t: Date.now() }; noter(); } }
const surUn = (i, f) => { if (C) changer({ minuteurs: C.minuteurs.map((m) => (m.i === i ? f(m) : m)) }); };
let suite = 0;
export function lancer(e, s, t = Date.now()) { if (C) changer({ minuteurs: [...C.minuteurs, { i: t.toString(36) + (suite++).toString(36), e, s, reste: s, marche: true, fin: t + s * 1000, fini: false }] }); }
export function basculer(i, t = Date.now()) { surUn(i, (m) => (m.fini ? m : m.marche ? { ...m, marche: false, reste: Math.max(0, (m.fin - t) / 1000) } : { ...m, marche: true, fin: t + m.reste * 1000 })); }
export function arreter(i) { if (C) changer({ minuteurs: C.minuteurs.filter((m) => m.i !== i) }); }
export function battre(t = Date.now()) { if (!C) return []; const x = avancer(C, t); C = x.cuisson; if (x.finis.length) noter(); return x.finis; }
export const actifs = () => (C ? [...C.minuteurs].sort((a, b) => b.fini - a.fini || a.reste - b.reste) : []);
export const enMarche = () => !!C?.minuteurs.some((m) => m.marche);
