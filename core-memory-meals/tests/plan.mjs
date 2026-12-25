// node core-memory-meals/tests/plan.mjs
import assert from "node:assert/strict";
import { planifier, moments, court, ecarts, durees } from "../public/table/plan.js";
const riz = { total: "50 min", steps: ["Ajoute le bouillon. Mijote 30 min.", "Rince le riz.", "Couvre, laisse gonfler 15 min.", "Dresse."] };
const poulet = { total: "30 min", steps: ["Assaisonne le poulet.", "Saisis le poulet 10 min.", "Laisse reposer 5 min.", "Ajoute la coriandre."] };
assert.deepEqual(durees(riz)[0], { mains: 2, attente: 30 }); assert.deepEqual(durees(poulet)[1], { mains: 10, attente: 0 });
for (const plats of [[riz, poulet], [poulet, riz], [riz, riz, poulet, poulet], [poulet]]) {
  const P = planifier(plats), libre = plats.map(() => 0), vu = plats.map(() => 0); let toi = 0;
  assert.equal(P.etapes.length, plats.reduce((n, r) => n + r.steps.length, 0));
  for (const x of P.etapes) {
    assert.equal(x.e, vu[x.p]++); // chaque recette garde son ordre
    assert.ok(x.debut >= toi && x.debut >= libre[x.p]); // un geste à la fois, et jamais avant la fin d'une cuisson
    toi = x.debut + x.mains; libre[x.p] = toi + x.attente;
  }
  assert.ok(P.total <= P.seuls);
  assert.deepEqual(moments(P.etapes, P.servir).flatMap((m) => m.etapes), P.etapes.map((_, i) => i));
}
const P = planifier([riz, poulet]);
assert.ok(P.total < P.seuls); assert.ok(P.etapes.slice(-2).every((x) => x.e === 3)); // tout se sert ensemble
assert.equal(court("Bowls de riz au tofu et au pakchoï"), "Bowls de riz"); assert.equal(court("Poulet au citron avec couscous"), "Poulet au citron"); assert.equal(court("Stir-fry de chou kale"), "Stir-fry de chou kale"); assert.equal(court("Bowl au lassi et aux graines de chia"), "Bowl au lassi"); assert.equal(court(""), "Plat");
assert.deepEqual(ecarts(["polenta", "sel"], ["Sel", "mille-feuille"]), { moins: ["polenta"], plus: ["mille-feuille"] });
console.log("Combo : tout est bon.");
