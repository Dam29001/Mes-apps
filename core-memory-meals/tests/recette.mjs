// node core-memory-meals/tests/recette.mjs
import assert from "node:assert/strict";
import { amount, scaled, ingredient, minuteur, minutes, chrono, ingredientsDe, liens, quantiteDite, manque, legende } from "../public/table/recette.js";
assert.equal(amount("1 1/2"), 1.5); assert.equal(amount("½"), 0.5); assert.equal(scaled("250 g de farine", 4, 6), "375 g de farine"); assert.equal(scaled("2 à 3 oignons", 4, 8), "2 à 3 oignons"); assert.equal(ingredient("Farine : 250 g").name, "Farine");
assert.equal(scaled("4 poitrines de poulet d'env. 120 g", 4, 2), "2 poitrines de poulet d'env. 120 g");
assert.equal(minuteur("Saisis le poulet 10 min, des deux côtés."), 600); assert.equal(minuteur("Cuis 3 à 4 min."), 180); assert.equal(minuteur("Enfourne 1 h 20 à 180 °C"), 4800); assert.equal(minuteur("Laisse au frais 4 h au moins"), 0); assert.equal(minuteur("Ajoute 200 g de sucre et 2 œufs"), 0); assert.equal(minuteur("Mélange 30 secondes"), 30); assert.equal(minuteur("Garde au chaud"), 0);
assert.equal(minuteur("Bake for 20 to 25 minutes"), 1200); assert.equal(minuteur("Stir for 30 seconds"), 30); assert.equal(minuteur("Chill for 2 hours"), 7200); assert.equal(minuteur("10 bis 12 Minuten braten"), 600); assert.equal(minuteur("2 Stunden kühl stellen"), 7200); assert.equal(minuteur("30 Sekunden rühren"), 30);
assert.equal(minutes({ total: "", prep: "15 min", cook: "1 h 10" }), 85); assert.equal(minutes({ total: "30 min", prep: "5 min" }), 30); assert.equal(chrono(599), "9:59"); assert.equal(chrono(3661), "1:01:01");
const ing = ["2 citrons", "4 poitrines de poulet d'env. 120 g", "2 cs de curry fort", "sel", "poivre", "200 g de couscous", "20 g de graines de grenade"];
assert.deepEqual(ingredientsDe("Saisis le poulet 10 min, des deux côtés.", ing), [ing[1]]); assert.deepEqual(ingredientsDe("Hors du feu, ajoute le couscous. Couvre 10 min.", ing), [ing[5]]); assert.deepEqual(ingredientsDe("Fais réduire.", ing), []);
assert.deepEqual(liens("Voici :\n1. https://www.instagram.com/reel/AAA/\n2. https://www.instagram.com/p/BBB/?igsh=x.\n(https://migusto.migros.ch/fr/r/1) https://www.instagram.com/reel/AAA/"), ["https://www.instagram.com/reel/AAA/", "https://www.instagram.com/p/BBB/?igsh=x", "https://migusto.migros.ch/fr/r/1"]);
const dit = "je mets quatre cents grammes de poulet, une cuillère de curry, 2 oignons et ça cuit un quart d'heure";
assert.ok(quantiteDite("400 g", dit)); assert.ok(quantiteDite("1 cuillère", dit)); assert.ok(quantiteDite("2", dit)); assert.ok(!quantiteDite("200 ml", dit)); assert.ok(!quantiteDite("", dit)); assert.ok(quantiteDite("un peu", dit));
assert.deepEqual(manque({ ingredients: ["miel", "compote", "noix"], steps: ["Mélange."] }), ["les quantités"]); assert.deepEqual(manque({ ingredients: ing, steps: ["x"] }), []); assert.deepEqual(manque({ ingredients: [], steps: [] }), ["les ingrédients", "les étapes"]);
const leg = legende("Porridge 🍪 Recette ⬇️\n📊300kcal | 20P 30G 5L (par portion)\nPour 2 portions\n100g Avoine\n2 Œufs @marque\nCannelle\n•\nLivre de recettes disponible ici\n#porridge");
assert.deepEqual([leg.servings, leg.kcal, leg.proteines, leg.ingredients, leg.steps], ["2", "300", "20", ["100g Avoine", "2 Œufs", "Cannelle"], []]); assert.equal(legende("Mon dimanche.\nQuelle belle journée !").ingredients.length, 0);
console.log("Recette : tout est bon.");
