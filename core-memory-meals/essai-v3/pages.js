// GitHub Pages serves static files. Keep images on the device and only
// fetch recipe pages whose publishers grant the browser cross-origin access.
async function recognize(image) {
  const { default: tesseract } = await import("../public/ocr/tesseract.esm.min.js");
  const worker = await tesseract.createWorker("fra", 1, {
    workerPath: new URL("../public/ocr/worker.min.js", import.meta.url).href,
    corePath: new URL("../public/ocr/tesseract-core-lstm.wasm.js", import.meta.url).href,
    langPath: new URL("../data", import.meta.url).href,
    gzip: false,
  });
  try {
    const { data } = await worker.recognize(image, {}, { text: true, blocks: true });
    // La place de chaque ligne sur la photo : le ticket peut être montré en face de ce qui est lu.
    const lignes = (data.blocks || []).flatMap(b => b.paragraphs.flatMap(p => p.lines.map(l => ({ t: l.text.trim(), ...l.bbox, mots: (l.words || []).map(m => [m.bbox.x0, m.bbox.x1]) }))));
    // De combien la photo penche, en radians : la ligne du milieu parmi les plus longues.
    const pentes = (data.blocks || []).flatMap(b => b.paragraphs.flatMap(p => p.lines)).map(l => l.baseline).filter(b => b && b.x1 - b.x0 > 60).sort((a, b) => (b.x1 - b.x0) - (a.x1 - a.x0)).slice(0, 25).map(b => Math.atan2(b.y1 - b.y0, b.x1 - b.x0)).sort((a, b) => a - b);
    return { text: data.text, lignes, penche: pentes[pentes.length >> 1] || 0 };
  } finally {
    await worker.terminate();
  }
}

function findRecipe(value) {
  if (!value || typeof value !== "object") return;
  if ([value["@type"]].flat().includes("Recipe")) return value;
  for (const child of Object.values(value)) {
    const match = findRecipe(child);
    if (match) return match;
  }
}

function lines(value) {
  return [value].flat().filter(Boolean).flatMap(item => {
    if (item.itemListElement) return lines(item.itemListElement);
    return String(item.text || item.name || (typeof item === "string" ? item : ""))
      .split(/\n|<br\s*\/?>/i).map(s => s.replace(/<[^>]*>/g, "").trim()).filter(Boolean);
  });
}

function duration(value) {
  return String(value || "").replace(/^PT/i, "").replace(/H/i, " h ").replace(/M/i, " min ").replace(/S/i, " s").trim();
}

export async function importInBrowser(path, body, signal) {
  if (path === "ocr") return recognize(body);
  const { url } = JSON.parse(body);
  const origin = new URL(url);
  if (/^(www\.)?google\.[a-z.]+$/.test(origin.hostname) && ["/", "/search"].includes(origin.pathname))
    throw Error("Ouvrez la recette dans les résultats Google et copiez son adresse.");
  const unavailable = "Ce site ne permet pas la lecture directe. Utilisez des captures ou collez le texte.";
  const response = await fetch(url, { credentials: "omit", referrerPolicy: "no-referrer", signal })
    .catch(() => { throw Error(unavailable); });
  if (!response.ok) throw Error(unavailable);
  const template = document.createElement("template");
  template.innerHTML = await response.text();
  for (const script of template.content.querySelectorAll('script[type="application/ld+json"]')) {
    let recipe;
    try {
      recipe = findRecipe(JSON.parse(script.textContent));
    } catch {
      continue;
    }
    if (!recipe) continue;
    const ingredients = lines(recipe.recipeIngredient);
    const steps = lines(recipe.recipeInstructions);
    if (!ingredients.length && !steps.length) continue;
    function address(item) {
      const value = item?.contentUrl || item?.url || item?.embedUrl || item;
      if (typeof value !== "string" || !value) return "";
      try {
        const resolved = new URL(value, response.url);
        if (["https:", "http:"].includes(resolved.protocol)) return resolved.href;
      } catch {}
      return "";
    }
    const images = [...new Set([recipe.image].flat().map(address).filter(Boolean))];
    const video = [recipe.video].flat()[0];
    return {
      kind: "recipe", title: String(recipe.name || ""), source: origin.hostname,
      ingredients, steps, instructions: recipe.recipeInstructions, equipment: lines(recipe.tool), servings: String(recipe.recipeYield || ""),
      prep: duration(recipe.prepTime), cook: duration(recipe.cookTime),
      photo: images.shift() || "", photos: images, video: address(video), videoDirect: !!video?.contentUrl,
    };
  }
  throw Error(unavailable);
}
