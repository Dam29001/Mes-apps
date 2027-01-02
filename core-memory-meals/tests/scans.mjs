// Scans envoyés depuis le chat. node core-memory-meals/tests/scans.mjs
import assert from "node:assert/strict";
const { lireScan, ecart, somme } = await import("../public/table/ticket.js");
const a = lireScan({ type: "ticket", magasin: "Lidl", date: "2027-01-02", total: 9.14, lignes: [{ nom: "LAIT ENTIER 1L", n: 2, prix: 3.2 }, { nom: "Tomates", prix: "2.49", remise: 0.5 }, { nom: "Bananes", prix: 2.2, poids_g: 845, doute: true }, { nom: "Illisible", prix: "abc" }, { nom: "", prix: 2 }, { nom: "Oeufs 10 pièces", prix: 1.75 }] });
assert.equal(a.type, "ticket"); assert.equal(a.ticket.lignes.length, 4, "prix ou nom illisible : la ligne n'entre pas");
assert.deepEqual(a.ticket.lignes[0], { nom: "Lait entier 1l", prix: 3.2, n: 2, poids: 0, remise: 0, doute: false }); assert.equal(a.ticket.lignes[2].poids, 845); assert.equal(a.ticket.lignes[2].doute, true);
assert.equal(somme(a.ticket), 9.14); assert.equal(ecart(a.ticket), 0);
assert.equal(lireScan({ type: "ticket", date: "02.01.2027", lignes: [{ nom: "Pain", prix: 2 }] }).ticket.date, "", "date mal écrite : à compléter dans l'app");
const b = lireScan({ type: "ticket", texte: "Migros\n02.01.2027\nBeurre 250g 2 3.10 6.20\nTOTAL 6.20" }); assert.equal(b.ticket.magasin, "Migros"); assert.equal(b.ticket.lignes[0].n, 2);
const c = lireScan({ type: "frigo", aliments: [{ nom: "lait", q: "1 l" }, { nom: "Petits pois", lieu: "congelateur" }, { nom: "Riz", lieu: "cave" }, { nom: " " }, null] });
assert.deepEqual(c.aliments.map((x) => x.lieu), ["frigo", "congelateur", "placards"]); assert.equal(c.aliments[0].nom, "Lait");
for (const x of [{}, { type: "ticket" }, { type: "ticket", lignes: [] }, { type: "frigo", aliments: "lait" }, { type: "recette" }]) assert.equal(lireScan(x).type, "illisible");
const { reconnaitre } = await import("../public/table/ticket.js"), r = reconnaitre(lireScan({ type: "ticket", lignes: [{ nom: "Essuie-tout", prix: 4 }, { nom: "Xyz 3000", prix: 2, maison: true }, { nom: "Lait", prix: 2 }] }).ticket, () => null);
assert.deepEqual(r.lignes.map((x) => x.alimentaire), [false, false, true], "ce qui ne se mange pas ne va pas dans les réserves");
// La photo à côté : chaque article en face de sa ligne, rabais et quantité compris
const { aligner } = await import("../public/table/ticket.js"), photo = ["EPICERIE ESSAI", "Pommes 3.20 A", "2 x 1.60", "Rabais -0.50", "Savon doux 4.00 A", "Fromage rape 2.99 A", "Pain 2.50 A", "Pain 2.50 A", "TOTAL 15.19", "Carte 15.19"].map((t, i) => ({ t, x0: 10, x1: 400, y0: i * 40, y1: i * 40 + 30 }));
const al = aligner([{ nom: "Pommes", prix: 3.2 }, { nom: "Chewing-gum", prix: 1 }, { nom: "Fromage râpé", brut: "Fromage râpé", prix: 2.99 }, { nom: "Pain", prix: 5 }], photo);
assert.equal(al.vus, 3); assert.equal(al.bandes[1], null, "un article absent de la photo est dit absent");
assert.deepEqual([al.bandes[0].y0 < 40, al.bandes[0].y1 > 190 - 1, al.bandes[3].y1 > 310 && al.bandes[3].y1 < 320], [true, true, true], "la bande va jusqu'à l'article suivant, jamais dans le total");
assert.equal(aligner([{ nom: "Lait", prix: 2 }], []).vus, 0);
console.log("scans : ok");
