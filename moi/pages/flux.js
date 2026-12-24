// Onglet « Flux » du Dashboard perso : un atelier de parcours. Chaque tâche est une carte, chaque câble dit ce qu'elle débloque.
// Toutes les tâches ouvertes du projet y sont : reliées d'abord, puis sans lien, rangées par catégorie (CATS). Un filtre par catégorie.
// Câbles : projets.liens (AGENTS.md, « Liens entre tâches ») + activite.debloque (Historique). Rien à écrire de plus.
// Blanc argenté = à Damien, orange = à l'IA, pastille verte = fait, rouge = erreur, pointillés = pas encore débloqué.
;(()=>{
const CSS=`
#flux{--moi:#e4e9ec;--ia:#ff8a4a;--ok:#7fd1a6;--ko:#ff7b72;--gris:#a9afb6;--trait:#2b2e34;--carte:#1b1e22;color:#f2f4f3;font-family:Figtree,system-ui,sans-serif}
#flux[hidden],#flux [hidden]{display:none!important}
#flux button,#flux a{font:inherit;color:inherit;border:0;background:none;text-align:left;text-decoration:none;cursor:pointer;-webkit-tap-highlight-color:transparent}
#flux :is(button,a):focus-visible{outline:2px solid #f2f4f3;outline-offset:2px}
#flux svg{fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
#flux img[data-ai=ChatGPT]{filter:invert(1)}
/* En-tête : projet à gauche, Rejouer à droite */
#flux .fx-hd{position:relative;z-index:4;display:flex;align-items:center;justify-content:space-between;gap:8px}
#flux .fx-pick,#flux .fx-run{display:flex;align-items:center;gap:8px;min-height:48px;white-space:nowrap}
#flux .fx-pick{min-width:0;padding:0 4px 0 2px;font-size:18px;font-weight:600}
#flux .fx-pick small{overflow:hidden;text-overflow:ellipsis;color:var(--gris);font-size:14px;font-weight:500;font-variant-numeric:tabular-nums}
#flux .fx-pick svg{flex:none;width:16px;height:16px;color:var(--gris);transition:transform .2s cubic-bezier(.2,.8,.2,1)}
#flux .fx-pick[aria-expanded=true] svg{transform:rotate(180deg)}
#flux .fx-run{flex:none;padding:0 2px 0 8px;font-size:15px;font-weight:600}
#flux .fx-run:disabled{opacity:.4;cursor:default}
#flux .fx-run svg{width:18px;height:18px;color:var(--ia)}
#flux .fx-menu{position:absolute;left:0;right:0;top:50px;max-height:min(60vh,420px);overflow:auto;padding:4px 14px;border-radius:14px;background:#22262b;box-shadow:inset 0 0 0 1px #3a4046,0 18px 40px #000b;transform-origin:20% 0}
#flux .fx-menu button{display:flex;align-items:center;gap:10px;width:100%;min-height:50px;font-size:15.5px;font-weight:600}
#flux .fx-menu button+button{border-top:1px solid #ffffff14}
#flux .fx-menu span{margin-left:auto;display:flex;gap:10px;color:var(--gris);font-size:14px;font-weight:500;font-variant-numeric:tabular-nums}
#flux .fx-menu .m{color:var(--moi)}#flux .fx-menu .i{color:var(--ia)}
#flux .fx-menu [aria-checked=true]:before{content:"";width:6px;height:6px;border-radius:50%;background:var(--ia)}
/* Catégories : une ligne à glisser, le trait orange dit laquelle est choisie */
#flux .fx-cats{display:flex;gap:20px;overflow-x:auto;overscroll-behavior-x:contain;scrollbar-width:none;padding:0 26px 0 2px;-webkit-mask:linear-gradient(90deg,#000 calc(100% - 30px),#0000);mask:linear-gradient(90deg,#000 calc(100% - 30px),#0000)}
#flux .fx-cats::-webkit-scrollbar{display:none}
#flux .fx-cats button{position:relative;flex:none;display:flex;align-items:center;gap:7px;min-height:48px;color:var(--gris);font-size:14.5px;font-weight:500;white-space:nowrap}
#flux .fx-cats button:focus-visible{outline-offset:-3px}
#flux .fx-cats :is(svg,img){width:17px;height:17px}
#flux .fx-cats small{font-size:13px;font-weight:500;color:var(--gris);font-variant-numeric:tabular-nums}
#flux .fx-cats [aria-pressed=true]{color:#f2f4f3;font-weight:600}
#flux .fx-cats [aria-pressed=true]:after{content:"";position:absolute;inset:auto 0 5px;height:2px;background:var(--ia)}
#flux .fx-cats button:disabled{opacity:.4;cursor:default}
/* Toile */
#flux .fx-stage{position:relative;height:clamp(400px,calc(100dvh - 306px),720px);overflow:clip;border-top:1px solid var(--trait)!important;border-bottom:1px solid var(--trait)!important}
#flux .fx-cv{position:absolute;inset:0;touch-action:none;cursor:grab;background:radial-gradient(#ffffff17 1px,transparent 1.4px) 0 0/18px 18px;-webkit-user-select:none;user-select:none}
#flux .fx-cv.drag{cursor:grabbing}
#flux .fx-world{position:absolute;left:0;top:0;transform-origin:0 0}
#flux .fx-world>svg{position:absolute;left:0;top:0;width:1px;height:1px;overflow:visible;pointer-events:none}
#flux .fx-e path{stroke:#5b636b;stroke-width:1.8}
#flux .fx-e.wait .b{stroke-dasharray:3 6}
#flux .fx-e .l{stroke:var(--ia);stroke-width:2.2;stroke-dasharray:1;stroke-dashoffset:1;stroke-linecap:butt}
#flux .fx-e.on .l{stroke-dashoffset:0}
#flux .fx-e circle{fill:#0e1013;stroke:#6b737b;stroke-width:1.8}
#flux .fx-e.on circle{stroke:var(--ia)}
#flux .fx-n{--c:#343a40;position:absolute;box-sizing:border-box;width:188px;height:84px;padding:10px 11px;border-radius:12px;background:var(--carte);box-shadow:inset 0 0 0 1px var(--c),0 10px 22px -12px #000;transition:box-shadow .2s,opacity .25s}
#flux .fx-n.toi{--c:var(--moi)}#flux .fx-n.go,#flux .fx-n.sent{--c:var(--ia)}#flux .fx-n.ko{--c:var(--ko)}
#flux .fx-n.toi,#flux .fx-n.go,#flux .fx-n.ko{box-shadow:inset 0 0 0 1.75px var(--c),0 10px 22px -12px #000}
#flux .fx-n.sel{box-shadow:inset 0 0 0 1.75px var(--c),0 0 0 4px #ffffff24,0 10px 22px -12px #000}
#flux .fx-in{display:grid;grid-template-columns:26px 1fr;gap:5px 9px;align-items:start}
#flux .fx-ic{display:grid;place-items:center;width:26px;height:26px;border-radius:7px;background:#2c3137;color:var(--moi)}
#flux .fx-ic svg,#flux .fx-ic img{width:17px;height:17px}
#flux .fx-tt{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;font-size:14px;line-height:1.32;font-weight:600;overflow-wrap:anywhere}
#flux .fx-st{grid-column:2;color:var(--gris);font-size:13px;line-height:1.3;font-weight:500;white-space:nowrap;font-variant-numeric:tabular-nums}
#flux .toi .fx-st{color:var(--moi)}#flux :is(.go,.sent) .fx-st{color:var(--ia)}#flux .ko .fx-st{color:var(--ko)}
#flux .wait .fx-tt{color:#b9bfc5}
#flux .fx-ok{position:absolute;right:-7px;top:-7px;display:grid;place-items:center;width:20px;height:20px;border-radius:50%;background:#1d4a37;color:#b9f0d3;box-shadow:0 0 0 2px #0e1013}
#flux .fx-ok svg{width:12px;height:12px;stroke-width:3}
#flux .fx-n.dim:not(.sel){box-shadow:inset 0 0 0 1px #343a40}#flux .dim .fx-in{opacity:.5}
#flux .fx-sec{position:absolute;display:flex;align-items:center;gap:8px;height:30px;font-size:15px;font-weight:600;white-space:nowrap}
#flux .fx-sec :is(svg,img){width:18px;height:18px}
#flux .fx-sec small{color:var(--gris);font-size:14px;font-weight:500}
#flux .far .fx-sec{font-size:26px}#flux .far .fx-sec :is(svg,img){width:28px;height:28px}
/* De loin : l’icône seule */
#flux .far .fx-tt,#flux .far .fx-st{visibility:hidden}
#flux .fx-ic{transition:transform .2s cubic-bezier(.2,.8,.2,1)}
#flux .far .fx-ic{transform:translate(70px,19px) scale(2)}
#flux .far .fx-ok{transform:scale(1.7)}
/* Relecture : seul le chemin rejoué reste clair */
#flux .replay .fx-n{opacity:.32}#flux .replay .fx-n.in{opacity:.6}#flux .replay .fx-n.lit,#flux .replay .fx-n.run{opacity:1}
#flux .replay .fx-n.in:not(.lit) .fx-ok{opacity:0}
#flux .replay .fx-e{opacity:.25}#flux .replay .fx-e.in{opacity:1}
#flux .replay .fx-n.run{box-shadow:inset 0 0 0 2px var(--ia),0 0 0 4px #ff8a4a2e}
/* Outils */
#flux .fx-tools{position:absolute;z-index:2;left:50%;bottom:62px;display:flex;border-radius:13px;background:#22262b;box-shadow:inset 0 0 0 1px #3a4046,0 10px 24px #000a;transform:translateX(-50%)}
#flux .fx-tools button{display:grid;place-items:center;min-width:44px;height:44px;font-size:14px;font-weight:600;text-align:center;font-variant-numeric:tabular-nums}
#flux .fx-tools button[data-z="1"]{min-width:52px}
#flux .fx-tools svg{width:19px;height:19px}
#flux :is(.fx-tools,.fx-go,.fx-hd,.fx-tabs,.fx-cats) button:active{opacity:.6}
/* Plein écran : au-dessus de la barre latérale (45), sous les menus des IA et les messages (60 et plus) */
html.fx-lock{overflow:hidden}
#flux.full{position:fixed;inset:0;z-index:57;padding:env(safe-area-inset-top) 12px env(safe-area-inset-bottom);background:#0e1013}
#flux.full .fx-all{display:flex;flex-direction:column;height:100%}
#flux.full .fx-stage{flex:1;height:auto;min-height:0}
#flux.full :is(.fx-hd,.fx-cats){flex:none}
/* Barre du parcours et volet */
#flux .fx-bar{position:absolute;z-index:2;inset:auto 0 0;display:flex;align-items:center;gap:10px;width:100%;height:50px;padding:0 2px;background:#0e1013;border-top:1px solid var(--trait)!important;font-size:14.5px;font-weight:600}
#flux .fx-bar span{color:var(--gris);font-weight:500}
#flux .fx-bar .toi{color:var(--moi)}#flux .fx-bar .go,#flux .fx-bar .sent{color:var(--ia)}#flux .fx-bar .ko{color:var(--ko)}
#flux .fx-bar svg{width:16px;height:16px;margin-left:auto;color:var(--gris)}
#flux .fx-sheet{position:absolute;z-index:3;inset:auto 0 0;max-height:74%;overflow:auto;overscroll-behavior:contain;padding:0 2px 12px;background:#0e1013;box-shadow:0 -1px 0 #3a4046,0 -22px 40px #000b;transform:translateY(102%);visibility:hidden;transition:transform .32s cubic-bezier(.2,.8,.2,1),visibility 0s .32s}
#flux .fx-sheet.up{transform:none;visibility:visible;transition-delay:0s}
#flux .fx-sh{position:sticky;top:0;z-index:1;display:flex;align-items:center;gap:9px;min-height:50px;background:#0e1013;font-size:14.5px;font-weight:600}
#flux .fx-sh .x{display:grid;place-items:center;width:44px;height:48px;margin-left:auto}
#flux .fx-sh .x svg{width:20px;height:20px;color:var(--gris)}
#flux .fx-sh small{color:var(--gris);font-size:14px;font-weight:500}
#flux .fx-full{margin:2px 0 12px;font-size:16.5px;line-height:1.36;font-weight:600;overflow-wrap:anywhere}
#flux .fx-say{margin:0 0 12px;color:#cfd4d8;font-size:14.5px;line-height:1.42;overflow-wrap:anywhere}
#flux .fx-say.ko{color:var(--ko);font-weight:600}
#flux .fx-rel{display:grid;grid-template-columns:74px 26px 1fr;align-items:center;gap:9px;width:100%;min-height:50px;padding:6px 0;border-top:1px solid var(--trait)!important;font-size:14.5px;line-height:1.3}
#flux .fx-rel>small{color:var(--gris);font-size:14px}
#flux .fx-rel>b{font-weight:500;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden}
#flux .fx-go{display:flex;gap:8px;padding-top:12px;border-top:1px solid var(--trait)}
#flux .fx-go>*{display:grid;place-items:center;flex:1;min-height:48px;padding:0 12px;border-radius:12px;background:#2a2f35;font-size:15px;font-weight:600;text-align:center}
#flux .fx-go .p{background:#8a3a14}
#flux .fx-go button:disabled{opacity:.6}
#flux .fx-tabs{display:flex;gap:20px}
#flux .fx-tabs button{position:relative;min-height:50px;color:var(--gris);font-size:15px;font-weight:500}
#flux .fx-tabs [aria-selected=true]{color:#f2f4f3;font-weight:600}
#flux .fx-tabs [aria-selected=true]:after{content:"";position:absolute;inset:auto 0 6px;height:2px;background:var(--ia)}
#flux .fx-row{display:grid;grid-template-columns:26px minmax(0,1.8fr) minmax(0,1fr) auto;align-items:center;gap:9px;width:100%;min-height:52px;padding:6px 0;border-top:1px solid var(--trait)!important;font-size:14px}
#flux .fx-row b{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;font-weight:500;line-height:1.3}
#flux .fx-row small{min-width:42px;color:var(--gris);font-size:13px;text-align:right;font-variant-numeric:tabular-nums}
#flux .fx-row em{position:relative;height:8px}
#flux .fx-row i{position:absolute;top:0;height:8px;min-width:6px;border-radius:3px;background:var(--c,#7c848c)}
#flux .fx-row.toi{--c:var(--moi)}#flux .fx-row.go,#flux .fx-row.sent{--c:var(--ia)}#flux .fx-row.ko{--c:var(--ko)}#flux .fx-row.done{--c:#4f9c78}
#flux .fx-log{display:grid;grid-template-columns:26px 1fr;gap:3px 9px;width:100%;padding:11px 0;border-top:1px solid var(--trait)!important;font-size:14.5px;line-height:1.4}
#flux .fx-log small{align-self:center;color:var(--gris);font-size:13px;font-variant-numeric:tabular-nums}
#flux .fx-log p{grid-column:2;margin:0}
#flux .fx-none{padding:18px 2px;font-size:15px;color:var(--gris)}
@media (prefers-reduced-motion:no-preference){
#flux .fx-menu{animation:fxMenu .2s cubic-bezier(.2,.8,.2,1)}
#flux .fx-n:active{transform:scale(.97)}
@keyframes fxMenu{from{opacity:0;transform:scale(.96)}}
}
@media (prefers-reduced-motion:reduce){#flux *{transition:none!important}}`
const SHORT={'Household · Linge':'Linge','Mes-apps · Supabase':'Supabase','Second cerveau Obsidian':'Obsidian','Core Memory Meals':'Recettes','Household · appli':'Household','Nos courses · Lidl':'Lidl'}
const PIXEL=/^Pixel\s*:\s*/i
const W=188,H=84,GX=58,GY=26,LANE=40,HEAD=42,BACK=3 // BACK : étapes finies gardées avant une tâche ouverte
const svg=d=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+d+'</svg>'
const I={
 check:svg('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),down:svg('<path d="M6 9l6 6 6-6"/>'),up:svg('<path d="M6 15l6-6 6 6"/>'),x:svg('<path d="M6 6l12 12M18 6L6 18"/>'),
 play:svg('<path d="M7 4.500v15l12-7.500z"/>'),stop:svg('<rect x="6" y="6" width="12" height="12" rx="1.500"/>'),
 fit:svg('<rect x="3" y="4" width="6.500" height="5" rx="1.200"/><rect x="14.500" y="4" width="6.500" height="5" rx="1.200"/><rect x="14.500" y="15" width="6.500" height="5" rx="1.200"/><path d="M9.500 6.500h5M12 6.500v11h2.500"/>'),
 full:svg('<path d="M14 4h6v6M20 4l-6.500 6.500M10 20H4v-6M4 20l6.500-6.500"/>'),less:svg('<path d="M20 10h-6V4M14 10l6.500-6.500M4 14h6v6M10 14l-6.500 6.500"/>'),
 aim:svg('<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="1.500"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>'),
 pixel:svg('<rect x="6.500" y="2.500" width="11" height="19" rx="2.500"/><path d="M11 18.500h2"/>'),
 choix:svg('<circle cx="6" cy="6" r="2.200"/><circle cx="6" cy="18" r="2.200"/><circle cx="18" cy="7" r="2.200"/><path d="M6 8.200v7.600M18 9.200c0 4-6 3-10 7"/>'),
 valide:svg('<path d="M12 3l7.500 3v5.500c0 4.500-3 7.800-7.500 9.500-4.500-1.700-7.500-5-7.500-9.500V6z"/><path d="M8.800 12l2.300 2.300 4.200-4.600"/>'),
 outil:svg('<path d="M14.500 6.500a4 4 0 0 1 5-1l-2.700 2.700 1 2 2 1L22 8.700a4 4 0 0 1-5.700 4.600L9 20.500a2.100 2.100 0 0 1-3-3l7.300-7.300a4 4 0 0 1 1.200-3.700z" transform="translate(-1)"/>'),
 toi:svg('<circle cx="12" cy="8" r="4"/><path d="M4.500 21c1.300-4 4.200-6 7.500-6s6.200 2 7.500 6"/>')
}
// Catégories : ce que Damien doit faire (même logique que « À faire »), puis l'IA qui travaille. « Autre » n'apparaît que si besoin.
const CATS=[['tester','Tester',I.pixel],['valider','Valider',I.valide],['choisir','Choisir',I.choix],['installer','Installer',I.outil],['autre','Autre',I.toi],['Claude','Claude'],['ChatGPT','ChatGPT'],['Grok','Grok Bot']]
const still=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
const name=p=>SHORT[p.nom]||p.nom,ai=n=>n==='Grok'?'Grok Bot':n
const up=s=>s.charAt(0).toUpperCase()+s.slice(1)
const clean=t=>up(taskSheet.plain(t).replace(PIXEL,''))
const brief=t=>clean(t).replace(/\s*\([^)]*\)/g,'').replace(/« /g,'«\u00a0').replace(/ »/g,'\u00a0»').trim()||clean(t)
const pctOf=p=>+((p.maj_version?p.maj_pct:p.pct)??0)
const ease=t=>1-(1-t)**3,clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
function span(ms){const m=Math.max(0,Math.round(ms/6e4));return m<60?m+' min':m<2880?Math.round(m/60)+' h':Math.round(m/1440)+' j'}
function at(iso){const d=new Date(iso);return isNaN(d)?'':day(d)===day(Date.now())?time(d):short(d)}
document.head.append(Object.assign(document.createElement('style'),{textContent:CSS}))
const view=document.createElement('div')
view.id='flux';view.hidden=true;view.setAttribute('role','tabpanel');view.setAttribute('aria-labelledby','afTab2')
$('board').before(view)
let chosen='',selected='',panel='',tab='steps',cat='',graph=null,play='',menu=false,placed=''
const failed=new Map(),busyKeys=new Set(),sentHere=new Set()

function catOf(n){
 if(n.kind==='ia')return n.who
 const t=clean(n.t)
 return PIXEL.test(taskSheet.plain(n.t))?'tester':/^(choisir|décider)/i.test(t)?'choisir':/^(valider|autoriser|relire)/i.test(t)||/ : valider/i.test(n.t)?'valider':/^(installer|configurer|coller|recoller)/i.test(t)?'installer':'autre'
}
const logo=who=>'<img alt="" data-ai="'+who+'" src="'+(taskSheet.LOGO[who]||taskSheet.LOGO.Claude)+'">'
const catIcon=([k,,i])=>i||logo(k)

// ---------- Le parcours d'un projet : cartes, câbles et places ----------
function build(p,only=''){
 const mine=splitTasks(p.en_attente),ia=splitTasks(p.prochaine_etape),rows=window.Historique?.of?.(p.id)||[]
 const nodes=new Map(),edges=new Map(),key=t=>taskSheet.plain(t).trim()
 const row=t=>rows.find(r=>r.tache&&taskSheet.sameTask(r.tache,t))
 const live=t=>{const me=mine.find(x=>taskSheet.sameTask(x,t));if(me)return {kind:'toi',t:me};const job=ia.find(x=>taskSheet.sameTask(x,t));return job?{kind:'ia',t:job}:null}
 // kind et when servent seulement à une tâche finie : une tâche encore ouverte dit elle-même à qui elle est.
 function node(t,kind,when,r=row(t)){
  const id=key(t);let n=nodes.get(id)
  if(!n){const l=live(t),by=r&&window.Historique?.who?.(r);n={id,p,t:l?l.t:r&&!r.tache&&window.Historique?.title?.(r)||t,open:!!l,kind:l?l.kind:by?(by==='Damien'?'toi':'ia'):kind,when:l?'':r?.quand||when||'',row:r,to:[],from:[],by};nodes.set(id,n)}
  return n
 }
 const join=(a,b,l)=>{if(a===b)return;const k=a.id+'→'+b.id,e=edges.get(k)||{a,b};if(l)e.l=l;if(!edges.has(k)){edges.set(k,e);a.to.push(b);b.from.push(a)}}
 // Un lien dont une tâche a disparu sans trace est ignoré : pas de faux câble.
 for(const l of Array.isArray(p.liens)?p.liens:[]){
  if(!l?.de||!l?.vers)continue
  const me=live(l.de),job=live(l.vers)
  if(!me&&!l.fait||me&&!job)continue
  const b=node(l.vers,'ia',l.fait);join(node(l.de,'toi',l.fait),b,l);b.l=l
 }
 for(const r of rows){
  const next=(r.debloque||[]).filter(t=>live(t)||row(t));if(!next.length)continue
  const a=node(r.tache||r.titre,'ia',r.quand,r)
  if(!a.open)next.forEach(t=>{const b=node(t,'ia');if(!b.to.includes(a))join(a,b)})
 }
 mine.forEach(t=>node(t,'toi'));ia.forEach(t=>node(t,'ia'))
 // On garde toutes les tâches ouvertes et ce qui les a amenées ; le reste est dans l'Historique.
 const keep=new Set(),far=new Map()
 const back=(n,d)=>{if(d>BACK||far.get(n)<=d)return;far.set(n,d);keep.add(n);n.from.forEach(m=>back(m,m.open?0:d+1))}
 nodes.forEach(n=>{if(n.open)back(n,0)})
 const list=[...keep],wires=[...edges.values()].filter(e=>keep.has(e.a)&&keep.has(e.b))
 list.forEach(n=>{n.to=n.to.filter(m=>keep.has(m));n.from=n.from.filter(m=>keep.has(m))})
 list.forEach(n=>{
  n.key=p.id+'¦'+n.id
  n.state=!n.open?'done':failed.has(n.key)||n.kind==='ia'&&n.l?.erreur?'ko':n.kind==='toi'?'toi':n.from.some(m=>m.open)?'wait':n.l?.envoi||sentHere.has(n.key)?'sent':'go'
  n.who=n.kind==='ia'?(!n.open&&n.by&&taskSheet.LOGO[n.by]?n.by:taskSheet.route(n.t)):'toi'
  n.cat=catOf(n)
 })
 const count={};list.forEach(n=>{if(n.open)count[n.cat]=(count[n.cat]||0)+1})
 // Groupes reliés, puis colonnes (ordre des étapes) et lignes.
 let lanes=[];const seen=new Set()
 for(const n of list){
  if(seen.has(n))continue
  const lane=[],todo=[n];seen.add(n)
  while(todo.length){const m=todo.pop();lane.push(m);[...m.to,...m.from].forEach(o=>{if(!seen.has(o)){seen.add(o);todo.push(o)}})}
  const col=(m,path=new Set())=>{if(m.col!=null)return m.col;if(path.has(m))return 0;path.add(m);return m.col=Math.max(-1,...m.from.map(o=>col(o,path)))+1}
  lane.forEach(m=>col(m))
  const open=lane.filter(m=>m.open&&(!only||m.cat===only)),rank=m=>taskSheet.level(m.t)*10+{ko:0,toi:1,go:2,sent:3,wait:4}[m.state]
  lanes.push({list:lane,solo:lane.length<2,now:open.sort((a,b)=>rank(a)-rank(b))[0],rank:Math.min(...open.map(rank))})
 }
 if(only)lanes=lanes.filter(l=>l.now) // now : l'étape en cours, dans la catégorie choisie
 const order=l=>l.solo?1+CATS.findIndex(c=>c[0]===l.now.cat):0
 lanes.sort((a,b)=>order(a)-order(b)||a.rank-b.rank||String(b.now.from[0]?.when||'').localeCompare(String(a.now.from[0]?.when||'')))
 let y=0,wide=0
 const heads=[];let group='',slot=0
 lanes.forEach((lane,i)=>{
  if(lane.solo){ // Sans lien : deux cartes par ligne, sous le titre de leur catégorie
   const n=lane.now
   if(group!==n.cat){if(slot%2)y+=H+GY;if(group)y+=LANE-GY;group=n.cat;slot=0;heads.push({cat:n.cat,y,n:lanes.filter(l=>l.solo&&l.now.cat===n.cat).length});y+=HEAD}
   n.lane=i;n.x=slot%2*(W+GY);n.y=y;wide=Math.max(wide,n.x+W);if(slot++%2)y+=H+GY
   if(i===lanes.length-1)y=n.y+H+LANE
   return
  }
  const cols=[];lane.list.forEach(m=>{(cols[m.col]||=[]).push(m);m.lane=i})
  const tall=Math.max(...cols.map(c=>c?.length||0))*(H+GY)-GY
  cols.forEach(c=>{
   if(!c)return
   const mid=m=>m.from.length?m.from.reduce((s,o)=>s+(o.y??0),0)/m.from.length:0
   c.sort((a,b)=>mid(a)-mid(b))
   c.forEach((m,j)=>{m.x=m.col*(W+GX);m.y=y+(tall-(c.length*(H+GY)-GY))/2+j*(H+GY);wide=Math.max(wide,m.x+W)})
  })
  y+=tall+LANE
 })
 const shown=new Set(lanes.flatMap(l=>l.list))
 return {p,count,heads,list:[...shown],wires:wires.filter(e=>shown.has(e.a)),lanes,w:wide,h:Math.max(0,y-LANE),byKey:new Map([...shown].map(n=>[n.key,n]))}
}
// Tous les projets qui ont une tâche ouverte ; ceux qui ont des parcours d'abord.
const graphs=()=>allProjects.map(p=>build(p)).filter(g=>g.list.length).sort((a,b)=>!a.wires.length-!b.wires.length||String(a.p.fin||'9999').localeCompare(String(b.p.fin||'9999')))

// ---------- Dessin ----------
function icon(n){
 return n.kind==='ia'?logo(n.who):CATS.find(c=>c[0]===n.cat)[2]
}
const ic=n=>'<span class="fx-ic">'+icon(n)+'</span>'
function status(n){
 if(n.state==='done')return n.when?'Fait '+at(n.when):'Fait'
 if(n.state==='sent')return (n.l?.envoi_mode==='app'?'Ouverte ':'Envoyée ')+(n.l?.envoi?at(n.l.envoi):'')
 return {toi:'À toi',go:'Prête',wait:'Attend',ko:'Erreur'}[n.state]
}
const card=n=>'<button type="button" class="fx-n '+n.state+(n.key===selected?' sel':'')+(cat&&n.cat!==cat?' dim':'')+'" data-key="'+esc(n.key)+'" style="left:'+n.x+'px;top:'+n.y+'px"'+(n.open?' data-pk="'+esc(n.p.id+'¦'+n.kind+'¦'+n.t)+'" data-kind="'+n.kind+'" data-item="'+esc(n.t)+'"':'')+' aria-label="'+esc((n.kind==='ia'?ai(n.who):'Toi')+', '+status(n)+' : '+clean(n.t))+'"><span class="fx-in">'+ic(n)+'<span class="fx-tt">'+esc(brief(n.t))+'</span><span class="fx-st">'+esc(status(n))+'</span></span>'+(n.state==='done'?'<span class="fx-ok">'+I.check+'</span>':'')+'</button>'
function wire(e,i){
 const x1=e.a.x+W,y1=e.a.y+H/2,x2=e.b.x,y2=e.b.y+H/2,m=Math.max(26,(x2-x1)/2)
 const d='M'+x1+' '+y1+'C'+(x1+m)+' '+y1+' '+(x2-m)+' '+y2+' '+x2+' '+y2
 return '<g class="fx-e '+(e.a.open?'wait':'on')+'" data-e="'+i+'"><path class="b" d="'+d+'"/><path class="l" pathLength="1" d="'+d+'"/><circle cx="'+x1+'" cy="'+y1+'" r="4"/><circle cx="'+x2+'" cy="'+y2+'" r="4"/></g>'
}
view.innerHTML='<p class="fx-none" hidden>Aucune tâche ouverte.</p><div class="fx-all"><div class="fx-hd"><button type="button" class="fx-pick" aria-haspopup="menu" aria-expanded="false"></button><button type="button" class="fx-run"></button><div class="fx-menu" role="menu" aria-label="Choisir un projet" hidden></div></div>'
 +'<div class="fx-cats" role="group" aria-label="Filtrer par catégorie"></div><div class="fx-stage"><div class="fx-cv" role="group" aria-label="Parcours des tâches"><div class="fx-world"></div></div>'
 +'<div class="fx-tools" role="toolbar" aria-label="Vue"><button type="button" data-z="-" aria-label="Dézoomer">−</button><button type="button" data-z="1" aria-label="Taille normale">100 %</button><button type="button" data-z="+" aria-label="Zoomer">+</button><button type="button" data-z="fit" aria-label="Vue large">'+I.fit+'</button><button type="button" data-z="aim" aria-label="Aller à l’étape en cours">'+I.aim+'</button><button type="button" class="fx-full-b" aria-pressed="false" aria-label="Plein écran">'+I.full+'</button></div>'
 +'<button type="button" class="fx-bar" aria-expanded="false"></button><div class="fx-sheet" role="region" aria-label="Détail"></div></div></div>'
const q=s=>view.querySelector(s),stage=q('.fx-stage'),cv=q('.fx-cv'),world=q('.fx-world'),sheet=q('.fx-sheet')
const nodeEl=n=>[...world.querySelectorAll('.fx-n')].find(e=>e.dataset.key===n.key)
const current=()=>graph.byKey.get(selected)||graph.lanes[0].now
const lane=()=>graph.lanes[current().lane]

function render(){
 if(!window.taskSheet||view.hidden)return
 const all=graphs(),old=graph,was=old?.p.id,ref=old&&anchor()
 graph=all.find(g=>g.p.id===chosen)||all[0]||null
 const full=graph
 if(graph&&cat){
  // Dernière tâche de la catégorie faite : on montre tout, avec ce qu'elle vient de débloquer.
  if(!graph.count[cat]||play&&graph.byKey.has(play)&&!build(graph.p,cat).byKey.has(play))cat=''
  else graph=build(graph.p,cat)
 }
 q('.fx-none').hidden=!!graph;q('.fx-all').hidden=!graph
 if(!graph)return
 const {p,wires}=graph
 if(was!==p.id||selected&&!graph.byKey.has(selected)){selected='';if(panel==='node')panel=''}
 stopReplay()
 const n=k=>g=>g.list.filter(x=>x.open&&x.kind===k).length,mine=n('toi'),ias=n('ia'),both=(m,i)=>[m?'<b class="m">'+m+' à toi</b>':'',i?'<b class="i">'+i+' IA</b>':''].filter(Boolean)
 q('.fx-pick').innerHTML=esc(name(p))+I.down+'<small>'+pctOf(p)+' %</small>'
 q('.fx-menu').innerHTML=all.map(g=>'<button type="button" role="menuitemradio" aria-checked="'+(g===graph)+'" data-projet="'+esc(g.p.id)+'">'+esc(name(g.p))+'<span>'+both(mine(g),ias(g)).join('')+'</span></button>').join('')
 const focus=document.activeElement?.closest?.('#flux .fx-n')?.dataset.key
 paintCats(full.count)
 world.innerHTML='<svg aria-hidden="true">'+wires.map(wire).join('')+'</svg>'+graph.heads.map(h=>{const c=CATS.find(x=>x[0]===h.cat);return '<div class="fx-sec" style="top:'+h.y+'px">'+catIcon(c)+c[1]+'<small>'+h.n+' sans lien</small></div>'}).join('')+graph.lanes.flatMap(l=>l.list.slice().sort((a,b)=>a.col-b.col||a.y-b.y)).map(card).join('')
 paintRun();paintBar();paintSheet()
 taskSheet.sync(view)
 const view0=p.id+'¦'+cat,now=ref&&graph.byKey.get(ref.key)
 if(placed!==view0){placed=view0;aim(graph.lanes[0].now,0)}
 else{if(now){cam.x+=(ref.x-now.x)*cam.k;cam.y+=(ref.y-now.y)*cam.k}apply()} // une carte a changé de place : la vue la suit
 if(focus)[...world.querySelectorAll('.fx-n')].find(e=>e.dataset.key===focus)?.focus({preventScroll:true})
 if(play){const from=graph.byKey.get(play);play='';if(from&&!from.open)unlock(from)}
}
const paintRun=()=>{const b=q('.fx-run');b.disabled=!replay&&path(current()).length<2;b.innerHTML=replay?I.stop+'Arrêter':I.play+'Rejouer'}
function paintCats(count){
 const row=q('.fx-cats'),all=Object.values(count).reduce((a,b)=>a+b,0),btn=(k,word,n,i='')=>'<button type="button" data-cat="'+k+'" aria-pressed="'+(cat===k)+'"'+(n?'':' disabled')+'>'+i+word+'<small>'+n+'</small></button>'
 row.innerHTML=btn('','Tout',all)+CATS.filter(c=>c[0]!=='autre'||count.autre).map(c=>btn(c[0],c[1],count[c[0]]||0,catIcon(c))).join('')
}
// Repère de la vue : la carte ouverte, sinon la plus proche du centre.
function anchor(){
 if(graph.byKey.has(selected)&&panel)return graph.byKey.get(selected)
 const b=box(),x=(b.w/2-cam.x)/cam.k-W/2,y=(b.h/2-cam.y)/cam.k-H/2
 return graph.list.reduce((m,n)=>Math.hypot(n.x-x,n.y-y)<Math.hypot(m.x-x,m.y-y)?n:m)
}
function paintBar(){
 const n=current(),l=path(n)
 q('.fx-bar').innerHTML=(graph.lanes[n.lane].solo?'Sans lien':'Étape '+l.length+' sur '+(l.length+after(n)))+'<span class="'+n.state+'">'+esc(status(n))+'</span>'+I.up
}
// Le chemin qui mène à une carte, dans l'ordre des étapes ; et le nombre d'étapes qui suivent.
function path(n){const s=new Set();(function go(m){if(s.has(m))return;s.add(m);m.from.forEach(go)})(n);return [...s].sort((a,b)=>a.col-b.col||a.y-b.y)}
function after(n){const s=new Set();(function go(m){m.to.forEach(o=>{if(!s.has(o)){s.add(o);go(o)}})})(n);return s.size}
const chain=()=>{const n=current(),s=new Set(path(n));(function go(m){m.to.forEach(o=>{if(!s.has(o)){s.add(o);go(o)}})})(n);return [...s].sort((a,b)=>a.col-b.col||a.y-b.y)}
const begun=n=>Math.max(...n.from.map(m=>Date.parse(m.when)||0),0)

function paintSheet(){
 const keep=sheet.scrollTop,inside=sheet.contains(document.activeElement)
 if(panel==='node'&&graph.byKey.has(selected)){
  const n=graph.byKey.get(selected),off=busyKeys.has(n.key)?' disabled':'',who=n.kind==='ia'?ai(n.who):PIXEL.test(taskSheet.plain(n.t))?'À toi · Pixel':'À toi'
  const rel=(word,m)=>'<button type="button" class="fx-rel" data-go="'+esc(m.key)+'"><small>'+word+'</small>'+ic(m)+'<b>'+esc(brief(m.t))+'</b></button>'
  const err=failed.get(n.key)||n.state==='ko'&&n.l?.erreur,proof=/^https:\/\//.test(n.row?.preuve||'')?n.row.preuve:''
  const old=n.state==='sent'&&n.l?.envoi&&Date.now()-Date.parse(n.l.envoi)>864e5
  const btn=(what,word,main)=>'<button type="button" data-do="'+what+'"'+(main?' class="p"':'')+off+'>'+(off&&main?(what==='fait'?'Enregistrement…':'Envoi…'):word)+'</button>'
  let go=''
  if(n.open&&n.kind==='toi')go=btn('fait',err?'Réessayer':'C’est fait',1)
  else if(n.state==='go')go=btn('envoyer','Envoyer à '+ai(n.who),1)
  else if(old)go=btn('envoyer','Relancer '+ai(n.who),1)
  else if(n.state==='ko')go=btn('envoyer','Réessayer',1)+(n.who==='Grok'?'':btn('ouvrir','Ouvrir '+n.who))
  else if(proof)go='<a href="'+esc(proof)+'"'+external+'>'+(/\/pull\/(\d+)/.test(proof)?'Voir la PR '+proof.match(/\/pull\/(\d+)/)[1]:'Voir la preuve')+'</a>'
  sheet.innerHTML='<div class="fx-sh">'+ic(n)+esc(who)+'<small>'+esc(n.state==='toi'?'':status(n))+'</small><button type="button" class="x" data-close aria-label="Fermer">'+I.x+'</button></div><p class="fx-full">'+esc(clean(n.t))+'</p>'
   +(err?'<p class="fx-say ko">'+esc(err)+'</p>':n.state==='done'&&n.row?.detail&&n.row.agent===n.row.par?'<p class="fx-say">'+esc(n.row.detail)+'</p>':'')
   +n.from.map(m=>rel(m.open?'Attend':'Vient de',m)).join('')+n.to.map(m=>rel('Débloque',m)).join('')+(go?'<div class="fx-go">'+go+'</div>':'')
 }else if(panel==='run'){
  const l=chain(),now=Date.now(),known=l.flatMap(n=>[begun(n),Date.parse(n.when)||0]).filter(Boolean),t0=Math.min(now-6e4,...known),x=t=>clamp((t-t0)/(now-t0)*100,0,100)
  const steps=l.map(n=>{
   const end=n.open?now:Date.parse(n.when),from=begun(n),bar=n.state==='wait'||!from&&n.open?'':'<i style="left:min('+x(from||end)+'%,calc(100% - 6px));width:'+Math.max(0,x(end)-x(from||end))+'%"></i>'
   return '<button type="button" class="fx-row '+n.state+'" data-go="'+esc(n.key)+'">'+ic(n)+'<b>'+esc(brief(n.t))+'</b><em aria-hidden="true">'+bar+'</em><small>'+(n.state==='wait'?'Attend':n.open?(from?span(now-from):'À faire'):at(n.when))+'</small></button>'
  }).join('')
  const log=l.filter(n=>!n.open).sort((a,b)=>String(b.when).localeCompare(String(a.when))).map(n=>'<div class="fx-log">'+ic(n)+'<small>'+esc((n.kind==='ia'?ai(n.who):'Toi')+' · '+at(n.when))+'</small><p>'+esc(n.row?.detail&&n.row.agent===n.row.par?n.row.detail:clean(n.t))+'</p></div>').join('')
  sheet.innerHTML='<div class="fx-sh"><div class="fx-tabs" role="tablist" aria-label="Parcours"><button type="button" role="tab" data-tab="steps" aria-selected="'+(tab==='steps')+'">Étapes</button><button type="button" role="tab" data-tab="log" aria-selected="'+(tab==='log')+'">Journal</button></div><button type="button" class="x" data-close aria-label="Fermer">'+I.x+'</button></div>'
   +(tab==='steps'?steps:log||'<p class="fx-say">Rien de terminé sur ce parcours.</p>')
 }
 sheet.scrollTop=keep
 if(inside&&panel)(sheet.querySelector('[data-do]:not(:disabled)')||sheet.querySelector('[data-close]'))?.focus({preventScroll:true})
 sheet.classList.toggle('up',!!panel);q('.fx-bar').setAttribute('aria-expanded',String(panel==='run'))
}

// ---------- Caméra ----------
const cam={x:0,y:0,k:1};let anim=0,replay=null
const box=()=>({w:cv.clientWidth,h:cv.clientHeight-(panel?Math.min(sheet.offsetHeight,cv.clientHeight*.74):50)})
function apply(){
 const w=cv.clientWidth,h=cv.clientHeight,m=70
 cam.x=clamp(cam.x,m-graph.w*cam.k,w-m);cam.y=clamp(cam.y,m-graph.h*cam.k,h-m-50)
 world.style.transform='translate('+cam.x+'px,'+cam.y+'px) scale('+cam.k+')'
 cv.style.backgroundPosition=cam.x+'px '+cam.y+'px';const s=18*cam.k*(cam.k<.6?2:1);cv.style.backgroundSize=s+'px '+s+'px'
 world.classList.toggle('far',cam.k<.55)
 q('[data-z="1"]').textContent=Math.round(cam.k*100)+' %'
}
const halt=()=>{cancelAnimationFrame(anim);anim=0}
function fly(to,ms=420){
 halt();const a={...cam}
 if(!ms||still()){Object.assign(cam,to);apply();return}
 const t0=performance.now();anim=requestAnimationFrame(function f(now){
  const t=clamp((now-t0)/ms,0,1),e=ease(t);for(const c of ['x','y','k'])cam[c]=a[c]+(to[c]-a[c])*e
  apply();anim=t<1?requestAnimationFrame(f):0
 })
}
// Place une carte à gauche, le câble qui sort et la carte suivante restent visibles.
const spot=(n,k=1)=>{const b=box();return {k,x:(b.w>520?b.w/2-W*k/2:n.to.length||graph.lanes[n.lane].solo&&!n.x?26:Math.max(26,b.w-W*k-26))-n.x*k,y:Math.min(b.h/2-(n.y+H/2)*k,Math.max(34,(b.h-60-graph.h*k)/2))}}
const aim=(n,ms)=>fly(spot(n,clamp(cam.k,.9,1)),ms)
// Vue large : toute la longueur des parcours ; s'il y en a beaucoup, on glisse vers le bas.
function fit(ms){const b=box(),k=clamp((b.w-36)/graph.w,.22,.9);fly({k,x:(b.w-graph.w*k)/2,y:Math.max(20,(b.h-60-graph.h*k)/2)},ms)}
function zoom(k,cx=cv.clientWidth/2,cy=box().h/2,ms=220){k=clamp(k,.22,1.6);const r=k/cam.k;fly({k,x:cx-(cx-cam.x)*r,y:cy-(cy-cam.y)*r},ms)}
const fingers=new Map();let drag=null,moved=0
cv.addEventListener('pointerdown',e=>{
 if(e.button)return
 halt();stopReplay();closeMenu();fingers.set(e.pointerId,{x:e.clientX,y:e.clientY})
 moved=fingers.size>1?99:0;drag={vx:0,vy:0,at:e.timeStamp}
})
cv.addEventListener('pointermove',e=>{
 const f=fingers.get(e.pointerId);if(!f||!drag)return
 const dx=e.clientX-f.x,dy=e.clientY-f.y
 if(fingers.size===1){
  if(moved<7){moved=Math.max(moved,Math.hypot(dx,dy));if(moved<7)return;cv.setPointerCapture(e.pointerId);cv.classList.add('drag')}
  const dt=Math.max(1,e.timeStamp-drag.at);drag.vx=dx/dt;drag.vy=dy/dt;drag.at=e.timeStamp
  cam.x+=dx;cam.y+=dy;apply()
 }else{
  const o=[...fingers].find(([id])=>id!==e.pointerId)[1],r=cv.getBoundingClientRect()
  const was=Math.hypot(f.x-o.x,f.y-o.y)||1,now=Math.hypot(e.clientX-o.x,e.clientY-o.y),k=clamp(cam.k*now/was,.22,1.6),z=k/cam.k
  const mx=(f.x+o.x)/2-r.left,my=(f.y+o.y)/2-r.top
  cam.x=mx-(mx-cam.x)*z+dx/2;cam.y=my-(my-cam.y)*z+dy/2;cam.k=k;apply()
 }
 f.x=e.clientX;f.y=e.clientY
})
const lift=e=>{
 if(!fingers.delete(e.pointerId)||fingers.size)return
 cv.classList.remove('drag')
 let {vx,vy,at:last}=drag||{};drag=null
 if(moved<7||moved===99||e.timeStamp-last>60||still())return
 let t0=performance.now();anim=requestAnimationFrame(function f(now){const dt=Math.min(40,now-t0);t0=now;cam.x+=vx*dt;cam.y+=vy*dt;const s=Math.exp(-dt/170);vx*=s;vy*=s;apply();anim=Math.hypot(vx,vy)>.02?requestAnimationFrame(f):0})
}
cv.addEventListener('pointerup',lift);cv.addEventListener('pointercancel',lift)
cv.addEventListener('click',e=>{if(moved>=7&&e.detail){e.stopPropagation();e.preventDefault()}moved=0},true)
cv.addEventListener('wheel',e=>{e.preventDefault();stopReplay();const r=cv.getBoundingClientRect();if(e.ctrlKey)zoom(cam.k*Math.exp(-e.deltaY/200),e.clientX-r.left,e.clientY-r.top,0);else{halt();cam.x-=e.deltaX;cam.y-=e.deltaY;apply()}},{passive:false})
cv.addEventListener('focusin',e=>{const n=e.target.matches?.('.fx-n:focus-visible')&&graph.byKey.get(e.target.dataset.key);if(n&&!drag&&!panel)aim(n)})
new ResizeObserver(()=>{if(!view.hidden&&graph)apply()}).observe(cv)

// ---------- Rejouer : les étapes déjà faites s'allument une par une, jusqu'à celle qui attend ----------
function stopReplay(){
 if(!replay)return
 cancelAnimationFrame(replay.raf);replay=null
 world.classList.remove('replay')
 world.querySelectorAll('.in,.lit,.run').forEach(e=>e.classList.remove('in','lit','run'))
 world.querySelectorAll('.fx-e .l').forEach(e=>e.style.strokeDashoffset='')
 paintRun()
}
function start(){
 const l=path(current()),D=950,k=.92,els=l.map(nodeEl),order=new Map(l.map((n,i)=>[n,i]))
 panel='';paintSheet();halt()
 const lines=graph.wires.map((e,i)=>({i:order.get(e.b),ok:order.has(e.a)&&order.has(e.b),el:world.querySelector('[data-e="'+i+'"]')})).filter(x=>x.ok)
 if(still()){aim(l.at(-1),0);panel='run';paintSheet();return}
 world.classList.add('replay');els.forEach(e=>e.classList.add('in'));lines.forEach(x=>x.el.classList.add('in'))
 const from={...cam},t0=performance.now(),total=(l.length-1)*D+500
 const mid=n=>{const b=box();return {x:b.w/2-(n.x+W/2)*k,y:b.h/2-(n.y+H/2)*k}},first=mid(l[0])
 replay={raf:requestAnimationFrame(function f(now){
  const t=now-t0-380,s=clamp(Math.floor(t/D),0,l.length-1),u=clamp(t/D-s,0,1)
  if(t<0){const e=ease(clamp(1+t/380,0,1));cam.x=from.x+(first.x-from.x)*e;cam.y=from.y+(first.y-from.y)*e;cam.k=from.k+(k-from.k)*e}
  else{const a=mid(l[s]),b=mid(l[Math.min(s+1,l.length-1)]),g=clamp((u-.4)/.6,0,1),e=g*g*(3-2*g);cam.k=k;cam.x=a.x+(b.x-a.x)*e;cam.y=a.y+(b.y-a.y)*e}
  apply()
  els.forEach((el,i)=>{const run=t>=0&&i===s&&(u<.45||i===l.length-1);el.classList.toggle('run',run);el.classList.toggle('lit',t>=0&&(i<s||i===s&&!run))})
  lines.forEach(x=>x.el.querySelector('.l').style.strokeDashoffset=l[x.i].from.some(m=>m.open)&&l[x.i]===l.at(-1)&&t<0?1:1-clamp(((t/D)-(x.i-1)-.4)/.6,0,1))
  if(t<total)replay.raf=requestAnimationFrame(f)
  else{const n=l.at(-1);stopReplay();selected=n.key;panel='run';tab='steps';paint();aim(n)}
 })}
 paintRun()
}
// Une tâche vient d'être faite : la lumière part vers ce qu'elle débloque, la caméra suit.
function unlock(n){
 const next=n.to.find(m=>m.open)||n
 selected=next.key;panel='node';paint();aim(next,700)
 if(still())return
 graph.wires.forEach((e,i)=>{if(e.a===n)world.querySelector('[data-e="'+i+'"] .l').animate([{strokeDashoffset:1},{strokeDashoffset:0}],{duration:700,easing:'cubic-bezier(.4,0,.3,1)'})})
}
function paint(){world.querySelectorAll('.fx-n').forEach(e=>e.classList.toggle('sel',!!panel&&e.dataset.key===selected));paintRun();paintBar();paintSheet()}
function openNode(n){selected=n.key;panel='node';paint();aim(n)}
const closeMenu=()=>{menu=false;q('.fx-menu').hidden=true;q('.fx-pick').setAttribute('aria-expanded','false')}
// ---------- Plein écran : la page passe devant tout et le navigateur cache sa barre. Retour Android, Échap ou le même bouton pour sortir ----------
const isFull=()=>view.classList.contains('full')
function setFull(on){
 if(on===isFull())return
 stopReplay();halt();closeMenu()
 view.classList.toggle('full',on);document.documentElement.classList.toggle('fx-lock',on)
 const b=q('.fx-full-b');b.innerHTML=on?I.less:I.full;b.setAttribute('aria-pressed',String(on));b.setAttribute('aria-label',on?'Quitter le plein écran':'Plein écran')
 // Tout le document, pas seulement le Flux : sinon les menus et messages, posés sur la page, seraient cachés.
 if(on)document.documentElement.requestFullscreen?.({navigationUI:'hide'}).catch(()=>{})
 else if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})
 if(graph)frame()
}
// Cadre la vue : la carte ouverte, sinon toute la largeur en plein écran, sinon l'étape en cours.
const frame=()=>panel||!isFull()?aim(current(),0):fit(0)
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement)setFull(false);else if(isFull()&&graph)requestAnimationFrame(frame)})
function show(on){
 if(on===!view.hidden)return
 view.hidden=!on;if(!on){setFull(false);stopReplay();halt();closeMenu();return}
 placed='';render()
}

// ---------- Actions ----------
// Relit les liens puis change seulement celui-ci, pour ne pas écraser le travail d'une IA.
async function saveLink(x,change){
 const client=await maClient()
 const got=await client.from('projets').select('liens').eq('id',x.p.id).single()
 if(got.error)throw got.error
 const same=l=>l.de===x.l.de&&l.vers===x.l.vers
 if(!(got.data.liens||[]).some(same))throw Error('absent')
 const liens=got.data.liens.map(l=>{if(!same(l))return l;const n={...l,...change};for(const k in n)if(n[k]==null)delete n[k];return n})
 const upd=await client.from('projets').update({liens,maj:new Date().toISOString()}).eq('id',x.p.id).select('id')
 if(upd.error||!upd.data?.length)throw upd.error||Error('denied')
 const live=allProjects.find(p=>p.id===x.p.id);if(live)live.liens=liens
}
const taskOf=n=>({projectId:n.p.id,projectName:n.p.nom,status:n.p.statut+' · '+(+n.p.pct||0)+' %',kind:n.kind,item:n.t,onChange:()=>load()})
async function act(n,what){
 if(busyKeys.has(n.key))return
 busyKeys.add(n.key);failed.delete(n.key);paintSheet()
 // Sans lien écrit dans projets.liens (câble venu de l'Historique), l'envoi est seulement gardé à l'écran.
 const save=async(change,ok)=>{if(n.l)await saveLink({p:n.p,l:n.l},change);else if(ok)sentHere.add(n.key);else failed.set(n.key,change.erreur)}
 try{
  if(what==='fait'){
   let fresh
   play=n.key
   const ok=await taskSheet.doneTask({...taskOf(n),onChange:()=>fresh=load()})
   if(!ok){play='';failed.set(n.key,'Pas enregistré. Réessaie.')}
   await fresh
  }else if(what==='ouvrir'||n.who==='ChatGPT'){
   if(await taskSheet.openAI(n.who,taskSheet.context(taskOf(n))))await save({envoi:new Date().toISOString(),envoi_mode:'app',erreur:null},true)
  }else{
   const ok=await taskSheet.auto(n.who,taskOf(n))
   // Routine Claude pas encore configurée : Claude s'ouvre avec la demande, comme partout ailleurs (AGENTS.md).
   if(!ok&&n.who==='Claude'&&await taskSheet.openAI('Claude',taskSheet.context(taskOf(n))))await save({envoi:new Date().toISOString(),envoi_mode:'app',erreur:null},true)
   else await save(ok?{envoi:new Date().toISOString(),envoi_mode:null,erreur:null}:{envoi:null,envoi_mode:null,erreur:ai(n.who)+' n’a pas reçu la tâche.'},ok)
  }
 }catch{play='';taskSheet.toast('Pas enregistré : actualise puis réessaie')}
 finally{busyKeys.delete(n.key);render();const now=graph?.byKey.get(selected);if(panel==='node'&&now)aim(now)}
}
view.onclick=e=>{
 const on=s=>e.target.closest(s),pick=on('[data-projet]'),z=on('[data-z]'),card=on('.fx-n'),go=on('[data-go]'),t=on('[data-tab]'),b=on('[data-do]'),c=on('[data-cat]')
 if(on('.fx-pick')){menu=!menu;q('.fx-menu').hidden=!menu;q('.fx-pick').setAttribute('aria-expanded',String(menu));if(menu)q('.fx-menu [aria-checked=true]')?.focus();return}
 if(pick){chosen=pick.dataset.projet;selected='';panel='';closeMenu();render();q('.fx-pick').focus({preventScroll:true});return}
 if(c){cat=c.dataset.cat;selected='';panel='';render();const b=q('.fx-cats [aria-pressed=true]');b.focus({preventScroll:true});b.parentNode.scrollTo({left:b.offsetLeft-b.parentNode.offsetLeft-60,behavior:still()?'auto':'smooth'});return}
 closeMenu()
 if(on('.fx-full-b')){setFull(!isFull());return}
 if(on('.fx-run')){replay?stopReplay():start();return}
 if(z){stopReplay();const k=z.dataset.z;if(k==='fit')fit();else if(k==='aim')aim(lane().now);else zoom(k==='1'?1:cam.k*(k==='+'?1.3:1/1.3));return}
 if(card){openNode(graph.byKey.get(card.dataset.key));return}
 if(go){openNode(graph.byKey.get(go.dataset.go));sheet.scrollTop=0;return}
 if(t){tab=t.dataset.tab;paintSheet();sheet.scrollTop=0;q('[data-tab="'+tab+'"]').focus({preventScroll:true});return}
 if(on('.fx-bar')){stopReplay();selected=current().key;panel='run';paint();aim(current());return}
 if(on('[data-close]')||on('.fx-cv')){if(panel){panel='';paint()}return}
 if(b){const n=graph.byKey.get(selected);if(n)act(n,b.dataset.do)}
}
document.addEventListener('keydown',e=>{if(e.key!=='Escape'||view.hidden||!graph||document.querySelector('dialog[open],.tsk.on'))return;if(menu){closeMenu();q('.fx-pick').focus()}else if(panel){const n=graph.byKey.get(selected);panel='';paint();n&&nodeEl(n)?.focus({preventScroll:true})}else setFull(false)})
window.fluxTab={render,show}
if(allProjects.length)render()
})()
