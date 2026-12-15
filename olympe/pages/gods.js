// Olympe · page Gods (liste, fiches, exercices) + cartes communes avec Programme
// Chargé avant le script principal de index.html : ces fonctions utilisent
// ses variables (S, $, esc…) au moment où elles sont appelées.

function godNotes(w){ const g = G[w], m = modeOf(w);
  return (m === "2x2" ? `<div class="easybox" style="background:var(--goldc);color:var(--gold)">2x2 : ${esc(g.alt2)} Temps à part : il ne compte pas pour les PB 2014, et les points sont ×0,8.</div>` : "")
    + (g.pull ? `<div class="easybox">Sans barre : tirage haltères, version facile.</div>` : ""); }

function maxList(){ return MAXEX.map(([k, n, p, g]) => `<div class="ex"><span class="q">5 min</span><span class="n">${esc(n)} <small style="color:var(--ink2)">PB ${p} · Ghost ${g}</small></span><a href="${esc(yt(k))}" target="_blank" rel="noopener">${icon("video")}Démo</a></div>`).join(""); }

function exPanel(w, slot){
  if (w === "max") return `<div class="xp">${maxList()}<div class="acts"><button class="btn gold" data-${slot ? "slot" : "max-new"}="${esc(slot || "")}">${icon("play","ic")}Faire les tests</button></div></div>`;
  const g = G[w], l = slot ? logFor(slot) : null, b = best(w);
  const lvl = `<div class="lvlrow">${g.f ? flames(g, 1) + `<span>${LVL[g.f]}${g.fo ? "" : " · estimé"}</span>` : "<span>Niveau non publié</span>"}${g.eq ? `<span class="eq">${esc(g.eq)}</span>` : ""}</div>`;
  if (g.nos) return `<div class="xp">${lvl}<p class="nos">${esc(g.nos)}</p><div class="acts"><button class="btn ton" data-start="${w}">${icon("play","ic")}Chrono libre</button></div></div>`;
  return `<div class="xp">${lvl}${modeSwitch(w)}
    ${g.pb == null && g.gh == null && !b ? "" : `<div class="refs"><div><div class="l">PB ★ 2014</div><div class="v">${g.pb != null ? esc(fmt(g.pb)) : "—"}</div></div><div><div class="l">Ghost</div><div class="v">${g.gh != null ? esc(fmt(g.gh)) : "—"}</div></div><div><div class="l">Record de saison</div><div class="v">${b ? esc(fmt(b.sec)) : "—"}</div></div></div>`}
    ${roundsHtml(g, modeOf(w))}${godNotes(w)}
    <div class="acts"><button class="btn gold" data-${slot ? "slot" : "start"}="${esc(slot || w)}">${icon("play","ic")}${l ? (l.skip ? "Noter quand même" : "Voir ou modifier") : "Démarrer"}</button></div></div>`;
}

function exList(g, mode){
  const list = mode === "2x2" && g.alt ? g.alt : g.ex, R = g.r || 1;
  const head = `<div class="exh"><span>${esc(g.cat)} · ${g.lad ? "échelle " + esc(g.lad.join("-")) : esc(g.sch)}</span><span>${g.pts} pts${g.est ? " (est.)" : ""}</span></div>`;
  return head + list.map(([q, k, mult, est, rep]) => {
    if (!k) return `<div class="ex rest"><span class="q"></span><span class="n">${esc(q)}</span></div>`;
    const n = mult || R; let qq = q, tot = "";
    if (g.lad && q === "") { qq = g.lad.join("-"); tot = "= " + g.lad.reduce((a,b) => a + b, 0) * (rep || 1) + (rep ? " (" + rep + " fois)" : ""); }
    else if (typeof q === "number" && n > 1) tot = `× ${n} = ${q * n}`;
    else if (typeof q !== "number" && n > 1) tot = `× ${n}`;
    const name = exI(k)[0];
    return `<div class="ex"><span class="q">${esc(qq)}</span><span class="n">${esc(name)}${k === "pullups" && g.pull ? ' <span class="badge e">→ tirage</span>' : ""}${est ? ' <span class="badge q">≈ estimé</span>' : ""}${tot ? `<small class="tot">${esc(tot)}</small>` : ""}</span>
      <a href="${esc(yt(k === "pullups" && g.pull ? "tirage" : k))}" target="_blank" rel="noopener" aria-label="Démo ${esc(name)}">${icon("video")}Démo</a></div>`; }).join("");
}

function roundsOf(g, mode){
  const list = mode === "2x2" && g.alt ? g.alt : g.ex;
  if (!list || !list.length) return null;
  if (g.lad) { const rep = Math.max(1, ...list.map(x => x[4] || 1)), out = [];
    for (let r = 0; r < rep; r++) g.lad.forEach(v => out.push(list.filter(x => x[1]).map(([q, k]) => [q === "" ? v : q, k])));
    return { rounds: out, rest: list.filter(x => !x[1]).map(x => x[0]).join(" · ") }; }
  const R = g.r || 1, pat = q => typeof q === "string" && /^\d+(-\d+)+$/.test(q) ? q.split("-").map(Number) : null;
  const ns = [...new Set(list.map(([q, k, mult]) => { const p = pat(q); return p ? p.length : (mult || R); }))];
  if (ns.length !== 1 || ns[0] < 2) return null;
  const N = ns[0], one = r => list.map(([q, k, , est]) => { const p = pat(q); return [p ? p[r] : q, k, , est]; });
  return { rounds: Array.from({ length: N }, (_, i) => i === N - 1 ? trimRest(one(i)) : one(i)), rest: "" };
}

function roundsHtml(g, mode){
  if (g.nos) return `<p class="nos">${esc(g.nos)}</p>`;
  const ro = roundsOf(g, mode); if (!ro) return exList(g, mode);
  const n = ro.rounds.length, tot = {};
  for (const r of ro.rounds) for (const [q, k] of r) if (k && typeof q === "number") tot[k] = (tot[k] || 0) + q;
  const nm = (k, q) => { const n = exI(k === "pullups" && g.pull ? "tirage" : k)[0]; return typeof q === "string" && /m\b/.test(q) ? n.replace(/\s*\d+\s*m$/, "") : n; };
  const head = `<div class="exh"><span>${esc(g.cat)} · ${n} rounds${g.lad ? " · " + esc(g.lad.join("-")) : ""}</span><span>${g.pts} pts${g.est ? " (est.)" : ""}</span></div>`;
  const body = ro.rounds.map((r, i) => `<div class="rnd"><div class="rh"><span>Round ${i + 1}</span><span>${i + 1} / ${n}</span></div>${r.map(([q, k, , est]) => !k
      ? `<div class="rl rest"><span class="q"></span><span class="n">${esc(q)}</span></div>`
      : `<div class="rl"><span class="q">${esc(q)}</span><span class="n">${esc(nm(k, q))}${est ? ' <span class="badge q">≈</span>' : ""}</span>${i === 0 ? `<a href="${esc(yt(k === "pullups" && g.pull ? "tirage" : k))}" target="_blank" rel="noopener" aria-label="Démo ${esc(nm(k))}">${icon("video")}Démo</a>` : ""}</div>`).join("")}</div>`
    + (ro.rest && i < n - 1 ? `<div class="rsep">${esc(ro.rest)}</div>` : "")).join("");
  const sum = Object.keys(tot).length ? `<div class="note" style="margin:8px 2px 0">Total : ${Object.entries(tot).map(([k, v]) => v + " " + esc(nm(k))).join(" · ")}</div>` : "";
  return head + body + sum;
}

function flames(g, big){ if (!g || !g.f) return ""; return `<span class="fl${big ? " big" : ""}" role="img" aria-label="Difficulté ${g.f} sur 3 : ${LVL[g.f]}${g.fo ? "" : " (estimé)"}">${[1,2,3].map(i => `<svg viewBox="0 0 24 24" class="${i <= g.f ? "on" : ""}"><path d="${FLAME}"/></svg>`).join("")}</span>`; }

function godCard(k){
  const g = G[k], b = best(k), n = realLogs().filter(l => l.wod === k).length, open = UI.open === k;
  const m = b ? medal(k, b.sec, true) : null;
  return `<button class="gcard" data-toggle="${k}" aria-expanded="${open}">${avImg(k)}${stamp(k)}${g.f ? `<span class="ftag">${flames(g)}</span>` : ""}
    ${m ? `<span class="tag badge ${m}">${MEDAL[m][0]}</span>` : S.view !== "programme" && inProg(k) ? `<span class="tag badge or">programme</span>` : g.pull ? `<span class="tag badge e">tractions</span>` : g.alt ? `<span class="tag badge q">2x2 dispo</span>` : g.nos ? `<span class="tag badge q">Coach</span>` : ""}
    <span class="cap"><span class="nm" style="display:block">${esc(g.n)}</span><span class="mt" style="display:block">${b ? "★ " + esc(fmt(b.sec)) : g.pb != null ? "PB " + esc(fmt(g.pb)) : g.gh != null ? "à conquérir" : esc(g.cat + (g.f ? " · " + LVL[g.f] : ""))}${n ? " · " + n + "×" : ""}</span></span></button>`;
}

function godDetail(k){ return `<div class="gdet" id="gdet"><div class="ghead"><h3>${esc(G[k].n)}</h3><button data-portrait="${k === 'metis3' ? 'metis' : k}">Portrait ${icon("chev")}</button></div>${exPanel(k, null)}</div>`; }

function cardGrid(keys, active) {
  const at = active ? keys.indexOf(UI.open) : -1;
  const after = at < 0 ? -1 : Math.min(at + 1 - at % 2, keys.length - 1);
  return keys.map((k,i) => godCard(k) + (i === after ? godDetail(keys[at]) : "")).join("");
}

function galleryResults(){
  const fold = text => text.toLocaleLowerCase("fr").normalize("NFD").replace(/[\u0300-\u036f]/g,"");
  const q = fold(UI.query.trim()), f = UI.flame || 0;
  const keys = pantheon.filter(k => (UI.godsTab === "all" || !!G[k].nw === (UI.godsTab === "new"))
    && (!f || (f === 4 ? !G[k].f : G[k].f === f))
    && fold(G[k].n).includes(q))
    .sort((a,b) => Number(!!G[a].nos)-Number(!!G[b].nos));
  $("godCount").textContent = keys.length + (keys.length === 1 ? " God" : " Gods");
  $("godList").innerHTML = keys.length ? cardGrid(keys, S.view === "gods") : '<p class="empty">Aucun God trouvé.</p>';
}

function renderGods(){
  const el = $("v-gods"), F = UI.flame || 0;
  const head = `<h2 class="screen-title">Panthéon <small id="godCount" aria-live="polite"></small></h2>
    <div class="seg collections" role="group" aria-label="Collection">${[["all","Tous"],["old","Classiques"],["new","Nouveaux"],["exo","Exercices"]].map(([v,l]) => `<button data-gtab="${v}" aria-pressed="${UI.godsTab===v}">${l}</button>`).join("")}</div>`;
  if (UI.godsTab === "exo") {
    el.innerHTML = head + '<div class="card">' + ["b50","b500","max"].map(w => {
      const b = w === "max" ? null : best(w);
      return rowX(w,"x:e:"+w,w === "max" ? "7 exercices · 5 min chacun · S1, S4, S9, S14" : refLine(w) + (w === "b500" ? " · finale le 14.3" : ""), "", b ? esc(fmt(b.sec)) : "",null);
    }).join("") + "</div>";
    return;
  }
  el.innerHTML = head + `<label class="find-god">${icon("search")}<input id="godQuery" aria-label="Rechercher un God" type="search" autocomplete="off" placeholder="Rechercher un God" value="${esc(UI.query)}"></label>
    <div class="chips fchips" role="group" aria-label="Difficulté">${[[0,"Tous"],[1,""],[2,""],[3,""],[4,"Sans niveau"]].map(([v,l]) => `<button class="chip" data-flame="${v}" aria-pressed="${F === v}">${l || flames({f:v,fo:1})}${v>=1 && v<=3 ? `<span class="sr">${LVL[v]}</span>` : ""}</button>`).join("")}</div>
    <div class="grid" id="godList"></div>`;
  galleryResults();
}
