// Jauges de consommation : Dashboard famille uniquement. Relevés importés localement.
;(()=>{
 const KEY='mes-apps:family-ai-usage:v1', NAMES=['Claude','Grok','ChatGPT','Gemini'];
 const MAX_AGE=24*60*60*1000;
 const timestamp=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}T/.test(v)&&Number.isFinite(Date.parse(v))?Date.parse(v):NaN;
 function validate(v,provider,now=Date.now()){
  if(!v||v.provider!==provider||!NAMES.includes(provider))throw Error('Fournisseur incorrect.');
  if(v.used_pct!==null&&(!Number.isFinite(v.used_pct)||v.used_pct<0||v.used_pct>100))throw Error('Consommation attendue : 0 à 100 ou null.');
  const at=timestamp(v.observed_at);
  if(!Number.isFinite(at)||at>now+5*60e3)throw Error('Date du relevé invalide.');
  if(v.reset_at!==null&&(!Number.isFinite(timestamp(v.reset_at))||timestamp(v.reset_at)<at))throw Error('Date de renouvellement invalide.');
  if(typeof v.period!=='string'||!v.period.trim()||v.period.length>100)throw Error('Période manquante ou trop longue.');
  return {provider,used_pct:v.used_pct,period:v.period.trim(),observed_at:v.observed_at,reset_at:v.reset_at};
 }
 function current(v,now=Date.now()){
  return !!v&&v.used_pct!==null&&now-timestamp(v.observed_at)<MAX_AGE&&(v.reset_at===null||now<timestamp(v.reset_at));
 }
 const tint=v=>v<70?'#98b4a0':v<90?'#d8a363':'#e08a7a';
 if(typeof module==='object'&&module.exports){module.exports={validate,current,tint};return}
 const bar=document.querySelector('#dashboardEdit .upd-inline');
 if(!bar)return;
 let state={};
 try{const saved=JSON.parse(localStorage.getItem(KEY)||'{}');for(const n of NAMES)if(saved[n])try{state[n]=validate(saved[n],n)}catch{}}catch{}
 const style=document.createElement('style');style.textContent=`
#dashboardEdit .ai.usage-ring{position:relative;isolation:isolate}
#dashboardEdit .ai.usage-ring::before{content:"";position:absolute;inset:2px;box-sizing:border-box;aspect-ratio:1;width:min(calc(100% - 4px),34px);height:auto;margin:auto;border-radius:50%;background:conic-gradient(from 0deg,var(--quota-color,#41454a) 0deg var(--quota-angle,0deg),#41454a var(--quota-angle,0deg) 360deg);-webkit-mask:radial-gradient(farthest-side,transparent calc(100% - 2px),#000 calc(100% - 1.5px));mask:radial-gradient(farthest-side,transparent calc(100% - 2px),#000 calc(100% - 1.5px));pointer-events:none}
#dashboardEdit .ai.usage-ring img{position:relative;width:19px;height:19px;z-index:1}
#aiUsageDialog{background:#181a1e;color:#f2f4f3;border:1px solid #2e3138;border-radius:22px;width:min(380px,calc(100% - 32px));padding:20px;box-sizing:border-box;font:14px/1.5 Figtree,system-ui,sans-serif}
#aiUsageDialog::backdrop{background:#0009}
#aiUsageDialog h2{margin:0 0 8px;font-size:20px}
#aiUsageDialog p{color:#9499a1;margin:8px 0}
#aiUsageDialog textarea{display:block;width:100%;box-sizing:border-box;background:#242428;color:#f2f4f3;border:1px solid #41454a;border-radius:12px;padding:12px;margin:6px 0 12px;font:12px/1.4 monospace}
#aiUsageDialog .actions{display:flex;flex-wrap:wrap;gap:8px}
#aiUsageDialog button{min-height:44px;background:#242428;color:#f2f4f3;border:1px solid #41454a;border-radius:14px;padding:0 12px;font:inherit;cursor:pointer}
#aiUsageDialog .primary{background:#06402b;border-color:#06402b}
#aiUsageDialog [role=status]{min-height:1.5em;color:#e08a7a}
`;document.head.append(style);
 const dlg=document.createElement('dialog');dlg.id='aiUsageDialog';
 dlg.setAttribute('aria-labelledby','aiUsageTitle');
 dlg.innerHTML='<h2 id="aiUsageTitle"></h2><p id="aiUsageSummary"></p><label for="aiUsageData">Colle le relevé JSON fourni par ton IA</label><textarea id="aiUsageData" rows="5" spellcheck="false"></textarea><div class="actions"><button type="button" class="primary" data-save>Enregistrer</button><button type="button" data-copy>Copier le prompt</button><button type="button" data-edit>Modifier cette page</button><button type="button" data-close>Fermer</button></div><p role="status"></p><p>Relevé manuel, conservé dans ce navigateur. Gris si inconnu ou expiré.</p>';
 document.body.append(dlg);
 const q=s=>dlg.querySelector(s), field=q('textarea'), status=q('[role=status]');
 let active,original,anchor;
 function refresh(){
  for(const b of bar.querySelectorAll('.ai')){
   const n=b.dataset.ai,v=state[n],ok=current(v);
   b.classList.add('usage-ring');b.style.setProperty('--quota-angle',ok?v.used_pct*3.6+'deg':'0deg');b.style.setProperty('--quota-color',ok?tint(v.used_pct):'#41454a');
   const label=n+' · '+(ok?'consommation '+v.used_pct+' % · '+v.period+' · relevé manuel':'consommation inconnue ou expirée');
   b.setAttribute('aria-label',label);b.title=label;
  }
 }
 const prompt=n=>'Pour '+n+', lis uniquement les chiffres officiels de consommation de mon abonnement (ou la capture fournie). Ne déduis aucun chiffre à partir de la conversation ou de l’API payante. Si plusieurs quotas sont visibles, sélectionne celui dont le pourcentage consommé est le plus élevé et indique sa période. Si seul le reste est fourni, calcule 100 moins le reste. Si inconnu, mets used_pct à null. Réponds uniquement en JSON strict sans Markdown : {"provider":"'+n+'","used_pct":null,"period":"inconnue","observed_at":"DATE ISO 8601 réelle du relevé","reset_at":null}. Si la date officielle de renouvellement est connue, utilise une date ISO 8601 avec fuseau pour reset_at. N’invente aucune valeur.';
 function summary(){
  const v=state[active];
  q('h2').textContent=active;
  q('#aiUsageSummary').textContent=current(v)?v.used_pct+' % consommés · '+v.period+' · relevé du '+new Date(v.observed_at).toLocaleString('fr-CH')+(v.reset_at?' · renouvellement '+new Date(v.reset_at).toLocaleString('fr-CH'):''):'Consommation inconnue ou relevé expiré.';
 }
 for(const b of bar.querySelectorAll('.ai')){
  const old=b.onclick;
  b.onclick=e=>{active=b.dataset.ai;original=old;anchor=b;field.value='';status.textContent='';summary();dlg.showModal()};
 }
 q('[data-save]').onclick=()=>{try{
  const v=validate(JSON.parse(field.value),active);const next={...state,[active]:v};
  localStorage.setItem(KEY,JSON.stringify(next));state=next;refresh();summary();status.textContent='Relevé enregistré.';
 }catch(e){status.textContent=e.message||'Impossible de sauvegarder.'}};
 q('[data-copy]').onclick=async()=>{try{await navigator.clipboard.writeText(prompt(active));status.textContent='Prompt copié.'}catch{field.value=prompt(active);field.select();status.textContent='Copie le texte manuellement.'}};
 q('[data-edit]').onclick=e=>{dlg.close();original?.call(anchor,e)};
 q('[data-close]').onclick=()=>dlg.close();
 refresh();addEventListener('focus',refresh);addEventListener('storage',e=>{if(e.key!==KEY)return;try{const next=JSON.parse(e.newValue||'{}');state={};for(const n of NAMES)if(next[n])try{state[n]=validate(next[n],n)}catch{}refresh()}catch{}});setInterval(refresh,60000);
})();
