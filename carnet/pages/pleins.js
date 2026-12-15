// Carnet voiture · page Pleins (liste et fiche « Nouveau plein », photos du ticket)
// Chargé avant le script principal de index.html : ces fonctions utilisent
// ses variables (S, $, esc…) au moment où elles sont appelées.

function renderPleins(c, t, odo, r){
  const el = $("v-pleins");
  if (!S.loaded.fills) { el.innerHTML = `<div class="empty" id="loadMsg">Chargement des pleins…</div>`; return; }
  if (!c.rows.length && !c.pending.length) { el.innerHTML = `<div class="empty">Aucun plein pour l’instant. Touche « Nouveau plein » pour ajouter ton premier ticket.</div>`; return; }
  const auto = c.conso ? Math.round((num(t.reservoir)||50) * 100 / c.conso) : null;
  const si = serviceInfo(t, odo);
  const archive = selectedMonth && selectedMonth < today().slice(0,7);
  const tickets=allTickets ? [...c.rows].reverse() : r.tickets;
  const latest = tickets[0];
  const badge = r => r.kmV > 0 && r.kmQ > 0 ? `<span class="badge v">Mixte</span>` : r.kmV > 0 ? `<span class="badge v">Voyage</span>` : r.km ? `<span class="badge q">Quotidien</span>` : `<span class="badge q">Départ</span>`;
  const list = tickets.slice(1).map(r => {
    const d = [ddmmyy(r.date), fmtN(r.litres,2)+" L", r.km ? km(r.km) : null, r.conso ? fmtN(r.conso,2)+" L/100" : null, r.complet===false ? "partiel" : null].filter(Boolean).join(" · ");
    return `<button class="row ticket-row" data-fill="${esc(r.id)}"><span class="av">${icon("fuel","ic s")}</span><span class="t"><span class="h">${esc(r.station || "Plein")}</span><span class="d">${esc(d)}</span></span><span class="amt">${esc(fmtN(r.chf,2))}<small>${badge(r)}</small></span></button>`;
  }).join("");
  const totalKm = Math.round(r.distance), dailyKm = Math.round(r.kmQ);
  const totalCents = Math.round(r.cost*100), dailyCents = Math.round(r.costQ*100);
  const part = (label,d,cost,travel) => `<div class="card f"><div class="lbl">${label}</div><div class="big ${travel?'voyn':''}">${km(d)}</div><div class="sub">${chf(cost/100)}</div></div>`;
  el.innerHTML = `
  <div class="report-body" aria-live="polite">
    <div class="now-label">${selectedMonth?monthLabel(selectedMonth):periodDays+" derniers jours"}</div>
    <div class="totals"><div><small>Distance estimée</small><strong>${fmtN(totalKm)} <em>km</em></strong></div>
    <div><small>Coût des trajets</small><strong>${fmtN(r.cost,2)} <em>CHF</em></strong></div></div>
    <div class="split-track" aria-hidden="true"><i style="width:${r.distance?100*r.kmQ/r.distance:0}%"></i><i style="width:${r.distance?100*r.kmV/r.distance:0}%"></i></div>
    <div class="duo">${part("Quotidien",dailyKm,dailyCents,false)}${part("Voyages",totalKm-dailyKm,totalCents-dailyCents,true)}</div>
    ${fuelLine(r)}
    <div class="paid-line"><span>${r.distance ? fmtN(r.cost/r.distance,2)+' CHF/km' : 'Coût au km indisponible'}</span></div>
    ${!r.distance ? '<p class="note">Aucune distance mesurable sur cette période. Deux relevés du compteur sont nécessaires.</p>' : ''}
    <details class="how"><summary>Comment lire le bilan ?</summary>Les trajets datés sont affectés au jour saisi. Les kilomètres restants et leur coût sont répartis entre les relevés. Chaque ticket est compté en entier à la date du plein. ${c.last?"Dernier plein le "+ddmmyy(c.last.date)+".":""}</details>
  </div>
  <section class="forecast">${forecastPanel(c,periodReport(c,today().slice(0,7),r.months))}</section>
  ${periodBar(r)}
  ${archive ? '' : `<div class="now-block"><div class="now-label">Aujourd’hui${auto ? `<span>Autonomie estimée · ${km(auto)}</span>` : ''}</div>
  ${(() => { const L = latestPrice(); return L ? `<div class="card o row" data-goto="stats" role="button" tabindex="0" style="border-bottom:1px solid var(--line)">${icon("fuel")}<div class="t"><div class="h">Essence à proximité · <b>${esc(fmtN(num(L.avg) || num(L.g),3))} CHF/L</b></div><div class="d">Gurmels ${esc(fmtN(num(L.g),3))} · économies ${esc(fmtN(savings(c).reduce((a,x)=>a+(x.eco||0),0),2))} CHF</div></div>${icon("chev","ic s")}</div>` : ""; })()}
  ${si ? `<div class="card o row" data-veh="tipo" role="button" tabindex="0" style="border-bottom:1px solid var(--line)">${icon("wrench")}<div class="t"><div class="h">Service ${si.left >= 0 ? "dans <b>" + esc(km(si.left)) + "</b>" : "<b>dépassé de " + esc(km(-si.left)) + "</b>"}</div><div class="d">à ${esc(km(si.target))}</div></div>${icon("chev")}</div>` : ""}


  </div>`}
  <div class="shortcut ticket-head"><h2>${allTickets?'Tous les tickets':'Tickets de la période'}</h2>
    ${r.tickets.length<c.rows.length ? `<button data-all-tickets>${allTickets?'Filtrer':'Tout voir'}</button>`:''}</div>
  ${latest ? `<button class="receipt" data-fill="${esc(latest.id)}"><span><small>${ddmmyy(latest.date)}${latest.complet===false?' · partiel':''}</small><b>${esc(latest.station||'Plein')}</b>
    <small>${fmtN(latest.litres,2)} L${latest.litres ? ' · '+fmtN(latest.chf/latest.litres,3)+' CHF/L':''}</small></span>
    <span><b>${chf(latest.chf)}</b><small>${latest.km?km(latest.km):''}${latest.conso?' · '+fmtN(latest.conso,2)+' L/100':''}</small>${badge(latest)}</span></button>`+list
    : '<div class="empty">Aucun ticket payé sur cette période.</div>'}`;
}

async function shrink(file, max=1600){
  try {
    const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
    const k = Math.min(1, max / Math.max(bmp.width, bmp.height));
    const cv = document.createElement("canvas"); cv.width = Math.round(bmp.width*k); cv.height = Math.round(bmp.height*k);
    cv.getContext("2d").drawImage(bmp, 0, 0, cv.width, cv.height);
    return await new Promise(r => cv.toBlob(b => r(b || file), "image/jpeg", 0.85));
  } catch(e) { return file; }
}

function addGallery(inputId, boxId){
  const g = document.createElement("input"); g.type = "file"; g.accept = "image/*"; g.id = inputId + "G"; g.hidden = true;
  document.body.appendChild(g);
  const b = document.createElement("button"); b.type = "button"; b.className = "gal"; b.innerHTML = icon("camera","ic s") + "Galerie";
  b.setAttribute("aria-label", "Choisir une photo dans la galerie");
  b.addEventListener("click", e => { e.preventDefault(); e.stopPropagation(); g.value = ""; g.click(); });
  $(boxId).appendChild(b);
  return g;
}

function bindShot(inputId, boxId, key, after){
  const gal = addGallery(inputId, boxId);
  const handler = async e => {
    const file = e.target.files && e.target.files[0]; if (!file) return;
    const blob = await shrink(file); F[key] = blob;
    const box = $(boxId); box.classList.add("has");
    let img = box.querySelector("img"); if (!img) { img = document.createElement("img"); img.alt = ""; box.prepend(img); }
    if (img.dataset.url) URL.revokeObjectURL(img.dataset.url);
    const url = URL.createObjectURL(blob); img.src = url; img.dataset.url = url; after && after();
  };
  $(inputId).addEventListener("change", handler); gal.addEventListener("change", handler);
}

function clearShot(boxId, inputId){ const box=$(boxId); box.classList.remove("has"); const img=box.querySelector("img"); if (img){ if (img.dataset.url) URL.revokeObjectURL(img.dataset.url); img.remove(); } $(inputId).value=""; const g=$(inputId+"G"); if (g) g.value=""; }

function setChips(attr, val){ document.querySelectorAll(`[data-${attr}]`).forEach(b => b.setAttribute("aria-pressed", String(b.dataset[attr] === val))); }

function updateReadBtn(){ $("readBtn").disabled = !(sample && (F.ticket || F.odo)); $("readMsg").textContent = sample ? "" : (F.ticket||F.odo) ? "La lecture automatique n'est pas disponible ici : remplis les champs." : ""; }

function prevFill(odo, excludeId){ return S.fills.filter(x => x.id !== excludeId && x.odo < odo).sort((a,b)=> b.odo - a.odo)[0]; }

function fillDelta(){ const o = num($("fOdo").value); if (!o) return null; const p = prevFill(o, F.id); return p ? o - p.odo : null; }

function fillChf(){ const tot = num($("fTotal").value); if (tot == null) return null; return $("fDev").value === "EUR" ? tot * (num($("fRate").value) || 0) : tot; }

function fillPreview(){
  const o = num($("fOdo").value), l = num($("fLit").value), p = o ? prevFill(o, F.id) : null, c = fillChf();
  const info = $("fillInfo"), txt = $("fillInfoTxt"); info.classList.remove("bad"); $("flOdo").classList.remove("warn");
  const tank = num((S.veh.tipo||{}).reservoir) || 50;
  if (!o || !l) { txt.textContent = "Entre le compteur et les litres."; return; }
  if (l > tank) { info.classList.add("bad"); txt.textContent = `Plus de ${tank} L : le réservoir n'en contient pas autant, vérifie les litres.`; return; }
  if (!p) { txt.textContent = "Premier plein : il sert de point de départ."; return; }
  const d = o - p.odo;
  if (d <= 0) { info.classList.add("bad"); $("flOdo").classList.add("warn"); txt.textContent = `Le compteur doit être plus haut que ${km(p.odo)} (plein du ${ddmm(p.date)}).`; return; }
  if (d > 1200) { info.classList.add("bad"); txt.textContent = `${km(d)} depuis le dernier plein : c'est beaucoup, vérifie le compteur.`; return; }
  let s = `${km(d)} depuis le ${ddmm(p.date)}`;
  if (F.complet) { // conso since previous complete
    const sorted = S.fills.filter(x => x.id !== F.id && x.odo < o).sort((a,b)=> b.odo - a.odo);
    let lit = l, pc = null; for (const x of sorted) { if (x.complet !== false) { pc = x; break; } lit += x.litres; }
    if (pc) s += ` · ${fmtN(lit / (o - pc.odo) * 100, 2)} L/100`;
  } else s += " · conso calculée au prochain plein complet";
  if (c != null && $("fDev").value === "EUR") s += ` · ≈ ${chf(c)}`;
  txt.textContent = s;
}

function pendingVoyLegs(){ const last = [...S.fills].sort((a,b)=> b.odo - a.odo)[0];
  // km du voyage roulés APRÈS le dernier plein (le début du voyage est déjà dans les pleins faits en route)
  return S.legs.filter(l => l.cat === "v" && !l.plein && num(l.km) > 0 && (!last || l.date >= last.date) && (!last || !num(l.odo) || num(l.odo) > last.odo))
    .map(l => ({ ...l, kmApres: last && num(l.odo) ? Math.min(num(l.km), num(l.odo) - last.odo) : num(l.km) })).sort((a,b)=> a.date.localeCompare(b.date)); }

function openFill(id, cat){
  const x = id ? S.fills.find(f => f.id === id) : null;
  F.id = x ? x.id : null; F.ticket = F.odo = null; clearShot("shotT","inT"); clearShot("shotO","inO");
  $("fillTitle").textContent = x ? "Modifier le plein" : "Nouveau plein"; $("fillDel").hidden = !x;
  $("fStation").value = x ? x.station || "" : ""; $("fDate").value = x ? x.date : today();
  $("fOdo").value = x ? x.odo : ""; $("fLit").value = x ? x.litres : "";
  $("fDev").value = x && x.devise === "EUR" ? "EUR" : "CHF"; $("flRate").hidden = $("fDev").value !== "EUR";
  $("fTotal").value = x ? (x.devise === "EUR" ? x.montantDevise : x.chf) : ""; $("fRate").value = x && x.taux ? x.taux : "0.925";
  F.complet = x ? x.complet !== false : true; setChips("complet", F.complet ? "1" : "0");
  F.cat = x ? (num(x.kmVoyage) > 0 ? "v" : "q") : (cat === "v" ? "v" : "q"); setChips("cat", F.cat); $("voyFields").hidden = F.cat !== "v";
  $("fVoy").value = x ? x.voyage || "" : (Object.keys(calc().trips).length ? "" : "");
  $("fKmV").value = x ? (x.kmVoyage || 0) : (F.cat === "v" ? "" : 0); $("fNote").value = x ? x.note || "" : "";
  $("readMsg").textContent = ""; $("fillMsg").textContent = ""; $("fillMsg").className = "msg";
  updateReadBtn(); F.pendLegs = [];
  if (!x) { const pend = pendingVoyLegs(); if (pend.length) { const kmV = Math.round(pend.reduce((a,l)=> a + l.kmApres, 0));
    F.pendLegs = pend.map(l => l.id); F.cat = "v"; setChips("cat","v"); $("voyFields").hidden = false; $("fVoy").value = pend[pend.length-1].voyage || ""; $("fKmV").value = kmV;
    $("readMsg").textContent = `Fin du voyage « ${pend[pend.length-1].voyage || "Voyage"} » depuis le dernier plein : ${km(kmV)} de voyage, le reste en quotidien (plein mixte). Change-le si besoin.`; } }
  fillPreview(); openSheet("sh-fill");
}
