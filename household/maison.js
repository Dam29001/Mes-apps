window.initMaison=function({db,linen,save,today}){
 const $=id=>document.getElementById(id), root=$('maisonBody')
 root.innerHTML=`
 <style>
 #maisonBody{font-size:16px;line-height:1.4;padding-bottom:30px}
 #maisonBody h2{font-size:19px;margin:0;color:inherit;letter-spacing:-.03em}
 #maisonBody .group{margin:18px 0 6px}
 #maisonBody .line,#maisonBody .group{display:flex;align-items:center;gap:8px;justify-content:space-between}
 #maisonBody .line{border-bottom:1px solid #ffffff20;padding:10px 0}
 #maisonBody small,#drumInfo{display:block;color:#b9bcc1;font-size:14px}
 #maisonBody button,#maisonBody input,#maisonBody textarea{font:inherit;color:inherit;min-height:44px;border:1px solid #ffffff21;background:#ffffff0a;border-radius:12px;padding:8px 12px}
 #maisonBody button{min-width:44px;cursor:pointer;font-weight:600}
 #maisonBody button:disabled{opacity:.45}
 #maisonBody .item{border:none;text-align:left;flex:1;padding:0;background:none;overflow-wrap:anywhere}
 #maisonBody .hot,#maisonBody .action,#drumInfo.hot{color:#ffb283}
 #maisonBody .action{background:#e4894620;border-color:#e4894640}
 #maisonBody form{display:grid;gap:10px;margin:10px 0}
 #maisonBody [hidden]{display:none!important}
 #maisonBody input,#maisonBody textarea{display:block;width:100%;margin-top:4px}
 #maisonBody label{min-width:0;flex:1;font-size:14px;color:#ddd}
 #maisonBody .pair{display:flex;gap:8px}
 #maisonBody .pair button{flex:1}
 #maisonBody output{font-weight:700;min-width:24px;text-align:center}
 #maisonBody .meter{display:flex;gap:3px;margin:12px 0}
 #maisonBody .meter i{height:7px;flex:1;border-radius:2px;background:#ffffff24}
 #maisonBody .meter i.on{background:#efa273}
 #maisonBody summary{cursor:pointer;padding:14px 0;min-height:48px}
 #maisonBody details{border-bottom:1px solid #ffffff20}
 #drumInfo{margin:0 0 10px}
 </style>
 <div class="group"><h2>Stock ménager</h2><button id="newStock" class="action" disabled>+ Ajouter</button></div>
 <div id="stockList">Chargement…</div>
 <form id="stockEdit" hidden>
 <label>Produit<input name="product" maxlength="60" required pattern=".*\\S.*"></label>
 <label>Unité<input name="unit" maxlength="24" placeholder="flacons, pastilles…" required></label>
 <div class="pair"><label>Quantité<input name="qty" type="number" min="0" max="99999" required></label><label>Alerte à partir de<input name="low" type="number" min="0" max="99999" required></label></div>
 <div class="pair"><button type="button" id="cancelStock">Annuler</button><button class="action">Enregistrer</button></div>
 <button type="button" id="archiveStock">Retirer du stock</button></form>
 <p id="stockMsg" class="hot" role="status"></p>
 <div class="group"><h2>Entretien</h2></div>
 <div class="line"><div><strong>Lave-linge</strong><small id="careDate"></small></div><b id="careCount"></b></div>
 <div class="meter" id="careMeter"></div>
 <small id="careLast"></small>
 <button style="margin-top:10px;width:100%" id="careDone" disabled>Nettoyage fait</button>
 <div class="group"><h2>Machine à café</h2><small>Barista</small></div>
 <div id="guides"></div>`
 const f=$('stockEdit'),list=$('stockList'),msg=$('stockMsg')
 let rows=[], editing=null, writing=false, version=0
 const stock=()=>db().from('docs')
 const scope=q=>q.eq('app','household').eq('coll','maison_stock')
 function edit(row){
  editing=row
  const d=row?.data||{product:'',unit:'',qty:1,low:1}
  for(const k of ['product','unit','qty','low'])f.elements[k].value=d[k]
  $('archiveStock').hidden=!row
  f.hidden=false;f.elements.product.focus()
 }
 $('newStock').onclick=()=>edit(null)
 $('cancelStock').onclick=()=>{f.hidden=true}
 function draw(){
  list.replaceChildren()
  const active=rows.filter(r=>!r.data.archived)
  if(!active.length)list.textContent='Ajoute ton premier produit.'
  for(const row of active){
   const d=row.data, el=document.createElement('div')
   el.className='line'
   el.innerHTML='<button class="item"><span></span><small></small></button><button>−</button><output></output><button>+</button>'
   const [title,minus,plus]=el.querySelectorAll('button')
   title.firstChild.textContent=d.product
   title.lastChild.textContent=d.qty+' '+d.unit+(d.qty<=d.low?' · À racheter':'')
   title.lastChild.classList.toggle('hot',d.qty<=d.low)
   title.onclick=()=>edit(row)
   el.querySelector('output').textContent=d.qty
   for(const [b,n] of [[minus,-1],[plus,1]]){
    b.disabled=d.qty+n<0||d.qty+n>99999
    b.setAttribute('aria-label',(n>0?'Ajouter':'Retirer')+' une unité de '+d.product)
    b.onclick=()=>write(row,{...d,qty:d.qty+n})
   }
   list.append(el)
  }
 }
 async function refresh(){
  if(!db()||writing)return
  const ticket=++version
  try{
   const r=await scope(stock().select('id,data,updated_at')).order('id')
   if(ticket!==version)return
   if(r.error)throw r.error
   rows=r.data;draw();$('newStock').disabled=false
   if(msg.textContent.startsWith('Lecture'))msg.textContent=''
  }catch{if(ticket===version)msg.textContent='Lecture du stock impossible. Actualise la page.'}
 }
 async function write(row,data,close=false){
  if(writing)return
  writing=true;version++;list.inert=f.inert=true;msg.textContent='Enregistrement…'
  try{
   const patch={data,updated_at:new Date().toISOString()}
   const q=row?scope(stock().update(patch)).eq('id',row.id).eq('updated_at',row.updated_at):stock().insert({...patch,app:'household',coll:'maison_stock',id:crypto.randomUUID()})
   const r=await q.select('id,data,updated_at')
   if(r.error)throw r.error
   if(!r.data.length){msg.textContent='Stock modifié ailleurs. Vérifie la quantité et réessaie.';if(close)f.hidden=true;return}
   rows=row?rows.map(x=>x.id===row.id?r.data[0]:x):rows.concat(r.data)
   draw();msg.textContent='';if(close)f.hidden=true
  }catch{msg.textContent='Enregistrement non confirmé. Vérifie le stock avant de réessayer.'}
  finally{writing=false;list.inert=f.inert=false;refresh()}
 }
 f.onsubmit=e=>{
  e.preventDefault()
  const d=Object.fromEntries(new FormData(f))
  d.product=d.product.trim();d.unit=d.unit.trim()
  if(!d.product||!d.unit){msg.textContent='Indique un produit et une unité.';return}
  write(editing,{...d,qty:+d.qty,low:+d.low},true)
 }
 $('archiveStock').onclick=()=>{if(editing&&confirm('Retirer ce produit du stock familial ?'))write(editing,{...editing.data,archived:true},true)}
 const washes=d=>Object.values(d.washLog||{}).flat().map(w=>w.id)
 const date=s=>new Date(s).toLocaleDateString('fr-CH',{day:'numeric',month:'long',timeZone:'UTC'})
 function care(){
  const d=linen()
  if(!d)return
  const count=washes(d).filter(id=>!d.cleaned?.ids?.includes(id)).length
  const from=d.cleaned?.day||d.trackingSince
  const due=Date.parse(from)+30*86400000
  const alert=count>=30||Date.parse(today())>=due
  const label=alert?'Tambour à nettoyer':!from?'Date à renseigner':(d.cleaned?'Échéance':'Estimation')+' · '+date(due)
  $('drumInfo').textContent=label+' · '+count+'/30 lavages'
  $('drumInfo').classList.toggle('hot',alert)
  $('careDate').textContent=label;$('careCount').textContent=count+'/30'
  $('careMeter').innerHTML=Array.from({length:30},(_,i)=>'<i class="'+(i<count?'on':'')+'"></i>').join('')
  $('careLast').textContent=(d.cleaned?'Dernier nettoyage le '+date(from):'Dernier nettoyage non confirmé')+'. Rappel après 30 jours ou 30 lavages.'
  $('careDone').disabled=false
 }
 $('careDone').onclick=()=>{
  const d=linen()
  if(!d||!confirm('Confirmer le nettoyage du tambour aujourd’hui et remettre le compteur à zéro ?'))return
  d.cleaned={day:today(),ids:washes(d)};save()
 }
 for(const title of ['Clean Me','Détartrage']){
  const details=document.createElement('details')
  details.innerHTML='<summary></summary><small style="padding-bottom:14px"></small>'
  details.firstChild.textContent=title
  details.lastChild.textContent='Guide en attente de la référence exacte de la Barista et du produit utilisé.'
  $('guides').append(details)
 }
 setInterval(()=>{if(!document.hidden&&!$('maison').hidden){care();refresh()}},30000)
 return {refresh,care}
}
