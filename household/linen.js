function mountLinen(host,{data,historyStack,part,restore,putL,uid,today,refresh}) {
host.toggleAttribute('full',host.parentElement.id==='linen-tab')
{const m=getComputedStyle(document.body).backgroundColor.match(/\d+(\.\d+)?/g)||[];const [r,g,b,a=1]=m.map(Number);host.toggleAttribute('dark',getComputedStyle(document.documentElement).colorScheme.includes('dark')||(a>0&&.2126*r+.7152*g+.0722*b<90))}
// Dashboard famille : style épuré (voir shared/epure.css). Household garde ses couleurs.
const braise=document.documentElement.dataset.space==='famille'
host.toggleAttribute('braise',braise)
const root=host.attachShadow({mode:'open'})
root.innerHTML=`<style>
*{box-sizing:border-box}
:host{display:block;margin:14px 0;color:#181917;font:15px var(--font,system-ui,sans-serif);--paper:#ffffff;--line:#ecece9}
:host([full]){display:grid;grid-template-rows:clamp(275px,48dvh,460px) 22px minmax(0,1fr);margin:auto;width:100%;max-width:510px}
main{position:relative;display:flex;flex-direction:column;background:var(--paper);border:1px solid #ecece9;border-radius:23px;padding:6px;box-shadow:0 9px 20px -16px #67553a55}
header{display:flex;align-items:center;gap:6px;padding:0 4px 5px 9px}
h1{font:italic 32px/1 Georgia,serif;letter-spacing:-1.5px;margin:0 auto 0 0}
button{font:inherit;cursor:pointer;color:inherit;padding:0;border:0;background:none;touch-action:manipulation;-webkit-tap-highlight-color:transparent;user-select:none}
button:disabled{opacity:.35}
button:focus-visible,.wash:focus-within{outline:2px solid #2575aa;outline-offset:-2px}
header button{height:38px;width:38px;border-radius:50%;display:grid;place-items:center}
svg{width:22px;display:block;pointer-events:none}
#language{font-size:12px;font-weight:bold;border:1px solid #ecece9}
#extra{background:#f4f4f1}
#extra[aria-pressed=true]{background:#181917;color:white}
.copying .item{outline:2px dashed #181917;outline-offset:-2px}
#board{flex:1;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));grid-template-rows:1fr auto;border-top:1px solid #ecece9;padding-top:5px;min-height:0}
section{position:relative;min-width:0;min-height:0;display:flex;flex-direction:column;align-items:center;border-radius:12px}
section:nth-child(n+3):before{content:'';position:absolute;inset:42px auto 4px 0;width:1px;background:var(--line)}
.station{position:relative;display:grid;place-items:center;width:35px;height:32px;flex:none;border-radius:11px}
.station svg{width:22px;stroke-width:1.7}
section:nth-child(2) .station{background:#ffdfc5;color:#ad450a}
section:nth-child(3) .station:has(.spin){color:#16776e}
section:nth-child(4) .station{color:#944b1a}
.station small{position:absolute;right:-7px;top:-2px;font:700 9px/15px system-ui;min-width:15px;border-radius:10px;background:#e52d27;color:white}
.station-label{font:650 clamp(10px,2.8vw,13px)/16px var(--font,system-ui);white-space:nowrap;letter-spacing:-.25px}
.pile{width:100%;display:grid;grid-template-columns:repeat(var(--cols,1),minmax(0,1fr));justify-items:center;gap:3px;padding:4px 3px;grid-auto-rows:38px}
:host([full]) section:not(:first-child) .pile{flex:1;min-height:0;grid-template-rows:repeat(var(--rows),minmax(0,1fr));align-items:center;container-type:size}
.item{position:relative;display:flex;align-items:center;justify-content:center;flex-direction:column;width:100%;max-width:45px;height:100%;max-height:42px;min-height:0;min-width:0;touch-action:none;-webkit-touch-callout:none;border-radius:10px;color:#16382c;background:color-mix(in srgb,var(--tint) 57%,white);box-shadow:inset 0 -2px var(--tint),inset 0 0 0 1px #19281c0c}
.item.shared{background:linear-gradient(105deg,#d3efdb,white 35% 65%,#ffdeec);box-shadow:inset 0 0 0 1px #d9dfd7}
.item svg{width:18px;stroke-width:1.7}
.item span{font:700 10px/11px var(--font,system-ui);letter-spacing:-.3px;white-space:nowrap}
.item b,.auto:before{position:absolute;right:-1px;top:-2px;background:#181917;color:white;border-radius:8px;font:700 8px/12px system-ui;width:12px}
.item.auto:before{content:'↻';left:-1px;right:auto}
.paired{padding-inline:2px;column-gap:2px}
.paired .item{border-radius:8px}
.paired .item span{font-size:clamp(8px,2.1vw,10px);letter-spacing:-.4px}
.paired .item svg{width:16px}
:host([full]) .crowded .item span{display:none}
:host([full]) .crowded .item svg{max-height:90%;width:16px}
:host([full]) .crowded .item b{width:10px;font-size:7px;line-height:10px;top:0}
@container (height < 145px){.dense .item span{display:none}.dense .item svg{height:80%;max-height:18px}}
.empty{width:36px;max-width:95%;height:100%;max-height:36px;display:grid;place-items:center;border:1px dashed #d7d8c9;border-radius:10px;color:#9ba99d;align-self:center}
.spin{transform-origin:12px 14px;animation:spin 4s linear infinite}
@keyframes spin{to{transform:rotate(360deg)}}
section:first-child{grid-column:1/-1;grid-row:2;display:grid;grid-template-columns:1fr auto;gap:4px;padding:5px 7px 6px;background:#f4f4f1;border-radius:15px}
section:first-child .station{display:flex;gap:4px;width:auto;height:18px;font-size:12px;font-weight:700;color:#181917}
.station em{font-style:normal}
section:first-child .station svg{width:15px}
section:first-child small{font-size:11px;color:#60615f}
section:first-child .pile{grid-column:1/-1;grid-template-columns:repeat(5,minmax(0,1fr));padding:0;gap:4px;grid-auto-rows:34px}
section:first-child .item{max-width:55px;border-radius:9px}
section:first-child .item svg{width:15px}
section:first-child .item span{font-size:9px;line-height:10px}
.item.clean{background:#ffffff;box-shadow:inset 0 0 0 1.5px var(--tint);color:#181917}
.fill{display:flex;gap:3px;margin-top:1px}
.fill i{width:4px;height:4px;border-radius:50%;border:1px solid #50645470;background:#ffffff80}
.fill .on{background:#167543;border-color:#14643b}
.high .on{background:#ef7916;border-color:#b95100}
#note{font-size:11px;line-height:22px;color:#60615f;text-align:center;margin:0}
#history{display:flex;flex-direction:column;min-height:0;overflow:hidden;border-radius:22px;background:#ffffff;border:1px solid #ecece9;box-shadow:0 8px 18px -17px #243e2b}
#history[hidden]{display:none}
#say{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
h2{position:relative;isolation:isolate;overflow:hidden;display:flex;align-items:center;justify-content:space-between;gap:4px;margin:0;padding:0 clamp(12px,4vw,19px);height:clamp(38px,6.2dvh,55px);background:linear-gradient(110deg,#181917,#383936);color:#ffffff;font:italic 400 clamp(21px,5.9vw,27px)/1 Georgia,serif;letter-spacing:-.8px}
h2:after{content:'';position:absolute;inset:0 0 0 35%;background:repeating-radial-gradient(ellipse 100px 65px at 66% 155%,transparent 0 7px,#ffffff20 8px,transparent 9px);z-index:-1}
h2 small{font:550 clamp(10px,2.6vw,12px)/1.2 var(--font,system-ui);letter-spacing:0;background:#f4f4f1;color:#181917;padding:5px 9px;border-radius:14px;white-space:nowrap}
#dates{flex:1;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));grid-template-rows:repeat(5,minmax(0,1fr));padding:3px 3.6%;column-gap:6%;position:relative}
#dates:before{content:'';position:absolute;left:50%;top:10px;bottom:10px;width:1px;background:#ecece9}
.wash{display:flex;align-items:center;justify-content:space-between;gap:3px;position:relative;min-width:0;font-size:clamp(11px,3.05vw,14px);letter-spacing:-.2px;line-height:1.12}
.wash:nth-child(n+3){border-top:1px solid #ecece9}
.wash strong{display:block;font-weight:650}
.wash small{display:block;color:#60615f;font-size:clamp(10px,2.6vw,12px);margin-top:2px;letter-spacing:.25px}
.wash time{border-radius:10px;background:#f4f4f1;color:#181917;min-width:clamp(46px,14vw,64px);padding:5px 4px;font:650 clamp(10px,2.8vw,13px)/1.15 var(--font,system-ui);font-variant-numeric:tabular-nums;text-align:center;white-space:nowrap;letter-spacing:-.2px}
.wash time span{display:block;font-size:.87em;font-weight:500}
.wash time:empty{color:#60615f;background:transparent;outline:1px dashed #bbbea6;outline-offset:-1px;font-weight:500}
.wash time:empty:after{content:attr(data-blank)}
.wash:active time{background:#fff0ee}
.wash input{position:absolute;inset:0;width:100%;min-width:0;height:100%;opacity:0;cursor:pointer;box-sizing:border-box}
.wash input::-webkit-calendar-picker-indicator{position:absolute;inset:0;width:100%;height:100%;padding:0;margin:0;cursor:pointer}
output:not(:empty){position:absolute;z-index:21;top:5px;left:6px;right:6px;padding:10px;border-radius:16px;background:#181917;color:white;font-size:12px;text-align:center;pointer-events:none}
.item.source{opacity:.25}
.item.basket.holding{transform:scale(.92);transition:transform .5s ease-out}
section.target{background:#e1efdf;box-shadow:inset 0 0 0 2px #378261}
.item.floating{position:fixed;width:48px;height:46px;max-width:none;max-height:none;left:0;top:0;z-index:101;box-shadow:0 8px 20px #162c2344,inset 0 0 0 1px #23463424;pointer-events:none}
section:first-child.accepts{outline:1.5px dashed #638268;outline-offset:-2px;background:#e5edd6}
section:first-child.accepts small{color:#274e39;font-weight:650}
section:first-child.accepts.target{background:#181917;outline:1px dashed #e3e9c2;outline-offset:-4px;box-shadow:none}
section:first-child.accepts.target .station,section:first-child.accepts.target small{color:#fff2d3}
section:first-child.accepts.target .pile,section:first-child.accepts.target small{visibility:hidden}
section:first-child.accepts.target:after{content:attr(data-release);position:absolute;inset:30% 0 0;display:grid;place-items:center;font:italic 20px Georgia,serif;color:#fff4dc;pointer-events:none}
@media(max-height:700px){
 :host([full]) main{padding:4px}
 :host([full]) header{padding-bottom:2px}
 :host([full]) header button{width:34px;height:34px}
 :host([full]) #board{padding-top:2px}
 :host([full]) .station{height:27px}
 :host([full]) section:first-child .station{height:16px}
 :host([full]) section:first-child .pile{grid-auto-rows:31px}
 :host([full]) section:first-child{padding-block:3px}
 :host([full]) .pile{row-gap:2px}
 :host([full]) .item svg{max-height:52%}
 h2{font-size:17px}
}
@media(max-width:370px){.wash{font-size:10.5px;gap:1px}.wash time{font-size:10px;min-width:44px;padding-inline:3px}#dates{padding:1px 8px;column-gap:14px}h2{padding-inline:10px;font-size:20px}h2 small{padding:4px 6px;font-size:9px}.station-label{font-size:10px}#note{font-size:10px}}
@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
/* ---------- Vues « Catégorie » et « Étape » (Dashboard famille) : une ligne fine par tournée ---------- */
#bar{display:none}
:host(:not([full])) #bar{--mint:#eef1f5;position:sticky;top:8px;z-index:5;isolation:isolate;display:grid;grid-template-columns:minmax(0,1fr) 44px;gap:8px;align-items:center;margin-bottom:10px;color:#f2f4f3}
#bar:before{content:'';position:absolute;z-index:-1;inset:-9px -4px -5px;background:linear-gradient(#0e1013 88%,transparent)}
#modes{position:relative;isolation:isolate;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));padding:4px;border-radius:18px;background:linear-gradient(155deg,#ffffff17,transparent 48%),linear-gradient(#1d2025,#0c0e11);box-shadow:inset 0 0 0 1px #ffffff24,inset 0 1px #ffffff38}
#modes:before{content:'';position:absolute;z-index:-1;inset:4px auto 4px 4px;width:calc((100% - 8px)/3);border-radius:14px;background:linear-gradient(var(--mint),var(--mint)) 50% 100%/24px 3px no-repeat,linear-gradient(105deg,#eef1f530,#eef1f50b);box-shadow:inset 0 0 0 1px #eef1f550,inset 0 1px #ffffff55;transform:translateX(calc(var(--i,0)*100%));transition:transform .45s cubic-bezier(.22,1,.36,1)}
#modes button{height:44px;font-size:13.5px;font-weight:600;color:#b4bac3;transition:color .35s}
#modes [aria-pressed=true]{color:var(--mint)}
#undo2{display:grid;place-items:center;background:#181a1e;width:44px;height:44px;border-radius:16px;box-shadow:inset 0 0 0 1px #ffffff24}
#list{display:none}
main.lst{background:none!important;border:0!important;box-shadow:none!important;padding:0!important}
main.lst header,main.lst #board{display:none}
main.lst~#note{display:none}
main.lst #list{--mint:#eef1f5;display:block;color:#f2f4f3}
.bks{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px}
.item.round{max-width:none;max-height:none;height:66px;gap:5px;border-radius:14px;color:#c9cdd2!important;background:none!important;box-shadow:none!important}
.item.round span{font:500 12px/1.1 var(--font,system-ui)!important;letter-spacing:-.1px;max-width:100%;overflow:hidden;text-overflow:ellipsis}
.item.round .fill{display:none}
.item.round b{right:4px;top:0;width:16px;font:700 11px/16px system-ui}
#list .item{height:72px;gap:7px;touch-action:pan-y}
:host(:not([full])) section:not(:first-child) .pile{padding-top:9px}
:host(:not([full])) .pile,:host(:not([full])) section:first-child .pile{grid-auto-rows:66px;row-gap:6px}
.item.round.floating{width:60px;height:66px;background:#303338!important;box-shadow:0 8px 20px #0009!important}
.hub{position:relative;display:grid;place-items:center;flex:none;width:44px;height:44px;border-radius:50%;color:color-mix(in srgb,var(--tint) 70%,#fff);transition:transform .16s cubic-bezier(.22,1,.36,1)}
.hub>svg{width:21px!important;stroke-width:1.7;color:inherit!important}
.hub>.ring{position:absolute;inset:0;width:44px!important;transform:rotate(-90deg);-webkit-mask:repeating-conic-gradient(from 5deg,#000 0 80deg,#0000 0 90deg);mask:repeating-conic-gradient(from 5deg,#000 0 80deg,#0000 0 90deg)}
.hub.disc{background:radial-gradient(closest-side,#ffffff0f 88%,#0000 90%)}
.aura{position:absolute;inset:-5px;border-radius:50%;background:conic-gradient(#0000 25%,var(--air) 82%,#0000 98%);-webkit-mask:radial-gradient(closest-side,#0000 70%,#000 80% 90%,#0000);mask:radial-gradient(closest-side,#0000 70%,#000 80% 90%,#0000);animation:round 2.4s linear infinite;animation-delay:var(--clock);pointer-events:none}
.aura.wash{--air:#3f9dff}
.aura.dry{--air:#fff;animation-duration:1.8s}
@keyframes round{to{transform:rotate(360deg)}}
.hang>svg:not(.ring,.steam){width:18px!important;transform:translateY(6px)}
.hub>.steam{position:absolute;top:5px;left:50%;width:20px!important;margin-left:-10px;overflow:visible;fill:none;stroke:#e9f1f7;stroke-width:1.9;stroke-linecap:round}
.steam path{opacity:.75;animation:rise 2.4s ease-out infinite;animation-delay:calc(var(--clock) + var(--n,0ms))}
.steam path:nth-child(2){--n:-1.6s}.steam path:nth-child(3){--n:-.8s}
@keyframes rise{0%{opacity:0;transform:translateY(4px)}35%{opacity:1}100%{opacity:0;transform:translateY(-6px)}}
.ring circle{fill:none;stroke-width:2.5;stroke-linecap:butt}
.ring .all4{stroke:#444952}
.ring .done{stroke:#dfe4ea;stroke-dasharray:100;stroke-dashoffset:calc((4 - var(--q))*25px);transition:stroke-dashoffset .45s cubic-bezier(.22,1,.36,1)}
.item:active .hub{transform:scale(.95)}
.gp{margin-top:10px;padding:0 10px 3px;border-radius:18px;background:#181a1e;box-shadow:inset 0 0 0 1px #2e3138,inset 0 1px 0 #ffffff0d}
.gp>div:first-child{display:flex;align-items:center;justify-content:space-between;min-height:38px;font-size:14px;font-weight:600}
.gp>div small{margin-left:6px;font-size:13px;font-weight:500;color:#9499a1;font-variant-numeric:tabular-nums}
.all{min-height:44px;padding:0 6px;margin-right:-4px;color:var(--mint);font-size:13.5px;font-weight:600}
.ro{--back:#181a1e;display:grid;grid-template-columns:44px minmax(0,1fr) auto;gap:10px;align-items:center;min-height:60px;border-top:1px solid #2e3138;background:#181a1e}
.ro b{display:block;font-size:14.5px;font-weight:600;line-height:1.2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ro b small{margin-left:6px;font-size:13px;font-weight:500;color:#b4b8bf}
.ro p{margin:4px 0 0;font-size:12.5px;line-height:1;color:#9499a1;white-space:nowrap}
.ro p.warn{color:#eca596}
.go{position:relative;isolation:isolate;overflow:hidden;min-width:76px;height:44px;padding:0 12px;border-radius:14px;font-size:14px;font-weight:600;color:#e3e6ea;background:linear-gradient(155deg,#ffffff17,transparent 48%),linear-gradient(#1d2025,#0c0e11);box-shadow:inset 0 0 0 1px #ffffff24,inset 0 1px #ffffff38}
.go:before{content:'';position:absolute;inset:0;z-index:-1;border-radius:inherit;background:linear-gradient(105deg,#eef1f530,#eef1f50b);box-shadow:inset 0 0 0 1px #eef1f550;transform:translateX(-102%);transition:transform .45s cubic-bezier(.22,1,.36,1)}
.go:active:before{transform:none}
.go.end{color:#0e1013;background:linear-gradient(180deg,#f6f8fa,#c6ccd4)}
.add{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}
.add button{display:flex;align-items:center;gap:7px;height:44px;padding:0 13px 0 10px;border-radius:14px;font-size:13px;font-weight:600;color:#c9cdd2;background:#181a1e;box-shadow:inset 0 0 0 1px #2e3138}
.add button:active{background:#242428}
.add svg{width:19px;color:color-mix(in srgb,var(--tint) 78%,#fff)}
.nil{margin:10px 0 0;padding:22px 12px;border-radius:18px;text-align:center;font-size:14px;color:#9499a1;box-shadow:inset 0 0 0 1px #2e3138}
:is(#bar,#list) button:focus-visible{outline:2px solid #cfd5dc;outline-offset:2px}
#trend{display:flex;align-items:center;gap:10px;padding:5px 12px;background:#181917;color:#ffffff;font-size:13px;height:clamp(69px,12dvh,104px);flex:none}
#trend b{font:italic 32px/1 Georgia}
#range{display:flex;margin-top:5px;background:#30312f99;border-radius:16px;padding:2px}
#range button{flex:1;font-size:11px;min-width:36px;height:23px;border-radius:14px;color:#ffffff}
#range [aria-pressed=true]{background:#ffffff;color:#181917;font-weight:bold}
#trend{height:clamp(40px,6.4dvh,56px);justify-content:space-between;padding-inline:16px}
#range{margin:0}
#range button{min-width:46px;height:28px;font-size:12px}
h2{background:none;color:#181917;font-size:20px;height:clamp(27px,4.4dvh,38px);flex:none}
h2:after{display:none}
h2 small{padding:2px 6px}
#dates{padding-block:0 3px}
.wash strong,.wash small{display:inline}
.wash small{margin-left:4px;letter-spacing:0}
.wash time{padding:3px 4px;min-width:39px;font-size:11px}
.wash time:empty{outline:none}
@media(max-height:700px),(max-width:360px){
 #trend{padding:3px 7px;gap:4px;height:38px}
 #trend b{font-size:26px}

 .wash time{min-width:30px;padding:2px;font-size:10px}
 .wash{font-size:10px}
 .wash small{font-size:9px;margin-left:2px}
}
.wash{display:grid;grid-template-columns:1fr auto;align-content:center;row-gap:1px}
.volume{grid-column:1/-1;display:flex;align-items:center;gap:7px;line-height:13px}
.volume i{flex:1;background:#ecece9;height:5px;border-radius:5px}
.volume em{display:block;height:100%;background:#e52d27;border-radius:5px}
.volume b{min-width:10px;text-align:center;font-size:12px;font-variant-numeric:tabular-nums}
h2 small{background:none;color:#60615f;padding:0;font-weight:500}
@media(max-height:670px){.wash{row-gap:0}.volume{line-height:11px}.volume b{font-size:10px}.volume i{height:4px}.wash time{padding-block:1px}}
#trend{gap:4px;padding:4px 8px}
#views{display:flex;gap:3px}
#views button,#range button{padding:0 8px;min-width:0;font-size:12px;height:29px;font-weight:600;border-radius:18px}
#views [aria-pressed=true]{color:#181917;background:#ffffff}
#range:empty{display:none}
.chart .wash{row-gap:4px;font-weight:550}
.chart .wash b{font-size:13px}
#care{display:flex;align-items:center;justify-content:space-between;padding:3px 12px;background:#f4f4f1;font-size:11px;font-weight:600;color:#181917}
#care button{font-size:11px;min-height:25px;padding:2px 9px;color:#ffffff;background:#181917;border-radius:15px}
@media(max-width:390px){#views button,#range button{font-size:11px;padding:0 5px}#trend{padding:3px 5px}}
@media(max-height:680px){.chart .wash{row-gap:1px}.chart .wash b{font-size:11px}#care{padding-block:0}}
#trend button{white-space:nowrap}
#range{flex:none}
#range button{padding-inline:6px;flex:auto}
@media(max-width:425px){#views button{font-size:11px;padding-inline:6px}}
@media(max-width:355px){#trend button{font-size:10px;padding-inline:4px}}
/* Thème sombre Calm (Dashboard, Household) : activé quand la page autour est sombre. */
:host([dark]){color:#f2f4f3;--paper:#181a1e;--line:#2e3138}
:host([dark]) main{border-color:#2e3138;box-shadow:0 9px 20px -14px #000}
:host([dark]) #language{border-color:#2e3138}
:host([dark]) #extra{background:#242428}
:host([dark]) #extra[aria-pressed=true]{background:#06402B;color:#f2f4f3}
:host([dark]) .copying .item{outline-color:#f2f4f3}
:host([dark]) #board{border-top-color:#2e3138}
:host([dark]) section:nth-child(2) .station{background:#3a2a20;color:#f0a77a}
:host([dark]) section:nth-child(3) .station:has(.spin){color:#6fc4bb}
:host([dark]) section:nth-child(4) .station{color:#f2f4f3}
:host([dark]) .station small{background:#f2f4f3;color:#0e1013}
:host([dark]) .item{color:#f2f4f3;background:#24272c;box-shadow:none}
:host([dark]) .item svg{color:color-mix(in srgb,var(--tint) 70%,#fff)}
:host([dark]) .item.clean,:host([dark]) .item.shared{background:#24272c;box-shadow:none;color:#f2f4f3}
:host([dark]) .fill .on{background:#5cc995;border-color:#5cc995}
:host([dark]) .item b,:host([dark]) .auto:before{background:#f2f4f3;color:#0e1013}
:host([dark]) .empty{border-color:#3a3d44;color:#6b6f77}
:host([dark]) section:first-child{background:#0e1013}
:host([dark]) section:first-child .station{color:#f2f4f3}
:host([dark]) section:first-child small,:host([dark]) #note{color:#9499a1}
:host([dark]) .fill i{border-color:#ffffff40;background:#ffffff14}
:host([dark]) section.target{background:#0f2a1d;box-shadow:inset 0 0 0 2px #0a6b47}
:host([dark]) section:first-child.accepts{background:#0f2a1d;outline-color:#0a6b47}
:host([dark]) section:first-child.accepts small{color:#f2f4f3}
:host([dark]) section:first-child.accepts.target{background:#06402B}
:host([dark]) section:first-child.accepts.target .station,:host([dark]) section:first-child.accepts.target small,:host([dark]) section:first-child.accepts.target:after{color:#0e1013}
:host([dark]) #history{background:#181a1e;border-color:#2e3138;box-shadow:0 8px 18px -14px #000}
:host([dark]) #trend{background:#0e1013}
:host([dark]) #views [aria-pressed=true],:host([dark]) #range [aria-pressed=true]{background:#f2f4f3;color:#0e1013}
:host([dark]) #range{background:#242428}
:host([dark]) h2{color:#f2f4f3}
:host([dark]) h2 small,:host([dark]) .wash small{color:#9499a1}
:host([dark]) #dates:before{background:#2e3138}
:host([dark]) .wash:nth-child(n+3){border-top-color:#2e3138}
:host([dark]) .wash time{background:#242428;color:#f2f4f3}
:host([dark]) .wash time:empty{background:transparent;color:#6b6f77}
:host([dark]) .wash:active time{background:#3a2a28}
:host([dark]) .volume i{background:#2e3138}
:host([dark]) .volume em{background:#f2f4f3}
:host([dark]) #care{background:#0e1013;color:#f2f4f3}
:host([dark]) #care button{background:#242428;color:#f2f4f3}
:host([dark]) output:not(:empty){background:#f2f4f3;color:#0e1013}
:host([braise]){--mint:#f2f4f3}
/* Dashboard famille (voir shared/epure.css) : aplats, icônes neutres, orange pour « à laver » et l'action */
:host([braise]) :is(#bar,main.lst #list){--mint:#f2f4f3}
:host([braise]) #modes{background:#181a1e;box-shadow:none}
:host([braise]) #modes:before{background:#34373d;box-shadow:none}
:host([braise]) #undo2{background:none;box-shadow:none}
:host([braise]) #bar:before{background:#0e1013}
:host([braise]) :is(header h1,#undo,.empty,section:first-child>small){display:none!important}
:host([braise]) #note:not(.on){display:none}
:host([braise]) main{border:0!important;border-radius:20px!important;background:#181a1e!important;box-shadow:none!important}
:host([braise]) main.lst{padding:12px 0 6px!important}
:host([braise]) main:not(.lst) header{position:absolute;right:0;top:-109px;padding:0!important;background:none!important;box-shadow:none!important}
:host([braise]) header button{width:44px!important;height:44px!important;border:0!important;background:none!important}
:host([braise]) #board{background:none!important;padding-top:12px!important}
:host([braise]) section:first-child{background:none!important;border-top:1px solid #2a2d33;border-radius:0;padding-top:12px}
:host([braise]) section:nth-child(n+3):before{display:none}
:host([braise]) section .station.station{background:none!important;color:#a4aab3!important}
:host([braise]) section:nth-child(2):has(.item) .station.station{color:#ff7a2f!important}
:host([braise]) .ring .done{stroke:#f2f4f3}
:host([braise]) .fill .on{background:#f2f4f3;border-color:#f2f4f3}
:host([braise]) :is(.station small,.item b,.auto:before){background:#ff7a2f;color:#1a0702}
:host([braise]) :is(.aura,.steam){display:none}
:host([braise]) .spin{animation:none}
:host([braise]) :is(.gp,.nil,.add button){box-shadow:none;background:#181a1e}
:host([braise]) .go{background:#2a2d33;box-shadow:none}
:host([braise]) .go:before{display:none}
:host([braise]) .go.end{color:#f2f4f3;background:#34373d}
:host([braise]) :is(section.target,section:first-child.accepts){background:#2c150b!important;box-shadow:inset 0 0 0 2px #ff7a2f;outline-color:#ff7a2f}
:host([braise]) section:first-child.accepts.target{background:#ff7a2f!important}
</style>
<div id="bar"><div id="modes" role="group"></div><button id="undo2"></button></div>
<main class="laundry">
 <header><h1>Linge</h1><button id="language"></button><button id="extra"></button><button id="undo" aria-label="Annuler"></button></header>
 <div id="board"></div><div id="list"></div><output aria-live="polite"></output>
 <p id="say" role="status"></p>
</main>
<p id="note"></p>
<div id="history" hidden><div id="trend"></div><h2></h2><div id="dates"></div><div id="care"></div></div>
`
const [board,language,extra,undo,note,historyPanel]=['board','language','extra','undo','note','history'].map(id=>root.getElementById(id))

const icon=body=>'<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+body+'</svg>'
const path=d=>'<path d="'+d+'"/>'
// Icônes : Tabler (famille de la barre latérale), complétées par Lucide au même trait. Licences MIT et ISC.
const icon24=body=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+body+'</svg>'
const stages=[
'<path d="M5 12l5 5l10 -10"/>',
'<path d="M10 14a2 2 0 1 0 4 0a2 2 0 0 0 -4 0"/><path d="M5.001 8h13.999a2 2 0 0 1 1.977 2.304l-1.255 7.152a3 3 0 0 1 -2.966 2.544h-9.512a3 3 0 0 1 -2.965 -2.544l-1.255 -7.152a2 2 0 0 1 1.977 -2.304"/><path d="M17 10l-2 -6"/><path d="M7 10l2 -6"/>',
'<path d="M5 5a2 2 0 0 1 2 -2h10a2 2 0 0 1 2 2v14a2 2 0 0 1 -2 2h-10a2 2 0 0 1 -2 -2l0 -14"/><path d="M8 14a4 4 0 1 0 8 0a4 4 0 1 0 -8 0"/><path d="M8 6h.01"/><path d="M11 6h.01"/><path d="M14 6h2"/><g class="spin"><path d="M8 14c1.333 -.667 2.667 -.667 4 0c1.333 .667 2.667 .667 4 0"/></g>',
'<path d="M3 6a3 3 0 0 1 3 -3h12a3 3 0 0 1 3 3v12a3 3 0 0 1 -3 3h-12a3 3 0 0 1 -3 -3v-12"/><path d="M6 12a6 6 0 1 0 12 0a6 6 0 1 0 -12 0"/>',
'<path d="M14 6a2 2 0 1 0 -4 0c0 1.667 .67 3 2 4h-.008l7.971 4.428a2 2 0 0 1 1.029 1.749v.823a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-.823a2 2 0 0 1 1.029 -1.749l7.971 -4.428"/>',
'<path d="M17 10l-2 -6"/><path d="M7 10l2 -6"/><path d="M11 20h-3.756a3 3 0 0 1 -2.965 -2.544l-1.255 -7.152a2 2 0 0 1 1.977 -2.304h13.999a2 2 0 0 1 1.977 2.304l-.479 2.729"/><path d="M10 14a2 2 0 1 0 4 0a2 2 0 0 0 -4 0"/><path d="M15 19l2 2l4 -4"/>']
// Noms du foyer : FOYER (lu dans Supabase par la page), sinon libellés neutres.
const F=Object.assign({adulte1:'Membre 1',adulte2:'Membre 2',enfant:'Enfant'},typeof FOYER==='object'&&FOYER||{})
const ini=s=>{const m=/^membre\s*(\d+)$/i.exec(String(s).trim());return m?m[1]:String(s).trim().charAt(0).toUpperCase()}
const types=[
['Draps · '+F.adulte1+' et '+F.adulte2,'#c9b6ff','<path d="M2 20v-8a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v8"/><path d="M4 10V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v4"/><path d="M12 4v6"/><path d="M2 18h20"/>'],
['Bavoirs · '+ini(F.enfant),'#ffafcf','<path d="M5 10h14"/><path d="M12 2v2"/><path d="M12 4a5 5 0 0 1 5 5v11a2 2 0 0 1 -2 2h-6a2 2 0 0 1 -2 -2v-11a5 5 0 0 1 5 -5"/>'],
['Vêtements · '+F.adulte1+' et '+F.adulte2,'#99dfaa','<path d="M15 4l6 2v5h-3v8a1 1 0 0 1 -1 1h-10a1 1 0 0 1 -1 -1v-8h-3v-5l6 -2a3 3 0 0 0 6 0"/>',true],
['Draps · Chambre d’amis','#c9b6ff','<path d="M5 9a2 2 0 1 0 4 0a2 2 0 1 0 -4 0"/><path d="M22 17v-3h-20"/><path d="M2 8v9"/><path d="M12 14h10v-2a3 3 0 0 0 -3 -3h-7v5"/>'],
['Serviettes','#95cef9','<path d="M22 7h-2"/><path d="M6.5 3h11A2.5 2.5 0 0 1 20 5.5V20a1 1 0 0 1-1 1h-9a1 1 0 0 1-1-1V5.5a1 1 0 0 0-5 0V17a1 1 0 0 0 1 1h4"/><path d="M9 7H2"/>'],
['Blanc','#ffffff','<path d="M16 18a2 2 0 0 1 2 2a2 2 0 0 1 2 -2a2 2 0 0 1 -2 -2a2 2 0 0 1 -2 2m0 -12a2 2 0 0 1 2 2a2 2 0 0 1 2 -2a2 2 0 0 1 -2 -2a2 2 0 0 1 -2 2m-7 12a6 6 0 0 1 6 -6a6 6 0 0 1 -6 -6a6 6 0 0 1 -6 6a6 6 0 0 1 6 6"/>',true],
['Vêtements · '+ini(F.enfant),'#ffafcf','<path d="M10 16c.5.3 1.2.5 2 .5s1.5-.2 2-.5"/><path d="M15 12h.01"/><path d="M19.38 6.813A9 9 0 0 1 20.8 10.2a2 2 0 0 1 0 3.6 9 9 0 0 1-17.6 0 2 2 0 0 1 0-3.6A9 9 0 0 1 12 3c2 0 3.5 1.1 3.5 2.5s-.9 2.5-2 2.5c-.8 0-1.5-.4-1.5-1"/><path d="M9 12h.01"/>',true],
['Draps · '+ini(F.enfant),'#c9b6ff','<path d="M3 20v-8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v8"/><path d="M5 10V6a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v4"/><path d="M3 18h18"/>'],
['Sac piscine','#95cef9','<path d="M2 20a2.4 2.4 0 0 0 2 1a2.4 2.4 0 0 0 2 -1a2.4 2.4 0 0 1 2 -1a2.4 2.4 0 0 1 2 1a2.4 2.4 0 0 0 2 1a2.4 2.4 0 0 0 2 -1a2.4 2.4 0 0 1 2 -1a2.4 2.4 0 0 1 2 1a2.4 2.4 0 0 0 2 1a2.4 2.4 0 0 0 2 -1"/><path d="M2 16a2.4 2.4 0 0 0 2 1a2.4 2.4 0 0 0 2 -1a2.4 2.4 0 0 1 2 -1a2.4 2.4 0 0 1 2 1a2.4 2.4 0 0 0 2 1a2.4 2.4 0 0 0 2 -1a2.4 2.4 0 0 1 2 -1a2.4 2.4 0 0 1 2 1a2.4 2.4 0 0 0 2 1a2.4 2.4 0 0 0 2 -1"/><path d="M15 12v-7.5a1.5 1.5 0 0 1 3 0"/><path d="M9 12v-7.5a1.5 1.5 0 0 0 -3 0"/><path d="M15 5l-6 0"/><path d="M9 10l6 0"/>'],
['Sous-vêtements','#99dfaa','<path d="M13 3v6l4.798 5.142a4 4 0 0 1 -5.441 5.86l-6.736 -6.41a2 2 0 0 1 -.621 -1.451v-9.141h8"/><path d="M7.895 15.768c.708 -.721 1.105 -1.677 1.105 -2.768a4 4 0 0 0 -4 -4"/>']]
// Dashboard famille : icônes neutres, le nom et le dessin suffisent.
if(braise)for(const t of types)t[1]='#dfe3e8'
const AD=ini(F.adulte1)+' + '+ini(F.adulte2), EN=ini(F.enfant)
const shortNames=[AD,'BIP',AD,'Amis','Bain','Blanc',EN,EN,'Piscine',AD]
const frenchStages=['Rangé','À laver','Machine','Sèche-linge','Étendoir','À ranger']
const englishLabels=['Sheets · '+F.adulte1+' & '+F.adulte2,'Bibs · '+EN,'Clothes · '+F.adulte1+' & '+F.adulte2,'Guest room sheets','Towels','Whites','Clothes · '+EN,'Sheets · '+EN,'Pool bag','Underwear']
const englishShort=[AD,'Bibs',AD,'Guest','Bath','Whites',EN,EN,'Pool',AD]
const englishStages=['Done','To wash','Washer','Dryer','Drying rack','Put away']
function readPref(key){try{return localStorage.getItem(key)}catch{return null}}
function writePref(key,value){try{localStorage.setItem(key,value)}catch{}}
let copying=false
// Vue : tableau (board), par catégorie (cat) ou par étape (stage). Household plein écran garde le tableau.
const lists=!host.hasAttribute('full')
// Tableau d'abord. Nouvelle clé : l'ancien choix enregistré ne cache pas le Tableau.
let mode=lists?(['board','cat','stage'].includes(readPref('linen-vue'))?readPref('linen-vue'):'board'):'board'
let en=readPref('linen-lang')==='en'
const textFor=(fr,english)=>en?english:fr
const categoryName=type=>en?englishLabels[type]:types[type][0]
const hangOnly=index=>types[index%types.length][3]===true
// Shared whites sit between the adults and the child. Keep stored type IDs stable.
const baskets=[2,9,5,6,1]
const displayOrder=[...baskets,0,7,3,8,4]
const keys=['d_dj','bip','dj','d_amis','towels','blanc','👶','d_👶','serv','sdj']
const phases=[null,'laver','machine','secher','etendre','ranger']
// Draps des adultes et de l’enfant : remis « à laver » 21 jours après le dernier lavage (une seule fois par date).
const SHEETS=['d_dj','d_👶']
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
// Opening balances are not dated unless a date was already recorded.
data.washLog ||= {}
data.trackingSince ||= '2026-12-15'
// Date de lavage = jour où la tournée quitte la machine (sèche-linge, étendoir, ou directement rangée).
const counted=(k,st)=>st==='secher'||st==='etendre'||st==='ranger'
for(const k of keys){
 if(Array.isArray(data.washLog[k]))continue
 const match=data.loads.find(l=>l.k===k && l.st==='ranger')
 data.washLog[k]=['serv','d_amis'].includes(k)?[]:[{id:match?.id||'initial-'+k,day:data.last[k]||''}]
}
function updateLast(k){
 const log=data.washLog[k]
 log.sort((a,b)=>a.day.localeCompare(b.day))
 if(log.at(-1)?.day)data.last[k]=log.at(-1).day
 else delete data.last[k]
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
   const entry=slots[i], log=data.washLog[k]
   if(old?.st!==st && counted(k,st) && !log.some(w=>w.id===entry.id)){
    log.push({id:entry.id,day:today()})
    updateLast(k)
   }else if(old && counted(k,old.st) && !counted(k,st) && log.some(w=>w.id===entry.id)){
    // Remise en machine ou à laver : le lavage n'est pas encore fait.
    data.washLog[k]=log.filter(w=>w.id!==entry.id)
    updateLast(k)
   }
   active.push(entry)
  }else if(old){
   if(cancel && data.washLog[k].some(w=>w.id===old.id)){
    data.washLog[k]=data.washLog[k].filter(w=>w.id!==old.id)
    updateLast(k)
   }
   slots[i]=null
  }
 }
 data.loads=data.loads.filter(l=>l.k!==k).concat(active)
 if(!baskets.includes(type))data.ready[k]=!active.length
 historyStack.push({k,before,after:part(k)})
 if(historyStack.length>40)historyStack.shift()
 putL()
}
const output=root.querySelector('output')
// Aucun message à l'écran après un geste : il est seulement lu par les lecteurs d'écran.
const say=text=>root.getElementById('say').textContent=text
function hint(label){clearTimeout(timer);output.textContent=label;timer=setTimeout(()=>output.textContent='',2200)}
// Keep the finger on the original button until release, even outside the board.
let drag=null
function destination(x,y){
 if(!drag || x<0 || x>innerWidth || y<0 || y>innerHeight)return null
 return Array.from(board.children).find((column,stage)=>{
  if(stage===drag.from)return false
  const box=column.getBoundingClientRect()
  return x>=box.left && x<=box.right && y>=box.top && y<=box.bottom
 })
}
function endDrag(){
 if(!drag)return
 const {button,ghost,target}=drag
 clearTimeout(drag.hold)
 drag=null
 button.classList.remove('source','holding')
 ghost?.remove()
 target?.classList.remove('target')
 const stored=board.firstElementChild
 if(!stored)return
 stored.classList.remove('accepts')
 stored.querySelector('small').textContent=lists?textFor('1 quart = 25 %','1 quarter = 25%'):textFor('1 point = 25 %','1 dot = 25%')
}
function item(type,action,index=null,basket=false){
 const button=document.createElement('button')
 const [,color,drawing]=types[type]
 const label=categoryName(type)
 button.className=type===5?'item shared':'item'
 button.style.setProperty('--tint',color)
 button.innerHTML=icon24(drawing)+'<span>'+(en?englishShort:shortNames)[type]+'</span>'
 button.setAttribute('aria-label',label)
 button.title=label
 let blocked=false
 const from=basket?0:loads[index]
 function cancelLoad(){
  if(!from || copying)return
  move(index,0,{cancel:true})
  say(textFor('Tournée annulée · ','Load cancelled · ')+label)
 }
 // Household also uses vertical swipes to change tabs.
 button.addEventListener('touchstart',e=>e.stopPropagation(),{passive:true})
 button.addEventListener('touchmove',e=>{if(e.cancelable)e.preventDefault()},{passive:false})
 button.onpointerdown=e=>{
  if(!e.isPrimary || e.button!==0 || drag)return
  blocked=false
  drag={button,id:e.pointerId,started:e.timeStamp,x:e.clientX,y:e.clientY,from}
  button.setPointerCapture(e.pointerId)
  // Panier rangé : un appui long retire le dernier point (−25 %).
  if(basket && !copying && levels[type]>0){
   button.classList.add('holding')
   drag.hold=setTimeout(()=>{
    if(drag?.button!==button || drag.ghost)return
    blocked=true
    button.releasePointerCapture(e.pointerId)
    endDrag()
    drainBasket(type)
   },550)
  }
 }
 button.onpointermove=e=>{
  if(drag?.id!==e.pointerId || drag.button!==button)return
  const {clientX:x,clientY:y}=e
  if(!drag.ghost){
   if(Math.hypot(x-drag.x,y-drag.y)<7)return
   clearTimeout(drag.hold);button.classList.remove('holding')
   blocked=true
   if(copying || mode!=='board')return
   const ghost=button.cloneNode(true)
   ghost.removeAttribute('id')
   ghost.classList.add('floating')
   ghost.inert=true
   root.append(ghost)
   drag.ghost=ghost
   button.classList.add('source')
   if(from){
    const stored=board.firstElementChild
    stored.classList.add('accepts')
    stored.querySelector('small').textContent=textFor('Dépose ici pour annuler','Drop here to cancel')
   }
  }
  drag.ghost.style.transform='translate('+(x-24)+'px,'+Math.max(0,y-64)+'px) rotate(-5deg)'
  const next=destination(x,y)
  if(drag.target!==next){
   drag.target?.classList.remove('target')
   drag.target=next
   next?.classList.add('target')
  }
 }
 button.onpointerup=e=>{
  if(drag?.id!==e.pointerId || drag.button!==button)return
  const target=drag.ghost && destination(e.clientX,e.clientY)
  // A stationary long press never acts as a tap or a cancellation.
  if(e.timeStamp-drag.started>=550)blocked=true
  endDrag()
  if(!target || !host.isConnected || !button.isConnected)return
  if(target===board.firstElementChild)return cancelLoad()
  const to=Array.from(board.children).indexOf(target)
  if(basket)startBasket(type,to,true)
  else move(index,to,{dropped:true})
 }
 button.onpointercancel=button.onlostpointercapture=e=>{
  if(drag?.id===e.pointerId && drag.button===button){blocked=true;endDrag()}
 }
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
function startBasket(type,to=1,dropped=false){
 let index=type
 while(loads[index]>0)index+=types.length
 move(index,to,{fromBasket:true,dropped})
}
function fillBasket(type){
 if(!host.isConnected)return
 if(copying)return queueLoad(type)
 if(levels[type]===3)return startBasket(type)
 levels[type]++
 save(type)
 render()
}
function drainBasket(type){
 if(!host.isConnected || levels[type]<1)return
 levels[type]--
 save(type)
 render()
 navigator.vibrate?.(30)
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
// Only stored items share a tile. Each active load can be cancelled independently.
function groupMembers(index,stage){
 if(stage!==0)return [index]
 const members=[]
 for(let i=index%types.length;i<loads.length;i+=types.length){
  if(loads[i]===stage)members.push(i)
 }
 return members
}
function move(index,to,{fromBasket=false,cancel=false,dropped=false}={}){
 const fromStage=fromBasket?0:loads[index]
 const type=index%types.length
 const origin=root.getElementById(fromBasket?'basket'+type:'load'+index)
 const before=origin?.getBoundingClientRect()
 const keyboardFocus=origin?.matches(':focus-visible')
 copying=false
 if(!host.isConnected)return
 if(fromBasket)levels[type]=0
 loads[index]=to
 const destination=groupMembers(index,to)[0]
 save(type,cancel)
 render()
 if(!cancel && fromStage!==to)say(categoryName(type)+' → '+(en?englishStages:frenchStages)[to])
 if(mode!=='board')return
 const tile=root.getElementById(to===0 && baskets.includes(type)?'basket'+type:'load'+destination)
 if(tile && !host.hasAttribute('full')) tile.scrollIntoView({block:'nearest',inline:'nearest'})
 if(tile&&!cancel&&!dropped&&!keyboardFocus&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
 const after=tile.getBoundingClientRect()
 const ghost=tile.cloneNode(true)
 ghost.removeAttribute('id')
 ghost.setAttribute('aria-hidden','true')
 ghost.tabIndex=-1
 Object.assign(ghost.style,{position:'fixed',left:after.left+'px',top:after.top+'px',width:after.width+'px',pointerEvents:'none',zIndex:10})
 root.append(ghost)
 tile.style.opacity='0'
 const dx=before ? before.left-after.left : 0
 const dy=before ? before.top-after.top : -24
 const frames=springFrames.map((remaining,i)=>{
  const distance=i===springFrames.length-1 ? 0 : remaining
  const lift=13*Math.sin(Math.PI*Math.max(0,distance))
  return {transform:'translate('+dx*distance+'px,'+(dy*distance-lift)+'px) scale('+(1+lift/240)+')'}
 })
 const flight=ghost.animate(frames,{duration:370})
 flight.onfinish=flight.oncancel=()=>{ghost.remove();tile.style.opacity=''}
 }
}
function nextStage(index){return [1,2,hangOnly(index)?4:3,5,5,0][loads[index]]}
function choose(index){
 if(copying){
  const type=index%types.length
  let copy=type
  while(loads[copy]>0)copy+=types.length
  move(copy,loads[index]===0 || loads[index]===5 ? 1 : loads[index])
  hint(textFor('Tournée dupliquée · ','Load duplicated · ')+categoryName(type))
  return
 }
 move(index,nextStage(index))
}
function queueLoad(type){
 let index=type
 while(loads[index]!=null && loads[index]!==0) index+=types.length
 move(index,1,{fromBasket:baskets.includes(type) && !copying})
}
let period=Number(readPref('linen-window'))||0
let graph=readPref('linen-view')!=='dates'
function renderTrend(){
 const panel=root.getElementById('trend')
 historyPanel.classList.toggle('chart',graph)
 const end=Date.parse(today())
 const counts=keys.map(k=>data.washLog[k].filter(({day})=>{
  const age=(end-Date.parse(day))/864e5
  return !period || (age>=0 && age<period)
 }).length)
 const total=counts.reduce((a,b)=>a+b,0),max=Math.max(...counts,4)
 panel.innerHTML='<div id="views"></div><div id="range"></div>'
 function choice(group,label,active,click){
  const button=document.createElement('button')
  button.textContent=label
  button.setAttribute('aria-pressed',String(active))
  button.onclick=()=>{click();renderHistory()}
  panel.querySelector(group).append(button)
 }
 for(const v of [false,true])choice('#views',v?textFor('Graphique','Chart'):textFor('Derniers lavages','Last washes'),graph===v,()=>{
  graph=v;writePref('linen-view',graph?'chart':'dates')
 })
 if(graph)for(const n of [0,7,28])choice('#range',n?n+textFor(' j',' d'):textFor('Tout','All'),period===n,()=>{
  period=n;writePref('linen-window',String(n))
 })
 const care=root.getElementById('care')
 const all=keys.flatMap(k=>data.washLog[k])
 const cycles=all.filter(w=>!data.cleaned?.ids.includes(w.id)).length
 const due=cycles>=30 || end-Date.parse(data.cleaned?.day || data.trackingSince)>=30*864e5
 care.innerHTML='<span></span><button></button>'
 care.firstChild.textContent=(due?textFor('Tambour à nettoyer','Clean drum'):textFor('Entretien','Drum care'))+' · '+cycles+'/30 '+textFor('lavages','washes')
 care.title=textFor('Nettoyer tous les 30 lavages ou chaque mois','Clean every 30 washes or monthly')
 care.lastChild.textContent=textFor('Nettoyage fait','Cleaned')
 care.lastChild.onclick=()=>{
  if(!confirm(textFor('Tambour nettoyé ? Remettre le compteur d’entretien à zéro ?','Drum cleaned? Reset maintenance counter?')))return
  data.cleaned={day:today(),ids:all.map(w=>w.id)}
  putL();renderHistory()
 }
 return {counts,max,total}
}
function renderHistory(){
 if(!host.hasAttribute('full'))return
 historyPanel.hidden=false
 const {counts,max,total}=renderTrend()
 const title=historyPanel.querySelector('h2')
 title.textContent=graph?total+textFor(total===1?' lavage':' lavages',total===1?' wash':' washes'):textFor('Par catégorie','By category')
 const info=document.createElement('small')
 const bib=data.loads.some(l=>l.k==='bip' && l.st!=='ranger' && !data.washLog.bip.some(w=>w.id===l.id))
 info.textContent=graph?(bib?textFor('Bavoirs · en cours','Bibs · in progress'):textFor('Sorties de machine','Out of the washer')):textFor('Draps auto · 3 sem.','Sheets · 3 weeks')
 title.append(info)
 const labels=en?
  ['Sheets · '+AD,'Bibs · '+EN,'Clothes · '+AD,'Sheets · Guests','Towels','Whites','Clothes · '+EN,'Sheets · '+EN,'Pool bag','Underwear · '+AD]:
  ['Draps · '+AD,'Bavoirs · '+EN,'Vêtements · '+AD,'Draps · Amis','Serviettes','Blanc','Vêtements · '+EN,'Draps · '+EN,'Sac piscine','Sous-vêt. · '+AD]
 const grid=root.getElementById('dates')
 grid.replaceChildren()
 const now=today()
 const fmt=new Intl.DateTimeFormat(en?'en-GB':'fr-CH',{day:'numeric',month:'short',timeZone:'UTC'})
 for(const type of [2,6,9,1,5,4,0,7,3,8]){
  const key=keys[type],last=data.last[key]
  const row=document.createElement('label')
  row.className='wash'
  if(graph){
   row.innerHTML='<span>'+labels[type]+'</span><b>'+counts[type]+'</b><div class="volume"><i><em style="width:'+100*counts[type]/max+'%"></em></i></div>'
   grid.append(row)
   continue
  }
  const [name,owner]=labels[type].split(' · ')
  row.innerHTML='<span><strong>'+name+'</strong>'+(owner?'<small>'+owner+'</small>':'')+'</span><time></time><input type="date">'
  const input=row.querySelector('input'),time=row.querySelector('time')
  input.setAttribute('aria-label',textFor('Dernier lavage · ','Last wash · ')+categoryName(type))
  input.max=now
  input.value=last||''
  time.dataset.blank='· · ·'
  if(input.value){
   time.dateTime=last
   time.textContent=last.slice(8)+'.'+last.slice(5,7)
   if(last.slice(0,4)!==now.slice(0,4))time.textContent+=' '+last.slice(2,4)
   if(SHEETS.includes(key)){
    const next=new Date(Date.parse(last)+21*864e5)
    const due=document.createElement('span')
    due.textContent='→ '+fmt.format(next)
    time.title=due.textContent
    input.title=due.textContent
   }
  }
  input.onchange=()=>{
   if(!input.validity.valid || input.value>now){input.value=last||'';return}
   const log=data.washLog[key]
   if(!input.value && log.length)log.at(-1).day=""
   else if(log.length)log.at(-1).day=input.value
   else if(input.value)log.push({id:uid(),day:input.value})
   if(!input.value)delete data.last[key]
   else updateLast(key)
   putL()
   refresh()
  }
  grid.append(row)
 }
}
// ---------- Vues « Catégorie » et « Étape » ----------
const CATS=[[()=>textFor('Vêtements','Clothes'),[2,9,5,6,1]],[()=>textFor('Draps','Sheets'),[0,7,3]],[()=>textFor('Bain et piscine','Bath and pool'),[4,8]]]
const STEPS=[[()=>textFor('À ranger','Put away'),[5]],[()=>textFor('En train de sécher','Drying'),[3,4]],[()=>textFor('En machine','In the washer'),[2]],[()=>textFor('À laver','To wash'),[1]]]
const verbs=()=>({1:textFor('Lancer','Start'),3:textFor('Sécher','Dry'),4:textFor('Étendre','Hang'),5:textFor('C’est sec','Dry now'),0:textFor('Rangé','Done')})
const allOf=()=>({2:textFor('Tout lancer','Start all'),3:textFor('Tout sécher','Dry all'),4:textFor('Tout étendre','Hang all'),5:textFor('Tout est sec','All dry'),0:textFor('Tout est rangé','All done')})
// Hublot : l'icône au centre. L'anneau de 4 quarts = remplissage du panier : seulement dans « Rangé » et « À laver »,
// et seulement pour le linge qui a un panier (ni draps, ni serviettes, ni sac piscine). Ailleurs : un simple disque.
const fillOf=(type,stage)=>!baskets.includes(type)?null:stage===0?levels[type]:stage===1?4:null
// Pendant l'étape : lumière bleue qui tourne (machine), blanche (sèche-linge), trois vagues qui montent (étendoir).
function porthole(drawing,quarters,stage){
 const e=el('i','hub'),c=cls=>'<circle class="'+cls+'" cx="22" cy="22" r="20" pathLength="100"/>'
 e.setAttribute('aria-hidden','true')
 if(quarters!=null)e.style.setProperty('--q',quarters);else e.classList.add('disc')
 e.innerHTML=(quarters!=null?'<svg class="ring" viewBox="0 0 44 44">'+c('all4')+c('done')+'</svg>':'')+icon24(drawing)
 if(stage===2||stage===3)e.insertAdjacentHTML('afterbegin','<i class="aura '+(stage===2?'wash':'dry')+'"></i>')
 if(stage===4){e.classList.add('hang');e.insertAdjacentHTML('beforeend','<svg class="steam" viewBox="0 0 24 14"><path d="M5 13q-3 -3 0 -6t0 -6"/><path d="M12 13q-3 -3 0 -6t0 -6"/><path d="M19 13q-3 -3 0 -6t0 -6"/></svg>')}
 // Même horloge pour tous : l'animation ne repart pas de zéro à chaque appui.
 e.style.setProperty('--clock',-Math.round(performance.now()%144e3)+'ms')
 return e
}
function hubTile(tile,type,quarters,stage){
 tile.classList.add('round')
 tile.querySelector('span').textContent=en?englishShort[type]:{2:'Adultes',9:'Dessous',6:F.enfant,1:'Bavoirs',0:'Draps',7:'Draps '+EN}[type]||shortNames[type]
 tile.querySelector('svg').replaceWith(porthole(types[type][2],quarters,stage))
}
const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e}
function nameOf(type){
 const name=categoryName(type).split(' · ')[0]
 return [name,[0,2,9].includes(type)?AD:[1,6,7].includes(type)?EN:type===3&&!en?'Amis':'']
}
// Un appui fait avancer toutes les tournées données ; « Annuler » les ramène toutes.
function moveAll(indices){
 const texts=indices.length
 for(const index of indices){loads[index]=nextStage(index);save(index%types.length)}
 historyStack.at(-1).batch=texts
 render()
 say(texts+textFor(' tournées déplacées',' loads moved'))
}
function listRow(index){
 const type=index%types.length,stage=loads[index],slot=slots[index],row=el('div','ro'),[name,owner]=nameOf(type)
 row.dataset.f='l'+(slot?.id||index)
 row.style.setProperty('--tint',types[type][1])
 const pic=porthole(types[type][2],fillOf(type,stage),stage)
 const box=el('div'),b=el('b','',name),p=el('p')
 if(owner)b.append(el('small','',owner))
 const twin=loads.some((v,i)=>i!==index && i%types.length===type && v>0)
 if(twin)b.append(el('small','','n° '+(Math.floor(index/types.length)+1)))
 // slot.w = entrée dans « À laver », puis sortie de machine : la durée n'a de sens que pour ces deux étapes.
 const days=slot?.w&&[1,3,4].includes(stage)?Math.round((Date.parse(today())-Date.parse(slot.w))/864e5):0
 if(days>=3&&stage>1)p.className='warn'
 p.append((en?englishStages:frenchStages)[stage]+(days>0?' · '+days+textFor(' j',' d'):'')+(stage===1&&slot?.auto?' · auto':''))
 box.append(b,p)
 const to=nextStage(index),go=el('button',to===0?'go end':'go',stage===1?verbs()[1]:verbs()[to])
 go.id='go'+index
 go.setAttribute('aria-label',go.textContent+' : '+categoryName(type))
 go.onclick=()=>{if(host.isConnected)move(index,to)}
 row.append(pic,box,go)
 return row
}
function renderList(enter){
 const box=root.getElementById('list'),before={},sl={}
 const mark=()=>box.querySelectorAll('[data-f]')
 if(!enter){
  mark().forEach(e=>before[e.dataset.f]=e.getBoundingClientRect())
  box.querySelectorAll('.ro').forEach(e=>sl[e.dataset.f]=e.querySelector('.hub').style.getPropertyValue('--q'))
  box.querySelectorAll('.basket').forEach(e=>sl[e.id]=e.querySelector('.hub').style.getPropertyValue('--q'))
 }
 const bks=el('div','bks');for(const type of baskets){const tile=basketTile(type);hubTile(tile,type,levels[type]);bks.append(tile)}
 const active=Array.from(loads.keys()).filter(i=>loads[i]>0).sort((a,b)=>displayOrder.indexOf(a%types.length)-displayOrder.indexOf(b%types.length)||a-b)
 const out=[bks]
 for(const [title,set] of mode==='cat'?CATS:STEPS){
  const rows=active.filter(i=>set.includes(mode==='cat'?i%types.length:loads[i]))
  if(!rows.length)continue
  const card=el('div','gp'),head=el('div'),left=el('span','',title()),by=new Map()
  card.dataset.f='g'+set[0];left.append(el('small','',rows.length));head.append(left)
  for(const i of rows){const to=nextStage(i);by.set(to,[...(by.get(to)||[]),i])}
  const [to,same]=[...by].sort((a,b)=>b[1].length-a[1].length)[0]
  if(same.length>1){const all=el('button','all',allOf()[to]+' ('+same.length+')');all.onclick=()=>{if(host.isConnected)moveAll(same)};head.append(all)}
  card.append(head,...rows.map(listRow));out.push(card)
 }
 if(!active.length)out.push(el('p','nil',textFor('Tout le linge est rangé.','All the laundry is done.')))
 const idle=[0,7,3,4,8].filter(type=>!active.some(i=>i%types.length===type))
 if(idle.length){
  const add=el('div','add');add.dataset.f='add';add.setAttribute('role','group');add.setAttribute('aria-label',textFor('Ajouter à laver','Add to wash'))
  for(const type of idle){
   const b=el('button'),[name,owner]=nameOf(type)
   b.id='add'+type;b.style.setProperty('--tint',types[type][1]);b.innerHTML=icon24(types[type][2])
   b.append(name+(owner?' '+owner:''));b.setAttribute('aria-label',textFor('Mettre à laver : ','Add to wash: ')+categoryName(type))
   b.onclick=()=>{if(host.isConnected)queueLoad(type)}
   add.append(b)
  }
  out.push(add)
 }
 box.replaceChildren(...out)
 if(matchMedia('(prefers-reduced-motion: reduce)').matches||!box.animate)return
 const easing='cubic-bezier(.22,1,.36,1)'
 if(enter){
  out.forEach((e,i)=>e.animate([{opacity:0,transform:'translateX('+16*enter+'px)'},{opacity:1,transform:'none'}],{duration:280,delay:Math.min(i,5)*45,easing,fill:'backwards'}))
  return
 }
 const slide=(e,prop,old)=>{const now=e.style.getPropertyValue(prop);if(!old||!now||old===now)return;e.style.setProperty(prop,old);getComputedStyle(e.querySelector('.done')).strokeDashoffset;e.style.setProperty(prop,now)}
 box.querySelectorAll('.ro').forEach(e=>slide(e.querySelector('.hub'),'--q',sl[e.dataset.f]))
 box.querySelectorAll('.basket').forEach(e=>slide(e.querySelector('.hub'),'--q',sl[e.id]))
 // Chaque ligne part de son ancienne place et glisse vers la nouvelle.
 const now=new Map([...mark()].map(e=>[e,e.getBoundingClientRect()]))
 now.forEach((b,e)=>{
  const a=before[e.dataset.f]
  if(!a)return e.animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:300,easing})
  const card=e.classList.contains('ro')&&e.parentElement,ca=card&&before[card.dataset.f],cb=ca&&now.get(card)
  const x=a.left-b.left-(ca?ca.left-cb.left:0),y=a.top-b.top-(ca?ca.top-cb.top:0)
  if(Math.abs(x)+Math.abs(y)>1)e.animate([{transform:'translate('+x+'px,'+y+'px)'},{transform:'none'}],{duration:450,easing})
 })
}
const modes=root.getElementById('modes'),undo2=root.getElementById('undo2')
function renderBar(){
 if(!lists)return
 const all=[['board',textFor('Tableau','Board')],['cat',textFor('Catégorie','Type')],['stage',textFor('Étape','Step')]]
 if(!modes.children.length)for(const [id] of all){
  const b=el('button');b.dataset.mode=id
  b.onclick=()=>{
   if(mode===id)return
   const from=all.findIndex(m=>m[0]===mode),to=all.findIndex(m=>m[0]===id)
   mode=id;copying=false;writePref('linen-vue',id);render(to<from?-1:1)
  }
  modes.append(b)
 }
 modes.setAttribute('aria-label',textFor('Affichage du linge','Laundry view'))
 modes.style.setProperty('--i',all.findIndex(m=>m[0]===mode))
 all.forEach(([id,label],i)=>{modes.children[i].textContent=label;modes.children[i].setAttribute('aria-pressed',mode===id)})
 undo2.setAttribute('aria-label',textFor('Annuler la dernière action','Undo last action'))
 undo2.disabled=!historyStack.length
}
function render(enter){
 endDrag()
 renderHistory()
 const names=en?englishStages:frenchStages
 host.lang=en?'en':'fr'
 root.querySelector('main').classList.toggle('copying',copying)
 root.querySelector('h1').textContent=textFor('Linge','Laundry')
 language.textContent=en?'FR':'EN'
 language.title=en?'Français':'English'
 note.textContent=textFor('Glisse entre les colonnes · Dépose sur « Rangé » pour annuler','Drag between columns · Drop on Done to cancel')
 const copyLabel=copying?textFor('Quitter la duplication','Cancel duplication'):textFor('Dupliquer une tournée','Duplicate a load')
 extra.setAttribute('aria-label',copyLabel)
 extra.setAttribute('aria-pressed',String(copying))
 extra.title=copyLabel
 note.classList.toggle('on',copying)
 if(copying)note.textContent=textFor('Touche la tournée à dupliquer · ✕ pour quitter','Tap a load to duplicate · ✕ to cancel')
 extra.innerHTML=copying?icon(path('M12 12l24 24M12 36L36 12')):icon('<rect x="16" y="16" width="25" height="25" rx="5"/>'+path('M10 32H9a3 3 0 01-3 -3V10a4 4 0 014 -4h19a3 3 0 013 3v1'))
 undo.setAttribute('aria-label',textFor('Annuler la dernière action','Undo last action'))
 const focused=root.activeElement?.id

 board.replaceChildren()
 undo.disabled=!historyStack.length
 renderBar()
 root.querySelector('main').classList.toggle('lst',mode!=='board')
 root.getElementById('list').hidden=mode==='board'
 if(mode!=='board'){
  renderList(enter)
  if(focused) root.getElementById(focused)?.focus({preventScroll:true})
  return
 }
 root.getElementById('list').replaceChildren()
 const indices=Array.from(loads.keys()).sort((a,b)=>
  displayOrder.indexOf(a%types.length)-displayOrder.indexOf(b%types.length))
 stages.forEach((drawing,stage)=>{
 const col=document.createElement('section'),head=document.createElement('button'),pile=document.createElement('div')
 const first=stage===0 ? baskets[0] : loads.indexOf(stage)
 head.className='station'
 head.innerHTML=icon24(first<0?drawing.replace('class="spin"',''):drawing)+(stage===0?'<em>'+names[0]+'</em>':'')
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
 hint(names[stage])
 }
 pile.className='pile'
 if(stage===0)for(const type of baskets){const tile=basketTile(type);if(lists)hubTile(tile,type,levels[type]);pile.append(tile)}
 indices.forEach(index=>{
 const position=loads[index]
 if(stage===0 && loads.some((v,i)=>v>0 && i%types.length===index%types.length))return
 if(position!==stage || (stage===0 && baskets.includes(index%types.length)))return
 const members=groupMembers(index,stage)
 if(index!==members[0])return
 const tile=item(index%types.length,()=>choose(index),index)
 tile.id='load'+index
 if(lists)hubTile(tile,index%types.length,fillOf(index%types.length,stage),stage)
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
 empty.className='empty'
 empty.innerHTML=icon(path('M19 24h10'))
 empty.setAttribute('aria-label',names[stage])
 empty.onclick=head.onclick
 pile.append(empty)
 }
 const count=first<0?0:pile.children.length
 head.setAttribute('aria-label',names[stage]+' · '+count)
 col.setAttribute('aria-label',names[stage])
 if(count>3 && stage>0) head.innerHTML+='<small>'+count+'</small>'
 col.append(head,pile)
 if(stage===0){
  col.dataset.release=textFor('Relâche pour annuler la tournée','Release to cancel the load')
  const info=document.createElement('small')
  info.textContent=lists?textFor('1 quart = 25 %','1 quarter = 25%'):textFor('1 point = 25 %','1 dot = 25%')
  head.after(info)
 }else{
  const cols=count>=4&&!lists?2:1
  pile.classList.toggle('paired',cols===2)
  pile.style.setProperty('--cols',cols)
  const rows=Math.max(4,Math.ceil(count/cols))
  pile.style.setProperty('--rows',rows)
  pile.classList.toggle('dense',rows>=5)
  pile.classList.toggle('crowded',rows>=7)
 }
 if(stage && host.hasAttribute('full')){
  const label=document.createElement('div')
  label.className='station-label'
  label.textContent=stage===3&&!en?'Séchoir':names[stage]
  head.after(label)
 }
 board.append(col)
 })
 if(focused) root.getElementById(focused)?.focus({preventScroll:true})
}

undo2.onclick=()=>undo.onclick()
undo.innerHTML=undo2.innerHTML=icon(path('M17 10L7 20l10 10M8 20h19q13 0 13 10t-13 10'))
undo.onclick=()=>{
 if(!historyStack.length)return
 for(let n=historyStack.at(-1).batch||1;n>0;n--){
  const entry=historyStack.pop()
  if(!entry)break
  if(part(entry.k)!==entry.after){
   hint(textFor('Catégorie modifiée depuis','Category changed since then'))
   return render()
  }
  restore(entry.k,entry.before)
 }
 putL()
 refresh()
}
extra.onclick=()=>{
 copying=!copying
 output.textContent=''
 render()
}
root.addEventListener('keydown',event=>{
 if(event.key==='Escape'){
  if(drag){drag.button.releasePointerCapture(drag.id);endDrag()}
  if(copying)extra.click()
 }
})
language.onclick=()=>{
 en=!en
 writePref('linen-lang',en?'en':'fr')
 output.textContent=''
 render()
}
render()
if(autoQueued.length)say(textFor('Draps à laver (3 semaines) · ','Sheets to wash (3 weeks) · ')+autoQueued.map(k=>categoryName(keys.indexOf(k))).join(', '))
}
