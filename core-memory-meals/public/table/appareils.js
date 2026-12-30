// Les appareils de la maison et leurs réglages. Rien n'est converti ni deviné : un réglage n'est affiché que si la source l'écrit
// pour cet appareil et s'il tient dans les limites de la notice. Sinon il est bloqué, avec la raison.
import { T } from "./textes.js";

export const APPAREILS = {
  mc: {
    nom: "Monsieur Cuisine Smart", court: "Monsieur Cuisine", modele: "SKMS 1200 A1", notice: "https://support.cookomix.com/wp-content/uploads/2022/02/mode_emploi_mcs.pdf",
    cite: /monsieur\s*cuisine/i, vitesse: 10, tempMax: 130, tempMin: 37, dureeMax: 99 * 60,
  },
  hys: {
    nom: "HYSapientia", court: "HYSapientia", modele: "HYS-AFO-01A", notice: "https://hysapientia.com/api/file/HYS-AFO-01A-User-Manual-%E2%84%83-English.pdf",
    cite: /hysapientia/i, tempMin: 60, tempMax: 230, dureeMin: 5 * 60, dureeMax: 60 * 60,
  },
  riz: { nom: "Rice cooker", court: "Rice cooker", modele: "", notice: "", cite: /(?!)/ },
  cookeo: {
    nom: "Cookeo Mini Touch", court: "Cookeo Mini", modele: "CE922110", notice: "https://www.notice-facile.com/en/manual/318869/moulinex-ce922110",
    cite: /cookeo[^.\n]{0,20}(?:mini|touch)|(?:mini|touch)[^.\n]{0,10}cookeo/i,
  },
};
// Ce que l'étape écrit, mot pour mot.
export function reglages(etape) {
  const t = String(etape || ""), un = (re) => t.match(re), g = {};
  const v = un(/\b(?:vitesse|speed|stufe|geschwindigkeit)\s*(\d{1,2}(?:[.,]5)?)/i); if (v) g.vitesse = +v[1].replace(",", ".");
  const c = un(/(\d{1,3})\s*°\s*C?/); if (c) g.temp = +c[1];
  const d = un(/(\d+(?:[.,]\d+)?)\s*(h(?:eures?)?|min(?:utes?|uten)?|s(?:ec(?:ondes?|onds?)?|ekunden)?)(?![\p{L}])/iu); if (d) { g.dureeTexte = d[0]; g.duree = +d[1].replace(",", ".") * (/^h/i.test(d[2]) ? 3600 : /^m/i.test(d[2]) ? 60 : 1); }
  if (/(?:rotation|marche|sens)\s+(?:à|a|vers la)\s+gauche|sens\s+inverse|reverse|linkslauf/i.test(t)) g.gauche = true;
  if (/\bturbo\b/i.test(t)) g.turbo = true;
  const m = un(/cuisson (?:rapide|sous pression)|(?:haute|basse) pression|pressure cook|schnellkoch\w*|\bmode\s+[\p{L}]+/iu); if (m) g.mode = m[0];
  return g;
}
const texteDe = (r) => [r.title, r.source, r.url, ...(r.equipment || []), ...(r.ingredients || []), ...(r.steps || [])].join("\n");
export const cite = (k, r) => !!APPAREILS[k]?.cite.test(texteDe(r));
export const appareilDe = (r) => Object.keys(APPAREILS).find((k) => cite(k, r)) || "";
// { etat: "ok" | "bloque" | "vide", badges, raison }
export function verdict(k, r, etape) {
  const a = APPAREILS[k], g = reglages(etape); if (!a) return { etat: "vide", badges: [], raison: "" };
  const b = [], met = (nom, v) => b.push([nom, v]);
  if (g.mode) met(T("Mode", "Mode", "Modus"), g.mode);
  if (g.vitesse !== undefined) met(T("Vitesse", "Speed", "Stufe"), String(g.vitesse).replace(".", ","));
  if (g.temp !== undefined) met(T("Température", "Temperature", "Temperatur"), g.temp ? g.temp + " °C" : T("Sans chauffe", "No heat", "Ohne Hitze"));
  if (g.dureeTexte) met(T("Durée", "Time", "Dauer"), g.dureeTexte);
  if (g.gauche) met(T("Rotation", "Blade", "Drehung"), T("À gauche", "Reverse", "Links"));
  if (g.turbo) met("Turbo", T("Oui", "Yes", "Ja"));
  // Un réglage de robot, pas une simple cuisson à la poêle ou au four.
  const robot = k === "mc" ? g.vitesse !== undefined || g.gauche || g.turbo : k === "hys" ? g.temp >= 40 : k === "cookeo" ? !!g.mode : false;
  if (!robot) return { etat: "vide", badges: [], raison: k === "riz" ? T("Modèle du rice cooker inconnu : aucun réglage vérifiable.", "Rice cooker model unknown: no setting can be verified.", "Modell des Reiskochers unbekannt: keine Einstellung prüfbar.") : cite(k, r) ? T("Pas de réglage à cette étape.", "No setting for this step.", "Keine Einstellung bei diesem Schritt.") : T("Aucun réglage vérifié pour cet appareil. Suis la méthode de la recette.", "No verified setting for this appliance. Follow the recipe’s method.", "Keine geprüfte Einstellung für dieses Gerät. Folge dem Rezept.") };
  const non = (raison) => ({ etat: "bloque", badges: b, raison });
  if (!cite(k, r)) return non(T(`La source ne l’a pas écrit pour ${a.nom} : non vérifié.`, `The source did not write this for ${a.nom}: not verified.`, `Die Quelle nennt ${a.nom} nicht: nicht geprüft.`));
  const hors = T("Hors des limites de la notice : ", "Outside the manual’s limits: ", "Außerhalb der Anleitung: ");
  if (k === "mc") {
    if (g.vitesse > a.vitesse || g.vitesse === 0) return non(hors + `1–${a.vitesse}`);
    if (g.temp && (g.temp < a.tempMin || g.temp > a.tempMax)) return non(hors + `${a.tempMin}–${a.tempMax} °C`);
    if (g.temp && g.vitesse > 3) return non(hors + T("avec chauffe, vitesse 1 à 3.", "with heat, speed 1 to 3.", "mit Hitze Stufe 1 bis 3."));
    if (g.gauche && g.vitesse > 3) return non(hors + T("à gauche, vitesse 1 à 3.", "reverse, speed 1 to 3.", "Linkslauf Stufe 1 bis 3."));
    if (g.duree > (g.vitesse > 6 ? 600 : a.dureeMax)) return non(hors + (g.vitesse > 6 ? "10 min" : "99 min"));
    if (g.turbo && g.temp) return non(hors + T("Turbo sans chauffe.", "Turbo without heat.", "Turbo ohne Hitze."));
  }
  if (k === "hys" && (g.temp < a.tempMin || g.temp > a.tempMax || g.duree && (g.duree < a.dureeMin || g.duree > a.dureeMax))) return non(hors + `${a.tempMin}–${a.tempMax} °C, 5–60 min`);
  if (k === "cookeo") return non(T("Pression et remplissage (2 L utiles) à vérifier dans la notice.", "Check pressure and filling (2 L usable) in the manual.", "Druck und Füllmenge (2 L nutzbar) in der Anleitung prüfen."));
  return { etat: "ok", badges: b, raison: T(`Écrit par la source. Dans les limites de la notice ${a.modele}.`, `Written by the source. Within the ${a.modele} manual’s limits.`, `Von der Quelle angegeben. Innerhalb der Anleitung ${a.modele}.`) };
}
