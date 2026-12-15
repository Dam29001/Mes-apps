// Olympe · page Programme (15 semaines, calendrier)
// Chargé avant le script principal de index.html : ces fonctions utilisent
// ses variables (S, $, esc…) au moment où elles sont appelées.

function calendar(first){
  START=addDays(first,-1);
  DAYS=pattern.map(({offset,wods})=>{
    const date=addDays(first,offset);
    return {date,wods,week:weekOf(date)};
  });
  SLOTS=DAYS.flatMap(d=>d.wods.map(wod=>({id:d.date+"|"+wod,date:d.date,wod,week:d.week})));
}

function startPlan(slot){
  if(!slot || anchor || !db || !S.loaded)return;
  // Si la fiche est restée ouverte pendant la nuit, conserver le même créneau.
  if(DAYS[0].date!==today()){
    const index=SLOTS.findIndex(s=>s.id===slot);
    if(index<0)return;
    calendar(today());
    const holder=SLOTS[index].wod==="max"?M:O;
    holder.slot=SLOTS[index].id;
    $(holder===M?"mDate":"lDate").value=today();
  }
  anchor=DAYS[0].date;
  db.collection(JOURNAL).doc("depart").set({start:anchor})
    .catch(()=>toast("Départ non synchronisé. Vérifie ta connexion."));
}

function refreshPlan(){
  if(document.hidden || !S.loaded || anchor || DAYS[0].date===today() || stack.length)return;
  calendar(today());UI.exp=null;UI.day=null;render();
}

function modeSwitch(w){
  if (!G[w] || !G[w].alt) return "";
  const m = modeOf(w);
  return `<div class="seg mini" role="group" aria-label="Version de ${esc(G[w].n)}"><button data-mode="${w}|std" aria-pressed="${m === "std"}">Standard</button><button data-mode="${w}|2x2" aria-pressed="${m === "2x2"}">2x2 · sans course</button></div>`;
}

function progWeeks(){
  const w0 = curWeek();
  return progSwitch() + Array.from({ length: 15 }, (_, i) => i + 1).map(w => {
    const sl = SLOTS.filter(s => s.week === w), done = sl.filter(s => slotState(s) === "done").length;
    const uniq = [...new Set(sl.map(s => s.wod))].map(wodName);
    return `<section class="pw${w === w0 ? " now" : ""}${w === 7 || w === 15 ? " hell" : ""}${w < w0 ? " past" : ""}" id="pw${w}">
      <div class="pwh"><span class="wkn">${w}</span><div class="t"><div class="h">Semaine ${w}${wkTag(w) ? " · " + esc(wkTag(w)) : ""}${w === w0 ? ' <span class="badge or">en cours</span>' : ""}</div>
      <div class="d">${esc(ddmm(addDays(START,(w-1)*7)))} → ${esc(ddmm(addDays(START,(w-1)*7+6)))} · ${done}/${sl.length} faits · ${esc(uniq.join(", "))}</div></div></div>
      <div class="pwg">${sl.map(s => { const stt = slotState(s), d = DAYS.find(x => x.date === s.date), lab = dayLabel(d);
        return `<button class="pwt ${stt}" data-slot="${esc(s.id)}" aria-label="${esc(wodName(s.wod) + ", " + WD[dObj(s.date).getDay()] + " " + ddmm(s.date) + (stt === "done" ? ", fait" : stt === "miss" ? ", à noter" : ""))}">${avImg(s.wod)}${stamp(s.wod)}
          <span class="cap"><span class="nm">${esc(wodName(s.wod))}</span><span class="dt">${esc(WD[dObj(s.date).getDay()] + " " + ddmm(s.date))}${lab ? " · " + esc(lab.replace("Hell Day ", "J").replace("Hell Week · jour ", "J")) : ""}</span></span>
          ${stt === "done" ? `<span class="st">${icon("check","ic s")}</span>` : stt === "miss" ? '<span class="st w">à noter</span>' : stt === "today" ? '<span class="st or">auj.</span>' : stt === "skip" ? '<span class="st q">pas faite</span>' : ""}</button>`; }).join("")}</div></section>`; }).join("");
}

function renderProgramme(){
  const w = curWeek();
  const keys = Object.keys(G).filter(k => !G[k].exo && !G[k].lib);
  $("v-programme").innerHTML = `<h2 class="screen-title">Programme</h2>
    <button class="jump" data-current-week>Semaine ${w} sur 15 ${icon("chev")}</button>` +
    (UI.progView === "all" ? progSwitch() + `<div class="grid">${cardGrid(keys,S.view === "programme")}</div>` : progWeeks());
}
