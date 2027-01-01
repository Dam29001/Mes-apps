// Créer une recette en parlant : la dictée s'écrit en direct, puis se range en ingrédients et étapes.
import { $, esc, ic, S, dire, aller } from "./noyau.js";
import { blank, extract, quantiteDite } from "./recette.js";
import { cloudImport, categories, guessCategory, smallPhoto } from "./nuage.js";
import { enTete } from "./vues.js";
import { T, locale, message } from "./textes.js";

const GARDE = "mijote.dictee.v1", Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
const P = { texte: "", vif: "", ecrit: false, fiche: null, question: "", occupe: false, note: "", photo: "" };
let rec = null, veut = false, base = "", attente, dernier = 0, envoye = "", analyse = null, ficheDe = "", finit = false; // ficheDe : le texte que P.fiche a rangé
const coller = (a, b) => [a.trim(), b.trim()].filter(Boolean).join(" ");
const memo = () => { try { localStorage.setItem(GARDE, P.texte); } catch { /* sans mémoire */ } };

export function vueParler() {
  return `${enTete(`<button class="rond" data-a="finparler" aria-label="${T("Fermer", "Close", "Schließen")}">${ic("x")}</button>`, T("Nouvelle recette", "New recipe", "Neues Rezept"), `<label class="rond" aria-label="${T("Ajouter une photo du plat", "Add a photo of the dish", "Foto des Gerichts hinzufügen")}">${ic("photo")}<input type="file" accept="image/*" id="photoparler"></label>`)}
  <div class="parler"><div class="dic" id="dic" ${P.ecrit ? "hidden" : ""}></div><textarea id="ecrit" rows="6" ${P.ecrit ? "" : "hidden"} placeholder="${T("Écris ou colle ta recette, dans le désordre si tu veux.", "Type or paste your recipe, in any order you like.", "Schreib oder füge dein Rezept ein, auch ungeordnet.")}" aria-label="${T("Ta recette", "Your recipe", "Dein Rezept")}">${esc(P.texte)}</textarea><div id="range"></div></div>
  <div class="ask"><b id="ask" role="status"></b><div class="onde" id="onde" aria-hidden="true">${[8, 14, 22, 12, 30, 40, 26, 44, 34, 18, 38, 28, 46, 30, 16, 34, 22, 12, 26, 14, 8].map((h, i) => `<i style="height:${h}px;--i:${i}"></i>`).join("")}</div>
  <div class="trio"><button class="texte" data-a="ecrire">${P.ecrit ? T("Voir", "View", "Ansehen") : T("Écrire", "Write", "Schreiben")}</button><button class="micro" data-a="micro" id="micro" aria-label="${T("Parler", "Speak", "Sprechen")}">${ic("mic", 28)}</button><button class="texte" data-a="terminer" id="terminer">${T("Terminer", "Finish", "Fertig")}</button></div></div>`;
}
export function peindre() {
  const d = $("#dic"); if (!d) return;
  const t = P.texte.length > 190 ? "…" + P.texte.slice(-190).replace(/^\S*\s/, "") : P.texte;
  d.innerHTML = t || P.vif ? `« ${esc(t)} <u>${esc(P.vif)}</u>\u00a0»` : `<span class="invite">${T("« Je fais revenir un oignon, j’ajoute 400 g de poulet… »", "“I fry an onion, I add 400 g of chicken…”", "„Ich dünste eine Zwiebel an, gebe 400 g Poulet dazu…“")}</span>`;
  const f = P.fiche, ing = f?.ingredients || [], et = f?.etapes || [];
  $("#range").innerHTML = f && (ing.length || et.length) ? `<div class="titre"><h3>${T("Ingrédients", "Ingredients", "Zutaten")}</h3></div>${ing.map((x, i) => `<p class="rang"><b>${esc(x.nom)}</b>${x.quantite ? `<span>${esc(x.quantite)}</span>` : `<button data-a="combien" data-v="${i}">${T("combien ?", "how much?", "wie viel?")}</button>`}</p>`).join("")}
    <div class="titre"><h3>${T("Étapes", "Steps", "Schritte")}</h3><button class="rond" data-a="relire" aria-label="${T("Relire la recette à voix haute", "Read the recipe aloud", "Rezept vorlesen")}">${ic("son", 20)}</button></div>${et.map((x, i) => `<p class="rang n"><i>${i + 1}</i>${esc(x)}</p>`).join("")}` : "";
  const muet = P.question || (P.occupe ? T("Je range ta recette…", "Sorting your recipe…", "Ich ordne dein Rezept…") : P.note || (rec ? (P.texte ? T("Continue, ou touche Terminer", "Go on, or tap Finish", "Weiter, oder tippe auf Fertig") : T("Je t’écoute", "I’m listening", "Ich höre zu")) : P.texte ? T("En pause", "Paused", "Pause") : T("Touche le micro et raconte", "Tap the microphone and tell me", "Tippe aufs Mikrofon und erzähl")));
  $("#ask").textContent = muet;
  $("#micro").classList.toggle("on", !!rec); $("#micro").setAttribute("aria-label", rec ? T("Mettre en pause", "Pause", "Pause") : T("Parler", "Speak", "Sprechen"));
  $("#onde").classList.toggle("on", !!rec); $("#terminer").disabled = !P.texte.trim() && !P.vif.trim();
}
// Chrome sur Android répète parfois les résultats précédents : on garde la version la plus longue.
function entendu(res) {
  const faits = []; let vif = "";
  for (let i = 0; i < res.length; i++) {
    const t = res[i][0].transcript.trim(); if (!t) continue;
    if (res[i].isFinal) { const d = faits.at(-1); if (d && t.startsWith(d)) faits[faits.length - 1] = t; else if (!d || !d.endsWith(t)) faits.push(t); } else vif = vif ? vif + " " + t : t;
  }
  const dit = faits.join(" ");
  return [dit, dit && vif.startsWith(dit) ? vif.slice(dit.length) : vif];
}
export function ecouter() {
  if (!Rec) { P.ecrit = true; P.note = T("Utilise le micro du clavier pour dicter", "Use the keyboard’s microphone to dictate", "Nutze das Mikrofon der Tastatur zum Diktieren"); return S.rendu(); }
  speechSynthesis?.cancel(); veut = true; P.note = "";
  const go = () => {
    base = P.texte; rec = new Rec(); rec.lang = locale(); rec.continuous = true; rec.interimResults = true;
    rec.onresult = (e) => { const [dit, vif] = entendu(e.results); P.texte = coller(base, dit); P.vif = vif; memo(); peindre(); if (dit) bientot(); };
    rec.onerror = (e) => { if (/not-allowed|service-not-allowed/.test(e.error)) { veut = false; P.note = T("Micro refusé. Autorise-le, ou touche Écrire.", "Microphone blocked. Allow it, or tap Write.", "Mikrofon blockiert. Erlaube es oder tippe auf Schreiben."); } };
    rec.onend = () => { if (P.vif) { P.texte = coller(P.texte, P.vif); P.vif = ""; memo(); } if (veut && $("#dic")) go(); else { rec = null; peindre(); } };
    try { rec.start(); } catch { /* déjà lancé */ }
  };
  go(); peindre();
}
export function taire(net = false) { // net : plus rien ne s'ajoute au texte après l'arrêt
  veut = false; clearTimeout(attente); speechSynthesis?.cancel();
  if (rec) { rec.onend = null; if (net) rec.onresult = null; try { rec.stop(); } catch { /* déjà arrêté */ } rec = null; }
  if (P.vif) { P.texte = coller(P.texte, P.vif); P.vif = ""; memo(); }
}
function bientot() { clearTimeout(attente); attente = setTimeout(ranger, Math.max(2200, 9000 - (Date.now() - dernier))); }
function ranger() {
  if (analyse) return analyse;
  const moi = analyser().finally(() => { if (analyse === moi) analyse = null; });
  return (analyse = moi);
}
async function analyser() {
  const t = P.texte.trim();
  if ( t.length < 12 || t === envoye) return;
  P.occupe = true; dernier = Date.now(); envoye = t; peindre();
  try { const d = await cloudImport({ dictee: t }, AbortSignal.timeout(40000)); if (envoye !== t) return; poser(d, t); ficheDe = t; P.note = ""; }
  catch (e) { if (envoye !== t) return; P.note = e.login ? T("Connecte-toi sur le tableau de bord pour que je range ta recette", "Sign in on the dashboard so I can sort your recipe", "Melde dich im Dashboard an, damit ich dein Rezept ordne") : message(e.message); envoye = ""; }
  P.occupe = false; peindre();
}
// Rien d'inventé : une quantité absente de ce que tu as dit redevient « combien ? ».
function poser(d, t) {
  const ingredients = (d.ingredients || []).filter((x) => x?.nom).map((x) => ({ nom: String(x.nom).trim(), quantite: quantiteDite(x.quantite, t) ? String(x.quantite).trim() : "" }));
  P.fiche = { titre: d.titre || "", categorie: d.categorie || "", portions: quantiteDite(d.portions || "", t) ? String(d.portions || "") : "", prep: d.prep || "", cuisson: d.cuisson || "", ingredients, etapes: (d.etapes || []).map(String).filter(Boolean) };
  const vide = ingredients.find((x) => !x.quantite);
  P.question = vide ? combien(vide.nom) : "";
}
const combien = (n) => T("", `How much ${n.toLowerCase()}?`, `Wie viel ${n}?`) || `Combien ${/^[aeiouyhâàéèêîôû]/i.test(n) ? "d’" : "de "}${n.toLowerCase()} ?`;
const ligne = ({ quantite: q, nom }) => {
  if (!q) return nom;
  const unite = /[a-zà-ÿ]\.?$/i.test(q) && !/^(?:un|une|deux|trois|quatre|cinq|six|sept|huit|neuf|dix)$/i.test(q);
  return `${q} ${unite ? T(/^[aeiouyhâàéèêîôû]/i.test(nom) ? "d’" : "de ", "of ", "") : ""}${nom.toLowerCase()}`;
};
async function terminer() {
  taire(true);
  const t = P.texte.trim(); if (!t || finit) return;
  finit = true;
  try {
    // L'analyse en cours d'abord ; si elle portait sur un texte plus ancien, on range le texte complet.
    const bonne = envoye === t; if (analyse) await analyse;
    if (!bonne && P.texte.trim() === t && ficheDe !== t) await ranger();
  } finally { finit = false; }
  if (P.texte.trim() !== t || !$("#dic")) return; // tu as repris la dictée ou quitté la page
  const f = ficheDe === t ? P.fiche : null, r = { ...blank(), source: "Ma cuisine" };
  if (f && (f.ingredients.length || f.etapes.length)) {
    Object.assign(r, { title: f.titre, servings: /^\d+$/.test(f.portions) ? f.portions : "", prep: f.prep, cook: f.cuisson, ingredients: f.ingredients.map(ligne), steps: f.etapes });
    r.category = categories.includes(f.categorie) ? f.categorie : guessCategory(r);
  } else { // analyse ratée : toutes tes phrases deviennent des étapes, à relire
    const steps = t.split(/\n+|(?<=[.!?])\s+|,?\s+(?=(?:puis|ensuite|après ça)\s)/i).map((x) => x.trim()).filter(Boolean), x = extract(steps.join("\n"));
    Object.assign(r, { ingredients: x.ingredients, steps, title: x.title && x.title.length < 60 ? x.title : "" });
    r.category = guessCategory(r); dire(T("L’analyse n’a pas marché. Ton texte complet est rangé sur le téléphone : relis bien.", "The analysis didn’t work. Your full text is saved on the phone: read it carefully.", "Die Analyse hat nicht geklappt. Dein ganzer Text ist auf dem Handy gespeichert: Lies ihn gut durch."));
  }
  if (P.photo) r.photo = P.photo;
  S.brouillon = r; S.origine = "parler"; aller("#/modifier");
}
export function vider() { Object.assign(P, { texte: "", vif: "", ecrit: false, fiche: null, question: "", occupe: false, note: "", photo: "" }); envoye = ficheDe = ""; analyse = null; try { localStorage.removeItem(GARDE); } catch { /* rien */ } }
export function reprendre() { if (!P.texte) { P.texte = localStorage.getItem(GARDE) || ""; } }
export const actionsParler = {
  parler() { reprendre(); aller("#/parler"); if (!P.ecrit) ecouter(); },
  micro() { if (rec) { taire(); ranger(); peindre(); } else { if (P.ecrit) { P.ecrit = false; S.rendu(); } ecouter(); } },
  ecrire() { taire(); P.ecrit = !P.ecrit; S.rendu(); if (P.ecrit) $("#ecrit").focus(); else ranger(); },
  finparler() { taire(); aller(S.liste); if (P.texte) dire(T("Ta dictée est gardée. Touche Parler pour continuer.", "Your dictation is saved. Tap Speak to go on.", "Dein Diktat ist gespeichert. Tippe auf Sprechen, um weiterzumachen.")); },
  terminer,
  combien(v) { const q = combien(P.fiche.ingredients[+v].nom); P.question = q; P.texte = coller(P.texte, q); if (!rec) ecouter(); peindre(); },
  relire() {
    taire(); const f = P.fiche; if (!f || !window.speechSynthesis) return;
    const u = new SpeechSynthesisUtterance(`${T("Ingrédients :", "Ingredients:", "Zutaten:")} ${f.ingredients.map((x) => x.quantite ? ligne(x) : x.nom).join(", ")}. ${f.etapes.map((e, i) => `${T("Étape", "Step", "Schritt")} ${i + 1}. ${e}`).join(" ")}`);
    u.lang = locale(); speechSynthesis.speak(u); peindre();
  },
};
export function saisieParler(el) { P.texte = el.value; memo(); bientot(); peindre(); }
export async function photoParler(f) { try { P.photo = await smallPhoto(f, 900); dire(T("Photo ajoutée à la recette.", "Photo added to the recipe.", "Foto zum Rezept hinzugefügt.")); } catch { dire(T("Photo illisible. Essaie un fichier JPEG ou PNG.", "Photo unreadable. Try a JPEG or PNG file.", "Foto nicht lesbar. Versuche JPEG oder PNG.")); } }
