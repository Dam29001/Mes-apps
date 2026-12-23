// Agenda Family · chat et micro (repris de l'assistant de Household).
// On dicte ou on écrit ; Claude Haiku comprend (fonction agenda-ask), sinon la lecture simple ci-dessous prend le relais.
// Une carte se corrige avec « Modifier » ou en parlant (« non, à 8 h ») : la même carte change, jamais un deuxième événement.
// Rien n'est enregistré sans « Ajouter à l’agenda ». Confirmé = une ligne dans docs (household / agenda_queue),
// que le script Google (apps-script/agenda-sync.gs) écrit ensuite dans l'agenda Family.
(()=>{
const p2=n=>String(n).padStart(2,'0'),ymd=d=>d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate())
const at=k=>new Date(k+'T12:00:00'),plus=(k,n)=>{const d=at(k);d.setDate(d.getDate()+n);return ymd(d)}
const JOURS=['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi']
const MOIS=['janvier','fevrier','mars','avril','mai','juin','juillet','aout','septembre','octobre','novembre','decembre']
const HM=/^([01]\d|2[0-3]):[0-5]\d$/
const isDay=k=>/^\d{4}-\d\d-\d\d$/.test(k||'')&&!isNaN(at(k))&&ymd(at(k))===k
const later=(h,n)=>{const [a,b]=h.split(':').map(Number);return a+n>23?'23:59':p2(a+n)+':'+p2(b)}

// Vérifie et complète une proposition ; null si elle est incomplète.
function check(c){
 const title=String(c?.title||'').trim().slice(0,120),date=String(c?.date||''),last=isDay(c?.end_date)&&c.end_date>date?c.end_date:''
 if(!title||!isDay(date))return null
 const start=HM.test(c.start||'')?c.start:'',all=!start
 let end=!all&&HM.test(c.end||'')?c.end:''
 if(!all&&(!end||(!last&&end<=start)))end=later(start,1)
 return{title,date,end_date:last,start,end,all_day:all}
}

// Applique une correction à un événement : seul ce qui est donné change, la durée est gardée.
function merge(c,n){
 const o={...c},min=h=>{const [a,b]=h.split(':').map(Number);return a*60+b}
 if(n.title)o.title=n.title
 if(isDay(n.date)){if(c.end_date)o.end_date=plus(c.end_date,Math.round((at(n.date)-at(c.date))/864e5));o.date=n.date}
 if(isDay(n.end_date))o.end_date=n.end_date
 if(HM.test(n.start||'')){
  o.start=n.start;o.end=''
  if(c.start&&c.end>c.start){const e=min(n.start)+min(c.end)-min(c.start);o.end=e<1440?p2(Math.floor(e/60))+':'+p2(e%60):'23:59'}
 }else if(n.all_day)o.start=o.end=''
 if(HM.test(n.end||'')&&o.start)o.end=n.end
 return check(o)
}
// « Non… », « plutôt… », « change… » : on corrige la carte affichée.
const FIX=/^\s*(?:non|plutot|en fait|finalement|change|modifie|corrige|deplace|decale|c'est)(?![a-z])/
const plain=t=>String(t).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/’/g,"'")

// Lecture simple du français : « Dentiste vendredi à 10 h », « Vacances du 24 au 28 décembre ».
function read(text,today=ymd(new Date())){
 // Même longueur que le texte d'origine, pour retirer les morceaux compris au bon endroit.
 let s=[...String(text)].map(c=>c.normalize('NFD')[0].toLowerCase()).join('').replace(/’/g,"'")
 let raw=[...String(text)].join(''),date='',end_date='',start='',end='',all_day=false
 const cut=m=>{raw=raw.slice(0,m.index)+' '.repeat(m[0].length)+raw.slice(m.index+m[0].length);s=s.slice(0,m.index)+' '.repeat(m[0].length)+s.slice(m.index+m[0].length)}
 const M='('+MOIS.join('|')+')',Y=+today.slice(0,4)
 const mk=(j,m,y)=>{let k=(y||Y)+'-'+p2(m)+'-'+p2(j);if(!y&&k<today)k=(Y+1)+k.slice(4);return isDay(k)?k:''}
 let m
 // 8am, 8:30 pm, 8-9am : avant les dates, pour ne pas lire « 8.30am » comme un jour.
 const ap=(h,x,p)=>{h=+h;x=x||'00';return h<1||h>12||+x>59?'':p2(h%12+(p==='p'?12:0))+':'+x}
 if(m=s.match(/\b(?:de |from )?(\d{1,2})(?:[:h.](\d\d))? ?(?:([ap])\.?m\b\.?)? ?(?:-|–|to|a|jusqu'a) ?(\d{1,2})(?:[:h.](\d\d))? ?([ap])\.?m\b\.?/)){start=ap(m[1],m[2],m[3]||m[6]);end=ap(m[4],m[5],m[6]);cut(m)}
 else if(m=s.match(/\b(?:a |at |vers )?(\d{1,2})(?:[:h.](\d\d))? ?([ap])\.?m\b\.?/)){start=ap(m[1],m[2],m[3]);cut(m)}
 if(m=s.match(new RegExp('\\bdu (\\d{1,2})(?:er)?(?: '+M+')? au (\\d{1,2})(?:er)? '+M+'(?: (20\\d\\d))?'))){const b=MOIS.indexOf(m[4])+1,a=m[2]?MOIS.indexOf(m[2])+1:b;date=mk(+m[1],a,+m[5]||0);end_date=mk(+m[3],b,+m[5]||0);cut(m)}
 else if(m=s.match(new RegExp('\\b(?:(?:'+JOURS.join('|')+') )?(?:le )?(\\d{1,2})(?:er)? '+M+'(?: (20\\d\\d))?'))){date=mk(+m[1],MOIS.indexOf(m[2])+1,+m[3]||0);cut(m)}
 else if(m=s.match(/\b(?:le )?(\d{1,2})[./](\d{1,2})(?:[./](\d{4}))?(?!\d)/)){date=mk(+m[1],+m[2],+m[3]||0);cut(m)}
 else if(m=s.match(/\bapres[- ]demain\b/)){date=plus(today,2);cut(m)}
 else if(m=s.match(/\bdemain\b/)){date=plus(today,1);cut(m)}
 else if(m=s.match(/\b(?:aujourd'hui|ce soir|ce matin|cet apres-midi)\b/)){date=today;cut(m)}
 else if(m=s.match(new RegExp('\\b(?:ce |le )?('+JOURS.join('|')+')(?: prochain)?\\b'))){const n=(JOURS.indexOf(m[1])-at(today).getDay()+7)%7||7;date=plus(today,n);cut(m)}
 const H='(\\d{1,2}) ?(?:h|:|heures?)(?: ?(\\d{2}))?',hm=(h,x)=>+h<24&&+(x||0)<60?p2(+h)+':'+(x||'00'):''
 if(start);
 else if(m=s.match(new RegExp('\\b(?:de )?'+H+' ?(?:a|-|–|jusqu\'a) ?'+H+'(?!\\d)'))){start=hm(m[1],m[2]);end=hm(m[3],m[4]);cut(m)}
 else if(m=s.match(new RegExp('\\b(?:a |vers |des )?'+H+'(?!\\d)'))){start=hm(m[1],m[2]);cut(m)}
 else if(m=s.match(/\ba midi\b/)){start='12:00';cut(m)}
 if(m=s.match(/\b(?:toute la journee|journee entiere)\b/)){all_day=!start;cut(m)}
 if(m=s.match(/^\s*(?:ajoute|ajouter|note|noter|mets|rajoute)\b(?:[- ]moi)?(?: (?:un |une )?(?:rendez-vous|rdv|evenement)(?: (?:chez|pour|avec)(?= ))?)?/)){const w=m[0];cut(m);if(/ (chez|avec)$/.test(w)){raw='Rendez-vous '+w.match(/(chez|avec)$/)[0]+raw.trimStart().replace(/^/,' ')}}
 const title=raw.replace(/[,.;!?]+/g,' ').replace(/\s+/g,' ').trim().replace(/\s(?:à|a|le|de|du|pour|et|dans l’agenda|dans l'agenda)$/i,'').replace(/^(?:le|à|pour)\s/i,'').replace(/^./,c=>c.toUpperCase())
 return{title,date,end_date,start,end,all_day}
}

const say=k=>at(k).toLocaleDateString('fr-CH',{weekday:'short',day:'numeric',month:'long'})
const when=c=>say(c.date)+(c.end_date?' → '+say(c.end_date):'')+' · '+(c.all_day?'journée entière':c.start+' – '+c.end)

const CSS=`
.ac{margin:0 0 12px;padding:8px;border-radius:26px;background:#1d2024;box-shadow:inset 0 1px 0 #ffffff0f}
.ac-row{display:flex;align-items:center;gap:8px}
.ac button{font:inherit;cursor:pointer;border:0;touch-action:manipulation}
.ac-mic,.ac-send{flex:none;display:grid;place-items:center;width:48px;height:48px;border-radius:18px;color:#f2f4f3;transition:transform .12s,background-color .2s}
.ac-mic{background:#06402B}.ac-send{background:#2c3035}
.ac-mic:active,.ac-send:active{transform:scale(.95)}
.ac-send:disabled{opacity:.45}
.ac svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.ac-mic.on{background:var(--clair,#f2f4f3);color:#0e1013;animation:acOn 1.6s ease-out infinite}
@keyframes acOn{from{box-shadow:0 0 0 0 #f2f4f373}to{box-shadow:0 0 0 12px #f2f4f300}}
.ac-row input{flex:1;min-width:0;height:48px;padding:0 14px;border:1px solid #2e3138;border-radius:18px;background:#0e1013;color:#f2f4f3;font:500 16px Figtree,system-ui,sans-serif}
.ac-row input::placeholder{color:#9499a1;opacity:1;font-size:15px}
.ac-log{display:grid;gap:8px;max-height:min(46vh,380px);overflow:auto;overscroll-behavior:contain;padding:4px 4px 12px}
.ac-log:empty{display:none}
.ac-b{max-width:88%;padding:9px 13px;border-radius:18px;font-size:15px;line-height:1.4;overflow-wrap:anywhere;animation:acIn .22s cubic-bezier(.2,.8,.2,1)}
@keyframes acIn{from{opacity:0;transform:translateY(6px)}}
.ac-b.u{justify-self:end;background:#06402B;color:#f2f4f3;border-bottom-right-radius:6px}
.ac-b.a{justify-self:start;background:#2a2d32;color:#f2f4f3;border-bottom-left-radius:6px}
.ac-p{padding:14px;border-radius:18px;background:#181a1e;border:1.5px dashed var(--clair,#f2f4f3);animation:acIn .22s cubic-bezier(.2,.8,.2,1)}
.ac-p.ok{border:1.5px solid #1f9d68}
.ac-p em{display:block;margin-bottom:4px;color:var(--clair,#f2f4f3);font-style:normal;font-size:13px;font-weight:600}
.ac-p.ok em{color:#5cc995}
.ac-p b{display:block;font-size:17px;font-weight:600}
.ac-p span{color:#c3c7cc;font-size:14.5px}
.ac-p .ac-act{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px}
.ac-act .go{grid-column:1/-1}
.ac-p button{min-height:44px;border-radius:14px;background:#2c3035;color:#f2f4f3;font-weight:600}
.ac-p button.go{background:#06402B}
.ac-p button:disabled{opacity:.5}
.ac-f{display:grid;grid-template-columns:1fr 1fr;gap:10px 8px}
.ac-f label{display:grid;gap:4px;min-width:0;color:#c3c7cc;font-size:13px}
.ac-f .w{grid-column:1/-1}
.ac-f input{width:100%;min-width:0;height:46px;padding:0 10px;border:1px solid #3a3e46;border-radius:14px;background:#0e1013;color:#f2f4f3;color-scheme:dark;font:500 16px Figtree,system-ui,sans-serif}
.ac-f input::-webkit-calendar-picker-indicator{display:none}
.ac-f .ac-day{display:flex;align-self:end;align-items:center;gap:8px;min-height:46px;font-size:14px;line-height:1.2;color:#f2f4f3}
.ac-f .ac-day input{flex:none;width:22px;height:22px;margin:0;accent-color:var(--ag-mark,#1f9d68)}
.ac-f [hidden]{display:none}
@media(prefers-reduced-motion:reduce){.ac *{animation:none!important;transition:none!important}}
`
const I=d=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+d+'</svg>'
const MIC=I('<path d="M9 5a3 3 0 0 1 6 0v5a3 3 0 0 1-6 0zM5 10a7 7 0 0 0 14 0M8 21h8M12 17v4"/>'),STOP=I('<rect x="7" y="7" width="10" height="10" rx="2" fill="currentColor"/>'),SEND=I('<path d="M12 19V5M6 11l6-6 6 6"/>')
const HINT='Dentiste lundi 10 h'

function mount(box,{client,onSaved,onSee}){
 const st=document.createElement('style');st.textContent=CSS;document.head.append(st)
 box.className='ac'
 box.innerHTML='<div class="ac-log" aria-live="polite"></div><div class="ac-row"><button type="button" class="ac-mic" aria-label="Dicter un événement" aria-pressed="false">'+MIC+'</button><input type="text" aria-label="Ajouter un événement" placeholder="'+HINT+'" autocomplete="off" enterkeyhint="send"><button type="button" class="ac-send" aria-label="Envoyer">'+SEND+'</button></div>'
 const log=box.querySelector('.ac-log'),mic=box.querySelector('.ac-mic'),input=box.querySelector('input'),send=box.querySelector('.ac-send')
 let chat=[],cards=[],busy=false,rec=null,half=null
 const down=()=>log.scrollTop=1e6
 const bub=(c,t)=>{const d=document.createElement('p');d.className='ac-b '+c;d.style.margin=0;d.textContent=t;log.append(d);down();return d}
 const btn=(t,c,f)=>{const b=document.createElement('button');b.type='button';b.textContent=t;b.className=c;b.onclick=f;return b}

 // Une carte = un événement. id = identifiant de la file : le même si on réessaie ou si on corrige, jamais de doublon.
 function card(c,id,saved){
  const d=document.createElement('div');d.className='ac-p'
  const k={ref:cards.length+1,c,id:id||Date.now()+'-'+Math.random().toString(36).slice(2,7),base:saved?c:null,el:d}
  cards.push(k);return k
 }
 const show=k=>{log.append(k.el);down()}
 const live=()=>cards.filter(k=>k.el.isConnected)
 function view(k,note){
  const e=document.createElement('em'),t=document.createElement('b'),w=document.createElement('span'),a=document.createElement('div')
  const done=k.base===k.c
  k.el.classList.toggle('ok',done);a.className='ac-act'
  e.textContent=note||(done?'Ajouté · en route vers Google Agenda':k.base?'Modifié · à confirmer':'Pas encore ajouté')
  t.textContent=k.c.title;w.textContent=when(k.c)
  const edit=btn('Modifier','',()=>form(k))
  if(done)a.append(btn('Voir le jour','',()=>onSee(k.c.date)),edit)
  else a.append(btn(note?'Réessayer':'Ajouter à l’agenda','go',ev=>save(k,ev.currentTarget)),btn('Annuler','',()=>{if(k.base){k.c=k.base;view(k)}else k.el.remove()}),edit)
  k.el.replaceChildren(e,t,w,a)
 }
 function form(k){
  const f=document.createElement('form'),c=k.c;f.className='ac-f';f.noValidate=true
  f.innerHTML='<label class="w">Titre<input name="title" type="text" maxlength="120" autocomplete="off"></label><label>Jour<input name="date" type="date"></label><label class="ac-day"><input name="all" type="checkbox">Journée entière</label><label data-h>Début<input name="start" type="time"></label><label data-h>Fin<input name="end" type="time"></label><label class="w" data-j>Dernier jour<input name="last" type="date"></label>'
  const v=f.elements,e=document.createElement('em'),a=document.createElement('div'),ok=btn('Enregistrer','go',null);ok.type='submit'
  e.className='w';e.textContent='Modifier l’événement';e.setAttribute('role','status');f.prepend(e)
  v.title.value=c.title;v.date.value=c.date;v.all.checked=c.all_day;v.start.value=c.start||'09:00';v.end.value=c.end||'10:00';v.last.value=c.end_date||c.date
  const sync=()=>{f.querySelectorAll('[data-h]').forEach(x=>x.hidden=v.all.checked);f.querySelector('[data-j]').hidden=!v.all.checked}
  v.all.onchange=sync;sync()
  let day=v.date.value
  v.date.onchange=()=>{if(isDay(v.date.value)){if(isDay(day)&&isDay(v.last.value))v.last.value=plus(v.last.value,Math.round((at(v.date.value)-at(day))/864e5));day=v.date.value}}
  let from=v.start.value
  v.start.onchange=()=>{const m=merge({title:'x',date:'2026-01-01',start:from,end:v.end.value},{start:v.start.value});if(m&&v.start.value){v.end.value=m.end;from=v.start.value}}
  a.className='ac-act w';a.style.marginTop=0;const no=btn('Retour','',()=>view(k));ok.style.gridColumn='auto'
  a.append(no,ok);f.append(a)
  f.onsubmit=ev=>{ev.preventDefault()
   const all=v.all.checked
   if(!all&&!v.start.value){e.textContent='Il manque l’heure de début.';return}
   const n=check({title:v.title.value,date:v.date.value,end_date:all?v.last.value:c.all_day?'':c.end_date,start:all?'':v.start.value,end:all?'':v.end.value})
   if(!n){e.textContent='Il manque le titre ou le jour.';return}
   k.c=n;save(k,ok)
  }
  k.el.classList.remove('ok');k.el.replaceChildren(f);down();k.el.scrollIntoView({block:'nearest'})
 }
 async function save(k,b){
  k.el.querySelectorAll('button').forEach(x=>x.disabled=true);b.textContent='Envoi…'
  const c=k.c
  try{
   const now=Date.now(),row={app:'household',coll:'agenda_queue',id:k.id,updated_at:new Date(now).toISOString(),data:{action:'add',event_id:null,...c,status:'pending',at:now,src:'agenda'}},docs=(await client()).from('docs')
   // Déjà envoyé : on ne corrige que s'il attend encore, sinon Google l'aurait en double.
   const r=k.base?await docs.update({data:row.data,updated_at:row.updated_at}).eq('app',row.app).eq('coll',row.coll).eq('id',row.id).in('data->>status',['pending','error']).select('id'):await docs.upsert(row)
   if(r.error)throw r.error
   if(k.base&&!r.data?.length){k.c=k.base;view(k);k.el.querySelector('em').textContent='Déjà dans Google Agenda : modifie-le là-bas.';return}
   k.base=k.c=c;view(k);onSaved(row)
  }catch{view(k,'Envoi impossible. Vérifie ta connexion.')}
 }
 function propose(c){const k=card(c);view(k);show(k)}
 function change(k,n){const c=merge(k.c,n);if(!c)return false;k.c=c;view(k);show(k);return true}
 const CHECK='Vérifie, puis touche Ajouter.',CHANGED='C’est changé. Vérifie, puis touche Ajouter.'

 // Sans Claude : la lecture simple, avec une question s'il manque la date ou le titre.
 function local(q){
  const n=read(q),k=live().at(-1),fix=FIX.test(plain(q)),some=n.date||n.start||n.all_day
  if(k&&!half&&(fix||(k.base!==k.c&&some&&!n.title)))return some&&change(k,{...n,title:''})?CHANGED:'Que faut-il changer ? Dis l’heure ou le jour, ou touche Modifier.'
  const c=half?{...half,...Object.fromEntries(Object.entries(n).filter(([k,v])=>v&&!(k==='title'&&half.title)))}:n,ok=check(c)
  if(ok){half=null;propose(ok);return CHECK}
  half=c;return c.date?'Quel est le titre ?':'Pour quel jour ?'
 }
 async function ask(){
  const q=input.value.trim();if(!q||busy||rec)return
  input.value='';busy=true;send.disabled=true;bub('u',q)
  const out=bub('a','Je lis…')
  let said=''
  try{
   const body={message:q,today:ymd(new Date()),history:chat.slice(-12),cards:live().slice(-5).map(k=>({ref:k.ref,...k.c}))}
   const r=await Promise.race([(await client()).functions.invoke('agenda-ask',{body}),new Promise((_,no)=>setTimeout(()=>no(Error('délai')),15000))])
   if(r.error)throw r.error
   const todo=(r.data?.actions||[]).map(({name,input:i})=>{
    if(name==='add_event'){const c=check(i);return c&&(()=>propose(c))}
    const k=name==='update_event'&&live().find(k=>k.ref===i.ref);return k&&merge(k.c,i)&&(()=>change(k,i))
   })
   if(todo.some(f=>!f)||(!todo.length&&!r.data?.text))throw Error('incomplet')
   half=null;todo.forEach(f=>f())
   said=todo.length?(r.data.actions.some(a=>a.name==='update_event')?CHANGED:CHECK):r.data.text
  }catch{said=local(q)}
  finally{out.textContent=said;chat.push({who:'user',text:q},{who:'assistant',text:said});busy=false;send.disabled=false;down()}
 }
 function talk(){
  if(rec)return rec.stop()
  if(busy)return
  const R=window.SpeechRecognition||window.webkitSpeechRecognition
  if(!R){bub('a','Micro indisponible ici. Ouvre la page dans Chrome, ou écris ton événement.');input.focus();return}
  let said='',bad=''
  rec=new R();rec.lang='fr-CH';rec.interimResults=true
  const on=v=>{mic.classList.toggle('on',v);mic.setAttribute('aria-pressed',v);mic.setAttribute('aria-label',v?'Arrêter':'Dicter un événement');mic.innerHTML=v?STOP:MIC;input.placeholder=v?'J’écoute…':HINT}
  rec.onresult=e=>{said='';for(const r of e.results)said+=r[0].transcript;input.value=said.trim()}
  rec.onerror=e=>{bad=e.error}
  rec.onend=()=>{rec=null;on(false);if(bad==='not-allowed'||bad==='service-not-allowed')bub('a','Le micro est bloqué. Autorise-le dans Chrome, puis réessaie.');else if(input.value.trim())ask();else if(bad!=='aborted')bub('a','Je n’ai rien entendu. Réessaie.')}
  try{input.value='';rec.start();on(true)}catch{rec=null;on(false)}
 }
 mic.onclick=talk;send.onclick=()=>rec?rec.stop():ask()
 input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();ask()}}
 // « Modifier » depuis la liste du jour (événement encore en route vers Google).
 return{edit(row){let k=live().find(k=>k.id===row.id);if(!k)k=card(check(row.data),row.id,true);show(k);form(k);box.scrollIntoView({behavior:'smooth',block:'center'})},
  drop(id){live().filter(k=>k.id===id).forEach(k=>k.el.remove())}}
}
window.AgendaChat={mount,read,check,merge}
})()
