// Collections : un dossier facultatif par recette (`collection` = son id), commun à la famille.
// Une ligne par collection dans docs (household / recettes_collections). Supprimer ne touche à aucune recette.
import { dater } from "./heure.js";
import { $, esc, ic, S, carnet, trouver, garder, volet, fermer, dire, cleTitre, memoire } from "./noyau.js";
import { session, docs } from "./nuage.js";
import { nomCollection, fusionner } from "./recette.js";
import { T } from "./textes.js";

const CLE = "mijote.collections.v1";
let toutes = memoire(CLE, []); if (!Array.isArray(toutes)) toutes = [];
export const toutesCollections = () => toutes;
export const collections = () => toutes.filter((c) => !c.supprime).sort((a, b) => a.nom.localeCompare(b.nom, "fr"));
export const nomCol = (id) => (id && toutes.find((c) => c.id === id && !c.supprime)?.nom) || "";
export const dans = (id) => { const n = nomCol(id); return n ? `<small class="dans">${ic("dossier", 16)}${esc(n)}</small>` : ""; };
export const garderVue = () => { const y = scrollY; S.rendu(); scrollTo(0, y); };
const compte = (id) => carnet.filter((r) => r.collection === id).length;
const cleNom = (s) => cleTitre(s) || s.toLowerCase(); // un nom fait d'un seul emoji reste distinct

function ecrire(l) {
  try { localStorage.setItem(CLE, JSON.stringify(l)); toutes = l; return true; }
  catch { dire(T("Plus de place sur ce téléphone.", "No space left on this phone.", "Kein Platz mehr auf diesem Handy.")); return false; }
}
const envoyer = (l) => docs.ecrire(l.map((c) => ({ coll: "recettes_collections", id: c.id, data: c })));
async function pousser(c) { try { if (await session()) await envoyer([c]); } catch { /* hors ligne : renvoyé au prochain réveil */ } }
export async function synchroniserCollections() {
  try {
    if (!navigator.onLine || !(await session())) return;
    const la = (await docs.lire("recettes_collections")).map((d) => ({ ...d.data, id: d.id })), f = fusionner(toutes, la);
    if (f.change && ecrire(f.liste)) { if (document.body.dataset.vue === "importer" && !document.activeElement?.matches("input,textarea")) garderVue(); else dispatchEvent(new Event("carnet")); }
    if (f.envoyer.length) await envoyer(f.envoyer);
  } catch { /* hors ligne */ }
}
// Copie de sécurité : ses collections reviennent, sauf si elles ont changé depuis.
export function recevoirCollections(l) { if (Array.isArray(l)) { ecrire(fusionner(toutes, l).liste); synchroniserCollections(); } }

const noter = (c) => { const neuf = { ...c, maj: dater(c.maj) }; if (!ecrire([...toutes.filter((x) => x.id !== c.id), neuf])) return false; pousser(neuf); return true; };
const pareille = (nom, sauf = "") => collections().find((c) => c.id !== sauf && cleNom(c.nom) === cleNom(nom));
// Rend l'id de la collection ; celle qui porte déjà ce nom est reprise.
function creer(s) {
  const nom = nomCollection(s); if (!nom) { mot(T("Écris un nom.", "Type a name.", "Gib einen Namen ein.")); return ""; }
  const c = pareille(nom); if (c) return c.id;
  const id = crypto.randomUUID(); return noter({ id, nom, cree: Date.now() }) ? id : "";
}

// ---------- Volet : choisir une collection, ou les gérer ----------
const tete = (t) => `<div class="vtete"><h2>${esc(t)}</h2><button class="rond" data-a="fermer" aria-label="${T("Fermer", "Close", "Schließen")}">${ic("x")}</button></div>`;
const champ = (id, v, t, i) => `<form id="${id}" class="colform"><input id="colnom" value="${esc(v)}" maxlength="30" autocomplete="off" enterkeyhint="done" placeholder="${t}" aria-label="${t}"><button aria-label="${T("Valider", "Confirm", "Bestätigen")}">${ic(i, 24)}</button><p id="colmot" class="alerte" role="alert" hidden></p></form>`;
const mot = (t) => { const p = $("#colmot"); if (p) { p.textContent = t; p.hidden = false; } };
let cible = null, renomme = ""; // `cible` : à qui donner la collection choisie ; null quand on gère
export function choisirCollection(v, faire, titre = T("Quelle collection ?", "Which collection?", "Welche Sammlung?"), aide = "") {
  cible = faire; const la = nomCol(v) ? v : "";
  volet(`${tete(titre)}${aide ? `<p class="aide">${esc(aide)}</p>` : ""}<div class="choix-v cols" role="group">${[["", T("Aucune", "None", "Keine")], ...collections().map((c) => [c.id, c.nom])].map(([id, n]) => `<button data-a="colchoisir" data-v="${esc(id)}" aria-pressed="${id === la}">${ic(id ? "dossier" : "moins", 24)}<span>${esc(n)}</span>${id === la ? ic("ok", 22) : ""}</button>`).join("")}</div>${champ("colneuve", "", T("Nouvelle collection", "New collection", "Neue Sammlung"), "plus")}`);
}
function gerer() {
  cible = null; const l = collections();
  volet(`${tete(T("Tes collections", "Your collections", "Deine Sammlungen"))}<p class="aide">${T("Communes à toute la famille.", "Shared by the whole family.", "Für die ganze Familie.")}</p>${l.map((c) => `<div class="colrang">${ic("dossier", 24)}<b>${esc(c.nom)}</b><i>${compte(c.id)}</i><button class="rond" data-a="colrenommer" data-v="${esc(c.id)}" aria-label="${T("Renommer", "Rename", "Umbenennen")} ${esc(c.nom)}">${ic("crayon", 20)}</button><button class="rond danger" data-a="colsupprimer" data-v="${esc(c.id)}" aria-label="${T("Supprimer", "Delete", "Löschen")} ${esc(c.nom)}">${ic("corbeille", 20)}</button></div>`).join("")}${champ("colneuve", "", T("Nouvelle collection", "New collection", "Neue Sammlung"), "plus")}`);
}
export function creerDepuis(s) {
  const id = creer(s); if (!id) return;
  if (cible) actionsCollections.colchoisir(id); else { gerer(); garderVue(); }
}
export function renommerDepuis(s) {
  const c = toutes.find((x) => x.id === renomme), nom = nomCollection(s); if (!c) return gerer();
  if (!nom) return mot(T("Écris un nom.", "Type a name.", "Gib einen Namen ein.")); if (pareille(nom, c.id)) return mot(T("Ce nom existe déjà.", "This name already exists.", "Diesen Namen gibt es schon."));
  if (nom !== c.nom && noter({ ...c, nom }) && S.b.col === c.nom) S.b.col = nom; // le filtre ouvert suit le nouveau nom
  gerer(); garderVue();
}
export const actionsCollections = {
  colchoisir(id) { const f = cible; cible = null; fermer(); f?.(id); },
  colgerer: gerer,
  colrenommer(v) { renomme = v; volet(`${tete(T("Renommer", "Rename", "Umbenennen"))}${champ("colrenom", nomCol(v), T("Nom de la collection", "Collection name", "Name der Sammlung"), "ok")}`); $("#colnom").focus(); },
  colsupprimer(v) { const n = compte(v); volet(`${tete(T(`Supprimer « ${nomCol(v)} » ?`, `Delete “${nomCol(v)}”?`, `„${nomCol(v)}“ löschen?`))}<p class="aide">${n > 1 ? T(`Ses ${n} recettes restent dans la Bibliothèque.`, `Its ${n} recipes stay in the Library.`, `Ihre ${n} Rezepte bleiben in der Bibliothek.`) : n ? T("Sa recette reste dans la Bibliothèque.", "Its recipe stays in the Library.", "Ihr Rezept bleibt in der Bibliothek.") : T("Elle est vide.", "It is empty.", "Sie ist leer.")} ${T("La collection disparaît pour toute la famille.", "The collection disappears for the whole family.", "Die Sammlung verschwindet für die ganze Familie.")}</p><div class="deux"><button class="second" data-a="colgerer">${T("Garder", "Keep", "Behalten")}</button><button class="go rouge" data-a="ouicolsupprimer" data-v="${esc(v)}">${ic("corbeille", 20)}${T("Supprimer", "Delete", "Löschen")}</button></div>`); },
  ouicolsupprimer(v) { const c = toutes.find((x) => x.id === v); if (c && noter({ ...c, supprime: true }) && S.b.col === c.nom) S.b.col = ""; gerer(); garderVue(); },
  // Depuis la fiche : une recette du carnet, ou celle que tu es en train de garder.
  colfiche(v) {
    const r = v ? trouver(v) : S.brouillon; if (!r) return;
    choisirCollection(r.collection, async (id) => {
      if (v) { if (!(await garder({ ...trouver(v), collection: id }))) return; } else S.brouillon.collection = id;
      garderVue(); dire(id ? T(`Dans « ${nomCol(id)} ».`, `In “${nomCol(id)}”.`, `In „${nomCol(id)}“.`) : T("Sans collection.", "No collection.", "Ohne Sammlung."));
    });
  },
};
