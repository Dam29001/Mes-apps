// Olympe · fiche Séance (chrono, étapes, Max, historique), ouverte depuis Accueil et Programme
// Chargé avant le script principal de index.html : ces fonctions utilisent
// ses variables (S, $, esc…) au moment où elles sont appelées.

function openLog(id){ const l = S.logs.find(x => x.id === id); if (!l) return; if (l.wod === "max") openMax({ logId: l.id }); else openWod(l.wod, { logId: l.id }); }

function stepsOf(w, mode){
  const g = G[w]; if (!g || !g.ex || !g.ex.length || g.nos) return [];
  const list = mode === "2x2" && g.alt ? g.alt : g.ex;
  const lbl = (q, k) => { let n = exI(k === "pullups" && g.pull ? "tirage" : k)[0];
    if (typeof q === "string" && /m\b/.test(q)) n = n.replace(/\s*\d+\s*m$/, "");
    return q === "" || q == null ? n : q + " " + n; };
  const rest = q => { const m = /repos\s+(\d+)\s*(s|min)\b/.exec(q); return { l: q, rest: 1, dur: m && !/,/.test(q) ? +m[1] * (m[2] === "min" ? 60 : 1) : 0 }; };
  const out = [];
  if (g.lad) {
    const rep = Math.max(1, ...list.map(x => x[4] || 1));
    for (let r = 0; r < rep; r++) g.lad.forEach((v, i) => list.forEach(([q, k]) => {
      if (!k) { if (i < g.lad.length - 1) out.push(rest(q)); return; }
      const qq = q === "" ? v : q; out.push({ l: lbl(qq, k), k, n: typeof qq === "number" ? qq : 0, rd: r * g.lad.length + i }); }));
    return fillRd(out);
  }
  const R = g.r || 1;
  const items = list.map(([q, k, mult]) => { const pat = typeof q === "string" && /^\d+(-\d+)+$/.test(q) ? q.split("-") : null; return { q, k, n: pat ? pat.length : (mult || R), pat }; });
  const groups = []; for (const it of items) { const L = groups[groups.length - 1]; if (L && L.n === it.n) L.items.push(it); else groups.push({ n: it.n, items: [it] }); }
  groups.forEach((gr, gi) => { for (let r = 0; r < gr.n; r++) gr.items.forEach((it, ii) => {
    if (!it.k) { const lastOne = gi === groups.length - 1 && r === gr.n - 1 && ii === gr.items.length - 1; if (!lastOne) out.push(rest(it.q)); return; }
    const qq = it.pat ? +it.pat[r] : it.q; out.push({ l: lbl(qq, it.k), k: it.k, n: typeof qq === "number" ? qq : 0, rd: groups.length === 1 ? r : null }); }); });
  return fillRd(out);
}

function fillRd(out){ let last = null; for (const x of out) { if (x.rd == null && x.rest && last != null) x.rd = last; else if (x.rd != null) last = x.rd; }
  const n = new Set(out.filter(x => x.rd != null).map(x => x.rd)).size; out.nR = n > 1 ? n : 0; return out; }

function bestSplitLog(w, mode, n){ return S.logs.filter(l => l.wod === w && !l.skip && l.splits && l.splits.length === n && ((l.mode === "2x2") === (mode === "2x2"))).sort((a,b) => a.sec - b.sec)[0] || null; }

async function wake(on){ try { if (on && navigator.wakeLock && !lock) { lock = await navigator.wakeLock.request("screen"); lock.addEventListener("release", () => { lock = null; }); } if (!on && lock) { await lock.release(); lock = null; } } catch(e) { lock = null; } }

const v100 = (v, max) => v / max * 100;

function drawWatch(){
  const cur = O.wod, mine = W.wod === cur, e = mine ? elapsed() : 0, g = G[cur] || {};
  $("sh-wod").classList.toggle("running", mine && W.run);
  if (mine && W.run && UI.wtab !== "go") setWTab("go");
  setTxt($("clock"), fmt(e));
  setTxt($("wGo"), mine && W.run ? "Pause" : mine && e > 0 ? "Reprendre" : "Démarrer");
  setTxt($("rounds"), mine && W.rounds ? `Round ${W.rounds} terminé` : (W.wod && !mine && (W.run || W.acc) ? `Chrono en cours sur ${wodName(W.wod)} : il sera remis à 0` : ""));
  const marks = [g.gh, g.pb].filter(x => x != null), max = Math.max(...marks, e, 60) * 1.08;
  $("raceFill").style.width = Math.min(e / max * 100, 100) + "%";
  const rk = cur + "|" + max.toFixed(1); if ($("race").dataset.k !== rk) { $("race").dataset.k = rk;
  $("race").querySelectorAll(".mk").forEach(m => m.remove());
  const add = (v, cls, txt) => { if (v == null) return; const m = document.createElement("div"); m.className = "mk " + cls; m.style.left = v100(v, max) + "%"; const s = document.createElement("span"); s.textContent = txt; m.append(s); $("race").append(m); return s; };
  if (g.gh != null && g.pb != null && g.gh === g.pb) add(g.pb, "pb", "PB = Ghost " + fmt(g.pb)).style.transform = `translateX(-${v100(g.pb, max)}%)`; // texte long : reste dans la barre, où que soit le repère
  else { add(g.gh, "gh", "Ghost " + fmt(g.gh)); add(g.pb, "pb", "PB " + fmt(g.pb)); } }
  $("race").hidden = !marks.length || O.mode === "2x2";
  drawStep(mine, e);
}

function flashRound(r, n){ const f = $("rndFlash"); if (!f) return; f.innerHTML = `<b>Round ${r}</b><span>sur ${n}</span>`; f.classList.remove("on"); void f.offsetWidth; f.classList.add("on");
  try { navigator.vibrate && navigator.vibrate([80, 60, 80]); } catch(e) {} }

function drawStep(mine, e){
  const st = stepsOf(O.wod, O.mode), b = $("wStep");
  if (st.length < 2 || (mine && W.sm !== O.mode && W.marks.length)) { b.hidden = true; $("watch").querySelector(".marches")?.remove(); b.dataset.sig = ""; $("wUndo").hidden = true; $("wRound").hidden = false; return; }
  $("wRound").hidden = true; b.hidden = false;
  const i = mine ? Math.min(W.marks.length, st.length - 1) : 0, cur = st[i], nxt = st[i + 1];
  const since = mine ? e - (W.marks.length ? W.marks[W.marks.length - 1] : 0) : 0;
  if (mine && W.run && cur.rest && cur.dur && since >= cur.dur) { beep(); return tapStep(); }
  const bl = bestSplitLog(O.wod, O.mode, st.length), ref = bl ? bl.splits[i] : null;
  const timeTxt = cur.rest && cur.dur ? fmt(Math.max(0, Math.ceil(cur.dur - since))) : fmt(since);
  const stepId = O.wod + ":" + O.mode + ":" + i;
  const changed = b.dataset.stepId !== stepId;
  const nR = st.nR, rd = cur.rd != null ? cur.rd : null;
  const sig = [stepId, mine, W.run, mine && e > 0, ref].join("|");
  if (mine && W.run && nR && rd !== lastRd) { if (lastRd != null && rd > lastRd) flashRound(rd + 1, nR); lastRd = rd; }
  if (!(mine && W.run)) lastRd = mine && W.marks.length ? rd : null;
  // Même étape, même état : seul le temps change, on ne réécrit pas le bouton.
  if (b.dataset.sig === sig) { setTxt(b.querySelector(".st"), timeTxt); $("wUndo").hidden = !(mine && W.marks.length); return; }
  b.dataset.sig = sig; b.dataset.stepId = stepId;
  b.className = "step" + (cur.rest ? " rest" : "") + (changed ? " fresh" : "");
  b.disabled = !(mine && W.run);
  const rh = nR ? `<span class="srnd">Tour ${rd + 1} sur ${nR}, étape ${i + 1} sur ${st.length}</span><span class="sdots">${Array.from({ length: nR }, (_, j) => `<i class="${j < rd ? "on" : j === rd ? "cur" : ""}"></i>`).join("")}</span>` : "";
  const m = cur.n && !cur.rest && cur.l.startsWith(cur.n + " ") ? cur.l.slice(String(cur.n).length + 1) : "";
  const gros = m ? `<span class="q">${cur.n}</span><span class="sb">${esc(m)}</span>` : `<span class="sb">${esc(cur.l)}</span>`;
  const mar = $("watch").querySelector(".marches"); if (mar) mar.remove();
  if (nR > 1) $("watch").insertAdjacentHTML("beforeend", escalier(O.wod, O.mode, mine ? W.marks.length : 0));
  b.innerHTML = rh + `<span class="sk">Étape ${i + 1} / ${st.length}${ref != null ? " · meilleur " + esc(fmt(ref)) : ""}</span>${gros}<span class="st">${esc(timeTxt)}</span>`
    + `<span class="sn">${!(mine && W.run) ? (mine && e > 0 ? "En pause" : "Démarre le chrono, puis touche ici à chaque exercice fini") : cur.rest && cur.dur ? "Repos : passe tout seul à la fin, ou touche pour sauter" : nxt ? "Touche quand c'est fini, puis " + esc(nxt.l) : "Dernière étape : touche pour finir le workout"}</span>`;
  b.setAttribute("aria-label", `${nR ? "Round " + (rd + 1) + " sur " + nR + ", " : ""}étape ${i + 1} sur ${st.length} : ${cur.l}. Touche quand c'est fini.`);
  $("wUndo").hidden = !(mine && W.marks.length);
}

function tapStep(){
  if (W.wod !== O.wod || !W.run) return;
  const st = stepsOf(O.wod, O.mode); if (W.marks.length >= st.length) return;
  W.sm = O.mode; W.marks.push(elapsed()); try { navigator.vibrate && navigator.vibrate(40); } catch(e) {}
  saveW();
  if (W.marks.length === st.length) {
    W.acc += Date.now() - W.start; W.run = false; W.start = null; saveW(); wake(false); beep();
    $("lTime").value = fmt(elapsed()); preview(); drawWatch();
    $("lSave").textContent = "Confirmer le WOD";
    toast("Workout fini : " + fmt(elapsed()) + " · coche les exercices faits en facile, puis confirme");
    setTimeout(() => { const w = $("easyEx"); (w && !w.hidden ? $("easyLbl") : $("lSave")).scrollIntoView({ behavior: RM() ? "auto" : "smooth", block: "start" }); }, 350);
    return;
  }
  drawWatch();
}

function drawEasy(){ const box = $("easyEx"); if (!box) return; const ks = exKeys(); O.easy = O.easy.filter(k => ks.includes(k));
  box.innerHTML = ks.map(k => `<button class="chip e" data-eex="${esc(k)}" aria-pressed="${O.easy.includes(k)}">${esc(exName(k, O.wod))}</button>`).join("");
  box.hidden = $("easyLbl").hidden = !ks.length; }

function setVer(star){ O.star = star; document.querySelectorAll("[data-ver]").forEach(b => b.setAttribute("aria-pressed", String((b.dataset.ver === "star") === star))); preview(); }

function openWod(wod, o){
  const g = G[wod]; if (!g) return;
  const l = o.logId ? S.logs.find(x => x.id === o.logId) : null;
  Object.assign(O, { wod, slot: o.slot || (l && l.plan) || null, logId: l ? l.id : null });
  const d = o.date || (l && l.date);
  $("wodTitle").textContent = g.n;
  const bn = $("wodBanner"); bn.querySelectorAll("img,.avt,.stamp").forEach(x => x.remove()); bn.insertAdjacentHTML("afterbegin", avImg(wod)+stamp(wod));
  $("wodKick").textContent = [O.slot ? WD[dObj(O.slot.split("|")[0]).getDay()] + " " + ddmm(O.slot.split("|")[0]) : null, refLine(wod)].filter(Boolean).join(" · ");
  O.mode = l ? (l.mode === "2x2" ? "2x2" : "std") : modeOf(wod);
  wodBodyRender(!l);
  $("lDate").value = l ? l.date : (d && d <= today() ? d : today());
  $("lTime").value = l && l.sec ? fmt(l.sec) : "";
  $("lNote").value = l ? l.note || "" : "";
  O.easy = l ? (Array.isArray(l.easy) ? l.easy.filter(k => typeof k === "string") : []) : (g.pull ? ["pullups"] : []);
  setVer(l ? !!l.star : !g.pull); drawEasy();
  $("lDel").hidden = !l; $("lCancel").hidden = !!l;
  $("lSave").textContent = l ? "Enregistrer les changements" : "Enregistrer";
  $("lMsg").textContent = ""; $("lMsg").className = "msg";
  renderWodHist();
  setWTab("go"); openSheet("sh-wod"); drawWatch(); preview();
}

function wodBodyRender(open){
  const g = G[O.wod], m = O.mode;
  $("wodBody").innerHTML = (g.alt ? `<div class="seg mini" role="group" aria-label="Version"><button data-smode="std" aria-pressed="${m === "std"}">Standard</button><button data-smode="2x2" aria-pressed="${m === "2x2"}">2x2 · sans course</button></div>` : "")
    + `<details class="wo"${open ? " open" : ""}><summary><span>Le workout${m === "2x2" ? " · 2x2" : ""}</span><span style="color:var(--ink2)">${icon("chev","ic s")}</span></summary><div class="b">${roundsHtml(g, m)}${(m === "2x2" ? `<div class="easybox" style="background:var(--goldc);color:var(--gold)">2x2 : ${esc(g.alt2)} Temps à part : ne compte pas pour les PB 2014, points ×0,8.</div>` : "") + (g.pull ? `<div class="easybox">Sans barre : tirage haltères poitrine sur banc incliné (30-45°, ventre contre le dossier, monter en 1 s, tenir 1 s, descendre en 2 s). 1 tirage = 1 traction : version facile, sans ★.</div>` : "")}</div></details>`;
}

function setWTab(t){ UI.wtab = t; document.querySelectorAll("[data-wtab]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.wtab === t))); $("wGoPane").hidden = t !== "go"; $("wodHist").hidden = t !== "ins"; if (t === "ins") renderWodHist(); }

function splitTable(w){
  const withS = S.logs.filter(l => l.wod === w && !l.skip && l.splits && l.splits.length > 1).sort((a,b) => (b.date + (b.at||"")).localeCompare(a.date + (a.at||"")));
  if (!withS.length) return "";
  const last = withS[0], st = stepsOf(w, last.mode);
  if (st.length !== last.splits.length) return "";
  const same = withS.filter(l => l.splits.length === last.splits.length && l.mode === last.mode);
  const prev = same.slice(1).sort((a,b) => a.sec - b.sec)[0] || null;
  const fastest = last.splits.map((_, i) => Math.min(...same.map(l => l.splits[i])));
  const rows = st.map((x, i) => { const a = last.splits[i], b = prev ? prev.splits[i] : null, d = b != null ? a - b : null;
    return `<tr><td>${esc(x.l)}</td><td>${esc(fmt(a))}</td><td>${b != null ? esc(fmt(b)) : "—"}</td><td class="${d == null ? "" : d < 0 ? "up" : d > 0 ? "dn" : ""}">${d == null ? "" : (d < 0 ? "−" : "+") + esc(fmt(Math.abs(d)))}</td><td>${esc(fmt(fastest[i]))}</td></tr>`; }).join("");
  // slowest exercise type vs its share
  const byEx = {}; st.forEach((x, i) => { if (x.rest) return; const k = x.l.replace(/^[\d,.\s×m km]+/, "").trim() || x.l; byEx[k] = (byEx[k] || 0) + last.splits[i]; });
  const tot = Object.values(byEx).reduce((a,b) => a + b, 0) || 1;
  const share = Object.entries(byEx).sort((a,b) => b[1] - a[1]).map(([k, v]) => `<div class="ex"><span class="q">${Math.round(v / tot * 100)} %</span><span class="n">${esc(k)}<small class="tot">${esc(fmt(v))}</small></span></div>`).join("");
  return `<details class="wo"><summary><span>Détail des ${st.length} étapes</span><span style="color:var(--ink2)">${icon("chev","ic s")}</span></summary><div class="b"><div class="scroll"><table class="splits"><thead><tr><th>Étape</th><th>Dernier</th><th>Meilleur</th><th>Écart</th><th>Record</th></tr></thead><tbody>${rows}</tbody></table></div></div></details>`;
}

function renderWodHist(){
  const w = O.wod, g = G[w], el = $("wodHist"); if (!g || !el) return;
  const all = S.logs.filter(l => l.wod === w && !l.skip && l.sec).sort((a,b) => (b.date + (b.at||"")).localeCompare(a.date + (a.at||"")));
  const nSt = stepsOf(w, "std").length;
  if (!all.length) { el.innerHTML = `<div class="card"><div style="font-size:16px">Pas encore de séance</div><p class="note" style="margin:6px 0 0">Note ton premier ${esc(g.n)} : tu verras ici ton évolution${nSt > 1 ? ", et avec le chrono étape par étape, ton temps sur chaque exercice et chaque round" : ""}.</p></div>`; return; }
  const std = all.filter(l => l.mode !== "2x2"), x2 = all.filter(l => l.mode === "2x2");
  const bS = best(w), b2 = best(w, "2x2"), last = all[0], prevSame = all.slice(1).find(l => (l.mode === "2x2") === (last.mode === "2x2"));
  const m = bS ? medal(w, bS.sec, true) : null;
  const d = (a, b) => a - b, sgn = v => (v < 0 ? "−" : "+") + fmt(Math.abs(v));
  const kpi = (l, v, s, cls) => `<div class="kpi"><div class="l">${l}</div><div class="v">${v}</div>${s ? `<div class="s ${cls || ""}">${s}</div>` : ""}</div>`;
  const gap = bS ? (g.pb != null ? "vs PB " + sgn(d(bS.sec, g.pb)) : "PB conquis") + (g.gh != null ? " · Ghost " + sgn(d(bS.sec, g.gh)) : "") : "pas encore de ★";
  const trend = prevSame ? d(last.sec, prevSame.sec) : null;
  const pts = realLogs().filter(l => l.wod === w).reduce((a, l) => a + points(l), 0);
  let html = `<div class="kpis">
    ${kpi("Meilleur ★" + (m ? " " + MEDAL[m][0] : ""), bS ? esc(fmt(bS.sec)) : "—", esc(gap), bS && g.pb != null && bS.sec < g.pb ? "up" : "")}
    ${kpi("Dernière · " + esc(ddmm(last.date)), esc(fmt(last.sec)), trend == null ? (last.star ? "★" : "facile") : esc(sgn(trend)) + " vs la fois d'avant", trend == null ? "" : trend < 0 ? "up" : trend > 0 ? "dn" : "")}
    ${kpi("Séances", all.length, `${all.filter(l => l.star).length} en ★ · ${all.filter(l => !l.star).length} facile${x2.length ? " · " + x2.length + " en 2x2" : ""}`)}
    ${kpi("Points gagnés", esc(fmtN(pts)), esc(fmt(all.reduce((a, l) => a + l.sec, 0))) + " d'effort")}
    ${b2 ? kpi("Meilleur 2x2", esc(fmt(b2.sec)), "comparé aux 2x2 seulement") : ""}
    ${std.length >= 2 ? kpi("Moyenne standard", esc(fmt(std.reduce((a, l) => a + l.sec, 0) / std.length)), std.length + " séances") : ""}
  </div>`;
  html += exInsight(w, all);
  const max = Math.max(...all.map(l => l.sec), g.gh || 0, g.pb || 0);
  html += `<div class="sect"><b>Historique</b><span>touche pour modifier</span></div><div class="card" style="padding:8px 14px">` + all.map(l => `<div class="hist" data-log="${esc(l.id)}" role="button" tabindex="0"><span style="width:44px">${esc(ddmm(l.date))}</span>
    <div class="hb"><span class="${l.star ? "" : "e"}" style="width:${l.sec / max * 100}%"></span></div><span style="width:64px;text-align:right">${esc(fmt(l.sec))}</span><span style="width:34px">${l.mode === "2x2" ? "2x2" : ""}${l.star ? "★" : ""}${(MEDAL[medal(w, l.sec, l.star, l.mode)] || [""])[0]}</span></div>`).join("") + `</div>`;
  el.innerHTML = html;
}

function exInsight(w, all){
  const withS = all.filter(l => l.splits && l.splits.length > 1);
  if (!withS.length) return stepsOf(w, "std").length > 1 ? `<div class="sect"><b>Par exercice</b></div><div class="card"><p class="note" style="margin:0">Lance le chrono étape par étape et touche à chaque exercice fini : à la prochaine séance, tu verras ici ton temps par exercice, ta vitesse par répétition et tes rounds.</p></div>` : "";
  const last = withS[0], st = stepsOf(w, last.mode);
  if (st.length !== last.splits.length) return "";
  const same = withS.filter(l => l.mode === last.mode && l.splits.length === st.length);
  const prev = same[1] || null;
  const per = l => { const o = {}; st.forEach((x, i) => { if (x.rest) return; const k = x.k; o[k] = o[k] || { t: 0, n: 0, l: x.l }; o[k].t += l.splits[i]; o[k].n += x.n || 0; }); return o; };
  const P = same.map(per), cur = P[0], pv = prev ? P[1] : null, keys = Object.keys(cur).sort((a, b) => cur[b].t - cur[a].t);
  const work = Object.values(cur).reduce((a, v) => a + v.t, 0) || 1;
  const nm = k => exI(k === "pullups" && G[w].pull ? "tirage" : k)[0];
  let h = `<div class="sect"><b>Par exercice</b><span>${esc(ddmm(last.date))}${prev ? " vs " + esc(ddmm(prev.date)) : ""}</span></div><div class="card" style="padding:4px 16px">` + keys.map(k => {
    const c = cur[k], bestT = Math.min(...P.map(o => o[k] ? o[k].t : Infinity)), avg = P.reduce((a, o) => a + (o[k] ? o[k].t : 0), 0) / P.length;
    const dv = pv && pv[k] ? c.t - pv[k].t : null;
    return `<div class="exi"><div class="t"><b>${esc(nm(k))}</b><span>${esc(fmt(c.t))} · ${Math.round(c.t / work * 100)} %</span></div>
      <div class="m">${c.n ? c.n + " rép · " + (c.t / c.n).toFixed(1).replace(".", ",") + " s/rép · " : ""}record ${esc(fmt(bestT))}${P.length > 1 ? " · moyenne " + esc(fmt(avg)) : ""}${dv != null ? ` · <span class="${dv < 0 ? "up" : dv > 0 ? "dn" : ""}">${esc((dv < 0 ? "−" : "+") + fmt(Math.abs(dv)))}</span>` : ""}</div>
      <div class="bar"><span style="width:${c.t / work * 100}%"></span></div></div>`; }).join("") + `</div>`;
  const rds = {}; st.forEach((x, i) => { if (x.rest || x.rd == null) return; rds[x.rd] = (rds[x.rd] || 0) + last.splits[i]; });
  const rk = Object.keys(rds).map(Number).sort((a, b) => a - b);
  if (rk.length > 1) {
    const mx = Math.max(...rk.map(r => rds[r])), first = rds[rk[0]], lastR = rds[rk[rk.length - 1]];
    const slow = rk.reduce((a, r) => rds[r] > rds[a] ? r : a, rk[0]);
    const lad = G[w].lad;
    h += `<div class="sect"><b>Par round</b><span>sans les repos</span></div><div class="card" style="padding:8px 14px">` + rk.map(r => `<div class="rbar"><span class="n">Round ${r + 1}${lad ? " · " + lad[r % lad.length] : ""}</span><div class="hb"><span style="width:${rds[r] / mx * 100}%"></span></div><span class="v">${esc(fmt(rds[r]))}</span></div>`).join("")
      + `<p class="note" style="margin:6px 0 0">${lad ? "Les rounds raccourcissent (échelle) : regarde surtout la vitesse par répétition ci-dessus." : `Round le plus lent : ${slow + 1}. ${lastR > first * 1.15 ? "Ton rythme chute de " + Math.round((lastR / first - 1) * 100) + " % entre le 1er et le dernier round : pars un peu moins vite." : "Rythme régulier du début à la fin."}`}</p></div>`;
  }
  return h + splitTable(w);
}

function preview(){
  const sec = toSec($("lTime").value), w = O.wod, g = G[w]; if (!g) return;
  if (!sec) { $("lPrev").textContent = $("lTime").value.trim() ? "Format : 22:29 ou 1:17:30." : "Entre ton temps, ou touche « Prendre le chrono »."; return; }
  const m = medal(w, sec, O.star, O.mode), p = points({ wod: w, sec, star: O.star, mode: O.mode });
  const vs = O.mode === "2x2" ? "Version 2x2 : comparée seulement à tes autres 2x2." : [g.gh != null ? (sec < g.gh ? "Ghost battu de " + fmt(g.gh - sec) : "Ghost +" + fmt(sec - g.gh)) : null,
    g.pb != null ? (sec < g.pb ? "PB battu de " + fmt(g.pb - sec) : "PB +" + fmt(sec - g.pb)) : null].filter(Boolean).join(" · ");
  $("lPrev").innerHTML = `${O.mode === "2x2" ? "2x2 · " : ""}${O.star ? "★ Standard" : "Facile, sans ★" + (O.easy.length ? " (" + esc(O.easy.map(k => exName(k, w)).join(", ")) + ")" : "")} · <b>${p} pts</b>${m ? " · " + medalBadge(m, w) : ""}<br><span style="color:var(--ink2)">${esc(vs)}${!O.star && m === null && g.pb != null && sec < g.pb ? " · sans ★ ça ne compte pas comme PB" : ""}</span>`;
}

function beep(){ try { if (!actx) return; const o = actx.createOscillator(), g = actx.createGain(); o.frequency.value = 880; o.connect(g); g.connect(actx.destination); g.gain.value = .25; o.start(); o.stop(actx.currentTime + .6); } catch(e) {} try { navigator.vibrate && navigator.vibrate([300,100,300]); } catch(e) {} }

function mLeft(){ return M.run ? Math.max(0, (M.end - Date.now()) / 1000) : M.left; }

function drawMax(){ const l = mLeft(); $("mClock").textContent = fmt(Math.ceil(l)); $("mGo").textContent = M.run ? "Pause" : l < 300 && l > 0 ? "Reprendre" : "Démarrer";
  const e = MAXEX.find(x => x[0] === M.ex); $("mWhat").textContent = l <= 0 ? `Fini : note tes ${e[1].toLowerCase()} ci-dessous` : `${e[1]} · PB ${e[2]} · Ghost ${e[3]}`;
  if (M.run && l <= 0) { M.run = false; M.left = 0; clearInterval(mTick); wake(false); beep(); const f = $("mx_" + M.ex); if (f) f.focus(); }
  document.querySelectorAll("[data-mex]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.mex === M.ex))); }

function openMax(o){
  const l = o.logId ? S.logs.find(x => x.id === o.logId) : null;
  Object.assign(M, { slot: o.slot || (l && l.plan) || null, logId: l ? l.id : null });
  if (!M.run) { M.left = 300; }
  $("mPick").innerHTML = MAXEX.map(([k, n]) => `<button class="chip" data-mex="${k}" aria-pressed="false">${esc(n)}</button>`).join("");
  $("mFields").innerHTML = MAXEX.map(([k, n, p, g]) => `<label class="field"><span>${esc(n)} · PB ${p} · Ghost ${g}</span><input id="mx_${k}" inputmode="numeric" pattern="[0-9]*" value="${l && l.vals && l.vals[k] ? esc(l.vals[k]) : ""}"></label>`).join("");
  $("mDate").value = l ? l.date : (o.date && o.date <= today() ? o.date : today());
  $("mDel").hidden = !l; $("mSkip").hidden = !(M.slot && !l); $("mMsg").textContent = "";
  openSheet("sh-max"); drawMax(); mPrev();
}

function mPrev(){ const v = mVals(), s = maxScore(v), n = Object.keys(v).length; $("mPrev").innerHTML = n ? `${n} / 7 tests · <b>${points({ wod: "max", vals: v })} pts</b> · ${s.gh} Ghost battus · ${s.pb} PB battus` : "Entre tes répétitions à la fin de chaque test."; }
