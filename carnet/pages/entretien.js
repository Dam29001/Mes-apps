// Carnet voiture · page Entretien (véhicules, service, historique)
// Chargé avant le script principal de index.html : ces fonctions utilisent
// ses variables (S, $, esc…) au moment où elles sont appelées.

function serviceInfo(v, odo){
  const target = num(v.serviceKm); if (!target || !odo) return null;
  const ref = num(v.serviceRefKm) || num(v.achatKm) || odo;
  const span = Math.max(target - ref, 1); const done = Math.min(Math.max(odo - ref, 0), span);
  return { left: target - odo, pct: Math.round(done / span * 100), target, ref };
}

function vehCard(id, v, odo){
  const si = serviceInfo(v, odo); const open = S.tasks.filter(x => x.vehicule === id && !x.fait);
  const warn = open.filter(x => x.alerte).length;
  return `<div class="card ${id==="tipo" ? "p" : "f"}" data-veh="${id}" role="button" tabindex="0" style="cursor:pointer">
    <div style="display:flex;align-items:center;gap:10px">${icon("car")}<div style="flex:1"><div style="font-size:17px;font-weight:500">${esc(v.nom || id)}</div><div class="sub">${odo ? esc(km(odo)) : "Compteur à compléter"}</div></div>${icon("chev")}</div>
    ${si ? `<div class="prog"><span style="width:${si.pct}%"></span></div><div class="prog-l"><span>Service à ${esc(km(si.target))}</span><span>${si.left >= 0 ? "dans " + esc(km(si.left)) : "dépassé"}</span></div>` : `<div class="sub" style="margin-top:8px">Prochain service : à compléter</div>`}
    <div class="sub" style="margin-top:8px">${open.length ? esc(open.length + (open.length > 1 ? " choses" : " chose") + " à faire au prochain service") : "Rien de noté pour le prochain service"}${warn ? ` <span class="badge w">${warn} à vérifier</span>` : ""}</div></div>`;
}

function renderEntretien(c, odo){
  const el = $("v-entretien");
  if (!S.loaded.vehicles) { el.innerHTML = `<div class="empty">Chargement…</div>`; return; }
  const ids = Object.keys(S.veh).sort((a,b)=> a==="tipo" ? -1 : b==="tipo" ? 1 : a.localeCompare(b));
  if (!ids.length) { el.innerHTML = `<div class="empty">Aucun véhicule.</div>`; return; }
  el.innerHTML = ids.map(id => vehCard(id, S.veh[id], id==="tipo" ? odo : num(S.veh[id].compteur))).join("") +
    `<p class="note">Touche un véhicule pour cocher ce qui est fait, ajouter une tâche ou noter une facture de garage.</p>`;
  if (openVeh) renderVeh();
}

function showVeh(id){ openVeh = id; renderVeh(); if (!$("sh-veh").classList.contains("open")) openSheet("sh-veh"); }

function renderVeh(){
  const id = openVeh, v = S.veh[id]; if (!v) return;
  const odo = id === "tipo" ? tipoOdo() : num(v.compteur);
  $("vehTitle").textContent = v.nom || id;
  const si = serviceInfo(v, odo);
  const tasks = S.tasks.filter(t => t.vehicule === id).sort((a,b)=> (a.fait - b.fait) || String(a.cree).localeCompare(String(b.cree)));
  const hist = S.hist.filter(h => h.vehicule === id).sort((a,b)=> String(b.date).localeCompare(String(a.date)));
  const sDate = v.serviceDate ? ` ou avant le ${ddmmyy(v.serviceDate)}` : "";
  $("vehBody").innerHTML = `
  <div class="card p"><div class="lbl">Prochain service</div>
    ${si ? `<div class="big">${si.left >= 0 ? "dans " + esc(km(si.left)) : "dépassé de " + esc(km(-si.left))}</div>
      <div class="prog"><span style="width:${si.pct}%"></span></div><div class="prog-l"><span>${esc(km(si.ref))} → ${esc(km(si.target))}${esc(sDate)}</span><span>${si.pct} %</span></div>`
      : `<div class="big" style="font-size:22px">à compléter</div><div class="sub">Touche le crayon pour entrer le km du prochain service${v.serviceDate ? "" : " ou sa date"}.</div>`}</div>
  <div class="card o">
    <div class="kv"><span>Modèle</span><span>${esc(v.modele || "à compléter")}</span></div>
    <div class="kv"><span>Compteur</span><span>${odo ? esc(km(odo)) : "à compléter"}</span></div>
    <div class="kv"><span>Dernier service</span><span>${v.dernierService ? esc(ddmmyy(v.dernierService)) : (hist[0] ? esc(ddmmyy(hist[0].date)) : "à compléter")}</span></div>
    ${v.achatKm ? `<div class="kv"><span>Achetée</span><span>${esc(ddmmyy(v.achatDate))} à ${esc(km(v.achatKm))}</span></div>` : ""}</div>
  <div class="sect">Au prochain service</div>
  <div id="taskList">${tasks.length ? tasks.map(t => `<div class="task${t.fait ? " done" : ""}"><input type="checkbox" data-task="${esc(t.id)}" ${t.fait ? "checked" : ""} aria-label="Fait : ${esc(t.texte)}">
    <div class="t"><div class="h">${esc(t.texte)} ${t.alerte && !t.fait ? '<span class="badge w">À vérifier</span>' : ""}</div>${t.detail ? `<div class="d">${esc(t.detail)}</div>` : ""}</div>
    <button class="icon-btn" data-deltask="${esc(t.id)}" aria-label="Supprimer la tâche">${icon("del","ic s")}</button></div>`).join("") : `<div class="empty">Rien de noté.</div>`}</div>
  <div class="addrow"><input id="newTask" placeholder="Ajouter une chose à faire" autocomplete="off" aria-label="Nouvelle tâche"><button class="btn ton" id="addTask">${icon("add","ic s")}Ajouter</button></div>
  <div class="sect">Déjà fait <button class="btn txt" id="addHist">${icon("add","ic s")}Noter</button></div>
  ${hist.length ? hist.map(h => `<div class="row" data-hist="${esc(h.id)}" role="button" tabindex="0"><div class="av">${icon("wrench","ic s")}</div><div class="t"><div class="h">${esc(h.travaux || "Entretien")}</div><div class="d">${esc([ddmmyy(h.date), h.odo ? km(h.odo) : null, h.garage].filter(Boolean).join(" · "))}</div></div><div class="amt">${h.chf != null ? esc(fmtN(h.chf,2)) : ""}</div></div>`).join("")
    : `<div class="empty">Aucun entretien noté. Touche « Noter » après un passage au garage, avec la photo de la facture.</div>`}
  ${id === "tipo" ? `<p class="note">Courroie et vidange : plan général Fiat pour le 1.4 T-Jet (courroie 120 000 km ou 6 ans, vidange 15 000 km ou 1 an), à confirmer avec ton garage.</p>` : ""}`;
}

function openHist(id, veh){
  const h = id ? S.hist.find(x => x.id === id) : null; H.id = h ? h.id : null; H.veh = h ? h.vehicule : (veh || "tipo"); F.inv = null; clearShot("shotI","inI");
  $("histTitle").textContent = h ? "Modifier l'entretien" : "Entretien fait"; $("histDel").hidden = !h;
  $("hVeh").innerHTML = Object.keys(S.veh).map(k => `<option value="${esc(k)}">${esc(S.veh[k].nom || k)}</option>`).join(""); $("hVeh").value = H.veh; H.nextDate = null;
  $("hDate").value = h ? h.date : today(); $("hOdo").value = h ? h.odo || "" : (H.veh === "tipo" ? tipoOdo() || "" : (S.veh[H.veh]||{}).compteur || "");
  $("hGarage").value = h ? h.garage || "" : ""; $("hWork").value = h ? h.travaux || "" : ""; $("hChf").value = h && h.chf != null ? h.chf : "";
  $("hNextKm").value = h ? h.prochainKm || "" : ""; $("hNextWork").value = h ? h.prochainTravaux || "" : "";
  $("readInv").disabled = true; $("invMsg").textContent = ""; $("histMsg").textContent = "";
  openSheet("sh-hist");
}
