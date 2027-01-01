// Muse : l'assistant de Meta lit Instagram avec ton compte et pose la recette dans ta Bibliothèque.
// La clé est créée ici, montrée une seule fois ; le carnet n'en garde que l'empreinte (household/recettes_cles/muse).
import { esc, ic, S, dire, aller, enTete, croix, lienSur } from "./noyau.js";
import { session, docs, ADRESSE_MUSE } from "./nuage.js";

const CLE = "mijote.museconnexion.v1", MUSE = "https://muse.ai/";
const lire = () => { try { return JSON.parse(localStorage.getItem(CLE)) || {}; } catch { return {}; } };
let M = lire(), copie = {}; // M = { cree, relie, vu, derniere }
const noter = (d) => { M = d; try { localStorage.setItem(CLE, JSON.stringify(d)); } catch { /* sans importance */ } };
const DEMANDE = `Create a Custom Connector for a remote MCP server, then connect to it:
- Name: Core Memory Meals
- Transport: remote streamable HTTP
- URL: ${ADRESSE_MUSE}
- Auth: API key sent in the x-api-key header
Open the secure credentials store so I can enter the API key there, not in this chat. Then list its tools to confirm the connection works. Réponds-moi en français.`;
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
  try { await navigator.clipboard.writeText(texte); } catch { dire("Copie impossible sur ce navigateur."); return false; }
  copie[quoi] = true; return true;
}
async function nouvelleCle() {
  const b = crypto.getRandomValues(new Uint8Array(32)), cle = "cmm_" + btoa(String.fromCharCode(...b)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const h = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(cle));
  return { cle, hash: [...new Uint8Array(h)].map((x) => x.toString(16).padStart(2, "0")).join("") };
}
export const actionsMuse = {
  async musedemande() { if (await copier(DEMANDE, "demande")) { S.rendu(); dire("Copié. Colle-le dans Muse."); } },
  async musecle(_, b) {
    if (!(await session().catch(() => null))) return dire("Connecte-toi une fois sur le tableau de bord.");
    if (M.relie && !confirm("Créer une nouvelle clé ? L’ancienne ne marchera plus.")) return;
    b.disabled = true; const { cle, hash } = await nouvelleCle();
    if (!(await copier(cle, "cle"))) { b.disabled = false; return; }
    try { const cree = Date.now(); await docs.ecrire([{ coll: "recettes_cles", id: "muse", data: { hash, cree } }]); noter({ cree, relie: 0, vu: 0, derniere: "" }); dire("Clé copiée. Colle-la dans la fenêtre sécurisée de Muse."); }
    catch { copie.cle = false; navigator.clipboard.writeText("").catch(() => {}); dire("Pas de réseau : la clé n’est pas créée. Réessaie."); }
    S.rendu();
  },
  async musecouper() {
    if (!confirm("Déconnecter Muse ? Il ne pourra plus rien ajouter.")) return;
    try { await docs.ecrire([{ coll: "recettes_cles", id: "muse", data: { supprime: true, hash: "", cree: Date.now() } }]); copie = {}; noter({}); S.rendu(); dire("Muse est déconnecté."); }
    catch { dire("Pas de réseau : Muse est encore connecté. Réessaie."); }
  },
  // Recette bloquée : la demande est copiée avec le lien, il reste à la coller dans Muse.
  async demandermuse(lien) {
    if (!M.relie) return aller("#/muse");
    if (await copier(`Lis cette publication en entier : vidéo, texte à l’écran, voix, légende, commentaires, puis le site du créateur. Mets ensuite la recette dans Core Memory Meals, sans rien inventer.\n${lien}`, "x")) { dire("Copié. Colle-le dans Muse."); open(MUSE, "_blank", "noopener"); }
  },
};

// Un seul bouton orange à la fois : copier, ouvrir Muse, puis la clé.
addEventListener("click", (e) => { if (e.target.closest?.("[data-muse]")) { copie.ouvert = true; setTimeout(() => location.hash === "#/muse" && S.rendu(), 300); } });
const jour = (t) => { const n = Math.floor((new Date().setHours(0, 0, 0, 0) - new Date(t).setHours(0, 0, 0, 0)) / 864e5); return n <= 0 ? "aujourd’hui" : n === 1 ? "hier" : `il y a ${n} jours`; };
export const etatTexte = () => (M.vu ? `« ${M.derniere} », ${jour(M.vu)}.` : M.relie ? "Relié. Envoie-lui un Reel." : M.cree ? "Clé créée. Muse ne s’est pas encore connecté." : "Envoie un Reel à Muse, la recette arrive ici.");
const pas = (n, fait, titre, texte, boutons) => `<li class="${fait ? "fait" : ""}"><i>${fait ? ic("ok", 20) : n}</i><div><b>${titre}</b><p>${texte}</p>${boutons}</div></li>`;
export function vueMuse() {
  const relie = !!M.relie, ouvrir = !relie && copie.demande && (!copie.ouvert || copie.cle), cle = !relie && copie.demande && copie.ouvert && !copie.cle;
  return `${enTete(croix("#/reglages", "Revenir aux réglages"), "Muse")}<section class="fiche"><h2 class="nom">${relie ? "Muse est relié" : "Relie Muse à ta Bibliothèque"}</h2><p class="src">${esc(etatTexte())}</p>
  <ol class="pasmuse">${pas(1, relie || copie.demande, "Présente ton app à Muse", "Copie, puis colle dans Muse.", `<div class="deux"><button class="${copie.demande || relie ? "second" : "go"}" data-a="musedemande">Copier</button><a class="${ouvrir ? "go" : "second"}" data-muse href="${MUSE}" target="_blank" rel="noopener">Ouvrir Muse</a></div>`)}
  ${pas(2, relie, "Donne-lui la clé", "Dans sa fenêtre sécurisée, jamais dans le chat.", `<button class="${cle ? "go" : "second"}" data-a="musecle">${M.cree ? "Copier une nouvelle clé" : "Copier la clé"}</button>`)}
  ${pas(3, !!M.vu, "Envoie-lui un Reel", "« Mets cette recette dans mon app. »", relie ? `<a class="go" href="${MUSE}" target="_blank" rel="noopener">Ouvrir Muse</a>` : "")}</ol>
  <p class="note">Muse peut seulement ajouter une recette. Il ne voit pas ton carnet et ne peut rien effacer.</p>
  ${M.cree ? `<div class="actes"><button data-a="musecouper">${ic("x", 18)}Déconnecter Muse</button></div>` : ""}</section>`;
}
