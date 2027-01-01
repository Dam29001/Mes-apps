// Muse : l'assistant de Meta lit Instagram avec ton compte et pose la recette dans ta Bibliothèque.
// La clé est créée ici, montrée une seule fois ; le carnet n'en garde que l'empreinte (household/recettes_cles/muse).
import { esc, ic, S, dire, aller, enTete, croix, lienSur } from "./noyau.js";
import { session, docs, ADRESSE_MUSE } from "./nuage.js";
import { T } from "./textes.js";

const CLE = "mijote.museconnexion.v1", MUSE = "https://muse.ai/";
const lire = () => { try { return JSON.parse(localStorage.getItem(CLE)) || {}; } catch { return {}; } };
let M = lire(), copie = {}; // M = { cree, relie, vu, derniere }
const noter = (d) => { M = d; try { localStorage.setItem(CLE, JSON.stringify(d)); } catch { /* sans importance */ } };
const DEMANDE = `Create a Custom Connector for a remote MCP server, then connect to it:
- Name: Core Memory Meals
- Transport: remote streamable HTTP
- URL: ${ADRESSE_MUSE}
- Auth: API key sent in the x-api-key header
Open the secure credentials store so I can enter the API key there, not in this chat. Then list its tools to confirm the connection works. ${T("Réponds-moi en français.", "Answer me in English.", "Antworte mir auf Deutsch.")}`;
export const museRelie = () => !!M.relie;

// L'état vient du carnet commun : Muse y laisse la date de sa connexion et le nom de sa dernière recette.
export async function etatMuse() {
  try {
    if (!(await session())) return;
    const d = (await docs.lire("recettes_cles", "muse"))[0]?.data, avant = JSON.stringify(M);
    noter(d && !d.supprime ? { cree: d.cree, relie: d.relie || 0, vu: d.vu || 0, derniere: d.derniere || "" } : {});
    if (JSON.stringify(M) !== avant) dispatchEvent(new Event("carnet"));
  } catch { /* hors ligne */ }
}
async function copier(texte, quoi) {
  try { await navigator.clipboard.writeText(texte); } catch { dire(T("Copie impossible sur ce navigateur.", "Can’t copy in this browser.", "Kopieren geht in diesem Browser nicht.")); return false; }
  copie[quoi] = true; return true;
}
async function nouvelleCle() {
  const b = crypto.getRandomValues(new Uint8Array(32)), cle = "cmm_" + btoa(String.fromCharCode(...b)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const h = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(cle));
  return { cle, hash: [...new Uint8Array(h)].map((x) => x.toString(16).padStart(2, "0")).join("") };
}
export const actionsMuse = {
  async musedemande() { if (await copier(DEMANDE, "demande")) { S.rendu(); dire(T("Copié. Colle-le dans Muse.", "Copied. Paste it into Muse.", "Kopiert. Füge es in Muse ein.")); } },
  async musecle(_, b) {
    if (!(await session().catch(() => null))) return dire(T("Connecte-toi une fois sur le tableau de bord.", "Sign in once on the dashboard.", "Melde dich einmal im Dashboard an."));
    if (M.relie && !confirm(T("Créer une nouvelle clé ? L’ancienne ne marchera plus.", "Create a new key? The old one will stop working.", "Neuen Schlüssel erstellen? Der alte funktioniert dann nicht mehr."))) return;
    b.disabled = true; const { cle, hash } = await nouvelleCle();
    if (!(await copier(cle, "cle"))) { b.disabled = false; return; }
    try { const cree = Date.now(); await docs.ecrire([{ coll: "recettes_cles", id: "muse", data: { hash, cree } }]); noter({ cree, relie: 0, vu: 0, derniere: "" }); dire(T("Clé copiée. Colle-la dans la fenêtre sécurisée de Muse.", "Key copied. Paste it into Muse’s secure window.", "Schlüssel kopiert. Füge ihn in das sichere Fenster von Muse ein.")); }
    catch { copie.cle = false; navigator.clipboard.writeText("").catch(() => {}); dire(T("Pas de réseau : la clé n’est pas créée. Réessaie.", "No network: the key was not created. Try again.", "Kein Netz: Der Schlüssel wurde nicht erstellt. Versuch es nochmals.")); }
    S.rendu();
  },
  async musecouper() {
    if (!confirm(T("Déconnecter Muse ? Il ne pourra plus rien ajouter.", "Disconnect Muse? It won’t be able to add anything.", "Muse trennen? Es kann dann nichts mehr hinzufügen."))) return;
    try { await docs.ecrire([{ coll: "recettes_cles", id: "muse", data: { supprime: true, hash: "", cree: Date.now() } }]); copie = {}; noter({}); S.rendu(); dire(T("Muse est déconnecté.", "Muse is disconnected.", "Muse ist getrennt.")); }
    catch { dire(T("Pas de réseau : Muse est encore connecté. Réessaie.", "No network: Muse is still connected. Try again.", "Kein Netz: Muse ist noch verbunden. Versuch es nochmals.")); }
  },
  // Recette bloquée : la demande est copiée avec le lien, il reste à la coller dans Muse.
  async demandermuse(lien) {
    if (!M.relie) return aller("#/muse");
    if (await copier(`${T("Lis cette publication en entier : vidéo, texte à l’écran, voix, légende, commentaires, puis le site du créateur. Mets ensuite la recette dans Core Memory Meals, sans rien inventer.", "Read this whole post: video, on-screen text, voice, caption, comments, then the creator’s website. Then put the recipe in Core Memory Meals, without making anything up.", "Lies diesen ganzen Beitrag: Video, Text im Bild, Stimme, Bildtext, Kommentare, dann die Website des Creators. Leg das Rezept danach in Core Memory Meals ab, ohne etwas zu erfinden.")}\n${lien}`, "x")) { dire(T("Copié. Colle-le dans Muse.", "Copied. Paste it into Muse.", "Kopiert. Füge es in Muse ein.")); open(MUSE, "_blank", "noopener"); }
  },
};

// Un seul bouton orange à la fois : copier, ouvrir Muse, puis la clé.
addEventListener("click", (e) => { if (e.target.closest?.("[data-muse]")) { copie.ouvert = true; setTimeout(() => location.hash === "#/muse" && S.rendu(), 300); } });
const jour = (t) => { const n = Math.floor((new Date().setHours(0, 0, 0, 0) - new Date(t).setHours(0, 0, 0, 0)) / 864e5); return n <= 0 ? T("aujourd’hui", "today", "heute") : n === 1 ? T("hier", "yesterday", "gestern") : T(`il y a ${n} jours`, `${n} days ago`, `vor ${n} Tagen`); };
export const etatTexte = () => (M.vu ? `${T(`« ${M.derniere} »`, `“${M.derniere}”`, `„${M.derniere}“`)}, ${jour(M.vu)}.` : M.relie ? T("Relié. Envoie-lui un Reel.", "Connected. Send it a Reel.", "Verbunden. Schick ihm ein Reel.") : M.cree ? T("Clé créée. Muse ne s’est pas encore connecté.", "Key created. Muse has not connected yet.", "Schlüssel erstellt. Muse hat sich noch nicht verbunden.") : T("Envoie un Reel à Muse, la recette arrive ici.", "Send Muse a Reel, the recipe lands here.", "Schick Muse ein Reel, das Rezept kommt hierher."));
const pas = (n, fait, titre, texte, boutons) => `<li class="${fait ? "fait" : ""}"><i>${fait ? ic("ok", 20) : n}</i><div><b>${titre}</b><p>${texte}</p>${boutons}</div></li>`;
export function vueMuse() {
  const relie = !!M.relie, ouvrir = !relie && copie.demande && (!copie.ouvert || copie.cle), cle = !relie && copie.demande && copie.ouvert && !copie.cle;
  return `${enTete(croix("#/reglages", T("Revenir aux réglages", "Back to settings", "Zurück zu den Einstellungen")), "Muse")}<section class="fiche"><h2 class="nom">${relie ? T("Muse est relié", "Muse is connected", "Muse ist verbunden") : T("Relie Muse à ta Bibliothèque", "Connect Muse to your Library", "Verbinde Muse mit deiner Bibliothek")}</h2><p class="src">${esc(etatTexte())}</p>
  <ol class="pasmuse">${pas(1, relie || copie.demande, T("Présente ton app à Muse", "Introduce your app to Muse", "Stell Muse deine App vor"), T("Copie, puis colle dans Muse.", "Copy, then paste into Muse.", "Kopieren, dann in Muse einfügen."), `<div class="deux"><button class="${copie.demande || relie ? "second" : "go"}" data-a="musedemande">${T("Copier", "Copy", "Kopieren")}</button><a class="${ouvrir ? "go" : "second"}" data-muse href="${MUSE}" target="_blank" rel="noopener">${T("Ouvrir Muse", "Open Muse", "Muse öffnen")}</a></div>`)}
  ${pas(2, relie, T("Donne-lui la clé", "Give it the key", "Gib ihm den Schlüssel"), T("Dans sa fenêtre sécurisée, jamais dans le chat.", "In its secure window, never in the chat.", "Im sicheren Fenster, nie im Chat."), `<button class="${cle ? "go" : "second"}" data-a="musecle">${M.cree ? T("Copier une nouvelle clé", "Copy a new key", "Neuen Schlüssel kopieren") : T("Copier la clé", "Copy the key", "Schlüssel kopieren")}</button>`)}
  ${pas(3, !!M.vu, T("Envoie-lui un Reel", "Send it a Reel", "Schick ihm ein Reel"), T("« Mets cette recette dans mon app. »", "“Put this recipe in my app.”", "„Leg dieses Rezept in meine App.“"), relie ? `<a class="go" href="${MUSE}" target="_blank" rel="noopener">${T("Ouvrir Muse", "Open Muse", "Muse öffnen")}</a>` : "")}</ol>
  <p class="note">${T("Muse peut seulement ajouter une recette. Il ne voit pas ton carnet et ne peut rien effacer.", "Muse can only add a recipe. It can’t see your recipe book or delete anything.", "Muse kann nur ein Rezept hinzufügen. Es sieht dein Rezeptbuch nicht und kann nichts löschen.")}</p>
  ${M.cree ? `<div class="actes"><button data-a="musecouper">${ic("x", 18)}${T("Déconnecter Muse", "Disconnect Muse", "Muse trennen")}</button></div>` : ""}</section>`;
}
