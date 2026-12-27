// Page Brainstorm, partie basse : idées récentes en vignettes, détail au toucher, chiffre et barres sur 14 jours.
// Lit docs · moi · brainstorm, projets et activite. Une tâche a trois états : ouverte (encore dans une liste du projet), faite (notée dans
// l'Historique avec le même texte), ou simplement « rangée » : elle a pu être reformulée, donc jamais de coche verte sans preuve.
// Idée « En cours » (26.12.26) : le détail porte « Envoyer à une IA ». reprise() écrit la demande avec la dictée, les tâches restantes et
// l'historique ; brainstorm.js l'envoie, puis note l'envoi dans data.fil = [{at, ia, mot}] (mot = réponse de Gemini, affichée ici).
// brainstorm.js appelle bsIdees.ouvre() à l'ouverture, .ajoute() après un envoi et .ferme() à la fermeture. Style : shared/brainstorm.css.
;(()=>{
const TS=()=>window.taskSheet, $=id=>document.getElementById(id)
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
const insec=t=>String(t).replace(/« /g,'«\u00a0').replace(/ ([»?!:;])/g,'\u00a0$1')
const jour=d=>new Date(d).toLocaleDateString('fr-CH',{day:'numeric',month:'short'})
const OK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>'
const MOI='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4.5 20.5a7.5 6.5 0 0 1 15 0"/></svg>'
const JOINT={dictee:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>',taches:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 6h10M10 12h10M10 18h10M4 6h1M4 12h1M4 18h1"/></svg>',histo:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.5-5.8L4 8.5M4 4v4.5h4.5M12 8v4.5l3 1.8"/></svg>'}
const ETATS={trier:['À trier','#fff'],cours:['En cours','#ff8a4a'],range:['Rangée','#5fd39b']}, NOMS={trier:'À trier',cours:'En cours',range:'Rangées'}
const logo=a=>TS().LOGO[a]?'<img alt="'+a+'" data-ai="'+a+'" src="'+TS().LOGO[a]+'">':''
let root='',idees=[],ouvertes=new Set(),faites=new Set(),filtre='',choix='',envoi='',vers='',finies=[],dit=null,neuf='',minuteur=0,monte=true,relue=false,jourChoisi=null

function etat(x){return x.data.statut!=='trié'?'trier':x.taches.some(t=>t.ouvert)?'cours':'range'}
const cle=t=>TS().plain(t||'').trim()
function lire(rows,projets,lignes){
 finies=lignes
 ouvertes=new Set(projets.flatMap(p=>[p.en_attente,p.prochaine_etape]).flatMap(l=>String(l||'').split(' · ')).map(cle).filter(Boolean))
 faites=new Set(lignes.map(a=>cle(a.titre)))
 // Une scène par idée, dans l'ordre d'arrivée : l'image d'une idée ne change pas quand une nouvelle arrive.
 idees=rows.map(prepare).sort((a,b)=>a.at-b.at).map((x,i)=>({...x,scene:i%6})).reverse()
}
function prepare(r){
 const taches=[].concat(r.data.tri||[]).map(d=>({texte:insec(cle(d.texte)),qui:d.case==='Damien'?'moi':TS().tagOf(d.texte||'')||(TS().LOGO[r.data.ia]?r.data.ia:'Claude'),ouvert:ouvertes.has(cle(d.texte)),fait:!ouvertes.has(cle(d.texte))&&faites.has(cle(d.texte))}))
 const mots=String(r.data.texte||'').trim().split(/\s+/).filter(Boolean)
 return{id:r.id,data:r.data,at:+r.data.at||+new Date(r.updated_at),taches,titre:insec(r.data.titre||(mots.length?mots.slice(0,6).join(' ')+(mots.length>6?'…':''):'Photo ou fichier'))}
}
const nom=a=>a==='Grok'?'Grok Bot':a, renvois=x=>[].concat(x.data.fil||[]).filter(f=>f&&f.ia)
// L'historique d'une idée : ses tâches finies, puis celles qu'elles ont débloquées. « suite » = débloquées et encore ouvertes.
function histoire(x){
 const file=[].concat(x.data.tri||[]).map(d=>cle(d.texte)),vues=new Set(file),fait=[],suite=[]
 for(let i=0;i<file.length;i++)for(const a of finies.filter(a=>cle(a.titre)===file[i])){
  fait.push(a)
  for(const d of a.debloque||[]){const k=cle(d);if(!k||vues.has(k))continue;vues.add(k);file.push(k);if(ouvertes.has(k))suite.push(d)}
 }
 return{fait:fait.sort((a,b)=>new Date(a.quand)-new Date(b.quand)).slice(-12),suite}
}
// La demande envoyée à l'IA. leger = 1 sans l'historique, 2 sans la dictée, 3 sans les tâches non plus : une adresse web trop longue serait coupée (ChatGPT).
function reprise(x,qui,leger=0){
 const h=histoire(x),date=d=>new Date(d).toLocaleDateString('fr-CH',{day:'numeric',month:'long',year:'numeric'}),tri=[].concat(x.data.tri||[]),projets=[...new Set(tri.map(d=>d.projet).filter(Boolean))],un=projets.length===1
 const ligne=d=>'- '+(d.case==='Damien'?'[Damien] ':TS().tagOf(d.texte)?'':'['+(TS().LOGO[x.data.ia]?x.data.ia:'Claude')+'] ')+d.texte+(d.projet&&!un?' (projet '+d.projet+')':'')
 const reste=tri.filter(d=>ouvertes.has(cle(d.texte))).map(ligne).concat(h.suite.map(t=>'- '+(TS().tagOf(t)?'':'[Damien] ')+t+' (suite)'))
 const flou=tri.filter(d=>!ouvertes.has(cle(d.texte))&&!faites.has(cle(d.texte))).map(ligne)
 const passe=['- '+date(x.at)+' : idée dictée, envoyée à '+nom(x.data.ia||'Grok'),
  ...h.fait.map(a=>'- '+date(a.quand)+' : fait par '+(a.par||a.agent)+', '+a.titre+(a.detail?' → '+a.detail:'')),
  ...renvois(x).map(f=>'- '+date(f.at)+' : renvoyée à '+nom(f.ia)+(f.mot?', qui a répondu : '+f.mot:''))]
 const pieces=[].concat(x.data.pieces||[])
 return ['Brainstorm · Dashboard. Reprends le fil de mon idée en cours « '+(x.data.titre||x.titre)+' ».',
  'Elle est déjà triée : ne la range pas une deuxième fois, pas de doublon.',
  'Règles : AGENTS.md du dépôt GitHub Dam29001/Mes-apps (main).',
  'Supabase pktyosdnzdxybnsdzhle : idée dans docs (app moi, coll brainstorm, id '+x.id+'), tâches dans projets'+(un?' (id '+projets[0]+')':'')+', historique dans activite.',
  leger>1?'Lis ma dictée'+(leger>2?', les tâches':'')+' et l’historique dans Supabase.':'Ma dictée : « '+(x.data.texte||'(voir les pièces jointes)')+' »',
  ...(pieces.length&&leger<2?['Pièces jointes (stockage privé Supabase) :',...pieces.map(p=>'- '+p.name+' → brainstorm-files/'+p.path)]:[]),
  ...(leger>2?[]:['Il reste :',...reste]),
  ...(flou.length&&!leger?['Reformulé ou retiré depuis, à vérifier dans projets :',...flou]:[]),
  ...(leger?leger>1?[]:['Lis l’historique dans Supabase.']:['Historique :',...passe]),
  qui==='Gemini'?'Réponds en 4 lignes courtes, sans jargon ni mise en forme : où on en est, ce qui bloque, la prochaine action pour moi. N’invente rien.'
   :leger?'Où en est-on (3 lignes) ? Puis avance sur les tâches ['+qui+'], ou propose la suite. Aperçu avant publication.'
   :'Dis-moi d’abord où on en est en 3 lignes. Avance ensuite sur les tâches ['+qui+'] ; s’il n’y en a pas, propose la prochaine étape. Montre-moi un aperçu avant toute publication.'
 ].join('\n')
}
function vignette(x){
 const e=etat(x),n=x.taches.length,reste=x.taches.filter(t=>t.ouvert).length,part=envoi===x.id
 const bas=part?'Envoi à '+nom(vers||x.data.ia):e==='trier'?'attend son tri':e==='cours'?reste+' sur '+n+(reste>1?' restent':' reste'):jour(x.at)+' · '+n+' tâche'+(n>1?'s':'')
 return '<button type="button" class="bi'+(part?' envoi':'')+(neuf===x.id?' neuf':'')+'" data-idee="'+esc(x.id)+'" aria-expanded="'+(choix===x.id)+'" aria-controls="bsDetail" style="--s:'+x.scene+';--e:'+ETATS[e][1]+';--p:'+(n?1-reste/n:0)+'">'
  +'<span class="bi-e"><span><i></i>'+ETATS[e][0]+'</span>'+logo(x.data.ia)+'</span><span><b>'+esc(x.titre)+'</b><small>'+esc(bas)+'</small>'+(part||e==='cours'?'<u></u>':'')+'</span></button>'
}
function detail(){
 const x=idees.find(i=>i.id===choix),box=$('bsDetail'),fil=x?renvois(x):[],mot=fil.findLast(f=>f.mot);box.hidden=!x;if(!x){box.innerHTML='';return}
 const groupes={};x.taches.forEach(t=>(groupes[t.qui]=groupes[t.qui]||[]).push(t))
 const qui=Object.keys(groupes).sort((a,b)=>(b==='moi')-(a==='moi')),photo=[].concat(x.data.pieces||[]).length
 box.innerHTML='<h3>'+esc(x.titre)+'</h3><p>'+jour(x.at)+(photo?' · '+photo+' pièce'+(photo>1?'s':''):'')+fil.slice(-3).map(f=>' <i>›</i> '+logo(f.ia)+jour(f.at)).join('')+'</p>'
  +(etat(x)==='cours'?'<div class="bd-ia">'+bsEnvoi.boutons+'</div><div class="bd-j">Avec<span>'+JOINT.dictee+'dictée</span><span>'+JOINT.taches+x.taches.filter(t=>t.ouvert).length+' à faire</span><span>'+JOINT.histo+'historique</span></div><p class="bd-n" role="status"></p>':'')
  +(mot?'<div class="bd-g">'+logo(mot.ia)+mot.ia+'<em>'+jour(mot.at)+'</em></div><p class="bd-t">'+esc(mot.mot)+'</p>':'')
  +(qui.length?qui.map(q=>'<div class="bd-g">'+(q==='moi'?MOI+'À toi':logo(q)+(q==='Grok'?'Grok Bot':q))+'<em>'+groupes[q].length+'</em></div><ul>'
   +groupes[q].map(t=>'<li'+(t.fait?' class="fait"':'')+'>'+(t.fait?OK:'<i'+(t.ouvert?' class="o"':'')+'></i>')+'<span>'+esc(t.texte)+'</span></li>').join('')+'</ul>').join('')
   +(x.data.texte?'<button type="button" class="bd-r" aria-expanded="'+relue+'">'+(relue?'Masquer':'Relire')+' ma dictée</button>'+(relue?'<p class="bd-t">'+esc(x.data.texte)+'</p>':''):'')
   :'<p class="bd-t">'+esc(x.data.texte||'')+'</p>')
 const r=box.querySelector('.bd-r');if(r)r.onclick=()=>{relue=!relue;detail();box.querySelector('.bd-r').focus()}
 const ia=box.querySelector('.bd-ia');if(!ia)return
 bsEnvoi.brancher(ia,qui=>bsEnvoi.reprendre(x,qui,l=>reprise(x,qui,l)))
 if(dit?.id===x.id)box.querySelector('.bd-n').replaceChildren(dit.mot)
 if(envoi)ia.querySelector('.bs-send').setAttribute('aria-busy','true')
}
function chiffres(){
 const box=$('bsChiffres'),fin=new Date();fin.setHours(0,0,0,0)
 const jours=Array.from({length:14},(_,i)=>{const d=new Date(fin);d.setDate(d.getDate()-13+i);return{d,n:0}})
 const recentes=idees.filter(x=>x.at>=+jours[0].d&&x.taches.length),par={}
 recentes.forEach(x=>{const d=new Date(x.at).toDateString(),j=jours.find(j=>j.d.toDateString()===d);if(j)j.n+=x.taches.length;x.taches.forEach(t=>par[t.qui]=(par[t.qui]||0)+1)})
 const total=jours.reduce((s,j)=>s+j.n,0),max=Math.max(...jours.map(j=>j.n),1);box.hidden=!total;if(!total)return
 const sel=jourChoisi??jours.findLastIndex(j=>j.n)
 box.innerHTML='<div class="bn-h"><h3>Tâches créées</h3><span>14 jours</span></div><div class="bn-n"><b>'+total+'</b>nées de '+recentes.length+' idée'+(recentes.length>1?'s':'')+'</div>'
  +'<div class="bn-b'+(monte?' monte':'')+'">'+jours.map((j,i)=>{const t=jour(j.d)+' · '+j.n;return '<button type="button" class="'+(j.n?'':'z')+'" data-j="'+i+'" aria-pressed="'+(i===sel)+'" aria-label="'+t+' tâche'+(j.n>1?'s':'')+'" style="--v:'+j.n/max+';--k:'+i+';--d:'+(i<3?'-20%':i>10?'-80%':'-50%')+'"><i></i><em>'+t+'</em></button>'}).join('')+'</div>'
  +'<div class="bn-x"><span>'+jour(jours[0].d)+'</span><span>Aujourd’hui</span></div>'
  +'<div class="bn-q">'+Object.keys(par).sort((a,b)=>par[b]-par[a]).map(q=>'<span>'+(q==='moi'?MOI:logo(q))+par[q]+(q==='moi'?' à toi':'')+'</span>').join('')+'</div>'
 monte=false
 box.querySelectorAll('[data-j]').forEach(b=>b.onclick=()=>{jourChoisi=+b.dataset.j;box.querySelectorAll('[data-j]').forEach(o=>o.setAttribute('aria-pressed',o===b))})
}
function vignettes(){
 const n={};idees.forEach(x=>n[etat(x)]=(n[etat(x)]||0)+1)
 const la=Object.keys(NOMS).filter(k=>n[k]);if(!n[filtre])filtre=''
 const liste=idees.filter(x=>!filtre||etat(x)===filtre).slice(0,12),bande=$('bsIdees').querySelector('.bi-s'),x0=neuf?0:bande?.scrollLeft||0
 $('bsIdees').innerHTML='<div class="bi-h"><h3>Idées récentes</h3><a href="'+root+'cockpit/#idees">Tout voir ›</a></div>'
  +(la.length>1?'<div class="bi-f" role="group" aria-label="Filtrer les idées">'+['',...la].map(k=>'<button type="button" data-f="'+k+'" aria-pressed="'+(k===filtre)+'"><span>'+(k?NOMS[k]+' '+n[k]:'Toutes')+'</span></button>').join('')+'</div>':'')
  +(liste.length?'<div class="bi-s">'+liste.map(vignette).join('')+'</div>':'<p class="bi-0">Ta première idée apparaîtra ici.</p>')
 const s=$('bsIdees').querySelector('.bi-s');if(s)s.scrollLeft=x0
 $('bsIdees').querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{filtre=b.dataset.f;if(choix&&filtre&&etat(idees.find(x=>x.id===choix))!==filtre)choix='';vignettes();detail();$('bsIdees').querySelector('[data-f="'+filtre+'"]').focus()})
 $('bsIdees').querySelectorAll('[data-idee]').forEach(b=>b.onclick=()=>{
  choix=choix===b.dataset.idee?'':b.dataset.idee;relue=false;dit=null;$('bsDetail').classList.remove('calme')
  $('bsIdees').querySelectorAll('[data-idee]').forEach(o=>o.setAttribute('aria-expanded',o.dataset.idee===choix))
  detail();if(choix)$('bsDetail').scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})
 })
 neuf=''
}
// calme : même idée redessinée, l'arrivée ne se rejoue pas.
function dessine(){$('bsDetail').classList.add('calme');vignettes();detail();chiffres()}
async function charge(){
 const c=await maClient()
 const [d,p,a]=await Promise.all([c.from('docs').select('id,data,updated_at').eq('app','moi').eq('coll','brainstorm').order('updated_at',{ascending:false}),c.from('projets').select('id,en_attente,prochaine_etape'),c.from('activite').select('titre,quand,par,agent,detail,debloque').order('quand',{ascending:false}).limit(1000)])
 if(d.error||p.error)throw d.error||p.error
 const avant=JSON.stringify(idees);lire(d.data,p.data,a.data||[])
 if(avant!==JSON.stringify(idees)||!$('bsIdees').firstChild)dessine()
}
const relit=()=>charge().catch(()=>{if(!idees.length)$('bsIdees').innerHTML='<p class="bi-0">Idées illisibles pour l’instant. La dictée marche quand même.</p>'})
window.bsIdees={
 // Tant qu'une idée attend son tri, on relit toutes les 15 s : la vignette change seule quand l'IA a fini.
 ouvre(r){root=r;monte=true;choix='';if(document.readyState==='loading')addEventListener('DOMContentLoaded',relit,{once:true});else relit();clearInterval(minuteur);minuteur=setInterval(()=>{if(!document.hidden&&!envoi&&idees.some(x=>etat(x)==='trier'))relit()},15000)},
 relit,
 ferme(){clearInterval(minuteur)},
 ajoute(id,data){const x=prepare({id,data});x.scene=((idees[0]?.scene??-1)+1)%6;idees.unshift(x);envoi=neuf=id;vers='';filtre='';choix='';dessine()},
 // Envoi d'une idée en cours : la vignette le montre, le message reste sous le bouton.
 part(id,ia){envoi=id;vers=ia;dit=null;dessine()},
 dire(id,mot){dit={id,mot};if(choix===id)$('bsDetail').querySelector('.bd-n')?.replaceChildren(mot)},
 note(id,fil){const x=idees.find(i=>i.id===id);if(x)x.data={...x.data,fil}},
 fini(){envoi=vers='';dessine();relit()}
}
})()
