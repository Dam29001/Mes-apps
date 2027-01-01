// La fiche d'une recette, et la recette « à garder » après un import.
import { esc, ic, S, assiette, photo, image, imageEtape, lienSur, doublon, enTete, hautA8, lie, lecteur, boutonOrigine, fois, photosEtapes } from "./noyau.js";
import { lecture } from "./lectures.js";
import { scaled, manque, partager } from "./recette.js";
import { traduite, choixLangue } from "./langue.js";
import { nomCol } from "./collections.js";
import { etapesCombo, ingredientsCombo } from "./combo.js";
import { chiffres, origine } from "./vues.js";
import { perso } from "./perso.js";
import { C } from "./cuisson.js";
import { mesPhotos, rond, aSaPhoto } from "./assiettes.js";
import { visuel } from "./visuels.js";
import { T, ilManque, message } from "./textes.js";
import { manquants, enReserve } from "./reserves.js";

export const heros = (r) => !image(r) && aSaPhoto(r.id) ? `<div class="scene-p">${rond(r)}</div>` : `<div class="heros">${photo(r, 0.72)}</div>`;
export const cadreFilm = (r, src) => `<iframe class="film" src="${esc(src)}" title="${T("Vidéo", "Video", "Video")} : ${esc(r.title)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
export const jouer = `<button class="jouer" data-a="film" aria-label="${T("Lire la vidéo", "Play the video", "Video abspielen")}">${ic("lecture", 30)}</button>`;
export const versPhoto = `<button class="rond" data-a="film" aria-label="${T("Revenir à la photo", "Back to the photo", "Zurück zum Foto")}">${ic("photo", 22)}</button>`;
export const lienOrigine = (r) => lienSur(r.url) || lienSur(r.video);
export const motGarder = () => (S.origine === "importer" ? T("Garder la recette", "Keep the recipe", "Rezept behalten") : T("Mettre sur ma table", "Put on my table", "Auf meinen Tisch"));
const hote = (u) => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch { return ""; } };
const FILM = /(?:^|\.)(?:instagram\.com|youtube\.com|youtu\.be|tiktok\.com)$/i;
// La recette écrite et la vidéo du créateur, chacune à un appui.
export function sources(r) {
  const u = lienSur(r.url), v = lienSur(r.video) || (u && FILM.test(hote(u)) ? u : ""), ecrite = u && u !== v ? u : "";
  const lien = (h, i, t) => `<a href="${esc(h)}" target="_blank" rel="noreferrer">${ic(i, 20)}${esc(t)}</a>`;
  return ecrite || v ? `<p class="sources">${ecrite ? lien(ecrite, "sortie", `${T("Recette écrite", "Written recipe", "Rezept")} · ${hote(ecrite)}`) : ""}${v ? lien(v, "video", T("Vidéo originale", "Original video", "Originalvideo")) : ""}</p>` : "";
}
// La quantité à droite. Aucun mot n'est perdu : une ligne ambiguë reste entière.
export const ligneIng = (l, base, portions) => { const { q, nom } = partager(scaled(l, base, portions)); return `<span class="nom-i">${lie(nom)}</span>${q ? `<strong>${lie(q)}</strong>` : ""}`; };
// Dit franchement ce qui manque : une photo différente à chaque étape.
export function motPhotosEtapes(r) {
  const p = photosEtapes(r); if (!p.total || p.bonnes === p.total) return "";
  const l = [...p.vides, ...p.repetees].sort((a, b) => a - b).map((e) => e + 1);
  const quoi = l.length === p.total ? T("toutes les étapes", "all steps", "alle Schritte") : `${T(l.length > 1 ? "étapes" : "étape", l.length > 1 ? "steps" : "step", l.length > 1 ? "Schritte" : "Schritt")} ${l.join(", ")}`, rep = !p.repetees.length ? "" : p.vides.length ? ` (${T("photo répétée", "repeated photo", "Foto doppelt")} : ${p.repetees.map((e) => e + 1).join(", ")})` : ` (${T("photo répétée", "repeated photo", "Foto doppelt")})`;
  return `<p class="notice-a">${ic("photo", 20)}<span><b>${T("Photos à compléter", "Photos missing", "Fotos fehlen")} · ${p.bonnes} / ${p.total}</b><br>${quoi[0].toUpperCase() + quoi.slice(1)}${rep}.</span></p>`;
}
// La photo suit le texte d'origine de l'étape : elle reste la bonne dans toutes les langues.
const etapes = (r, o) => { const rep = new Set(photosEtapes(o).repetees); return `<ol class="etapes a8">${r.steps.map((l, i) => { const src = o.steps.length === r.steps.length && !rep.has(i) ? imageEtape(o, o.steps[i]) : ""; return `<li class="vu"><p>${lie(l)}</p>${src ? `<img src="${esc(src)}" alt="${T("Photo de l’étape", "Photo of step", "Foto zu Schritt")} ${i + 1}" loading="lazy" decoding="async">` : `<span class="vide-p" role="img" aria-label="${T("Photo à compléter", "Photo missing", "Foto fehlt")}">${ic("photo", 24)} ${T("À compléter", "Missing", "Fehlt")}</span>`}</li>`; }).join("") || `<li>${T("À compléter", "Missing", "Fehlt")}</li>`}</ol>`; };

export function vueFiche(r, { portions, coches, neuf, film: ouvert }) {
  const jumelle = neuf && doublon(r), o = r, p = neuf ? {} : perso(r.id); r = traduite(r);
  const base = Number(r.servings), v = lienSur(r.video), film = r.videoDirect || /\.(?:mp4|webm|m4v)(?:$|[?#])/i.test(v), trou = manque(r), lu = film ? "" : lecteur(r), id = esc(r.id), col = !neuf || S.origine === "importer";
  const coeur = neuf ? "" : `<button class="bouton coeur" data-a="aimer" aria-pressed="${!!o.favorite}">${ic("coeur", 22)}${o.favorite ? T("Favori", "Saved", "Favorit") : T("Aimer", "Save", "Merken")}</button>`;
  const deTable = S.liste === "#/" && !neuf, scene = lu && ouvert ? cadreFilm(r, lu) : `<div class="scene">${deTable ? `<div class="grande">${assiette(r, "zoom")}</div>` : heros(r)}${lu ? jouer : ""}</div>`;
  return `${neuf ? enTete(`<button class="rond" data-a="jeter" aria-label="${T("Ne pas garder", "Don’t keep", "Nicht behalten")}">${ic("x")}</button>`, T("À garder ?", "Keep it?", "Behalten?"), lu && ouvert ? versPhoto : boutonOrigine(lienOrigine(r))) : hautA8(S.liste)}
  <section class="fiche a8">${neuf ? "" : `<div class="rang-f"><span>${T("Fiche recette", "Recipe", "Rezept")}</span>${lu && ouvert ? versPhoto : ""}${coeur}</div>`}
  ${scene}<h1 class="nom">${esc(r.title || T("Sans titre", "Untitled", "Ohne Titel"))}</h1>${r.source ? `<p class="src">${esc(origine(r))}</p>` : ""}${sources(r)}
  ${o.adaptee ? `<p class="notice-a">${ic("adapter", 20)}<span><b>${T("Ta version", "Your version", "Deine Version")}</b> : ${esc(o.adaptee.de)} → ${esc(o.adaptee.par)}. ${T("L’original est intact.", "The original is untouched.", "Das Original bleibt.")}</span></p>` : ""}
  ${r.combo ? "" : choixLangue()}${chiffres(r)}${!neuf && fois(r.id) ? `<p class="dejafait">${ic("ok", 18)}${T("Cuisinée", "Cooked", "Gekocht")} ${fois(r.id)} ${T("fois", "×", "×")}</p>` : ""}
  ${jumelle ? `<p class="alerte">${T(`Déjà dans ta Bibliothèque : « ${esc(jumelle.title)} ».`, `Already in your Library: “${esc(jumelle.title)}”.`, `Schon in deiner Bibliothek: „${esc(jumelle.title)}“.`)}</p>` : ""}${trou.length ? `<p class="alerte">${esc(ilManque(trou))}.</p>` : ""}${!neuf && !r.steps.length && lecture(r).erreur ? `<p class="alerte" role="status">${esc(message(lecture(r).erreur))}</p>` : ""}
  ${v && !lu && film ? `<video controls playsinline preload="none" src="${esc(v)}" ${image(r) ? `poster="${esc(image(r))}"` : ""}></video>` : ""}
  ${p.note ? `<button class="notice-a" data-a="noteperso" data-v="${id}">${ic("crayon", 20)}<span><b>${T("Ma note", "My note", "Meine Notiz")}</b> : ${esc(p.note)}</span></button>` : ""}
  ${base ? `<div class="titre"><h2>${T("Portions", "Servings", "Portionen")}</h2><span class="parts"><button data-a="moins" aria-label="${T("Une portion de moins", "One serving less", "Eine Portion weniger")}" ${portions <= 1 ? "disabled" : ""}>${ic("moins", 20)}</button><b aria-live="polite">${portions}</b><button data-a="plus" aria-label="${T("Une portion de plus", "One serving more", "Eine Portion mehr")}">${ic("plus", 20)}</button></span></div>` : ""}
  <div class="titre"><h2>${T("Ingrédients", "Ingredients", "Zutaten")}</h2></div>
  ${r.combo ? ingredientsCombo(r, portions, coches) : `<ul class="ing">${r.ingredients.map((l, i) => `<li><label><input type="checkbox" data-coche="${i}" ${coches.has(i) ? "checked" : ""}>${visuel(partager(o.ingredients.length === r.ingredients.length ? o.ingredients[i] : l).nom, 26)}${ligneIng(l, base, portions)}</label></li>`).join("") || `<li>${T("À compléter", "Missing", "Fehlt")}</li>`}</ul>`}
  ${neuf ? "" : `<div class="outils">${r.combo || !r.steps.length ? "" : `<button class="bouton" data-a="adapter-a8" data-v="${id}">${ic("adapter", 22)}${T("Adapter", "Adapt", "Anpassen")}</button>`}${r.ingredients.length ? `<button class="bouton" data-a="courserecette" data-v="${id}">${ic("panier", 22)}${T("Courses", "Shopping", "Einkauf")}${enReserve().length ? ` · ${manquants(o, portions).length}` : ""}</button>` : ""}<button class="bouton" data-a="poser" data-v="${id}" aria-pressed="${!r.horsTable}">${ic(r.horsTable ? "assiette" : "moins", 20)}${r.horsTable ? T("Mettre sur Ma table", "Add to My table", "Auf meinen Tisch") : T("Retirer de Ma table", "Remove from My table", "Von meinem Tisch")}</button>${p.note ? "" : `<button class="bouton" data-a="noteperso" data-v="${id}">${ic("crayon", 20)}${T("Ma note", "My note", "Meine Notiz")}</button>`}</div>`}
  ${neuf ? "" : mesPhotos(r)}
  <div class="titre"><h2>${T("Étapes", "Steps", "Schritte")}</h2></div>${r.steps.length ? motPhotosEtapes(o) : ""}${r.combo ? etapesCombo(r) : etapes(r, o)}
  ${r.notes ? `<p class="note">${esc(r.notes)}</p>` : ""}
  ${col ? `<button class="ligne vers" data-a="colfiche" data-v="${neuf ? "" : id}">${ic("dossier", 20)}<span>${T("Collection", "Collection", "Sammlung")}</span><b>${esc(nomCol(r.collection) || T("Aucune", "None", "Keine"))}</b>${ic("bas", 16)}</button>` : ""}
  ${neuf ? "" : `<div class="deux gere"><a class="second" href="#/modifier/${encodeURIComponent(r.id)}">${ic("crayon", 20)}${T("Modifier", "Edit", "Bearbeiten")}</a><button class="second danger" data-a="supprimer" data-v="${id}">${ic("corbeille", 20)}${T("Supprimer", "Delete", "Löschen")}</button></div>`}</section>
  <div class="barre">${neuf ? `<button class="second" data-a="corriger">${T("Corriger", "Correct", "Korrigieren")}</button><button class="go" data-a="garder">${motGarder()}</button>` : r.steps.length ? `<button class="go" data-a="cuisiner" data-v="${id}">${C?.id === r.id ? T("Reprendre la cuisine", "Resume cooking", "Weiterkochen") : T("Commencer à cuisiner", "Start cooking", "Kochen starten")}</button>` : lienOrigine(r) ? `<a class="second" href="#/modifier/${encodeURIComponent(r.id)}">${T("Écrire", "Write", "Schreiben")}</a><button class="go" data-a="completer" ${lecture(r).lit ? "disabled" : ""}>${lecture(r).lit ? T("Je lis la vidéo…", "Reading the video…", "Ich lese das Video…") : T("Trouver les étapes", "Find the steps", "Schritte finden")}</button>` : `<a class="go" href="#/modifier/${encodeURIComponent(r.id)}">${T("Compléter la recette", "Complete the recipe", "Rezept ergänzen")}</a>`}</div>`;
}
