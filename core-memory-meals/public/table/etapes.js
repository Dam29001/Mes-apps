// Étapes courtes : une action par ligne, sans récit. Calcul seul, sans IA. Le service recipe-import utilise ce même fichier.
export const MOTS = 20, ETAPES = 20;
const compte = (s) => s.split(/\s+/).filter(Boolean).length;
const majuscule = (s) => s.charAt(0).toUpperCase() + s.slice(1);
// Récit, avis, publicité : ce qui n'aide pas à cuisiner. Une ligne qui porte un nombre utile est toujours gardée.
const RECIT = new RegExp([
  "^(?:personnellement|perso\\b|pour ma part|à mon avis|astuce|conseil|note\\b|remarque|bon app|bonne dégustation|régal|et voil|c['’]est (?:la partie|prêt ?!|tout|tellement|trop|vraiment)|enjoy|bon appetit|tip\\b|personally)",
  "\\b(?:j['’](?:ai|aime|adore|utilise|ajoute|en)|je (?:vous|te|l['’]|la|le|les|mets|fais|suis|trouve|préfère|recommande|conseille)|mon mari|ma (?:femme|fille|mère|grand-mère)|mes (?:enfants|filles|invités)|vous allez (?:adorer|voir)|n['’]hésite[zr]?|abonne|commente|en vaut la peine|my (?:family|husband|kids|wife)|i (?:love|like|always|usually|used|prefer)|you['’]ll love|subscribe|leave a comment|follow (?:me|@)|link in bio)",
].join("|"), "iu");
const LIAISON = /^(?:ensuite|puis|enfin|et puis|après cela|après ça|pour (?:commencer|finir|terminer)|tout d['’]abord|d['’]abord|then|next|finally|first)\s*,?\s+/iu;
const NOMBRE = /\d+(?:[.,]\d+)?|[¼½¾⅓⅔]/g;
const nombres = (s) => (String(s).match(NOMBRE) || []).map((n) => n.replace(",", "."));
const propre = (s) => String(s).replace(/[\p{Extended_Pictographic}\uFE0F\u200D\u20E3]/gu, " ").replace(/#[\p{L}\d_]+/gu, " ").replace(/\s+/g, " ").trim()
  .replace(/^(?:(?:étape|step|schritt)\s*\d+\s*[:.)–-]?\s*|\d{1,2}\s*[.)]\s+|[-•*–]\s+)/iu, "");
// Une phrase finit avant une majuscule : « env. 10 min » et « 1.5 dl » ne se coupent pas.
const phrases = (s) => propre(s).split(/(?<=[.!?…])\s+(?=[«"(]?\p{Lu})|\s*;\s+/u);
// « …, puis … » : deux gestes, donc deux étapes. Seulement si la suite se lit seule (pas « puis l'emballer »).
const gestes = (s) => { const l = s.split(/\s*,?\s+(?:et\s+)?(?:puis|ensuite|and then|then|und dann)\s+/iu); return l.length > 1 && l.every((x) => compte(x) > 2) && !(compte(s) <= MOTS && l.slice(1).some((x) => /^(?:l['’]|l[ae]s?\s|en\s|y\s)/iu.test(x))) ? l : [s]; };
export function raccourcir(etapes) {
  const lignes = (etapes || []).flatMap(phrases).map((s) => s.replace(LIAISON, "").trim()).filter((s) => /\p{L}{2}/u.test(s));
  const utiles = lignes.filter((s) => !RECIT.test(s)), dits = new Set(utiles.flatMap(nombres));
  const garde = lignes.filter((s) => !RECIT.test(s) || nombres(s).some((n) => !dits.has(n)));
  return (garde.length ? garde : lignes).flatMap(gestes).map((s) => majuscule(s.trim().replace(/\s*[!…]+$/, ".").replace(/([\p{L}\d)°%])$/u, "$1.")));
}
export const courtes = (etapes) => etapes.length > 0 && etapes.length <= ETAPES && etapes.every((s) => compte(s) <= MOTS);

// ---------- Contrôle : rien d'inventé, rien de perdu ----------
// Durées en secondes et températures en °C, écrites de n'importe quelle façon : « 1 h 30 », « 90 minutes », « 350 °F ».
const V = "(\\d+\\s+\\d+/\\d+|\\d+/\\d+|\\d+(?:[.,]\\d+)?\\s?[¼½¾]?|[¼½¾])", FR = { "¼": 0.25, "½": 0.5, "¾": 0.75 };
const valeur = (s) => s.trim().replace(",", ".").split(/\s+|(?=[¼½¾])/).reduce((n, x) => n + (FR[x] ?? (x.includes("/") ? x.split("/")[0] / x.split("/")[1] : +x)), 0);
const ENTRE = "(?:\\s*(?:à|a|to|bis|ou|or|-|–)\\s*" + V + ")?\\s*";
const DUREE = new RegExp(V + ENTRE + "-?(?:more\\s+|additional\\s+|bonnes?\\s+|petites?\\s+)?(heures?|hours?|hrs?|std|stunden?|h|minute[ns]?|mins?|mn|secondes?|seconds?|sekunden?|secs?|s)(?![\\p{L}])(?:\\s*(?:et\\s+|and\\s+)?(\\d{1,2})(?!\\s*(?:[°\\d/]|(?:k?g|[mcd]?l|mins?|mn|minutes?|cs|cc|c\\.)(?!\\p{L})))|(?:\\s*(?:et\\s+|and\\s+)?(\\d{1,2})\\s*(?:minutes?|mins?|mn)(?!\\p{L})))?", "giu");
const TEMP = new RegExp(V + "\\s*°?\\s*" + ENTRE.slice(0, -3) + "\\s*(?:°\\s*([CF])?|degrés|degrees|([CF])(?!\\p{L}))", "giu");
const enLettres = (s) => s.replace(/\bhalf an? hour\b|\bune demi[- ]heure\b|\beine halbe stunde\b/giu, "30 min").replace(/\ban? hour and a half\b|\bune heure et demie\b/giu, "90 min").replace(/\b(?:an|one|une|eine) (?:hour|heure|stunde)\b/giu, "1 h").replace(/\b(?:a|one|une|eine) minute\b/giu, "1 min");
export function reperes(lignes) {
  const t = enLettres([lignes].flat().join("\n")), out = [];
  for (const m of t.matchAll(DUREE)) {
    const u = m[3].toLowerCase(), k = /^(?:h|st)/.test(u) ? 3600 : u[0] === "m" ? 60 : 1, plus = k === 3600 ? +(m[4] || m[5] || 0) * 60 : 0;
    for (const v of [m[1], m[2]]) if (v) out.push({ t: "s", v: Math.round(valeur(v) * k + plus) });
  }
  for (const m of t.replace(DUREE, " ; ").matchAll(TEMP)) for (const v of [m[1], m[2]]) if (v) { const n = valeur(v); if (n > 25) out.push({ t: "c", v: /f/i.test(m[3] || m[4] || "") ? (n - 32) / 1.8 : n }); }
  return out;
}
const pareil = (a, b) => a.t === b.t && Math.abs(a.v - b.v) <= (a.t === "c" ? 8 : 0);
// `ingredients` : une quantité déjà dans la liste n'a pas à être répétée. `traduit` : les unités ont pu changer, on compare durées et températures.
export function fidele(court, source, ingredients = [], traduit = false) {
  const a = reperes(court), b = reperes(source);
  if (!b.every((x) => a.some((y) => pareil(x, y))) || !a.every((x) => b.some((y) => pareil(x, y)))) return false;
  if (traduit) return true;
  const sansF = (l) => l.map((s) => s.replace(/\(?\s*\d+\s*°?\s*F(?!\p{L})\)?/gu, " ")), c = new Set(sansF(court).flatMap(nombres)), s = new Set(sansF(source).flatMap(nombres)), liste = new Set(ingredients.flatMap(nombres));
  return [...c].every((n) => s.has(n) || liste.has(n)) && [...s].every((n) => c.has(n) || liste.has(n));
}
