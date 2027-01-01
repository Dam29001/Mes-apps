// Le visuel d'un aliment : son image en couleur (les emojis du téléphone : gratuits, hors ligne, sans droits à vérifier).
// Pas d'image fidèle : le picto du rayon. Rien n'est montré pour autre chose que ce que c'est. L'ordre compte.
import { ic } from "./noyau.js";
import { normalize } from "./recette.js";
import { rayonDe } from "./aliments.js";
const VERT = "hue-rotate(42deg) saturate(1.15)", BRUN = "sepia(1) saturate(.75) brightness(1.12)";
const L = [
  ["🫒", "huile d.?olive"],
  ["🍲", "bouillon|bruhe|\\bfond\\b"], ["🍁", "erable|ahorn"], ["🫙", "poivre|pfeffer|cumin|kummel|sumac|epice|gewurz|moutarde|senf|vinaigre|essig|miso|huile de|bouillon|tahin"], ["🫘", "weisse bohnen|weiße bohnen"],
  ["🥛", "lait d.?(?:amande|avoine|soja)|hafermilch|mandelmilch"], ["🍋", "jus de citrons? verts?", VERT], ["🍋", "jus de citron|zitronensaft"], ["🥤", "boisson|protein drink|cola|limonade|sirop"],
  ["🥥", "coco|kokos"], ["🥔", "pommes? de terre|kartoffel|patates?(?! douce)|gnocchi"], ["🍠", "patates? douces?|susskartoffel"], ["🥜", "beurre de cacahuet|cacahuet|erdnuss"], ["🌰", "marron|chataigne|marone|noisette|haselnuss|noix de cajou|cajou|cashew|amande|mandel|\\bnoix\\b|walnuss|pecan"],
  ["🧃", "jus |\\bsaft"], ["🍵", "\\bthe\\b|\\btee\\b"], ["☕", "cafe|kaffee|espresso"], ["🍷", "\\bvin\\b|\\bwein"], ["🍺", "biere|\\bbier"], ["💧", "\\beau\\b|wasser"],
  ["🌯", "durum|kebab|burrito"], ["🫓", "wrap|tortilla|pita|naan"], ["🥟", "tortell|ravioli"], ["🍕", "pizza"], ["🥪", "sandwich"], ["🥐", "croissant|pain au choc|petit pain au"], ["🥖", "baguette"], ["🥨", "bretzel|brezel"], ["🍞", "pain|brot|toast|zopf|tresse|brioche"],
  ["🍝", "pates|pasta|spaghetti|penne|nudel|teigwaren|linguine|tagliatelle|lasagne"], ["🍚", "\\briz\\b|\\breis\\b"], ["🌾", "farine|mehl|semoule|couscous|boulgour|quinoa|polenta|avoine|flocon|hafer"],
  ["🍯", "miel|honig"], ["🍫", "chocolat|schoko|cacao|kakao"], ["🍪", "biscuit|guetzli|cookie"], ["🧂", "\\bsel\\b|\\bsalz\\b"], ["🫒", "olive"], ["🌶️", "piment|chili|paprika|espelette|harissa"], ["🍛", "curry"], ["🫚", "gingembre|ingwer|curcuma|kurkuma"], ["🥫", "conserve|concentre|pelati|sauce tomate|tomates pelees"],
  ["🫘", "lentille|linse|pois chiche|kichererbse|haricots? (?:rouge|blanc|noir)"], ["🫛", "petits? pois|haricots? verts?|erbse|bohne|edamame"],
  ["🧈", "beurre|butter(?!nut)"], ["🥣", "yaourt|yogourt|jog?hurt|quark|\\bsere\\b|skyr|cottage|fromage blanc|labneh|mascarpone"], ["🧀", "parmigiano|parmesan|fromage|kase|cheese|gruyere|mozzarella|feta|raclette|burrata|ricotta|emmental"], ["🥛", "\\blait\\b|milch|creme|rahm|sahne"], ["🥚", "oeuf|\\beier"],
  ["🥓", "lardon|\\blard\\b|speck|bacon"], ["🌭", "saucisse|wurst|cervelas|merguez"], ["🥩", "boeuf|\\brind|viande hache|steak|veau|kalb|hackfleisch|entrecote"], ["🍗", "poulet|chicken|huhn|volaille|dinde|trute"], ["🍖", "porc|schwein|agneau|lamm|jambon|schinken|viande|fleisch"],
  ["🦐", "crevette|garnele"], ["🐟", "saumon|lachs|thon|poisson|fisch|cabillaud|sardine|truite|forelle"],
  ["🥑", "avocat|avocado"], ["🥕", "carotte|karotte|r[uü]e?bli"], ["🥦", "\\blegumes?\\b|gemuse"], ["🍅", "tomate"], ["🥒", "concombre|gurke|courgette|zucchini|cornichon"], ["🫑", "poivrons? rouges?|rote peperoni", "hue-rotate(-95deg) saturate(1.7)"], ["🫑", "poivrons? jaunes?|gelbe peperoni", "hue-rotate(-50deg) saturate(1.6) brightness(1.45)"], ["🫑", "poivron|peperoni"], ["🧅", "oignon|zwiebel|echalote|schalotte"], ["🧄", "\\bail\\b|knoblauch"], ["🥬", "poireau|lauch|mache|nussli|salade|salat|laitue|epinard|spinat|roquette|rucola|\\bchou\\b|kohl|blette|bettes?\\b"], ["🥦", "brocoli|broccoli"], ["🍆", "aubergine"], ["🎃", "courge|butternut|kurbis|potiron|potimarron"], ["🍄", "champignon|pilz", BRUN], ["🌽", "\\bmais\\b"], ["🌿", "persil|coriandre|basilic|menthe|thym|romarin|rosmarin|herbes?|aneth|ciboulette|laurier|origan"],
  ["🍋", "citrons? verts?|limette|lime\\b", VERT], ["🍋", "citron|zitrone"], ["🍌", "banane"], ["🥭", "mangue|mango"], ["🥝", "kiwi"], ["🫐", "myrtille|heidelbeer"], ["🍓", "fraise|erdbeer|framboise|himbeer"], ["🍇", "raisin|traube"], ["🍊", "orange|clementine|mandarine"], ["🍉", "pasteque|wassermelone"], ["🍈", "melon"], ["🍍", "ananas"], ["🍑", "peche|abricot|nectarine|pfirsich"], ["🍒", "cerise|kirsche"], ["🍐", "poire(?!au)|birne"], ["🍎", "pomme|apfel"],
  ["🍨", "glace|eiscreme"], ["🧻", "papier|serviette"], ["🧼", "savon|seife|lessive|waschmittel|detergent"], ["🪥", "dentifrice|zahnpasta"], ["💐", "fleurs?\\b|blumen|bouquet"], ["🕯️", "bougie|kerze"],
].map(([e, re, f]) => [e, new RegExp(re), f]);
export const imageDe = (nom) => { const t = normalize(String(nom || "")).replace(/œ/g, "oe").replace(/['’]/g, " "); return L.find(([, re]) => re.test(t)) || null; };
export function visuel(nom, t = 30) {
  const x = imageDe(nom); if (x) return `<i class="vis" aria-hidden="true" style="font-size:${t}px${x[2] ? ";filter:" + x[2] : ""}">${x[0]}</i>`;
  const r = rayonDe(nom).rayon; return ic(r === "maison" ? "menage" : r === "autre" ? "panier" : r, t);
}
