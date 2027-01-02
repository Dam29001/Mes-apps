// Langues de l'interface : anglais au départ, choix gardé, données en français jamais réécrites.
import assert from "node:assert/strict"; import fs from "node:fs";
const D = new URL("../public/table/", import.meta.url), neuf = async (garde, n) => { const d = garde ? { "mijote.interface.v1": garde } : {}; globalThis.localStorage = { d, getItem: (k) => d[k] ?? null, setItem(k, v) { d[k] = v; }, removeItem(k) { delete d[k]; } }; return import(new URL("textes.js?n=" + n, D)); };
Object.defineProperty(globalThis, "navigator", { value: { language: "fr-CH", languages: ["fr-CH"] }, configurable: true });

let m = await neuf("", 1); // navigateur en français, aucun choix : anglais quand même
assert.equal(m.langueUI(), "en"); assert.equal(m.T("a", "b", "c"), "b"); assert.equal(m.locale(), "en-GB");
assert.equal(m.choisirLangueUI("de"), true); assert.equal(localStorage.d["mijote.interface.v1"], "de"); assert.equal(m.T("a", "b", "c"), "c");
assert.equal(m.choisirLangueUI("it"), false); assert.equal(m.langueUI(), "de");
m = await neuf("fr", 2); assert.equal(m.langueUI(), "fr"); assert.equal(m.libelle("Plat principal"), "Plat principal"); assert.equal(m.message("Pas de réseau."), "Pas de réseau.");
m = await neuf("klingon", 3); assert.equal(m.langueUI(), "en");
localStorage.d["mijote.langue.v1"] = "fr"; m.choisirLangueUI("en"); assert.equal(localStorage.d["mijote.langue.v1"], "fr"); // la langue des recettes ne bouge pas

// Les mots rangés en français s'affichent traduits et reviennent en français
assert.equal(m.libelle("Goûter"), "Snack"); assert.equal(m.canonique("snack"), "Goûter"); assert.equal(m.canonique("Léa"), "Léa"); assert.equal(m.libelle("Tarte de mamie"), "Tarte de mamie");
for (const x of ["Ma cuisine", "Four", "Adulte 1", "Pâtes"]) assert.equal(m.canonique(m.libelle(x)), x);
assert.equal(m.ilManque(["les quantités", "les étapes"]), "Missing: quantities and steps");
// Messages du serveur
assert.equal(m.message("La page ne répond pas (404)."), "The page does not respond (404).");
assert.equal(m.message("sans quantités ni étapes"), "no quantities or steps"); assert.equal(m.message("photos : recette complète"), "photos: complete recipe");
assert.equal(m.message("Instagram ne laisse pas lire @chef. Compte Instagram privé ou introuvable."), "Instagram does not let @chef be read. Instagram account private or not found.");
assert.equal(m.message("exemple.ch ne donne pas de liste de recettes."), "exemple.ch gives no recipe list."); assert.equal(m.message("texte libre"), "texte libre");

// Tout message français lancé par l'app ou par une fonction du serveur a sa traduction
const sources = [["nuage.js", D], ["extraits.js", D], ["lectures.js", D], ["importer.js", D], ["combo.js", D], ["mixer.js", D], ["recipe-import/index.ts", new URL("../../supabase/functions/", import.meta.url)], ["recipe-createurs/index.ts", new URL("../../supabase/functions/", import.meta.url)], ["recipe-traduire/index.ts", new URL("../../supabase/functions/", import.meta.url)]];
const manque = [];
for (const [f, base] of sources) for (const l of fs.readFileSync(new URL(f, base), "utf8").split("\n")) {
  for (const z of l.matchAll(/(?:\b(?:Cloud|No|Un)?(?:Error|Problem|NoKey)|json|non)\((?:\{ error: )?([^;]*)/g)) for (const [, t] of z[1].matchAll(/"([A-ZÀ-Ý][^"]*[a-zà-ÿ] [^"]*\.)"/g)) if (m.message(t) === t) manque.push(f + " : " + t);
}
assert.deepEqual([...new Set(manque)], []);

// Trois textes, jamais vides, dans chaque appel T("…", "…", "…")
let n = 0;
for (const f of fs.readdirSync(D).filter((x) => x.endsWith(".js"))) for (const [tout, fr, en, de] of fs.readFileSync(new URL(f, D), "utf8").matchAll(/\bT\("((?:[^"\\]|\\.)*)", "((?:[^"\\]|\\.)*)", "((?:[^"\\]|\\.)*)"\)/g)) { n++; if (fr) assert.ok(en && (de || /^(?:of )$/.test(en)), f + " : " + tout); }
assert.ok(n > 500); console.log("langues : ok,", n, "textes");
