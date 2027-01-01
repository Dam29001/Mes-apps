// Combo : ranger les étapes de plusieurs recettes dans un seul ordre, pour tout servir ensemble.
// Aucun texte n'est réécrit : seules la place et l'heure de chaque étape changent.
import { minuteur, enMinutes, minutes, mots, ingredient, ingredientsDe } from "./recette.js";
import { T } from "./textes.js";

// Une étape « seule » cuit ou repose sans toi : on glisse les gestes d'un autre plat dedans.
const SEULE = /mijot|repos|gonfl|refroid|au frais|au four|enfourn|marin|infus|\bl[eè]ve(?:r|nt)?\b|petit feu|feu doux|couvre|cong[eé]l|bouillir|cui[st]\b.*\beau\b/i;
const MAINS = /saisi|saut|revenir|remu|fouett|dorer|grill/i;
const POSER = 2; // minutes pour lancer une étape qui se fait seule

export function durees(r) {
  const l = r.steps.map((t) => { const d = Math.round(minuteur(t) / 60) || enMinutes(t); return { d, seule: d >= 5 && SEULE.test(t) && !MAINS.test(t) }; });
  // Le temps total de la recette est connu : ce qui reste se partage entre les étapes sans durée écrite.
  const flou = l.filter((x) => !x.d).length, reste = minutes(r) - l.reduce((n, x) => n + x.d, 0);
  const autre = flou ? Math.min(6, Math.max(2, Math.round(reste / flou))) : 0;
  return l.map((x) => (x.seule ? { mains: POSER, attente: x.d } : { mains: x.d || (minutes(r) ? autre : 3), attente: 0 }));
}

// On part du service et on remonte le temps : chaque étape se fait le plus tard possible, une seule à la fois.
// `dernier` : le plat 0 finit le repas (« sers sur… »), tout le reste doit être prêt avant.
export function planifier(plats, dernier = false) {
  const ops = plats.map(durees), n = ops.map((l) => l.length), libre = ops.map(() => 0), out = [];
  let toi = 0, avant = -1;
  const reste = (i) => ops[i].slice(0, n[i]).reduce((s, o) => s + o.mains + o.attente, 0);
  const placer = (i) => {
    const e = --n[i], o = ops[i][e], fin = Math.max(toi, libre[i] + o.attente) + o.mains;
    toi = libre[i] = fin; avant = i; out.push({ p: i, e, fin, ...o });
  };
  if (dernier && n[0]) { placer(0); libre.fill(toi); }
  // La dernière étape de chaque plat se fait au moment de servir.
  const servir = ops.map((_, i) => i).filter((i) => n[i] > 1 && !ops[i][n[i] - 1].attente).sort((a, b) => reste(b) - reste(a));
  servir.forEach(placer);
  while (n.some(Boolean)) {
    let choix = -1, tot = 0, poids = 0;
    n.forEach((k, i) => {
      if (!k) return;
      const t = Math.max(toi, libre[i] + ops[i][k - 1].attente), w = reste(i) + (i === avant ? 8 : 0); // on reste sur le même plat quand ça ne coûte rien
      if (choix < 0 || t < tot || (t === tot && w > poids)) { choix = i; tot = t; poids = w; }
    });
    placer(choix);
  }
  const total = Math.max(0, ...out.map((x) => x.fin));
  const l = out.map((x) => ({ p: x.p, e: x.e, debut: total - x.fin, mains: x.mains, attente: x.attente })).sort((a, b) => a.debut - b.debut || a.p - b.p);
  const seuls = ops.reduce((s, o) => s + o.reduce((m, x) => m + x.mains + x.attente, 0), 0);
  return { etapes: l, total, seuls, servir: servir.length > 1 ? servir.length : 0 };
}

// Les moments : « D'abord », « Pendant que … », « Pour servir ». Un moment = { titre, de, etapes }.
export function moments(ordre, servir = 0) {
  const out = [], fin = ordre.length - servir; let cours = [];
  ordre.forEach((x, i) => {
    cours = cours.filter((c) => c.debut + c.mains + c.attente > x.debut && c.p !== x.p);
    const de = i >= fin ? "servir" : cours.length ? cours.at(-1).i : out.length ? "suite" : "debut";
    if (!out.length || out.at(-1).de !== de) out.push({ de, etapes: [] });
    out.at(-1).etapes.push(i);
    if (x.attente) cours.push({ ...x, i });
  });
  return out;
}

// Nom court d'un plat : « Bowls de riz au tofu et au pakchoï » → « Bowls de riz », « Poulet au citron avec couscous » → « Poulet au citron ».
export function court(t) {
  const m = String(t || "").trim().split(/\s+/), stop = m.map((x, i) => (i && /^(?:avec|et|aux?|à|facile|\(.*|[-–:,])$/i.test(x) ? i : 0)).filter(Boolean);
  const fin = stop[0] === 1 ? stop[1] || m.length : stop[0] || m.length, l = m.slice(0, Math.min(fin, 4));
  while (l.length > 1 && /^(?:de|du|des|la|le|les|en|au|aux|à|et)$/i.test(l.at(-1))) l.pop();
  return l.join(" ").replace(/[\s:,.-]+$/, "") || T("Plat", "Dish", "Gericht");
}

// Lignes retirées et ajoutées entre deux listes, dans l'ordre d'affichage.
export function ecarts(avant, apres) {
  const cle = (s) => s.toLowerCase().replace(/[’']/g, "'").replace(/\s+/g, " ").trim(), a = new Set(avant.map(cle)), b = new Set(apres.map(cle));
  return { moins: avant.filter((x) => !b.has(cle(x))), plus: apres.filter((x) => !a.has(cle(x))) };
}

// ---------- Mixer deux recettes ----------
// Sans IA : ce que la phrase demande de retirer, repéré par les mots. L'aperçu permet de corriger.
export function choisirLignes(a, b, demande) {
  const t = String(demande).replace(/[’]/g, "'"), m = t.match(/(?:à|a) la place\s*(?:de |d'|du |des |:)?\s*:?\s*(.+?)(?:,|\s+mets\b|\s+je\b|\s+on\b|\s+avec\b|$)/i) || t.match(/rempla\w+\s+(.+?)\s+par\b/i) || t.match(/(?:retire|enl[èe]ve|sans)\s+(.+?)(?:,|\s+et\b|\s+mets\b|$)/i)
    || t.match(/instead of\s*(?:the )?(.+?)(?:,|\s+put\b|\s+use\b|\s+with\b|$)/i) || t.match(/(?:replace|swap)\s+(?:the )?(.+?)\s+(?:with|by|for)\b/i) || t.match(/(?:remove|without)\s+(?:the )?(.+?)(?:,|\s+and\b|$)/i)
    || t.match(/(?:statt|anstelle von)\s+(?:der |die |das |dem |des )?(.+?)(?:,|\s+nimm\b|\s+mit\b|$)/i) || t.match(/ersetze\s+(?:die |den |das )?(.+?)\s+durch\b/i) || t.match(/ohne\s+(.+?)(?:,|\s+und\b|$)/i);
  const w = new Set(m ? mots(m[1]) : []), dit = (l) => mots(l).some((x) => w.has(x)), retireIngredients = a.ingredients.map((l, i) => (dit(l) ? i : -1)).filter((i) => i >= 0);
  const reste = a.ingredients.filter((_, i) => !retireIngredients.includes(i)), PUB = /commente|comment [“"«]|kommentiere|follow @|abonne|link in bio|livre de recettes/i, tout = (l) => l.map((x, i) => (PUB.test(x) ? -1 : i)).filter((i) => i >= 0);
  return { retireIngredients, retireEtapes: a.steps.map((l, i) => (dit(l) && !ingredientsDe(l, reste).length ? i : -1)).filter((i) => i >= 0), ajouteIngredients: tout(b.ingredients), ajouteEtapes: tout(b.steps) };
}
// Une étape gardée qui nomme encore l'élément retiré (« sers sur la polenta ») : le texte reste, l'app ajoute « (ici : … ) ».
export function adapterEtape(l, retires, gardes, nom) {
  const g = new Set(gardes.flatMap((x) => mots(ingredient(x).name))), w = retires.flatMap((x) => mots(ingredient(x).name)).filter((x) => !g.has(x)), dedans = mots(l);
  return w.some((x) => dedans.includes(x)) ? l.replace(/\s*([.!]?)\s*$/, ` (ici : ${nom})$1`) : l;
}
