// Reconnaître un aliment : le même ailleurs, son rayon, sa place, ses quantités. Calcul seul. Un doute ne compte jamais comme « tu l'as ».
import { normalize, partager, scaled } from "./recette.js";

// Des mots qui ne se séparent pas : « lait de coco » n'est pas du lait.
const COMPOSES = ["pommes? de terre", "patates? douces?", "laits? de coco", "cremes? de coco", "noix de coco", "laits? d.amandes?", "laits? d.avoine", "noix de muscade", "beurre de cacahuetes?", "fromages? blancs?", "petits pois", "pois chiches?", "haricots? verts?", "haricots? rouges?", "haricots? blancs?", "poivrons? rouges?", "poivrons? verts?", "poivrons? jaunes?", "sucre glace", "levure chimique", "bouillon de legumes?", "bouillon de volaille", "bouillon de poulet", "sauce soja", "sauce tomate", "citrons? verts?", "vin blanc", "vin rouge", "chou-? ?fleurs?", "huile d.olives?", "eau de coco", "pates? feuilletees?", "pates? brisees?"].map((s) => new RegExp("\\b" + s + "\\b", "g"));
const VIDES = new Set("de du des d l la le les un une au aux a en et ou pour avec sans frais fraiche fraiches fraiches bio nature naturel entier entiere entiers entieres moulu moulue rape rapee rapees rapes hache hachee haches hachees emince emincee eminces emincees coupe coupee coupes coupees cube cubes de des rondelle rondelles tranche tranches gousse gousses pulpe gros grosse grosses petit petite petits petites jaune jaunes vert verte verts vertes rouge rouges blanc blanche blanches noir noire noirs noires doux douce sec seche seches secs cuit cuite cuits cuites surgele surgeles surgelee surgelees facultatif environ pm gout fin fine fins fines extra vierge feuille feuilles branche branches botte bouquet morceau morceaux filet filets".split(" "));
const simple = (s) => normalize(String(s || "")).replace(/œ/g, "oe").replace(/['’]/g, " ").replace(/\([^)]*\)/g, " ");
export function noyauDe(nom) {
  let t = simple(nom); COMPOSES.forEach((re) => { t = t.replace(re, (m) => m.replace(/[\s-]+/g, "_")); });
  return (t.match(/[a-z_]{2,}/g) || []).map((w) => w.replace(/(?:s|x)(?=_|$)/g, "")).filter((w) => w.length > 1 && !VIDES.has(w) && !VIDES.has(w + "s"));
}
export const cleDe = (nom) => (noyauDe(nom).join("-") || simple(nom).trim().replace(/[^a-z0-9]+/g, "-")).slice(0, 60) || "x";
// Le même aliment : même mot principal, et l'un ne dit rien de contraire à l'autre.
export function meme(a, b) {
  const x = noyauDe(a), y = noyauDe(b); if (!x.length || !y.length || x[0] !== y[0]) return false;
  const [c, l] = x.length <= y.length ? [x, y] : [y, x]; return c.every((w) => l.includes(w));
}
export const deBase = (nom) => { const n = noyauDe(nom); return !n.length || ["sel", "poivre", "eau", "fleur"].includes(n[0]) && n.every((w) => ["sel", "poivre", "eau", "fleur", "moulin", "mer"].includes(w)); };

// « cuillères à soupe », « c. à soupe », « cs » : la même unité. Les pluriels aussi.
const unite = (u) => { const t = normalize(u).replace(/\./g, "").replace(/\s+/g, " ").trim(); return /^(?:c|cs|cuilleres?)(?: a (?:s|soupe))$|^cs$/.test(t) ? "c. à s." : /^(?:c|cuilleres?) a (?:c|cafe)$|^cc$/.test(t) ? "c. à c." : MOTS.find((m) => normalize(m) === t || normalize(m) + "s" === t) || u; };
const MOTS = ["tasse", "gousse", "boîte", "sachet", "tranche", "botte", "bouquet", "pincée", "paquet", "verre", "pot", "feuille", "branche", "tige"];
const UNITES = { g: ["g", 1], kg: ["g", 1000], mg: ["g", 0.001], ml: ["ml", 1], cl: ["ml", 10], dl: ["ml", 100], l: ["ml", 1000] };
// « 1,5 kg » → { n: 1500, u: "g" } ; « 3 » → { n: 3, u: "" } ; « 2 c. à soupe » → { n: 2, u: "c. à soupe" } ; sinon null.
export function quantite(q) {
  const m = String(q || "").trim().match(/^(?:(\d+)\s+)?(\d+)\s*\/\s*(\d+)\s*(.*)$|^(\d+(?:[.,]\d+)?)\s*(.*)$/); if (!m) return null;
  const n = m[3] ? +(m[1] || 0) + m[2] / m[3] : +m[5].replace(",", "."), u = (m[4] ?? m[6] ?? "").trim().toLowerCase(), k = UNITES[u];
  return Number.isFinite(n) ? (k ? { n: n * k[1], u: k[0] } : { n, u: unite(u) }) : null;
}
export function ecrireQ({ n, u }) {
  const f = (x, d) => String(+x.toFixed(d)).replace(".", ",");
  return u === "g" && n >= 1000 ? f(n / 1000, 2) + " kg" : u === "ml" && n >= 1000 ? f(n / 1000, 2) + " l" : f(n, u === "g" || u === "ml" ? (n < 10 ? 1 : 0) : n < 1 ? 2 : 1) + (u ? " " + u + (n >= 2 && MOTS.includes(u) ? "s" : "") : "");
}
// Une quantité bien écrite ; illisible, elle reste comme elle est. `achat` : on n'achète pas 1,3 poivron.
export const propre = (q, achat = false) => String(q || "").split(" + ").map((x) => { const y = quantite(x); return y ? ecrireQ(achat && (!y.u || MOTS.includes(y.u) && y.u !== "tasse") ? { ...y, n: Math.ceil(y.n - 0.05) || 1 } : y) : x; }).join(" + ");
export function ajouterQ(a, b, signe = 1) { // null : pas la même unité, rien n'est deviné
  const x = quantite(a), y = quantite(b); if (!x || !y || x.u !== y.u) return null; return { n: x.n + signe * y.n, u: x.u };
}

const R = (k, lieu, s) => [k, lieu, new RegExp("(?:^|[^a-z])(?:" + s + ")", "i")];
// Français et allemand : les tickets suisses mélangent les deux. L'ordre compte.
const RAYONS = [
  R("maison", "placards", "lessive|essuie|haushaltspapier|toilettenpapier|liquide vaisselle|waschmittel|papier|sac |sacs|tragtasche|shampo|savon|seife|couche|windel|lingette|feuchttuch|fleur[s ]|blumen|bouquet|eponge|schwamm|dentifrice|zahnpasta|deo|bougie|kerze|pile[s ]|batterie|detergent|spulmittel|abfall|creme mains|rasoir|chaussette|socken|vetement|jouet"),
  R("surgele", "congelateur", "surgel|tiefkuhl|\\btk\\b|glace vanille|glaces|eiscreme|frozen"),
  R("boisson", "placards", "boisson|lait d.amande|lait d.avoine"),
  R("frais", "frigo", "tortell|ravioli|gnocchi frais|protein drink|drink protein|protein shake"),
  R("epicerie", "placards", "lait de coco|creme de coco|kokosmilch|bouillon|sauce soja|sauce tomate|concentre|conserve|boite|dose|pelati|tomates pelees|pates? (?:a|al)|beurre de cacahuete|pois chiche|kichererbse|lentille|linse|haricots? (?:rouge|blanc)|huile|\\bol\\b|olivenol|vinaigre|essig|epice|gewurz|curry|cumin|paprika|cannelle|zimt|muscade|sel |salz|poivre|pfeffer|herbes de|piment|curcuma|origan|laurier|poudre|thym seche|sucre|zucker|miel|honig|confiture|farine|mehl|levure|cacao|chocolat|schokolade|biscuit|noix|amande|mandel|cajou|pistache|raisins secs|cafe|kaffee|the |tee "),
  R("feculent", "placards", "pates|pasta|spaghetti|penne|nudel|teigwaren|riz|reis|semoule|couscous|boulgour|quinoa|polenta|flocon|haferflocken|avoine|pomme.? de terre|kartoffel|patate|gnocchi"),
  R("pain", "placards", "pain|brot|baguette|toast|tortilla|wrap|croissant|zopf|tresse|brioche|pita"),
  R("viande", "frigo", "poulet|chicken|volaille|huhn|dinde|trute|boeuf|rind|porc|schwein|veau|kalb|agneau|lamm|viande|fleisch|hackfleisch|lard|speck|jambon|schinken|saucisse|wurst|cervelas|merguez|steak"),
  R("poisson", "frigo", "saumon|lachs|poisson|fisch|thon|thunfisch|crevette|crevetten|garnele|cabillaud|kabeljau|sardine|truite|forelle|moule"),
  R("frais", "frigo", "parmigiano|cottage|cheese|burrata|raclette|lait|milch|yaourt|yogourt|jog?hurt|fromage|kase|gruyere|mozzarella|feta|parmesan|ricotta|skyr|quark|sere|beurre|butter(?!nut)|creme|rahm|oeuf|eier|tofu|tahin"),
  R("legume", "frigo", "mache|nussli|laitue|endive|radis|asperge|tomate|carotte|karotte|ruebli|rubli|courgette|zucchini|poivron|peperoni|oignon|zwiebel|echalote|ail|knoblauch|salade|salat|roquette|rucola|epinard|spinat|brocoli|chou|kohl|poireau|lauch|champignon|concombre|gurke|aubergine|courge|butternut|kurbis|potiron|betterave|rande|fenouil|celeri|haricot|bohne|petit.? pois|avocat|avocado|gingembre|ingwer|herbe|persil|petersilie|coriandre|basilic|basilikum|menthe|thym|romarin|rosmarin|aneth|marron|marone"),
  R("fruit", "frigo", "pasteque|wassermelone|kaki|nectarine|prune|litchi|papaye|pomme|apfel|poire|birne|banane|orange|citron|zitrone|clementine|mandarine|fraise|erdbeer|framboise|himbeer|myrtille|heidelbeer|raisin|traube|kiwi|mangue|mango|ananas|peche|abricot|melon|grenade|figue|cerise"),
  R("boisson", "placards", "eau|wasser|jus|saft|vin |wein|biere|bier|cola|sirop|limonade|the froid|eistee"),
];
export function rayonDe(nom) { const t = " " + simple(nom) + " "; const r = RAYONS.find(([, , re]) => re.test(t)); return r ? { rayon: r[0], lieu: r[1] } : { rayon: "autre", lieu: "placards" }; }
const PROTEINES = ["poulet", "dinde", "volaille", "boeuf", "porc", "veau", "agneau", "saumon", "thon", "crevette", "cabillaud", "sardine", "oeuf", "tofu", "lentille", "pois_chiche", "feta"], FECULENTS = ["riz", "pate", "spaghetti", "penne", "semoule", "couscou", "boulgour", "quinoa", "polenta", "pomme_de_terre", "patate_douce", "gnocchi", "pain"];
const premier = (r, l) => { const m = new Set((r.ingredients || []).flatMap((x) => noyauDe(partager(x).nom).slice(0, 2))); return l.find((x) => m.has(x)) || ""; };
export const proteineDe = (r) => premier(r, PROTEINES), feculentDe = (r) => premier(r, FECULENTS);

// Les ingrédients d'une recette pour N portions : { ligne, nom, q }, sans sel, poivre ni eau.
export function besoins(r, portions) {
  const base = Number(r.servings) || 0;
  return (r.ingredients || []).map((l) => { const { q, nom } = partager(base && portions ? scaled(l, base, portions) : l); return { ligne: l, nom: nom.replace(/^./, (c) => c.toUpperCase()), q: propre(q) }; }).filter((x) => !deBase(x.nom));
}
// Face aux réserves : ce que tu as, ce qui manque (et combien, si les unités le permettent).
export function face(liste, reserves) {
  return liste.map((b) => {
    const s = reserves.find((x) => meme(x.nom, b.nom)); if (!s) return { ...b, stock: null, manque: b.q };
    const d = s.q && b.q ? ajouterQ(b.q, s.q, -1) : null; return d && d.n > 0.001 ? { ...b, stock: s, manque: ecrireQ(d), partiel: true } : { ...b, stock: s, manque: null };
  });
}
// Réunir la même chose venue de plusieurs plats. Unités différentes : les deux quantités restent écrites.
export function regrouper(listes) {
  const out = [];
  for (const { de, liste } of listes) for (const b of liste) {
    const x = out.find((y) => cleDe(y.nom) === cleDe(b.nom)); if (!x) { out.push({ nom: b.nom, q: b.q || "", de: de ? [de] : [] }); continue; }
    const s = x.q && b.q ? ajouterQ(x.q, b.q) : null; x.q = s ? ecrireQ(s) : [x.q, b.q].filter(Boolean).join(" + "); if (de && !x.de.includes(de)) x.de.push(de);
  }
  return out.map((x) => ({ ...x, q: propre(x.q) }));
}
// « lait, 6 œufs et 500 g de pâtes » → trois aliments.
export function lireListe(t) {
  const NB = { un: 1, une: 1, deux: 2, trois: 3, quatre: 4, cinq: 5, six: 6, sept: 7, huit: 8, neuf: 9, dix: 10, douze: 12 };
  return String(t || "").split(/[,;\n•]+|\s+et\s+(?=(?:\d|du |de |des |d['’]|un |une |deux |trois |quatre |le |la |les )?)/i).map((s) => s.trim().replace(/[.!]$/, "").replace(/^(?:et|puis|aussi|il y a|j['’]ai|ajoute[rz]?)\s+/i, "").replace(/^(?:un|une|deux|trois|quatre|cinq|six|sept|huit|neuf|dix|douze)\b/i, (m) => NB[m.toLowerCase()])
    .replace(/\bgrammes?\b/i, "g").replace(/\bkilos?\b|\bkilogrammes?\b/i, "kg").replace(/\blitres?\b/i, "l").replace(/^(?:(?:de )?l['’]\s*|(?:du|de la|des|les|le|la|de)\s+|d['’]\s*)/i, "")).filter((s) => /\p{L}{2}/u.test(s)).slice(0, 40)
    .map((s) => { const { q, nom } = partager(s); return { nom: nom.replace(/^./, (c) => c.toUpperCase()).slice(0, 60), q }; });
}
