// Carnet voiture · page Cockpit (accueil, mois en cours, prévisions, rapports)
// Chargé avant le script principal de index.html : ces fonctions utilisent
// ses variables (S, $, esc…) au moment où elles sont appelées.

function monthKeys(c) {
  const now = today().slice(0,7);
  const first = Object.keys(c.months).filter(m => /^(19|20)\d{2}-(0[1-9]|1[0-2])$/.test(m) && m <= now).sort()[0] || now;
  const months = [now];
  for (let m=prevYm(now); m>=first; m=prevYm(m)) months.push(m);
  return months;
}

function report(c) {
  const months = monthKeys(c);
  if (selectedMonth && !months.includes(selectedMonth)) selectedMonth = months[0];
  return periodReport(c,selectedMonth,months);
}

function periodReport(c,month,months) {
  const end=today(), closedMonth = month && month < end.slice(0,7);
  const start = month ? month+'-01' : addDays(end,1-periodDays);
  const until = closedMonth ? monthEnd(month) : end;
  const tickets = c.rows.filter(r => r.date >= start && r.date <= until).reverse();
  const paid = tickets.reduce((a,r)=>a+r.chf,0);
  let kmQ=0, kmV=0, costQ=0, costV=0, previous=null, litres=0, measured=0, fuel=0;
  c.rows.forEach((r,i) => {
    if (r.date > until) return;
    litres += r.litres;
    if (r.complet === false) return;
    if (r.date >= start && previous !== null && r.odo > previous) {
      measured += r.odo-previous;
      fuel += litres;
    }
    previous = r.odo;
    litres = 0;
  });
  for(const [date,item] of c.daily){
    if(date<start || date>until)continue;
    kmQ+=item.kmQ;kmV+=item.kmV;costQ+=item.costQ;costV+=item.costV;
  }
  kmQ=Number(kmQ.toFixed(6));kmV=Number(kmV.toFixed(6));
  return {start,until,months,tickets,paid,kmQ,kmV,costQ,costV,distance:kmQ+kmV,cost:costQ+costV,average:measured ? 100*fuel/measured : null};
}

function periodBar(r) {
  const idx = r.months.indexOf(selectedMonth);
  const step = (dir,label) => {
    const m = r.months[idx+dir];
    return `<button class="icon-btn" data-step="${dir}" aria-label="${label}" ${m?'':'disabled'}>${icon("chev")}</button>`;
  };
  return `<div class="period" role="group" aria-label="Période">
   ${[7,30,60].map(n=>`<button data-period="${n}" aria-pressed="${!selectedMonth && periodDays===n}">${n} jours</button>`).join('')}
   <button data-archive aria-haspopup="dialog" aria-label="Historique mensuel" aria-pressed="${!!selectedMonth}">Mois ${icon('chev','ic s')}</button>
  </div>
  <div class="timeframe" aria-live="polite">${selectedMonth
    ? step(1,'Mois précédent')+`<button data-archive>${monthLabel(selectedMonth)}</button>`+step(-1,'Mois suivant')
    : `<span>${ddmmyy(r.start)} – ${ddmmyy(r.until)}</span><button data-archive>Historique mensuel</button>`}</div>`;
}

function showMonths() {
  const c=calc(), months=monthKeys(c);
  $('forecastCard').innerHTML=forecastPanel(c,periodReport(c,months[0],months));
  const counts = new Map();
  for (const r of c.rows) {
    const m=r.date.slice(0,7);
    counts.set(m,(counts.get(m)||0)+1);
  }
  $('monthRows').innerHTML=months.map((m,i)=>{
    const o=c.months[m], n=counts.get(m)||0;
    const measured=o && o.kmQ+o.kmV>0;
    return `<button class="month-row" data-month="${m}" aria-pressed="${m===selectedMonth}">
      <span><b>${monthLabel(m)}</b>${i===0?'<small>En cours</small>':''}</span><strong>${measured?km(o.kmQ+o.kmV):'—'}</strong>
      ${measured?distanceBar(o):''}
      <span class="month-costs"><small>${measured?'Essence · '+chf(o.costQ+o.costV):'Aucun trajet mesuré'}</small><small>${n?n+' ticket'+(n>1?'s':'')+' · '+chf(o.paid):'Aucun ticket'}</small></span>
    </button>`;
  }).join('');
  if (!$('monthsDialog').open) $('monthsDialog').showModal();
  $('monthsDialog').scrollTop=0;
}

function updatePeriod(focus) {
  allTickets=false;
  renderReports();
  const panel=$("v-"+S.view);
  (panel.querySelector(focus+":not(:disabled)") || panel.querySelector(".period [aria-pressed=true]"))?.focus({preventScroll:true});
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    panel.querySelector('.report-body,.focus-report,.meters')?.animate([{opacity:.63,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:240,easing:'ease-out'});
  }
}

function distanceBar(r,withTotal) {
  const total=r.kmQ+r.kmV, q=Math.round(r.kmQ);
  const pct=total>0 ? 100*r.kmQ/total : 0;
  return `<span class="distances"><span class="month-track" aria-hidden="true"><i style="width:${pct}%"></i><i style="width:${total?100-pct:0}%"></i></span>
    <span class="mileage"><span>Quotidien <b>${km(q)}</b></span><span>Voyages <b>${km(Math.round(total)-q)}</b></span>${withTotal?`<span class="tot">Total <b>${km(Math.round(total))}</b></span>`:''}</span></span>`;
}

function fuelLine(r) {
  const n=r.tickets.length, litres=r.tickets.reduce((s,x)=>s+x.litres,0);
  return `<span class="fuel-line">${n} plein${n>1?'s':''} · ${fmtN(litres,1)} L · ${chf(r.paid)} payés${r.average!=null?' · '+fmtN(r.average,1)+' L/100 km':''}</span>`;
}

function remainingDaily(c,base,start,end) {
  // Ne pas projeter une seconde fois une journée déjà saisie au compteur B.
  const rest=estimateRange(base,start,end);
  const known=new Set(c.pending.filter(x=>x.cat==="q" && x.date>=start && x.date<=end).map(x=>x.date));
  for(const day of known){
    const planned=estimateRange(base,day,day);
    rest.km=Math.max(0,rest.km-planned.km);
    rest.chf=Math.max(0,rest.chf-planned.chf);
  }
  return rest;
}

function forecastPanel(c,cur) {
  const ym=cur.start.slice(0,7), nx=nextYm(ym), base=estimateBase(c);
  const cap='<div class="month-cap"><b>Prévisions</b><small>Quotidien · hors voyages</small></div>';
  if(!S.loaded.fills)return cap+'<p class="note">Chargement…</p>';
  if(!base || !c.totalKm) return cap+'<p class="note">Deux relevés du compteur sont nécessaires pour estimer les trajets.</p>';
  const start=c.last.date<cur.start ? cur.start : addDays(c.last.date,1);
  const remaining=remainingDaily(c,base,start,monthEnd(ym)), next=estimateMonth(base,nx);
  const tank=num(S.veh.tipo?.reservoir) || 50;
  const line=(label,d,cost)=>{
    const litres=base.conso ? d*base.conso/100 : null;
    return `<div class="projection"><span>${label}</span><b>${km(d)}</b><b>${base.coutKm?chf(cost):'—'}</b>
      ${litres!=null?`<small>${fmtN(litres,1)} L · équiv. ${fmtN(litres/tank,2)} plein${litres/tank>=2?'s':''}</small>`:''}</div>`;
  };
  return cap+line('Fin '+monthLabel(ym).split(' ')[0],cur.kmQ+remaining.km,cur.costQ+remaining.chf)
    +line(monthLabel(nx),next.km,next.chf)
    +`<details class="how"><summary>${base.prix?`Plein de ${fmtN(tank)} L ≈ ${chf(tank*base.prix)} · ${fmtN(base.prix,3)} CHF/L`:'Comment estimer le plein ?'}</summary>
    Le premier total inclut le quotidien relevé et les trajets estimés jusqu’au ${ddmm(monthEnd(ym))}. Le mois suivant tient compte des jours de travail, des congés, des piquets et de la moyenne des autres trajets quotidiens.
    ${base.conso?'Consommation moyenne de '+fmtN(base.conso,2)+' L/100 km.':'Deux pleins complets sont nécessaires pour estimer les litres.'}
    ${base.prix?'Prix défini dans les réglages ou dernier prix payé en CHF.':'Le coût par km sert de référence en attendant un prix au litre en CHF.'}
    ${num(S.veh.tipo?.reservoir)?'':'Réservoir de 50 L par défaut.'} Les pleins indiquent un volume équivalent, sans déduire le carburant restant.</details>`;
}

function homeSummary(c,r) {
  const now=today().slice(0,7), current=selectedMonth===now;
  const cur=current?r:periodReport(c,now,r.months), prev=periodReport(c,prevYm(now),r.months);
  const ready=!!S.loaded.fills;
  function summary(x,main) {
    const title=monthLabel(x.start.slice(0,7)).replace(/^./,s=>s.toUpperCase());
    const label=main?'Depuis le 1er': 'Tous les mois';
    return `<button class="${main?'month-main':'month-previous'}" data-archive aria-haspopup="dialog">
      <span class="month-cap"><b>${title}</b><small>${label} ${icon('chev','ic s')}</small></span>
      ${ready && x.distance>0?`
      ${main?'<span class="pair pair-labels"><span>Distance estimée</span><span>Essence des trajets</span></span>':''}
      <span class="pair"><span>${fmtN(x.distance)} <em>km</em></span><span>${fmtN(x.cost,2)} <em>CHF</em></span></span>
      ${distanceBar(x)}`:`<span class="no-reading">${!ready?'Chargement…':!c.rows.length && !c.pending.length?'Ajoute un premier plein':'Aucune distance mesurée'}</span>`}
      ${ready && (x.distance || x.tickets.length)?fuelLine(x):''}
      ${main && c.last?`<span class="reading-date">Dernier plein le ${ddmm(c.last.date)}${c.pending.length?" · trajets suivants inclus":""}</span>`:''}
    </button>`;
  }
  return `<div class="month-summary">${summary(cur,true)}${summary(prev,false)}</div>
  <section class="forecast">${forecastPanel(c,cur)}</section>
  <div class="period home-filters" role="group" aria-label="Période">
    <button data-current aria-pressed="${current}">Ce mois</button>
    ${[7,30,60].map(n=>`<button data-period="${n}" aria-pressed="${!selectedMonth && periodDays===n}">${n} jours</button>`).join('')}
  </div>
  ${current?'':`<div class="focus-report" aria-live="polite"><div class="month-cap"><b>${selectedMonth?monthLabel(selectedMonth):ddmm(r.start)+' – '+ddmm(r.until)}</b><small>${km(r.distance)} · ${chf(r.cost)}</small></div>
    ${r.distance?distanceBar(r):'<span class="no-reading">Aucune distance mesurée</span>'}${fuelLine(r)}</div>`}`;
}

function monthEndForecast(c,cur) {
  const base=estimateBase(c);
  if(!S.loaded.fills || !base || !c.totalKm || !c.last) return null;
  const ym=cur.start.slice(0,7), start=c.last.date<cur.start ? cur.start : addDays(c.last.date,1);
  const rest=remainingDaily(c,base,start,monthEnd(ym)), all=estimateMonth(base,ym);
  return {label:'Fin '+monthLabel(ym).split(' ')[0], km:cur.kmQ+rest.km, chf:base.coutKm ? cur.costQ+rest.chf : null, piquets:all.piquets};
}

function monthStrip(r) {
  const now=today().slice(0,7), nx=nextYm(now), y=now.slice(0,4);
  const name=m=>{ const l=monthLabel(m); return (m.slice(0,4)===y ? l.split(' ')[0] : l).replace(/^./,x=>x.toUpperCase()); };
  return `<div class="months-strip" role="group" aria-label="Mois">
    <button data-next aria-pressed="${showNext}">${name(nx)} <small>prévu</small></button>
    ${r.months.slice(0,12).map(m=>`<button data-month="${m}" aria-pressed="${!showNext && selectedMonth===m}">${name(m)}</button>`).join('')}
  </div>`;
}

function renderCockpit(c,t,odo,r) {
  const now=today().slice(0,7), current=selectedMonth===now, ready=!!S.loaded.fills;
  const cur=current ? r : periodReport(c,now,r.months);
  const fc=monthEndForecast(c,cur), si=serviceInfo(t,odo), last=c.rows.length ? c.rows[c.rows.length-1] : null;
  const kpi=(go,val,unit,lbl)=>`<button data-goto="${go}"><b>${val}</b><small>${unit}</small><span>${lbl}</span></button>`;
  const base=estimateBase(c), nx=nextYm(now);
  let hero;
  if (showNext) {
    const n=base ? estimateMonth(base,nx) : null;
    hero = `<div class="month-main hero">
      <span class="hero-cap">${esc(monthLabel(nx).replace(/^./,x=>x.toUpperCase()))} · prévision quotidien</span>
      ${n ? `<span class="hero-km"><small>≈</small>${fmtN(n.km)}<em>km</em></span>
      <span class="hero-chf">≈ ${chf(n.chf)} d’essence</span>
      <span class="split3"><span>Travail <b>${km(n.travail-n.piqKm)}</b><small>${n.jours} jours</small></span>
        <span>Piquet <b>${km(n.piqKm)}</b><small>${n.piquets} sem.</small></span>
        <span>Autres <b>${km(n.autres)}</b><small>~${fmtN(base.autres,0)} km/j</small></span></span>`
      : '<span class="no-reading">Deux pleins sont nécessaires pour la prévision.</span>'}
      <button class="btn txt est-link" data-est-settings>Semaines de piquet et congés ${icon('chev','ic s')}</button>
    </div>`;
  } else {
    const title=selectedMonth ? monthLabel(selectedMonth).replace(/^./,x=>x.toUpperCase()) : ddmm(r.start)+' – '+ddmm(r.until);
    hero = `<button class="month-main hero" data-archive aria-haspopup="dialog">
      <span class="hero-cap">${esc(title)}${current?' · depuis le 1er':''} ${icon('chev','ic s')}</span>
      ${ready && r.distance>0 ? `<span class="hero-km">${fmtN(r.distance)}<em>km</em></span>
      <span class="hero-chf">${chf(r.cost)} d’essence</span>${distanceBar(r,true)}`
      : `<span class="no-reading">${!ready?'Chargement…':!c.rows.length && !c.pending.length?'Ajoute un premier plein':'Aucune distance mesurée'}</span>`}
    </button>`;
  }
  $("v-cockpit").innerHTML = `
    ${monthStrip(r)}
    ${hero}
    ${showNext ? '' : `<div class="kpis">
      ${kpi('stats',fmtN(r.average,1),'L/100 km','Conso')}
      ${kpi('stats',fmtN(r.distance?r.cost/r.distance:null,2),'CHF/km','Coût')}
      ${kpi('pleins',fmtN(r.paid,0),'CHF','Payé')}
    </div>`}
    <div class="quickbar"><button class="btn fill" data-new-fill>${icon('add','ic s')} Nouveau plein</button><button class="btn ton" data-leg-new="q">${icon('car','ic s')} Trajet</button></div>
    <div class="lines">
      ${fc?`<button class="line fc" data-archive aria-haspopup="dialog"><span>Prévision ${esc(fc.label.toLowerCase())}</span><b>≈ ${km(fc.km+cur.kmV)}${fc.chf!=null?' · '+fmtN(fc.chf+cur.costV,0)+' CHF':''}</b>
        <small>Quotidien ≈ ${km(fc.km)} · Voyages faits ${km(cur.kmV)}${piqTxt(fc.piquets)}</small></button>`:''}
      <button class="line" ${t.id?'data-veh="tipo"':'data-goto="entretien"'}><span>Prochain service</span>
        <b class="${si&&si.left<0?'late':''}">${si?(si.left>=0?'dans ':'dépassé de ')+km(Math.abs(si.left)):'à compléter'}</b>
        ${si?`<i class="prog"><span style="width:${si.pct}%"></span></i>`:''}</button>
      ${last?`<button class="line" data-fill="${esc(last.id)}"><span>Dernier plein · ${ddmm(last.date)}</span><b>${fmtN(last.litres,1)} L · ${chf(last.chf)}</b></button>`:''}
    </div>`;
  const on=$("v-cockpit").querySelector('.months-strip [aria-pressed=true]');
  if (on) on.parentElement.scrollLeft = on.offsetLeft - 16;
}

function checkReportDay(){
  const day=today();
  if(day===lastReportDay || document.hidden) return;
  if(selectedMonth===lastReportDay.slice(0,7)) selectedMonth=day.slice(0,7);
  lastReportDay=day;
  renderReports();
  if($("monthsDialog").open) showMonths();
}

function renderReports(){
  const c=calc(), t=S.veh.tipo||{}, odo=tipoOdo(), r=report(c);
  renderCockpit(c,t,odo,r);
  renderPleins(c,t,odo,r);
}
