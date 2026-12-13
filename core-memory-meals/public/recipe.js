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
