// Olympe · page Progrès (niveaux, rangs, avatar, semaines)
// Chargé avant le script principal de index.html : ces fonctions utilisent
// ses variables (S, $, esc…) au moment où elles sont appelées.

function crest(L, key, size="") {
  const {ri,g}=subOf(L);
  const leaves=Array.from({length:9},(_,i)=>`<path transform="rotate(${-65+i*14} 60 60)" d="M13 60 Q3 57 5 44 Q14 50 13 60 M13 60 Q19 56 18 49 Q12 51 13 60"/>`).join("");
  const sprig=ri ? `<path d="M44 104Q-4 79 22 32" fill="none" stroke="currentColor" stroke-width="1.4"/>${leaves}` : '<path d="M24 29L12 45V75L24 91L19 73V47Z"/>';
  const sparks=ri===4 ? '<path class="ember" d="M23 88C-2 80 9 59 1 53Q10 57 12 65Q6 43 22 29C14 48 19 51 17 64Q16 77 23 88Z"/>' :
    ri===5 ? '<path d="M25 18L1 63L11 60L5 86L26 47L15 51Z"/>' : '';
  const crown=ri===3 || ri===6 ? `<path d="M41 19L36 6L49 12L60 1L71 12L84 6L79 19Q60 12 41 19Z" stroke="#6e471f"/><path fill="#925c26" d="M56 10L60 5L64 10L60 14Z"/>` : '';
  const rays=ri===6? Array.from({length:24},(_,i)=>`<path transform="rotate(${15*i} 60 60)" d="M58 14L60 0L62 14Z"/>`).join(""):'';
  return `<span class="crest tier-${ri} ${size}" style="--metal:${metals[ri]}" role="img" aria-label="${esc(subName(subOf(L)))} · niveau ${L}">
    <span class="core">${avImg(key||g||"aph", size === "large" ? "" : "s")}</span>
    <svg viewBox="0 0 120 120" fill="currentColor" aria-hidden="true">
    <g class="rays">${rays}</g>
    <g stroke="currentColor" fill="none"><circle cx="60" cy="60" r="41.5" stroke-width="2"/><circle cx="60" cy="60" r="45" stroke-dasharray="2 3.89"/></g>
    <g>${sprig}${sparks}</g><g transform="translate(120) scale(-1 1)">${sprig}${sparks}</g>${crown}
    <path class="gleam" fill="#fff9dd" d="M90 17L92 26L101 28L92 30L90 39L88 30L79 28L88 26Z"/>
    <path d="M40 101L60 89L80 101L60 119Z" fill="#171410" stroke="currentColor" stroke-width="2.5"/>
    <text x="60" y="110" text-anchor="middle" font-size="19" font-family="Arial" font-weight="bold">${L}</text></svg></span>`;
}

function matchesRank(key) {
  return !!key && subOf(activeLevel).g===(key==="metis3"?"metis":key);
}

function stamp(key) {
  return matchesRank(key)?crest(activeLevel,key,"stamp"):"";
}

function levelGallery(L){
  const st=stats(), x=subOf(L), next=nextSub(L);
  return `<button class="ladder-link" data-ranking>${crest(L,x.g,"small")}
    <span><strong>${esc(subName(x))} · Niv. ${L}</strong>
      <span class="meter"><span style="width:${100*(st.total-st.lv.from)/(st.lv.to-st.lv.from)}%"></span></span>
      <small>Encore ${fmtN(st.lv.to-st.total)} pts · ${next?esc(G[next.g].n):'Niveau '+(L+1)}</small>
    </span>${icon("chev","ic")}</button>`;
}

function showLevel(value=activeLevel){
  const L=Number(value), x=subOf(L), st=stats(), current=L===st.lv.L;
  if(!x)return;
  const next=nextSub(st.lv.L);
  picker.className="picker ladder";
  picker.innerHTML=`<header><h2 id="picker-title">Les rangs</h2>${closeControl}</header>
    <div class="rank-stage" style="--metal:${metals[x.ri]}">
      ${crest(L,x.g,"large")}
      <div class="rank-status">${current?"Ton rang":L<st.lv.L?"Débloqué":"Aperçu"} · Niveau ${L}</div>
      <h3>${esc(subName(x))}</h3>
      <div class="prize">${rewards[x.ri]} · ${current?fmtN(st.total)+" pts":L<st.lv.L?fmtN(need(L))+" pts":fmtN(need(L)-st.total)+" pts à gagner"}</div>
    </div>
    <button class="rank-return" data-ranking>${current?`Prochain niveau · ${next?esc(G[next.g].n):st.lv.L+1} dans ${fmtN(st.lv.to-st.total)} pts`:"Revenir à mon rang"}</button>
    ${RANKS.map((r,i)=>`<section><h4>${r.n}<small>${rewards[i]}</small></h4>
      ${r.subs.map(([sl,k])=>{
        const here=sl===subOf(st.lv.L).L, n=here?st.lv.L:sl;
        return `<button class="rank-row" data-ranking="${n}" aria-pressed="${n===L}">
         ${crest(n,k,"small")}<span>${esc(k?G[k].n:"Mortel")}<small>Niveau ${n} · ${fmtN(need(n))} pts</small></span>
         <small>${here?"Ton rang":sl<st.lv.L?"Acquis":fmtN(need(sl)-st.total)+" pts restants"}</small></button>`;
      }).join("")}</section>`).join("")}`;
  if(!picker.open)picker.showModal();
  picker.querySelector("[data-dismiss]").focus({preventScroll:true});
  picker.scrollTop=0;
}

function selectHero(key){
  if(!pantheon.includes(key))return;
  
  const g=G[key],name=titles[key]?.[0]||g.n;
  const order=[...roster,...pantheon.filter(k=>!roster.includes(k))];
  const at=offset=>order[(order.indexOf(key)+offset+order.length)%order.length];
  const chosen=S.prof?.avatar===key;
  picker.className="picker closeup";
  picker.innerHTML=`
    <div class="portrait-art">
      ${avImg(key)}${stamp(key)}
      <div class="portrait-top"><button data-all-faces><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" aria-hidden="true"><path d="M1 1h5v5H1zM10 1h5v5h-5zM1 10h5v5H1zM10 10h5v5h-5z"/></svg> Tous les avatars</button>${closeControl}</div>
      <button class="side left" data-portrait="${at(-1)}" aria-label="Portrait précédent">${icon("chev","ic")}</button>
      <button class="side right" data-portrait="${at(1)}" aria-label="Portrait suivant">${icon("chev","ic")}</button>
    </div>
    <div class="portrait-info">
      <h2 id="picker-title" aria-live="polite">${esc(name)}</h2>
      <div>${flames(g,1)} ${esc(g.cat)}${g.f ? " · "+esc(LVL[g.f]) : ""}</div>
    </div>
    <div class="choose">
      <div class="lineup">${[-2,-1,0,1,2].map(offset=>`<button class="face" data-portrait="${at(offset)}" aria-label="${esc(G[at(offset)].n)}" aria-pressed="${offset===0}">${avImg(at(offset), "s")}</button>`).join("")}</div>
      <button class="btn gold block" data-pick="${key}" ${chosen?"disabled":""}>${chosen?"Avatar équipé":"Équiper "+esc(name)}</button><p role="alert"></p>
    </div>`;
  if(!picker.open)picker.showModal();
  else picker.querySelector("[data-dismiss]")?.focus({preventScroll:true});
  picker.scrollTop=0;
  const art=picker.querySelector(".portrait-art");
  let origin;
  art.onpointerdown=e=>{if(e.isPrimary&&!e.target.closest("button"))origin=e;};
  art.onpointercancel=()=>{origin=null;};
  art.onpointerup=e=>{
    if(!origin||origin.pointerId!==e.pointerId)return;
    const dx=e.clientX-origin.clientX,dy=e.clientY-origin.clientY;
    origin=null;
    if(!picker.dataset.busy && Math.abs(dx)>Math.max(40,Math.abs(dy)*1.4))selectHero(at(dx>0?-1:1));
  };
}

function weekHtml(w, w0){
  const ds = DAYS.filter(d => d.week === w), sl = SLOTS.filter(s => s.week === w);
  const done = sl.filter(s => slotState(s) === "done").length;
  const isOpen = UI.wk[w] !== undefined ? UI.wk[w] : w === w0;
  return `<details class="wk${w === w0 ? " now" : ""}${w === 7 || w === 15 ? " hell" : ""}" data-wk="${w}"${isOpen ? " open" : ""}><summary><span class="wkn">${w}</span>
    <span class="t"><span class="h">Semaine ${w}${wkTag(w) ? " · " + esc(wkTag(w)) : ""}</span><span class="d">${esc(ddmm(addDays(START,(w-1)*7)))} → ${esc(ddmm(addDays(START,(w-1)*7+6)))} · ${done}/${sl.length}</span></span>
    <span class="wkdots">${sl.map(s => `<i class="${slotState(s) === "done" ? "on" : ""}"></i>`).join("")}</span></summary>
    <div class="body">${ds.map(d => { const lab = dayLabel(d); return d.wods.map(x => { const id = d.date+"|"+x, stt = slotState({ id, date: d.date }), l = logFor(id);
      const m = stt === "done" && x !== "max" ? medal(x, l.sec, l.star, l.mode) : null;
      const right = stt === "done" ? (x === "max" ? maxScore(l.vals).pb + " PB" : esc(fmt(l.sec)) + `<small>${l.mode === "2x2" ? "2x2 · " : ""}${l.star ? "★" : "facile"}${m ? " " + MEDAL[m][0] : ""}</small>`) : stt === "miss" ? '<span class="badge w">à noter</span>' : stt === "skip" ? "<small>pas faite</small>" : stt === "today" ? '<span class="badge or">aujourd\'hui</span>' : "";
      return rowX(x, "x:" + id, esc(WD[dObj(d.date).getDay()] + " " + ddmm(d.date)) + (lab ? " · " + esc(lab) : ""), stt === "done" ? "done" : "", right, id); }).join(""); }).join("")}</div></details>`;
}

function renderProgres(st){
  const el = $("v-progres"), s2 = UI.seg2, w0 = curWeek();
  let body = "";
  if (s2 === "semaines") body = Array.from({length:15}, (_, i) => weekHtml(i+1, w0)).join("");
  else if (s2 === "records") { const rt = UI.recTab || "old";
    const keys = rt === "exo" ? ["b50", "b500", "max"] : Object.keys(G).filter(k => !G[k].exo && !!G[k].nw === (rt === "new"));
    keys.sort((a, b) => wodName(a).localeCompare(wodName(b), "fr"));
    const q = (UI.rq || "").trim().toLowerCase();
    const rows = keys.map(w => { const hid = q && !wodName(w).toLowerCase().includes(q) ? " hidden" : "";
      let html;
      if (w === "max") { const ml = S.logs.filter(l => l.wod === "max" && !l.skip).sort((a,b) => b.date.localeCompare(a.date)); const s = ml.length ? maxScore(ml[0].vals) : null;
        html = rowX(w, "x:r:" + w, esc(refLine(w)), "", s ? s.pb + " PB<small>" + esc(ddmm(ml[0].date)) + "</small>" : "<small>pas encore</small>", null); }
      else { const b = best(w), b2 = G[w].alt ? best(w, "2x2") : null, m = b ? medal(w, b.sec, true) : null;
        const sub = G[w].nos ? "Structure pas publiée" : G[w].nw ? [G[w].cat, G[w].f ? LVL[G[w].f] : null].filter(Boolean).join(" · ") : refLine(w);
        html = rowX(w, "x:r:" + w, esc(sub) + (b2 ? " · 2x2 " + esc(fmt(b2.sec)) : ""), pbBeaten(w) ? "done" : "", b ? esc(fmt(b.sec)) + `<small>${m ? MEDAL[m][0] + " " : ""}${esc(ddmm(b.date))}</small>` : "<small>pas de ★</small>", null); }
      return `<div class="rrow" data-name="${esc(wodName(w).toLowerCase())}"${hid}>${html}</div>`; }).join("");
    body = `<div class="seg mini" role="group" aria-label="Quels records">${[["old","Old School"],["new","Nouveaux"],["exo","Exercices"]].map(([k,l]) => `<button data-rtab="${k}" aria-pressed="${rt === k}">${l}</button>`).join("")}</div>
    <label class="srch">${icon("search","ic s")}<input id="recQ" type="search" placeholder="Chercher un God" aria-label="Chercher un God" value="${esc(UI.rq || "")}" autocomplete="off"></label>
    <div class="card" style="padding:2px 16px" id="recList">${rows}<p class="note" id="recNone"${keys.some(w => !q || wodName(w).toLowerCase().includes(q)) ? " hidden" : ""}>Aucun God ne correspond.</p></div>`; }
  else if (s2 === "max") { const ml = S.logs.filter(l => l.wod === "max" && !l.skip).sort((a,b) => a.date.localeCompare(b.date));
    body = `<div class="card"><div class="scroll"><table><thead><tr><th>5 min</th><th>PB ★</th><th>Ghost</th>${ml.map(l => `<th>S${weekOf(l.date)}</th>`).join("")}</tr></thead><tbody>${
      MAXEX.map(([k, n, p, g]) => `<tr><td>${esc(n)}</td><td>${p}</td><td>${g}</td>${ml.map(l => { const v = +(l.vals||{})[k] || 0; return `<td style="${v > p ? "color:var(--gold);font-weight:500" : v > g ? "color:var(--brz)" : ""}">${v || "—"}</td>`; }).join("")}</tr>`).join("")}</tbody></table></div><button class="btn gold block" data-max-new>Faire les tests</button></div>`; }
  else { const L = st.lv.L, cur = subOf(L), nx = nextSub(L), pct = (st.total - st.lv.from) / (st.lv.to - st.lv.from), C = 2 * Math.PI * 36, med = { or: 0, argent: 0, bronze: 0 };
    for (const w in G) { const b = best(w); const m = b ? medal(w, b.sec, true) : null; if (m) med[m]++; }
    body = profileCard(st) + levelGallery(L) + `
      <div class="card"><div class="lvlegend"><span>Niveau ${L}</span><span>Niveau ${L + 1}${nx && nx.L === L + 1 ? " · " + esc(subName(nx)) : ""}</span></div><div class="lvbar" role="progressbar" aria-label="Progression vers le niveau ${L + 1}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(pct * 100)}"><span style="width:${pct * 100}%"></span></div><div class="lvlegend"><span>${esc(fmtN(st.lv.from))} pts</span><span>encore ${esc(fmtN(st.lv.to - st.total))} pts</span><span>${esc(fmtN(st.lv.to))} pts</span></div></div>
      <div class="card"><div class="medals"><div><b>Or ${med.or}</b><span>PB battus</span></div><div><b>Argent ${med.argent}</b><span>à 10 % du PB</span></div><div><b>Bronze ${med.bronze}</b><span>Ghost battus</span></div></div></div>
      <div class="sect"><b>Rangs et sous-rangs</b><span>un God par niveau</span></div>
      ${RANKS.map((r, ri) => { const got = L >= r.subs[0][0], here = cur.r === r;
        return `<div class="card rk${here ? " cur" : got ? " got" : " lock"}"><div class="rkh"><span class="ri">${ri + 1}</span><div class="t"><div class="h">${esc(r.n)}${here ? ' <span class="badge or">actuel</span>' : ""}</div><div class="d">${esc(r.d)}</div></div></div>
          ${r.subs.filter(([, g]) => g).map(([sl, g]) => { const ok = L >= sl, isC = cur.L === sl;
            return `<div class="sub${isC ? " cur" : ok ? " got" : " lock"}">${av(g)}<div class="t"><div class="h">${esc(r.n)} · ${esc(G[g].n)}${isC ? ' <span class="badge or">toi</span>' : ""}</div><div class="d">Niveau ${sl} · ${esc(fmtN(need(sl)))} pts ${flames(G[g])}</div></div>${ok && !isC ? icon("check","ic s") : ""}</div>`; }).join("")}</div>`; }).join("")}`; }
  el.innerHTML = `<h2 class="screen-title">Ma progression</h2><div class="seg" role="group" aria-label="Vue">${[["semaines","Semaines"],["records","Records"],["max","Max"],["points","Niveau"]].map(([k,l]) => `<button data-seg="${k}" aria-pressed="${s2 === k}">${l}</button>`).join("")}</div>` + body;
}
