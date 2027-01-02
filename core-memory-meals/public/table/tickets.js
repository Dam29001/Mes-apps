// Tickets de caisse et budget. Lu sur le téléphone, vérifié par toi, puis compté. La photo n'est jamais gardée.
import { $, esc, ic, volet, fermer, dire, hautA8, dock, aller } from "./noyau.js";
import { partage } from "./partage.js";
import { lireTicket, sontOeufs, cumuler, reconnaitre, somme, ecart, net, numero, prixUnitaire, depenses, repere, produitsDe, consomme, prevoir, meilleur, joli, contenance, deLecture, aligner } from "./ticket.js";
import { cleDe, rayonDe } from "./aliments.js";
import { tete, verifier, mettreEnReserve, choixPhoto, aAcheter, LIEUX, nomLieu } from "./reserves.js";
import { visuel } from "./visuels.js";
import { cloudVoir } from "./nuage.js";
import { aujourdhui, plusTard } from "./semaine.js";
import { T, langueUI, message } from "./textes.js";
import { scan, oterScan } from "./scans.js";

const L = partage("recettes_tickets"), P = partage("recettes_produits");
let redessiner = () => {}; export const brancherTickets = (f) => { redessiner = f; };
const parU = (u) => (u === "oeuf" ? T("œuf", "egg", "Ei") : u);
const chf = (n) => (+n || 0).toFixed(2), rond = (n) => Math.round(+n || 0);
const jj = (d) => (d ? new Intl.DateTimeFormat({ fr: "fr-CH", en: "en-GB", de: "de-CH" }[langueUI()], { timeZone: "UTC", day: "numeric", month: "short" }).format(Date.parse(d + "T00:00:00Z")) : "");
const produit = (cle) => P.lire(cle);
const tickets = () => L.tous().map((t) => cumuler(reconnaitre(t, produit))).sort((a, b) => (a.date < b.date ? 1 : -1));

// ---------- Lire et vérifier ----------
let K = null, ouvert = ""; // le ticket sur l'établi : { t, etat, mot, id }
const neuf = () => ({ t: null, etat: "", mot: "", id: "", scan: "", vue: null }); // scan : venu du chat ; vue : la photo à côté, gardée le temps de vérifier
export function vueTicket(id) {
  if (id && (!K || K.id !== id)) { const t = L.lire(id); K = t ? { t: cumuler(reconnaitre(structuredClone(t), produit)), etat: "", mot: "", id } : neuf(); } if (!id && (!K || K.id || (K.scan && !scan(K.scan)))) K = neuf();
  const t = K.t, haut = `${hautA8("#/budget")}<div class="accueil"><h1>${t ? t.magasin || T("Ticket", "Receipt", "Beleg") : T("Un ticket", "A receipt", "Ein Beleg")}</h1>`;
  if (K.etat === "lecture") return `${haut}<div class="bientot petit"><div class="lit">${ic("tour", 44)}</div><p role="status">${T("Je lis ton ticket…", "Reading your receipt…", "Ich lese deinen Beleg…")}</p></div></div>${dock("reserves")}`;
  if (!t) return `${haut}${K.mot ? `<p class="alerte" role="alert">${esc(message(K.mot))}</p>` : ""}<div class="apps trio">${choixPhoto("phototicket")}<button data-a="tcoller">${ic("crayon", 34)}${T("Coller le texte", "Paste text", "Text einfügen")}</button></div>${K.fichier ? `<button class="second plein-l" data-a="tenligne">${ic("photo", 22)}${T("Relire en ligne avec l’IA", "Read online with AI", "Online mit KI lesen")}</button>` : ""}<p class="aide">Lidl · Migros · Aldi · Coop. ${T("Lu sur ton téléphone. La photo n’est pas gardée.", "Read on your phone. The photo is not kept.", "Auf dem Handy gelesen. Das Foto wird nicht gespeichert.")}</p></div>${dock("reserves")}`;
  const e = ecart(t), douteux = t.lignes.filter((x) => x.doute).length;
  const ranges = t.lignes.filter((x) => x.alimentaire !== false).length;
  return `${haut}${K.scan ? `<p class="aide">${T("Envoyé depuis le chat. Touche une ligne pour la corriger.", "Sent from the chat. Tap a line to fix it.", "Aus dem Chat gesendet. Zeile antippen zum Korrigieren.")}</p>` : ""}<div class="entete-t"><label class="champ">${T("Magasin", "Shop", "Laden")}<input data-tc="magasin" value="${esc(t.magasin)}"></label><label class="champ">${T("Date", "Date", "Datum")}<input type="date" data-tc="date" value="${esc(t.date)}" max="${aujourdhui()}"></label><label class="champ">Total CHF<input inputmode="decimal" data-tc="total" value="${t.total ? chf(t.total) : ""}"></label></div>
  <p class="notice-a" id="tecart">${motEcart(t)}</p>
  ${K.vue ? "" : K.cale ? `<p class="aide centre" role="status">${T("Je place ta photo à côté…", "Placing your photo alongside…", "Ich lege dein Foto daneben…")}</p>` : `<label class="second plein-l">${ic("galerie", 22)}${T("Mettre la photo à côté", "Show the photo alongside", "Foto daneben zeigen")}<input type="file" accept="image/*" data-photocote hidden></label>`}
  ${listeTicket(t)}
  <button class="second plein-l" data-a="tajout">${ic("plus", 22)}${T("Un article oublié", "A missing item", "Fehlender Artikel")}</button>${K.fichier && (e || douteux) ? `<button class="second plein-l" data-a="tenligne">${ic("photo", 22)}${T("Relire en ligne avec l’IA", "Read online with AI", "Online mit KI lesen")}</button>` : ""}
  ${K.id ? `<button class="second plein-l danger" data-a="tsupprimer">${ic("corbeille", 22)}${T("Supprimer ce ticket", "Delete this receipt", "Beleg löschen")}</button>` : ""}</div><div class="pied"></div><div class="barre sur-dock"><button class="go" data-a="tgarder" ${t.date && t.lignes.length ? "" : "disabled"}>${motGarder(t, ranges)}</button></div>${dock("reserves")}`;
}
const motGarder = (t, n = t.lignes.filter((x) => x.alimentaire !== false).length) => !t.date ? T("Il manque la date", "Date missing", "Datum fehlt") : K.scan && n ? `${T("Confirmer et ranger", "Confirm and store", "Bestätigen, einräumen")} ${n}` : T("Enregistrer", "Save", "Speichern");
const motEcart = (t) => { const e = ecart(t); return !t.total ? `${ic("ticket", 22)}<span>${T("Total non lu. Somme des lignes", "Total not read. Sum of lines", "Total nicht gelesen. Summe")} : <b>${chf(somme(t))}</b></span>` : Math.abs(e) < 0.03 ? `${ic("ok", 22)}<span>${T("Les lignes font bien le total.", "Lines match the total.", "Die Zeilen ergeben das Total.")}</span>` : `${ic("cloche", 22)}<span><b>${chf(Math.abs(e))} CHF ${e > 0 ? T("manquent", "missing", "fehlen") : T("en trop", "too much", "zu viel")}</b> ${T("dans les lignes.", "in the lines.", "in den Zeilen.")}</span>`; };
export function saisieTicket(el) { const k = el.dataset.tc; if (!k || !K?.t) return; K.t[k] = k === "total" ? +el.value.replace(",", ".") || 0 : el.value; $("#tecart").innerHTML = motEcart(K.t); if (k === "date") { const b = $("[data-a=tgarder]"); b.disabled = !el.value; b.textContent = motGarder(K.t); } }
function poser(t, fichier, vue = null) { K = t.lignes.length ? { ...neuf(), t: cumuler(reconnaitre(t, produit)), fichier, vue } : { ...neuf(), fichier, mot: T("Je n’arrive pas à lire ce ticket. Reprends la photo bien à plat, ou colle le texte.", "I can’t read this receipt. Retake it flat, or paste the text.", "Beleg nicht lesbar. Flach neu fotografieren oder Text einfügen.") }; redessiner(); }
export async function photoTicket(f) {
  K = { ...neuf(), etat: "lecture" }; redessiner(); const moi = K;
  try { const { text, vue } = await lirePhoto(f); if (K === moi) poser(lireTicket(text), f, vue); }
  catch { if (K === moi) { K = { ...neuf(), fichier: f, mot: T("Lecture impossible sur ce téléphone.", "Cannot read on this phone.", "Lesen auf diesem Handy nicht möglich.") }; redessiner(); } }
}
const CONSIGNE = "Lis ce ticket de caisse suisse. N'invente rien : une valeur illisible reste vide. Réponds seulement en JSON : {\"magasin\":\"Lidl\",\"date\":\"AAAA-MM-JJ\",\"total\":0.00,\"lignes\":[{\"nom\":\"...\",\"n\":1,\"prix\":0.00,\"remise\":0.00,\"poids_g\":0}]}. prix = montant de la ligne avant rabais, remise = rabais positif de cette ligne.";
async function enLigne() {
  const f = K.fichier, vue = K.vue; K = { ...neuf(), etat: "lecture", fichier: f }; redessiner(); const moi = K;
  try { const d = await cloudVoir(f, CONSIGNE); if (K !== moi) return; poser(deLecture(d), f, vue); }
  catch (e) { if (K === moi) { K = { ...neuf(), fichier: f, mot: e.message }; redessiner(); } }
}
export function lireColle() { const t = lireTicket($("#ttexte").value); fermer(); poser(t); }
// ---------- La photo à côté : à gauche le vrai ticket, à droite ce qui est lu ----------
// Une photo droite et de taille raisonnable : la même image sert à lire et à montrer.
async function redresser(f, angle = 0) {
  try {
    const b = await createImageBitmap(f, { imageOrientation: "from-image" }), k = Math.min(1, Math.sqrt(12e6 / (b.width * b.height))), c = document.createElement("canvas"); c.width = Math.round(b.width * k); c.height = Math.round(b.height * k);
    const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); if (angle) { g.translate(c.width / 2, c.height / 2); g.rotate(-angle); g.translate(-c.width / 2, -c.height / 2); } g.drawImage(b, 0, 0, c.width, c.height); b.close(); const blob = await new Promise((ok) => c.toBlob(ok, "image/jpeg", 0.92)); return { blob, l: c.width, h: c.height };
  } catch { return { blob: f, l: 0, h: 0 }; }
}
async function lirePhoto(f) {
  const { importInBrowser } = await import("../pages.js?v=t39"), lire = (x) => importInBrowser("ocr", x.blob); let p = await redresser(f), r = await lire(p);
  if (p.l && Math.abs(r.penche) > 0.006 && Math.abs(r.penche) < 0.3) { const droit = await redresser(f, r.penche), r2 = await lire(droit); if (r2.lignes.length >= r.lignes.length * 0.7) { p = droit; r = r2; } } // de travers : remise droite, puis relue
  const { text, lignes } = r;
  return { text, vue: p.l ? { url: URL.createObjectURL(p.blob), l: p.l, h: p.h, lignes: lignes || [] } : null };
}
export async function photoACote(f) {
  const moi = K; if (!moi?.t) return; moi.cale = true; redessiner();
  try { const { vue } = await lirePhoto(f); if (!vue) throw 0; moi.vue = vue; } catch { if (K === moi) dire(T("Photo illisible. Essaie une autre.", "Unreadable photo. Try another one.", "Foto nicht lesbar. Versuch ein anderes.")); }
  moi.cale = false; if (K === moi) redessiner();
}
const pc = (n) => (n * 100).toFixed(3) + "%";
// Le morceau de photo est calé sur la photo elle-même, jamais sur la hauteur de la case.
function bande(a, b) { const v = K.vue, h = b.y1 - b.y0; return `<span class="tk-bout">${a.morceaux.map(([x0, x1]) => { const l = x1 - x0; return `<span style="flex:${l.toFixed(1)} 1 0;aspect-ratio:${l.toFixed(1)}/${h}"><img src="${v.url}" alt="" style="width:${pc(v.l / l)};left:${pc(-x0 / l)};transform:translateY(${pc(-b.y0 / v.h)})"></span>`; }).join("")}</span>`; }
const details = (x) => { const u = prixUnitaire(x); return [x.n > 1 && "× " + x.n, u && `${chf(u.chf)} / ${parU(u.u)}`, x.remise && `${T("promo", "offer", "Aktion")} −${chf(x.remise)}`, !u && sontOeufs(x.nom) && T("combien d’œufs ?", "how many eggs?", "wie viele Eier?"), x.alimentaire === false && T("maison", "home", "Haushalt"), x.doute && T("à vérifier", "check", "prüfen")].filter(Boolean).join(" · "); };
function listeTicket(t) {
  const a = K.vue && aligner(t.lignes, K.vue.lignes);
  if (!a) return `<ul class="lignes-t">${t.lignes.map((x, i) => `<li class="${x.doute ? "doute" : ""}"><button class="carre" data-a="tligne" data-v="${i}" aria-label="${T("Corriger", "Edit", "Korrigieren")} ${esc(x.nom)}">${x.alimentaire === false ? ic("menage", 24) : visuel(x.nom, 28)}</button><button class="n-t" data-a="tligne" data-v="${i}">${esc(x.nom)}<small>${details(x)}</small></button><strong>${chf(net(x))}</strong></li>`).join("")}</ul>`;
  const droite = (x, i, b = "") => `<li class="${x.doute ? "doute" : ""}"><button data-a="tligne" data-v="${i}" aria-label="${T("Corriger", "Edit", "Korrigieren")} ${esc(x.nom)}, ${chf(net(x))}">${b}<span class="tk-lu"><b>${esc(x.nom)}</b><small>${details(x)}</small><strong>${chf(net(x))}</strong></span></button></li>`, titres = `<div class="tk-tetes"><span>${T("Ton ticket", "Your receipt", "Dein Beleg")}</span><span>${T("Dans l’app", "In the app", "In der App")}</span></div>`;
  // Trop peu d'articles retrouvés : le ticket entier à gauche, qui défile tout seul.
  if (a.vus < t.lignes.length / 2) return `${titres}<div class="tk-cote tk-entier"><div class="tk-photo" tabindex="0" role="img" aria-label="${T("Photo du ticket", "Receipt photo", "Foto des Belegs")}"><img src="${K.vue.url}" alt=""></div><ul>${t.lignes.map((x, i) => droite(x, i)).join("")}</ul></div>`;
  return `${titres}<ul class="tk-cote">${t.lignes.map((x, i) => droite(x, i, a.bandes[i] ? bande(a, a.bandes[i]) : `<span class="tk-bout tk-vide">${T("Pas vu sur la photo", "Not seen on the photo", "Nicht auf dem Foto")}</span>`)).join("")}</ul>`;
}
let I = -1;
function voletLigne(i) {
  I = i; const x = i < 0 ? { nom: "", prix: 0, n: 1, poids: 0, remise: 0, alimentaire: true, lieu: "frigo" } : K.t.lignes[i], c = x.contenance || {};
  volet(`${tete(i < 0 ? T("Un article", "An item", "Ein Artikel") : T("Corriger", "Edit", "Korrigieren"))}${i >= 0 && K.vue ? (() => { const a = aligner(K.t.lignes, K.vue.lignes); return a.bandes[i] ? `<div class="tk-loupe">${bande(a, a.bandes[i])}</div>` : ""; })() : ""}<form id="fligne"><label class="champ">${T("Produit", "Product", "Produkt")}<input id="ln" value="${esc(x.nom)}" autocomplete="off" required></label><div class="deux"><label class="champ">${T("Prix payé", "Price paid", "Bezahlt")}<input id="lp" inputmode="decimal" value="${x.prix ? chf(net(x)) : ""}" required></label><label class="champ">${T("Promo", "Offer", "Aktion")}<input id="lr" inputmode="decimal" value="${x.remise ? chf(x.remise) : ""}" placeholder="0"></label></div>
  <div class="deux"><label class="champ">${T("Achetés", "Bought", "Gekauft")}<input id="lq" inputmode="numeric" value="${x.n || 1}"></label>${sontOeufs(x.nom) ? `<label class="champ">${T("Œufs par boîte", "Eggs per box", "Eier pro Packung")}<input id="lc" inputmode="numeric" value="${c.u === "oeuf" ? c.n : ""}" placeholder="?"></label>` : `<label class="champ">${T("Poids, volume", "Weight, volume", "Gewicht, Volumen")}<input id="lc" value="${x.poids ? x.poids + " g" : c.n && c.u !== "oeuf" ? c.n + " " + c.u : ""}" placeholder="500 g"></label>`}</div>
  <div class="rayons serre"><button type="button" data-a="lfood" data-v="1" aria-pressed="${x.alimentaire !== false}">${ic("couverts", 20)}${T("À manger", "Food", "Essen")}</button><button type="button" data-a="lfood" data-v="" aria-pressed="${x.alimentaire === false}">${ic("menage", 20)}${T("Maison", "Home", "Haushalt")}</button></div>
  <div class="deux">${i < 0 ? "" : `<button type="button" class="second" data-a="lsuppr">${T("Retirer", "Remove", "Entfernen")}</button>`}<button class="go">${T("OK", "OK", "OK")}</button></div></form>`);
}
export function enregistrerLigne() {
  const v = (s) => $(s).value.trim(), n = (s) => +v(s).replace(",", ".") || 0, a = I < 0 ? {} : K.t.lignes[I], nom = v("#ln"), nb = parseInt(v("#lc")) || 0, c = sontOeufs(nom) ? (nb > 0 && nb < 100 ? { n: nb, u: "oeuf" } : null) : contenance(v("#lc")), alimentaire = $("[data-a=lfood][aria-pressed=true]").dataset.v === "1", r = Math.abs(n("#lr"));
  const x = { ...a, nom, brut: a.brut || nom, cle: a.cle || cleDe(nom), prix: Math.round((n("#lp") + r) * 100) / 100, remise: r, n: Math.max(1, Math.round(n("#lq")) || 1), poids: a.poids && c?.u === "g" ? c.n : 0, contenance: a.poids && c?.u === "g" ? null : c, alimentaire, lieu: a.lieu || rayonDe(nom).lieu, doute: false };
  if (I < 0) K.t.lignes.push(x); else K.t.lignes[I] = x;
  if (nom !== joli(x.brut) || alimentaire !== (rayonDe(nom).rayon !== "maison") || c) { const { maj, ...p } = P.lire(x.cle) || {}; P.ecrire({ [x.cle]: { ...p, nom, alimentaire, lieu: x.lieu, ...(x.contenance && { contenance: x.contenance }) } }); } // retenu pour les prochains tickets
  fermer(); redessiner();
}
function garderTicket(bis) {
  const t = { ...K.t, ...(bis && { bis }) }, id = numero(t), a = L.lire(id);
  if (a && id !== K.id && !bis) return volet(`${tete(T("Déjà enregistré", "Already saved", "Schon gespeichert"))}<p class="aide">${esc(t.magasin)} · ${jj(t.date)} · ${chf(t.total || somme(t))} CHF</p><div class="deux"><button class="second" data-a="tbis">${T("C’est un autre", "It’s another one", "Ein anderer")}</button><button class="go" data-a="tremplacer">${T("Remplacer", "Replace", "Ersetzen")}</button></div>`);
  finir(t, id);
}
function finir(t, id) {
  const { maj, id: _, ...x } = t, venu = K.scan, deja = !!L.lire(id), d = L.ecrire({ ...(K.id && K.id !== id && { [K.id]: null }), [id]: x }), o = venu ? oterScan(venu) : () => {}, nouveau = !K.id, l = t.lignes.filter((y) => y.alimentaire !== false); K = neuf(); fermer();
  const m = new Map(); for (const y of l) { const k = y.cle || y.nom, z = m.get(k); if (z) z.n = (z.n || 1) + (y.n || 1), z.poids += y.poids || 0; else m.set(k, { ...y }); } // deux lignes du même produit : une seule tuile, 2
  const aRanger = [...m.values()].map((y) => ({ nom: y.nom, q: y.poids ? y.poids + " g" : y.contenance ? y.contenance.n * (y.n || 1) + (y.contenance.u === "oeuf" ? "" : " " + y.contenance.u) : y.n > 1 ? String(y.n) : "", lieu: y.lieu }));
  // Venu du chat et vérifié ici : un seul accord suffit, tout se range. Un ticket déjà compté redemande, pour ne rien ranger deux fois.
  if (venu && !deja && l.length) { const r = mettreEnReserve(aRanger); aller("#/reserves"); return dire(`${T("Ticket enregistré", "Receipt saved", "Beleg gespeichert")} · ${aRanger.length} ${T("rangés.", "stored.", "eingeräumt.")}`, () => { r(); d(); o(); redessiner(); }); }
  aller("#/budget");
  if (nouveau && l.length) setTimeout(() => verifier(aRanger, undefined, T("Ticket enregistré. Tout ranger dans tes réserves ?", "Receipt saved. Store it all?", "Beleg gespeichert. Alles einräumen?")), 60); else dire(T("Ticket enregistré.", "Receipt saved.", "Beleg gespeichert."), () => { d(); o(); redessiner(); });
}

// ---------- Budget ----------
const VIDE = () => `${hautA8("#/reserves")}<div class="accueil"><h1>Budget</h1><div class="bientot petit">${ic("ticket", 44)}<p>${T("Ajoute un premier ticket.", "Add a first receipt.", "Füge einen ersten Beleg hinzu.")}</p></div><a class="go plein-l" href="#/ticket">${ic("plus", 22)}${T("Ajouter un ticket", "Add a receipt", "Beleg hinzufügen")}</a></div><div class="pied"></div>${dock("reserves")}`;
export function vueBudget() {
  const l = tickets(); if (!l.length) return VIDE();
  const auj = aujourdhui(), mois = auj.slice(0, 8) + "01", d = depenses(l, mois, auj), r = repere(l, auj), pr = produitsDe(l, produit), c = consomme(pr, mois, auj), liste = aAcheter().filter((x) => rayonDe(x.nom).rayon !== "maison"), v = prevoir(liste, pr);
  const sem = [3, 2, 1, 0].map((n) => { const a = plusTard(auj, -7 * n), de = plusTard(a, -6); return [de, depenses(l, de, a).food]; }), max = Math.max(...sem.map(([, x]) => x), r.semaine || 0, 1), nomMois = new Intl.DateTimeFormat({ fr: "fr-CH", en: "en-GB", de: "de-CH" }[langueUI()], { timeZone: "UTC", month: "long" }).format(Date.parse(auj + "T00:00:00Z"));
  return `${hautA8("#/reserves")}<div class="accueil"><h1>Budget</h1>
  <section class="repere">${r.etat === "observe" ? `<div class="rond-t" style="--p:${(r.jour / r.sur).toFixed(3)}"><strong>${r.jour}/${r.sur}</strong></div><p><b>${T("On observe", "Observing", "Wir beobachten")}</b><br>${T("Aucun plafond le premier mois.", "No cap in the first month.", "Kein Limit im ersten Monat.")}</p>` : `<div class="rond-t"><strong>${rond(r.semaine)}</strong><span>CHF</span></div><p><b>${T("Ton repère par semaine", "Your weekly baseline", "Dein Wochenwert")}</b><br>${r.actuel === undefined ? T("Comparaison dans quelques jours.", "Comparison in a few days.", "Vergleich in einigen Tagen.") : `${T("Ces 4 semaines", "Last 4 weeks", "Letzte 4 Wochen")} : ${rond(r.actuel)} CHF${Math.abs(r.ecart) >= 1 ? ` · ${r.ecart > 0 ? "−" : "+"}${rond(Math.abs(r.ecart))}` : ""}`}</p>`}</section>
  <section class="barres" role="img" aria-label="${T("Nourriture par semaine", "Food per week", "Essen pro Woche")} : ${sem.map(([a, x]) => `${jj(a)} ${rond(x)} CHF`).join(", ")}">${sem.map(([a, x]) => `<div><strong>${rond(x)}</strong><i style="height:${Math.round(x / max * 88)}px"></i><span>${jj(a)}</span></div>`).join("")}</section>
  <h2>${nomMois[0].toUpperCase() + nomMois.slice(1)}</h2>
  <div class="trois"><div>${ic("ticket", 26)}<strong>${rond(d.food)}</strong><span>${T("Payé", "Paid", "Bezahlt")}</span></div><div class="est">${ic("couverts", 26)}<strong>${c.connus ? "≈ " + rond(c.chf) : "–"}</strong><span>${T("Mangé", "Eaten", "Gegessen")}</span></div><div class="est">${ic("panier", 26)}<strong>${liste.length > v.sans ? "≈ " + rond(v.chf) : "–"}</strong><span>${T("Prévu", "Planned", "Geplant")}</span></div></div>
  <p class="aide">${[`CHF, ${T("nourriture seule", "food only", "nur Essen")}`, d.autre && `${T("maison", "home", "Haushalt")} ${rond(d.autre)}`, d.flou && Math.abs(d.flou) >= 1 && `${T("non lu", "unread", "nicht gelesen")} ${rond(d.flou)}`, d.remises >= 1 && `${T("promos", "offers", "Aktionen")} −${rond(d.remises)}`, c.sans && `${c.sans} ${T(c.sans > 1 ? "produits sans durée connue" : "produit sans durée connue", "without known duration", "ohne bekannte Dauer")}`, v.sans && `${v.sans} ${T("courses sans prix", "items without price", "Einkäufe ohne Preis")}`].filter(Boolean).join(" · ")}</p>
  <section><div class="titre"><h2>${T("Produits", "Products", "Produkte")}</h2><button class="texte" data-a="btousp">${ouvert ? T("Moins", "Less", "Weniger") : T("Tous", "All", "Alle")}</button></div><ul class="lignes-t">${pr.filter((p) => p.alimentaire).sort((a, b) => b.achats.length - a.achats.length || b.achats.at(-1).prix - a.achats.at(-1).prix).slice(0, ouvert ? 200 : 6).map((p) => { const a = p.achats.at(-1), m = meilleur(p); return `<li><button class="carre" data-a="prod" data-v="${esc(p.cle)}" aria-label="${T("Corriger", "Edit", "Korrigieren")} ${esc(p.nom)}">${visuel(p.nom, 28)}</button><button class="n-t" data-a="prod" data-v="${esc(p.cle)}">${esc(p.nom)}<small>${m ? `${esc(m.magasin)} ${chf(m.chf)} &lt; ${esc(m.autre)} ${chf(m.cher)} / ${parU(m.u)}` : a.unitaire ? `${chf(a.unitaire.chf)} / ${parU(a.unitaire.u)}` : esc(a.magasin)}</small></button><strong>${p.duree ? `${p.dite ? "" : "≈ "}${p.duree} ${T("j", "d", "T.")}` : "?"}</strong></li>`; }).join("")}</ul></section>
  <section><div class="titre"><h2>${T("Tickets", "Receipts", "Kassenzettel")}</h2></div>${l.slice(0, 30).map((t) => `<a class="ligne" href="#/ticket/${encodeURIComponent(numero(t))}"><span>${esc(t.magasin || "?")} · ${jj(t.date)}</span><b>${chf(t.total || somme(t))}</b>${ic("suite", 18)}</a>`).join("")}</section></div><div class="pied"></div>
  <div class="barre sur-dock"><a class="go" href="#/ticket">${ic("plus", 22)}${T("Ajouter un ticket", "Add a receipt", "Beleg hinzufügen")}</a></div>${dock("reserves")}`;
}
function voletProduit(cle) {
  const p = produitsDe(tickets(), produit).find((x) => x.cle === cle); if (!p) return;
  volet(`${tete(esc(p.nom))}<ul class="lignes-t histo">${p.achats.slice(-5).reverse().map((a) => `<li><span class="n-t">${esc(a.magasin)} · ${jj(a.date)}${a.unitaire || a.remise ? `<small>${[a.unitaire && `${chf(a.unitaire.chf)} / ${parU(a.unitaire.u)}`, a.remise && `${T("promo", "offer", "Aktion")} −${chf(a.remise)}`].filter(Boolean).join(" · ")}</small>` : ""}</span><strong>${chf(a.prix)}</strong></li>`).join("")}</ul>
  <form id="fproduit" data-cle="${esc(cle)}"><label class="champ">${T("Nom", "Name", "Name")}<input id="pn" value="${esc(p.nom)}" required></label><label class="champ">${T("Un achat dure combien de jours ?", "How many days does one last?", "Wie viele Tage reicht ein Kauf?")}<input id="pd" inputmode="numeric" value="${p.dite ? p.duree : ""}" placeholder="${p.duree ? `≈ ${p.duree}` : "?"}"></label><button class="go plein-l">${T("Enregistrer", "Save", "Speichern")}</button></form>`);
}
export function enregistrerProduit(f) {
  const cle = f.dataset.cle, { maj, ...a } = P.lire(cle) || {}, d = Math.min(730, Math.max(0, parseInt($("#pd").value) || 0)), y = { ...a, nom: $("#pn").value.trim() || a.nom, duree: d }, defaire = P.ecrire({ [cle]: y }); fermer(); redessiner(); dire(T("Enregistré.", "Saved.", "Gespeichert."), () => { defaire(); redessiner(); });
}
export const actionsTickets = {
  scanticket(v) { const x = scan(v); if (!x?.ticket) return; if (K?.scan !== v) K = { ...neuf(), t: cumuler(reconnaitre(x.ticket, produit)), scan: v }; aller("#/ticket"); },
  tcoller() { volet(`${tete(T("Coller le texte", "Paste text", "Text einfügen"))}<form id="fcolle"><label class="champ"><textarea id="ttexte" rows="8" aria-label="${T("Texte du ticket", "Receipt text", "Belegtext")}" placeholder="LIDL …"></textarea></label><button class="go plein-l">${T("Lire", "Read", "Lesen")}</button></form>`); $("#ttexte").focus(); },
  tligne(v) { voletLigne(+v); }, tajout() { voletLigne(-1); }, lfood(v, b) { b.parentElement.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x === b))); },
  lsuppr() { const x = K.t.lignes[I], i = I; K.t.lignes.splice(i, 1); fermer(); redessiner(); const t = K.t; dire(T("Ligne retirée.", "Line removed.", "Zeile entfernt."), () => { t.lignes.splice(i, 0, x); redessiner(); }); },
  tenligne() { enLigne(); }, tgarder() { garderTicket(); }, tremplacer() { finir(K.t, numero(K.t)); }, tbis() { let n = 2; while (L.lire(numero({ ...K.t, bis: n }))) n++; garderTicket(n); },
  tsupprimer() { const d = L.ecrire({ [K.id]: null }); K = neuf(); aller("#/budget"); dire(T("Ticket supprimé.", "Receipt deleted.", "Beleg gelöscht."), () => { d(); redessiner(); }); },
  btousp() { ouvert = ouvert ? "" : "1"; redessiner(); }, prod(v) { voletProduit(v); },
};
export { LIEUX, nomLieu };
