// Étapes essentielles : 8 au plus, courtes, sans récit, chacune avec la photo de la source. Calcul seul, sans IA. Le service recipe-import utilise ce même fichier.
export const MOTS = 20, ETAPES = 8;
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
// Chaque ligne garde les numéros de ses étapes d'origine (`de`) : c'est ce qui la relie à sa photo. `k` = sa place dans la liste reçue.
function tracer(etapes, couper) {
  const lignes = (etapes || []).map((e, k) => (typeof e === "string" ? { t: e, de: [k], k } : { t: e.t, de: e.de || [], k }))
    .flatMap((e) => phrases(e.t).map((t) => ({ ...e, t: t.replace(LIAISON, "").trim() }))).filter((e) => /\p{L}{2}/u.test(e.t));
  const utiles = lignes.filter((e) => !RECIT.test(e.t)), dits = new Set(utiles.flatMap((e) => nombres(e.t)));
  const garde = lignes.filter((e) => !RECIT.test(e.t) || nombres(e.t).some((n) => !dits.has(n)));
  return (garde.length ? garde : lignes).flatMap((e) => (couper ? gestes(e.t) : [e.t]).map((t) => ({ ...e, t: majuscule(t.trim().replace(/\s*[!…]+$/, ".").replace(/([\p{L}\d)°%])$/u, "$1.")) })));
}
export const decouper = (etapes) => tracer(etapes, true).map(({ t, de }) => ({ t, de }));
export const raccourcir = (etapes) => decouper(etapes).map((e) => e.t);
const minutee = (t) => reperes([t]).some((x) => x.t === "s");
const unir = (a, b) => ({ ...a, t: a.t + " " + b.t, de: [...new Set([...a.de, ...b.de])].sort((x, y) => x - y), n: a.n + b.n });
// Deux étapes minutées restent séparées : en cuisine, un seul minuteur par étape. Sauf deux façons de faire la même cuisson.
const OU = /^\(?(?:alternative|variante|sinon|ou|or|oder)(?!\p{L})/iu;
const peut = (a, b, mots, n) => compte(a.t) + compte(b.t) <= mots && a.n + b.n <= n && (!(minutee(a.t) && minutee(b.t)) || OU.test(b.t));
// Rend [{ t, de }], 8 étapes au plus quand c'est possible : les micro-étapes voisines les plus courtes se rejoignent, d'abord celles d'une même étape d'origine, aucun mot utile n'est retiré.
// `couper` : le texte d'un site est d'abord coupé phrase par phrase. Une étape déjà rédigée pour l'app reste entière.
export function essentiel(etapes, couper = true) {
  let l = tracer(etapes, couper).map((e) => ({ ...e, n: 1 }));
  if (!couper) l = l.reduce((o, e) => { const d = o.at(-1); if (d?.k === e.k) o[o.length - 1] = { ...unir(d, e), n: 1 }; else o.push(e); return o; }, []);
  for (const [mots, n] of [[24, 3], [34, 4]]) while (l.length > ETAPES) {
    let ici = -1, min = Infinity;
    for (let i = 0; i + 1 < l.length; i++) if (peut(l[i], l[i + 1], mots, n)) { const c = compte(l[i].t) + compte(l[i + 1].t) + (minutee(l[i].t) ? 10 : 0) + (l[i].de.at(-1) === l[i + 1].de[0] ? 0 : 10); if (c < min) { min = c; ici = i; } }
    if (ici < 0) break;
    l.splice(ici, 2, unir(l[ici], l[ici + 1]));
  }
  return l.map(({ t, de }) => ({ t, de }));
}
export const courtes = (etapes) => etapes.length > 0 && etapes.length <= ETAPES && etapes.every((s) => compte(s) <= MOTS);

// ---------- Contrôle : rien d'inventé, rien de perdu ----------
// Durées en secondes et températures en °C, écrites de n'importe quelle façon : « 1 h 30 », « 90 minutes », « 350 °F ».
const V = "(\\d+\\s+\\d+/\\d+|\\d+/\\d+|\\d+(?:[.,]\\d+)?\\s?[¼½¾]?|[¼½¾])", FR = { "¼": 0.25, "½": 0.5, "¾": 0.75 };
const valeur = (s) => s.trim().replace(",", ".").split(/\s+|(?=[¼½¾])/).reduce((n, x) => n + (FR[x] ?? (x.includes("/") ? x.split("/")[0] / x.split("/")[1] : +x)), 0);
const ENTRE = "(?:\\s*(?:à|a|to|bis|ou|or|-|–)\\s*" + V + ")?\\s*";
const DUREE = new RegExp(V + ENTRE + "-?(?:more\\s+|additional\\s+|last\\s+|first\\s+|derni[èe]res\\s+|premi[èe]res\\s+|bonnes?\\s+|petites?\\s+)?(heures?|hours?|hrs?|std|stunden?|h|minute[ns]?|mins?|mn|secondes?|seconds?|sekunden?|secs?|s)(?![\\p{L}])(?:\\s*(?:et\\s+|and\\s+)?(\\d{1,2})(?!\\s*(?:[°\\d/]|(?:k?g|[mcd]?l|mins?|mn|minutes?|cs|cc|c\\.)(?!\\p{L})))|(?:\\s*(?:et\\s+|and\\s+)?(\\d{1,2})\\s*(?:minutes?|mins?|mn)(?!\\p{L})))?", "giu");
const TEMP = new RegExp(V + "\\s*°?\\s*" + ENTRE.slice(0, -3) + "\\s*(?:°\\s*([CF])?|degrés|degrees|([CF])(?!\\p{L}))", "giu");
const VITESSE = /(?<!\p{L})(?:vitesse|vit\.|speed|stufe)\s*:?\s*(\d+(?:[.,]\d+)?)/giu;
const MODES = [/rotation (?:à|a) gauche|sens inverse|reverse|linkslauf/iu, /varoma/iu, /mode (?:pétrin|pétrissage|épi)|p[ée]trissage|knetstufe|dough mode/iu, /turbo/iu];
const enLettres = (s) => s.replace(/\bhalf an? hour\b|\bune demi[- ]heure\b|\beine halbe stunde\b/giu, "30 min").replace(/\ban? hour and a half\b|\bune heure et demie\b/giu, "90 min").replace(/\b(?:an|one|une|eine) (?:hour|heure|stunde)\b/giu, "1 h").replace(/\b(?:a|one|une|eine) minute\b/giu, "1 min");
export function reperes(lignes) {
  const t = enLettres([lignes].flat().join("\n")), out = [];
  for (const m of t.matchAll(DUREE)) {
    const u = m[3].toLowerCase(), k = /^(?:h|st)/.test(u) ? 3600 : u[0] === "m" ? 60 : 1, plus = k === 3600 ? +(m[4] || m[5] || 0) * 60 : 0;
    for (const v of [m[1], m[2]]) if (v) out.push({ t: "s", v: Math.round(valeur(v) * k + plus) });
  }
  // Réglages du robot : la vitesse, puis le mode. Une étape qui les perd ne donne plus le même plat.
  for (const m of t.matchAll(VITESSE)) out.push({ t: "v", v: valeur(m[1]) });
  MODES.forEach((re, i) => { if (re.test(t)) out.push({ t: "m", v: i }); });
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
// Chaque étape d'origine est citée par une étape courte, qui garde ses temps, températures et réglages. Seule une courte politesse (« Servez aussitôt. ») peut partir.
export const reprises = (l, source) => source.every((s, i) => {
  const la = l.filter((e) => e.de.includes(i)), r = reperes(s);
  return la.length ? r.every((x) => reperes(la.map((e) => e.t)).some((y) => pareil(x, y))) : !r.length && compte(s) <= 6 && /serv|dégust|régal|enjoy|genie/iu.test(s);
});

// ---------- Photos des étapes : celles de la source, jamais une autre ----------
// Les étapes d'une recette structurée (JSON-LD), avec leur photo. `texte` nettoie le HTML, `lien` rend une adresse complète ou "".
export function pas(v, texte, lien = (x) => x) {
  const vues = new Map(); let n = 0;
  const lire = (x, dessus = "") => [x].flat().filter(Boolean).flatMap((i) => {
    const une = [i.image].flat()[0], photo = (une && lien(une)) || dessus;
    if (i.itemListElement) return lire(i.itemListElement, [i["@type"]].flat().includes("HowToStep") ? photo : "");
    const l = String(i.text || i.name || (typeof i === "string" ? i : "")).split(/\n|<br\s*\/?>/i).map((s) => texte(s)).filter(Boolean);
    if (l.length) { n++; if (photo) vues.set(photo, (vues.get(photo) || 0) + 1); }
    return l.map((t) => ({ t, photo }));
  });
  // La même image partout est celle du plat, pas celle d'un geste.
  return lire(v).map((e) => ({ ...e, photo: vues.get(e.photo) > 2 || vues.get(e.photo) > 1 && vues.get(e.photo) >= n / 2 ? "" : e.photo }));
}
// Une étape sans photo rejoint sa voisine illustrée, si le tout reste court. Rend { t, photo, de } par étape, ou null s'il en reste une sans photo.
export function rejoindre(steps, photos) {
  let l = steps.map((t, i) => ({ t, photo: photos[i] || "", de: [i], n: 1 }));
  if (!l.length || l.filter((e) => e.photo).length < l.length * 0.6) return null;
  while (l.some((e) => !e.photo)) {
    let ici = -1, min = Infinity;
    for (let i = 0; i + 1 < l.length; i++) if (!l[i].photo !== !l[i + 1].photo && peut(l[i], l[i + 1], 44, 3)) { const c = compte(l[i].t) + compte(l[i + 1].t); if (c < min) { min = c; ici = i; } }
    if (ici < 0) return null;
    l.splice(ici, 2, { ...unir(l[ici], l[ici + 1]), photo: l[ici].photo || l[ici + 1].photo });
  }
  return l.map(({ t, photo, de }) => ({ t, photo, de }));
}
