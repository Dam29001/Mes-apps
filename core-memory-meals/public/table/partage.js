// Une ligne indépendante par aliment, ticket, plat, jour… Les retraits restent des tombes.
// Hors ligne, le document local est remis en file à l'ouverture ou au retour du réseau.
import { maintenant } from "./heure.js";
import { docs, session } from "./nuage.js";
const bonne = x => x && typeof x === "object" && !Array.isArray(x);
const toutes = [], repas = ["matin", "midi", "gouter", "soir"];
const objet = x => x && !x.supprime ? x : {};
const dateDe = (ligne, r) => ligne?.majRepas?.[r] ?? ligne?.maj ?? 0;
const vientApres = (a, b, r) => dateDe(a,r) > dateDe(b,r) ||
  (dateDe(a,r) === dateDe(b,r) && String(objet(a)[r] || "") > String(objet(b)[r] || ""));
// Un déjeuner hors ligne ne doit jamais remplacer le dîner ajouté entre-temps.
function fusionJour(a,b) {
  if (!a || !b) return a || b;
  const jour = { maj: Math.max(a.maj || 0, b.maj || 0), majRepas: {} };
  for (const r of repas) {
    const x = vientApres(a,b,r) ? a : b;
    jour.majRepas[r] = dateDe(x,r);
    if (objet(x)[r]) jour[r] = x[r];
  }
  if (!repas.some(r=>jour[r])) jour.supprime=true;
  return jour;
}
const memeJour = (a,b) => !!a && !!b && repas.every(r => dateDe(a,r) === dateDe(b,r) && objet(a)[r]===objet(b)[r]);
let incidentStockage = false;
export const stockageOk = () => !incidentStockage;
export function partage(coll) {
  const cle = "mijote." + coll + ".v1", planning = coll === "recettes_planning";
  let M = {};
  try {
    const x = JSON.parse(localStorage.getItem(cle));
    if (bonne(x)) M = Object.fromEntries(Object.entries(x).filter(([, y]) => bonne(y)));
  } catch { incidentStockage = true; }
  const noter = (x) => { M = x; try { localStorage.setItem(cle, JSON.stringify(M)); } catch { incidentStockage = true; } };
  const fusion = (a,b) => planning ? fusionJour(a,b) : (!a || (b?.maj || 0) >= (a.maj || 0) ? b : a);
  const meme = (a,b) => planning ? memeJour(a,b) : !!a && !!b && a.maj===b.maj;
  let file = Promise.resolve();
  const apres = fn => (file = file.catch(()=>{}).then(fn));
  // Contrôle optimiste côté base. Relire en cas de modification par l'autre téléphone.
  async function concilier(id, ligne) {
    let change=false;
    for(let essai=0; essai<4; essai++){
      const avant = M[id], distant = ligne?.data, joint = fusion(avant,distant);
      if(!joint)return change;
      if(!meme(avant,joint)){
        noter({...M,[id]:joint}); change=true;
      }
      if(meme(joint,distant))return change;
      if(await docs.comparer(coll,id,joint,ligne?.updated_at))return change;
      ligne=(await docs.lire(coll,id))[0];
    }
    throw Error("Nouvelle modification en cours");
  }
  const l = {
    lire: id => (M[id] && !M[id].supprime ? M[id] : null),
    tous: () => Object.entries(M).filter(([, x]) => !x.supprime).map(([id, x]) => ({ ...x, id })),
    ecrire(x, t = maintenant()) {
      const avant = Object.fromEntries(Object.keys(x).map(id => [id, M[id]])), y = { ...M };
      for (const [id, d] of Object.entries(x)) {
        const maj=Math.max(t, (M[id]?.maj||0)+1);
        y[id] = d ? { ...d, maj } : { supprime: true, maj };
        if(planning){
          y[id].majRepas=Object.fromEntries(repas.map(r=>[r,objet(d)[r]===objet(M[id])[r]?dateDe(M[id],r):maj]));
        }
      }
      noter(y);
      dispatchEvent(new Event("partage-local"));
      return () => {
        const retour={};
        for (const [id,d] of Object.entries(avant)){
          if(planning){
            const copie={...objet(M[id])};
            for(const r of repas)if(dateDe(M[id],r)===dateDe(y[id],r) && dateDe(d,r)!==dateDe(y[id],r)){
              if(objet(d)[r])copie[r]=d[r];else delete copie[r];
            }
            retour[id]=repas.some(r=>copie[r])?copie:null;
          }else if(M[id]?.maj===y[id]?.maj)retour[id]=d&&!d.supprime?d:null;
        }
        if(Object.keys(retour).length)l.ecrire(retour, Math.max(maintenant(),t+1));
      };
    },
    amorcer(x) { const y = { ...x, ...M }; if (Object.keys(y).length > Object.keys(M).length) noter(y); },
    synchroniser: () => apres(async () => {
      const la=new Map((await docs.lire(coll)).filter(d=>bonne(d.data)).map(d=>[d.id,d]));
      let change=false;
      for(const id of new Set([...Object.keys(M),...la.keys()]))change=await concilier(id,la.get(id))||change;
      return change;
    }),
  };
  toutes.push({coll,l}); return l;
}
export async function synchroniserPartages() {
  if (!navigator.onLine || !(await session())) return false;
  const sorties = await Promise.allSettled(toutes.map(({l})=>l.synchroniser()));
  const recues=toutes.filter((_,i)=>sorties[i].value===true).map(x=>x.coll);
  if(recues.length) dispatchEvent(new CustomEvent("carnet",{detail:recues}));
  return sorties.every(r=>r.status==="fulfilled") && stockageOk();
}
