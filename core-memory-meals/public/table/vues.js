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
import { T } from "./textes.js";
import { rond, aSaPhoto } from "./assiettes.js";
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
    if (vide) { plats += `<a class="plat vide" style="${st}" href="#/bibliotheque" data-a="plustable" aria-label="Choisir dans ta Bibliothèque">${ic("plus", 26)}</a>`; continue; }
    const min = minutes(r), temps = dureeCourte(min), t = titre(r) || "Sans titre", ecrit = pd > 150 ? temps : "";
    const rang = choix ? choix.indexOf(r.id) : -1, prise = !choix ? "" : (rang >= 0 ? " pris" : "") + (r.steps.length && !r.combo ? "" : " non");
    plats += `<a class="plat${prise}" style="${st}" href="${lien(r, i)}" data-plat="${esc(r.id)}" ${choix ? `data-a="choisir" data-v="${esc(r.id)}" role="checkbox" aria-checked="${rang >= 0}"` : ""} aria-label="${esc(t)}${temps ? ", " + temps : ""}${r.favorite ? ", favori" : ""}">${assiette(r)}${rang >= 0 ? `<i class="num">${rang + 1}</i>` : ""}</a>`;
    // Le + de chaque recette, sur le bord de l'assiette tourné vers le milieu de l'écran.
    if (rang < 0 && plusUn && mixable(r)) { const c = d / 2 * 0.707, g = x > large() / 2 ? -1 : 1; plats += `<button class="cumul" style="left:${(x + g * c - 24).toFixed(1)}px;top:${(y - c - 24).toFixed(1)}px" data-a="${choix ? "choisir" : "cumuler"}" data-v="${esc(r.id)}" aria-label="Ajouter ${esc(t)} à un mélange"><i>${ic("plus", 20)}</i></button>`; }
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
    (!q || normalize([r.title, titreVu(r), r.category, r.source, ...r.ingredients].join(" ")).includes(q)));
}
export function corpsTable() {
  const l = filtrer(), filtre = S.q || S.cat || S.fav || S.appareil;
  if (!l.length && filtre) return `<div class="rien"><p>Aucune recette trouvée.</p><button class="texte" data-a="toutvoir">Tout revoir</button></div>`;
  if (!l.length) return `<div class="rien depart"><a class="plat vide" href="#/bibliotheque" data-a="plustable" aria-label="Choisir dans ta Bibliothèque">${ic("plus", 40)}</a><h2>Ta table est vide</h2><p>Touche + pour choisir dans ta Bibliothèque.</p></div>`;
  return table(l, { lien: (r) => "#/recette/" + encodeURIComponent(r.id), fin: !filtre && !S.choix, choix: S.choix });
}
export function vueTable() {
  const la = surTable(), cats = categories.filter((c) => la.some((r) => (r.category || "Plat principal") === c)), app = [...new Set(la.flatMap((r) => r.equipment))];
  const onglet = (a, v, t, on) => `<button data-a="${a}" data-v="${esc(v)}" aria-pressed="${on}">${esc(t)}</button>`;
  const recherche = S.chercher ? `<div class="cherche"><label>${ic("loupe", 20)}<input id="q" type="search" value="${esc(S.q)}" placeholder="Plat ou ingrédient" aria-label="Chercher un plat ou un ingrédient" enterkeyhint="search"></label><button class="rond" data-a="chercher" aria-label="Fermer la recherche">${ic("x")}</button></div>
    <div class="onglets">${onglet("tout", "", "Tout", !S.fav && !S.cat && !S.appareil)}${onglet("fav", "", "Favoris", S.fav)}${cats.map((c) => onglet("cat", c, c, S.cat === c)).join("")}${app.map((c) => onglet("app", c, c, S.appareil === c)).join("")}</div>` : "";
  if (S.choix) {
    const n = S.choix.length;
    return `${enTete(`<button class="rond" data-a="fincombo" aria-label="Annuler le combo">${ic("x")}</button>`)}<h1>Choisis tes plats</h1><p class="astuce">2 pour mixer, jusqu’à 4 pour cuisiner ensemble.</p>
    <div id="table">${corpsTable()}</div><p class="pied"></p><div class="barre">${n === 2 ? `<button class="second" data-a="mixerchoix">${ic("combo", 22)}Mixer</button>` : ""}<button class="go" data-a="regrouper" ${n < 2 ? "disabled" : ""}>${n < 2 ? (n ? "Touche un autre +" : "Touche 2 plats") : ic("couverts", 22) + (n === 2 ? "Cuisiner les 2" : `Cuisiner les ${n} ensemble`)}</button></div>`;
  }
  const combo = `<button class="rond" data-a="chercher" aria-label="Chercher">${ic("loupe")}</button><button class="rond plusse" data-a="plustable" aria-label="Ajouter à ma table">${ic("plus", 26)}</button>`;
  return `${S.chercher ? recherche : `${titreEcran("Ma table", combo)}${rayons("")}`}
    ${la.length && !S.chercher ? `<p class="astuce">+ : mixer. Appui long : modifier ou retirer.</p>` : ""}<div id="table">${corpsTable()}</div>${la.length ? `<p class="centre"><button class="texte" data-a="toutoter">Tout effacer</button></p>` : ""}<div class="pied"></div>${dock("")}`;
}

// ---------- La fiche ----------
export const chiffres = (r) => {
  const l = [[dureeCourte(minutes(r)).replace(/ min$/, ""), minutes(r) && minutes(r) < 60 ? "min" : "", minutes(r)], [r.kcal, "kcal", r.kcal], [r.proteines, "g protéines", r.proteines]].filter((x) => x[2]);
  return l.length ? `<p class="nums">${l.map(([v, u]) => `<b>${esc(v)}<i>${u}</i></b>`).join("")}</p>` : "";
};
export const origine = (r) => { const t = String(r.source || "").split(/\s+sur Instagram|[:"«]/)[0].trim(); return t.length > 46 ? t.slice(0, 44) + "…" : t; };
// ---------- Les cartes : de grandes photos, un cœur, deux lignes de texte ----------
export const qui = (r) => origine(r).replace(/^Instagram\s*·\s*/, "").replace(/\s+·\s+[^·]*$/, "");
export const estAime = (r) => !!(trouver(r.id) || deja(r))?.favorite || aimes.some((x) => x.id === r.id);
const fait = (r) => { const id = (trouver(r.id) || deja(r))?.id; return fois(id) || aSaPhoto(id); }; // terminée, ou photographiée par toi
// `une` : une grande photo toutes les 5 recettes. `h` = hauteur / largeur des autres.
export function cartes(items, { lien, une = false, h = 1.2, nom = true, assiettes = false }) {
  return `<div class="cartes${assiettes ? " rondes" : ""}">${items.map((r, i) => {
    const g = une && i % 5 === 0, t = titre(r) || "Sans titre", temps = dureeCourte(minutes(r)), q = nom ? qui(r) : "", on = estAime(r);
    return `<article class="carte${g ? " grand" : ""}"><a href="${lien(r)}" data-plat="${esc(r.id)}">${assiettes ? rond(r) : photo(r, g ? 0.72 : h)}<b>${esc(t)}</b>${assiettes ? fois(r.id) ? `<small>${fois(r.id)} ${T("fois", "×", "×")}</small>` : "" : q || temps ? `<span class="sous-t">${q ? `<span>${esc(q)}</span>` : ""}${temps ? `<i>${temps}</i>` : ""}</span>` : ""}</a>${assiettes ? "</article>" : `<button class="aime" data-a="coeur" data-v="${esc(r.id)}" aria-pressed="${on}" aria-label="Favori : ${esc(t)}">${ic("coeur", 24)}</button>${trouver(r.id) && aRevoir(r) ? `<i class="photos-m" role="img" aria-label="${photosEtapes(r).bonnes} étapes sur ${r.steps.length} ont leur photo">${ic("photo", 18)}${photosEtapes(r).bonnes}/${r.steps.length}</i>` : ""}${fait(r) ? `<i class="faite" role="img" aria-label="Déjà cuisinée">${ic("ok", 16)}</i>` : ""}</article>`}`;
  }).join("")}</div>`;
}
const versFiche = (r) => { const d = trouver(r.id) || deja(r); return d ? "#/recette/" + encodeURIComponent(d.id) : "#/idee/" + encodeURIComponent(r.id); };
const champ = (id, v, t, a) => `<div class="cherche"><label>${ic("loupe", 20)}<input id="${id}" type="search" value="${esc(v)}" placeholder="${t}" aria-label="${t}" enterkeyhint="search"></label><button class="rond" data-a="${a}" aria-label="Fermer la recherche">${ic("x")}</button></div>`;

// ---------- Découvrir, loupe ouverte : chercher chez les créateurs, puis dans leurs sites ----------
export function corpsDecouvrir() {
  const q = normalize(S.dq.trim()), l = [...(S.trouve && q ? S.trouve : []), ...nouveautes()];
  const vus = l.filter((x, i, t) => t.findIndex((y) => y.url === x.url) === i && (!q || S.trouve?.includes(x) || normalize([x.title, titreVu(x), x.source].join(" ")).includes(q)));
  if (vus.length) return cartes(vus.slice(0, 60), { lien: versFiche, une: true });
  return `<div class="rien"><p>${createurs().length ? "Aucune recette trouvée." : "Ajoute un créateur pour voir ses recettes."}</p></div>`;
}
export function vueDecouvrir() {
  const c = createurs(), sites = c.some((x) => x.site);
  return `${champ("dq", S.dq, "Quel plat ?", "dchercher")}
    <div id="idees">${corpsDecouvrir()}</div>${sites ? `<p class="pied court"><button class="texte" data-a="chezeux">Chercher aussi dans leurs sites</button></p>` : ""}
    ${c.length ? "" : `<div class="ailes"><button class="ligne" data-a="ajouterlien" data-v="createur">${ic("toque", 20)}Ajouter ton créateur préféré</button></div>`}<div class="pied"></div>${dock("decouvrir")}`;
}

// ---------- Bibliothèque : tout ce que tu as gardé ou aimé. Favoris : la même page, cœurs seulement ----------
S.b = { q: "", cherche: false, fav: false, fait: "", photos: false, ouvert: "", col: "", cat: "", qui: "", temps: "", app: "" };
// Une recette aimée reçue d'un autre téléphone n'a pas sa photo : on reprend celle de son créateur.
const aimees = () => aimes.filter((x) => !deja(x)).map((x) => ({ ...blank(), ...x, photo: image(x) ? x.photo : createurs().find((c) => c.id === x.createur)?.recettes.find((r) => x.id === x.createur + "~" + r.id)?.photo || "" }));
export const gardees = () => [...carnet.map((r) => [r.cree || 0, r]), ...aimees().map((r) => [r.aime || 0, r])].sort((a, b) => b[0] - a[0]).map((x) => x[1]);
// Le + de Ma table : toute la Bibliothèque, à poser ou retirer d'un appui.
export function choixTable(q = "") {
  const n = normalize(q.trim()), l = gardees().filter((r) => !n || normalize([r.title, titreVu(r), r.source, ...r.ingredients].join(" ")).includes(n));
  if (!l.length) return `<p class="aide">${n ? "Aucune recette trouvée." : "Ta Bibliothèque est vide. Ajoute une recette avec un lien."}</p>`;
  return `<div class="grille-mx">${l.map((r) => { const d = trouver(r.id), on = !!d && !d.horsTable; return `<button data-a="${d ? "poser" : "poseraimee"}" data-v="${esc(r.id)}" aria-pressed="${on}"><span class="plato">${assiette(r)}</span><i class="su">${ic("ok", 18)}</i><b>${esc(titre(r) || "Sans titre")}</b></button>`; }).join("")}</div>`;
}
export const voletTable = () => `<div class="vtete"><h2>Ta Bibliothèque</h2><button class="rond" data-a="fermer" aria-label="Fermer">${ic("x")}</button></div>
  ${gardees().length > 9 ? `<label class="champ"><input id="tq" type="search" autocomplete="off" enterkeyhint="search" placeholder="Chercher un plat" aria-label="Chercher un plat"></label>` : ""}<div class="vscroll" id="tliste">${choixTable()}</div>
  <div class="choix-v"><button data-a="versimporter">${ic("lien", 24)}Ajouter avec un lien</button>${carnet.length > 1 ? `<button data-a="mixer">${ic("combo", 24)}Mixer deux recettes</button><button data-a="combo">${ic("couverts", 24)}Cuisiner plusieurs plats</button>` : ""}</div>`;
const FACETTES = {
  col: ["Collection", (r) => [nomCol(r.collection)].filter(Boolean)],
  cat: ["Plat", (r) => (r.ingredients.length ? [r.category || "Plat principal"] : [])],
  qui: ["Créateur", (r) => [qui(r)].filter(Boolean)],
  temps: ["Temps", (r) => { const m = minutes(r); return m ? [15, 30, 60].filter((x) => m <= x).map((x) => (x === 60 ? "1 h ou moins" : x + " min ou moins")) : []; }],
  app: ["Matériel", (r) => r.equipment],
};
// « pâtes, saumon » : chaque mot doit être quelque part dans la recette.
const contient = (q, l) => { if (!q) return true; const t = normalize(l.join(" ")); return q.split(/[\s,;]+/).every((m) => t.includes(m)); };
export const aRevoir = (r) => { const p = photosEtapes(r); return p.total > 0 && p.bonnes < p.total; }; // il manque une photo différente à une étape
const passe = (r, sauf = "") => { const b = S.b, q = normalize(b.q.trim()); return (!b.fav || estAime(r)) && (!b.fait || !!fait(r) === (b.fait === "oui")) && (!b.photos || aRevoir(r)) && Object.entries(FACETTES).every(([k, [, f]]) => k === sauf || !b[k] || f(r).includes(b[k])) && contient(q, [r.title, titreVu(r), r.category, r.source, ...r.ingredients]); };
export function corpsBiblio() {
  const l = gardees().filter((r) => passe(r)), b = S.b, filtre = b.q || b.fait || b.photos || Object.keys(FACETTES).some((k) => b[k]);
  const o = { lien: versFiche, assiettes: true };
  l.sort((x, y) => aSaPhoto(trouver(y.id)?.id) - aSaPhoto(trouver(x.id)?.id)); // tes plats servis d'abord
  if (l.length) return cartes(l, o);
  return `<div class="rien">${ic(b.fav ? "coeur" : "livres", 40)}<p>${b.fav && !gardees().some(estAime) ? "Aucun favori. Touche le cœur d’une recette." : b.fait === "oui" && !gardees().some(fait) ? "Rien de cuisiné encore. Touche « Terminé » à la dernière étape." : filtre ? "Aucune recette trouvée." : "Colle le lien d’une recette : elle arrive ici."}</p>${filtre ? `<button class="texte" data-a="btout">Tout revoir</button>` : b.fav ? "" : `<button class="go" data-a="versimporter">${ic("lien", 20)}Coller un lien</button>`}</div>`;
}
export function vueBiblio() {
  const b = S.b, tout = gardees().filter((r) => !b.fav || estAime(r));
  // On ne propose que des choix qui donnent au moins une recette.
  const choix = (k) => { const n = new Map(); for (const r of tout.filter((r) => passe(r, k))) for (const v of FACETTES[k][1](r)) n.set(v, (n.get(v) || 0) + 1); if (b[k] && !n.has(b[k])) n.set(b[k], 0); return [...n].sort(k === "temps" ? (x, y) => x[1] - y[1] : (x, y) => y[1] - x[1]); };
  const revoir = tout.filter(aRevoir).length;
  const filtres = tout.length ? `<div class="onglets" data-rang="b"><button data-a="bfait" data-v="non" aria-pressed="${b.fait === "non"}">${T("À essayer", "To try", "Probieren")}</button>${Object.entries(FACETTES).filter(([k]) => k === "col" || b[k] || choix(k).length).map(([k, [t]]) => `<button data-a="bouvre" data-v="${k}" aria-expanded="${b.ouvert === k}" aria-pressed="${!!b[k]}">${esc(b[k] || t)}<svg class="ic chev" width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button>`).join("")}${revoir ? `<button data-a="bphotos" aria-pressed="${b.photos}">${ic("photo", 18)}${T("Photos à compléter", "Photos missing", "Fotos fehlen")} · ${revoir}</button>` : ""}</div>
    ${b.ouvert ? `<div class="choix" data-rang="c">${choix(b.ouvert).map(([v, n]) => `<button data-a="bchoix" data-v="${esc(v)}" aria-pressed="${b[b.ouvert] === v}">${esc(v)}<i>${n}</i></button>`).join("")}${b.ouvert === "col" ? `<button class="gerer" data-a="colgerer">${collections().length ? ic("crayon", 16) + "Gérer" : ic("plus", 16) + "Créer"}</button>` : ""}</div>` : ""}` : "";
  const ici = b.fav ? "favoris" : b.vue === "cuisinees" ? "cuisinees" : "accueil", actif = b.q || b.ouvert || b.photos || b.fait === "non" || Object.keys(FACETTES).some((k) => b[k]);
  const outil = (a, i, t, on) => `<button class="rond" data-a="${a}" aria-label="${t}" aria-pressed="${!!on}">${ic(i, 24)}</button>`;
  return `${titreEcran(T("Ma cuisine", "My kitchen", "Meine Küche"), outil("bloupe", "loupe", T("Chercher", "Search", "Suchen"), b.cherche || b.q) + outil("bplus", "filtre", T("Filtrer", "Filter", "Filtern"), b.plus || actif))}
    ${b.cherche || b.q ? barreRecherche("bq", b.q) : ""}${rayons(ici, gardees().length)}${b.plus || (actif && !b.q) ? filtres : ""}${reprise()}
    ${!enFile() ? "" : `<a class="ligne attend" href="#/importer">${ic("attente", 20)}<span>File d’attente</span><b>${enFile()}</b>${ic("suite", 18)}</a>`}${b.fav || ici === "cuisinees" ? "" : `<div id="suivis" class="reste" data-reste>${lignes(true)}</div>`}<div id="biblio">${corpsBiblio()}</div><div class="pied"></div>${dock("accueil")}`;
}
export const barreRecherche = (id, v = "") => `<form class="recherche" id="f${id}" role="search"><button aria-label="${T("Rechercher", "Search", "Suchen")}">${ic("loupe", 22)}</button><input id="${id}" type="search" value="${esc(v)}" autocomplete="off" enterkeyhint="search" placeholder="${T("Pâtes, saumon…", "Pasta, salmon…", "Nudeln, Lachs…")}" aria-label="${T("Chercher un plat ou des ingrédients", "Search a dish or ingredients", "Gericht oder Zutaten suchen")}"><button type="button" data-a="dicter" data-v="${id}" aria-label="${T("Dicter la recherche", "Voice search", "Suche diktieren")}">${ic("mic", 22)}</button></form>`;
// Tout se lit ici : description, étapes et vidéo. La mettre sur ta table reste un choix. `lu` = ce que la lecture du lien a ajouté.
export function vueIdee(x, { charge, film, lit, lu, erreur }) {
  const d = deja(x), plus = d || lu, plein = (k) => (plus?.[k]?.length ? plus[k] : x[k] || []);
  const r = traduite({ ...x, vo: x.vo || plus?.vo, ...Object.fromEntries(["ingredients", "steps", "servings", "kcal", "proteines", "total", "prep", "cook", "notes"].map((k) => [k, plein(k)])) }), ecran = lecteur(x), src = lienOrigine(x);
  return `${enTete(croix(S.liste, "Revenir"), "", `${ecran ? (film ? versPhoto : "") : boutonOrigine(src)}<button class="rond coeur" data-a="coeur" data-v="${esc(x.id)}" aria-pressed="${estAime(x)}" aria-label="Favori">${ic("coeur")}</button>`)}
  ${ecran && film ? cadreFilm(x, ecran) : `<div class="scene">${heros(x)}${ecran ? jouer : ""}</div>`}
  <section class="fiche"><h2 class="nom">${esc(r.title)}</h2><p class="src">${ecran && src ? `<a href="${esc(src)}" target="_blank" rel="noreferrer">${esc(x.source)}</a>` : esc(x.source)}</p>${choixLangue()}${chiffres(r)}
  ${r.ingredients.length ? `<div class="titre"><h3>Ingrédients</h3>${Number(r.servings) ? `<span class="pour">Pour ${esc(r.servings)}</span>` : ""}</div><ul class="ing lue">${r.ingredients.map((l) => `<li>${lie(l)}</li>`).join("")}</ul>` : ""}
  ${r.steps.length ? `<div class="titre"><h3>Étapes</h3></div><ol class="etapes">${r.steps.map((l) => `<li>${lie(l)}</li>`).join("")}</ol>` : ""}
  ${r.steps.length && r.notes && !d ? `<p class="note">${esc(r.notes)}</p>` : ""}${r.texte ? `<p class="note legende">${esc(r.texte)}</p>` : ""}
  ${r.steps.length || d ? "" : `${erreur ? `<p class="alerte" role="status">${esc(erreur)}</p>` : ""}<button class="second lire" data-a="etapes" ${lit ? "disabled" : ""}>${ic(lit ? "attente" : "livres", 20)}${lit ? "Je cherche les étapes dans la vidéo…" : erreur ? "Réessayer" : r.ingredients.length ? "Chercher les étapes" : "Lire la recette ici"}</button>`}</section>
  <div class="barre">${d ? `<a class="go" href="#/${d.steps.length ? "cuisine" : "recette"}/${encodeURIComponent(d.id)}">${d.steps.length ? "Cuisiner" : "Ouvrir ma recette"}</a>` : `<button class="go" data-a="prendre" ${charge ? "disabled" : ""}>${charge ? "Lecture de la recette…" : "Mettre sur ma table"}</button>`}</div>`;
}

// ---------- Modifier ----------
export function vueModifier(r, neuf) {
  const champ = (k, t, x = "") => `<label class="champ">${t}<input name="${k}" value="${esc(r[k])}" ${x}></label>`;
  const zone = (k, t, l) => `<label class="champ">${t}<textarea name="${k}" rows="${l}">${esc(r[k].join("\n"))}</textarea></label>`;
  return `${enTete(`<button class="rond" data-a="annuler" aria-label="Annuler">${ic("x")}</button>`, neuf ? "Nouvelle recette" : "Modifier")}
  ${S.saisie && neuf ? `<p class="notice-a haut-n">${ic("crayon", 20)}<span><b>Il manque ${esc(S.saisie.manque.join(" et ") || "un nom")}.</b> Regarde l’original et complète.${S.saisie.lien ? ` <a href="${esc(S.saisie.lien)}" target="_blank" rel="noreferrer">Ouvrir l’original</a>` : ""}</span></p>` : ""}
  <form id="forme"><div class="cadreur" id="cadreur">${assiette({ ...r, combo: null }, "zoom")}</div>
  ${image(r) ? `<p class="aide">Glisse la photo pour centrer l’assiette.</p><label class="zoom">${ic("moins", 18)}<input type="range" id="zoom" min="0" max="100" value="${r.cadre ? Math.round((0.5 - r.cadre.r) / 0.42 * 100) : 0}" aria-label="Agrandir la photo">${ic("plus", 18)}</label>` : ""}
  <div class="deux"><label class="second">${ic("photo", 20)}Photographier<input type="file" accept="image/*" capture="environment" data-photo></label><label class="second">Choisir une photo<input type="file" accept="image/*" data-photo></label></div>
  ${champ("title", "Nom du plat", 'required maxlength="140"')}<div class="trois">${champ("servings", "Personnes", 'inputmode="numeric"')}${champ("prep", "Préparation", 'placeholder="15 min"')}${champ("cook", "Cuisson", 'placeholder="20 min"')}</div>
  ${zone("ingredients", "Ingrédients, un par ligne", Math.max(5, r.ingredients.length + 1))}${zone("steps", "Étapes, une par ligne", Math.max(5, r.steps.length + 2))}
  <details><summary>Autres détails</summary><label class="champ">Catégorie<select name="category">${[...new Set([...categories, r.category].filter(Boolean))].map((c) => `<option ${r.category === c ? "selected" : ""}>${esc(c)}</option>`).join("")}</select></label>
  ${champ("source", "Créateur ou source")}${champ("url", "Lien d’origine", 'type="url"')}${champ("video", "Lien de la vidéo", 'type="url"')}${zone("equipment", "Matériel, un par ligne", 2)}<label class="champ">Mes notes<textarea name="notes" rows="3">${esc(r.notes)}</textarea></label></details></form>
  <div class="barre"><button class="go" data-a="enregistrer">${neuf ? motGarder() : "Enregistrer"}</button></div>`;
}

// ---------- Réglages ----------
export function vueReglages(attente) {
  const e = famille.etat;
  return `${enTete(croix(S.liste, "Revenir"), "Réglages")}<section class="fiche"><div class="titre"><h3>${T("Langue", "Language", "Sprache")}</h3></div>${choixLangue()}<p class="aide">Recettes, accueil, fiche et cuisine. Les autres écrans restent en français.</p>${listeCreateurs()}<div class="titre"><h3>Partage en famille</h3></div>
  <p class="ligne">${ic(e === "partage" ? "ok" : "attente", 20)}${e === "partage" ? "Carnet commun à jour. Tes favoris restent à toi." : e === "attente" ? "Pas encore envoyé. L’app réessaie au retour du réseau." : "Pas connecté sur ce téléphone."}</p>
  ${e === "local" ? `<a class="second" href="../../">Me connecter sur le Dashboard</a>` : ""}
  <div class="titre"><h3>Muse</h3></div><a class="ligne" href="#/muse">${ic("suite", 20)}<span>${esc(etatTexte())}</span></a>
  <div class="titre"><h3>Copie de sécurité</h3></div><p class="ligne">${carnet.length} recette${carnet.length > 1 ? "s" : ""} sur ce téléphone.</p>
  <div class="deux"><button class="second" data-a="exporter">Exporter</button><label class="second">Restaurer<input type="file" id="restaurer" accept=".json,application/json"></label></div>
  ${attente ? `<p class="alerte">Remplacer tes ${carnet.length} recettes par les ${attente.length} de ce fichier ?</p><div class="deux"><button class="second" data-a="nonrestaurer">Annuler</button><button class="go" data-a="ouirestaurer">Remplacer</button></div>` : ""}
  <a class="ligne" href="../../">${ic("retour", 20)}<span>Dashboard famille</span></a>
  <div class="titre"><h3>Améliorer cette app</h3></div></section>`;
}
