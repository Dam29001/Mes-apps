import assert from "node:assert/strict";
import {extract, ingredient, scaled} from "../public/table/recette.js";

for (const [source, attendu] of [
  ["1/2 courgette", "1 courgette"],
  ["½ citron", "1 citron"],
  ["1½ c. à soupe de lait", "3 c. à soupe de lait"],
  ["1 1/2 cuillère à café de cumin", "3 cuillère à café de cumin"],
  ["1,25 kg de farine", "2,5 kg de farine"],
  ["250ml de lait", "500ml de lait"],
  ["Farine : 250 g", "Farine : 500 g"],
  ["Sel au goût", "Sel au goût"],
  ["2 à 3 pommes", "2 à 3 pommes"],
  ["1/0 g de sel", "1/0 g de sel"],
]) {
  assert.equal(scaled(source, 2, 4), attendu);
  assert.equal(scaled(source, 2, 2), source);
}
assert.equal(ingredient("Farine : 250 g").name,"Farine");
assert.equal(ingredient("Farine : 250 g").unit,"g");
const recipe=extract("Galettes\nPour 2 personnes\nPréparation : 10 min\nIngrédients :\n1.5 g de cumin\n2-3 pommes\nÉtapes :\n1. Chauffer le four à 180 °C.\n2. Cuire 10 min.");
assert.deepEqual(recipe.ingredients,["1.5 g de cumin","2-3 pommes"]);
assert.equal(recipe.prep,"10 min");
assert.equal(recipe.servings,"2");
assert.deepEqual(recipe.steps,["Chauffer le four à 180 °C.","Cuire 10 min."]);
assert.equal(recipe.cook,"");
assert.deepEqual(recipe.equipment,["Four"]);
console.log("OK · fractions, décimales, unités, quantités après le nom et fidélité au texte");
