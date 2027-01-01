// Les écrans : ma table, découvrir, bibliothèque, modifier, réglages. Fiche : fiche.js · cuisine : cuisine.js · accueil : accueil.js.
import { $, esc, ic, S, carnet, surTable, aimes, trouver, assiette, photo, image, imageEtape, lienSur, famille, doublon, enTete, croix, dock, titreEcran, rayons, photosEtapes, large, lie, lecteur, fois, boutonOrigine } from "./noyau.js";
import { lecture } from "./lectures.js";
import { minutes, dureeCourte, normalize, blank } from "./recette.js";
import { categories } from "./nuage.js";
import { createurs, nouveautes, deja, listeCreateurs } from "./createurs.js";
import { titre, titreVu, traduite, choixLangue } from "./langue.js";
import { lignes } from "./suivi.js";
import { nomCol, collections } from "./collections.js";
import { enFile } from "./importer.js";
import { etatTexte } from "./muse.js";
import { T, langueUI, LANGUES_UI, libelle, ilManque, message } from "./textes.js";
import { blocFamille } from "./liaison.js";
import { rond, aSaPhoto, nombreServi } from "./assiettes.js";
import { reprise } from "./accueil.js";
import { heros, cadreFilm, jouer, versPhoto, lienOrigine, motGarder } from "./fiche.js";
export { enTete, croix };

// ---------- La table : assiettes vues d'en haut, nom écrit le long du bord ----------
// Un service = 6 places (x, y, diamètre, angle, position et longueur du nom), dessinées pour 390 px. Le suivant est en miroir.
const PLACES = [[130, 174, 246, -6, 50, 2.4], [318, 68, 134, 0, 45, 2.4], [326, 364, 190, 14, 38, 2], [74, 404, 172, -10, 61, 2.1], [178, 546, 134, 8, 50, 2.5], [328, 590, 112, 0, 43, 2.3]];
const PAS = 628;
const toile = document.createElement("canvas").getContext("2d");
function couper(t, max, police) {
  toile.font = police;
  if (toile.measureText(t).width <= max) return t;
  const m = t.split(" ");
  while (m.length > 1 && toile.measureText(m.join(" ") + "…").width > max) m.pop();
  while (m.length > 1 && /^(?:de|du|des|la|le|les|au|aux|à|et|en|avec|sur|un|une)$/i.test(m.at(-1))) m.pop();
  return m.join(" ") + "…";
}
export function table(items, { lien, fin = "", choix = null }) {
  const k = large() / 390, n = items.length + (fin ? 1 : 0);
  // La grande assiette du service va à une recette qui a une photo.
  items = [...items];
  for (let i = 0; i < items.length; i += 6) if (!image(items[i])) { const j = items.findIndex((r, x) => x > i && x < i + 6 && image(r)); if (j > 0) [items[i], items[j]] = [items[j], items[i]]; }
  const mixable = (r) => r.steps.length && !r.combo, plusUn = carnet.filter(mixable).length > 1;
  let plats = "", noms = "", bas = 0;
  for (let i = 0; i < n; i++) {
    const bloc = Math.floor(i / 6), mir = bloc % 2, [px, py, pd, a, po, arc] = PLACES[i % 6], r = items[i];
    const vide = !r, d = (vide ? 112 : pd) * k, x = (mir ? 390 - px : px) * k, y = (py + bloc * PAS) * k + 6;
    bas = Math.max(bas, y + d / 2 + 34 * k);
    const st = `left:${(x - d / 2).toFixed(1)}px;top:${(y - d / 2).toFixed(1)}px;width:${d.toFixed(1)}px;height:${d.toFixed(1)}px;--a:${mir ? -a : a}deg;--i:${i % 6}`;
    if (vide) { plats += `<a class="plat vide" style="${st}" href="#/bibliotheque" data-a="plustable" aria-label="${T("Choisir dans ta Bibliothèque", "Choose from your Library", "Aus deiner Bibliothek wählen")}">${ic("plus", 26)}</a>`; continue; }
    const min = minutes(r), temps = dureeCourte(min), t = titre(r) || T("Sans titre", "Untitled", "Ohne Titel"), ecrit = pd > 150 ? temps : "";
    const rang = choix ? choix.indexOf(r.id) : -1, prise = !choix ? "" : (rang >= 0 ? " pris" : "") + (r.steps.length && !r.combo ? "" : " non");
    plats += `<a class="plat${prise}" style="${st}" href="${lien(r, i)}" data-plat="${esc(r.id)}" ${choix ? `data-a="choisir" data-v="${esc(r.id)}" role="checkbox" aria-checked="${rang >= 0}"` : ""} aria-label="${esc(t)}${temps ? ", " + temps : ""}${r.favorite ? T(", favori", ", favourite", ", Favorit") : ""}">${assiette(r)}${rang >= 0 ? `<i class="num">${rang + 1}</i>` : ""}</a>`;
    // Le + de chaque recette, sur le bord de l'assiette tourné vers le milieu de l'écran.
    if (rang < 0 && plusUn && mixable(r)) { const c = d / 2 * 0.707, g = x > large() / 2 ? -1 : 1; plats += `<button class="cumul" style="left:${(x + g * c - 24).toFixed(1)}px;top:${(y - c - 24).toFixed(1)}px" data-a="${choix ? "choisir" : "cumuler"}" data-v="${esc(r.id)}" aria-label="${T(`Ajouter ${esc(t)} à un mélange`, `Add ${esc(t)} to a mix`, `${esc(t)} zu einem Mix hinzufügen`)}"><i>${ic("plus", 20)}</i></button>`; }
    const taille = 17 * Math.min(k, 1.15), ray = d / 2 + taille + 2 * k, max = ray * arc - (ecrit ? 66 : 0);
    const debut = mir ? 100 - po : po;
    noms += `<path id="n${i}" d="M${(x - ray).toFixed(1)} ${y.toFixed(1)}A${ray.toFixed(1)} ${ray.toFixed(1)} 0 0 0 ${(x + ray).toFixed(1)} ${y.toFixed(1)}"/><text font-size="${taille}"><textPath href="#n${i}" startOffset="${debut}%">${r.favorite ? '<tspan class="or">♥ </tspan>' : ""}${esc(couper(t, max, `700 ${taille}px Figtree`))}${ecrit ? `<tspan class="or" dx="7">${ecrit}</tspan>` : ""}</textPath></text>`;
  }
  return `<div class="table" style="height:${bas.toFixed(0)}px">${plats}<svg class="noms" width="${large()}" height="${bas.toFixed(0)}" aria-hidden="true">${noms}</svg></div>`;
}
export function filtrer() {
  const q = normalize(S.q.trim());
  // En choisissant, les plats de la table gardent leur place ; le reste de la Bibliothèque suit.
  return (S.choix ? [...surTable(), ...carnet.filter((r) => r.horsTable)] : surTable()).filter((r) => (!S.fav || r.favorite) && (!S.cat || (r.category || "Plat principal") === S.cat) && (!S.appareil || r.equipment.includes(S.appareil)) &&
    (!q || normalize([r.title, titreVu(r), r.category, libelle(r.category), r.source, ...r.ingredients].join(" ")).includes(q)));
}
export function corpsTable() {
  const l = filtrer(), filtre = S.q || S.cat || S.fav || S.appareil;
  if (!l.length && filtre) return `<div class="rien"><p>${T("Aucune recette trouvée.", "No recipe found.", "Kein Rezept gefunden.")}</p><button class="texte" data-a="toutvoir">${T("Tout revoir", "Show all", "Alle zeigen")}</button></div>`;
  if (!l.length) return `<div class="rien depart"><a class="plat vide" href="#/bibliotheque" data-a="plustable" aria-label="${T("Choisir dans ta Bibliothèque", "Choose from your Library", "Aus deiner Bibliothek wählen")}">${ic("plus", 40)}</a><h2>${T("Ta table est vide", "Your table is empty", "Dein Tisch ist leer")}</h2><p>${T("Touche + pour choisir dans ta Bibliothèque.", "Tap + to choose from your Library.", "Tippe auf +, um aus deiner Bibliothek zu wählen.")}</p></div>`;
  return table(l, { lien: (r) => "#/recette/" + encodeURIComponent(r.id), fin: !filtre && !S.choix, choix: S.choix });
}
export function vueTable() {
  const la = surTable(), cats = categories.filter((c) => la.some((r) => (r.category || "Plat principal") === c)), app = [...new Set(la.flatMap((r) => r.equipment))];
  const onglet = (a, v, t, on) => `<button data-a="${a}" data-v="${esc(v)}" aria-pressed="${on}">${esc(t)}</button>`;
  const recherche = S.chercher ? `<div class="cherche"><label>${ic("loupe", 20)}<input id="q" type="search" value="${esc(S.q)}" placeholder="${T("Plat ou ingrédient", "Dish or ingredient", "Gericht oder Zutat")}" aria-label="${T("Chercher un plat ou un ingrédient", "Search for a dish or ingredient", "Gericht oder Zutat suchen")}" enterkeyhint="search"></label><button class="rond" data-a="chercher" aria-label="${T("Fermer la recherche", "Close the search", "Suche schließen")}">${ic("x")}</button></div>
    <div class="onglets">${onglet("tout", "", T("Tout", "All", "Alle"), !S.fav && !S.cat && !S.appareil)}${onglet("fav", "", T("Favoris", "Favourites", "Favoriten"), S.fav)}${cats.map((c) => onglet("cat", c, libelle(c), S.cat === c)).join("")}${app.map((c) => onglet("app", c, libelle(c), S.appareil === c)).join("")}</div>` : "";
  if (S.choix) {
    const n = S.choix.length;
    return `${enTete(`<button class="rond" data-a="fincombo" aria-label="${T("Annuler le combo", "Cancel the combo", "Combo abbrechen")}">${ic("x")}</button>`)}<h1>${T("Choisis tes plats", "Choose your dishes", "Wähle deine Gerichte")}</h1><p class="astuce">${T("2 pour mixer, jusqu’à 4 pour cuisiner ensemble.", "2 to mix, up to 4 to cook together.", "2 zum Mixen, bis zu 4 zum gemeinsamen Kochen.")}</p>
    <div id="table">${corpsTable()}</div><p class="pied"></p><div class="barre">${n === 2 ? `<button class="second" data-a="mixerchoix">${ic("combo", 22)}${T("Mixer", "Mix", "Mixen")}</button>` : ""}<button class="go" data-a="regrouper" ${n < 2 ? "disabled" : ""}>${n < 2 ? (n ? T("Touche un autre +", "Tap another +", "Tippe auf ein weiteres +") : T("Touche 2 plats", "Tap 2 dishes", "Tippe auf 2 Gerichte")) : ic("couverts", 22) + (n === 2 ? T("Cuisiner les 2", "Cook both", "Beide kochen") : T(`Cuisiner les ${n} ensemble`, `Cook all ${n} together`, `Alle ${n} zusammen kochen`))}</button></div>`;
  }
  const combo = `<button class="rond" data-a="chercher" aria-label="${T("Chercher", "Search", "Suchen")}">${ic("loupe")}</button><button class="rond plusse" data-a="plustable" aria-label="${T("Ajouter à ma table", "Add to my table", "Auf meinen Tisch")}">${ic("plus", 26)}</button>`;
  return `${S.chercher ? recherche : `${titreEcran(T("Ma table", "My table", "Mein Tisch"), combo)}${rayons("")}`}
    ${la.length && !S.chercher ? `<p class="astuce">${T("+ : mixer. Appui long : modifier ou retirer.", "+ : mix. Long press: edit or remove.", "+ : mixen. Lang drücken: bearbeiten oder entfernen.")}</p>` : ""}<div id="table">${corpsTable()}</div>${la.length ? `<p class="centre"><button class="texte" data-a="toutoter">${T("Tout effacer", "Clear all", "Alles löschen")}</button></p>` : ""}<div class="pied"></div>${dock("")}`;
}

// ---------- La fiche ----------
export const chiffres = (r) => {
  const l = [[dureeCourte(minutes(r)).replace(/ min$/, ""), minutes(r) && minutes(r) < 60 ? "min" : "", minutes(r)], [r.kcal, "kcal", r.kcal], [r.proteines, T("g protéines", "g protein", "g Eiweiß"), r.proteines]].filter((x) => x[2]);
  return l.length ? `<p class="nums">${l.map(([v, u]) => `<b>${esc(v)}<i>${u}</i></b>`).join("")}</p>` : "";
};
export const origine = (r) => { const t = String(libelle(r.source) || "").split(/\s+sur Instagram|[:"«]/)[0].trim(); return t.length > 46 ? t.slice(0, 44) + "…" : t; };
// ---------- Les cartes : de grandes photos, un cœur, deux lignes de texte ----------
export const qui = (r) => origine(r).replace(/^Instagram\s*·\s*/, "").replace(/\s+·\s+[^·]*$/, "");
export const estAime = (r) => !!(trouver(r.id) || deja(r))?.favorite || aimes.some((x) => x.id === r.id);
const fait = (r) => { const id = (trouver(r.id) || deja(r))?.id; return nombreServi(id) || aSaPhoto(id); }; // terminée, ou photographiée par toi
// `une` : une grande photo toutes les 5 recettes. `h` = hauteur / largeur des autres.
export function cartes(items, { lien, une = false, h = 1.2, nom = true, assiettes = false }) {
  return `<div class="cartes${assiettes ? " rondes" : ""}">${items.map((r, i) => {
    const g = une && i % 5 === 0, t = titre(r) || T("Sans titre", "Untitled", "Ohne Titel"), temps = dureeCourte(minutes(r)), q = nom ? qui(r) : "", on = estAime(r);
    return `<article class="carte${g ? " grand" : ""}"><a href="${lien(r)}" data-plat="${esc(r.id)}">${assiettes ? rond(r) : photo(r, g ? 0.72 : h)}<b>${esc(t)}</b>${assiettes ? `<small>${nombreServi(r.id) ? nombreServi(r.id) + " " + T("fois","×","×") : T("À tester","To try","Probieren")}</small>` : q || temps ? `<span class="sous-t">${q ? `<span>${esc(q)}</span>` : ""}${temps ? `<i>${temps}</i>` : ""}</span>` : ""}</a>${assiettes ? "</article>" : `<button class="aime" data-a="coeur" data-v="${esc(r.id)}" aria-pressed="${on}" aria-label="${T("Favori", "Favourite", "Favorit")} : ${esc(t)}">${ic("coeur", 24)}</button>${trouver(r.id) && aRevoir(r) ? `<i class="photos-m" role="img" aria-label="${T(`${photosEtapes(r).bonnes} étapes sur ${r.steps.length} ont leur photo`, `${photosEtapes(r).bonnes} of ${r.steps.length} steps have a photo`, `${photosEtapes(r).bonnes} von ${r.steps.length} Schritten haben ein Foto`)}">${ic("photo", 18)}${photosEtapes(r).bonnes}/${r.steps.length}</i>` : ""}${fait(r) ? `<i class="faite" role="img" aria-label="${T("Déjà cuisinée", "Already cooked", "Schon gekocht")}">${ic("ok", 16)}</i>` : ""}</article>`}`;
  }).join("")}</div>`;
}
const versFiche = (r) => { const d = trouver(r.id) || deja(r); return d ? "#/recette/" + encodeURIComponent(d.id) : "#/idee/" + encodeURIComponent(r.id); };
const champ = (id, v, t, a) => `<div class="cherche"><label>${ic("loupe", 20)}<input id="${id}" type="search" value="${esc(v)}" placeholder="${t}" aria-label="${t}" enterkeyhint="search"></label><button class="rond" data-a="${a}" aria-label="${T("Fermer la recherche", "Close the search", "Suche schließen")}">${ic("x")}</button></div>`;

// ---------- Découvrir, loupe ouverte : chercher chez les créateurs, puis dans leurs sites ----------
export function corpsDecouvrir() {
  const q = normalize(S.dq.trim()), l = [...(S.trouve && q ? S.trouve : []), ...nouveautes()];
  const vus = l.filter((x, i, t) => t.findIndex((y) => y.url === x.url) === i && (!q || S.trouve?.includes(x) || normalize([x.title, titreVu(x), x.source].join(" ")).includes(q)));
  if (vus.length) return cartes(vus.slice(0, 60), { lien: versFiche, une: true });
  return `<div class="rien"><p>${createurs().length ? T("Aucune recette trouvée.", "No recipe found.", "Kein Rezept gefunden.") : T("Ajoute un créateur pour voir ses recettes.", "Add a creator to see their recipes.", "Füge einen Creator hinzu, um die Rezepte zu sehen.")}</p></div>`;
}
export function vueDecouvrir() {
  const c = createurs(), sites = c.some((x) => x.site);
  return `${champ("dq", S.dq, T("Quel plat ?", "Which dish?", "Welches Gericht?"), "dchercher")}
    <div id="idees">${corpsDecouvrir()}</div>${sites ? `<p class="pied court"><button class="texte" data-a="chezeux">${T("Chercher aussi dans leurs sites", "Search their websites too", "Auch auf ihren Websites suchen")}</button></p>` : ""}
    ${c.length ? "" : `<div class="ailes"><button class="ligne" data-a="ajouterlien" data-v="createur">${ic("toque", 20)}${T("Ajouter ton créateur préféré", "Add your favourite creator", "Lieblings-Creator hinzufügen")}</button></div>`}<div class="pied"></div>${dock("decouvrir")}`;
}

// ---------- Bibliothèque : tout ce que tu as gardé ou aimé. Favoris : la même page, cœurs seulement ----------
S.b = { q: "", cherche: false, fav: false, fait: "", photos: false, ouvert: "", col: "", cat: "", qui: "", temps: "", app: "" };
// Une recette aimée reçue d'un autre téléphone n'a pas sa photo : on reprend celle de son créateur.
const aimees = () => aimes.filter((x) => !deja(x)).map((x) => ({ ...blank(), ...x, photo: image(x) ? x.photo : createurs().find((c) => c.id === x.createur)?.recettes.find((r) => x.id === x.createur + "~" + r.id)?.photo || "" }));
export const gardees = () => [...carnet.map((r) => [r.cree || 0, r]), ...aimees().map((r) => [r.aime || 0, r])].sort((a, b) => b[0] - a[0]).map((x) => x[1]);
// Le + de Ma table : toute la Bibliothèque, à poser ou retirer d'un appui.
export function choixTable(q = "") {
  const n = normalize(q.trim()), l = gardees().filter((r) => !n || normalize([r.title, titreVu(r), r.source, ...r.ingredients].join(" ")).includes(n));
  if (!l.length) return `<p class="aide">${n ? T("Aucune recette trouvée.", "No recipe found.", "Kein Rezept gefunden.") : T("Ta Bibliothèque est vide. Ajoute une recette avec un lien.", "Your Library is empty. Add a recipe with a link.", "Deine Bibliothek ist leer. Füge ein Rezept mit einem Link hinzu.")}</p>`;
  return `<div class="grille-mx">${l.map((r) => { const d = trouver(r.id), on = !!d && !d.horsTable; return `<button data-a="${d ? "poser" : "poseraimee"}" data-v="${esc(r.id)}" aria-pressed="${on}"><span class="plato">${assiette(r)}</span><i class="su">${ic("ok", 18)}</i><b>${esc(titre(r) || T("Sans titre", "Untitled", "Ohne Titel"))}</b></button>`; }).join("")}</div>`;
}
export const voletTable = () => `<div class="vtete"><h2>${T("Ta Bibliothèque", "Your Library", "Deine Bibliothek")}</h2><button class="rond" data-a="fermer" aria-label="${T("Fermer", "Close", "Schließen")}">${ic("x")}</button></div>
  ${gardees().length > 9 ? `<label class="champ"><input id="tq" type="search" autocomplete="off" enterkeyhint="search" placeholder="${T("Chercher un plat", "Search for a dish", "Gericht suchen")}" aria-label="${T("Chercher un plat", "Search for a dish", "Gericht suchen")}"></label>` : ""}<div class="vscroll" id="tliste">${choixTable()}</div>
  <div class="choix-v"><button data-a="versimporter">${ic("lien", 24)}${T("Ajouter avec un lien", "Add with a link", "Mit Link hinzufügen")}</button>${carnet.length > 1 ? `<button data-a="mixer">${ic("combo", 24)}${T("Mixer deux recettes", "Mix two recipes", "Zwei Rezepte mixen")}</button><button data-a="combo">${ic("couverts", 24)}${T("Cuisiner plusieurs plats", "Cook several dishes", "Mehrere Gerichte kochen")}</button>` : ""}</div>`;
const FACETTES = {
  col: [T("Collection", "Collection", "Sammlung"), (r) => [nomCol(r.collection)].filter(Boolean)],
  cat: [T("Plat", "Dish", "Gericht"), (r) => (r.ingredients.length ? [r.category || "Plat principal"] : [])],
  qui: [T("Créateur", "Creator", "Creator"), (r) => [qui(r)].filter(Boolean)],
  temps: [T("Temps", "Time", "Zeit"), (r) => { const m = minutes(r); return m ? [15, 30, 60].filter((x) => m <= x).map((x) => (x === 60 ? T("1 h ou moins", "1 h or less", "1 Std. oder weniger") : x + T(" min ou moins", " min or less", " Min. oder weniger"))) : []; }],
  app: [T("Matériel", "Equipment", "Geräte"), (r) => r.equipment],
};
// « pâtes, saumon » : chaque mot doit être quelque part dans la recette.
const contient = (q, l) => { if (!q) return true; const t = normalize(l.join(" ")); return q.split(/[\s,;]+/).every((m) => t.includes(m)); };
export const aRevoir = (r) => { const p = photosEtapes(r); return p.total > 0 && p.bonnes < p.total; }; // il manque une photo différente à une étape
const passe = (r, sauf = "") => { const b = S.b, q = normalize(b.q.trim()); return (!b.fav || estAime(r)) && (!b.fait || !!fait(r) === (b.fait === "oui")) && (!b.photos || aRevoir(r)) && Object.entries(FACETTES).every(([k, [, f]]) => k === sauf || !b[k] || f(r).includes(b[k])) && contient(q, [r.title, titreVu(r), r.category, libelle(r.category), r.source, ...r.ingredients]); };
export function corpsBiblio() {
  const l = gardees().filter((r) => passe(r)), b = S.b, filtre = b.q || b.fait || b.photos || Object.keys(FACETTES).some((k) => b[k]);
  const o = { lien: versFiche, assiettes: true };
  l.sort((x, y) => aSaPhoto(trouver(y.id)?.id) - aSaPhoto(trouver(x.id)?.id)); // tes plats servis d'abord
  if (l.length) return cartes(l, o);
  return `<div class="rien">${ic(b.fav ? "coeur" : "livres", 40)}<p>${b.fav && !gardees().some(estAime) ? T("Aucun favori. Touche le cœur d’une recette.", "No favourites. Tap the heart on a recipe.", "Keine Favoriten. Tippe bei einem Rezept auf das Herz.") : b.fait === "oui" && !gardees().some(fait) ? T("Rien de cuisiné encore. Touche « Terminé » à la dernière étape.", "Nothing cooked yet. Tap “Finish” at the last step.", "Noch nichts gekocht. Tippe beim letzten Schritt auf „Fertig“.") : filtre ? T("Aucune recette trouvée.", "No recipe found.", "Kein Rezept gefunden.") : T("Colle le lien d’une recette : elle arrive ici.", "Paste a recipe link: it lands here.", "Füge einen Rezept-Link ein: Es erscheint hier.")}</p>${filtre ? `<button class="texte" data-a="btout">${T("Tout revoir", "Show all", "Alle zeigen")}</button>` : b.fav ? "" : `<button class="go" data-a="versimporter">${ic("lien", 20)}${T("Coller un lien", "Paste a link", "Link einfügen")}</button>`}</div>`;
}
export function vueBiblio() {
  const b = S.b, tout = gardees().filter((r) => !b.fav || estAime(r));
  // On ne propose que des choix qui donnent au moins une recette.
  const choix = (k) => { const n = new Map(); for (const r of tout.filter((r) => passe(r, k))) for (const v of FACETTES[k][1](r)) n.set(v, (n.get(v) || 0) + 1); if (b[k] && !n.has(b[k])) n.set(b[k], 0); return [...n].sort(k === "temps" ? (x, y) => x[1] - y[1] : (x, y) => y[1] - x[1]); };
  const revoir = tout.filter(aRevoir).length;
  const filtres = tout.length ? `<div class="onglets" data-rang="b"><button data-a="bfait" data-v="non" aria-pressed="${b.fait === "non"}">${T("À essayer", "To try", "Probieren")}</button>${Object.entries(FACETTES).filter(([k]) => k === "col" || b[k] || choix(k).length).map(([k, [t]]) => `<button data-a="bouvre" data-v="${k}" aria-expanded="${b.ouvert === k}" aria-pressed="${!!b[k]}">${esc(libelle(b[k]) || t)}<svg class="ic chev" width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button>`).join("")}${revoir ? `<button data-a="bphotos" aria-pressed="${b.photos}">${ic("photo", 18)}${T("Photos à compléter", "Photos missing", "Fotos fehlen")} · ${revoir}</button>` : ""}</div>
    ${b.ouvert ? `<div class="choix" data-rang="c">${choix(b.ouvert).map(([v, n]) => `<button data-a="bchoix" data-v="${esc(v)}" aria-pressed="${b[b.ouvert] === v}">${esc(libelle(v))}<i>${n}</i></button>`).join("")}${b.ouvert === "col" ? `<button class="gerer" data-a="colgerer">${collections().length ? ic("crayon", 16) + T("Gérer", "Manage", "Verwalten") : ic("plus", 16) + T("Créer", "Create", "Erstellen")}</button>` : ""}</div>` : ""}` : "";
  const ici = b.fav ? "favoris" : b.vue === "cuisinees" ? "cuisinees" : "accueil", actif = b.q || b.ouvert || b.photos || b.fait === "non" || Object.keys(FACETTES).some((k) => b[k]);
  const outil = (a, i, t, on) => `<button class="rond" data-a="${a}" aria-label="${t}" aria-pressed="${!!on}">${ic(i, 24)}</button>`;
  return `${titreEcran(T("Ma cuisine", "My kitchen", "Meine Küche"), outil("bloupe", "loupe", T("Chercher", "Search", "Suchen"), b.cherche || b.q) + outil("bplus", "filtre", T("Filtrer", "Filter", "Filtern"), b.plus || actif))}
    ${b.cherche || b.q ? barreRecherche("bq", b.q) : ""}${rayons(ici, gardees().length)}${b.plus || (actif && !b.q) ? filtres : ""}${reprise()}
    ${!enFile() ? "" : `<a class="ligne attend" href="#/importer">${ic("attente", 20)}<span>${T("File d’attente", "Queue", "Warteschlange")}</span><b>${enFile()}</b>${ic("suite", 18)}</a>`}${b.fav || ici === "cuisinees" ? "" : `<div id="suivis" class="reste" data-reste>${lignes(true)}</div>`}<div id="biblio">${corpsBiblio()}</div><div class="pied"></div>${dock("accueil")}`;
}
export const barreRecherche = (id, v = "") => `<form class="recherche" id="f${id}" role="search"><button aria-label="${T("Rechercher", "Search", "Suchen")}">${ic("loupe", 22)}</button><input id="${id}" type="search" value="${esc(v)}" autocomplete="off" enterkeyhint="search" placeholder="${T("Pâtes, saumon…", "Pasta, salmon…", "Nudeln, Lachs…")}" aria-label="${T("Chercher un plat ou des ingrédients", "Search a dish or ingredients", "Gericht oder Zutaten suchen")}"><button type="button" data-a="dicter" data-v="${id}" aria-label="${T("Dicter la recherche", "Voice search", "Suche diktieren")}">${ic("mic", 22)}</button></form>`;
// Tout se lit ici : description, étapes et vidéo. La mettre sur ta table reste un choix. `lu` = ce que la lecture du lien a ajouté.
export function vueIdee(x, { charge, film, lit, lu, erreur }) {
  const d = deja(x), plus = d || lu, plein = (k) => (plus?.[k]?.length ? plus[k] : x[k] || []);
  const r = traduite({ ...x, vo: x.vo || plus?.vo, ...Object.fromEntries(["ingredients", "steps", "servings", "kcal", "proteines", "total", "prep", "cook", "notes"].map((k) => [k, plein(k)])) }), ecran = lecteur(x), src = lienOrigine(x);
  return `${enTete(croix(S.liste, T("Revenir", "Back", "Zurück")), "", `${ecran ? (film ? versPhoto : "") : boutonOrigine(src)}<button class="rond coeur" data-a="coeur" data-v="${esc(x.id)}" aria-pressed="${estAime(x)}" aria-label="${T("Favori", "Favourite", "Favorit")}">${ic("coeur")}</button>`)}
  ${ecran && film ? cadreFilm(x, ecran) : `<div class="scene">${heros(x)}${ecran ? jouer : ""}</div>`}
  <section class="fiche"><h2 class="nom">${esc(r.title)}</h2><p class="src">${ecran && src ? `<a href="${esc(src)}" target="_blank" rel="noreferrer">${esc(libelle(x.source))}</a>` : esc(libelle(x.source))}</p>${choixLangue()}${chiffres(r)}
  ${r.ingredients.length ? `<div class="titre"><h3>${T("Ingrédients", "Ingredients", "Zutaten")}</h3>${Number(r.servings) ? `<span class="pour">${T("Pour", "For", "Für")} ${esc(r.servings)}</span>` : ""}</div><ul class="ing lue">${r.ingredients.map((l) => `<li>${lie(l)}</li>`).join("")}</ul>` : ""}
  ${r.steps.length ? `<div class="titre"><h3>${T("Étapes", "Steps", "Schritte")}</h3></div><ol class="etapes">${r.steps.map((l) => `<li>${lie(l)}</li>`).join("")}</ol>` : ""}
  ${r.steps.length && r.notes && !d ? `<p class="note">${esc(r.notes)}</p>` : ""}${r.texte ? `<p class="note legende">${esc(r.texte)}</p>` : ""}
  ${r.steps.length || d ? "" : `${erreur ? `<p class="alerte" role="status">${esc(message(erreur))}</p>` : ""}<button class="second lire" data-a="etapes" ${lit ? "disabled" : ""}>${ic(lit ? "attente" : "livres", 20)}${lit ? T("Je cherche les étapes dans la vidéo…", "Looking for the steps in the video…", "Ich suche die Schritte im Video…") : erreur ? T("Réessayer", "Try again", "Nochmals versuchen") : r.ingredients.length ? T("Chercher les étapes", "Find the steps", "Schritte suchen") : T("Lire la recette ici", "Read the recipe here", "Rezept hier lesen")}</button>`}</section>
  <div class="barre">${d ? `<a class="go" href="#/${d.steps.length ? "cuisine" : "recette"}/${encodeURIComponent(d.id)}">${d.steps.length ? T("Cuisiner", "Cook", "Kochen") : T("Ouvrir ma recette", "Open my recipe", "Mein Rezept öffnen")}</a>` : `<button class="go" data-a="prendre" ${charge ? "disabled" : ""}>${charge ? T("Lecture de la recette…", "Reading the recipe…", "Rezept wird gelesen…") : T("Mettre sur ma table", "Put on my table", "Auf meinen Tisch")}</button>`}</div>`;
}

// ---------- Modifier ----------
export function vueModifier(r, neuf) {
  const champ = (k, t, x = "") => `<label class="champ">${t}<input name="${k}" value="${esc(k === "source" ? libelle(r[k]) : r[k])}" ${x}></label>`;
  const zone = (k, t, l) => `<label class="champ">${t}<textarea name="${k}" rows="${l}">${esc((k === "equipment" ? r[k].map(libelle) : r[k]).join("\n"))}</textarea></label>`;
  return `${enTete(`<button class="rond" data-a="annuler" aria-label="${T("Annuler", "Cancel", "Abbrechen")}">${ic("x")}</button>`, neuf ? T("Nouvelle recette", "New recipe", "Neues Rezept") : T("Modifier", "Edit", "Bearbeiten"))}
  ${S.saisie && neuf ? `<p class="notice-a haut-n">${ic("crayon", 20)}<span><b>${esc(ilManque(S.saisie.manque.length ? S.saisie.manque : ["un nom"]))}.</b> ${T("Regarde l’original et complète.", "Look at the original and complete it.", "Sieh dir das Original an und ergänze.")}${S.saisie.lien ? ` <a href="${esc(S.saisie.lien)}" target="_blank" rel="noreferrer">${T("Ouvrir l’original", "Open the original", "Original öffnen")}</a>` : ""}</span></p>` : ""}
  <form id="forme"><div class="cadreur" id="cadreur">${assiette({ ...r, combo: null }, "zoom")}</div>
  ${image(r) ? `<p class="aide">${T("Glisse la photo pour centrer l’assiette.", "Drag the photo to centre the plate.", "Zieh das Foto, um den Teller zu zentrieren.")}</p><label class="zoom">${ic("moins", 18)}<input type="range" id="zoom" min="0" max="100" value="${r.cadre ? Math.round((0.5 - r.cadre.r) / 0.42 * 100) : 0}" aria-label="${T("Agrandir la photo", "Zoom in the photo", "Foto vergrößern")}">${ic("plus", 18)}</label>` : ""}
  <div class="deux"><label class="second">${ic("photo", 20)}${T("Photographier", "Take a photo", "Foto machen")}<input type="file" accept="image/*" capture="environment" data-photo></label><label class="second">${T("Choisir une photo", "Choose a photo", "Foto wählen")}<input type="file" accept="image/*" data-photo></label></div>
  ${champ("title", T("Nom du plat", "Dish name", "Name des Gerichts"), 'required maxlength="140"')}<div class="trois">${champ("servings", T("Personnes", "People", "Personen"), 'inputmode="numeric"')}${champ("prep", T("Préparation", "Prep time", "Vorbereitung"), 'placeholder="15 min"')}${champ("cook", T("Cuisson", "Cooking time", "Kochzeit"), 'placeholder="20 min"')}</div>
  ${zone("ingredients", T("Ingrédients, un par ligne", "Ingredients, one per line", "Zutaten, eine pro Zeile"), Math.max(5, r.ingredients.length + 1))}${zone("steps", T("Étapes, une par ligne", "Steps, one per line", "Schritte, einer pro Zeile"), Math.max(5, r.steps.length + 2))}
  <details><summary>${T("Autres détails", "More details", "Weitere Angaben")}</summary><label class="champ">${T("Catégorie", "Category", "Kategorie")}<select name="category">${[...new Set([...categories, r.category].filter(Boolean))].map((c) => `<option value="${esc(c)}" ${r.category === c ? "selected" : ""}>${esc(libelle(c))}</option>`).join("")}</select></label>
  ${champ("source", T("Créateur ou source", "Creator or source", "Creator oder Quelle"))}${champ("url", T("Lien d’origine", "Original link", "Originallink"), 'type="url"')}${champ("video", T("Lien de la vidéo", "Video link", "Video-Link"), 'type="url"')}${zone("equipment", T("Matériel, un par ligne", "Equipment, one per line", "Geräte, eines pro Zeile"), 2)}<label class="champ">${T("Mes notes", "My notes", "Meine Notizen")}<textarea name="notes" rows="3">${esc(r.notes)}</textarea></label></details></form>
  <div class="barre"><button class="go" data-a="enregistrer">${neuf ? motGarder() : T("Enregistrer", "Save", "Speichern")}</button></div>`;
}

// ---------- Réglages ----------
// Chaque langue garde son propre nom : on retrouve la sienne même si l'écran est dans une autre.
const choixInterface = () => `<div class="langues interface" role="group" aria-label="${T("Langue de l’application", "App language", "Sprache der App")}">${Object.entries(LANGUES_UI).map(([k, n]) => `<button data-a="interface" data-v="${k}" lang="${k}" aria-pressed="${k === langueUI()}">${n}</button>`).join("")}</div>`;
export function vueReglages(attente) {
  return `${enTete(croix(S.liste, T("Revenir", "Back", "Zurück")), T("Réglages", "Settings", "Einstellungen"))}<section class="fiche"><div class="titre"><h3>${T("Langue", "Language", "Sprache")}</h3></div>${choixInterface()}<p class="aide">${T("Écrans, boutons et messages. Tes recettes ne changent pas.", "Screens, buttons and messages. Your recipes do not change.", "Bildschirme, Knöpfe und Meldungen. Deine Rezepte ändern sich nicht.")}</p><div class="titre"><h3>${T("Langue des recettes", "Recipe language", "Sprache der Rezepte")}</h3></div>${choixLangue()}${listeCreateurs()}<div class="titre"><h3>${T("Partage en famille", "Family sharing", "Mit der Familie teilen")}</h3></div>
  ${blocFamille()}
  <div class="titre"><h3>Muse</h3></div><a class="ligne" href="#/muse">${ic("suite", 20)}<span>${esc(etatTexte())}</span></a>
  <div class="titre"><h3>${T("Copie de sécurité", "Backup", "Sicherung")}</h3></div><p class="ligne">${carnet.length} ${carnet.length > 1 ? T("recettes sur ce téléphone.", "recipes on this phone.", "Rezepte auf diesem Handy.") : T("recette sur ce téléphone.", "recipe on this phone.", "Rezept auf diesem Handy.")}</p>
  <div class="deux"><button class="second" data-a="exporter">${T("Exporter", "Export", "Exportieren")}</button><label class="second">${T("Restaurer", "Restore", "Wiederherstellen")}<input type="file" id="restaurer" accept=".json,application/json"></label></div>
  ${attente ? `<p class="alerte">${T(`Remplacer tes ${carnet.length} recettes par les ${attente.length} de ce fichier ?`, `Replace your ${carnet.length} recipes with the ${attente.length} from this file?`, `Deine ${carnet.length} Rezepte durch die ${attente.length} aus dieser Datei ersetzen?`)}</p><div class="deux"><button class="second" data-a="nonrestaurer">${T("Annuler", "Cancel", "Abbrechen")}</button><button class="go" data-a="ouirestaurer">${T("Remplacer", "Replace", "Ersetzen")}</button></div>` : ""}
  <a class="ligne" href="../../">${ic("retour", 20)}<span>${T("Tableau de bord familial", "Family dashboard", "Familien-Dashboard")}</span></a>
  <p class="notice-a">${ic("livre", 20)}<span><b>${T("Version d’essai.", "Trial version.", "Testversion.")}</b> ${T("Ton vrai carnet : ce que tu modifies ou supprimes ici l’est aussi dans l’app actuelle.", "Your real recipe book: what you change or delete here also changes in the current app.", "Dein echtes Rezeptbuch: Was du hier änderst oder löschst, ändert sich auch in der aktuellen App.")}</span></p></section>`;
}
