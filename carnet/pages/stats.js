// Carnet voiture · page Stats (budget, prix de l’essence, vélo)
// Chargé avant le script principal de index.html : ces fonctions utilisent
// ses variables (S, $, esc…) au moment où elles sont appelées.

function renderStats(c, t){
  const el = $("v-stats");
  if (!S.loaded.fills) { el.innerHTML = `<div class="empty">Chargement…</div>`; return; }
  const ms = Object.keys(c.months).sort().reverse();
  if (!ms.length) { el.innerHTML = `<div class="empty">Les statistiques apparaissent après deux pleins.</div>`; return; }

  const bars = ms.map(m => { const o = c.months[m]; const tot = o.kmQ + o.kmV;
    return `<div class="barrow"><div class="top2"><span>${esc(monthName(m))}</span><span>${esc(km(tot))} · ${esc(chf(o.costQ+o.costV))}</span></div>
      ${distanceBar(o)}</div>`; }).join("");
  const table = `<div class="scroll"><table><thead><tr><th>Mois</th><th>Quotidien</th><th>Voyages</th><th>Essence</th><th>Tickets</th></tr></thead><tbody>${
    ms.map(m => { const o = c.months[m]; return `<tr><td>${esc(monthName(m))}</td><td>${esc(km(o.kmQ))}<br><small>${esc(chf(o.costQ))}</small></td><td>${esc(km(o.kmV))}<br><small>${esc(chf(o.costV))}</small></td><td>${esc(fmtN(o.costQ+o.costV,2))}</td><td>${esc(fmtN(o.paid,2))}</td></tr>`; }).join("")}</tbody></table></div>`;
  const pts = c.rows.filter(r => r.conso).slice(-8);
  const ref = num(t.consoRef) || 7.0;
  const lo = Math.min(5, ...pts.map(p=>p.conso)) , hi = Math.max(9, ...pts.map(p=>p.conso));
  const h = v => (v - lo) / (hi - lo) * 100;
  const cols = pts.length ? `<div class="cols"><div class="refl" style="bottom:${h(ref)}%"></div>${pts.map(p => `<div class="col">${esc(fmtN(p.conso,1))}<span style="height:${h(p.conso)}%;background:${p.kmV > p.kmQ ? "var(--voy)" : "var(--primary)"}"></span></div>`).join("")}</div>
    <div class="collbl">${pts.map(p=>`<div>${esc(ddmm(p.date))}</div>`).join("")}</div>` : `<div class="empty">Il faut deux pleins complets.</div>`;
  const trips = Object.entries(c.trips).sort((a,b)=> b[1].to.localeCompare(a[1].to)).map(([n,o]) =>
    `<div class="kv"><span>${esc(n)}<br><small style="color:var(--ink2)">${esc(ddmm(o.from))} → ${esc(ddmm(o.to))}</small></span><span>${esc(km(o.km))}<br>${esc(chf(o.cost))}</span></div>`).join("");
  el.innerHTML = budgetHtml(c) + `
  <div class="card o"><div class="lbl">Km et coût d'essence par mois</div>${bars}
    <div class="sub" style="margin-top:4px"><span style="color:var(--primary)">■</span> Quotidien &nbsp; <span style="color:var(--voy)">■</span> Voyages</div></div>
  ${priceCard(c)}
  ${bikeCardHtml(c, true)}
  <div class="card o"><div class="lbl">Détail</div>${table}</div>
  <div class="card o"><div class="lbl">${c.first?"Depuis le "+esc(ddmmyy(c.first.date)):"En attente du premier plein"}</div>
    <div class="kv"><span>Km parcourus</span><span>${esc(km(c.totalKm))}</span></div>
    <div class="kv"><span>Conso moyenne</span><span>${esc(c.conso ? fmtN(c.conso,2) + " L/100" : "—")}</span></div>
    <div class="kv"><span>Coût au km réel<br><small>essence roulée ÷ km</small></span><span>${esc(c.costKm ? fmtN(c.costKm,2) + " CHF" : "—")}</span></div>
    <div class="kv"><span>Essence roulée</span><span>${esc(chf(c.burned))}</span></div>
    <div class="kv"><span>Tickets payés</span><span>${esc(chf(c.paid))}</span></div></div>
  ${trips ? `<div class="card o row" data-goto="voyages" role="button" tabindex="0">${icon("bag")}<div class="t"><div class="h">Voyages</div><div class="d">coût de l'essence par voyage</div></div>${icon("chev","ic s")}</div>` : ""}`;
}

function budgetHtml(c){
  const base = estimateBase(c); if (!base) return "";
  const cur = today().slice(0,7), nx = nextYm(cur);
  const m = c.months[cur] || { kmQ:0, costQ:0 };
  const start = c.last.date >= cur + "-01" ? addDays(c.last.date, 1) : cur + "-01";
  const rest = remainingDaily(c, base, start, monthEnd(cur));
  const finQ = m.costQ + rest.chf;
  const partial = c.first.date.slice(0,7) === cur, from = partial ? c.first.date : cur + "-01", nDays = dayDiff(from, monthEnd(cur)) + 1;
  const n = estimateMonth(base, nx);
  const line = (k, v) => `<div class="kv"><span>${k}</span><span>${v}</span></div>`;
  const keys = [...new Set([...Object.keys(c.months), ...Object.keys(S.snaps)])].filter(k => /^\d{4}-\d{2}$/.test(k) && k <= nx).sort().reverse();
  const hist = keys.map(k => { const o = c.months[k], sn = S.snaps[k]; const future = k > cur, running = k === cur;
    const q = o ? o.costQ : 0, prev = sn && num(sn.prevuChf) != null ? num(sn.prevuChf) : null;
    const ecart = !future && !running && prev != null && o ? q - prev : null;
    const part = c.first.date.slice(0,7) === k ? "<br><small>dès le " + esc(ddmm(c.first.date)) + "</small>" : "";
    return `<tr><td>${esc(monthName(k))}${running ? "<br><small>en cours</small>" : future ? "<br><small>à venir</small>" : ""}${part}</td>
      <td>${future ? "—" : (running ? "≈ " : "") + esc(fmtN(running ? finQ : q, 2))}${!future && o ? "<br><small>" + esc(km(o.kmQ)) + (running ? " roulés" : "") + "</small>" : ""}</td>
      <td>${prev != null ? esc(fmtN(prev, 2)) : "—"}</td>
      <td>${ecart != null ? `<span style="color:${ecart > 0 ? "var(--err)" : "var(--ok)"}">${ecart > 0 ? "+" : ""}${esc(fmtN(ecart, 2))}</span>` : ""}</td></tr>`; }).join("");
  return `
  <div class="card p"><div class="lbl">Prévision ${esc(monthName(cur))} · trajets quotidiens</div><div class="big">≈ ${esc(chf(finQ))}</div>
    <div class="sub">${partial ? `Mois partiel : depuis l'achat le ${esc(ddmm(c.first.date))} (${nDays} jours)` : "Mois complet"} · voyages à part</div>
    <div class="sub" style="margin-top:6px">Déjà roulé : ${esc(chf(m.costQ))} (${esc(km(m.kmQ))}) · reste du mois ≈ ${esc(chf(rest.chf))} (${esc(km(rest.km))})</div></div>
  <div class="card o"><div class="lbl">Prévision ${esc(monthName(nx))} · trajets quotidiens</div>
    <div class="big" style="font-size:26px">≈ ${esc(chf(n.chf))}</div><div class="sub">${esc(km(n.km))} prévus · mois complet</div>
    ${line("Travail", `${esc(km(n.travail))} · ${n.jours} jours${n.piquets ? " + " + n.piquets + " semaine" + (n.piquets > 1 ? "s" : "") + " de piquet" : ""}`)}
    ${line("Autres trajets", `${esc(km(n.autres))} · ~${esc(fmtN(base.autres, 0))} km/jour`)}
    ${line("Coût au km prévu", `${esc(fmtN(base.coutKm, 2))} CHF (${esc(base.conso ? fmtN(base.conso, 2) : "—")} L/100 × ${esc(base.prix ? fmtN(base.prix, 2) : "—")} CHF/L)`)}
    <div class="actions"><button class="btn out" id="estSettings">Réglages</button><button class="btn ton" id="estRedo">Recalculer</button></div></div>
  <div class="card o"><div class="lbl">Quotidien par mois, CHF</div>
    <div class="scroll"><table><thead><tr><th>Mois</th><th>Réel</th><th>Prévu</th><th>Écart</th></tr></thead><tbody>${hist}</tbody></table></div>
    <p class="note">Seulement les trajets quotidiens : les voyages sont dans l'onglet Voyages. Prévu = prévision gardée pour la comparer au réel en fin de mois. Écart en rouge si tu as dépensé plus que prévu.</p></div>`;
}

function parsePM(raw){
  let md = raw; if (md && typeof md === "object") md = md.markdown || (md.data && md.data.markdown) || JSON.stringify(md);
  md = String(md || "");
  const m = md.match(/Benzin 95[^|\n]*\|\s*([0-9]\.[0-9]{2,3})\s*Fr/); const g = m ? num(m[1]) : null;
  const near = [...md.matchAll(/Essence\s*([0-9]\.[0-9]{2,3})\s*Fr/g)].map(x => num(x[1])).filter(x => x > 0.5 && x < 4);
  const mj = md.match(/([0-9]{1,2} [a-zéû]+\.? 20[0-9]{2})/i);
  if (!g || !(g > 0.5 && g < 4)) return null; const all = [g, ...near];
  return { g, near, n: all.length, avg: all.reduce((a,b)=>a+b,0) / all.length, min: Math.min(...all), maj: mj ? mj[1] : "" };
}

async function fetchPrices(force){
  if (!mcp || !db || S.priceBusy) return; const L = latestPrice();
  if (!force && L && L.at && Date.now() - new Date(L.at).getTime() < 6 * 3600e3) return;
  S.priceBusy = true; S.priceErr = null; if (S.view === "stats") render();
  try {
    const r = await mcp.callTool("Firecrawl", "firecrawl_scrape", { url: PM_URL, formats: ["markdown"], onlyMainContent: true, maxAge: 3600000 });
    let p = r && r.payload; if (typeof p === "string") { try { p = JSON.parse(p); } catch(e) {} }
    const x = parsePM(p);
    if (!x) throw { code: "parse" };
    const doc = { date: today(), ...x, at: new Date().toISOString(), src: "Petromap · Migrol Gurmels + stations proches" };
    await db.collection("prices").doc(doc.date).set(doc);
    if (force) toast(`Prix à jour : Gurmels ${fmtN(x.g,3)} · moyenne ${fmtN(x.avg,3)} CHF/L`);
    syncVault();
  } catch(e) { S.priceErr = e && e.code === "parse" ? "Page des prix illisible aujourd'hui." : e && (e.code === "approval_required" || e.code === "consent_required" || e.code === "not_in_manifest") ? "Accès à Firecrawl pas autorisé : touche Actualiser et accepte." : e && e.code === "server_not_connected" ? "Firecrawl n'est pas connecté à Claude." : "Prix pas mis à jour : réessaie plus tard."; if (force) toast(S.priceErr); }
  S.priceBusy = false; render();
}

function priceChartSvg(c){
  const P = pricesSorted(), F = c.rows.filter(r => num(r.prixL));
  if (!P.length || !F.length) return "";
  const end = today(), dates = [...P.map(x => x.date), ...F.map(r => r.date), end].sort();
  const d0 = dates[0], d1 = dates[dates.length - 1], span = Math.max(dayDiff(d0, d1), 1);
  const vals = [...P.map(refVal), ...F.map(r => num(r.prixL))];
  let lo = Math.min(...vals), hi = Math.max(...vals); const pad = Math.max((hi - lo) * .12, .03); lo -= pad; hi += pad;
  const W = 340, H = 210, l = 34, r = 10, t = 12, b = 22;
  const X = d => l + dayDiff(d0, d) / span * (W - l - r), Y = v => t + (hi - v) / (hi - lo) * (H - t - b);
  const f1 = v => v.toFixed(1);
  // reference: step line (price holds until the next relevé), dotted before the first relevé
  let ref = ""; P.forEach((x, i) => { const v = refVal(x), nx = P[i + 1] ? P[i + 1].date : end; ref += `${i ? "L" : "M"}${f1(X(x.date))},${f1(Y(v))}L${f1(X(nx))},${f1(Y(v))}`; });
  const pre = F[0].date < P[0].date ? `<path d="M${f1(X(F[0].date))},${f1(Y(refVal(P[0])))}L${f1(X(P[0].date))},${f1(Y(refVal(P[0])))}" fill="none" stroke="var(--voy)" stroke-width="2" stroke-dasharray="2 3" opacity=".5"/>` : "";
  const sv = savings(c);
  const bands = sv.map(x => { const g = x.g, p = num(x.r.prixL); if (g == null || g - p < .004) return ""; return `<rect x="${f1(X(x.r.date) - 4)}" y="${f1(Y(g))}" width="8" height="${f1(Y(p) - Y(g))}" rx="2" fill="var(--primary)" opacity=".22"/>`; }).join("");
  const line = F.map((x, i) => `${i ? "L" : "M"}${f1(X(x.date))},${f1(Y(num(x.prixL)))}`).join("");
  const dots = F.map(x => `<circle cx="${f1(X(x.date))}" cy="${f1(Y(num(x.prixL)))}" r="4.5" fill="var(--primary)" stroke="var(--bg)" stroke-width="2"/>`).join("");
  const labels = sv.map((x, i) => { if (x.eco == null || x.eco < 1) return ""; const nx = sv[i + 1], close = nx && dayDiff(x.r.date, nx.r.date) <= 2;
    const cx = X(x.r.date), cy = Y(num(x.r.prixL));
    return `<text x="${f1(close ? cx - 8 : cx)}" y="${f1(close ? cy + 4 : cy + 17)}" text-anchor="${close ? "end" : "middle"}" style="font-weight:600;fill:var(--ink)">+${esc(fmtN(x.eco, 2))}</text>`; }).join("");
  const ticks = [lo + pad, (lo + hi) / 2, hi - pad];
  return `<svg class="pchart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Prix de tes pleins comparé à la moyenne autour de Gurmels ; la zone orange entre les deux est ce que tu as économisé">
    ${ticks.map(v => `<line x1="${l}" x2="${W - r}" y1="${f1(Y(v))}" y2="${f1(Y(v))}" stroke="var(--line)" stroke-width="1"/><text x="${l - 5}" y="${f1(Y(v) + 4)}" text-anchor="end">${fmtN(v, 2)}</text>`).join("")}
    <text x="${l}" y="${H - 4}">${ddmm(d0)}</text><text x="${W - r}" y="${H - 4}" text-anchor="end">${ddmm(d1)}</text>
    ${bands}${pre}
    <path d="${ref}" fill="none" stroke="var(--voy)" stroke-width="2.5" stroke-dasharray="6 3"/>
    <path d="${line}" fill="none" stroke="var(--primary)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>
    ${dots}${labels}
  </svg>`;
}

function priceCard(c){
  const L = latestPrice(), sv = savings(c), tot = sv.reduce((a, x) => a + (x.eco || 0), 0);
  const chart = priceChartSvg(c);
  const rows = [...sv].reverse().map(x => `<div class="kv"><span>${esc(ddmm(x.r.date))} · ${esc(x.r.station || "Plein")}<br><small style="color:var(--ink2)">${esc(fmtN(num(x.r.prixL),3))} CHF/L vs moyenne ${x.g != null ? esc(fmtN(x.g,3)) : "—"} · ${esc(fmtN(x.r.litres,2))} L</small></span><span class="eco ${x.eco < 0 ? "neg" : ""}">${x.eco == null ? "—" : (x.eco >= 0 ? "+" : "") + esc(fmtN(x.eco,2)) + " CHF"}</span></div>`).join("");
  return `<div class="card o"><div class="lbl">Prix de l'essence autour de toi (SP95, CHF/L)</div>
    ${L ? `<div class="big">${esc(fmtN(num(L.avg) || num(L.g),3))}<small style="font-size:14px;color:var(--ink2)"> moyenne · ${esc(String(L.n || 1))} stations</small></div>
    <div class="sub">Migrol Gurmels <b>${esc(fmtN(num(L.g),3))}</b>${num(L.min) ? ` · le moins cher ${esc(fmtN(num(L.min),3))}` : ""} · relevé ${esc(L.maj || ddmm(L.date))}</div>` : `<div class="sub">Pas encore de relevé.</div>`}
    ${chart || ""}
    <div class="leg"><span><i style="background:var(--primary)"></i>mes pleins</span><span><i style="background:var(--voy)"></i>moyenne autour de Gurmels</span><span><i style="background:var(--primary);opacity:.3;height:8px"></i>économie</span></div>
    ${S.priceErr ? `<p class="note" style="color:var(--err)">${esc(S.priceErr)}</p>` : ""}
    <button class="btn txt" data-prices style="padding-left:0">${S.priceBusy ? "Lecture des prix…" : "Actualiser les prix"}</button></div>
  <div class="card o"><div class="lbl">Économies réalisées vs la moyenne autour de Gurmels</div><div class="big eco ${tot < 0 ? "neg" : ""}">${tot >= 0 ? "+" : ""}${esc(fmtN(tot,2))} CHF</div>
    <div class="sub" style="margin-bottom:6px">Pour chaque plein : (moyenne autour de Gurmels ce jour-là − ton prix) × litres. Avant le premier relevé de la moyenne : prix de la Migrol Gurmels.</div>${rows}</div>`;
}

function bikeCardHtml(c, full){
  const T = bikeTot(c), td = today(), done = S.bike.find(b => b.date === td), e = bikeEco({ date: td }, c), v = veloCfg();
  return `<div class="card ${done ? "bdone" : "o"}"><div class="bike">${icon("bike")}<div class="t"><div class="lbl">Vélo électrique · trajet du travail (${esc(fmtN(v.km))} km aller-retour)</div>
    <div class="big">${T.n ? "+" + esc(fmtN(T.chf,2)) + " CHF" : "0 CHF"}</div><div class="sub">${T.n} trajet${T.n > 1 ? "s" : ""} · ${esc(km(T.km))} · ${esc(fmtN(T.l,1))} L d'essence et ${esc(fmtN(T.co2,0))} kg de CO₂ évités</div></div></div>
    ${done ? `<div class="sub" style="margin-top:8px">✓ Fait aujourd'hui : +${esc(fmtN(e.chf,2))} CHF économisés. <button class="btn txt" data-bikedel="${esc(done.id)}">Annuler</button></div>`
      : `<button class="btn fill block" data-bike="${td}" style="margin-top:10px">${icon("bike","ic s")}Vélo aujourd’hui · +${esc(fmtN(e.chf,2))} CHF</button>`}
    ${full ? `<div class="minif"><input type="date" id="bikeDate" aria-label="Autre jour à vélo"><button class="btn ton" data-bike-other>Ajouter ce jour</button></div>
      <div class="sub" style="margin-top:8px">Calcul par trajet : ${esc(fmtN(v.km))} km × ${esc(c.conso ? fmtN(c.conso,2) : "7,4")} L/100 × prix de Gurmels ce jour-là − électricité du vélo (${esc(fmtN(v.kwh,1))} kWh/100 km × ${esc(fmtN(v.prixKwh,2))} CHF ≈ ${esc(fmtN(e.elec,2))} CHF). L'usure et l'assurance de la voiture ne sont pas comptées.</div>
      ${S.bike.length ? [...S.bike].sort((a,b) => b.date.localeCompare(a.date)).slice(0, 20).map(b => { const x = bikeEco(b, c); return `<div class="kv"><span>${esc(ddmmyy(b.date))}</span><span class="eco">+${esc(fmtN(x.chf,2))} CHF <button class="btn txt" data-bikedel="${esc(b.id)}" aria-label="Supprimer">✕</button></span></div>`; }).join("") : ""}` : ""}</div>`;
}

async function logBike(date){
  if (!db) return; const c = calc();
  if (S.bike.some(b => b.date === date)) { toast("Déjà noté ce jour-là."); return; }
  const id = "b" + date.replace(/-/g, "");
  try { await db.collection("bike").doc(id).set({ date, km: veloCfg().km, at: new Date().toISOString() });
    const e = bikeEco({ date }, c), T = bikeTot(c);
    toast(`+${fmtN(e.chf,2)} CHF économisés · total ${fmtN(T.chf + e.chf,2)} CHF`); syncVault(); } catch(err) { toast("Pas enregistré. Réessaie."); }
}
