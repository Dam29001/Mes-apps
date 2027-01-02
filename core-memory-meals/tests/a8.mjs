// Calculs de Ma Table A8 : quantités à droite, durées, cuisson reprise, réglages de robot, semaine.
import assert from "node:assert/strict";
const D = new URL("../public/table/", import.meta.url), m = {}; globalThis.dispatchEvent ||= () => true; globalThis.localStorage = { d: {}, getItem(k) { return this.d[k] ?? null; }, setItem(k, v) { this.d[k] = v; }, removeItem(k) { delete this.d[k]; } };
const { partager, durees } = await import(new URL("recette.js", D)), K = await import(new URL("cuisson.js", D)), A = await import(new URL("appareils.js", D)), S = await import(new URL("semaine.js", D));

// Quantités : à droite, sans perdre un mot
for (const [l, q, nom] of [["800 g butternut en cubes", "800 g", "butternut en cubes"], ["200 g de farine", "200 g", "farine"], ["1 c. à soupe d’huile", "1 c. à soupe", "huile"], ["2 oignons", "2", "oignons"], ["Farine : 250 g", "250 g", "Farine"], ["2 gousses d'ail", "2 gousses", "ail"], ["P.M fleur de sel", "", "P.M fleur de sel"], ["2 à 3 carottes", "", "2 à 3 carottes"], ["3 EL Pistaziencreme", "3 EL", "Pistaziencreme"], ["1 grosse courgette", "1", "grosse courgette"], ["1/2 citron", "1/2", "citron"], ["2 cuillères à soupe d'huile d'olive", "2 cuillères à soupe", "huile d'olive"]]) assert.deepEqual(partager(l), { q, nom }, l);
// Durées : toutes celles qui sont écrites, la plus courte d'une fourchette
assert.deepEqual(durees("Cuire 5 min côté peau, puis 4 min."), [300, 240]);
assert.deepEqual(durees("Mijoter 2 à 3 minutes"), [120]);
assert.deepEqual(durees("Cuisez 7 à 8 h ou à haute température 4 à 5 h."), []); // au-delà de 3 h : pas de minuteur
assert.deepEqual(durees("Au four 1 h 20 à 180 °C"), [4800]);
assert.deepEqual(durees("Mélanger les pâtes."), []);
assert.deepEqual(durees("Faire revenir 10 min puis 10 min"), [600]);

// Cuisson : deux minuteurs ensemble, app fermée, reprise
const t = 1_000_000; K.demarrer("r1", 4); K.changer({ etape: 2 }); K.lancer(0, 300, t); K.lancer(2, 60, t);
let c = K.relire(localStorage.d["mijote.cuisson.v1"], t + 30_000);
assert.equal(c.etape, 2); assert.equal(c.portions, 4); assert.deepEqual(c.minuteurs.map((x) => x.reste), [270, 30]);
c = K.relire(localStorage.d["mijote.cuisson.v1"], t + 90_000); // rouverte plus tard : l'un a fini, l'autre continue
assert.deepEqual(c.minuteurs.map((x) => [x.fini, x.marche, x.reste]), [[false, true, 210], [true, false, 0]]);
const a = K.C.minuteurs[0].i; K.basculer(a, t + 100_000); assert.equal(K.C.minuteurs[0].reste, 200); // pause
assert.equal(K.battre(t + 200_000).length, 1); assert.equal(K.C.minuteurs[0].reste, 200); // en pause, il ne bouge pas
K.basculer(a, t + 300_000); K.battre(t + 310_000); assert.equal(K.C.minuteurs[0].reste, 190);
K.arreter(a); assert.equal(K.C.minuteurs.length, 1); K.finir(); assert.equal(localStorage.d["mijote.cuisson.v1"], undefined);
for (const x of ["", "null", "{}", '{"id":"a","etape":-1,"minuteurs":[]}', "[1]"]) assert.equal(K.relire(x), null);

// Robots : affiché seulement si la source l'écrit pour l'appareil, dans les limites de la notice
const r = (steps, title = "Ratatouille au Monsieur Cuisine") => ({ title, source: "", url: "", equipment: [], ingredients: [], steps }), v = (k, s, titre) => A.verdict(k, r([s], titre), s).etat;
assert.equal(v("mc", "Faites mijoter à 100°C/14 minutes/vitesse 1/rotation à gauche."), "ok");
assert.equal(v("mc", "Hachez à 0°C/5 secondes/vitesse 5."), "ok");
assert.equal(v("mc", "Mixez 1 min vitesse 6 à 90 °C"), "bloque"); // avec chauffe : 1 à 3
assert.equal(v("mc", "Mixez vitesse 12"), "bloque"); assert.equal(v("mc", "Mixez 12 min vitesse 8"), "bloque");
assert.equal(v("mc", "Mixez 10 s vitesse 5", "Soupe au Thermomix"), "bloque"); // écrit pour un autre robot
assert.equal(v("mc", "Enfournez à 180 °C pendant 20 min."), "vide"); assert.equal(v("mc", "Lavez les poivrons."), "vide");
assert.equal(v("hys", "Air fryer 180 °C 15 min", "Poulet air fryer"), "bloque"); assert.equal(v("hys", "180 °C 15 min", "Poulet HYSapientia"), "ok"); assert.equal(v("hys", "250 °C 15 min", "Poulet HYSapientia"), "bloque");
assert.equal(v("cookeo", "Cuisson sous pression 8 min", "Risotto Cookeo"), "bloque"); assert.equal(v("riz", "Cuire le riz 20 min"), "vide");
assert.equal(A.appareilDe(r(["x"])), "mc"); assert.equal(A.appareilDe(r(["x"], "Soupe")), "");

// Semaine : priorité sur 7 jours, dates vraies, changement d'année
const g = (d) => S.groupes(d).ordre.map((x) => [x.k, x.jours[0]]);
assert.deepEqual(["2026-12-28", "2026-12-29", "2026-12-30", "2026-12-31", "2027-01-01", "2027-01-02", "2027-01-03"].map(S.priorite), ["dim", "mer", "mer", "mer", "dim", "dim", "dim"]);
assert.deepEqual(g("2026-12-28"), [["dim", "2026-12-28"], ["mer", "2026-12-31"]]);
assert.deepEqual(g("2026-12-31"), [["mer", "2026-12-31"], ["dim", "2027-01-04"]]);
assert.deepEqual(g("2027-01-03"), [["dim", "2027-01-04"], ["mer", "2027-01-07"]]);
assert.equal(S.aujourdhui(Date.parse("2026-12-28T22:59:00Z")), "2026-12-28"); assert.equal(S.aujourdhui(Date.parse("2026-12-28T23:01:00Z")), "2026-12-29"); // minuit à Zurich
const auj = S.aujourdhui(), defaire = S.choisirPlat(auj, "p1"); assert.equal(S.platDu(auj), "p1"); defaire(); assert.equal(S.platDu(auj), "");
console.log("A8 : tout est bon.");
