function mountLinen(host,{data,historyStack,part,restore,putL,uid,today,refresh,dates}) {
host.toggleAttribute('full',host.parentElement.id==='linen-tab')
const root=host.attachShadow({mode:'open'})
root.innerHTML=`<style>
*{box-sizing:border-box}
:host{margin:0;padding:clamp(12px,4vw,36px) 8px;background:#e8efe9;color:#fff9e9;font:15px system-ui,sans-serif}
main{max-width:490px;margin:auto;border-radius:30px;padding:16px 9px 12px;background:radial-gradient(ellipse at 5% 0,#305a4b,transparent 65%),#102f29;box-shadow:0 16px 36px -18px #152e29a8,inset 0 1px #ffffff35}
header{display:flex;align-items:center;gap:6px;padding:0 6px 16px 10px}
h1{font:normal 34px/1 Georgia,serif;letter-spacing:-1.6px;margin:0 auto 0 0}
button{font:inherit;cursor:pointer;color:inherit;min-height:44px;min-width:44px;padding:0;border:0;border-radius:50%;background:#ffffff12;box-shadow:inset 0 0 0 1px #ffffff18;touch-action:manipulation;-webkit-tap-highlight-color:transparent;user-select:none;transition:transform .16s,background .2s}
button:active{transform:scale(.9)}
button:disabled{opacity:.38}
button:focus-visible{outline:2px solid #ffad55;outline-offset:-2px}
svg{width:23px;vertical-align:middle;pointer-events:none}
#extra{display:flex;align-items:center;gap:4px;border-radius:24px;padding:0 12px;font-size:13px;font-weight:650;color:#c7f9cc}
#extra svg{width:20px}
#add{color:#163b32;background:#e0f3b4}
#add svg{width:29px;stroke-width:3}
#board{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));border-radius:21px;background:#f9f6eb;padding:6px 2px 9px;box-shadow:inset 0 1px white,0 4px 8px #061d182b}
section{position:relative;min-width:0;text-align:center;--ink:#234b40}
section+section:before{content:'';position:absolute;inset:14px auto 6px 0;width:1px;background:linear-gradient(transparent,#dfdece 22%,#dfdece 85%,transparent)}
.station{position:relative;border-radius:16px;background:transparent;color:var(--ink);width:44px;aspect-ratio:1;box-shadow:none}
.station svg{width:70%;stroke-width:2.5}
section:first-child .station{background:#d9eac6;color:#346d39}
section:nth-child(2) .station{background:#ffdfb5;color:#bb4904}
section:nth-child(2) .station svg{stroke-width:3}
section:nth-child(3) .station:has(.spin){color:#16776e}
section:nth-child(4) .station svg{color:#8d5021}
.station small{position:absolute;right:0;top:0;font:700 10px/16px system-ui;min-width:16px;border-radius:10px;background:var(--ink);color:white}
.pile{display:flex;flex-direction:column;align-items:center;gap:7px;margin-top:8px;padding:2px 0 4px}
.pile::-webkit-scrollbar{display:none}
.item{flex:none;position:relative;width:calc(100% - 6px);max-width:43px;min-width:0;min-height:40px;height:40px;scroll-snap-align:start;background:linear-gradient(#ffffff38,transparent),var(--tint);color:#20382e;border-radius:15px;box-shadow:inset 0 1px #ffffff70,inset 0 -2px #0000000f,0 1px 2px #192b181a;outline:1px solid #0000000b;outline-offset:-1px}
.item svg{width:20px;stroke-width:2.5}
.item span{display:block;margin-top:1px;font:650 clamp(10px,2.8vw,12px)/1.2 system-ui;letter-spacing:-.3px}
.item b{position:absolute;right:0;top:0;background:#173e34;color:white;border-radius:9px;font:700 9px/13px system-ui;width:13px}
.empty{background:none;border:1px dashed #d6d6c9;box-shadow:none;color:#a5ad9e;outline:0}
#picker:not([hidden]){display:grid;grid-template-columns:repeat(5,1fr);gap:8px 0;justify-items:center;padding:14px 3px 2px;animation:rise .24s ease-out}
output:not(:empty){display:block;font-size:13px;text-align:center;padding-top:10px}
.spin{transform-origin:24px 28px;animation:spin 4s linear infinite}
@keyframes spin{to{transform:rotate(360deg)}}
@keyframes rise{from{opacity:0;transform:translateY(9px)}}

@media(max-width:350px){:host{padding-inline:3px}main{padding-inline:4px}header{padding-inline:6px}.item{width:calc(100% - 4px)}}
@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}

:where(.laundry){
 --panel:#102e28;--paper:#fafaf3;--text:#183b32;--accent:#c2f2a4;
 --hairline:#dce4db;--radius:17px;--gap:6px;
}
:host{background:#e8efe9}
.laundry{background:var(--panel);padding:14px 8px 9px;border-radius:26px}
header{padding:0 6px 13px 9px}
h1{font:600 27px/1.1 system-ui;letter-spacing:-1.35px}
#add{background:var(--accent)}
#board{background:var(--paper);border-radius:var(--radius);padding:8px 2px 10px}
.station{color:var(--text);border-radius:13px}
.station svg{width:50%}
section:nth-child(2) .station{background:#ffdbc0;color:#ac4000}
.pile{gap:var(--gap);margin-top:5px}
.item{border-radius:11px;color:#142d27}
.item span{font-weight:700}
.meter{display:flex;gap:3px;justify-content:center;align-items:center;height:12px;margin:3px auto 0}
.meter i{width:5px;height:5px;border-radius:50%;background:var(--text)}
section:nth-child(2) .meter i{background:#ca5203}
.meter:empty:before{content:'';width:10px;height:2px;background:var(--hairline)}
button:focus-visible{outline:3px solid #2761ac;outline-offset:-3px}
header button:focus-visible{outline-color:white}
@media(hover:hover) and (pointer:fine){button:hover:enabled{filter:brightness(.95);translate:0 -1px}}
@media(prefers-reduced-motion:no-preference){button{transition:transform .28s linear(0,.26,.62,.86,.97,1.005,1),translate .2s}}
@media(max-width:359px){.laundry{padding-inline:4px}.item span{font-size:10px}}

#language{font-weight:650;font-size:12px;border:1px solid #dfded3}
#extra[aria-pressed=true]{background:#204a38;color:white}
#extra{justify-content:center}
.laundry.copying #board .item:not(.empty){outline:2px dashed #386549;outline-offset:-2px}

@media(max-width:360px){header{gap:2px;padding-inline:0}header h1{font-size:26px}}
:host{transition:background .35s}
.item{position:relative;-webkit-touch-callout:none}
.item.holding:after{content:'';position:absolute;inset:auto 5% 2px;height:4px;border-radius:4px;background:#aa362a;transform-origin:left;animation:hold .65s linear}
@keyframes hold{from{transform:scaleX(0)}to{transform:scaleX(1)}}
#note{max-width:490px;margin:13px auto;text-align:center;color:#48594c;font-size:12px}
:host{background:#f1ece0}
:host main.laundry{background:#fcfaf3;color:#213d32;border:1px solid #ded7c8;box-shadow:0 12px 32px -20px #684a28}
:host h1{font:italic 34px Georgia;letter-spacing:-1.6px}
:host #board{background:#fcfaf3;border-top:1px solid #d9d4c5;border-radius:0;padding-top:12px;box-shadow:none}
:host #extra{color:#214135;background:#e6eddb}
:host #add{background:#204a38;color:white}
:host .item:not(.empty){background:color-mix(in srgb,var(--tint) 55%,white);border-bottom:2px solid var(--tint);box-shadow:none}
:host button:focus-visible{outline-color:#2575aa}
@media(prefers-reduced-motion:reduce){.item.holding:after{animation:none}:host{transition:none}}

.item.basket{display:flex;align-items:center;justify-content:center;flex-direction:column;gap:0}
.basket svg{width:17px}
.basket span{margin:0}
.fill{display:flex;gap:3px;justify-content:center;margin-top:1px}
.fill i{width:5px;height:5px;border-radius:50%;border:1px solid #50645470;background:#ffffff80}
.fill .on{background:#167543;border-color:#14643b}
.high .on{background:#ef7916;border-color:#b95100}
.basket.holding:after{background:#ee7713}
.pile{margin-top:5px;gap:2px}
section:first-child{grid-column:1/-1;grid-row:2;display:flex;align-items:center;gap:6px;border-top:1px solid #ded7c8;margin-top:7px;padding-top:7px}
section:first-child .pile{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));justify-items:center;flex:1;gap:4px;padding:0;margin:0;overflow:visible}
section:first-child .station{flex:none}
section:first-child .item,#picker .item{max-width:55px}
section:nth-child(2):before{display:none}
section:not(:first-child) .pile{min-height:128px;padding:1px 0 3px}
section:not(:first-child):before{top:48px;bottom:2px}
:host #board{padding-block:6px 0}
header{padding-bottom:8px}
:host .item.shared:not(.empty){background:linear-gradient(105deg,#d3efdb,white 35% 65%,#ffdeec);border-bottom-color:#c6cfc6}
section:first-child .item{width:100%;max-width:55px}
.item span{font-size:10px;line-height:11px}
@media(max-width:370px){
 .station{min-width:0;width:39px}
 .item span{font-size:9px}
 .item{width:calc(100% - 2px)}
}
@media(prefers-reduced-motion:no-preference){.fill.changed .on:last-of-type{animation:rise .2s}}
:host{display:block;margin:14px 0;padding:0;background:transparent}
#note{color:var(--muted,#798478)}
@media(max-width:390px){header{padding-inline:0;gap:3px}h1{font-size:27px!important}}

:host([full]){display:flex;flex-direction:column;margin:0}
:host([full]) main{width:100%;flex:1;display:flex;flex-direction:column;padding:6px;margin:0 auto}
:host([full]) #board{flex:1;grid-template-rows:1fr auto}
:host([full]) section:not(:first-child){display:flex;flex-direction:column;align-items:center}
:host([full]) section:not(:first-child) .pile{width:100%;flex:1;min-height:0;display:grid;grid-template-rows:repeat(var(--rows),minmax(0,1fr));justify-items:center;gap:3px;container-type:size}
:host([full]) section:not(:first-child) .item{width:94%;max-width:65px;height:100%;max-height:112px;min-height:0;display:grid;place-items:center;align-content:center;container-type:size}
:host([full]) section:not(:first-child) .item svg{width:min(68cqw,60cqh,40px);display:block}
:host([full]) section:not(:first-child) .item span{font-size:clamp(9px,20cqh,13px);line-height:1.05}
@container (height < 32px){.item span{display:none!important}}
:host([full]) #note{margin:5px auto;line-height:15px}
:host([full]) .station-label{font:600 clamp(10px,2.8vw,13px)/16px system-ui;white-space:nowrap}
:host([full]) header{padding-bottom:4px}
:host([full]) main:has(#picker:not([hidden])) #board{min-height:310px}
/* v2 · rangée Rangé + icônes plus petites + barre Annuler */
main{position:relative}
section:first-child{flex-direction:column;align-items:stretch;gap:7px;padding:9px 6px 8px;margin-top:6px;background:#f4f1e6;border-top:0;border-radius:16px}
section:first-child .station{display:flex;align-items:center;gap:5px;width:auto;min-width:0;min-height:28px;height:28px;aspect-ratio:auto;padding:0 11px 0 7px;border-radius:14px;align-self:flex-start;background:#dfeccf!important;color:#2f6a37!important;font:700 12px system-ui;letter-spacing:.1px}
section:first-child .station svg{width:15px!important;stroke-width:4}
section:first-child .station em{font-style:normal}
section:first-child .pile{flex:none!important;gap:7px 4px!important}
section:first-child .item,#picker .item{width:100%;max-width:50px;height:38px;min-height:38px;border-radius:11px}
section:first-child .item svg,#picker .item svg,.basket svg{width:15px!important;stroke-width:2.6}
section:first-child .item span,#picker .item span{font-size:9px;line-height:10px}
.fill i{width:4px;height:4px}
:host .item.clean:not(.empty){background:white;border:1.5px solid var(--tint);color:#3c5a4e}
:host .item.clean svg{opacity:.75}
.item.auto:before{content:'3 sem';position:absolute;left:50%;top:-6px;transform:translateX(-50%);font:700 7.5px/11px system-ui;padding:0 4px;border-radius:6px;background:#204a38;color:white;white-space:nowrap;z-index:1}
:host([full]) section:not(:first-child) .item{max-width:52px;max-height:68px}
:host([full]) section:not(:first-child) .item svg{width:min(52cqw,46cqh,26px)}
:host([full]) section:not(:first-child) .item span{font-size:clamp(9px,16cqh,11px)}
#snack{position:absolute;left:10px;right:10px;top:64px;z-index:20;display:flex;align-items:center;gap:8px;padding:6px 6px 6px 14px;border-radius:16px;background:#1d4436;color:#f4f8ef;font:600 13px/1.25 system-ui;box-shadow:0 10px 24px -10px #0d241c}
#snack[hidden]{display:none}
#snack span{flex:1;min-width:0}
#snack button{border-radius:12px;min-height:38px;padding:0 13px;background:#c9ef9f;color:#163b32;font-weight:750;box-shadow:none}
@media(prefers-reduced-motion:no-preference){#snack:not([hidden]){animation:rise .2s ease-out}}
</style>
<main class="laundry"><header><h1>Linge</h1><button id="language"></button><button id="extra"></button><button id="undo" aria-label="Annuler"></button><button id="add" aria-label="Ajouter une tournée"></button></header><div id="board"></div><div id="picker" hidden></div><output aria-live="polite"></output><div id="snack" role="status" hidden><span></span><button id="snackUndo"></button></div></main><p id="note"></p>
`
const [board,language,extra,undo,add,picker,note]=['board','language','extra','undo','add','picker','note'].map(id=>root.getElementById(id))

const icon=body=>'<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+body+'</svg>'
const path=d=>'<path d="'+d+'"/>'
const machine='<rect x="9" y="4" width="30" height="40" rx="5"/>'+path('M9 14H39M15 9h5M29 9h.3M34 9h.3')+'<circle cx="24" cy="28" r="10"/>'
const stages=[
'<path d="M10 25l9 9 19 -21" stroke-width="5"/>',
path('M5 19h38l-5 21H10zM15 25l2 9M24 25v9M33 25l-2 9M9 19a6 6 0 017 -7 8 8 0 0115 -1 7 7 0 018 8'),
machine+'<g class="spin">'+path('M15 28q4 -4 9 0t9 0M21 33q3 2 6 0')+'</g>',
machine+path('M20 32q-2 -2 0 -4t0 -4M24 32q-2 -2 0 -4t0 -4M28 32q-2 -2 0 -4t0 -4'),
path('M4 13l8 6h24l8 -6M13 19l21 23M35 19L14 42M10 42h7M31 42h7')+'<rect x="16" y="10" width="16" height="16" rx="2" fill="#28533f"/>'+path('M20 13v10M28 13v10'),
path('M6 20h36l-4 19H10zM13 20v-4a3 3 0 013 -3h17a3 3 0 013 3v4M16 13V9q0 -3 3 -3h11q3 0 3 3v4M16 26l1 7M24 26v7M32 26l-1 7')]
const bed=path('M5 39V21h38v18M5 34h38M9 21V11h30v10M14 21v-6h8v6M26 21v-6h8v6')
const shirt=path('M17 8L4 15l5 10 5 -3v18h20V22l5 3 5 -10L31 8q-7 12 -14 0Z')
const types=[
['Draps · Damien et Janine','#c9b6ff',bed+'<path fill="currentColor" d="M24 31l-4 -4q0 -4 4 -2 4 -2 4 2Z"/>'],
['Bavoirs · M','#ffafcf',path('M18 6q0 16 12 8l1 -8 7 4 -1 19a13 13 0 01-26 0l-1 -19zM19 25h.3M29 25h.3M20 31q4 4 8 0')],
['Vêtements · Damien et Janine','#99dfaa',shirt,true],
['Draps · Chambre d’amis','#c9b6ff',bed+path('M20 28h8m-2 -2v4')],
['Serviettes','#95cef9','<rect x="6" y="24" width="36" height="12" rx="5"/><rect x="10" y="12" width="28" height="12" rx="5"/>'+path('M14 18h19M11 30h25')],
['Blanc','#ffffff',shirt+path('M24 19l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2z'),true],
['Vêtements · M','#ffafcf',path('M17 6L5 13l5 10 5 -4v10q7 2 7 10h5q0 -8 7 -10V19l5 4 5 -10L31 6q-7 12 -14 0Z'),true],
['Draps · M','#c9b6ff',bed+path('M26 24a4 4 0 11-5 5q6 1 5 -5')],
['Sac piscine','#95cef9',path('M7 38l3 -21h28l3 21zM18 17q0 -17 12 0M14 28q3 -4 7 0t7 0 7 0')],
['Sous-vêtements','#99dfaa',path('M5 12h38l-3 12q-10 1 -12 12h-8Q18 25 8 24zM6 18h36')]]
const shortNames=['D + J','BIP','D + J','Amis','Bain','Blanc','M','M','Piscine','D + J']
const frenchStages=['Rangé','À laver','Machine','Sèche-linge','Étendoir','À ranger']
const englishLabels=['Sheets · Damien & Janine','Bibs · M','Clothes · Damien & Janine','Guest room sheets','Towels','Whites','Clothes · M','Sheets · M','Pool bag','Underwear']
const englishShort=['D + J','Bibs','D + J','Guest','Bath','Whites','M','M','Pool','D + J']
const englishStages=['Done','To wash','Washer','Dryer','Drying rack','Put away']
function readPref(key){try{return localStorage.getItem(key)}catch{return null}}
function writePref(key,value){try{localStorage.setItem(key,value)}catch{}}
let copying=false
let en=readPref('linen-lang')==='en'
const textFor=(fr,english)=>en?english:fr
const categoryName=type=>en?englishLabels[type]:types[type][0]
const hangOnly=index=>types[index%types.length][3]===true
// Shared whites sit between D+J and M. Keep stored type IDs stable.
const baskets=[2,9,5,6,1]
const displayOrder=[...baskets,0,7,3,8,4]
const keys=['d_dj','bip','dj','d_amis','towels','blanc','maleo','d_maleo','serv','sdj']
const phases=[null,'laver','machine','secher','etendre','ranger']
// Draps D+J et M : remis « à laver » 21 jours après le dernier lavage (une seule fois par date).
const SHEETS=['d_dj','d_maleo']
const autoQueued=[]
if(!data.auto||typeof data.auto!=='object')data.auto={}
for(const k of SHEETS){
 const last=data.last[k]
 if(!last || data.loads.some(l=>l.k===k) || data.auto[k]===last)continue
 const days=(Date.parse(today())-Date.parse(last))/864e5
 if(!(days>=21))continue
 data.loads.push({k,id:uid(),st:'laver',w:today(),auto:true})
 data.ready[k]=false
 data.auto[k]=last
 autoQueued.push(k)
}
if(autoQueued.length)putL()
const levels=keys.map(k=>Math.max(0,Math.min(3,data.lv[k]|0)))
const loads=keys.map(()=>0), slots=[]
let timer
for(const load of data.loads){
 let i=keys.indexOf(load.k)
 if(i<0 || !phases.includes(load.st))continue
 while(slots[i])i+=keys.length
 slots[i]=load
 loads[i]=phases.indexOf(load.st)
}
function save(type,cancel=false){
 const k=keys[type], before=part(k), active=[]
 if(baskets.includes(type))data.lv[k]=levels[type]
 for(let i=type;i<loads.length;i+=keys.length){
  const old=slots[i], st=phases[loads[i]]
  if(st){
   const w=old?.st==='machine' && st!=='machine' ? today() : old?.w || today()
   slots[i]={...old,k,id:old?.id||uid(),st,w}
   if(st!=='laver')delete slots[i].auto
   // Date « Derniers lavages » mise à jour dès que c'est lavé : arrivée dans À ranger, ou dans la machine pour les bavoirs.
   if(!cancel && old?.st!==st && (st==='ranger' || (k==='bip' && st==='machine')))data.last[k]=[data.last[k],today()].filter(Boolean).sort().pop()
   active.push(slots[i])
  }else if(old){
   if(!cancel && old.st==='ranger')data.last[k]=[data.last[k],old.w||today()].filter(Boolean).sort().pop()
   slots[i]=null
  }
 }
 data.loads=data.loads.filter(l=>l.k!==k).concat(active)
 if(!baskets.includes(type))data.ready[k]=!active.length
 historyStack.push({k,before,after:part(k)})
 if(historyStack.length>40)historyStack.shift()
 dates()
 putL()
}
const output=root.querySelector('output')
const snack=root.getElementById('snack'),snackUndo=root.getElementById('snackUndo')
let snackTimer
function showSnack(text){
 clearTimeout(snackTimer)
 snack.firstElementChild.textContent=text
 snackUndo.textContent=textFor('Annuler','Undo')
 snack.hidden=false
 snackTimer=setTimeout(()=>snack.hidden=true,7000)
}
function hint(label){clearTimeout(timer);output.textContent=label;timer=setTimeout(()=>output.textContent='',2200)}
function item(type,action,index=null,basket=false){
 const button=document.createElement('button')
 const [,color,drawing]=types[type]
 const label=categoryName(type)
 button.className=type===5?'item shared':'item'
 button.style.setProperty('--tint',color)
 button.innerHTML=icon(drawing)+'<span>'+(en?englishShort:shortNames)[type]+'</span>'
 button.setAttribute('aria-label',label)
 button.title=label
 let blocked=false,delay,start
 function stopHold(){
  clearTimeout(delay)
  start=null
  button.classList.remove('holding')
 }
 function cancelLoad(){
  if(basket && !copying)return startBasket(type)
  if(copying || index===null || loads[index]===0)return hint(label)
  move(index,0,false,true)
  hint(textFor('Tournée annulée · ','Load cancelled · ')+label)
 }
 button.onpointerdown=e=>{
  if(!e.isPrimary || e.button!==0)return
  blocked=false
  start={x:e.clientX,y:e.clientY}
  if(!copying && (basket || (index!==null && loads[index]!==0)))button.classList.add('holding')
  delay=setTimeout(()=>{
   blocked=true
   stopHold()
   cancelLoad()
  },650)
 }
 button.onpointermove=e=>{
  if(start && Math.hypot(e.clientX-start.x,e.clientY-start.y)>9){
   blocked=true
   stopHold()
  }
 }
 button.onpointerup=button.onpointercancel=button.onpointerleave=stopHold
 button.oncontextmenu=e=>e.preventDefault()
 button.onkeydown=e=>{if(e.key==='Delete')cancelLoad()}
 button.onclick=e=>{if(!blocked || e.detail===0)action();blocked=false}
 return button
}
// Scrolltide Components house spring, sampled once for the tile animation.
const springFrames=Array.from({length:37},(_,frame)=>{
 const t=frame/60
 const w=Math.sqrt(170-100)
 return Math.exp(-10*t)*(Math.cos(w*t)+10*Math.sin(w*t)/w)
})
function startBasket(type){
 let index=type
 while(loads[index]>0)index+=types.length
 move(index,1,true)
}
function fillBasket(type){
 if(!host.isConnected)return
 if(copying)return queueLoad(type)
 if(levels[type]===3)return startBasket(type)
 levels[type]++
 save(type)
 render()
}
function basketTile(type){
 const tile=item(type,()=>fillBasket(type),null,true)
 tile.id='basket'+type
 tile.classList.add('basket')
 const level=levels[type]
 const label=categoryName(type)+' · '+level*25+'%'
 tile.setAttribute('aria-label',label)
 tile.title=label
 const dots=document.createElement('div')
 dots.className=level>=3?'fill high':'fill'
 dots.setAttribute('aria-hidden','true')
 dots.innerHTML='<i class="on"></i>'.repeat(level)+'<i></i>'.repeat(4-level)
 tile.append(dots)
 return tile
}
// Loads keep their identities for undo. Only matching destinations share a tile.
function groupMembers(index,stage){
 if(stage!==0 && stage!==5)return [index]
 const members=[]
 for(let i=index%types.length;i<loads.length;i+=types.length){
  if(loads[i]===stage)members.push(i)
 }
 return members
}
function move(index,to,fromBasket=false,cancel=false){
 const fromStage=fromBasket?0:loads[index]
 const type=index%types.length
 const origin=root.getElementById(fromBasket?'basket'+type:'load'+index)
 const before=origin?.getBoundingClientRect()
 const keyboardFocus=origin?.matches(':focus-visible')
 copying=false
 if(!host.isConnected)return
 if(fromBasket)levels[type]=0
 const current=loads[index]
 const moving=current===5 ? groupMembers(index,current) : [index]
 for(const member of moving)loads[member]=to
 const destination=groupMembers(index,to)[0]
 save(type,cancel)
 picker.hidden=true
 render()
 if(!cancel && fromStage!==to)showSnack(categoryName(type)+' → '+(en?englishStages:frenchStages)[to])
 const tile=root.getElementById(to===0 && baskets.includes(type)?'basket'+type:'load'+destination)
 if(tile) tile.scrollIntoView({block:'nearest',inline:'nearest'})
 if(tile&&!keyboardFocus&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
 const after=tile.getBoundingClientRect()
 const ghost=tile.cloneNode(true)
 ghost.removeAttribute('id')
 ghost.setAttribute('aria-hidden','true')
 ghost.tabIndex=-1
 Object.assign(ghost.style,{position:'fixed',left:after.left+'px',top:after.top+'px',width:after.width+'px',pointerEvents:'none',zIndex:10})
 root.append(ghost)
 tile.style.visibility='hidden'
 const dx=before ? before.left-after.left : 0
 const dy=before ? before.top-after.top : -24
 const frames=springFrames.map((remaining,i)=>{
  const distance=i===springFrames.length-1 ? 0 : remaining
  const lift=13*Math.sin(Math.PI*Math.max(0,distance))
  return {transform:'translate('+dx*distance+'px,'+(dy*distance-lift)+'px) scale('+(1+lift/240)+')'}
 })
 const flight=ghost.animate(frames,{duration:600})
 flight.onfinish=flight.oncancel=()=>{ghost.remove();tile.style.visibility=''}
 }
}
function choose(index){
 if(copying){
  const type=index%types.length
  let copy=type
  while(loads[copy]>0)copy+=types.length
  move(copy,loads[index]===0 || loads[index]===5 ? 1 : loads[index])
  hint(textFor('Tournée dupliquée · ','Load duplicated · ')+categoryName(type))
  return
 }
 const next=[1,2,hangOnly(index)?4:3,5,5,0]
 move(index,next[loads[index]])
}
function queueLoad(type){
 let index=type
 while(loads[index]!=null && loads[index]!==0) index+=types.length
 move(index,1,baskets.includes(type) && !copying)
}
function render(){
 const names=en?englishStages:frenchStages
 host.lang=en?'en':'fr'
 root.querySelector('main').classList.toggle('copying',copying)
 root.querySelector('h1').textContent=textFor('Linge','Laundry')
 language.textContent=en?'FR':'EN'
 language.title=en?'Français':'English'
 note.textContent=textFor('25 % par point · Maintenir un panier = à laver · Maintenir une tournée = l’annuler · Draps auto après 3 sem.','25% per dot · Hold a basket = to wash · Hold a load = cancel · Sheets auto after 3 wks')
 const copyLabel=copying?textFor('Quitter la duplication','Cancel duplication'):textFor('Dupliquer une tournée','Duplicate a load')
 extra.setAttribute('aria-label',copyLabel)
 extra.setAttribute('aria-pressed',String(copying))
 extra.title=copyLabel
 if(copying)note.textContent=textFor('Touche la tournée à dupliquer · ✕ pour quitter','Tap a load to duplicate · ✕ to cancel')
 extra.innerHTML=copying?icon(path('M12 12l24 24M12 36L36 12')):icon('<rect x="16" y="16" width="25" height="25" rx="5"/>'+path('M10 32H9a3 3 0 01-3 -3V10a4 4 0 014 -4h19a3 3 0 013 3v1'))
 undo.setAttribute('aria-label',textFor('Annuler la dernière action','Undo last action'))
 add.setAttribute('aria-label',picker.hidden?textFor('Ajouter une tournée','Add a load'):textFor('Fermer','Close'))
 picker.replaceChildren()
 displayOrder.forEach(i=>picker.append(item(i,()=>queueLoad(i))))

 const focused=root.activeElement?.id

 board.replaceChildren()
 add.setAttribute('aria-expanded',String(!picker.hidden))
 undo.disabled=!historyStack.length
 add.innerHTML=icon(path(picker.hidden?'M12 24h24M24 12v24':'M14 14l20 20M34 14L14 34'))
 const indices=Array.from(loads.keys()).sort((a,b)=>
  displayOrder.indexOf(a%types.length)-displayOrder.indexOf(b%types.length))
 stages.forEach((drawing,stage)=>{
 const col=document.createElement('section'),head=document.createElement('button'),pile=document.createElement('div')
 const first=stage===0 ? baskets[0] : loads.indexOf(stage)
 head.className='station'
 head.innerHTML=icon(first<0?drawing.replace('class="spin"',''):drawing)+(stage===0?'<em>'+names[0]+'</em>':'')
 head.setAttribute('aria-label',names[stage])
 head.onclick=()=>{
 if(copying)return hint(textFor('Sélectionne une étiquette de linge','Select a laundry tile'))
 if(first>=0){
 const visible=Array.from(pile.children).find(button=>{
  const rect=button.getBoundingClientRect(),box=pile.getBoundingClientRect()
  return rect.top>=box.top-2 && rect.left>=box.left-2 && rect.left<box.right
 })
 if(visible)return visible.click()
 if(stage===0)return fillBasket(first)
 return choose(first)
 }
 if(stage<=1)return add.click()
 else hint(names[stage])
 }
 pile.className='pile'
 if(stage===0)for(const type of baskets)pile.append(basketTile(type))
 indices.forEach(index=>{
 const position=loads[index]
 if(stage===0 && loads.some((v,i)=>v>0 && i%types.length===index%types.length))return
 if(position!==stage || (stage===0 && baskets.includes(index%types.length)))return
 const members=groupMembers(index,stage)
 if(index!==members[0])return
 const tile=item(index%types.length,()=>choose(index),index)
 tile.id='load'+index
 if(stage===0)tile.classList.add('clean')
 if(stage===1 && slots[index]?.auto)tile.classList.add('auto')
 const type=index%types.length
 const split=loads.some((value,i)=>i!==index && i%types.length===type && value>0)
 if(stage>0 && members.length===1 && split){
  const number=Math.floor(index/types.length)+1
  tile.innerHTML+='<b>'+number+'</b>'
  tile.setAttribute('aria-label',categoryName(type)+textFor(', tournée ',', load ')+number)
 }
 pile.append(tile)
 })
 if(first<0){
 const empty=document.createElement('button')
 empty.className='item empty'
 empty.innerHTML=icon(path(stage<=1?'M16 24h16M24 16v16':'M19 24h10'))
 empty.setAttribute('aria-label',names[stage])
 empty.onclick=head.onclick
 pile.append(empty)
 }
 const count=first<0?0:pile.children.length
 head.setAttribute('aria-label',names[stage]+' · '+count)
 col.setAttribute('aria-label',names[stage])
 if(count>3 && stage>0) head.innerHTML+='<small>'+count+'</small>'
 col.append(head,pile)
 if(stage && host.hasAttribute('full')){
  const label=document.createElement('div')
  label.className='station-label'
  label.textContent=stage===3&&!en?'Séchoir':names[stage]
  head.after(label)
 }
 board.append(col)


 })
 board.style.setProperty('--rows',Math.max(4,...Array.from(board.children).slice(1).map(col=>col.lastElementChild.childElementCount)))
 if(focused) root.getElementById(focused)?.focus({preventScroll:true})
}

undo.innerHTML=icon(path('M17 10L7 20l10 10M8 20h19q13 0 13 10t-13 10'))
snackUndo.onclick=()=>{snack.hidden=true;undo.onclick()}
undo.onclick=()=>{
 const entry=historyStack.pop()
 if(!entry)return
 if(part(entry.k)!==entry.after){
  hint(textFor('Catégorie modifiée depuis','Category changed since then'))
  return render()
 }
 restore(entry.k,entry.before)
 putL()
 refresh()
}
add.onclick=()=>{copying=false;picker.hidden=!picker.hidden;render()}
extra.onclick=()=>{
 copying=!copying
 picker.hidden=true
 output.textContent=''
 render()
}
root.addEventListener('keydown',event=>{
 if(event.key==='Escape' && copying)extra.click()
})
language.onclick=()=>{
 en=!en
 writePref('linen-lang',en?'en':'fr')
 output.textContent=''
 render()
}
render()
if(autoQueued.length)showSnack(textFor('Draps à laver (3 semaines) · ','Sheets to wash (3 weeks) · ')+autoQueued.map(k=>categoryName(keys.indexOf(k))).join(', '))
}
