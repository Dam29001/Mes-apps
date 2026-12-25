// Suivi des imports : une ligne par lien, gardée sur le téléphone. Quitter l'app ne fait plus rien perdre.
import { $, esc, ic, trouver, image, rangerImage, jeterImages, lienSur, cleLien } from "./noyau.js";

export const NOMS = { legende: "Légende", site: "Site du créateur", commentaires: "Commentaires", ecran: "Texte à l’écran", paroles: "Paroles", gestes: "Gestes de la vidéo" };
const CLE = "mijote.suivi.v1", MAX = 40, JOUR = 86_400_000;
export let L = [];
export const enCours = (x) => x.etat === "attente" || x.etat === "lecture";
// Une recette prête, une fois dans la Bibliothèque, le reste (même si elle est supprimée plus tard).
export function statut(x) {
  if (x.etat === "pret" && !x.fini && trouver(x.r?.id)) x.fini = true;
  return x.etat === "deja" ? "deja" : x.fini ? "table" : x.etat;
}
export function noter() {
  try {
    localStorage.setItem(CLE, JSON.stringify(L.map(({ n, ouvre, ...x }) => ({ ...x, r: x.r && { ...x.r, photo: /^data:/.test(x.r.photo || "") ? "idb:imp:" + x.id : x.r.photo } }))));
  } catch { /* plus de place : le suivi reste en mémoire */ }
}
export async function noterPhoto(x) { if (/^data:/.test(x.r?.photo || "")) try { await rangerImage("imp:" + x.id, x.r.photo); } catch { /* sans photo */ } }
export function ajouterLigne(x) { L.push(x); while (L.length > MAX) { const v = L.find((y) => !enCours(y)); if (!v) break; oter(v); } noter(); }
export function oter(x) { L = L.filter((y) => y !== x); jeterImages(["imp:" + x.id]); noter(); }
export const parLien = (u) => { const k = cleLien(u); return L.find((x) => cleLien(x.lien) === k); };
// À l'ouverture de l'app : ce qui était en lecture reprend, ce qui est fini depuis un jour s'efface.
try {
  const l = JSON.parse(localStorage.getItem(CLE)), t = Date.now();
  if (Array.isArray(l)) L = l.filter((x) => x?.id && lienSur(x.lien) && t - x.t < (x.fini || x.etat === "deja" ? JOUR : 7 * JOUR)).map((x) => ({ ...x, checks: x.checks || {}, manque: x.manque || [], coupes: 0, apres: 0, etat: x.etat === "lecture" ? "attente" : x.etat }));
} catch { L = []; }

const court = (u) => { try { const x = new URL(u), h = x.hostname.replace(/^www\./, ""), c = x.pathname.match(/\/(?:p|reels?|tv|shorts)\/([\w-]+)/)?.[1]; return c ? (/instagram/.test(h) ? "Reel " : "Vidéo ") + c.slice(0, 11) : h; } catch { return "Lien"; } };
const nom = (x) => x.r?.title || x.titre || x.auteur || court(x.lien);
const ETAT = { attente: "En attente", pret: "Prête", table: "Dans ta Bibliothèque", deja: "Déjà dans ta Bibliothèque" };
const pas = (x) => { let vu = false; return `<span class="six" role="img" aria-label="${Object.keys(NOMS).filter((k) => x.checks[k]).length} vérifications sur 6">${Object.keys(NOMS).map((k) => { const c = x.checks[k], ici = !c && !vu && x.etat === "lecture"; if (ici) vu = true; return `<i class="${c ? (c.ok ? "oui" : "fait") : ici ? "ici" : ""}"></i>`; }).join("")}</span>`; };
const rond = (x, s = statut(x)) => {
  const src = x.r ? image(x.r) : "", m = { pret: "ok", table: "ok", deja: "ok", partiel: "x" }[s];
  return `<span class="rd ${s}"><span>${src ? `<img src="${esc(src)}" alt="">` : ic(/instagram|youtu|tiktok/.test(x.lien) ? "video" : "lien", 20)}</span>${m ? `<b>${ic(m, 12)}</b>` : ""}</span>`;
};
const ligne = (x) => {
  const s = statut(x), n = Object.keys(NOMS).find((k) => !x.checks[k]);
  const sous = s === "lecture" ? pas(x) + `<small>${n ? NOMS[n] : "Presque fini"}…</small>` : `<small>${esc(s === "partiel" ? (x.manque.length ? "Il manque " + x.manque.join(" et ") : x.erreur || "Recette introuvable") : s === "attente" && x.coupes ? "Reprise dans un instant" : ETAT[s])}</small>`;
  return `<div class="imp ${s}"><button data-a="ouvririmport" data-v="${esc(x.id)}"${s === "attente" ? " disabled" : ""}>${rond(x, s)}<span class="tx"><strong>${esc(nom(x))}</strong>${sous}</span>${{ pret: "<em>À garder</em>", partiel: "<em>Compléter</em>" }[s] || ""}</button><button class="ot" data-a="oterimport" data-v="${esc(x.id)}" aria-label="Retirer ${esc(nom(x))} du suivi">${ic("x", 18)}</button></div>`;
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
  if (l.length) el.innerHTML = `<span class="rds">${l.slice(-6).map((x) => rond(x)).join("")}</span><b>${finis === l.length ? (finis > 1 ? finis + " à voir" : "À voir") : `${finis} sur ${l.length}`}</b>${ic("suite", 20)}`;
  const s = $("#suivis"); if (s) s.innerHTML = lignes("reste" in s.dataset);
}
