// Olympe · page Accueil (briefing du jour, profil, coach)
// Chargé avant le script principal de index.html : ces fonctions utilisent
// ses variables (S, $, esc…) au moment où elles sont appelées.

function nextDay(){
  return DAYS.find(d => d.wods.some(w => !logFor(d.date + "|" + w))) || null;
}

// Une marche par tour : hauteur = travail du tour, ou tours restants quand ils sont tous égaux.
// fait = étapes finies (séance) ; sans lui, l'escalier est décoratif (accueil).
function escalier(w, mode, fait){
  const st = stepsOf(w, mode).filter(s => !s.rest || fait != null), g = G[w], T = new Map();
  st.forEach((s, i) => { const r = s.rd ?? 0, x = T.get(r) || { n: 0, i0: i, len: 0 }; x.n += s.n || 0; x.len++; T.set(r, x); });
  let L = [...T.values()];
  if (w === "max") L = Array.from({ length: 7 }, () => ({ n: 0 }));
  if (!L.length) L = [{ n: 0 }];
  const top = Math.max(...L.map(x => x.n)), egal = L.every(x => x.n === top), N = L.length;
  const ton = ["#db7a42", "#f6e7d6", "#e4cbb2", "#cdae92", "#b39072", "#997558"];
  return `<div class="marches" style="--c:${N}" role="img" aria-label="${N} tour${N > 1 ? "s" : ""}">${L.map((x, i) => {
    const h = N === 1 ? .16 : egal ? (N - i) / N : x.n / top, p = fait == null ? 0 : Math.max(0, Math.min(1, (fait - x.i0) / x.len));
    const nom = g && g.lad ? g.lad[i % g.lad.length] : N === 1 && x.n ? x.n : i + 1;
    return `<i class="${p === 1 ? "fini" : ""}" style="--i:${i};--h:${Math.round(22 + 78 * h)}%;--m:${ton[Math.min(i, 5)]};--p:${Math.round(p * 100)}%">${nom}</i>`; }).join("")}</div>`;
}

function briefing(w) {
  const g=G[w];
  if(!g) return '<div class="brief"><p>7 tests de 5 minutes</p><div><span>Sans matériel</span><span>100 pts de base</span></div></div>';
  const mode=modeOf(w), moves=stepsOf(w,mode).filter(s=>s.k);
  const kit=[];
  if(moves.some(s=>s.k==="pullups"))kit.push(g.pull?"Haltères et banc incliné":"Barre de traction");
  if(moves.some(s=>s.k==="hspushups"))kit.push("Mur");
  if(moves.some(s=>["run","sprint","burpeefrogs","lungewalk"].includes(s.k)))kit.push("Espace extérieur");
  const n=roundsOf(g,mode)?.rounds.length||g.r||1;
  const items=moves.filter(m=>m.rd===moves[0]?.rd).map(m=>g.lad?exI(m.k==="pullups"&&g.pull?"tirage":m.k)[0]:m.l);
  return `<div class="brief"><p>${esc(items.join(", "))}</p>
    <div><span>${n>1 ? n+' tours '+esc(g.lad ? ': '+g.lad.join(", ") : 'identiques') : 'Un seul passage'}</span><span>${kit.join(", ")||"Sans matériel"}</span></div></div>`;
}

function renderAccueil(st){
  const el = $("v-accueil"), t = today();
  if (!S.loaded) { el.innerHTML = `<div class="empty" id="loadMsg">Chargement de tes séances…</div>`; return; }
  const nd = nextDay();
  let hero = "";
  if (!nd) hero = `<div class="hero"><img src="avatars/zeus.webp" alt=""><div class="in"><div class="k">Programme terminé</div><h2>Bravo</h2><div class="s">Garde 2 Gods par semaine pour ne pas reperdre le niveau.</div></div></div>`;
  else {
    const todo = nd.wods.filter(w => !logFor(nd.date + "|" + w)), w0 = todo[0], d = dObj(nd.date), lab = dayLabel(nd);
    const others = todo.filter(w => w !== w0);
    const g = G[w0], day = d.toLocaleDateString("fr-CH",{weekday:"long",day:"numeric",month:"long"});
    const title = wodName(w0);
    const quand = `${anchor ? (nd.date<t?"Prévue le ":"")+esc(day) : "Jour 1, à ton rythme"}${lab ? ", "+esc(lab) : ""}`;
    hero = `<article class="stage"><div class="hero live">
      <div class="in"><div class="k date"><span>${quand}</span><span class="spec">${g ? flames(g) + esc(g.cat) : "7 tests de 5 min"}</span></div><h2 style="--n:${Math.max(title.length, 5)}">${esc(title)}</h2></div>
      <div class="perron"><div class="marbre"><img src="avatars/${AVF[w0] || 'atlas'}.webp" alt="" fetchpriority="high"></div>
      ${escalier(w0, modeOf(w0))}${stamp(w0)}
      ${AVF[w0] ? `<button class="expand" data-portrait="${w0 === 'metis3' ? 'metis' : w0}" aria-label="Avatar de ${esc(title)}"><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5m6 0h5v5m0 6v5h-5M9 20H4v-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button>` : ""}
      </div></div>
    <div class="todo">${briefing(w0)}
      <div class="s">${g ? `<div>Record 2014<b>${g.pb != null ? esc(fmt(g.pb)) : "—"}</b></div>${g.gh != null ? `<div>Ghost<b>${esc(fmt(g.gh))}</b></div>` : ""}<div>À gagner<b>${Math.round(g.pts*(modeOf(w0) === "2x2" ? .8 : 1))} pts</b></div>` : ""}</div><button class="btn gold go block" data-slot="${esc(nd.date + "|" + w0)}">${icon("play","ic")}Démarrer la séance</button>
      <button class="dtg" data-hdet aria-expanded="${!!UI.hdet}"><span>${UI.hdet ? "Masquer les exercices" : "Voir les exercices"}</span><span class="chev${UI.hdet ? " up" : ""}">${icon("chev","ic s")}</span></button>
      <div class="hdet${UI.hdet ? " open" : ""}"><div><div class="hdin">${w0 === "max" ? maxList() : modeSwitch(w0) + roundsHtml(G[w0], modeOf(w0)) + godNotes(w0)}</div></div></div></div></article>
    ${others.map(w => { const id = nd.date + "|" + w, l = logFor(id); return `<div class="card" style="padding:2px 16px">${rowX(w, "x:" + id, `${l && !l.skip ? "Fait" : "Puis"} · ${esc(refLine(w))}`, l && !l.skip ? "done" : "", l && l.sec ? esc(fmt(l.sec)) : "", id)}</div>`; }).join("")}`;
  }
  const w = curWeek(), mon = addDays(START, (w-1)*7);
  const wkDays = DAYS.filter(d => d.week === w);
  const doneDays = wkDays.filter(d => d.wods.every(x => { const l = logFor(d.date+"|"+x); return l && !l.skip; })).length;
  const days = Array.from({length:7}, (_, i) => { const ds = addDays(mon, i), dd = DAYS.find(x => x.date === ds);
    if (!dd) return `<div class="day${ds === t ? " td" : ""}">${WDL[dObj(ds).getDay()].slice(0,2)}<span class="av none"></span>${dObj(ds).getDate()}</div>`;
    const sts = dd.wods.map(x => slotState({ id: ds+"|"+x, date: ds })), done = sts.every(x => x === "done"), miss = sts.some(x => x === "miss");
    return `<button class="day${ds === t ? " td" : ""}${UI.day === ds ? " sel" : ""}" data-day="${ds}" aria-expanded="${UI.day === ds}" aria-label="${esc(WD[dObj(ds).getDay()] + " " + ddmm(ds) + " : " + dd.wods.map(wodName).join(" + ") + (done ? ", fait" : miss ? ", à noter" : ""))}">${WDL[dObj(ds).getDay()].slice(0,2)}${av(dd.wods.find(x=>!logFor(ds+"|"+x))||dd.wods[0], done ? "done" : miss ? "miss" : "")}${dObj(ds).getDate()}</button>`; }).join("");
  const selDay = UI.day ? DAYS.find(x => x.date === UI.day) : null;
  const dayPanel = selDay ? `<div class="card" style="padding:2px 16px">${selDay.wods.map(x => { const id = selDay.date + "|" + x, l = logFor(id), stt = slotState({ id, date: selDay.date });
    return rowX(x, "x:" + id, `${esc(WD[dObj(selDay.date).getDay()] + " " + ddmm(selDay.date))} · ${stt === "done" ? "fait" : stt === "miss" ? "à noter" : stt === "skip" ? "pas faite" : esc(refLine(x))}`, stt === "done" ? "done" : "", l && l.sec ? esc(fmt(l.sec)) : "", id); }).join("")}</div>` : "";
  const miss = SLOTS.filter(s => slotState(s) === "miss");
  const pct = Math.round((st.total - st.lv.from) / (st.lv.to - st.lv.from) * 100);
  const last = realLogs().slice().sort((a,b) => (b.date + (b.at||"")).localeCompare(a.date + (a.at||"")))[0];
  let lastHtml = "";
  if (last) { const m = last.wod === "max" ? null : medal(last.wod, last.sec, last.star, last.mode);
    lastHtml = `<div class="sect"><b>Dernière séance</b></div><div class="card last" data-log="${esc(last.id)}" role="button" tabindex="0" style="cursor:pointer">${av(last.wod)}
      <div style="flex:1"><div style="font-size:16px">${esc(wodName(last.wod))} ${m ? medalBadge(m, last.wod) : ""}</div><div class="note" style="margin:2px 0 0">${esc(WD[dObj(last.date).getDay()] + " " + ddmm(last.date))} · ${last.wod === "max" ? esc(maxScore(last.vals).pb + " PB battus") : (last.mode === "2x2" ? "2x2 · " : "") + (last.star ? "★" : "facile")} · ${points(last)} pts</div></div>
      <div class="amt" style="font-size:22px">${last.wod === "max" ? "" : esc(fmt(last.sec))}</div></div>`; }
  const featured = ["zeus","athena","ares","poseidon","rhea","aph","herakles","nyx"];
  el.innerHTML = hero + `
  ${levelGallery(st.lv.L)}
  <div class="sect headline"><b>Semaine ${w}${PHASE(w) ? " · " + esc(PHASE(w)) : ""}</b><button data-goto="programme">${doneDays}/${wkDays.length} jours validés ${icon("chev")}</button></div>
  <div class="days">${days}</div>${dayPanel}
  <div class="sect headline"><b>Panthéon</b><button data-goto="gods">Tout voir ${icon("chev")}</button></div>
  <div class="gallery">${featured.map(k => `<button class="bust" data-focus-god="${k}">${avImg(k)}${stamp(k)}<span>${esc(G[k].n)}</span></button>`).join("")}</div>
  <div class="sect headline"><b>Ma progression</b></div>
  <div class="tiles" style="margin-bottom:12px">
    <button class="tile" data-goto="progres" data-seg2="points"><div class="v">${st.lv.L}</div><div class="l">Niveau</div><div class="bar"><span style="width:${pct}%"></span></div></button>
    <button class="tile" data-goto="progres" data-seg2="records"><div class="v">${st.pbN}<small> /16</small></div><div class="l">PB battus</div><div class="bar"><span style="width:${st.pbN/16*100}%"></span></div></button>
    <button class="tile" data-goto="progres" data-seg2="semaines"><div class="v">${doneDays}<small> /${wkDays.length}</small></div><div class="l">Cette semaine</div><div class="bar"><span style="width:${wkDays.length ? doneDays/wkDays.length*100 : 0}%"></span></div></button>
  </div>
  ${miss.length ? `<div class="sect"><b>À noter</b><span>${miss.length} séance${miss.length > 1 ? "s" : ""}</span></div><div class="card" style="padding:2px 16px">${miss.slice(0,6).map(s => rowX(s.wod, "x:" + s.id, esc(WD[dObj(s.date).getDay()] + " " + ddmm(s.date)), "", '<span class="badge w">Noter</span>', s.id)).join("")}</div>` : ""}
  ${extrasHtml()}
  ${lastHtml}
  <p class="warn">Douleur à la poitrine pendant l'effort → stop et 144.</p>`;
}

function toggleRow(row){
  const k = row.dataset.exp; UI.exp = UI.exp === k ? null : k;
  document.querySelectorAll(".row.open").forEach(r => { r.classList.remove("open"); r.setAttribute("aria-expanded", "false"); r.querySelector(".chev")?.classList.remove("up");
    const n = r.nextElementSibling; if (n && n.classList.contains("xp")) n.remove(); });
  if (UI.exp !== k) return;
  row.classList.add("open"); row.setAttribute("aria-expanded", "true"); row.querySelector(".chev")?.classList.add("up");
  row.insertAdjacentHTML("afterend", exPanel(row.dataset.rw, row.dataset.rs || null));
}

function rowX(w, uid, sub, avc, right, slot){
  const open = UI.exp === uid;
  return `<div class="row${open ? " open" : ""}" data-exp="${esc(uid)}" data-rw="${esc(w)}"${slot ? ` data-rs="${esc(slot)}"` : ""} role="button" tabindex="0" aria-expanded="${open}">${av(w, avc)}
    <div class="t"><div class="h">${esc(wodName(w))} ${w !== "max" && G[w].pull ? '<span class="badge e">facile</span>' : ""}</div><div class="d">${sub}</div></div>
    <div class="amt">${right || ""}</div><span class="chev${open ? " up" : ""}">${icon("chev","ic s")}</span></div>${open ? exPanel(w, slot) : ""}`;
}

function profileCard(st){ const L = st.lv.L, x = subOf(L), ed = UI.pEdit;
  return `<div class="card prof"><button class="portrait-edit" ${ed ? "disabled" : ""} data-avatar-edit aria-label="Choisir mon avatar">${pAvatar(L, "big")}<span>Changer</span></button><div class="pt">
    ${ed ? `<label class="field" style="margin:0 0 6px"><span>Nom</span><input id="pName" value="${esc(profName())}" maxlength="30" autocomplete="off"></label><label class="field" style="margin:0 0 8px"><span>Pseudo</span><input id="pPseudo" value="${esc(profPseudo())}" maxlength="30" placeholder="ex. Damien le Spartiate" autocomplete="off"></label><div class="acts" style="margin:0"><button class="btn txt" data-pedit="0">Annuler</button><button class="btn gold" data-psave>Enregistrer</button></div>`
    : `<div class="pn">${esc(profName())}</div><div class="pp">${profPseudo() ? "@" + esc(profPseudo()) : "Ajoute un pseudo"}</div>
    <div class="pr">Niveau ${L} · ${esc(subName(x))}</div><button class="btn txt pe" data-pedit="1">Modifier</button>`}</div></div>`; }

function pAvatar(L, size){
  const key = S.prof?.avatar;
  if(!key || matchesRank(key))return crest(L,subOf(L).g,"big");
  const inner = avImg(key, "s");
  return `<span class="pav ${size || ""}${L ? "" : " l0"}"><span class="pin">${inner}</span><b class="pl">${L}</b></span>`; }

function coachHtml(){
  const c = S.coach; if (!c || typeof c !== "object") return "";
  const wk = Number(c.week) || 0; if (wk < curWeek() - 1) return "";
  const tips = Array.isArray(c.tips) ? c.tips.filter(t => typeof t === "string").slice(0, 6) : [];
  const wods = Array.isArray(c.wods) ? c.wods.filter(k => typeof k === "string" && G[k] && G[k].nw).slice(0, 4) : [];
  const why = c.why && typeof c.why === "object" ? c.why : {};
  const at = typeof c.at === "string" ? c.at.slice(0, 10) : "";
  return `  ${wods.length ? `<div class="sect"><b>Extra optionnel</b><span>choisi par le coach</span></div>
  <div class="card" style="padding:2px 16px">${wods.map(k => { const g = G[k], b = best(k); return rowX(k, "x:s:" + k, esc(typeof why[k] === "string" ? why[k].slice(0, 120) : g.cat + (g.f ? " · " + LVL[g.f] : "")) + (voteOf(k) < 0 ? ' · <span class="badge w">pas pour moi</span>' : ""), "", voteBtns(k) + (b ? `<small>${esc(fmt(b.sec))}</small>` : ""), null); }).join("")}</div>` : ""}`;
}

function extrasHtml(){
  const ch = coachHtml(); if (ch && S.coach.wods && S.coach.wods.length) return ch;
  const x = extras();
  if (x.off) return ch;
  if (!x.pick.length) return ch;
  const t = today(), todo = DAYS.some(d => d.date === t && d.wods.some(w => !logFor(d.date + "|" + w)));
  return ch + `<div class="sect"><b>Extra optionnel</b><span>Nouveaux Gods</span></div>
  <div class="card" style="padding:2px 16px">${x.pick.map(k => { const g = G[k], b = best(k);
    return rowX(k, "x:s:" + k, esc(g.cat + " · " + LVL[g.f] + (x.want.includes(g.cat) ? " · cible " + (CATFR[x.weak] || x.weak) : "")), "", voteBtns(k) + (b ? `<small>${esc(fmt(b.sec))}</small>` : ""), null); }).join("")}</div>`;
}

function extras(){
  const w = curWeek();
  if (w === 7 || w === 15) return { off: w === 7 ? "Hell Days : pas d'extra cette semaine, garde tout pour les 3 WOD par jour." : "Hell Week : pas d'extra, tout pour la finale." };
  const L = realLogs().filter(l => G[l.wod] && !G[l.wod].nw && !G[l.wod].exo && l.sec).sort((a,b) => b.date.localeCompare(a.date)).slice(0, 8);
  const stars = L.filter(l => l.star).length, rate = L.length ? stars / L.length : 0;
  const good = L.filter(l => { const m = medal(l.wod, l.sec, l.star, l.mode); return m === "or" || m === "argent"; }).length;
  const maxF = !L.length || rate < .5 ? 1 : good >= 2 ? 3 : 2;
  const byCat = {};
  for (const l of L) { const g = G[l.wod], ref = g.pb ?? g.gh; if (!ref) continue; const r = (l.sec / ref) * (l.star ? 1 : 1.3); (byCat[g.cat] = byCat[g.cat] || []).push(r); }
  let weak = null, wv = 0; for (const c in byCat) { const v = byCat[c].reduce((a,b) => a + b, 0) / byCat[c].length; if (v > wv) { wv = v; weak = c; } }
  const want = weak ? XCAT[weak] || [] : [];
  const cand = Object.keys(G).filter(k => { const g = G[k]; return voteOf(k) >= 0 && g.nw && !g.nos && g.ex.length && g.f && g.f <= maxF && !g.pull && !/barre|corde/.test(g.eq || ""); });
  const tried = k => realLogs().some(l => l.wod === k);
  const score = k => (voteOf(k) > 0 ? 2 : 0) + (want.includes(G[k].cat) ? 2 : 0) + (G[k].f === maxF ? 1 : 0) + (tried(k) ? 0 : 1);
  const pick = cand.sort((a,b) => score(b) - score(a) || hsh(a + w) - hsh(b + w)).slice(0, 3);
  const why = !L.length ? "Pas encore de résultat : niveau débutant pour commencer."
    : `${maxF === 1 ? "Moins de la moitié de tes dernières séances en ★ : on reste débutant." : maxF === 2 ? "Tu fais tes Gods en ★ : niveau intermédiaire." : "Tu bats ou frôles tes PB : tu peux viser avancé."}${weak ? ` Ton point faible en ce moment : ${CATFR[weak] || weak} (le plus loin de tes PB 2014).` : ""}`;
  return { pick, why, weak, want };
}
