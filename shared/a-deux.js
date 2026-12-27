// Dashboard famille › À deux : les 6 envies du couple pour 2027. Trois reviennent chaque dimanche, trois se vivent une fois.
// Données : docs · household/couple. Un document par dimanche (id = sa date) et un par envie de l’année, pour que deux
// téléphones ne s’écrasent pas. Dimanche : {r: rituel, m: marche, s: souvenir, mot: texte}. Envie : {fait: date, mot: texte, n: séances}.
;(()=>{
const AN=2027,N=52,BUT=40,SEANCES=4
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')
const at=k=>new Date(k+'T12:00:00')
const jour=k=>at(k).toLocaleDateString('fr-CH',{day:'numeric',month:'long'})
const DIM=[...Array(N)].map((_,i)=>iso(new Date(AN,0,3+i*7,12))) // 3 janvier → 26 décembre
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')

// ---------- Dessins ----------
const svg=(w,h,s)=>'<svg viewBox="0 0 '+w+' '+h+'" aria-hidden="true">'+s+'</svg>'
const COEUR='M0 5.6C-7.4.6-5.4-5.4-1.9-5.4-.8-5.4 0-4.4 0-3.7 0-4.4.8-5.4 1.9-5.4 5.4-5.4 7.4.6 0 5.6Z'
const coeur=(x,y,k,c)=>'<path transform="translate('+x+' '+y+') scale('+k+')" d="'+COEUR+'" style="fill:'+c+'"/>'
const PAPIER=['#fff1e6','#ffc39d','#ff8a4a','#9fb4bd','#ffe0c8']
// Place fixe de chaque papier : le bocal se remplit de bas en haut, 5 par rangée.
const papier=i=>{const h=Math.sin(i*12.9898)*43758.5453,a=h-Math.floor(h),r=Math.floor(i/5),c=i%5
 return '<rect class="ad-mot" x="-4.6" y="-2.9" width="9.2" height="5.8" rx="1" transform="translate('+(29.8+c*9.1+(r%2?1.4:-1)).toFixed(1)+' '+(69-r*3.35+a*1.6).toFixed(1)+') rotate('+Math.round(a*70-35)+')" fill="'+PAPIER[(i*3+r)%5]+'" stroke="#3a1a0c" stroke-width=".5"/>'}
const VERRE='M29 24H67C67 29 74 29 74 37V66A8 8 0 0 1 66 74H30A8 8 0 0 1 22 66V37C22 29 29 29 29 24Z'
const bocal=n=>svg(96,80,'<ellipse cx="48" cy="74" rx="34" ry="4" fill="#000" opacity=".45"/><path d="'+VERRE+'" fill="#ffffff17"/>'
 +'<g class="ad-mots">'+[...Array(n)].map((_,i)=>papier(i)).join('')+'</g><path d="'+VERRE+'" fill="none" stroke="#cfd5dc" stroke-width="1.8"/>'
 +'<path d="M27.5 42V60" stroke="#fff" stroke-opacity=".5" stroke-width="2.6" stroke-linecap="round"/>'
 +'<rect x="26" y="12" width="44" height="11.5" rx="3" fill="#e2541a"/><path d="M26 19H70V20.5A3 3 0 0 1 67 23.5H29A3 3 0 0 1 26 20.5Z" fill="#a83a0c"/><path d="M33 14V19M40.5 14V19M48 14V19M55.5 14V19M63 14V19" stroke="#ffb98f" stroke-opacity=".55" stroke-width="1.3" stroke-linecap="round"/>'
 +'<rect x="35" y="42" width="26" height="18" rx="3.5" fill="#fff1e6"/><text x="48" y="55.6" text-anchor="middle" font-size="13.5" font-weight="700" fill="#4a2616">'+n+'</text>')
const DESSIN={
 r:svg(96,80,'<ellipse cx="48" cy="70" rx="42" ry="4.5" fill="#000" opacity=".45"/>'
  +'<path d="M16 44H12.5A6 6 0 0 0 12.5 56H17M80 44H83.5A6 6 0 0 1 83.5 56H79" fill="none" stroke-width="4" stroke="#e2541a"/><path d="M80 44H83.5A6 6 0 0 1 83.5 56H79" fill="none" stroke-width="4" stroke="#e8c4ad"/>'
  +'<path d="M16 38H44V58A11 11 0 0 1 33 69H27A11 11 0 0 1 16 58Z" fill="#ff8a4a"/><path d="M36 38H44V58A11 11 0 0 1 33 69H31C35 66 36 62 36 58Z" fill="#e2541a"/><ellipse cx="30" cy="38" rx="14" ry="3.6" fill="#5a2410"/><ellipse cx="30" cy="38" rx="14" ry="3.6" fill="none" stroke="#ffb98f" stroke-width="1.5"/>'
  +'<path d="M52 38H80V58A11 11 0 0 1 69 69H63A11 11 0 0 1 52 58Z" fill="#fff1e6"/><path d="M72 38H80V58A11 11 0 0 1 69 69H67C71 66 72 62 72 58Z" fill="#e8c4ad"/><ellipse cx="66" cy="38" rx="14" ry="3.6" fill="#5a2410"/><ellipse cx="66" cy="38" rx="14" ry="3.6" fill="none" stroke="#fff" stroke-width="1.5"/>'
  +'<path d="M27 30C22 25 32 21 27 15M69 30C74 25 64 21 69 15" fill="none" stroke="#ffc39d" stroke-opacity=".75" stroke-width="2.2" stroke-linecap="round"/>'+coeur(48,17,1.55,'#ff8a4a')),
 m:svg(96,80,'<circle cx="74" cy="20" r="9" fill="#ffc39d"/><path d="M3 71C20 63 76 63 93 71C76 76 20 76 3 71Z" fill="#6b2f16"/>'
  // chien
  +'<path d="M7 54L4.5 48" stroke="#ffc39d" stroke-width="2.4" stroke-linecap="round"/><path d="M9 59V67M12 59V67M17 59V67M20 59V67" stroke="#e0a27c" stroke-width="2.3" stroke-linecap="round"/><rect x="6" y="52.5" width="16" height="7.5" rx="3.7" fill="#ffc39d"/><path d="M19 54C18 48 21 46 24 46.5C27 47 28.5 49 29.5 51.5C28 54 24 55 21 56Z" fill="#ffc39d"/><path d="M21 47L19.5 52.5L23 51Z" fill="#b5653a"/><path d="M22 54Q28 45 32 43" fill="none" stroke="#cfd5dc" stroke-width="1"/>'
  // lui, elle, main dans la main
  +'<path d="M35 48L31 66M39 48L43 66" stroke="#7f949e" stroke-width="4" stroke-linecap="round"/><path d="M31 32Q37 27 43 32L44 50H30Z" fill="#9fb4bd"/><circle cx="37" cy="22.5" r="5.6" fill="#f0c4a6"/><path d="M31.4 22C31 15.5 43 15 42.6 21.5C39 20 35 20 31.4 22Z" fill="#5a2410"/>'
  +'<path d="M53 51L50 66M57 51L61 66" stroke="#f0c4a6" stroke-width="3.6" stroke-linecap="round"/><path d="M49.5 35Q55 30.5 60.5 35L63 53H47Z" fill="#ff8a4a"/><path d="M49.5 25C49 18 61 18 60.5 25L61.5 32H48.5Z" fill="#8a3a14"/><circle cx="55.5" cy="26" r="5" fill="#f0c4a6"/><path d="M50 24.5C51 19.5 59.5 19.5 60.5 24.5C57 23 53 23 50 24.5Z" fill="#8a3a14"/>'
  +'<path d="M42 35L46 44L50 37" fill="none" stroke="#c7d5db" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M59 37L68 44" stroke="#e2541a" stroke-width="3" stroke-linecap="round"/>'
  // poussette
  +'<path d="M67 43L71 52" stroke="#cfd5dc" stroke-width="2" stroke-linecap="round"/><path d="M69 51H90C90 58 86 61 80 61H77C72 61 69 57 69 51Z" fill="#fff1e6"/><path d="M79 51V40A11 11 0 0 1 90 51Z" fill="#e2541a"/><circle cx="74" cy="65.5" r="3.3" fill="#1a0f0a" stroke="#cfd5dc" stroke-width="1.7"/><circle cx="86" cy="65.5" r="3.3" fill="#1a0f0a" stroke="#cfd5dc" stroke-width="1.7"/>'),
 lieu:svg(112,84,'<circle cx="84" cy="24" r="12" fill="#ffc39d"/>'
  +'<path d="M50 70L78 34L108 70Z" fill="#4f626b"/><path d="M78 34L69.5 45L75 43L79 47L83 42L87.5 45.4Z" fill="#eef1f5"/><path d="M4 72L42 18L80 72Z" fill="#7f949e"/><path d="M42 18L80 72H50L44 48Z" fill="#647983"/><path d="M42 18L30 35L36 33L41 39L47 32L53.6 34.5Z" fill="#fff"/>'
  +'<path d="M2 76C18 60 44 62 62 68S96 66 110 76C92 83 20 83 2 76Z" fill="#a83a0c"/><path d="M20 80C34 76 22 70 44 69S66 73 74 70" fill="none" stroke="#ffd9bf" stroke-width="2.2" stroke-dasharray="4 3.5" stroke-linecap="round"/>'
  +'<ellipse cx="78" cy="71" rx="7" ry="2" fill="#3a1206" opacity=".6"/><path d="M78 70C70 59 66.5 55 66.5 49.5A11.5 11.5 0 0 1 89.5 49.5C89.5 55 86 59 78 70Z" fill="#ff8a4a" stroke="#fff1e6" stroke-width="1.8"/><circle cx="78" cy="49.5" r="4.2" fill="#fff1e6"/>'),
 appr:n=>svg(112,84,[[22,20],[44,11],[68,11],[90,20]].map(([x,y],i)=>i<n?'<circle cx="'+x+'" cy="'+y+'" r="8" fill="#ff8a4a"/><path d="M'+(x-3.5)+' '+y+'l2.6 2.7 4.6-5" fill="none" stroke="#1a0702" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>':'<circle cx="'+x+'" cy="'+y+'" r="7" fill="#1a0f0a" stroke="#ff9a5c" stroke-width="1.8"/>').join('')
  +'<path d="M12 41C28 35 46 37 56 46C66 37 84 35 100 41V78C84 73 66 74 56 82C46 74 28 73 12 78Z" fill="#c9480f"/><path d="M16 37C30 32 46 34 56 43V77C46 70 30 69 16 73Z" fill="#fff1e6"/><path d="M96 37C82 32 66 34 56 43V77C66 70 82 69 96 73Z" fill="#ffdcc2"/><path d="M56 43V77" stroke="#c99b7f" stroke-width="1.5"/>'
  +'<path d="M23 44C32 42 41 43 49 48M23 52C32 50 41 51 49 56M23 60C32 58 38 59 43 61" fill="none" stroke="#d9a98b" stroke-width="2.2" stroke-linecap="round"/>'+coeur(74,53,1.35,'#ff8a4a')
  +'<g transform="translate(83 64) rotate(-48)"><rect x="0" y="-3" width="26" height="6" fill="#9fb4bd"/><rect x="26" y="-3" width="4" height="6" rx="1" fill="#ff8a4a"/><path d="M0-3L-7 0L0 3Z" fill="#fff"/><path d="M-4.5-1.1L-7 0L-4.5 1.1Z" fill="#23272d"/></g>'),
 lire:svg(112,84,'<ellipse cx="54" cy="79" rx="46" ry="4" fill="#000" opacity=".45"/><g transform="translate(-9 5)"><path d="'+VERRE+'" fill="#ffffff17"/>'+[...Array(17)].map((_,i)=>papier(i)).join('')+'<path d="'+VERRE+'" fill="none" stroke="#cfd5dc" stroke-width="1.8"/><path d="M27.5 42V60" stroke="#fff" stroke-opacity=".5" stroke-width="2.6" stroke-linecap="round"/></g>'
  +[[26,20,-24,1],[43,10,14,2],[56,21,34,0]].map(([x,y,a,c])=>'<rect x="-5.5" y="-3.5" width="11" height="7" rx="1.2" transform="translate('+x+' '+y+') rotate('+a+')" fill="'+PAPIER[c]+'"/>').join('')
  +'<g transform="rotate(9 86 52)"><path d="M69 28H97L103 34V78H69Z" fill="#fff1e6"/><path d="M97 28V34H103Z" fill="#e0b39a"/>'+coeur(86,43,1.5,'#ff8a4a')+'<path d="M75 57H97M75 63.5H97M75 70H89" stroke="#d9a98b" stroke-width="2.2" stroke-linecap="round"/></g>')
}
const today=()=>iso(new Date())
const CHAQUE=[['r','Rituel'],['m','Marche'],['s','Souvenir']]
const FOIS=[
 {id:'lieu',nom:'Un nouveau lieu',fin:AN+'-06-30',idee:'Une ville, un sentier ou un café.',champ:'Où ?'},
 {id:'appr',nom:'Apprendre à deux',fin:AN+'-09-30',idee:'Touche un rond après chaque séance.',champ:'Quoi ?'},
 {id:'lire',nom:'Lire le bocal',fin:AN+'-12-31'}
]
const TICK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>'
const FL=d=>'<svg viewBox="0 0 16 16" aria-hidden="true"><path d="'+d+'"/></svg>'

const CSS=`#adeux{max-width:460px;margin:0 auto;color:var(--ink,#f2f4f3);font:500 15px/1.3 Figtree,system-ui,sans-serif;-webkit-tap-highlight-color:transparent}
#adeux button,#adeuxDlg button{margin:0;border:0;background:none;color:inherit;font:inherit;cursor:pointer;touch-action:manipulation}
#adeux :focus-visible,#adeuxDlg :focus-visible{outline:2px solid #ffb78a;outline-offset:2px;border-radius:10px}
#adeux svg{display:block;width:100%;height:auto;overflow:visible}
.ad-h{margin-top:-10px;display:flex;align-items:center;justify-content:space-between}
.ad-h h2,.ad-an{margin:0;font-size:17px;font-weight:600;letter-spacing:0;color:inherit}
.ad-h h2 small{color:var(--mute,#9499a1);font-size:14px;font-weight:500}
#adeux .ad-h button{display:grid;place-items:center;width:44px;height:44px}
#adeux .ad-h button:first-child{margin-left:-13px}#adeux .ad-h button:last-child{margin-right:-8px}
#adeux .ad-h button svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}
#adeux .ad-h button:disabled{opacity:.22;cursor:default}
.ad-3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr))}
#adeux .ad-3 button{position:relative;padding:0 3px 6px;transition:transform .16s cubic-bezier(.2,.8,.2,1)}
#adeux :is(.ad-3,.ad-fois) button:active{transform:scale(.97)}
.ad-3 button::before,.ad-s i::before{content:"";position:absolute;inset:-4% 0 18%;background:radial-gradient(closest-side,#ff8a4a59,transparent);opacity:0;transition:opacity .28s}
.ad-3 button[aria-checked=true]::before,.ad-s.ok i::before{opacity:1}
.ad-3 i{position:relative;display:block;font-style:normal}
.ad-l{display:flex;align-items:center;justify-content:center;gap:6px;min-height:24px;font-weight:600}
.ad-c{flex:none;display:grid;place-items:center;width:18px;height:18px;box-sizing:border-box;border:2px solid #ff9a5c;border-radius:50%;transition:background .16s}
.ad-c svg{width:12px!important;height:12px!important;fill:none;stroke:#fff;stroke-width:4;stroke-linecap:round;stroke-linejoin:round;opacity:0;transform:scale(.6);transition:opacity .16s,transform .16s cubic-bezier(.2,.8,.2,1)}
:is([aria-checked=true],.ok) .ad-c{background:#c9480f;border-color:#c9480f}
:is([aria-checked=true],.ok) .ad-c svg{opacity:1;transform:none}
.ad-52{display:grid;grid-template-columns:repeat(52,minmax(0,1fr));gap:2px;margin-top:8px}
.ad-52 i{display:grid;gap:2px}
.ad-52 b{height:6px;border-radius:1.5px;background:#33363d;transition:background .28s}
.ad-52 .on b:not([class]),.ad-52 .on b[class=""]{background:#6a6f78}
.ad-52 b.r{background:#ff8a4a}.ad-52 b.m{background:#9fb4bd}.ad-52 b.s{background:#fff1e6}
.ad-n{display:flex;justify-content:space-between;margin:6px 0 0;color:var(--mute,#9499a1);font-size:14px;font-variant-numeric:tabular-nums}
.ad-n b{color:var(--ink,#f2f4f3);font-weight:600}
.ad-an{margin-top:14px;padding-top:14px;border-top:1px solid var(--trait,#2b2e34)}
.ad-fois{position:relative;margin-top:2px}
.ad-route{position:absolute;inset:0;width:100%;height:100%!important}
.ad-route path{fill:none;stroke-linecap:round}
.ad-route .b{stroke:#5b4a42;stroke-width:3;stroke-dasharray:.1 8}
.ad-route .p{stroke:#ff8a4a;stroke-width:3}
#adeux .ad-s{position:relative;display:flex;align-items:center;gap:12px;width:100%;height:94px;padding:0;text-align:left;transition:transform .16s cubic-bezier(.2,.8,.2,1)}
#adeux .ad-s:nth-of-type(even){flex-direction:row-reverse;text-align:right}
.ad-s i{position:relative;flex:none;width:112px}
.ad-s i svg{position:relative}
.ad-s>span{flex:1;min-width:0}
.ad-s strong{display:block;font-size:16px;line-height:1.25;font-weight:600;text-wrap:balance}
.ad-s em{display:inline-flex;align-items:center;gap:6px;margin-top:3px;color:var(--mute,#9499a1);font-style:normal;font-size:14px}
.ad-s.late em{color:#ffb98f}
#adeuxDlg{box-sizing:border-box;width:min(400px,calc(100% - 24px));max-height:calc(100dvh - 24px);margin:auto;padding:18px 20px 16px;border:1px solid #2e3138;border-radius:22px;background:#181a1e;color:#f2f4f3;font:500 16px/1.4 Figtree,system-ui,sans-serif;overflow:auto}
#adeuxDlg::backdrop{background:#050608b8}
#adeuxDlg[open]{animation:adIn .28s cubic-bezier(.2,.8,.2,1)}
@keyframes adIn{from{opacity:0;transform:scale(.96)}}
#adeuxDlg>form>svg{display:block;width:170px;height:auto;margin:0 auto 8px;overflow:visible}
#adeuxDlg h2{outline:0!important;margin:0;font-size:20px;text-align:center}
#adeuxDlg p{margin:4px 0 0;color:#b4b8bf;font-size:15px;text-align:center}
#adeuxDlg label{display:block;margin:16px 0 0;color:#b4b8bf;font-size:14px}
#adeuxDlg :is(input,textarea){display:block;box-sizing:border-box;width:100%;min-height:48px;margin-top:6px;padding:11px 12px;border:1px solid #3a3e46;border-radius:12px;background:#24272c;color:#f2f4f3;font:inherit;color-scheme:dark;resize:none}
#adeuxDlg [role=alert]{color:#ffb4ab}
#adeuxDlg [role=alert]:empty{display:none}
#adeuxDlg footer{display:flex;align-items:center;gap:6px;margin-top:16px}
#adeuxDlg .go{flex:1;min-height:48px;border-radius:999px;background:#ff8a4a;color:#1a0702;font-weight:700}
#adeuxDlg .no{min-height:48px;padding:0 14px;color:#dfe4ea;font-weight:600}
#adeuxDlg button:disabled{opacity:.5}
.ad-p{display:flex;justify-content:center;gap:10px;margin-top:14px}
#adeuxDlg .ad-p button{display:grid;place-items:center;width:48px;height:48px;border:2px solid #ff9a5c;border-radius:50%;font-weight:700}
#adeuxDlg .ad-p button[aria-checked=true]{background:#ff8a4a;color:#1a0702}
.ad-lus{margin:14px 0 0;padding:0;list-style:none}
.ad-lus li{padding:10px 0;border-top:1px solid #2b2e34;overflow-wrap:anywhere}
.ad-lus small{display:block;color:#9499a1;font-size:13px}
@media (prefers-reduced-motion:reduce){#adeux *,#adeux *::before{transition:none!important}#adeux button:active{transform:none!important}#adeuxDlg[open]{animation:none}}`

function mount(box,{client,status,onChange}){
 document.head.append(Object.assign(document.createElement('style'),{textContent:CSS}))
 const dlg=document.createElement('dialog');dlg.id='adeuxDlg';dlg.setAttribute('aria-labelledby','adeuxH');document.body.append(dlg)
 const still=matchMedia('(prefers-reduced-motion: reduce)')
 let docs={},sur={},wk=null,busy=0,lu=false,file=Promise.resolve()
 // Semaine en cours : du lundi au dimanche. -1 avant le lundi 28 décembre 2026.
 const now=()=>{const t=today(),i=DIM.findIndex(k=>t<=k);if(i<0)return N-1;const lun=at(DIM[0]);lun.setDate(lun.getDate()-6);return i||t>=iso(lun)?i:-1}
 const get=id=>docs[id]||{}
 const mots=()=>DIM.filter(k=>get(k).s)
 const plein=k=>{const d=get(k);return d.r&&d.m&&d.s}
 const dit=t=>{status.textContent=t}

 // Écrit un document et l’affiche tout de suite. Les envois se suivent dans l’ordre des gestes ; en cas d’échec, retour à la dernière version enregistrée.
 async function put(id,data){
  const c=client()
  if(!c){dit('Pas encore connecté. Réessaie dans un instant.');return false}
  docs[id]=data;busy++;maj();dit('')
  const ok=await(file=file.then(async()=>{try{return !(await c.from('docs').upsert({app:'household',coll:'couple',id,data,updated_at:new Date().toISOString()}))?.error}catch{return false}}))
  busy--
  if(ok)sur[id]=data
  else if(docs[id]===data){if(sur[id])docs[id]=sur[id];else delete docs[id];maj();dit('Pas enregistré. Vérifie ta connexion et réessaie.')}
  return ok
 }

 // Chemin de l’année : un tronçon par envie, rempli jusqu’à la date du jour.
 function route(){
  const X=[56,247,56],Y=i=>47+i*94,t=Date.now(),bornes=[at(AN+'-01-01'),...FOIS.map(f=>at(f.fin))].map(Number)
  let h='',pas=null
  X.forEach((x,i)=>{
   const d=i?'M'+X[i-1]+' '+Y(i-1)+'C'+X[i-1]+' '+(Y(i)-30)+' '+x+' '+(Y(i-1)+30)+' '+x+' '+(Y(i)-(i===2?30:0)):'M152 0C152 26 '+x+' 8 '+x+' 47'
   const p=Math.max(0,Math.min(1,(t-bornes[i])/(bornes[i+1]-bornes[i])))
   h+='<path class="b" d="'+d+'"/>'+(p?'<path class="p" pathLength="1" stroke-dasharray="'+p.toFixed(4)+' 2" d="'+d+'"/>':'')
   if(p<1&&pas===null)pas=[d,p]
  })
  const el=document.createElementNS('http://www.w3.org/2000/svg','path');el.setAttribute('d',(pas||['M56 235'])[0])
  const q=pas?el.getPointAtLength(el.getTotalLength()*pas[1]):{x:56,y:235}
  return '<svg class="ad-route" viewBox="0 0 303 282" preserveAspectRatio="none" aria-hidden="true">'+h+(pas?coeur(q.x.toFixed(1),Math.max(6,q.y).toFixed(1),1.5,'#fff1e6'):'')+'</svg>'
 }
 function envie(f){
  const d=get(f.id),ok=!!d.fait,late=!ok&&today()>f.fin
  const sous=ok?'fait le '+jour(d.fait):f.id==='appr'&&d.n?d.n+' séance'+(d.n>1?'s':'')+' sur '+SEANCES:(f.id==='lire'?'le ':'avant le ')+jour(f.fin)
  return '<button type="button" class="ad-s'+(ok?' ok':'')+(late?' late':'')+'" data-f="'+f.id+'" aria-haspopup="dialog"><i>'+(f.id==='appr'?DESSIN.appr(d.n||0):DESSIN[f.id])+'</i><span><strong>'+f.nom+'</strong><em>'+(ok?'<span class="ad-c">'+TICK+'</span>':'')+sous+'</em></span></button>'
 }
 function paint(){
  const n=now();if(wk===null)wk=Math.max(0,n)
  box.innerHTML='<div class="ad-h"><button type="button" data-w="-1" aria-label="Dimanche précédent"'+(wk?'':' disabled')+'>'+FL('M10 3.5L5.5 8l4.5 4.5')+'</button><h2 aria-live="polite">Dimanche '+jour(DIM[wk])+' <small>18:00</small></h2><button type="button" data-w="1" aria-label="Dimanche suivant"'+(wk<n?'':' disabled')+'>'+FL('M6 3.5L10.5 8 6 12.5')+'</button></div>'
   +'<div class="ad-3">'+CHAQUE.map(([c,nom])=>'<button type="button" role="checkbox" data-c="'+c+'"><i>'+(DESSIN[c]||'')+'</i><span class="ad-l"><span class="ad-c">'+TICK+'</span>'+nom+'</span></button>').join('')+'</div>'
   +'<div class="ad-52" aria-hidden="true">'+DIM.map((x,i)=>'<i'+(i===wk?' class="on"':'')+'><b></b><b></b><b></b></i>').join('')+'</div>'
   +'<p class="ad-n"><span>janv.</span><span><b></b> / '+BUT+' dimanches complets</span><span>déc.</span></p>'
   +'<h2 class="ad-an">Une fois en '+AN+'</h2><div class="ad-fois"></div>'
  maj()
 }
 // Met à jour sans reconstruire : les coches, les traits et le bocal bougent à leur place.
 function maj(){
  const d=get(DIM[wk]),n=mots().length,q=x=>box.querySelector(x)
  CHAQUE.forEach(([c])=>q('[data-c='+c+']').setAttribute('aria-checked',!!d[c]))
  const s=q('[data-c=s]');if(s.dataset.mots!==String(n)){s.dataset.mots=n;s.setAttribute('aria-label','Souvenir, '+n+' dans le bocal');s.querySelector('i').innerHTML=bocal(n)}
  box.querySelectorAll('.ad-52 i').forEach((x,i)=>{const w=get(DIM[i]);['s','m','r'].forEach((c,j)=>x.children[j].className=w[c]?c:'')})
  q('.ad-n b').textContent=DIM.filter(plein).length
  q('.ad-fois').innerHTML=route()+FOIS.map(envie).join('')
  if(lu)onChange?.(docs)
 }

 // ---------- Fenêtre : une seule, pour le souvenir et les 3 envies ----------
 function sheet(html,run){
  dlg.innerHTML='<form method="dialog" novalidate>'+html+'<p role="alert"></p></form>'
  const f=dlg.querySelector('form'),al=dlg.querySelector('[role=alert]')
  const go=async(fn,keep)=>{const b=[...dlg.querySelectorAll('button')];b.forEach(x=>x.disabled=true);al.textContent='';const ok=await fn();b.forEach(x=>x.disabled=false);if(!ok)al.textContent='Pas enregistré. Vérifie ta connexion et réessaie.';else if(!keep)dlg.close();return ok}
  run(f,go)
  dlg.querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>dlg.close())
  if(!dlg.open)dlg.showModal()
 }
 dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()})
 const pied=(go,no,x='Fermer')=>'<footer>'+(go?'<button type="submit" class="go">'+go+'</button>':'')+(no?'<button type="button" class="no" data-no>'+no+'</button>':'')+'<button type="button" class="no" data-x>'+x+'</button></footer>'
 function souvenir(k){
  const d=get(k)
  sheet('<h2 id="adeuxH">'+(d.s?'Souvenir du ':'Un souvenir du ')+jour(k)+'</h2><label>Un moment à garder<textarea autofocus name="mot" rows="3" maxlength="400">'+esc(d.mot)+'</textarea></label>'+pied(d.s?'Enregistrer':'Mettre dans le bocal',d.s?'Retirer':'',d.s?'Fermer':'Annuler'),(f,go)=>{
   f.onsubmit=async e=>{e.preventDefault();const neuf=!d.s;if(await go(()=>put(k,{...get(k),s:true,mot:f.mot.value.trim()}))&&neuf)tombe(mots().indexOf(k))}
   const no=f.querySelector('[data-no]');if(no)no.onclick=()=>go(()=>put(k,{...get(k),s:false,mot:''}))
  })
 }
 // Le papier tombe dans le bocal : le geste montre où il va.
 function tombe(i){
  const g=box.querySelectorAll('.ad-mot')[i];if(!g||still.matches)return
  g.parentNode.animate([{opacity:.6},{opacity:1}],{duration:200})
  const w=document.createElementNS('http://www.w3.org/2000/svg','g');g.replaceWith(w);w.append(g)
  w.animate([{transform:'translateY(-66px)',opacity:0},{transform:'translateY(-50px)',opacity:1,offset:.25},{transform:'none',opacity:1}],{duration:480,easing:'cubic-bezier(.5,0,.75,.6)'})
 }
 function ouvre(id){
  const x=FOIS.find(f=>f.id===id),d=get(id),titre='<h2 id="adeuxH" tabindex="-1" autofocus>'+x.nom+'</h2>'
  if(id==='lire'){
   const l=mots(),pret=today()>=x.fin
   return sheet(DESSIN.lire+titre+(pret?(l.length?'<ul class="ad-lus">'+l.map(k=>'<li><small>'+jour(k)+'</small>'+(esc(get(k).mot)||'Papier dans le vrai bocal')+'</li>').join('')+'</ul>':'<p>Le bocal est vide.</p>'):'<p>Il s’ouvre le '+jour(x.fin)+'.<br>'+(l.length?l.length+' souvenir'+(l.length>1?'s':'')+' dedans.':'Aucun souvenir pour le moment.')+'</p>')
    +pied(pret&&!d.fait?'Lu ensemble':'',d.fait?'Pas encore lu':''),(f,go)=>{
     f.onsubmit=e=>{e.preventDefault();go(()=>put(id,{...get(id),fait:today()}))}
     const no=f.querySelector('[data-no]');if(no)no.onclick=()=>go(()=>put(id,{...get(id),fait:''}))
    })
  }
  const appr=id==='appr'
  sheet((appr?DESSIN.appr(d.n||0):DESSIN[id])+titre+'<p>'+x.idee+'</p>'
   +(appr?'<div class="ad-p">'+[...Array(SEANCES)].map((_,i)=>'<button type="button" role="checkbox" aria-checked="'+(i<(d.n||0))+'" aria-label="Séance '+(i+1)+'" data-p="'+(i+1)+'">'+(i+1)+'</button>').join('')+'</div>':'')
   +'<label>'+x.champ+'<input name="mot" maxlength="120" autocomplete="off" value="'+esc(d.mot)+'"></label>'
   +pied(appr||d.fait?'Enregistrer':'C’est fait',!appr&&d.fait?'Pas encore':''),(f,go)=>{
    const mot=()=>f.mot.value.trim()
    f.onsubmit=e=>{e.preventDefault();go(()=>put(id,{...get(id),mot:mot(),...(appr?{}:{fait:d.fait||today()})}))}
    const no=f.querySelector('[data-no]');if(no)no.onclick=()=>go(()=>put(id,{...get(id),mot:mot(),fait:''}))
    f.querySelectorAll('[data-p]').forEach(b=>b.onclick=async()=>{
     const p=+b.dataset.p,n=p===(get(id).n||0)?p-1:p,m=mot()
     if(await go(()=>put(id,{...get(id),mot:m,n,fait:n>=SEANCES?get(id).fait||today():''}),true)){ouvre(id);dlg.querySelector('[data-p="'+p+'"]')?.focus()}
    })
   })
 }
 box.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return
  if(b.dataset.w){wk=Math.max(0,Math.min(N-1,wk+ +b.dataset.w));paint();const s=box.querySelector('[data-w="'+b.dataset.w+'"]');(s.disabled?box.querySelector('[data-w]:not(:disabled)'):s)?.focus({preventScroll:true});return}
  if(b.dataset.f)return ouvre(b.dataset.f)
  const c=b.dataset.c;if(!c)return
  if(now()<0)return dit('On commence dimanche 3 janvier.')
  const k=DIM[wk];dit('')
  if(c==='s')return souvenir(k)
  try{!get(k)[c]&&navigator.vibrate?.(12)}catch{}
  put(k,{...get(k),[c]:!get(k)[c]})
 })
 paint()
 return{show(rows){if(busy||!rows)return;docs=Object.fromEntries(rows.map(r=>[r.id,r.data||{}]));sur={...docs};lu=true;if(!dlg.open)paint()}}
}

// ---------- Rappel pour Damien : une ligne en haut des deux Dashboards, qui reste tant que ce n’est pas fait ----------
const RCSS=`#adRappel{display:flex;align-items:center;gap:12px;min-height:56px;margin:0 0 10px;padding:4px 0 4px 2px;border-bottom:1px solid var(--trait,#2b2e34);color:#f2f4f3;font:500 15px/1.25 Figtree,system-ui,sans-serif;text-decoration:none;-webkit-tap-highlight-color:transparent;transition:opacity .16s}
#adRappel#adRappel[hidden]{display:none!important}
html .perso-main>#adRappel#adRappel:not([hidden]){display:flex!important}
#adRappel:active{opacity:.7}
#adRappel:focus-visible{outline:2px solid #ffb78a;outline-offset:2px;border-radius:10px}
#adRappel svg{display:block;width:100%;height:auto;overflow:visible}
.ar-c{flex:none;width:24px}
.ar-c path{fill:none;stroke:#ff9a5c;stroke-width:1.8;stroke-linejoin:round}
.hot .ar-c path{fill:#ff8a4a;stroke:#ff8a4a}
.ar-t{flex:1;min-width:0}
.ar-t b{display:block;font-weight:600}
.ar-t small{color:var(--mute,#9499a1);font-size:14px;font-weight:500}
.hot .ar-t small{color:#ffb98f}
.ar-d{flex:none;display:flex;gap:6px}
.ar-d i{position:relative;width:36px;font-style:normal}
.ar-d i.fait>svg{opacity:.4}
.ar-d i.un{width:58px}
.ar-d u{position:absolute;right:-3px;bottom:-2px;display:grid;place-items:center;width:16px;height:16px;border-radius:50%;background:#c9480f}
.ar-d u svg{width:11px!important;fill:none;stroke:#fff;stroke-width:4;stroke-linecap:round;stroke-linejoin:round}
@media (prefers-reduced-motion:reduce){#adRappel{transition:none}}`
const jours=k=>Math.round((at(k)-at(today()))/864e5)
const dans=n=>n===0?'ce soir, 18:00':n===1?'demain, 18:00':'dans '+n+' jours'
// Ce qu’il faut montrer maintenant : 1. le dimanche du jour, 2. une date de l’année à moins de 14 jours ou dépassée,
// 3. le dimanche passé pas complet (jusqu’au mercredi), 4. le prochain dimanche. Rien si tout est fait.
function quoi(docs){
 const get=k=>docs[k]||{},plein=k=>CHAQUE.every(([c])=>get(k)[c]),t=today(),i=DIM.findIndex(k=>t<=k),pas=k=>CHAQUE.filter(([c])=>!get(k)[c]).length
 const dim=(k,titre,sous,hot)=>({titre,sous,hot,dessins:CHAQUE.map(([c])=>[c==='s'?bocal(DIM.filter(x=>get(x).s).length):DESSIN[c],get(k)[c]])})
 if(i>=0&&DIM[i]===t)return plein(t)?null:dim(t,'Dimanche à deux',pas(t)<3?'encore '+pas(t)+' à cocher':dans(0),true)
 const f=FOIS.find(f=>!get(f.id).fait&&jours(f.fin)<=14)
 if(f){const n=jours(f.fin);return{titre:f.nom,sous:n<0?'en retard':n===0?'aujourd’hui':'encore '+n+' jour'+(n>1?'s':''),hot:n<=3,dessins:[[f.id==='appr'?DESSIN.appr(get(f.id).n||0):DESSIN[f.id],false]]}}
 const avant=i>0?DIM[i-1]:i<0?DIM[N-1]:''
 if(avant&&jours(avant)>=-3&&!plein(avant))return dim(avant,'Dimanche '+jour(avant),'encore '+pas(avant)+' à cocher',true)
 return i<0?null:dim(DIM[i],'Dimanche à deux',dans(jours(DIM[i])),false)
}
// Seulement les coches, jamais le texte des souvenirs : affichage immédiat à l’ouverture suivante.
const CLE='adeux-rappel'
const garde=d=>{try{d?localStorage.setItem(CLE,JSON.stringify(Object.fromEntries(Object.entries(d).map(([k,{r,m,s,fait,n}])=>[k,{r,m,s,fait,n}])))):localStorage.removeItem(CLE)}catch{}}
function rappel(hote,href){
 document.head.append(Object.assign(document.createElement('style'),{textContent:RCSS}))
 const a=document.createElement('a');a.id='adRappel';a.href=href;a.hidden=true;hote.prepend(a)
 const paint=d=>{
  const q=d&&quoi(d);a.hidden=!q;if(!q)return
  a.classList.toggle('hot',!!q.hot);a.setAttribute('aria-label','Rappel À deux : '+q.titre+', '+q.sous)
  a.innerHTML='<span class="ar-c"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19.5 12.572l-7.5 7.428l-7.5 -7.428a5 5 0 1 1 7.5 -6.566a5 5 0 1 1 7.5 6.572"/></svg></span><span class="ar-t"><b>'+q.titre+'</b><small>'+q.sous+'</small></span><span class="ar-d">'+q.dessins.map(([x,ok])=>'<i class="'+(ok?'fait':'')+(q.dessins.length<2?' un':'')+'">'+x+(ok?'<u>'+TICK+'</u>':'')+'</i>').join('')+'</span>'
 }
 try{paint(JSON.parse(localStorage.getItem(CLE)))}catch{}
 // `docs` = null : ce compte n’est pas celui de Damien, rien ne s’affiche et rien n’est gardé.
 return d=>{garde(d);paint(d)}
}
const parId=rows=>Object.fromEntries(rows.map(r=>[r.id,r.data||{}]))
window.ADeux={mount,rappel,parId}
})()
