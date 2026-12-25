// Les écrans : ma table, la fiche, la cuisine, découvrir, modifier, réglages.
import { $, esc, ic, S, carnet, trouver, assiette, image, lienSur, famille, doublon, enTete, croix, dock, famillelien, large } from "./noyau.js";
import { minutes, dureeCourte, scaled, normalize, minuteur, chrono, ingredientsDe, manque } from "./recette.js";
import { categories } from "./nuage.js";
import { createurs, nouveautes, deja } from "./createurs.js";
import { etatTexte } from "./muse.js";
export { enTete, croix };

// « 10 min » ne se coupe jamais en fin de ligne.
const lie = (s) => esc(s).replace(/(\d) (?=(?:min|h|s|g|kg|ml|cl|dl|l|cs|cc|cm|°C|kcal|pers)\b)/g, "$1\u00a0");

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
export function table(items, { lien, fin = "" }) {
  const k = large() / 390, n = items.length + (fin ? 1 : 0);
  // La grande assiette du service va à une recette qui a une photo.
  items = [...items];
  for (let i = 0; i < items.length; i += 6) if (!image(items[i])) { const j = items.findIndex((r, x) => x > i && x < i + 6 && image(r)); if (j > 0) [items[i], items[j]] = [items[j], items[i]]; }
  let plats = "", noms = "", bas = 0;
  for (let i = 0; i < n; i++) {
    const bloc = Math.floor(i / 6), mir = bloc % 2, [px, py, pd, a, po, arc] = PLACES[i % 6], r = items[i];
    const vide = !r, d = (vide ? 112 : pd) * k, x = (mir ? 390 - px : px) * k, y = (py + bloc * PAS) * k + 6;
    bas = Math.max(bas, y + d / 2 + 34 * k);
    const st = `left:${(x - d / 2).toFixed(1)}px;top:${(y - d / 2).toFixed(1)}px;width:${d.toFixed(1)}px;height:${d.toFixed(1)}px;--a:${mir ? -a : a}deg;--i:${i % 6}`;
    if (vide) { plats += `<a class="plat vide" style="${st}" href="#/parler" data-a="parler" aria-label="Créer une recette en parlant">${ic("plus", 26)}</a>`; continue; }
    const min = minutes(r), temps = dureeCourte(min), t = r.title || "Sans titre";
    plats += `<a class="plat" style="${st}" href="${lien(r, i)}" data-plat="${esc(r.id)}" aria-label="${esc(t)}${temps ? ", " + temps : ""}${r.favorite ? ", favori" : ""}">${assiette(r)}</a>`;
    const taille = (pd > 150 ? 15 : 14) * Math.min(k, 1.15), ray = d / 2 + taille + 2 * k, max = ray * arc - (temps ? 58 : 0);
    const debut = mir ? 100 - po : po;
    noms += `<path id="n${i}" d="M${(x - ray).toFixed(1)} ${y.toFixed(1)}A${ray.toFixed(1)} ${ray.toFixed(1)} 0 0 0 ${(x + ray).toFixed(1)} ${y.toFixed(1)}"/><text font-size="${taille}"><textPath href="#n${i}" startOffset="${debut}%">${r.favorite ? '<tspan class="or">♥ </tspan>' : ""}${esc(couper(t, max, `600 ${taille}px Figtree`))}${temps ? `<tspan class="or" dx="7">${temps}</tspan>` : ""}</textPath></text>`;
  }
  return `<div class="table" style="height:${bas.toFixed(0)}px">${plats}<svg class="noms" width="${large()}" height="${bas.toFixed(0)}" aria-hidden="true">${noms}</svg></div>`;
}
export function filtrer() {
  const q = normalize(S.q.trim());
  return carnet.filter((r) => (!S.fav || r.favorite) && (!S.cat || (r.category || "Plat principal") === S.cat) && (!S.appareil || r.equipment.includes(S.appareil)) &&
    (!q || normalize([r.title, r.category, r.source, ...r.ingredients].join(" ")).includes(q)));
}
export function corpsTable() {
  const l = filtrer(), filtre = S.q || S.cat || S.fav || S.appareil;
  if (!l.length && filtre) return `<div class="rien"><p>Aucune recette trouvée.</p><button class="texte" data-a="toutvoir">Tout revoir</button></div>`;
  if (!l.length) return `<div class="rien depart"><a class="plat vide" href="#/parler" data-a="parler" aria-label="Créer une recette en parlant">${ic("plus", 40)}</a><h2>Ta table est vide</h2><p>Raconte une recette, colle un lien ou pioche dans Découvrir.</p></div>`;
  return table(l, { lien: (r) => "#/recette/" + encodeURIComponent(r.id), fin: !filtre });
}
export function vueTable() {
  const cats = categories.filter((c) => carnet.some((r) => (r.category || "Plat principal") === c)), app = [...new Set(carnet.flatMap((r) => r.equipment))];
  const onglet = (a, v, t, on) => `<button data-a="${a}" data-v="${esc(v)}" aria-pressed="${on}">${esc(t)}</button>`;
  const recherche = S.chercher ? `<div class="cherche"><label>${ic("loupe", 20)}<input id="q" type="search" value="${esc(S.q)}" placeholder="Plat ou ingrédient" aria-label="Chercher un plat ou un ingrédient" enterkeyhint="search"></label><button class="rond" data-a="chercher" aria-label="Fermer la recherche">${ic("x")}</button></div>
    <div class="onglets">${onglet("tout", "", "Tout", !S.fav && !S.cat && !S.appareil)}${onglet("fav", "", "Favoris", S.fav)}${cats.map((c) => onglet("cat", c, c, S.cat === c)).join("")}${app.map((c) => onglet("app", c, c, S.appareil === c)).join("")}</div>` : "";
  return `${S.chercher ? recherche : enTete(famillelien, "", `<button class="rond" data-a="chercher" aria-label="Chercher">${ic("loupe")}</button>`) + "<h1>Ma table</h1>"}
    <div id="table">${corpsTable()}</div><p class="pied"><a href="#/reglages">Réglages du carnet</a></p>${dock("table")}`;
}

// ---------- La fiche ----------
export const chiffres = (r) => {
  const l = [[dureeCourte(minutes(r)).replace(/ min$/, ""), minutes(r) && minutes(r) < 60 ? "min" : "", minutes(r)], [r.kcal, "kcal", r.kcal], [r.proteines, "g protéines", r.proteines]].filter((x) => x[2]);
  return l.length ? `<p class="nums">${l.map(([v, u]) => `<b>${esc(v)}<i>${u}</i></b>`).join("")}</p>` : "";
};
const origine = (r) => { const t = String(r.source || "").split(/\s+sur Instagram|[:"«]/)[0].trim(); return t.length > 46 ? t.slice(0, 44) + "…" : t; };
const lienOrigine = (r) => lienSur(r.url) || lienSur(r.video);
export function vueFiche(r, { portions, coches, neuf }) {
  const src = lienOrigine(r), base = Number(r.servings), v = lienSur(r.video), film = r.videoDirect || /\.(?:mp4|webm|m4v)(?:$|[?#])/i.test(v), trou = manque(r), jumelle = neuf && doublon(r);
  return `${enTete(neuf ? `<button class="rond" data-a="jeter" aria-label="Ne pas garder">${ic("x")}</button>` : croix("#/", "Revenir à la table"), neuf ? "À garder ?" : "", `${src ? `<a class="rond" href="${esc(src)}" target="_blank" rel="noreferrer" aria-label="Ouvrir l’original">${ic("sortie", 20)}</a>` : ""}${neuf ? "" : `<button class="rond coeur" data-a="aimer" aria-pressed="${!!r.favorite}" aria-label="Favori">${ic("coeur")}</button>`}`)}
  <div class="grande">${assiette(r, "zoom")}</div>
  <section class="fiche"><h2 class="nom">${esc(r.title || "Sans titre")}</h2>${r.source ? `<p class="src">${esc(origine(r))}</p>` : ""}${chiffres(r)}
  ${jumelle ? `<p class="alerte">Déjà sur ta table : « ${esc(jumelle.title)} ».</p>` : ""}${trou.length ? `<p class="alerte">Il manque ${esc(trou.join(" et "))}.</p>` : ""}
  ${v ? (film ? `<video controls playsinline preload="none" src="${esc(v)}" ${image(r) ? `poster="${esc(image(r))}"` : ""}></video>` : `<a class="ligne" href="${esc(v)}" target="_blank" rel="noreferrer">${ic("video", 20)}Voir la vidéo</a>`) : ""}
  <div class="titre"><h3>Ingrédients</h3>${base ? `<span class="parts"><button data-a="moins" aria-label="Une portion de moins" ${portions <= 1 ? "disabled" : ""}>${ic("moins", 18)}</button><b aria-live="polite">${portions} pers.</b><button data-a="plus" aria-label="Une portion de plus">${ic("plus", 18)}</button></span>` : ""}</div>
  <ul class="ing">${r.ingredients.map((l, i) => `<li><label><input type="checkbox" data-coche="${i}" ${coches.has(i) ? "checked" : ""}><span>${lie(scaled(l, base, portions))}</span></label></li>`).join("") || "<li>À compléter</li>"}</ul>
  <div class="titre"><h3>Étapes</h3></div><ol class="etapes">${r.steps.map((l) => `<li>${lie(l)}</li>`).join("") || "<li>À compléter</li>"}</ol>
  ${r.notes ? `<p class="note">${esc(r.notes)}</p>` : ""}
  ${neuf ? "" : `<div class="actes"><a href="#/modifier/${encodeURIComponent(r.id)}">${ic("crayon", 18)}Modifier</a><button data-a="supprimer">${ic("corbeille", 18)}Supprimer</button></div>`}</section>
  <div class="barre">${neuf ? `<button class="second" data-a="corriger">Corriger</button><button class="go" data-a="garder">Mettre sur ma table</button>` : r.steps.length ? `<a class="go" href="#/cuisine/${encodeURIComponent(r.id)}">Cuisiner</a>` : `<a class="go" href="#/modifier/${encodeURIComponent(r.id)}">Compléter la recette</a>`}</div>`;
}

// ---------- En cuisine : une action par écran, l'assiette tourne ----------
export function vueCuisine(r, e, { portions, temps }) {
  const n = r.steps.length, etape = r.steps[e], base = Number(r.servings), k = large() / 390, L = large(), s = minuteur(etape), t = temps.get(e);
  const D = 572 * k, ray = D / 2 + 20 * k, pas = Math.min(8.5, 62 / Math.max(1, n - 1)), src = lienOrigine(r);
  let pts = "";
  for (let i = 0; i < n; i++) { const a = ((i - e) * pas - 90) * Math.PI / 180; pts += `<circle cx="${(L / 2 + ray * Math.cos(a)).toFixed(1)}" cy="${(ray + 14 + ray * Math.sin(a)).toFixed(1)}" r="${i === e ? 10 : 5.5}" class="${i < e ? "fait" : i === e ? "la" : ""}"/>`; }
  const autres = [...temps].filter(([i, x]) => i !== e && !x.fini);
  const long = etape.length > 110 ? "long" : etape.length > 70 ? "moyen" : "";
  return `${enTete(croix("#/recette/" + encodeURIComponent(r.id), "Quitter la cuisine"), `${e + 1} sur ${n}`, src ? `<a class="rond" href="${esc(src)}" target="_blank" rel="noreferrer" aria-label="Ouvrir l’original">${ic("sortie", 20)}</a>` : "")}
  <div class="pas" id="pas"><h2 class="${long}">${lie(etape)}</h2>${ingredientsDe(etape, r.ingredients).map((l) => `<p>${lie(scaled(l, base, portions))}</p>`).join("")}
  ${autres.map(([i, x]) => `<button class="ailleurs" data-a="versetape" data-v="${i}">${ic("attente", 18)}Étape ${i + 1} : <b data-t="${i}">${chrono(Math.max(0, x.reste))}</b></button>`).join("")}</div>
  <div class="plateau" style="--d:${D.toFixed(0)}px"><svg width="${L}" height="${(ray + 30).toFixed(0)}" aria-hidden="true">${pts}</svg><div class="tourne" style="--a:${-20 - e * 24}deg">${assiette(r)}</div></div>
  <div class="barre cuis"><button class="rond plein" data-a="avant" aria-label="Étape précédente" ${e ? "" : "disabled"}>${ic("retour", 26)}</button>
  ${s || t ? `<button class="go" data-a="minuteur" id="mn">${boutonTemps(t, s)}</button><button class="rond plein" data-a="apres" aria-label="${e === n - 1 ? "Terminer" : "Étape suivante"}">${ic(e === n - 1 ? "ok" : "suite", 26)}</button>`
      : `<button class="go" data-a="apres">${e === n - 1 ? "Bon appétit" : "Suivant"}</button>`}</div>`;
}
export const boutonTemps = (t, s) => (!t ? `${ic("lecture", 18)}Lancer ${chrono(s)}` : t.fini ? `${ic("ok", 20)}C’est prêt` : `${ic(t.marche ? "pause" : "lecture", 18)}<span class="tab">${chrono(Math.max(0, t.reste))}</span>`);

// ---------- Découvrir : de vraies recettes, chez leur créateur ----------
const MAISON = "maison";
export function corpsDecouvrir(idees) {
  const q = normalize(S.dq.trim()), f = S.chez;
  let l = S.trouve && q ? [...S.trouve] : [];
  l = [...l, ...(f === MAISON ? [] : nouveautes(f)), ...(f && f !== MAISON ? [] : idees)].filter((x, i, t) => !deja(x) && t.findIndex((y) => y.url === x.url) === i && (!q || S.trouve?.includes(x) || normalize(x.title + " " + x.source).includes(q)));
  if (l.length) return table(l.slice(0, 42), { lien: (r) => "#/idee/" + encodeURIComponent(r.id) });
  return `<div class="rien"><p>${q ? "Aucune recette trouvée." : "Tu as déjà tout mis sur ta table."}</p></div>`;
}
export function vueDecouvrir(idees) {
  const c = createurs(), sites = c.some((x) => x.site), o = (v, t) => `<button data-a="chez" data-v="${esc(v)}" aria-pressed="${S.chez === v}">${esc(t)}</button>`;
  return `${S.dcherche ? `<div class="cherche"><label>${ic("loupe", 20)}<input id="dq" type="search" value="${esc(S.dq)}" placeholder="Quel plat ?" aria-label="Chercher un plat" enterkeyhint="search"></label><button class="rond" data-a="dchercher" aria-label="Fermer la recherche">${ic("x")}</button></div>`
    : enTete(famillelien, "", `<button class="rond" data-a="dchercher" aria-label="Chercher un plat">${ic("loupe")}</button>`) + "<h1>Découvrir</h1>"}
    ${c.length ? `<div class="onglets">${o("", "Tout")}${c.map((x) => o(x.id, x.nom)).join("")}${o(MAISON, "Migusto et FOOBY")}</div>` : ""}
    <div id="idees">${corpsDecouvrir(idees)}</div>${S.dcherche && sites ? `<p class="pied court"><button class="texte" data-a="chezeux">Chercher aussi dans leurs sites</button></p>` : ""}
    <div class="ailes">${c.length ? "" : `<a class="ligne" href="#/createurs">${ic("toque", 20)}Ajouter ton créateur préféré</a>`}<a class="ligne" href="https://migusto.migros.ch/fr/apercu-des-recettes/simplevitepret" target="_blank" rel="noreferrer">${ic("sortie", 18)}Plus chez Migusto</a><a class="ligne" href="https://fooby.ch/fr/recettes/bowls.html" target="_blank" rel="noreferrer">${ic("sortie", 18)}Plus de bowls chez FOOBY</a></div>${dock("decouvrir")}`;
}
export function vueIdee(r, charge, retour = "#/decouvrir") {
  return `${enTete(croix(retour, "Revenir"), "", `<a class="rond" href="${esc(r.url)}" target="_blank" rel="noreferrer" aria-label="Ouvrir l’original">${ic("sortie", 20)}</a>`)}
  <div class="grande">${assiette(r, "zoom")}</div><section class="fiche"><h2 class="nom">${esc(r.title)}</h2><p class="src">${esc(r.source)}</p>${chiffres(r)}</section>
  <div class="barre">${r.insta ? `<a class="second" href="${esc(r.url)}" target="_blank" rel="noreferrer">${ic("lecture", 16)}Vidéo</a>` : ""}<button class="go" data-a="prendre" ${charge ? "disabled" : ""}>${charge ? "Lecture de la recette…" : "Mettre sur ma table"}</button></div>`;
}

// ---------- Modifier ----------
export function vueModifier(r, neuf) {
  const champ = (k, t, x = "") => `<label class="champ">${t}<input name="${k}" value="${esc(r[k])}" ${x}></label>`;
  const zone = (k, t, l) => `<label class="champ">${t}<textarea name="${k}" rows="${l}">${esc(r[k].join("\n"))}</textarea></label>`;
  return `${enTete(`<button class="rond" data-a="annuler" aria-label="Annuler">${ic("x")}</button>`, neuf ? "Nouvelle recette" : "Modifier")}
  <form id="forme"><div class="cadreur" id="cadreur">${assiette(r, "zoom")}</div>
  ${image(r) ? `<p class="aide">Glisse la photo pour centrer l’assiette.</p><label class="zoom">${ic("moins", 18)}<input type="range" id="zoom" min="0" max="100" value="${r.cadre ? Math.round((0.5 - r.cadre.r) / 0.42 * 100) : 0}" aria-label="Agrandir la photo">${ic("plus", 18)}</label>` : ""}
  <div class="deux"><label class="second">${ic("photo", 20)}Photographier<input type="file" accept="image/*" capture="environment" data-photo></label><label class="second">Choisir une photo<input type="file" accept="image/*" data-photo></label></div>
  ${champ("title", "Nom du plat", 'required maxlength="140"')}<div class="trois">${champ("servings", "Personnes", 'inputmode="numeric"')}${champ("prep", "Préparation", 'placeholder="15 min"')}${champ("cook", "Cuisson", 'placeholder="20 min"')}</div>
  ${zone("ingredients", "Ingrédients, un par ligne", Math.max(5, r.ingredients.length + 1))}${zone("steps", "Étapes, une par ligne", Math.max(5, r.steps.length + 2))}
  <details><summary>Autres détails</summary><label class="champ">Catégorie<select name="category">${[...new Set([...categories, r.category].filter(Boolean))].map((c) => `<option ${r.category === c ? "selected" : ""}>${esc(c)}</option>`).join("")}</select></label>
  ${champ("source", "Créateur ou source")}${champ("url", "Lien d’origine", 'type="url"')}${champ("video", "Lien de la vidéo", 'type="url"')}${zone("equipment", "Matériel, un par ligne", 2)}<label class="champ">Mes notes<textarea name="notes" rows="3">${esc(r.notes)}</textarea></label></details></form>
  <div class="barre"><button class="go" data-a="enregistrer">${neuf ? "Mettre sur ma table" : "Enregistrer"}</button></div>`;
}

// ---------- Réglages ----------
export function vueReglages(attente) {
  const e = famille.etat;
  return `${enTete(croix("#/", "Revenir à la table"), "Réglages")}<section class="fiche"><div class="titre"><h3>Partage en famille</h3></div>
  <p class="ligne">${ic(e === "partage" ? "ok" : "attente", 20)}${e === "partage" ? "Carnet commun à jour. Tes favoris restent à toi." : e === "attente" ? "Pas encore envoyé. L’app réessaie au retour du réseau." : "Pas connecté sur ce téléphone."}</p>
  ${e === "local" ? `<a class="second" href="../../">Me connecter sur le Dashboard</a>` : ""}
  <div class="titre"><h3>Muse</h3></div><a class="ligne" href="#/muse">${ic("suite", 20)}<span>${esc(etatTexte())}</span></a>
  <div class="titre"><h3>Copie de sécurité</h3></div><p class="ligne">${carnet.length} recette${carnet.length > 1 ? "s" : ""} sur ce téléphone.</p>
  <div class="deux"><button class="second" data-a="exporter">Exporter</button><label class="second">Restaurer<input type="file" id="restaurer" accept=".json,application/json"></label></div>
  ${attente ? `<p class="alerte">Remplacer tes ${carnet.length} recettes par les ${attente.length} de ce fichier ?</p><div class="deux"><button class="second" data-a="nonrestaurer">Annuler</button><button class="go" data-a="ouirestaurer">Remplacer</button></div>` : ""}
  <div class="titre"><h3>Améliorer cette app</h3></div></section>`;
}
