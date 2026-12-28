// node core-memory-meals/tests/etapes.mjs
import assert from "node:assert/strict";
import { raccourcir, courtes, fidele, reperes } from "../public/table/etapes.js";
// Vraies étapes : lacuisinedegeraldine.fr (longues, avec récit) et Migusto (plusieurs gestes par étape).
const geraldine = ["Épluchez et coupez les carottes en rondelles. Pelez les échalotes et coupez-les en deux dans le sens de la longueur.", "Personnellement, j’ai fait revenir chaque variété de champignons individuellement, donc en quatre fois au total. C’est la partie la plus fastidieuse de cette recette, mais elle en vaut la peine !", "Ensuite, mettez les champignons de côté dans un petit bol.", "Déglacez avec le vin rouge et laissez frémir pendant 2 minutes."];
const g = raccourcir(geraldine);
assert.deepEqual(g, ["Épluchez et coupez les carottes en rondelles.", "Pelez les échalotes et coupez-les en deux dans le sens de la longueur.", "Mettez les champignons de côté dans un petit bol.", "Déglacez avec le vin rouge et laissez frémir pendant 2 minutes."]);
assert.ok(courtes(g)); assert.ok(!courtes(geraldine)); assert.ok(!courtes([]));
assert.deepEqual(raccourcir(["Saisir le poulet env. 10 min des deux côtés. Ajouter le jus de citron et faire réduire."]), ["Saisir le poulet env. 10 min des deux côtés.", "Ajouter le jus de citron et faire réduire."]);
assert.deepEqual(raccourcir(["1. Versez 1.5 dl d'eau 🍋, puis laissez cuire 20 min", "Étape 2 : Servez !"]), ["Versez 1.5 dl d'eau.", "Laissez cuire 20 min.", "Servez."]);
assert.deepEqual(raccourcir(["Astuce : laissez reposer 30 min au frais.", "Coupez."]), ["Astuce : laissez reposer 30 min au frais.", "Coupez."], "un temps n'est jamais perdu avec le récit");
assert.deepEqual(raccourcir(raccourcir(geraldine)), g, "déjà court : rien ne change");
assert.deepEqual(raccourcir(["J’adore ce plat."]), ["J’adore ce plat."], "jamais vidée"); assert.deepEqual(raccourcir([]), []);
// Durées et températures, quelle que soit l'écriture.
const v = (s) => reperes(s).map((x) => x.t + Math.round(x.v)).join();
assert.equal(v("Cuire 1 h 30 à 180 °C"), "s5400,c180"); assert.equal(v("90 minutes"), "s5400"); assert.equal(v("5 à 6 min"), "s300,s360"); assert.equal(v("bake 1 1/2 hours at 350°F"), "s5400,c177"); assert.equal(v("half an hour"), "s1800"); assert.equal(v("1 hour 10 minutes"), "s4200"); assert.equal(v("30 s"), "s30"); assert.equal(v("200 g de sel, 3 spatules"), "");
assert.ok(fidele(["Cuis 25 min à 180 °C."], ["Laissez cuire tranquillement 25 minutes dans le four à 180°C (350°F)."]));
assert.ok(!fidele(["Cuis au four."], ["Cuire 25 min à 180 °C."]), "temps perdu"); assert.ok(!fidele(["Cuis 25 min à 200 °C."], ["Cuire 25 min à 180 °C."]), "température changée");
assert.ok(!fidele(["Ajoute le beurre."], ["Ajouter 50 g de beurre."], ["100 g de beurre"]), "quantité partielle perdue"); assert.ok(fidele(["Ajoute le beurre."], ["Ajouter 100 g de beurre."], ["100 g de beurre"]));
assert.ok(fidele(["Enfourne 30 min à 180 °C.", "Ajoute 240 ml de lait."], ["Bake for 30 minutes at 350°F.", "Add 1 cup of milk."], [], true)); assert.ok(!fidele(["Enfourne à 180 °C."], ["Bake for 30 minutes at 350°F."], [], true));
// Vraie recette anglaise de la Bibliothèque (lazypotrecipes.com) et sa version courte.
assert.ok(fidele(["Faites revenir l'oignon 5 à 6 min à feu moyen.", "Ajoutez l'ail, cuisez 30 s.", "Cuisez 7 à 8 h à basse température ou 4 à 5 h à haute température.", "Vérifiez dès 6 h, prolongez de 30 min si besoin.", "Laissez reposer 5 min."],
  ["Add the onions and cook for 5-6 minutes until softened. Add the garlic and cook for 30 seconds until fragrant.", "Cook on low heat for 7-8 hours or on high heat for 4-5 hours. Start checking at the 6-hour mark on low. If it's still too firm, cook another 30 minutes—don't rush this step.", "Let the dish sit for 5 minutes before serving. Keeps well for 3-4 days."], [], true));
console.log("Étapes : tout est bon.");
