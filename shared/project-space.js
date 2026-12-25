// Cartes Projets superposées (Cockpit › Projets ; logos et ordre repris par moi/pages/projets.js) : une carte à gauche, une à droite,
// chacune passe un peu par-dessus la précédente. Arc lumineux = avancement, logo et % au centre.
// Couleur de l’arc : --arc en construction · vert publié · orange mise à jour · gris en pause.
// Utilisé par shared/project-cards.js : ProjectSpace.head(projet), .sort(projets), .paint(hôte).
;(()=>{
const LOGO={"app-publique": "<path d='M12 3a12 12 0 0 0 8.5 3a12 12 0 0 1 -8.5 15a12 12 0 0 1 -8.5 -15a12 12 0 0 0 8.5 -3'/><path d='M11 11a1 1 0 1 0 2 0a1 1 0 1 0 -2 0'/><path d='M12 12v2.5'/>", "widget": "<path d=\"M6 5a2 2 0 0 1 2 -2h8a2 2 0 0 1 2 2v14a2 2 0 0 1 -2 2h-8a2 2 0 0 1 -2 -2v-14\"/><path d=\"M11 4h2\"/><path d=\"M12 17v.01\"/>", "courses": "<path d=\"M4 19a2 2 0 1 0 4 0a2 2 0 1 0 -4 0\"/><path d=\"M15 19a2 2 0 1 0 4 0a2 2 0 1 0 -4 0\"/><path d=\"M17 17h-11v-14h-2\"/><path d=\"M6 5l14 1l-1 7h-13\"/>", "household": "<path d=\"M3.5 5.5l1.5 1.5l2.5 -2.5\"/><path d=\"M3.5 11.5l1.5 1.5l2.5 -2.5\"/><path d=\"M3.5 17.5l1.5 1.5l2.5 -2.5\"/><path d=\"M11 6l9 0\"/><path d=\"M11 12l9 0\"/><path d=\"M11 18l9 0\"/>", "recettes": "<path d=\"M19 3v12h-5c-.023 -3.681 .184 -7.406 5 -12m0 12v6h-1v-3m-10 -14v17m-3 -17v3a3 3 0 1 0 6 0v-3\"/>", "obsidian": "<path d=\"M6 4h11a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-11a1 1 0 0 1 -1 -1v-14a1 1 0 0 1 1 -1m3 0v18\"/><path d=\"M13 8l2 0\"/><path d=\"M13 12l2 0\"/>", "voxflow": "<path d=\"M9 6.371c0 4.418 -2.239 6.629 -5 6.629\"/><path d=\"M4 6.371h7\"/><path d=\"M5 9c0 2.144 2.252 3.908 6 4\"/><path d=\"M12 20l4 -9l4 9\"/><path d=\"M19.1 18h-6.2\"/><path d=\"M6.694 3l.793 .582\"/>", "supabase": "<path d=\"M4 6a8 3 0 1 0 16 0a8 3 0 1 0 -16 0\"/><path d=\"M4 6v6a8 3 0 0 0 16 0v-6\"/><path d=\"M4 12v6a8 3 0 0 0 16 0v-6\"/>", "olympe": "<path d=\"M2 12h1\"/><path d=\"M6 8h-2a1 1 0 0 0 -1 1v6a1 1 0 0 0 1 1h2\"/><path d=\"M6 7v10a1 1 0 0 0 1 1h1a1 1 0 0 0 1 -1v-10a1 1 0 0 0 -1 -1h-1a1 1 0 0 0 -1 1\"/><path d=\"M9 12h6\"/><path d=\"M15 7v10a1 1 0 0 0 1 1h1a1 1 0 0 0 1 -1v-10a1 1 0 0 0 -1 -1h-1a1 1 0 0 0 -1 1\"/><path d=\"M18 8h2a1 1 0 0 1 1 1v6a1 1 0 0 1 -1 1h-2\"/><path d=\"M22 12h-1\"/>", "linge": "<path d=\"M5 5a2 2 0 0 1 2 -2h10a2 2 0 0 1 2 2v14a2 2 0 0 1 -2 2h-10a2 2 0 0 1 -2 -2l0 -14\"/><path d=\"M8 14a4 4 0 1 0 8 0a4 4 0 1 0 -8 0\"/><path d=\"M8 6h.01\"/><path d=\"M11 6h.01\"/><path d=\"M14 6h2\"/><path d=\"M8 14c1.333 -.667 2.667 -.667 4 0c1.333 .667 2.667 .667 4 0\"/>", "cockpit": "<path d=\"M10 13a2 2 0 1 0 4 0a2 2 0 1 0 -4 0\"/><path d=\"M13.45 11.55l2.05 -2.05\"/><path d=\"M6.4 20a9 9 0 1 1 11.2 0l-11.2 0\"/>", "carnet": "<path d=\"M5 17a2 2 0 1 0 4 0a2 2 0 1 0 -4 0\"/><path d=\"M15 17a2 2 0 1 0 4 0a2 2 0 1 0 -4 0\"/><path d=\"M5 17h-2v-6l2 -5h9l4 5h1a2 2 0 0 1 2 2v4h-2m-4 0h-6m-6 -6h15m-6 0v-5\"/>", "autre": "<path d=\"M4 5a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v4a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1l0 -4\"/><path d=\"M4 15a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v4a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1l0 -4\"/><path d=\"M14 15a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v4a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1l0 -4\"/><path d=\"M14 7l6 0\"/><path d=\"M17 4l0 6\"/>"}
// Thème (deux mots au plus) et nom court. Nouveau projet : ajouter une ligne ici et son logo au-dessus.
const INFO={
 widget:['Écran d’accueil','Widget'],courses:['Tickets de caisse','Lidl'],obsidian:['Notes','Obsidian'],supabase:['Données','Supabase'],
 household:['Maison','Household'],voxflow:['Traduction','VoxFlow'],cockpit:['Pilotage','Dashboard'],linge:['Lessive','Linge'],
 olympe:['Sport','Olympe'],carnet:['Voiture','Carnet'],recettes:['Cuisine','Recettes'],'app-publique':['Sécurité','App publique']
}
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
const calm=matchMedia('(prefers-reduced-motion: reduce)')
const updating=p=>!!p.maj_version,released=p=>!!p.version||+p.pct>=100
const color=p=>updating(p)?'#ff8a3d':p.statut==='En pause'?'#868c95':released(p)?'#43c78d':'var(--arc)'
const end=p=>(updating(p)&&p.maj_fin)||p.fin
function left(p){const f=end(p);if(!f)return null;const d=new Date(),t=new Date(f+'T12:00');d.setHours(12,0,0,0);return Math.round((t-d)/864e5)}
// Priorité tirée de l’échéance : 7 jours ou moins = haute, 21 = moyenne, au-delà = basse.
function prio(p){if(p.statut==='En pause')return[0,'En pause'];if(released(p)&&!updating(p))return[0,'En ligne'];const d=left(p);return d==null?[1,'Basse']:d<=7?[3,'Haute']:d<=21?[2,'Moyenne']:[1,'Basse']}
const date=p=>end(p)?new Date(end(p)+'T12:00').toLocaleDateString('fr-CH',{day:'numeric',month:'short'}):'Sans date'
const CSS=`
.pc-grid.pile{--arc:#ff8a4a;display:flex;flex-direction:column;gap:0;padding:6px 0 10px;max-width:520px;margin-inline:auto}
.pile .pc.pc{position:relative;width:min(300px,max(86%,min(100%,260px)));padding:0;border:1px solid #ffffff17;border-radius:26px;background:radial-gradient(120px 100px at 58px 58px,color-mix(in srgb,var(--g) 17%,transparent),transparent),linear-gradient(#202328,#16181c);box-shadow:0 -10px 24px -8px #000c,0 14px 26px -14px #000,inset 0 1px #ffffff12;transition:width .34s cubic-bezier(.22,1,.36,1)}
.pile .pc.pc:nth-child(even){align-self:flex-end;background:radial-gradient(120px 100px at calc(100% - 58px) 58px,color-mix(in srgb,var(--g) 17%,transparent),transparent),linear-gradient(#202328,#16181c)}
.pile .pc+.pc{margin-top:-16px}
.pile .pc-head{display:flex;align-items:center;gap:10px;padding:12px 12px 20px;border-radius:26px}
.pile .pc:last-child .pc-head{padding-bottom:12px}
.pile .pc:nth-child(even) .pc-head{flex-direction:row-reverse;text-align:right}
.pa{position:relative;flex:none;width:92px;height:92px;display:grid;place-content:center;justify-items:center;gap:3px;transition:transform .2s cubic-bezier(.22,1,.36,1)}
.pc-head:active .pa{transform:scale(.95)}
.pa>svg:first-child{position:absolute;inset:0;width:100%;height:100%;overflow:visible;fill:none}
.pa .arc{stroke-dasharray:var(--v) 100;transition:stroke-dasharray 1.1s cubic-bezier(.22,1,.36,1)}
.pa .tip{transform:rotate(calc(var(--v)*3.6deg));transform-origin:50% 50%;transition:transform 1.1s cubic-bezier(.22,1,.36,1)}
.pile.nuit .arc{stroke-dasharray:0 100}.pile.nuit .tip{transform:rotate(0)}
.pa .lg{width:25px;height:25px;fill:none;stroke:#fff;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.pa b{color:#fff;font-size:15px;font-weight:600;line-height:1;font-variant-numeric:tabular-nums}
.px{min-width:0;flex:1}
.px>span{display:block}
.pile .px-n{color:#fff;font-size:18px;font-weight:600;line-height:1.2;letter-spacing:-.015em}
.pile .px-n i{display:inline-block;margin-left:6px;padding:0 7px;border:1.5px solid var(--g);border-radius:99px;font-size:12px;font-style:normal;line-height:18px;letter-spacing:0;vertical-align:2px}
.px-t{color:#a4aab3;font-size:14px;line-height:1.35}
.pile .px-d{display:flex;align-items:center;gap:5px;white-space:nowrap;margin-top:7px;color:#e4e7ea;font-size:13px;line-height:1.4}
.pile .pc:nth-child(even) .px-d{justify-content:flex-end}
.px-p{display:inline-flex;gap:3px}.px-p i{width:6px;height:6px;border-radius:50%;background:#ffffff30}.px-p i.on{background:var(--g)}
.pile .pc.open{z-index:2;width:100%}
.pile .pc.open+.pc{margin-top:8px}
.pile .pc-tasks{margin:0;padding:0 12px 24px}
.pile .pc-sec{color:#a4aab3;font-size:13px}
@media (prefers-reduced-motion:reduce){.pile .pc.pc,.pa,.pa .arc,.pa .tip{transition:none}}`
let styled=false
function head(p){
 const [theme,name]=INFO[p.id]||['Projet',p.nom],[n,word]=prio(p),v=Math.min(100,Math.max(0,+(updating(p)?p.maj_pct:p.pct)||0))
 const ring=k=>'<circle cx="46" cy="46" r="39" pathLength="100" transform="rotate(-90 46 46)" stroke-linecap="round" class="arc" stroke="var(--g)" '+k+'/>'
 const ver=updating(p)?p.maj_version:p.version
 return{color:color(p),label:p.nom+', '+theme+', '+v+' %, '+(n?'échéance '+date(p)+', priorité '+word.toLowerCase():word),
 html:'<span class="pa" style="--v:'+v+'"><svg viewBox="0 0 92 92" aria-hidden="true"><circle cx="46" cy="46" r="39" stroke="#ffffff1c" stroke-width="3"/>'
 +(v?ring('stroke-width="13" opacity=".5" style="filter:blur(6px)"')+ring('stroke-width="6" opacity=".7" style="filter:blur(2px)"')+ring('stroke-width="3.4"'):'')
 +(v&&v<100?'<g class="tip"><circle cx="46" cy="7" r="8" fill="var(--g)" style="filter:blur(3px)"/><circle cx="46" cy="7" r="3.6" fill="#fff"/></g>':'')
 +'</svg><svg class="lg" viewBox="0 0 24 24" aria-hidden="true">'+(LOGO[p.id]||LOGO.autre)+'</svg><b>'+v+' %</b></span>'
 +'<span class="px"><span class="px-n">'+esc(name)+(ver?'<i>'+esc(ver)+'</i>':'')+'</span><span class="px-t">'+esc(theme)+'</span>'
 +'<span class="px-d">'+(n?'<span>'+esc(date(p))+'</span><span class="px-p">'+[1,2,3].map(i=>'<i'+(i<=n?' class="on"':'')+'></i>').join('')+'</span>':'')+'<span>'+word+'</span></span></span>'}
}
function paint(el){
 if(!styled){styled=true;const s=document.createElement('style');s.textContent=CSS;document.head.append(s)}
 el.classList.add('pile')
 // Une seule animation : les arcs s’allument quand les cartes arrivent à l’écran, la première fois.
 if(!el.dataset.vu&&!calm.matches){el.classList.add('nuit');const io=new IntersectionObserver(e=>{if(!e[0].isIntersecting)return;io.disconnect();el.dataset.vu=1;requestAnimationFrame(()=>requestAnimationFrame(()=>el.classList.remove('nuit')))});io.observe(el)}
}
// Ordre : échéance la plus proche d’abord, puis en pause, puis en ligne.
const rank=p=>released(p)&&!updating(p)?2:p.statut==='En pause'?1:0
const sort=list=>[...list].sort((a,b)=>rank(a)-rank(b)||(left(a)??1e6)-(left(b)??1e6))
window.ProjectSpace={head,paint,sort,logo:id=>LOGO[id]||LOGO.autre}
})()
