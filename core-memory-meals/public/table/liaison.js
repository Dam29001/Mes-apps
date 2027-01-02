// Les recettes, repas, photos, courses et réserves passent par le même foyer.
// Seule la session Mes-apps donne accès à Supabase. Le fichier de démo reste isolé.
import { session, accesFoyer, docs } from "./nuage.js";
import { synchroniser, ic, dire } from "./noyau.js";
import { synchroniserPartages } from "./partage.js";
import { synchroniserPlats } from "./assiettes.js";
import { T, locale } from "./textes.js";

const demo = document.documentElement.hasAttribute("data-demo");
let controle = 0;
let etat = demo ? "demo" : "local", derniere = "", repere = "", enCours, reprise, differe, aEnvoyer = 0;
const textes = {
  demo:[T("Démonstration locale", "Local demo", "Lokale Demo"),T("Cet essai reste sur cet appareil. Le partage utilise le compte familial dans Ma Table.", "This trial stays on this device. Sharing uses the family account in Ma Table.", "Dieser Test bleibt auf diesem Gerät. Zum Teilen dient das Familienkonto in Ma Table.")],
  local:[T("Sur cet appareil", "On this device", "Auf diesem Gerät"),T("Connecte-toi au tableau de bord familial pour partager ton carnet.", "Sign in on the family dashboard to share your recipe book.", "Melde dich im Familien-Dashboard an, um dein Rezeptbuch zu teilen.")],
  refuse:[T("Accès au foyer requis", "Household access needed", "Zugang zum Haushalt nötig"),T("Ce compte n’est pas membre du foyer. Le partage est suspendu.", "This account is not a member of the household. Sharing is paused.", "Dieses Konto gehört nicht zum Haushalt. Das Teilen ist pausiert.")],
  attente:[T("Synchronisation en attente", "Sync pending", "Synchronisierung ausstehend"),T("Nouvel essai automatique dès que la connexion le permet.", "It tries again automatically when the connection allows.", "Neuer Versuch automatisch, sobald die Verbindung es erlaubt.")],
  pause:[T("Hors ligne", "Offline", "Offline"),T("Les modifications locales seront reprises au retour du réseau.", "Your changes will be sent when you are back online.", "Deine Änderungen werden gesendet, sobald du wieder online bist.")],
  lecture:[T("Synchronisation…", "Syncing…", "Synchronisierung…"),T("Vérification des changements du foyer.", "Checking the household’s changes.", "Änderungen des Haushalts werden geprüft.")],
  partage:[T("Carnet familial à jour", "Family recipe book up to date", "Familien-Rezeptbuch aktuell"),T("Les favoris sont liés à ton profil.", "Favourites belong to your own profile.", "Favoriten gehören zu deinem Profil.")],
};
export function blocFamille() {
  const [titre,description] = textes[etat];
  return `<div id="etat-famille"><p class="ligne" role="status">${ic(etat==="partage"?"ok":"famille",23)}<b>${titre}</b></p>
    <p class="aide">${description}${derniere?T(" Dernière vérification à "," Last checked at "," Zuletzt geprüft um ")+derniere+".":""}</p>
    ${demo?"":`<p class="aide">${T("En commun · recettes, photos, planning, réserves, courses et tickets.", "Shared · recipes, photos, planner, pantry, shopping and receipts.", "Gemeinsam · Rezepte, Fotos, Wochenplan, Vorrat, Einkauf und Kassenzettel.")}</p>`}
    ${demo?"":etat==="local"||etat==="refuse"?`<a class="second" href="../../">${T("Tableau de bord familial", "Family dashboard", "Familien-Dashboard")}</a>`:
    `<button data-a="actualiserFamille" class="second plein-l" ${etat==="lecture"?"disabled":""}>${ic("tour",22)}${T("Synchroniser maintenant", "Sync now", "Jetzt synchronisieren")}</button>`}
    </div>`;
}
function signaler(v) {
  etat=v;
  const b=document.querySelector("#etat-famille");
  if(b)b.outerHTML=blocFamille();
}
async function cycle(){
  if(demo)return;
  if(!navigator.onLine)return signaler("pause");
  const n=aEnvoyer;
  try{
    const s=await session();
    if(!s)return signaler("local");
    if(!await accesFoyer())return signaler("refuse");
    // Prendre le repère avant les lectures : une écriture concurrente sera revue au tour suivant.
    signaler("lecture");
    const debut=await docs.derniere();
    const [recettes,communs]=await Promise.all([synchroniser(),synchroniserPartages()]);
    const photos=await synchroniserPlats();
    if(!recettes||!communs||!photos)throw Error("En attente");
    repere=debut; controle=Date.now();
    derniere=new Date().toLocaleTimeString(locale(),{hour:"2-digit",minute:"2-digit",timeZone:"Europe/Zurich"});
    signaler(n===aEnvoyer?"partage":"attente");
  }catch{signaler(navigator.onLine?"attente":"pause")}
}
export function actualiserFamille(manuel=false){
  if(demo)return;
  if(enCours){reprise=true;return enCours}
  clearTimeout(differe);
  enCours=cycle().finally(()=>{
    enCours=null;
    if(reprise){reprise=false;differe=setTimeout(actualiserFamille,300)}
    else if(manuel)dire(textes[etat][0]);
  });
  return enCours;
}
export function suivreFamille(){
  if(demo)return;
  addEventListener("partage-local",()=>{
    aEnvoyer++;signaler(navigator.onLine?"attente":"pause");
    clearTimeout(differe);differe=setTimeout(actualiserFamille,320);
  });
  addEventListener("offline",()=>signaler("pause"));
  addEventListener("carnet",e=>{
    if(derniere && e.detail?.includes?.("recettes_planning") && !document.hidden && !document.querySelector("dialog[open]"))
      dire(T("Le planning familial a changé.", "The family planner has changed.", "Der Familien-Wochenplan wurde geändert."));
  });
  setInterval(async()=>{
    if(enCours||document.hidden||!navigator.onLine)return;
    try {
      if(etat==="local"&&!(await session()))return;
      if(etat!=="partage"||Date.now()-controle>=300000||await docs.derniere()!==repere)await actualiserFamille();
    }catch{signaler("attente")}
  },30000);
}
