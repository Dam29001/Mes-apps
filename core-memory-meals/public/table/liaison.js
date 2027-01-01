// Les recettes, repas, photos, courses et réserves passent par le même foyer.
// Seule la session Mes-apps donne accès à Supabase. Le fichier de démo reste isolé.
import { session, accesFoyer, docs } from "./nuage.js";
import { synchroniser, ic, dire } from "./noyau.js";
import { synchroniserPartages } from "./partage.js";
import { synchroniserPlats } from "./assiettes.js";

const demo = document.documentElement.hasAttribute("data-demo");
let controle = 0;
let etat = demo ? "demo" : "local", derniere = "", repere = "", enCours, reprise, differe, aEnvoyer = 0;
const textes = {
  demo:["Démonstration locale","Cet essai reste sur cet appareil. Le partage utilise le compte familial dans Ma Table."],
  local:["Sur cet appareil","Connecte-toi au tableau de bord familial pour partager ton carnet."],
  refuse:["Accès au foyer requis","Ce compte n’est pas membre du foyer. Le partage est suspendu."],
  attente:["Synchronisation en attente","Nouvel essai automatique dès que la connexion le permet."],
  pause:["Hors ligne","Les modifications locales seront reprises au retour du réseau."],
  lecture:["Synchronisation…","Vérification des changements du foyer."],
  partage:["Carnet familial à jour","Les favoris sont liés à ton profil."],
};
export function blocFamille() {
  const [titre,description] = textes[etat];
  return `<div id="etat-famille"><p class="ligne" role="status">${ic(etat==="partage"?"ok":"famille",23)}<b>${titre}</b></p>
    <p class="aide">${description}${derniere?" Dernière vérification à "+derniere+".":""}</p>
    ${demo?"":'<p class="aide">En commun · recettes, photos, planning, réserves, courses et tickets.</p>'}
    ${demo?"":etat==="local"||etat==="refuse"?'<a class="second" href="../../">Tableau de bord familial</a>':
    `<button data-a="actualiserFamille" class="second plein-l" ${etat==="lecture"?"disabled":""}>${ic("tour",22)}Synchroniser maintenant</button>`}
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
    derniere=new Date().toLocaleTimeString("fr-CH",{hour:"2-digit",minute:"2-digit",timeZone:"Europe/Zurich"});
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
      dire("Le planning familial a changé.");
  });
  setInterval(async()=>{
    if(enCours||document.hidden||!navigator.onLine)return;
    try {
      if(etat==="local"&&!(await session()))return;
      if(etat!=="partage"||Date.now()-controle>=300000||await docs.derniere()!==repere)await actualiserFamille();
    }catch{signaler("attente")}
  },30000);
}
