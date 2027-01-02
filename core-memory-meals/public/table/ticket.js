// Lire un ticket de caisse suisse (Lidl, Migros, Aldi, Coop…) à partir de son texte, et compter. Calcul seul, rien n'est deviné :
// une ligne douteuse est marquée, et la somme est comparée au total imprimé.
import { normalize } from "./recette.js";
import { cleDe, rayonDe, quantite, meme, noyauDe } from "./aliments.js";

const MAGASINS = [["Lidl", /\bl[i1l]d[l1i]\b/i], ["Migros", /migros|cumulus/i], ["Aldi", /\baldi\b/i], ["Coop", /\bcoop\b|supercard/i], ["Denner", /denner/i], ["Manor", /manor/i], ["Volg", /\bvolg\b/i], ["Spar", /\bspar\b/i], ["Aligro", /aligro/i]];
const TOTAL = /^\W*(?:total(?!\s*(?:tva|mwst|gespart|rabais))|summe|zu zahlen|a payer|à payer|montant (?:total|du)|gesamt|betrag|somme)\b/i;
const FIN = /^\W*(?:karte|carte|maestro|visa|mastercard|twint|bar\b|especes|espèces|rendu|ruckgeld|rückgeld|mwst|tva|ust|iva|cumulus|supercard|points|punkte|merci|danke|debit|gegeben|zahlung|paiement|postcard)/i;
const REMISE = /rabatt|rabais|remise|action\b|aktion|sconto|coupon|bon\b|lidl plus|réduction|reduction|gespart|nachlass|gutschein/i;
const ENTETE = /^(?:artikel|article|menge|quantit|preis|prix|chf|filiale|kasse|caisse|tel|www|bon[- ]?nr|datum|date|rue|strasse|str\.|uid|che-)/i;
const NB = "-?\\d{1,4}[.,]\\d{2,3}-?|-?\\d{1,4}";
const nombre = (s) => { const n = parseFloat(s.replace(/-$/, "").replace(",", ".")); return /-$/.test(s) ? -Math.abs(n) : n; };
const cts = (n) => Math.round(n * 100) / 100, proche = (a, b, e = 0.03) => Math.abs(a - b) <= e;
export const joli = (n) => { const t = String(n || "").replace(/\s+/g, " ").trim().toLowerCase(); return t.replace(/^./, (c) => c.toUpperCase()); };

// Des œufs se comptent : le prix se compare à la pièce. « 53g+ - 63g » est leur calibre, jamais le poids de la boîte.
export const sontOeufs = (nom) => noyauDe(nom).slice(0, 2).some((w) => /^(?:oeuf|eier|ei)$/.test(w)) && !/p[aâ]tes|nouille|nudel|kinder|chocolat/i.test(nom);
// « Lait 6x1,5L » → 9000 ml ; « Pâtes 500g » → 500 g ; « 10 œufs » → 10 pièces ; sinon rien.
export function contenance(nom) {
  if (sontOeufs(nom)) { const n = String(nom).match(/(?:^|\s)(\d{1,2})\s*(?:x|er|pcs?|pi[eè]ces?|st(?:k|ück)?|[oœ]e?ufs?|eier)(?![\p{L}\d])/iu); return n && +n[1] ? { n: +n[1], u: "oeuf" } : null; }
  const m = String(nom).match(/(?:(\d{1,2})\s*x\s*)?(\d+(?:[.,]\d+)?)\s*(kg|g|gr|ml|cl|dl|l|lt)\b/i); if (!m || /\d\s*g?\s*-\s*\d+\s*g\b/i.test(nom)) return null;
  const q = quantite(m[2] + " " + m[3].toLowerCase().replace(/^gr$/, "g").replace(/^lt$/, "l")); return q && (q.u === "g" || q.u === "ml") ? { n: q.n * (+m[1] || 1), u: q.u } : null;
}
export function lireTicket(texte) {
  const l = String(texte || "").split(/\n/).map((s) => s.replace(/[|_~]/g, " ").replace(/(\d)\s*([.,])\s+(\d{2})\b/g, "$1$2$3").replace(/(\d{2})[ÿ9q](?=\s)(?=\s+\d+[.,]\d{2})/g, (m, a) => (m.endsWith("ÿ") || m.endsWith("q") ? a + "g" : m)).replace(/\s+/g, " ").trim()).filter(Boolean), tout = l.join("\n");
  const t = { magasin: MAGASINS.find(([, re]) => re.test(tout))?.[0] || "", date: "", heure: "", total: 0, lignes: [] };
  for (const m of tout.matchAll(/\b(\d{1,2})[./-](\d{1,2})[./-](20\d{2}|\d{2})\b/g)) { const [j, mo, a] = [+m[1], +m[2], +m[3] < 100 ? 2000 + +m[3] : +m[3]]; if (j > 0 && j < 32 && mo > 0 && mo < 13 && a >= 2020) { t.date = `${a}-${String(mo).padStart(2, "0")}-${String(j).padStart(2, "0")}`; break; } }
  t.heure = tout.match(/\b([01]?\d|2[0-3]):([0-5]\d)(?::[0-5]\d)?\b/)?.[0].slice(0, 5) || "";
  let fini = false;
  for (const s of l) {
    if (TOTAL.test(s)) { const n = [...s.matchAll(/\d{1,4}[.,]\d{2}\b/g)].map((m) => nombre(m[0])); if (n.length && !t.total) t.total = n.at(-1); fini ||= n.length > 0; continue; }
    if (fini || FIN.test(s)) { if (FIN.test(s) && t.lignes.length) fini = true; continue; }
    // Poids écrit sur sa propre ligne : il appartient à l'article du dessus.
    const p = s.match(/^(\d+[.,]\d{3})\s*kg\s*(?:x|à|a|@)?\s*(\d+[.,]\d{2})(?:\s*(?:chf)?\s*\/?\s*kg)?/i);
    if (p) { const d = t.lignes.at(-1); if (d) { if (proche(nombre(p[1]) * nombre(p[2]), d.prix)) { d.poids = Math.round(nombre(p[1]) * 1000); d.doute = false; } else d.doute = true; } continue; }
    const f = s.match(/^(\d{1,2})\s*x\s*(\d+[.,]\d{2})(?:\s+(-?\d+[.,]\d{2}))?\s*[A-Z0-9*]?$/i); // « 2 x 1.60 » seul
    if (f && t.lignes.length) { const d = t.lignes.at(-1); if (proche(f[1] * nombre(f[2]), d.prix)) { d.n = +f[1]; } continue; }
    if (ENTETE.test(s)) continue;
    const m = s.match(new RegExp(`^(.*?[\\p{L}].*?)\\s+((?:(?:${NB})(?:\\s*x)?\\s+)*(?:-?\\d{1,4}[.,]\\d{2}-?))\\s*(?:chf)?\\s*[\\p{L}\\d*]{0,2}$`, "iu"));
    // Un article avec un prix que je ne sais pas lire : il entre quand même, marqué à vérifier. Rien ne disparaît en silence.
    if (!m) { const d = [...s.matchAll(/\d{1,4}[.,]\d{2}(?!\d)/g)].at(-1), nom = d && s.slice(0, d.index).trim(); if (nom && nom.replace(/[^\p{L}]/gu, "").length > 2) t.lignes.push({ nom: joli(nom), prix: nombre(d[0]), n: 1, poids: 0, remise: 0, doute: true }); continue; }
    const nb = (m[2].match(new RegExp(NB, "g")) || []).map(nombre); let nom = m[1].replace(/[\s.:*-]+$/, "").replace(/^\d{4,}\s+/, "").trim(); if (nom.replace(/[^\p{L}]/gu, "").length < 2) continue;
    let prix = nb.at(-1);
    if (nb.length >= 2 && !Number.isInteger(nb.at(-1)) || nb.length === 1) prix = nb.at(-1);
    if (prix < 0 || REMISE.test(nom) && !/[a-z]{3}.*\b\d+\s*(?:g|kg|ml|l)\b/i.test(nom)) { const d = t.lignes.at(-1); if (d) { d.remise = cts((d.remise || 0) + Math.abs(prix)); } continue; }
    const x = { nom: joli(nom), prix: cts(prix), n: 1, poids: 0, remise: 0, doute: false };
    if (nb.length >= 3) { // Migros et Coop : quantité, prix, (prix d'action ou rabais), total
      const [q, u, z] = nb, ok = [[u, 0], ...(nb.length >= 4 ? [[z, cts(q * (u - z))], [u, z]] : [])].find(([v, r], i) => proche(q * v - (i === 2 ? z : 0), prix, 0.05));
      if (ok) { if (nb.length >= 4) { const plein = cts(q * u); x.remise = cts(plein - prix) > 0.01 ? cts(plein - prix) : 0; x.prix = x.remise ? plein : x.prix; } if (Number.isInteger(q)) x.n = q; else x.poids = Math.round(q * 1000); } else x.doute = true;
    } else if (nb.length === 2) { if (Number.isInteger(nb[0]) && nb[0] > 0 && nb[0] < 50) x.n = nb[0]; else x.doute = true; }
    t.lignes.push(x);
  }
  return t;
}
// Ce que l'IA a lu, remis au propre : rien d'illisible n'entre, une ligne douteuse reste marquée.
const sou = (x) => (Number.isFinite(+x) ? cts(+x) : 0);
export const deLecture = (d) => ({ magasin: String(d.magasin || "").slice(0, 40), date: /^20\d{2}-\d{2}-\d{2}$/.test(d.date) && !isNaN(Date.parse(d.date)) ? d.date : "", heure: "", total: sou(d.total), lignes: (Array.isArray(d.lignes) ? d.lignes : []).filter((x) => x?.nom && sou(x.prix)).slice(0, 120).map((x) => ({ nom: joli(x.nom).slice(0, 80), prix: sou(x.prix), n: Math.max(1, Math.round(+x.n) || 1), poids: Math.max(0, Math.round(+x.poids_g) || 0), remise: Math.max(0, sou(x.remise)), doute: x.doute === true, ...(x.maison === true && { maison: true }) })) });
// Un scan venu du chat : { type: "ticket", magasin, date, total, lignes } (ou { type: "ticket", texte }), ou { type: "frigo", aliments: [{ nom, q, lieu }] }.
export function lireScan(x) {
  if (x.type === "ticket") { const t = Array.isArray(x.lignes) ? deLecture(x) : lireTicket(x.texte); return t.lignes.length ? { type: "ticket", ticket: t } : { type: "illisible" }; }
  const aliments = (x.type === "frigo" && Array.isArray(x.aliments) ? x.aliments : []).filter((y) => typeof y?.nom === "string" && y.nom.trim()).slice(0, 60).map((y) => ({ nom: joli(y.nom).slice(0, 60), q: String(y.q || "").slice(0, 20), lieu: ["frigo", "placards", "congelateur"].includes(y.lieu) ? y.lieu : rayonDe(y.nom).lieu }));
  return aliments.length ? { type: "frigo", aliments } : { type: "illisible" };
}
// Chaque article retrouvé sur la photo : sa bande va de sa ligne à l'article suivant (quantité et rabais compris). Jamais retrouvé : null.
const lettres = (s) => normalize(s).replace(/[^a-z]+/g, ""), paires = (s) => { const l = []; for (let i = 0; i + 1 < s.length; i++) l.push(s.slice(i, i + 2)); return l; };
function proches(a, b) { const x = paires(lettres(a)), y = paires(lettres(b)), n = x.length + y.length; let m = 0; for (const p of x) { const i = y.indexOf(p); if (i >= 0) { y.splice(i, 1); m++; } } return n ? 2 * m / n : 0; }
export function aligner(articles, photo) {
  const fin = photo.findIndex((l, i) => i > 1 && TOTAL.test(l.t)), ls = (fin < 0 ? photo : photo.slice(0, fin)).filter((l) => l.y1 > l.y0), N = articles.length, M = ls.length;
  const note = (x, l) => { const s = proches(x.brut || x.nom, l.t.replace(/[\d.,]+\s*\S?$/, "")), p = [...l.t.matchAll(/\d{1,4}[.,]\d{2}(?!\d)/g)].at(-1), ok = p && proche(nombre(p[0]), x.prix, 0.001); return s >= 0.55 || (ok && s >= 0.25) ? s * 2 + (ok ? 1 : 0) : 0; };
  const S = Array.from({ length: N + 1 }, () => new Float64Array(M + 1)), G = articles.map((x) => ls.map((l) => note(x, l)));
  for (let i = N - 1; i >= 0; i--) for (let j = M - 1; j >= 0; j--) S[i][j] = Math.max(S[i + 1][j], S[i][j + 1], G[i][j] ? G[i][j] + S[i + 1][j + 1] : 0);
  const ou = Array(N).fill(-1); for (let i = 0, j = 0; i < N && j < M;) { if (G[i][j] && S[i][j] === G[i][j] + S[i + 1][j + 1]) ou[i++] = j++; else if (S[i][j] === S[i][j + 1]) j++; else i++; }
  const vus = ou.filter((j) => j >= 0); if (!vus.length) return { bandes: ou.map(() => null), vus: 0, morceaux: [] };
  const zone = ls.slice(vus[0]), x0 = Math.min(...zone.map((l) => l.x0)), x1 = Math.max(...zone.map((l) => l.x1));
  // Le blanc entre les noms et les prix est retiré : le texte du ticket s'affiche plus gros.
  const mots = zone.flatMap((l) => l.mots?.length ? l.mots : [[l.x0, l.x1]]).sort((a, b) => a[0] - b[0]); let au = x0, vide = [0, 0]; for (const [a, b] of mots) { if (a - au > vide[1] - vide[0]) vide = [au, a]; au = Math.max(au, b); }
  const r = (x1 - x0) * 0.015, g = Math.max(0, x0 - r), d = x1 + r, morceaux = vide[1] - vide[0] > (x1 - x0) * 0.08 ? [[g, vide[0] + r], [vide[1] - r, d]] : [[g, d]];
  return { vus: vus.length, morceaux, bandes: ou.map((j) => {
    if (j < 0) return null;
    const k = vus.find((v) => v > j) ?? M, marge = Math.round((ls[j].y1 - ls[j].y0) * 0.25), y0 = ls[j].y0, y1 = Math.max(...ls.slice(j, k).map((l) => l.y1)), avant = ls[j - 1]?.y1 ?? -1, apres = (k < M ? ls[k] : photo[fin])?.y0 ?? Infinity;
    return { y0: Math.max(0, y0 - marge, Math.min(y0, avant + 1)), y1: Math.min(y1 + marge, Math.max(y0 + marge * 3, apres - 1)) }; // jamais un bout de la ligne voisine
  }) };
}
export const net = (x) => cts(x.prix - (x.remise || 0));
export const somme = (t) => cts(t.lignes.reduce((s, x) => s + net(x), 0));
export const ecart = (t) => (t.total ? cts(t.total - somme(t)) : 0);
// Le même ticket porte toujours le même numéro : lu deux fois, il ne compte qu'une fois.
export const numero = (t) => normalize(`${t.magasin}-${t.date}-${Number(t.total || somme(t)).toFixed(2)}`).replace(/[^a-z0-9.-]+/g, "") + (t.bis ? "-" + t.bis : "");
// Ce que tu as corrigé une fois est repris au ticket suivant : { nom, alimentaire, lieu, duree, contenance }.
export function reconnaitre(t, produits) {
  return { ...t, lignes: t.lignes.map((x) => { const brut = x.brut || x.nom, cle = cleDe(brut), p = produits(cle), r = rayonDe(p?.nom || brut); return { ...x, brut, cle, nom: p?.nom || x.nom, alimentaire: p?.alimentaire ?? (!x.maison && r.rayon !== "maison"), lieu: p?.lieu || r.lieu, contenance: x.contenance || p?.contenance || contenance(brut) || null }; }) };
}
// Le même article écrit deux fois sur le ticket : une seule ligne, tout est additionné.
export function cumuler(t) {
  const l = []; for (const x of t.lignes) {
    const y = l.find((z) => normalize(z.brut || z.nom) === normalize(x.brut || x.nom) && !z.poids === !x.poids && !z.doute && !x.doute); if (!y) { l.push({ ...x }); continue; }
    Object.assign(y, { prix: cts(y.prix + x.prix), remise: cts((y.remise || 0) + (x.remise || 0)), poids: (y.poids || 0) + (x.poids || 0), n: x.poids ? 1 : (y.n || 1) + (x.n || 1) });
  } return { ...t, lignes: l };
}
// CHF par kilo, par litre ou par œuf, seulement si le poids ou la contenance est connu.
export function prixUnitaire(x) {
  const c = x.poids ? { n: x.poids, u: "g" } : x.contenance ? { n: x.contenance.n * (x.n || 1), u: x.contenance.u } : null;
  if (c?.n && c.u === "oeuf") return { chf: cts(net(x) / c.n), u: "oeuf" };
  return c?.n ? { chf: cts(net(x) / c.n * 1000), u: c.u === "g" ? "kg" : "l" } : null;
}

// ---------- Compter ----------
const J = 864e5, jour = (d) => Date.parse(d + "T00:00:00Z");
export const alimentaire = (t) => cts(t.lignes.filter((x) => x.alimentaire !== false).reduce((s, x) => s + net(x), 0));
export function depenses(tickets, de, a) { // payé, tel quel
  const l = tickets.filter((t) => t.date >= de && t.date <= a), food = cts(l.reduce((s, t) => s + alimentaire(t), 0)), total = cts(l.reduce((s, t) => s + (t.total || somme(t)), 0)), lu = cts(l.reduce((s, t) => s + somme(t), 0));
  return { total, food, autre: cts(lu - food), flou: cts(total - lu), n: l.length, remises: cts(l.reduce((s, t) => s + t.lignes.reduce((r, x) => r + (x.remise || 0), 0), 0)) };
}
// Premier mois : on observe, sans plafond. Ensuite, la moyenne par semaine de ce mois sert de repère.
export function repere(tickets, auj) {
  const dates = tickets.map((t) => t.date).filter(Boolean).sort(); if (!dates.length) return { etat: "vide" };
  const n = Math.floor((jour(auj) - jour(dates[0])) / J) + 1; if (n <= 30) return { etat: "observe", jour: Math.max(1, n), sur: 30 };
  const iso = (t) => new Date(t).toISOString().slice(0, 10), fin = iso(jour(dates[0]) + 29 * J), ref = cts(depenses(tickets, dates[0], fin).food / 30 * 7), de = iso(Math.max(jour(auj) - 27 * J, jour(dates[0]) + 30 * J)), nj = Math.round((jour(auj) - jour(de)) / J) + 1;
  return { etat: "repere", semaine: ref, ...(nj >= 7 && { actuel: cts(depenses(tickets, de, auj).food / nj * 7), ecart: cts(ref - depenses(tickets, de, auj).food / nj * 7) }) };
}
// Un produit et ses achats. Combien de temps il dure : ce que tu as dit, sinon l'écart moyen entre deux achats. Un seul achat : inconnu.
export function produitsDe(tickets, connus = () => null) {
  const m = new Map();
  for (const t of tickets) for (const x of t.lignes) { const k = x.cle || cleDe(x.nom); if (!m.has(k)) m.set(k, { cle: k, nom: x.nom, alimentaire: x.alimentaire !== false, achats: [] }); m.get(k).achats.push({ date: t.date, magasin: t.magasin, prix: net(x), unitaire: prixUnitaire(x), remise: x.remise || 0 }); }
  return [...m.values()].map((p) => {
    p.achats.sort((a, b) => (a.date < b.date ? -1 : 1)); const d = [...new Set(p.achats.map((a) => a.date))], dite = +connus(p.cle)?.duree || 0;
    const vue = d.length > 1 ? Math.max(1, Math.round((jour(d.at(-1)) - jour(d[0])) / J / (d.length - 1))) : 0; return { ...p, duree: dite || vue, dite: !!dite };
  });
}
// Consommé : le prix d'un achat est réparti sur sa durée. Sans durée connue, il reste à part.
export function consomme(produits, de, a) {
  let chf = 0, inconnu = 0, connus = 0, sans = 0;
  for (const p of produits) if (p.alimentaire) {
    if (!p.duree) { const x = p.achats.filter((y) => y.date >= de && y.date <= a); if (x.length) { sans++; inconnu += x.reduce((s, y) => s + y.prix, 0); } continue; }
    let vu = false; for (const y of p.achats) { const s = Math.max(jour(y.date), jour(de)), f = Math.min(jour(y.date) + p.duree * J, jour(a) + J); if (f > s) { chf += y.prix * (f - s) / J / p.duree; vu = true; } } if (vu) connus++;
  }
  return { chf: cts(chf), connus, sans, inconnu: cts(inconnu) };
}
// Prévu : les achats de la semaine, au dernier prix payé. Ce qui n'a pas de prix est compté à part, jamais estimé.
export function prevoir(achats, produits) {
  let chf = 0, sans = 0;
  for (const b of achats) {
    const p = produits.find((x) => meme(x.nom, b.nom)), y = p?.achats.at(-1); if (!y) { sans++; continue; }
    const q = quantite(b.q), u = y.unitaire; if (u?.u === "oeuf" && q && !q.u) { chf += q.n * u.chf; continue; } chf += q && u && (q.u === "g" && u.u === "kg" || q.u === "ml" && u.u === "l") ? q.n / 1000 * u.chf : y.prix;
  }
  return { chf: cts(chf), sans, sur: achats.length };
}
// Le magasin le moins cher pour un produit acheté dans au moins deux magasins, à l'unité comparable.
export function meilleur(p) {
  const l = p.achats.filter((a) => a.unitaire), u = l[0]?.unitaire.u, m = new Map(); for (const a of l) if (a.unitaire.u === u) m.set(a.magasin, a.unitaire.chf); // dernier prix de chaque magasin
  if (m.size < 2) return null; const s = [...m].sort((a, b) => a[1] - b[1]); return { magasin: s[0][0], chf: s[0][1], u, autre: s.at(-1)[0], cher: s.at(-1)[1] };
}
