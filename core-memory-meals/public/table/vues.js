// Les écrans : ma table, la fiche, la cuisine, découvrir, bibliothèque, modifier, réglages.
import { $, esc, ic, S, carnet, surTable, aimes, trouver, assiette, photo, image, imageEtape, lienSur, famille, doublon, enTete, croix, dock, famillelien, importerlien, reglageslien, large, lie, lecteur, boutonOrigine, fois } from "./noyau.js";
import { lecture } from "./lectures.js";
import { minutes, dureeCourte, scaled, normalize, minuteur, chrono, ingredientsDe, manque, blank } from "./recette.js";
import { categories } from "./nuage.js";
import { createurs, nouveautes, deja, listeCreateurs } from "./createurs.js";
import { titre, titreVu, traduite, choixLangue } from "./langue.js";
import { lignes } from "./suivi.js";
import { nomCol, collections } from "./collections.js";
import { enFile } from "./importer.js";
import { extrait, vueExtrait, etatExtrait } from "./extraits.js";
import { etapesCombo, ingredientsCombo, platDe } from "./combo.js";
import { etatTexte } from "./muse.js";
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
    const min = minutes(r), temps = dureeCourte(min), t = titre(r) || "Sans titre";
    const rang = choix ? choix.indexOf(r.id) : -1, prise = !choix ? "" : (rang >= 0 ? " pris" : "") + (r.steps.length && !r.combo ? "" : " non");
    plats += `<a class="plat${prise}" style="${st}" href="${lien(r, i)}" data-plat="${esc(r.id)}" ${choix ? `data-a="choisir" data-v="${esc(r.id)}" role="checkbox" aria-checked="${rang >= 0}"` : ""} aria-label="${esc(t)}${temps ? ", " + temps : ""}${r.favorite ? ", favori" : ""}">${assiette(r)}${rang >= 0 ? `<i class="num">${rang + 1}</i>` : ""}</a>`;
    // Le + de chaque recette, sur le bord de l'assiette tourné vers le milieu de l'écran.
    if (rang < 0 && plusUn && mixable(r)) { const c = d / 2 * 0.707, g = x > large() / 2 ? -1 : 1; plats += `<button class="cumul" style="left:${(x + g * c - 24).toFixed(1)}px;top:${(y - c - 24).toFixed(1)}px" data-a="${choix ? "choisir" : "cumuler"}" data-v="${esc(r.id)}" aria-label="Ajouter ${esc(t)} à un mélange"><i>${ic("plus", 20)}</i></button>`; }
    const taille = (pd > 150 ? 15 : 14) * Math.min(k, 1.15), ray = d / 2 + taille + 2 * k, max = ray * arc - (temps ? 58 : 0);
    const debut = mir ? 100 - po : po;
    noms += `<path id="n${i}" d="M${(x - ray).toFixed(1)} ${y.toFixed(1)}A${ray.toFixed(1)} ${ray.toFixed(1)} 0 0 0 ${(x + ray).toFixed(1)} ${y.toFixed(1)}"/><text font-size="${taille}"><textPath href="#n${i}" startOffset="${debut}%">${r.favorite ? '<tspan class="or">♥ </tspan>' : ""}${esc(couper(t, max, `600 ${taille}px Figtree`))}${temps ? `<tspan class="or" dx="7">${temps}</tspan>` : ""}</textPath></text>`;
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
  const combo = `<button class="rond plusse" data-a="plustable" aria-label="Ajouter à ma table">${ic("plus", 26)}</button>`;
  return `${S.chercher ? recherche : enTete(famillelien, "", importerlien + `<button class="rond" data-a="chercher" aria-label="Chercher">${ic("loupe")}</button>` + reglageslien) + `<div class="tete"><h1>Ma table</h1><span>${la.length ? `<button class="texte" data-a="toutoter">Tout effacer</button>` : ""}${combo}</span></div>`}
    ${la.length && !S.chercher ? `<p class="astuce">+ : mixer. Appui long : modifier ou retirer.</p>` : ""}<div id="table">${corpsTable()}</div><p class="pied"><a href="#/reglages">Réglages du carnet</a></p>${dock("table")}`;
}

// ---------- La fiche ----------
export const chiffres = (r) => {
  const l = [[dureeCourte(minutes(r)).replace(/ min$/, ""), minutes(r) && minutes(r) < 60 ? "min" : "", minutes(r)], [r.kcal, "kcal", r.kcal], [r.proteines, "g protéines", r.proteines]].filter((x) => x[2]);
  return l.length ? `<p class="nums">${l.map(([v, u]) => `<b>${esc(v)}<i>${u}</i></b>`).join("")}</p>` : "";
};
const origine = (r) => { const t = String(r.source || "").split(/\s+sur Instagram|[:"«]/)[0].trim(); return t.length > 46 ? t.slice(0, 44) + "…" : t; };
// L’assiette reste sur Ma table ; ailleurs, la fiche s’ouvre sur la photo en grand.
const heros = (r) => `<div class="heros">${photo(r)}</div>`;
const cadreFilm = (r, src) => `<iframe class="film" src="${esc(src)}" title="Vidéo : ${esc(r.title)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
const jouer = `<button class="jouer" data-a="film" aria-label="Lire la vidéo">${ic("lecture", 34)}</button>`;
const versPhoto = `<button class="rond" data-a="film" aria-label="Revenir à la photo">${ic("photo", 22)}</button>`;
const lienOrigine = (r) => lienSur(r.url) || lienSur(r.video);
const tableOuPas = (r) => `<button class="second pose" data-a="poser" data-v="${esc(r.id)}" aria-pressed="${!r.horsTable}">${ic(r.horsTable ? "assiette" : "moins", 20)}${r.horsTable ? "Mettre sur ma table" : "Retirer de ma table"}</button>`;
const motGarder = () => (S.origine === "importer" ? "Garder la recette" : "Mettre sur ma table");
// La photo suit le texte d’origine de l’étape : elle reste la bonne dans toutes les langues.
const etapesFiche = (r, o) => `<ol class="etapes">${r.steps.map((l, i) => { const src = o.steps.length === r.steps.length ? imageEtape(o, o.steps[i]) : ""; return `<li${src ? ' class="vu"' : ""}><p>${lie(l)}</p>${src ? `<img src="${esc(src)}" alt="" loading="lazy" decoding="async">` : ""}</li>`; }).join("") || "<li>À compléter</li>"}</ol>`;
export function vueFiche(r, { portions, coches, neuf, film: ouvert }) {
  const jumelle = neuf && doublon(r), o = r; r = traduite(r);
  const src = lienOrigine(r), base = Number(r.servings), v = lienSur(r.video), film = r.videoDirect || /\.(?:mp4|webm|m4v)(?:$|[?#])/i.test(v), trou = manque(r), lu = film ? "" : lecteur(r);
  return `${enTete(neuf ? `<button class="rond" data-a="jeter" aria-label="Ne pas garder">${ic("x")}</button>` : croix(S.liste, "Revenir"), neuf ? "À garder ?" : "", `${lu ? (ouvert ? versPhoto : "") : boutonOrigine(src)}${neuf ? "" : `<button class="rond coeur" data-a="aimer" aria-pressed="${!!r.favorite}" aria-label="Favori">${ic("coeur")}</button>`}`)}
  ${lu && ouvert ? cadreFilm(r, lu) : `<div class="scene">${neuf || S.liste === "#/" ? `<div class="grande">${assiette(r, "zoom")}</div>` : heros(r)}${lu ? jouer : ""}</div>`}
  <section class="fiche"><h2 class="nom">${esc(r.title || "Sans titre")}</h2>${r.source ? `<p class="src">${lu && src ? `<a href="${esc(src)}" target="_blank" rel="noreferrer">${esc(origine(r))}</a>` : esc(origine(r))}</p>` : ""}${r.combo ? "" : choixLangue()}${chiffres(r)}${!neuf && fois(r.id) ? `<p class="dejafait">${ic("ok", 18)}Cuisinée ${fois(r.id)} fois</p>` : ""}
  ${neuf ? "" : `<div class="deux gere">${tableOuPas(r)}<a class="second" href="#/modifier/${encodeURIComponent(r.id)}">${ic("crayon", 20)}Modifier</a><button class="second danger" data-a="supprimer" data-v="${esc(r.id)}">${ic("corbeille", 20)}Supprimer</button></div>`}${!neuf || S.origine === "importer" ? `<button class="ligne vers" data-a="colfiche" data-v="${neuf ? "" : esc(r.id)}">${ic("dossier", 20)}<span>Collection</span><b>${esc(nomCol(r.collection) || "Aucune")}</b>${ic("bas", 16)}</button>` : ""}
  ${jumelle ? `<p class="alerte">Déjà dans ta Bibliothèque : « ${esc(jumelle.title)} ».</p>` : ""}${trou.length ? `<p class="alerte">Il manque ${esc(trou.join(" et "))}.</p>` : ""}${!neuf && !r.steps.length && lecture(r).erreur ? `<p class="alerte" role="status">${esc(lecture(r).erreur)}</p>` : ""}
  ${v && !lu ? (film ? `<video controls playsinline preload="none" src="${esc(v)}" ${image(r) ? `poster="${esc(image(r))}"` : ""}></video>` : `<a class="ligne" href="${esc(v)}" target="_blank" rel="noreferrer">${ic("video", 20)}Voir la vidéo</a>`) : ""}
  <div class="titre"><h3>Ingrédients</h3>${base ? `<span class="parts"><button data-a="moins" aria-label="Une portion de moins" ${portions <= 1 ? "disabled" : ""}>${ic("moins", 18)}</button><b aria-live="polite">${portions} pers.</b><button data-a="plus" aria-label="Une portion de plus">${ic("plus", 18)}</button></span>` : ""}</div>
  ${r.combo ? ingredientsCombo(r, portions, coches) : `<ul class="ing">${r.ingredients.map((l, i) => `<li><label><input type="checkbox" data-coche="${i}" ${coches.has(i) ? "checked" : ""}><span>${lie(scaled(l, base, portions))}</span></label></li>`).join("") || "<li>À compléter</li>"}</ul>`}
  <div class="titre"><h3>Étapes</h3></div>${r.combo ? etapesCombo(r) : etapesFiche(r, o)}
  ${r.notes ? `<p class="note">${esc(r.notes)}</p>` : ""}</section>
  <div class="barre">${neuf ? `<button class="second" data-a="corriger">Corriger</button><button class="go" data-a="garder">${motGarder()}</button>` : r.steps.length ? `<a class="go" href="#/cuisine/${encodeURIComponent(r.id)}">Cuisiner</a>` : lienOrigine(r) ? `<a class="second" href="#/modifier/${encodeURIComponent(r.id)}">Écrire</a><button class="go" data-a="completer" ${lecture(r).lit ? "disabled" : ""}>${lecture(r).lit ? "Je lis la vidéo…" : "Trouver les étapes"}</button>` : `<a class="go" href="#/modifier/${encodeURIComponent(r.id)}">Compléter la recette</a>`}</div>`;
}

// ---------- En cuisine : une action par écran, l'assiette tourne ----------
export function vueCuisine(r, e, { portions, temps }) {
  const x = extrait(r, e), film = x?.src && x.p; // l'extrait du Reel, si le geste de cette étape y est montré
  r = traduite(r);
  const n = r.steps.length, etape = r.steps[e], base = Number(r.servings), k = large() / 390, L = large(), s = minuteur(etape), t = temps.get(e);
  const D = 572 * k, ray = D / 2 + 20 * k, pas = Math.min(8.5, 62 / Math.max(1, n - 1)), src = lienOrigine(r), plat = platDe(r, e), combo = r.id === "combo";
  let pts = "";
  for (let i = 0; i < n; i++) { const a = ((i - e) * pas - 90) * Math.PI / 180; pts += `<circle cx="${(L / 2 + ray * Math.cos(a)).toFixed(1)}" cy="${(ray + 14 + ray * Math.sin(a)).toFixed(1)}" r="${i === e ? 10 : 5.5}" class="${i < e ? "fait" : i === e ? "la" : ""}"/>`; }
  const autres = [...temps].filter(([i, x]) => i !== e && !x.fini);
  const long = etape.length > 110 ? "long" : etape.length > 70 ? "moyen" : "";
  return `${enTete(boutonOrigine(src) || "<span></span>", `${e + 1} sur ${n}`, croix(combo ? "#/combo" : "#/recette/" + encodeURIComponent(r.id), "Annuler et revenir à la recette"))}
  ${film ? vueExtrait(x) : ""}<div class="pas${film ? " dessous" : ""}" id="pas">${plat ? `<b class="quel">${esc(plat.nom)}</b>` : ""}<h2 class="${long}">${lie(etape)}</h2>${ingredientsDe(etape, plat ? plat.ingredients : r.ingredients).map((l) => `<p>${lie(scaled(l, base, portions))}</p>`).join("")}
  ${autres.map(([i, x]) => `<button class="ailleurs" data-a="versetape" data-v="${i}">${ic("attente", 18)}${esc(platDe(r, i)?.nom || `Étape ${i + 1}`)} : <b data-t="${i}">${chrono(Math.max(0, x.reste))}</b></button>`).join("")}${etatExtrait(x)}</div>
  ${film ? "" : `<div class="plateau" style="--d:${D.toFixed(0)}px"><svg width="${L}" height="${(ray + 30).toFixed(0)}" aria-hidden="true">${pts}</svg><div class="tourne" style="--a:${-20 - e * 24}deg">${assiette(plat ? plat.r : r)}</div></div>`}
  <div class="barre cuis"><button class="rond plein" data-a="avant" aria-label="Étape précédente" ${e ? "" : "disabled"}>${ic("retour", 26)}</button>
  ${s || t ? `<button class="go" data-a="minuteur" id="mn">${boutonTemps(t, s)}</button>${e === n - 1 ? `<button class="second fini" data-a="fini">Terminé</button>` : `<button class="rond plein" data-a="apres" aria-label="Étape suivante">${ic("suite", 26)}</button>`}`
      : `${e === n - 1 ? `<button class="go" data-a="fini">${ic("ok", 22)}Terminé</button>` : `<button class="go" data-a="apres">Suivant</button>`}`}</div>`;
}
export const boutonTemps = (t, s) => (!t ? `${ic("lecture", 18)}Lancer ${chrono(s)}` : t.fini ? `${ic("ok", 20)}C’est prêt` : `${ic(t.marche ? "pause" : "lecture", 18)}<span class="tab">${chrono(Math.max(0, t.reste))}</span>`);

// ---------- Les cartes : de grandes photos, un cœur, deux lignes de texte ----------
export const qui = (r) => origine(r).replace(/^Instagram\s*·\s*/, "").replace(/\s+·\s+[^·]*$/, "");
export const estAime = (r) => !!(trouver(r.id) || deja(r))?.favorite || aimes.some((x) => x.id === r.id);
const fait = (r) => fois((trouver(r.id) || deja(r))?.id);
// `une` : une grande photo toutes les 5 recettes. `h` = hauteur / largeur des autres.
export function cartes(items, { lien, une = false, h = 1.2, nom = true }) {
  return `<div class="cartes">${items.map((r, i) => {
    const g = une && i % 5 === 0, t = titre(r) || "Sans titre", temps = dureeCourte(minutes(r)), q = nom ? qui(r) : "", on = estAime(r);
    return `<article class="carte${g ? " grand" : ""}"><a href="${lien(r)}" data-plat="${esc(r.id)}">${photo(r, g ? 0.72 : h)}<b>${esc(t)}</b>${q || temps ? `<span class="sous-t">${esc(q)}${temps ? `<i>${temps}</i>` : ""}</span>` : ""}</a><button class="aime" data-a="coeur" data-v="${esc(r.id)}" aria-pressed="${on}" aria-label="Favori : ${esc(t)}">${ic("coeur", 24)}</button>${fait(r) ? `<i class="faite" role="img" aria-label="Déjà cuisinée">${ic("ok", 16)}</i>` : ""}</article>`;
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
S.b = { q: "", cherche: false, fav: false, fait: "", ouvert: "", col: "", cat: "", qui: "", temps: "", app: "" };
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
const passe = (r, sauf = "") => { const b = S.b, q = normalize(b.q.trim()); return (!b.fav || estAime(r)) && (!b.fait || !!fait(r) === (b.fait === "oui")) && Object.entries(FACETTES).every(([k, [, f]]) => k === sauf || !b[k] || f(r).includes(b[k])) && (!q || normalize([r.title, titreVu(r), r.category, r.source, ...r.ingredients].join(" ")).includes(q)); };
export function corpsBiblio() {
  const l = gardees().filter((r) => passe(r)), b = S.b, filtre = b.q || b.fait || Object.keys(FACETTES).some((k) => b[k]);
  if (l.length) return cartes(l, { lien: versFiche, h: 1 });
  return `<div class="rien">${ic(b.fav ? "coeur" : "livres", 40)}<p>${b.fav && !gardees().some(estAime) ? "Aucun favori. Touche le cœur d’une recette." : b.fait === "oui" && !gardees().some(fait) ? "Rien de cuisiné encore. Touche « Terminé » à la dernière étape." : filtre ? "Aucune recette trouvée." : "Colle le lien d’une recette : elle arrive ici."}</p>${filtre ? `<button class="texte" data-a="btout">Tout revoir</button>` : b.fav ? "" : `<button class="go" data-a="versimporter">${ic("lien", 20)}Coller un lien</button>`}</div>`;
}
export function vueBiblio() {
  const b = S.b, tout = gardees().filter((r) => !b.fav || estAime(r));
  // On ne propose que des choix qui donnent au moins une recette.
  const choix = (k) => { const n = new Map(); for (const r of tout.filter((r) => passe(r, k))) for (const v of FACETTES[k][1](r)) n.set(v, (n.get(v) || 0) + 1); if (b[k] && !n.has(b[k])) n.set(b[k], 0); return [...n].sort(k === "temps" ? (x, y) => x[1] - y[1] : (x, y) => y[1] - x[1]); };
  const filtres = tout.length ? `<div class="onglets" data-rang="b">${[["oui", "Cuisinées"], ["non", "À essayer"]].map(([v, t]) => `<button data-a="bfait" data-v="${v}" aria-pressed="${b.fait === v}">${t}</button>`).join("")}${Object.entries(FACETTES).filter(([k]) => k === "col" || b[k] || choix(k).length).map(([k, [t]]) => `<button data-a="bouvre" data-v="${k}" aria-expanded="${b.ouvert === k}" aria-pressed="${!!b[k]}">${esc(b[k] || t)}<svg class="ic chev" width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button>`).join("")}</div>
    ${b.ouvert ? `<div class="choix" data-rang="c">${choix(b.ouvert).map(([v, n]) => `<button data-a="bchoix" data-v="${esc(v)}" aria-pressed="${b[b.ouvert] === v}">${esc(v)}<i>${n}</i></button>`).join("")}${b.ouvert === "col" ? `<button class="gerer" data-a="colgerer">${collections().length ? ic("crayon", 16) + "Gérer" : ic("plus", 16) + "Créer"}</button>` : ""}</div>` : ""}` : "";
  return `${b.cherche ? champ("bq", b.q, "Plat ou ingrédient", "bchercher") : enTete(famillelien, "", importerlien + `<button class="rond" data-a="bchercher" aria-label="Chercher">${ic("loupe")}</button>` + reglageslien) + `<h1>${b.fav ? "Favoris" : "Bibliothèque"}</h1>`}
    ${filtres}${b.fav || !enFile() ? "" : `<a class="ligne attend" href="#/importer">${ic("attente", 20)}<span>File d’attente</span><b>${enFile()}</b>${ic("suite", 18)}</a>`}${b.fav ? "" : `<div id="suivis" class="reste" data-reste>${lignes(true)}</div>`}<div id="biblio">${corpsBiblio()}</div><div class="pied"></div>${dock(b.fav ? "favoris" : "bibliotheque")}`;
}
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
  return `${enTete(croix(S.liste, "Revenir"), "Réglages")}<section class="fiche">${listeCreateurs()}<div class="titre"><h3>Partage en famille</h3></div>
  <p class="ligne">${ic(e === "partage" ? "ok" : "attente", 20)}${e === "partage" ? "Carnet commun à jour. Tes favoris restent à toi." : e === "attente" ? "Pas encore envoyé. L’app réessaie au retour du réseau." : "Pas connecté sur ce téléphone."}</p>
  ${e === "local" ? `<a class="second" href="../../">Me connecter sur le Dashboard</a>` : ""}
  <div class="titre"><h3>Muse</h3></div><a class="ligne" href="#/muse">${ic("suite", 20)}<span>${esc(etatTexte())}</span></a>
  <div class="titre"><h3>Copie de sécurité</h3></div><p class="ligne">${carnet.length} recette${carnet.length > 1 ? "s" : ""} sur ce téléphone.</p>
  <div class="deux"><button class="second" data-a="exporter">Exporter</button><label class="second">Restaurer<input type="file" id="restaurer" accept=".json,application/json"></label></div>
  ${attente ? `<p class="alerte">Remplacer tes ${carnet.length} recettes par les ${attente.length} de ce fichier ?</p><div class="deux"><button class="second" data-a="nonrestaurer">Annuler</button><button class="go" data-a="ouirestaurer">Remplacer</button></div>` : ""}
  <div class="titre"><h3>Améliorer cette app</h3></div></section>`;
}
