export const devices = [
  "Four",
  "Poêle",
  "Casserole",
  "Blender",
  "Cookeo",
  "Air fryer",
  "Micro-ondes",
  "Robot mixeur",
];
const patterns = [
  /\bfour\b|\boven\b/i,
  /po[eê]le|skillet/i,
  /casserole|saucepan/i,
  /blender/i,
  /cook[eé]o/i,
  /air[ -]?fryer|friteuse à air/i,
  /micro[ -]?ondes/i,
  /robot(?:[ -]mixeur)?|food processor/i,
];
export function equipment(text) {
  return devices.filter((_, i) => patterns[i].test(text));
}
export const normalize = (s) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
const frac = {
  "¼": 0.25,
  "½": 0.5,
  "¾": 0.75,
  "⅓": 1 / 3,
  "⅔": 2 / 3,
  "⅛": 0.125,
  "⅜": 0.375,
  "⅝": 0.625,
  "⅞": 0.875,
};
const numRe =
  /^(\d+\s+\d+\s*\/\s*\d+|\d+\s*[¼½¾⅓⅔⅛⅜⅝⅞]|\d+\s*\/\s*\d+|\d+(?:[.,]\d+)?|[¼½¾⅓⅔⅛⅜⅝⅞])/;
export function amount(s) {
  let k = s.trim().replace(",", ".");
  if (frac[k.slice(-1)])
    return Number(k.slice(0, -1).trim()) + frac[k.slice(-1)];
  if (k.includes("/")) {
    const parts = k.replace(/\s*\/\s*/, "/").split(/\s+/),
      [a, b] = parts.pop().split("/").map(Number);
    return b ? Number(parts[0] || 0) + a / b : NaN;
  }
  return Number(k);
}
export function ingredient(line) {
  const text = line.trim();
  let prefix = "";
  let quantityText = text;
  if (!numRe.test(text)) {
    // A colon separates a named ingredient from its amount, e.g. « Farine : 250 g ».
    const pair = text.match(/^(.+?\s*:\s*)(.+)$/);
    if (pair && numRe.test(pair[2])) {
      prefix = pair[1];
      quantityText = pair[2];
    }
  }
  const match = quantityText.match(numRe);
  const remaining = quantityText.slice(match?.[0].length || 0);
  const ambiguous = /^\s*(?:[-–/×x]|à\s+\d|to\s+\d)/i.test(remaining);
  const unit =
    remaining
      .trim()
      .match(
        /^(?:cuill[èe]res?\s+à\s+(?:soupe|café)|c\.?\s*à\s*[sc]\.?|millilitres?|centilitres?|litres?|kilogrammes?|grammes?|ml|cl|kg|mg|g|l|cups?|tsp|tbsp)(?=\s|$)/i,
      )?.[0] || "";
  return {
    quantity: match?.[0] || "",
    unit,
    name: prefix ? prefix.replace(/\s*:\s*$/, "") : remaining.trim().slice(unit.length).trim(),
    prefix,
    remaining,
    ambiguous,
  };
}
export function scaled(line, base, target) {
  if (!base || !target || +base === +target) return line;
  const x = ingredient(line),
    n = (amount(x.quantity) * target) / base;
  if (!x.quantity || x.ambiguous || !Number.isFinite(n)) return line;
  return (
    x.prefix + new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 3 }).format(n) +
    x.remaining
  );
}
export function blank() {
  return {
    id: crypto.randomUUID(),
    title: "",
    source: "",
    url: "",
    photo: "",
    photos: [],
    video: "",
    videoDirect: false,
    servings: "",
    prep: "",
    cook: "",
    equipment: [],
    ingredients: [],
    steps: [],
    notes: "",
    category: "Recette",
    favorite: false,
  };
}
export function fromStructured(data, url) {
  const r = { ...blank(), ...data, url };
  const m = String(r.servings).match(
    /^(?:(?:serves?|pour)\s+)?(\d+)(?:\s*(?:portions?|personnes?|servings?))?$/i,
  );
  if (!m && r.servings)
    r.notes = "Rendement indiqué dans la source : " + r.servings;
  r.servings = m && +m[1] > 0 ? m[1] : "";
  r.equipment = [
    ...new Set([
      ...r.equipment,
      ...equipment([...r.ingredients, ...r.steps].join(" ")),
    ]),
  ];
  return r;
}
export function extract(raw, origin = {}, fromPage = false) {
  const r = { ...blank(), ...origin, notes: "" },
    lines = raw
      .replace(/\r/g, "")
      .replace(/\s+(?=(?:ingrédients?|étapes?|préparation)\s*:)/gi, "\n")
      .split(/\n+/)
      .map((x) => x.replace(/[\p{Extended_Pictographic}\uFE0F\u200D]/gu, "").replace(/\s+/g, " ").trim())
      .filter((x) => x && !/lien (?:dans|en) (?:ma )?bio|abonne[zr]|n'h[ée]sitez pas|enregistre(?:z)? (?:la|cette)/i.test(x));
  let section = "",
    last = "";
  for (let line of lines) {
    if (/^(?:commentaires?|avis|recettes? (?:similaires?|associées?)|vous aimerez|newsletter|subscribe|reviews?|related recipes)\s*[:!]?$/i.test(line)) break;
    if (/^(?:#|@|abonnez[- ]vous|suivez[- ]moi|inscrivez[- ]vous|sign up|leave a comment)/i.test(line)) continue;
    const head = line.match(
      /^(ingr[eé]dients?|[eé]tapes?|pr[eé]paration|instructions?|mat[eé]riel)\s*(?::\s*(.*)|$)/i,
    );
    if (
      head &&
      !(
        normalize(head[1]) === "preparation" &&
        /^\d+\s*(?:min|h)/i.test(head[2] || "")
      )
    ) {
      section = normalize(head[1]).startsWith("ingr")
        ? "ingredients"
        : normalize(head[1]) === "materiel"
          ? "equipment"
          : "steps";
      line = (head[2] || "").trim();
      if (!line) continue;
    }
    const portions =
      line.match(
        /^(?:pour\s+|portions?\s*:?\s*)?(\d+)\s*(?:personnes?|portions?|pers\.?)\s*$/i,
      ) || line.match(/^portions?\s*:\s*(\d+)$/i);
    if (portions) {
      r.servings = portions[1];
      continue;
    }
    const time = line.match(
      /^(?:temps de )?(préparation|cuisson)\s*:\s*(\d.+)$/i,
    );
    if (time) {
      r[normalize(time[1]) === "cuisson" ? "cook" : "prep"] = time[2];
      continue;
    }
    const numbered = /^(?:étape\s+)?\d+(?:[):]\s*|-\s+|\.(?!\d)\s*)/i,
      action =
        /^(?:mélang|ajout|vers|chauff|préchauff|mix|coup|pel|faites|fair[es]|laiss|cuir|serv|enfourn|portez|fouett|égoutt|étal|découp|incorpor|remu|saut|répart|délay|batt|rinc|éminc|p[ée]tr)/i;
    line = line.replace(/^[-•▪*]\s*/, "");
    if (numbered.test(line) || action.test(line)) {
      section = "steps";
      line = line.replace(numbered, "");
    }
    if (section === "equipment") {
      r.equipment.push(line);
      continue;
    }
    if (section === "steps") {
      r.steps.push(line);
      continue;
    }
    if (
      section === "ingredients" ||
      ingredient(line).quantity ||
      /\bau goût\b|^(sel|poivre)\b/i.test(line)
    ) {
      section = "ingredients";
      r.ingredients.push(line);
      continue;
    }
    if (!r.title && !last) r.title = line;
    last = line;
  }
  r.equipment = [...new Set([...r.equipment, ...equipment(raw)])];
  return r;
}
export function validRecipe(r) {
  return (
    r &&
    typeof r === "object" &&
    [
      "id",
      "title",
      "source",
      "url",
      "photo",
      "prep",
      "cook",
      "notes",
      "servings",
      "category",
    ].every((k) => typeof r[k] === "string") &&
    ["equipment", "ingredients", "steps"].every(
      (k) => Array.isArray(r[k]) && r[k].every((x) => typeof x === "string"),
    ) &&
    (r.photos === undefined || (Array.isArray(r.photos) && r.photos.every(s => typeof s === "string"))) &&
    (r.video === undefined || typeof r.video === "string") &&
    (r.videoDirect === undefined || typeof r.videoDirect === "boolean") &&
    typeof r.favorite === "boolean" &&
    !!r.id &&
    (!r.servings ||
      (/^[1-9]\d*$/.test(r.servings) && Number.isSafeInteger(+r.servings)))
  );
}

// ---------- V2 : temps, minuteurs, ingrédients d'une étape, liens partagés, dictée ----------
// « 1 h 20 », « 30 min », « 1 h » → minutes. 0 si inconnu.
export function enMinutes(s) {
  const t = String(s || "").toLowerCase();
  const h = t.match(/(\d+)\s*h(?:eures?)?\s*(\d{1,2})?/), m = t.match(/(\d+)\s*min/);
  return h ? +h[1] * 60 + +(h[2] || (m ? m[1] : 0)) : m ? +m[1] : 0;
}
export const minutes = (r) => enMinutes(r.total) || enMinutes(r.prep) + enMinutes(r.cook);
export const dureeCourte = (min) => (!min ? "" : min < 60 ? min + " min" : Math.floor(min / 60) + " h" + (min % 60 ? " " + String(min % 60).padStart(2, "0") : ""));

// Première durée d'une étape, en secondes. « 3 à 4 min » → 3 min : mieux vaut regarder trop tôt que trop tard.
export function minuteur(etape) {
  const m = String(etape || "").match(/(\d+(?:[.,]\d+)?)(?:\s*(?:à|to|bis|-|–)\s*\d+(?:[.,]\d+)?)?\s*(heures?|hours?|stunden?|h|minute[ns]?|mins?|sekunden?|secondes?|seconds?|sec|s)(?![a-zà-ÿ])(?:\s*(\d{1,2})(?!\s*(?:°|g\b|ml|cl|dl)))?/i);
  if (!m) return 0;
  const n = +m[1].replace(",", "."), u = m[2].toLowerCase();
  const s = /^(?:h|st)/.test(u) ? n * 3600 + +(m[3] || 0) * 60 : u[0] === "m" ? n * 60 : n;
  return s >= 10 && s <= 3 * 3600 ? Math.round(s) : 0;
}
export const chrono = (s) => (s >= 3600 ? Math.floor(s / 3600) + ":" + String(Math.floor((s % 3600) / 60)).padStart(2, "0") : Math.floor(s / 60)) + ":" + String(Math.floor(s % 60)).padStart(2, "0");

const VIDES = new Set("les des une aux avec pour env environ sans dans par sur ou et du de la le un frais fraiche fraiches liquide nature moulu moulue rape rapee hache hachee petit petite petits petites gros grosse grand grande cuillere cuilleres soupe cafe paquet botte bouquet gousse gousses tranche tranches feuille feuilles tige tiges pincee verre tasse blanc blancs chacun chacune facultatif gout cuisson saisir decorer grille grillee fort forte doux douce kit thai grains graines jus poitrine poitrines".split(" "));
export const mots = (s) => (normalize(String(s)).replace(/œ/g, "oe").match(/[a-z]{3,}/g) || []).map((w) => w.replace(/(?:es|s|x)$/, "")).filter((w) => w.length > 2 && !VIDES.has(w));
// Lignes d'ingrédients utiles à cette étape, dans l'ordre de la recette.
export function ingredientsDe(etape, lignes, max = 3) {
  const dits = new Set(mots(etape).map((w) => w.slice(0, 6)));
  return lignes.filter((l) => mots(ingredient(l).name || l).slice(0, 3).some((w) => dits.has(w.slice(0, 6)))).slice(0, max);
}

// Tous les liens d'un texte partagé (réponse de Muse, légende…), sans doublon ni ponctuation finale.
export function liens(texte) {
  const out = [];
  for (const m of String(texte || "").matchAll(/https?:\/\/[^\s<>"«»]+/gi)) {
    let u = m[0].replace(/[.,;!?*\]]+$/, "");
    while (u.endsWith(")") && u.split(")").length > u.split("(").length) u = u.slice(0, -1);
    try { new URL(u); if (!out.includes(u)) out.push(u); } catch { /* pas une adresse */ }
  }
  return out;
}

// ---------- Collections et file d'attente : calcul seul ----------
export const nomCollection = (s) => String(s ?? "").replace(/\s+/g, " ").trim().slice(0, 30);
// Téléphone et famille : ligne par ligne, la dernière modification gagne. Une collection supprimée reste une ligne `supprime`.
export function fusionner(ici, la) {
  const tout = new Map(ici.map((c) => [c.id, c])), loin = new Map(); let change = false;
  for (const c of la) {
    if (!c?.id || !nomCollection(c.nom)) continue;
    loin.set(c.id, c.maj || 0);
    if (!tout.has(c.id) || (c.maj || 0) > (tout.get(c.id).maj || 0)) { tout.set(c.id, { ...c, nom: nomCollection(c.nom) }); change = true; }
  }
  const liste = [...tout.values()];
  return { liste, change, envoyer: liste.filter((c) => !loin.has(c.id) || (c.maj || 0) > loin.get(c.id)) };
}
// Ajoute des liens à la file, sans doublon. `cle` rend l'adresse simplifiée ; `pris` dit où le lien est déjà, ou "".
export function mettreEnFile(file, nouveaux, col, cle, pris) {
  const vus = new Set(file.map((x) => cle(x.lien))), neufs = [], refus = [];
  for (const lien of nouveaux) {
    const k = cle(lien), ou = vus.has(k) ? "file" : pris(lien);
    if (ou) refus.push(ou); else { vus.add(k); neufs.push({ id: crypto.randomUUID(), lien, col }); }
  }
  return { file: [...file, ...neufs], neufs, refus };
}

// Dictée : une quantité que tu n'as pas dite n'existe pas. On compare chaque nombre au texte parlé.
const DITS = { un: 1, une: 1, deux: 2, trois: 3, quatre: 4, cinq: 5, six: 6, sept: 7, huit: 8, neuf: 9, dix: 10, onze: 11, douze: 12, quinze: 15, vingt: 20, trente: 30, quarante: 40, cinquante: 50, soixante: 60, cent: 100, demi: 0.5, demie: 0.5, moitie: 0.5, quart: 0.25 };
export function nombresDits(texte) {
  const t = normalize(String(texte || "")), out = new Set();
  for (const m of t.matchAll(/\d+(?:[.,]\d+)?(?:\s*\/\s*\d+)?/g)) out.add(amount(m[0]));
  const w = t.match(/[a-z]+/g) || [];
  w.forEach((x, i) => {
    if (DITS[x] === undefined) return;
    out.add(DITS[x]);
    if (w[i + 1] === "cent" || w[i + 1] === "cents") out.add(DITS[x] * 100);
    if (DITS[x] >= 20 && DITS[w[i + 1]] < 20) out.add(DITS[x] + DITS[w[i + 1]]);
  });
  return out;
}
export function quantiteDite(quantite, texte) {
  const nb = String(quantite || "").match(/\d+\s*\/\s*\d+|\d+(?:[.,]\d+)?|[¼½¾]/g);
  if (!nb) return !!String(quantite || "").trim(); // « un peu », « au goût » : gardé tel quel
  const dits = nombresDits(texte);
  return nb.every((n) => dits.has(amount(n)));
}

// Ce qui manque pour cuisiner, en mots simples.
export function manque(r) {
  const out = [], ing = r.ingredients || [];
  if (ing.length < 2) out.push("les ingrédients");
  else if (ing.filter((l) => /\d|[¼½¾⅓⅔]|\b(?:une?|demi|quelques|pinc[ée]e|go[uû]t|sel|poivre|huile|eau)\b/i.test(l)).length < ing.length * 0.6) out.push("les quantités");
  if (!(r.steps || []).length) out.push("les étapes");
  return out;
}
// La légende d'un Reel, rangée sans service : portions, kcal, ingrédients, étapes. Le reste devient la description.
const PUB = /livre de recettes|disponible (?:juste )?ici|lien (?:dans|en) |abonne|commente|enregistre|partage[zr]?\b|like\b|code promo|\bcode [A-Z]+\d/i;
export function legende(t) {
  const r = { servings: "", kcal: "", proteines: "", ingredients: [], steps: [], texte: "" }, reste = [];
  let zone = "", pour = 1;
  for (const brut of String(t || "").split(/\n+/)) {
    const l = brut.replace(/[\p{Extended_Pictographic}\uFE0F\u200D\u20E3\u{1F1E6}-\u{1F1FF}]/gu, " ").replace(/#[\p{L}\d_]+/gu, " ").replace(/\s@[\w.]+(?=\s*$)/, "").replace(/^[\s•·*–—-]+/, "").replace(/\s+/g, " ").trim();
    if (l.length < 2) continue;
    if (/\d\s*kcal/i.test(l)) {
      r.kcal ||= l.match(/(\d+)\s*kcal/i)[1]; r.proteines ||= l.match(/(\d+)\s*g?\s*(?:P\b|(?:de )?prot)/i)?.[1] || "";
      r.servings ||= l.match(/(\d+)\s*(?:parts?|portions?|pi[èe]ces?|personnes?)/i)?.[1] || ""; continue;
    }
    const p = l.match(/^(?:pour\s+)?(\d+)\s*(?:parts?|portions?|pi[èe]ces?|personnes?|pers\.?)\s*:?$/i); if (p) { r.servings = p[1]; continue; }
    const tete = l.match(/^(ingr[ée]dients?|[ée]tapes?|pr[ée]paration|instructions?|recette)\b[^:]{0,24}:?$/i); if (tete) { zone = /^ing/i.test(tete[1]) ? "ing" : /^rec/i.test(tete[1]) ? zone : "eta"; continue; }
    if (PUB.test(l)) { zone = "fin"; continue; }
    if (zone === "fin") continue;
    const n = l.match(/^\d{1,2}\s*[.)]\s+(.+)/); if (n || zone === "eta") { zone = "eta"; r.steps.push((n ? n[1] : l)); continue; }
    if (/^(?:\d|[¼½¾⅓⅔])/.test(l) && l.length < 90) { zone = "ing"; r.ingredients.push(l); continue; }
    if (zone === "ing" && l.length < 90 && !/[.!?]$/.test(l)) { r.ingredients.push(l); continue; }
    if (pour) { pour = 0; if (l.length < 90) continue; } // la première ligne est le titre
    reste.push(l);
  }
  if (r.ingredients.length < 2) { reste.unshift(...r.ingredients); r.ingredients = []; }
  r.texte = reste.join("\n").slice(0, 900);
  return r;
}

// ---------- A8 : quantité à droite, durées d'une étape ----------
const MESURES = "c(?:uill[èe]res?|\\.)?\\s*à\\s*(?:soupe|café|[sc]\\.?)|cs|cc|tbsp|tsp|EL|TL|millilitres?|centilitres?|litres?|kilogrammes?|grammes?|ml|cl|dl|kg|mg|g|l|cups?|pinc[ée]es?|gousses?|bo[îi]tes?|sachets?|tranches?|bottes?|bouquets?|branches?|brins?|filets?|verres?|tasses?|poign[ée]es?|cloves?|pinch|Prisen?|Zehen?|Dosen?|Stück|Bund";
const SUITE = new RegExp(`^\\s*(?:(${MESURES})(?![\\p{L}]))?\\s*(.*)$`, "iu");
// « 800 g de butternut » → { q: "800 g", nom: "butternut" }. Doute (fourchette, pas de nombre) : la ligne entière reste à gauche.
export function partager(l) {
  const x = ingredient(l); if (!x.quantity || x.ambiguous) return { q: "", nom: l };
  if (x.prefix) return { q: (x.quantity + x.remaining).trim(), nom: x.name };
  const m = x.remaining.match(SUITE), nom = m[2].replace(/^(?:de\s+|d['’]\s*|of\s+)/i, "").trim();
  return nom ? { q: [x.quantity.trim(), m[1]].filter(Boolean).join(" "), nom } : { q: "", nom: l };
}
// Toutes les durées écrites dans une étape, en secondes. « 3 à 4 min » → 3 min, comme `minuteur`. Rien n'est inventé.
export function durees(etape) {
  const out = []; let t = String(etape || "");
  for (let i = 0; i < 6; i++) {
    const m = t.match(/\d+(?:[.,]\d+)?(?:\s*(?:à|to|bis|-|–)\s*\d+(?:[.,]\d+)?)?\s*(?:heures?|hours?|stunden?|h|minute[ns]?|mins?|sekunden?|secondes?|seconds?|sec|s)(?![a-zà-ÿ])(?:\s*\d{1,2}(?!\s*(?:°|g\b|ml|cl|dl|min|h\b|s\b|sec|(?:à|-|–)\s*\d+\s*(?:min|h|s)|\d)))?/i);
    if (!m) break; const s = minuteur(m[0]); if (s && !out.includes(s)) out.push(s); t = t.slice(m.index + m[0].length);
  }
  return out;
}
