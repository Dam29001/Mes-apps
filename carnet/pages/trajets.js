// Carnet voiture · page Trajets (fins de trajet, compteur B)
// Chargé avant le script principal de index.html : ces fonctions utilisent
// ses variables (S, $, esc…) au moment où elles sont appelées.

function renderVoyages(c){
  const el = $("v-voyages"); if (!el) return;
  if (!S.loaded.fills) { el.innerHTML = `<div class="empty">Chargement…</div>`; return; }
  const T = Object.entries(c.trips).sort((a,b)=> b[1].to.localeCompare(a[1].to));
  const top = legBtnHtml("q") + legBtnHtml("v") +
    '<button class="btn ton block" data-trip-fill>Plein de voyage</button>' +
    legListHtml("q", c, 50) + legListHtml("v", c, 50) + bikeCardHtml(c,false) +
    '<div class="sect">Voyages</div>';
  if (!T.length) { el.innerHTML = top + (S.legs.some(l => l.cat === "v") ? `<p class="note">Au prochain plein, les km du voyage terminé sont mis d'office en « km de voyage » : le coût réel apparaîtra ici.</p>` : `<div class="empty">Aucun voyage pour l'instant. À la pompe, touche « Plein de voyage » (ou choisis « Voyage » dans le plein) : les km et l'essence du voyage sont comptés ici, à part du quotidien.</div>`); return; }
  const tot = T.reduce((a, [, o]) => ({ km: a.km + o.km, cost: a.cost + o.cost, l: a.l + o.l }), { km:0, cost:0, l:0 });
  el.innerHTML = top + `<div class="card p"><div class="lbl">Essence des voyages · total</div><div class="big">${esc(chf(tot.cost))}</div>
    <div class="sub">${T.length} voyage${T.length > 1 ? "s" : ""} · ${esc(km(tot.km))} · ${esc(fmtN(tot.l,1))} L · ${tot.km ? esc(fmtN(tot.cost / tot.km, 2)) : "—"} CHF/km</div></div>`
  + T.map(([n, o]) => `<div class="card o"><div class="lbl">${esc(ddmm(o.from))} → ${esc(ddmmyy(o.to))}</div><div style="font-size:18px;font-weight:500;margin-top:2px">${esc(n)}</div>
    <div class="duo" style="margin:10px 0 4px"><div><div class="lbl">Coût essence</div><div class="big" style="font-size:24px">${esc(chf(o.cost))}</div></div><div><div class="lbl">Distance</div><div class="big" style="font-size:24px">${esc(km(o.km))}</div></div></div>
    <div class="kv"><span>Essence brûlée</span><span>${esc(fmtN(o.l,1))} L${o.km ? " · " + esc(fmtN(o.l / o.km * 100, 2)) + " L/100" : ""}</span></div>
    <div class="kv"><span>Coût au km</span><span>${o.km ? esc(fmtN(o.cost / o.km, 2)) : "—"} CHF</span></div>
    ${o.fills.map(r => `<div class="row" data-fill="${esc(r.id)}" role="button" tabindex="0"><div class="av">${icon("fuel","ic s")}</div><div class="t"><div class="h">${esc(r.station || "Plein")}</div><div class="d">${esc(ddmm(r.date))} · ${esc(km(r.kmV))} de voyage${r.kmQ > 0 ? " sur " + esc(km(r.km)) : ""}${r.devise === "EUR" && r.montantDevise ? " · payé " + esc(fmtN(r.montantDevise,2)) + " €" : ""}</div></div><div class="amt">${esc(fmtN(r.costV,2))}<small>CHF</small></div></div>`).join("")}</div>`).join("")
  + `<p class="note">Coût d'un voyage = pour chaque plein, la part du montant qui correspond aux km de voyage (km de voyage ÷ km depuis le plein précédent). Ces km ne comptent pas dans la prévision du quotidien.</p>`;
}

function legBase(c){ const cs = (c && c.conso) || 7.4; const lf = c && c.rows.length ? [...c.rows].reverse().find(r => r.devise !== "EUR" && num(r.prixL)) : null;
  const L = latestPrice(); const prix = lf ? num(lf.prixL) : L ? num(L.g) : 1.8; return { conso: cs, prix }; }

function legCalc(kmB, c, leg){ const b = leg && num(leg.conso) && num(leg.prixL) ? { conso: num(leg.conso), prix: num(leg.prixL) } : legBase(c);
  const l = (num(kmB) || 0) * b.conso / 100; return { l, chf: l * b.prix, conso: b.conso, prix: b.prix }; }

function legBtnHtml(cat){ return `<div class="card o row" data-leg-new="${cat}" role="button" tabindex="0" style="border-bottom:1px solid var(--line)">${icon(cat === "v" ? "bag" : "car")}<div class="t"><div class="h">${cat === "v" ? "Voyage terminé" : "Trajet quotidien terminé"}</div><div class="d">photo du compteur B → km et essence calculés</div></div>${icon("camera","ic s")}</div>`; }

function legListHtml(cat, c, max){
  const ls = S.legs.filter(x => x.cat === cat).sort((a,b)=> b.date.localeCompare(a.date) || String(b.id).localeCompare(String(a.id))).slice(0, max);
  if (!ls.length) return "";
  const tot = ls.reduce((a,x) => { const k = legCalc(x.km, c, x); return { km: a.km + num(x.km), chf: a.chf + k.chf }; }, { km:0, chf:0 });
  return `<div class="sect">${cat === "v" ? "Voyages terminés · compteur B" : "Trajets quotidiens terminés · compteur B"}</div>` + ls.map(x => { const k = legCalc(x.km, c, x);
    return `<div class="row" data-leg="${esc(x.id)}" role="button" tabindex="0"><div class="av">${icon(cat === "v" ? "bag" : "car","ic s")}</div><div class="t"><div class="h">${esc(cat === "v" ? (x.voyage || "Voyage") : (x.note || "Trajet quotidien"))}</div><div class="d">${esc(ddmm(x.date))} · ${esc(km(num(x.km)))} · ≈ ${esc(fmtN(k.l,1))} L</div></div><div class="amt">≈ ${esc(fmtN(k.chf,2))}<small>CHF</small></div></div>`; }).join("")
    + (cat === "v" && ls.length > 1 ? `<p class="note">Total : ${esc(km(tot.km))} · ≈ ${esc(chf(tot.chf))}</p>` : "");
}

function setLegCat(cat){ LG.cat = cat; document.querySelectorAll("[data-legcat]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.legcat === cat))); $("flLegVoy").hidden = cat !== "v"; legPreview(); }

function legPreview(){
  const k = num($("lKm").value), info = $("legInfo"), txt = $("legInfoTxt"); info.classList.remove("bad");
  if (!k) { txt.textContent = "Prends la photo du compteur B, puis « Lire la photo »."; return; }
  if (k < 0 || k > 5000) { info.classList.add("bad"); txt.textContent = "Distance bizarre : vérifie le trajet B."; return; }
  const old = LG.id ? S.legs.find(l => l.id === LG.id) : null, r = legCalc(k, calc(), old);
  txt.textContent = `${LG.cat === "v" ? "Voyage terminé" : "Trajet quotidien terminé"} : ${km(k)} · ≈ ${fmtN(r.l,1)} L · ≈ ${chf(r.chf)} (${fmtN(r.conso,2)} L/100 × ${fmtN(r.prix,2)} CHF/L)`;
}

function openLeg(id, cat){
  const x = id ? S.legs.find(l => l.id === id) : null;
  LG.id = x ? x.id : null; F.legPhoto = null; clearShot("shotB","inB");
  $("legTitle").textContent = x ? "Modifier la fin de trajet" : "Fin de trajet · compteur B"; $("legDel").hidden = !x;
  $("lDate").value = x ? x.date : today(); $("lKm").value = x ? x.km : ""; $("lOdo").value = x && x.odo ? x.odo : ""; $("lNote").value = x ? x.note || "" : "";
  $("lVoy").value = x ? x.voyage || "" : "";
  $("legReadMsg").textContent = ""; $("legReadMsg").className = "msg"; $("legMsg").textContent = ""; $("legMsg").className = "msg"; $("readLeg").disabled = true;
  setLegCat(x ? x.cat : (cat === "q" ? "q" : "v")); openSheet("sh-leg");
}
