// Calculs des lots 2 et 3 : aliments, réserves, planning, conservation, tickets, budget.
import assert from "node:assert/strict";
globalThis.dispatchEvent ||= () => true; globalThis.localStorage = { d: {}, getItem(k) { return this.d[k] ?? null; }, setItem(k, v) { this.d[k] = v; }, removeItem(k) { delete this.d[k]; } };
localStorage.d["mijote.semaine.v1"] = JSON.stringify({ "2027-01-04": "vieux" });
const D = new URL("../public/table/", import.meta.url), de = (n) => import(new URL(n, D)), A = await de("aliments.js"), S = await de("semaine.js"), P = await de("prepa.js"), K = await de("ticket.js");

// Le même aliment, ou pas
for (const [a, b, v] of [["Lait", "lait de coco", 0], ["Tomates cerises", "Tomate", 1], ["Oignons jaunes émincés", "oignon", 1], ["Pommes", "pomme de terre", 0], ["Huile d'olive", "huile de tournesol", 0], ["Butternut en cubes", "butternut", 1], ["Œufs", "oeuf", 1], ["Poivron rouge", "poivron vert", 0], ["Crème fraîche", "crème", 1], ["Lentilles", "lentilles vertes", 1], ["Riz", "riz basmati", 1], ["Beurre", "beurre de cacahuète", 0]]) assert.equal(A.meme(a, b), !!v, a + " / " + b);
assert.ok(A.deBase("sel et poivre") && A.deBase("Eau") && !A.deBase("eau de coco") && !A.deBase("Lait"));
assert.deepEqual(["Lait entier", "Lait de coco", "Poulet", "Saumon surgelé", "Lessive", "Windeln", "Rüebli", "Spaghetti", "Citron", "Machin", "Tortelloni", "Pastèque", "Mâche", "Cottage Cheese"].map((x) => A.rayonDe(x).rayon), ["frais", "epicerie", "viande", "surgele", "maison", "maison", "legume", "feculent", "fruit", "autre", "frais", "fruit", "legume", "frais"]); assert.equal(A.meme("Citron vert", "Citrons"), false);
assert.deepEqual(A.quantite("1,5 kg"), { n: 1500, u: "g" }); assert.deepEqual(A.quantite("1/2"), { n: 0.5, u: "" }); assert.equal(A.quantite("un peu"), null);
assert.equal(A.ecrireQ(A.ajouterQ("800 g", "0,5 kg")), "1,3 kg"); assert.equal(A.ajouterQ("2", "300 g"), null); assert.equal(A.ecrireQ(A.ajouterQ("2 cuillères à soupe", "1 c. à soupe")), "3 c. à s."); assert.equal(A.ecrireQ(A.ajouterQ("1 gousse", "2,33 gousses")), "3,3 gousses");
assert.deepEqual(A.lireListe("du lait, six œufs et 500 grammes de pâtes"), [{ nom: "Lait", q: "" }, { nom: "Œufs", q: "6" }, { nom: "Pâtes", q: "500 g" }]);

assert.deepEqual(A.lireListe("lait, lait de coco, lentilles, de l'ail et des dattes").map((x) => x.nom), ["Lait", "Lait de coco", "Lentilles", "Ail", "Dattes"]);

// Ce qui manque
const r1 = { id: "a", title: "Curry", servings: "4", steps: ["x"], ingredients: ["2 oignons", "400 g de lentilles", "1 boîte de lait de coco", "Sel"], total: "50 min" }, r2 = { id: "b", title: "Soupe", servings: "4", steps: ["x"], ingredients: ["1 oignon", "800 g de butternut"], total: "30 min" }, r3 = { id: "c", title: "Poulet", servings: "2", steps: ["x"], ingredients: ["300 g de poulet", "200 g de riz"], total: "" };
const stock = [{ nom: "Oignons", q: "1" }, { nom: "Lentilles", q: "" }], f = A.face(A.besoins(r1, 8), stock);
assert.deepEqual(f.map((x) => [x.nom, x.manque]), [["Oignons", "3"], ["Lentilles", null], ["Lait de coco", "2 boîtes"]]);
assert.deepEqual(P.achats([{ r: r1, portions: 4 }, { r: r2, portions: 4 }], [{ nom: "Lentilles", q: "" }]).map((x) => [x.nom, x.q, x.de.length]), [["Oignons", "3", 2], ["Lait de coco", "1 boîte", 1], ["Butternut", "800 g", 1]]);
assert.deepEqual(P.communs([{ r: r1, portions: 4 }, { r: r2, portions: 4 }]).map((x) => x.nom), ["Oignons"]);
assert.deepEqual(P.ordre([{ r: r3 }, { r: r2 }, { r: r1 }]).map((x) => x.r.id), ["a", "b", "c"]);

// Planning : reprise de l'ancien, 3 + 2, repas, portions, annulation
assert.equal(S.platDu("2027-01-04"), "vieux"); const annule = S.poserPlats({ "2027-01-04": "a", "2027-01-05": "b" }); assert.equal(S.platDu("2027-01-05"), "b"); annule(); assert.equal(S.platDu("2027-01-04"), "vieux"); assert.equal(S.platDu("2027-01-05"), "");
S.choisirPlat("2027-01-04", "m", "midi"); assert.equal(S.platDu("2027-01-04"), "vieux"); assert.equal(S.platDu("2027-01-04", "midi"), "m"); S.choisirPlat("2027-01-04", "", "soir"); assert.equal(S.platDu("2027-01-04", "midi"), "m");
assert.deepEqual(["2027-01-04", "2027-01-06", "2027-01-07", "2027-01-08", "2027-01-09"].map(S.prepaDe), ["2027-01-03", "2027-01-03", "2027-01-06", "2027-01-06", "2027-01-09"]);
assert.equal(S.portionsDe("soir"), 3); S.reglerFoyer({ restes: true }); assert.equal(S.portionsDe("soir"), 5); assert.deepEqual(S.repasActifs(), ["soir"]);
S.reglerFoyer({ personnes: S.foyer().personnes.map((p) => (p.enfant ? { ...p, repas: ["matin", "gouter", "soir"] } : p)) }); assert.deepEqual(S.repasActifs(), ["matin", "gouter", "soir"]); assert.equal(S.portionsDe("gouter"), 1);
// Conservation : le mercredi préparé dimanche va au congélateur
assert.deepEqual(["2027-01-04", "2027-01-05", "2027-01-06", "2027-01-07", "2027-01-08", "2027-01-09"].map((d) => P.garde(r1, d).ou), ["frigo", "frigo", "congelateur", "frigo", "frigo", "jour"]);
assert.equal(P.garde({ ingredients: ["200 g d'épinards"] }, "2027-01-05").ou, "congelateur");
assert.deepEqual(P.risquesEnfant({ ingredients: ["50 g de noix de cajou", "1 pincée de noix de muscade", "20 g de poudre d'amandes", "100 g de raisins"] }), ["noix de cajou", "raisins"]);
// Proposer : le stock d'abord, pas deux fois le même plat, ce qui est prévu ne bouge pas
const pr = P.proposer(["2027-01-04", "2027-01-05", "2027-01-06"], { "2027-01-05": "c" }, [r1, r2, r3], stock, 4); assert.equal(pr.choix["2027-01-05"], "c"); assert.equal(pr.choix["2027-01-04"], "a"); assert.equal(pr.choix["2027-01-06"], "b"); assert.equal(pr.dit["2027-01-05"], undefined);

// Tickets
const lidl = K.lireTicket(`LIDL Schweiz AG\nRoute de Fribourg 1\nCHF\nBananes 1.79 A\n0.902 kg x 1.99 CHF/kg\nLait entier 1.5L 3.20 A\n2 x 1.60\nPâtes 500g 1.15 A\nRabais Lidl Plus -0.30\nLessive 7.95 B\nTOTAL 13.79\nCarte 13.79\nTVA 2.6% 6.00\n24.11.26 17:32`);
assert.deepEqual([lidl.magasin, lidl.date, lidl.heure, lidl.total], ["Lidl", "2026-11-24", "17:32", 13.79]); assert.deepEqual(lidl.lignes.map((x) => [x.nom, x.prix, x.n, x.poids, x.remise]), [["Bananes", 1.79, 1, 902, 0], ["Lait entier 1.5l", 3.2, 2, 0, 0], ["Pâtes 500g", 1.15, 1, 0, 0.3], ["Lessive", 7.95, 1, 0, 0]]);
assert.equal(K.somme(lidl), 13.79); assert.equal(K.ecart(lidl), 0);
const migros = K.lireTicket(`MIGROS Neuchâtel-Fribourg\nArtikelbezeichnung Menge Preis Gespart Total\nCarottes 1.045 2.20 2.30 1\nYogourt nature 4 0.65 2.60 1\nPoulet 1 9.90 2.00 7.90 1\nTotal CHF 12.80\nCumulus 1234\n03.12.2026`);
assert.deepEqual(migros.lignes.map((x) => [x.nom, x.prix, x.n, x.poids, x.remise]), [["Carottes", 2.3, 1, 1045, 0], ["Yogourt nature", 2.6, 4, 0, 0], ["Poulet", 9.9, 1, 0, 2]]); assert.equal(K.ecart(migros), 0);
const coop = K.lireTicket("Coop\nArtikel Menge Preis Aktion Total Zusatz\nCafé 500g 2 8.95 6.95 13.90 0\nTotal CHF 15.90\n05.12.26"); assert.equal(coop.lignes[0].remise, 4); assert.equal(K.ecart(coop), 2); // il manque 2 CHF : c'est dit
assert.equal(K.lireTicket("n'importe quoi").lignes.length, 0);
// Lecture réelle : le code TVA « A » lu « À », un prix abîmé, le calibre des œufs
const sale = K.lireTicket("LIDL\nCHF\nFromage 5.00 A\nLidl Plus Rabatt -0.50\nPoires 3.60 À\n3 x 1.20\nLidl Plus Rabatt -0.60\nOeufs CH 53g+ - 63g 5.00 A\nSoupe 2.50 A?!\nà payer 15.00\n01.12.26");
assert.deepEqual(sale.lignes.map((x) => [x.nom, x.prix, x.n, x.remise, x.doute]), [["Fromage", 5, 1, 0.5, false], ["Poires", 3.6, 3, 0.6, false], ["Oeufs ch 53g+ - 63g", 5, 1, 0, false], ["Soupe", 2.5, 1, 0, true]]); assert.equal(K.ecart(sale), 0); assert.equal(K.contenance("Oeufs CH 53g+ - 63g"), null); assert.deepEqual(K.contenance("Pâtes 500g"), { n: 500, u: "g" });
// Œufs : à la pièce, jamais au kilo ; sans le nombre, aucun prix
const oe = { nom: "Oeufs CH 53g+ - 63g", prix: 5, n: 2 }; assert.equal(K.prixUnitaire({ ...oe, contenance: K.contenance(oe.nom) }), null); assert.deepEqual(K.prixUnitaire({ ...oe, contenance: { n: 10, u: "oeuf" } }), { chf: 0.25, u: "oeuf" });
assert.deepEqual(["10 oeufs", "Oeufs 6 pièces", "Eier 12 Stk", "Nouilles aux oeufs 500g", "Des oeufs CH 53g+ - 63g"].map((x) => K.contenance(x)?.n ?? 0), [10, 6, 12, 500, 0]);
assert.equal(K.prevoir([{ nom: "Œufs", q: "4" }], [{ nom: "Oeufs", achats: [{ prix: 5, unitaire: { chf: 0.5, u: "oeuf" } }] }]).chf, 2);
// Le même article deux fois : une ligne, prix et rabais additionnés ; un autre format reste à part
const dbl = K.cumuler(K.lireTicket("LIDL\nRavioli 1.80 A\nLait 1L 1.50 A\nRavioli 1.80 A\nRabais -0.30\nLait 2L 2.80 A\nTOTAL 7.60\n01.12.26")); assert.deepEqual(dbl.lignes.map((x) => [x.nom, x.n, x.prix, x.remise]), [["Ravioli", 2, 3.6, 0.3], ["Lait 1l", 1, 1.5, 0], ["Lait 2l", 1, 2.8, 0]]); assert.equal(K.ecart(dbl), 0);
const m = (t) => K.reconnaitre(t, (c) => (c === "banane" ? { nom: "Bananes bio", duree: 7 } : null)), L = m(lidl), M = m(migros);
assert.equal(L.lignes[0].nom, "Bananes bio"); assert.equal(L.lignes[3].alimentaire, false); assert.deepEqual(K.prixUnitaire(L.lignes[0]), { chf: 1.98, u: "kg" }); assert.deepEqual(K.prixUnitaire(L.lignes[1]), { chf: 1.07, u: "l" }); assert.deepEqual(K.prixUnitaire(L.lignes[2]), { chf: 1.7, u: "kg" }); assert.equal(K.prixUnitaire(L.lignes[3]), null);
assert.equal(K.numero(lidl), K.numero(K.lireTicket("LIDL\nX 13.79\nTOTAL 13.79\n24.11.2026")));
const d = K.depenses([L, M], "2026-11-01", "2026-12-31"); assert.deepEqual([d.total, d.food, d.autre, d.remises], [26.59, 18.64, 7.95, 2.3]);
// Budget : observer 30 jours, puis un repère ; un produit acheté une fois n'a pas de durée inventée
assert.deepEqual(K.repere([L], "2026-12-01"), { etat: "observe", jour: 8, sur: 30 }); assert.equal(K.repere([], "2026-12-01").etat, "vide");
const re = K.repere([L, M, { date: "2027-01-02", total: 10, lignes: [{ nom: "Riz", prix: 10 }] }], "2027-01-10"); assert.equal(re.etat, "repere"); assert.equal(re.semaine, 4.35); assert.ok(re.actuel > 0);
const pd = K.produitsDe([{ date: "2026-12-01", magasin: "Lidl", lignes: [{ nom: "Riz", prix: 6, contenance: { n: 1000, u: "g" } }, { nom: "Thon", prix: 3 }] }, { date: "2026-12-21", magasin: "Migros", lignes: [{ nom: "Riz", prix: 4, contenance: { n: 1000, u: "g" } }] }]);
assert.deepEqual(pd.map((x) => [x.nom, x.duree]), [["Riz", 20], ["Thon", 0]]); assert.deepEqual(K.consomme(pd, "2026-12-01", "2026-12-10"), { chf: 3, connus: 1, sans: 1, inconnu: 3 });
assert.deepEqual(K.meilleur(pd[0]), { magasin: "Migros", chf: 4, u: "kg", autre: "Lidl", cher: 6 }); assert.equal(K.meilleur(pd[1]), null);
assert.deepEqual(K.prevoir([{ nom: "Riz basmati", q: "500 g" }, { nom: "Citron", q: "1" }], pd), { chf: 2, sans: 1, sur: 2 });
console.log("Lots 2 et 3 : tout est bon.");
