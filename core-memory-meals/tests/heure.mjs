// node core-memory-meals/tests/heure.mjs
import assert from "node:assert/strict";
const garde = {}; globalThis.localStorage = { getItem: (k) => garde[k] ?? null, setItem: (k, v) => { garde[k] = v; } };
const { maintenant, dater, reglerHeure } = await import("../public/table/heure.js");
const proche = (a, b, m) => assert.ok(Math.abs(a - b) < 1600, m + " : " + (a - b));
const vrai = Date.now(), dit = (t) => new Date(t).toUTCString();
reglerHeure(dit(vrai), vrai - 100, vrai + 100); assert.equal(garde["mijote.heure.v1"], undefined, "horloge juste : rien ne change");
reglerHeure(dit(vrai - 3600e3), vrai - 100, vrai + 100); proche(maintenant(), Date.now() - 3600e3, "une heure d'avance corrigée");
const e = garde["mijote.heure.v1"]; reglerHeure(dit(vrai - 3600e3 + 1000), vrai - 100, vrai + 100); assert.equal(garde["mijote.heure.v1"], e, "une seconde de jeu ne fait pas bouger l'écart");
for (const x of [null, "", "demain"]) reglerHeure(x, vrai, vrai); reglerHeure(dit(0), vrai, vrai + 20_000); assert.equal(garde["mijote.heure.v1"], e, "heure absente, illisible ou réponse trop lente : ignorée");
const trop = Date.now() + 9e6; assert.equal(dater(trop), trop + 1, "une vieille date trop avancée ne bloque pas la suite"); proche(dater(undefined), maintenant(), "sans date d'avant");
reglerHeure(dit(vrai), vrai - 100, vrai + 100); proche(maintenant(), Date.now(), "horloge remise à l'heure : l'écart disparaît");
console.log("heure : ok");
