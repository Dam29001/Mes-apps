// node core-memory-meals/tests/collections.mjs : collections partagées et file d'attente des liens.
import assert from "node:assert/strict";
import { nomCollection, fusionner, mettreEnFile, validRecipe, blank } from "../public/table/recette.js";
assert.equal(nomCollection("  Plats   rapides "), "Plats rapides"); assert.equal(nomCollection(null), ""); assert.equal(nomCollection("x".repeat(80)).length, 30);

// Partage : la dernière modification gagne, dans les deux sens. Rien n'est renvoyé quand tout est pareil.
const fit = { id: "a", nom: "Fitness", maj: 10 }, rap = { id: "b", nom: "Rapide", maj: 10 };
let f = fusionner([], [fit, rap]); assert.ok(f.change); assert.equal(f.liste.length, 2); assert.equal(f.envoyer.length, 0);
f = fusionner([fit], []); assert.ok(!f.change); assert.deepEqual(f.envoyer, [fit]);
f = fusionner([fit], [{ ...fit, nom: "Sport", maj: 20 }]); assert.equal(f.liste[0].nom, "Sport"); assert.equal(f.envoyer.length, 0);
f = fusionner([{ ...fit, nom: "Sport", maj: 20 }], [fit]); assert.equal(f.liste[0].nom, "Sport"); assert.equal(f.envoyer[0].nom, "Sport"); assert.ok(!f.change);
// Une suppression voyage comme une modification, et ne revient pas.
f = fusionner([fit, rap], [{ ...fit, supprime: true, maj: 30 }, rap]); assert.ok(f.liste.find((c) => c.id === "a").supprime); assert.equal(f.envoyer.length, 0);
f = fusionner([{ ...fit, supprime: true, maj: 30 }], [fit]); assert.ok(f.liste[0].supprime && f.envoyer[0].supprime);
f = fusionner([fit], [null, { id: "c" }, { nom: "sans id" }, { id: "d", nom: "  " }]); assert.deepEqual(f.liste, [fit]); // lignes abîmées ignorées

// File : la collection suit chaque lien, les doublons sont refusés (file, bibliothèque, imports en cours).
const cle = (u) => u.split("?")[0], pris = (u) => (u.includes("GARDE") ? "biblio" : u.includes("COURS") ? "cours" : "");
let q = mettreEnFile([], ["https://i/r/1", "https://i/r/2"], "a", cle, pris);
assert.equal(q.neufs.length, 2); assert.ok(q.file.every((x) => x.col === "a")); assert.notEqual(q.file[0].id, q.file[1].id);
q = mettreEnFile(q.file, ["https://i/r/1?igsh=x", "https://i/r/3", "https://i/r/3?utm=y", "https://i/GARDE", "https://i/COURS"], "b", cle, pris);
assert.deepEqual(q.file.map((x) => [x.lien, x.col]), [["https://i/r/1", "a"], ["https://i/r/2", "a"], ["https://i/r/3", "b"]]); assert.deepEqual(q.refus, ["file", "file", "biblio", "cours"]);

// Données existantes : une recette sans collection, ou avec, reste valide.
assert.ok(validRecipe(blank())); assert.ok(validRecipe({ ...blank(), collection: "a" }));
console.log("Collections et file : tout est bon.");
