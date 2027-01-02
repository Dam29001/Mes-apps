// node core-memory-meals/tests/plan.mjs
import assert from "node:assert/strict";
import { planifier, moments, court, ecarts, durees, choisirLignes, adapterEtape } from "../public/table/plan.js";
import { choisirLangueUI } from "../public/table/textes.js";
choisirLangueUI("fr");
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
// Mixer : des numéros de lignes, jamais du texte neuf.
const viande = { ingredients: ["400 g de bœuf", "200 g de polenta", "1 oignon"], steps: ["Saisis le bœuf avec l’oignon 10 min.", "Cuis la polenta 5 min.", "Sers le bœuf sur la polenta."] }, mf = { ingredients: ["800 g de pommes de terre", "Comment “recipe” under this post"], steps: ["Tranche les pommes de terre.", "Enfourne 40 min."] };
for (const d of ["À la place de la polenta, mets un mille-feuille", "à la place de « polenta », mets « Mille-feuille »", "remplace la polenta par le mille-feuille"]) assert.deepEqual(choisirLignes(viande, mf, d), { retireIngredients: [1], retireEtapes: [1], ajouteIngredients: [0], ajouteEtapes: [0, 1] });
assert.deepEqual(choisirLignes(viande, mf, "ajoute le mille-feuille à côté").retireIngredients, []);
assert.equal(adapterEtape(viande.steps[2], ["200 g de polenta"], ["400 g de bœuf"], "Mille-feuille"), "Sers le bœuf sur la polenta (ici : Mille-feuille)."); assert.equal(adapterEtape(viande.steps[0], ["200 g de polenta"], [], "x"), viande.steps[0]);
{ const Q = planifier([{ steps: [viande.steps[0], viande.steps[2]] }, mf], true), fin = Q.etapes.at(-1), four = Q.etapes.find((x) => x.p === 1 && x.e === 1); assert.ok(fin.p === 0 && fin.e === 1 && fin.debut >= four.debut + four.mains + four.attente); } // on dresse quand le four a fini
console.log("Combo : tout est bon.");
// La demande de mix se comprend aussi en anglais et en allemand, sans IA.
{ const a = { ingredients: ["200 g de polenta", "1 oignon"], steps: ["Cuire la polenta."] }, b = { ingredients: ["500 g de riz"], steps: ["Cuire le riz."] };
  for (const d of ["À la place de « polenta », mets « riz »", "Instead of “polenta”, put “rice”", "Statt „Polenta“ nimm „Reis“", "Replace the polenta with rice"]) assert.deepEqual(choisirLignes(a, b, d).retireIngredients, [0], d); }
