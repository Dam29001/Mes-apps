// Suivi des imports : une ligne par lien, gardée sur le téléphone. Quitter l'app ne fait plus rien perdre.
import { chrono } from "./recette.js";
import { $, esc, ic, trouver, image, illustree, rangerImage, rangerEtapes, jeterImages, lienSur, cleDoublon } from "./noyau.js";
import { dans } from "./collections.js";

export const NOMS = { legende: "Légende", site: "Site du créateur", commentaires: "Commentaires", ecran: "Texte à l’écran", paroles: "Paroles", gestes: "Gestes de la vidéo" };
const CLE = "mijote.suivi.v1", MAX = 40, JOUR = 86_400_000;
export let L = [];
// Rien trouvé du tout, ni ingrédients ni étapes : on propose de supprimer, pas de compléter.
export const rien = (x) => x.etat === "partiel" && !x.r?.ingredients?.length && !x.r?.steps?.length;
// Recette lue mais sans photo : elle attend ici, avec un bouton pour en ajouter une.
export const SANS_PHOTO = "Pas de photo trouvée — cherche une autre recette ou ajoute une photo";
export const sansPhoto = (x) => x.etat === "partiel" && !!x.r && !rien(x) && !image(x.r);
// Une photo du plat, mais pas à chaque étape : elle attend pareil.
export const SANS_ETAPES = "Pas de photo à chaque étape — cherche une autre recette";
export const sansEtapes = (x) => x.etat === "partiel" && !!x.r?.steps?.length && !illustree(x.r);
export const sansPhotos = (x) => sansPhoto(x) || sansEtapes(x);
export const motPhotos = (x) => (sansPhoto(x) ? SANS_PHOTO : x.erreurPhotos ? "Photos des étapes : " + x.erreurPhotos : SANS_ETAPES);
export const enCours = (x) => x.etat === "attente" || x.etat === "lecture";
// Une recette prête, une fois dans la Bibliothèque, le reste (même si elle est supprimée plus tard).
export function statut(x) {
  if (x.etat === "pret" && !x.fini && trouver(x.r?.id)) x.fini = true;
  return x.etat === "deja" ? "deja" : x.fini ? "table" : x.etat;
}
export function noter() {
  try {
    const court = (x, p, k = "") => (/^data:/.test(p || "") ? "idb:imp:" + x.id + k : p), etapes = (x) => x.r.etapesPhotos && { etapesPhotos: Object.fromEntries(Object.entries(x.r.etapesPhotos).map(([k, p]) => [k, court(x, p, ":" + k)])) };
    localStorage.setItem(CLE, JSON.stringify(L.map(({ n, ouvre, ...x }) => ({ ...x, r: x.r && { ...x.r, photo: court(x, x.r.photo), ...etapes(x) } }))));
  } catch { /* plus de place : le suivi reste en mémoire */ }
}
export async function noterPhoto(x) { if (x.r?.etapesPhotos) await rangerEtapes(x.r, (_, k) => `imp:${x.id}:${k}`); if (/^data:/.test(x.r?.photo || "")) try { await rangerImage("imp:" + x.id, x.r.photo); } catch { /* sans photo */ } }
// Trop de lignes : celles déjà rangées partent d'abord. Une recette à compléter reste.
export function ajouterLigne(x) { L.push(x); while (L.length > MAX) { const v = L.find((y) => ["table", "deja"].includes(statut(y))); if (!v) break; oter(v); } noter(); }
export function oter(x) { L = L.filter((y) => y !== x); jeterImages(["imp:" + x.id, ...Object.keys(x.r?.etapesPhotos || {}).map((k) => `imp:${x.id}:${k}`)]); noter(); }
export const parLien = (u) => { const k = cleDoublon(u); return L.find((x) => cleDoublon(x.lien) === k); };
// À l'ouverture de l'app : ce qui était en lecture reprend, ce qui est fini depuis un jour s'efface. Un lien incomplet reste jusqu'à ce que tu le complètes ou le retires.
try {
  const l = JSON.parse(localStorage.getItem(CLE)), t = Date.now();
  if (Array.isArray(l)) L = l.filter((x) => x?.id && (lienSur(x.lien) || x.etat === "partiel" && x.r) && (x.etat === "partiel" || t - x.t < (x.fini || x.etat === "deja" ? JOUR : 7 * JOUR))).map((x) => ({ ...x, checks: x.checks || {}, manque: x.manque || [], coupes: 0, apres: 0, etat: x.etat === "lecture" ? "attente" : x.etat }));
} catch { L = []; }

export const court = (u) => { try { const x = new URL(u), h = x.hostname.replace(/^www\./, ""), c = x.pathname.match(/\/(?:p|reels?|tv|shorts)\/([\w-]+)/)?.[1]; return c ? (/instagram/.test(h) ? "Reel " : "Vidéo ") + c.slice(0, 11) : h; } catch { return "Lien"; } };
const nom = (x) => x.r?.title || x.titre || x.auteur || court(x.lien);
// ---------- Où en est la lecture, pourquoi c'est long, où elle s'est arrêtée ----------
const social = (x) => /(?:instagram\.com|youtube\.com|youtu\.be)\//.test(x.lien);
// Même calcul que le service : il s'arrête dès qu'il a les ingrédients et les étapes, même venus de deux endroits.
const complete = (x) => { const l = Object.values(x.checks).filter((c) => c.ok).map((c) => c.note); return !!x.checks.site?.ok || l.some((n) => !/sans .*(?:ingrédients|quantités)/.test(n)) && l.some((n) => !/étapes/.test(n)); };
export const etapeDe = (x) => (complete(x) ? "" : Object.keys(NOMS).find((k) => !x.checks[k]) || "");
const POURQUOI = {
  legende: "J’ouvre la publication, puis l’IA lit la légende.", site: "La légende ne suffit pas : je cherche sur son site.", commentaires: "Son site ne suffit pas : je lis les commentaires.",
  ecran: "Le plus long : l’IA regarde et écoute la vidéo.", paroles: "Le plus long : l’IA regarde et écoute la vidéo.", gestes: "Je relève les gestes vus à l’image.",
};
export const pourquoi = (x) => (!social(x) ? x.suite ? "Je prépare la photo de chaque étape." : "J’ouvre la page, puis l’IA range la recette." : x.suite ? "Je prends une photo de chaque étape dans la vidéo." : POURQUOI[etapeDe(x)] || "Recette trouvée : je prépare la photo.");
const LENT = 45_000, duree = (x) => chrono(Math.max(0, Math.floor((Date.now() - (x.debut || Date.now())) / 1000)));
const lent = (x) => Date.now() - (x.depuis || x.debut || Date.now()) > LENT;
export const temps = (x) => `<time class="tab" data-tps="${esc(x.id || "")}">${duree(x)}</time> au total`;
export const tarde = (x) => `<span data-lent="${esc(x.id || "")}" ${lent(x) ? "" : "hidden"}> Réponse lente, j’attends encore.</span>`;
export const attend = (x) => { const s = Math.ceil((x.apres - Date.now()) / 1000); return x.coupes ? `${!navigator.onLine ? "Pas de réseau" : x.motif || "Connexion coupée"} : reprise ${!navigator.onLine ? "dès qu’il revient" : s > 0 ? `dans ${s} s` : "dans un instant"}` : "Attend son tour : 2 lectures à la fois"; };
// L'étape exacte de l'arrêt. Une panne (vidéo refusée, lecture impossible) passe avant un simple « pas de recette ».
export function arret(x) {
  if (x.etat !== "partiel" || x.ailleurs || !L.includes(x) || sansPhotos(x) && !x.manque.length) return null; // `ailleurs` : fichier ou texte joint après coup
  if (x.erreur) { const k = social(x) && Object.keys(x.checks).length ? etapeDe(x) : ""; return { k, nom: k ? NOMS[k] : "Ouverture du lien", note: x.erreur }; }
  const l = Object.keys(NOMS).filter((k) => x.checks[k] && !x.checks[k].ok), k = l.find((k) => /non (?:accessible|lisible)|impossible/.test(x.checks[k].note)) || l.at(-1);
  return k ? { k, nom: NOMS[k], note: x.checks[k].note } : null;
}
// Une seule horloge, seulement pendant une attente : elle ne réécrit que les secondes.
let horloge = 0;
function battre() {
  if (!L.some(enCours) || document.hidden) { clearInterval(horloge); horloge = 0; return; }
  for (const el of document.querySelectorAll("[data-tps]")) { const x = L.find((y) => y.id === el.dataset.tps); if (x) el.textContent = duree(x); }
  for (const el of document.querySelectorAll("[data-lent]")) { const x = L.find((y) => y.id === el.dataset.lent); if (x) el.hidden = !lent(x); }
  for (const el of document.querySelectorAll("[data-attend]")) { const x = L.find((y) => y.id === el.dataset.attend); if (x) el.textContent = attend(x); }
}
const ETAT = { attente: "En attente", pret: "Prête", table: "Dans ta Bibliothèque", deja: "Déjà dans ta Bibliothèque" };
const pas = (x) => { let vu = false; return `<span class="six" role="img" aria-label="${Object.keys(NOMS).filter((k) => x.checks[k]).length} vérifications sur 6">${Object.keys(NOMS).map((k) => { const c = x.checks[k], ici = !c && !vu && x.etat === "lecture" && k === etapeDe(x); if (ici) vu = true; return `<i class="${c ? (c.ok ? "oui" : "fait") : ici ? "ici" : ""}"></i>`; }).join("")}</span>`; };
const rond = (x, s = statut(x)) => {
  const src = x.r ? image(x.r) : "", m = { pret: "ok", table: "ok", deja: "ok", partiel: "x" }[s];
  return `<span class="rd ${s}"><span>${src ? `<img src="${esc(src)}" alt="">` : ic(/instagram|youtu|tiktok/.test(x.lien) ? "video" : "lien", 20)}</span>${m ? `<b>${ic(m, 12)}</b>` : ""}</span>`;
};
const ligne = (x) => {
  const s = statut(x), n = etapeDe(x), a = arret(x), nul = s === "partiel" && rien(x);
  const sous = s === "lecture" ? (social(x) ? pas(x) : "") + `<small><b>${social(x) ? NOMS[n] || "Presque fini" : "Lecture du site"} · ${temps(x)}</b>${esc(pourquoi(x))}${tarde(x)}</small>` : s === "attente" ? `<small data-attend="${esc(x.id)}">${esc(attend(x))}</small>`
    : s === "partiel" ? `<small><b>${esc(x.manque.length ? "Il manque " + x.manque.join(" et ") : sansPhotos(x) ? motPhotos(x) : "Recette introuvable")}</b>${a ? `Arrêt à « ${esc(a.nom)} » : ${esc(a.note)}` : ""}</small>` : `<small>${ETAT[s]}</small>`;
  return `<div class="imp ${s}"><button data-a="ouvririmport" data-v="${esc(x.id)}"${s === "attente" ? " disabled" : ""}>${rond(x, s)}<span class="tx"><strong>${esc(nom(x))}</strong>${sous}${["table", "deja"].includes(s) ? "" : dans(x.col)}</span>${nul ? "" : { pret: "<em>À garder</em>", partiel: "<em>Compléter</em>" }[s] || ""}</button><button class="ot${nul ? " jeter" : ""}" data-a="oterimport" data-v="${esc(x.id)}" aria-label="${nul ? "Supprimer" : "Retirer"} ${esc(nom(x))} du suivi">${nul ? "Supprimer" : ic("x", 18)}</button></div>`;
};
// `reste` : dans la Bibliothèque, seulement les liens qui n’y sont pas encore.
export function lignes(reste = false) {
  if (reste) { const l = L.filter((x) => !["table", "deja"].includes(statut(x))); return l.length ? `<div class="titre"><h3>Liens en attente</h3></div>${l.sort((a, b) => b.t - a.t).map(ligne).join("")}` : ""; }
  if (!L.length) return "";
  const lus = L.filter((x) => !enCours(x)).length, n = L.length;
  return `<div class="titre"><h3>Tes imports</h3><span class="nb" role="status">${lus} sur ${n}</span></div>${lus < n ? `<progress max="${n}" value="${lus}" aria-label="Imports finis"></progress>` : ""}${[...L].sort((a, b) => b.t - a.t).map(ligne).join("")}`;
}
// Barre au-dessus des onglets : un rond par lien, tant qu'il reste une lecture ou une recette à voir.
export const aVoir = () => L.filter((x) => !enCours(x) && !x.vu && ["pret", "partiel"].includes(statut(x)));
export function peindreSuivi() {
  const l = L.filter((x) => enCours(x) || aVoir().includes(x)), el = $("#suivi"), finis = l.filter((x) => !enCours(x)).length;
  el.hidden = !l.length; document.body.toggleAttribute("data-suivi", !!l.length);
  if (!horloge && L.some(enCours) && !document.hidden) horloge = setInterval(battre, 1000);
  if (l.length) el.innerHTML = `<span class="rds">${l.slice(-6).map((x) => rond(x)).join("")}</span><b>${finis === l.length ? (finis > 1 ? finis + " à voir" : "À voir") : `${finis} sur ${l.length}`}</b>${ic("suite", 20)}`;
  const s = $("#suivis"); if (s) s.innerHTML = lignes("reste" in s.dataset);
}
