// Import « en ligne » : la fonction Supabase lit la page (Instagram compris) ou les captures
// et renvoie une fiche réduite à l'essentiel. En cas d'échec, l'appli lit sur l'appareil.
const ENDPOINT = "https://pktyosdnzdxybnsdzhle.supabase.co/functions/v1/recipe-import";
const KEY = "sb_publishable_VSal70syHDNt3GMsVMKPxw_oe31qY58";

export const categories = [
  "Petit déjeuner", "Entrée", "Plat principal", "Pâtes", "Salade", "Soupe",
  "Accompagnement", "Dessert", "Goûter", "Apéritif", "Boisson", "Sauce",
];

export class CloudError extends Error {
  constructor(message, { final = false } = {}) {
    super(message);
    this.final = final; // vrai : la source a été lue mais ne contient pas de recette
  }
}

export async function cloudImport(payload, signal) {
  let res;
  try {
    res = await fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", apikey: KEY },
      body: JSON.stringify(payload),
      signal,
    });
  } catch (e) {
    if (e.name === "AbortError" || e.name === "TimeoutError") throw e;
    throw new CloudError("Connexion impossible au service d’import.");
  }
  let data = {};
  try { data = await res.json(); } catch {}
  if (res.ok) return data;
  // 422 = la source a répondu mais sans recette exploitable : inutile de réessayer ailleurs.
  throw new CloudError(data.error || "Service d’import indisponible.", { final: res.status === 422 && !!data.error });
}

// Réduit une image (fichier, blob ou data URL) pour la garder dans le carnet local.
export async function smallPhoto(source, max = 760, quality = 0.78) {
  const blob = typeof source === "string" ? await (await fetch(source)).blob() : source;
  const bitmap = await createImageBitmap(blob, { imageOrientation: "from-image" });
  const ratio = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  const c = document.createElement("canvas");
  c.width = Math.round(bitmap.width * ratio);
  c.height = Math.round(bitmap.height * ratio);
  c.getContext("2d").drawImage(bitmap, 0, 0, c.width, c.height);
  bitmap.close();
  return c.toDataURL("image/jpeg", quality);
}

// Captures envoyées à l'analyse : JPEG ≤ 1600 px, en base64 sans préfixe.
export async function captureForCloud(file) {
  const url = await smallPhoto(file, 1600, 0.85);
  return { mime: "image/jpeg", data: url.slice(url.indexOf(",") + 1) };
}

const guesses = [
  ["Petit déjeuner", /pancake|cr[eê]pe|porridge|granola|muesli|brioche|petit[- ]d[ée]j|overnight|smoothie bowl/],
  ["Dessert", /g[aâ]teau|tarte (?:aux|au) (?:pomme|fraise|citron|chocolat|poire)|cookie|brownie|mousse au|tiramisu|fondant|cheesecake|muffin|clafoutis|crumble|dessert|glace|cake/],
  ["Soupe", /soupe|velout[ée]|potage|bouillon|gaspacho/],
  ["Salade", /salade|bowl|taboul[ée]|poke/],
  ["Pâtes", /p[aâ]tes|spaghett|tagliatell|farfalle|penne|lasagne|linguine|fusilli|gnocchi|ravioli|macaroni/],
  ["Sauce", /sauce|pesto|vinaigrette|mayonnaise|houmous|dip\b/],
  ["Boisson", /smoothie|jus de|cocktail|limonade|th[ée] glac|latte|milkshake/],
  ["Apéritif", /ap[ée]ro|amuse|toast|tapas|feuillet[ée]s? |verrine|cake sal[ée]/],
  ["Accompagnement", /pur[ée]e|gratin|l[ée]gumes r[oô]tis|frites|riz pilaf|polenta/],
];
export function guessCategory(r) {
  const text = [r.title, ...(r.ingredients || []).slice(0, 4)].join(" ").toLowerCase();
  for (const [cat, re] of guesses) if (re.test(text)) return cat;
  return "Plat principal";
}
