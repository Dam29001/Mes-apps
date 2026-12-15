// Household · page Jour
// Chargé avant le script principal de index.html : ces fonctions utilisent
// ses variables (S, $, esc…) au moment où elles sont appelées.

function jour() {
  const ws = monday(T0), od = overdue(), todayT = tasksOn(SEL), doneT = doneOn(SEL), evs = evOn(SEL);
  const dn = doneT.length, tot = todayT.length + dn;
  const active = PROJ.filter(p => p.steps.some(s => !s.d));
  $('v-jour').innerHTML = `
  <div class="days" role="group" aria-label="Semaine">${[0,1,2,3,4,5,6].map(i => { const d = addD(ws, i), ev = evOn(d), n = tasksOn(d).length; return `<button class="day ${d === T0 ? 'td' : ''} ${d === SEL ? 'sel' : ''}" data-sel="${d}" aria-pressed="${d===SEL}" aria-label="${longDate(d)}">${JOURS[parse(d).getDay()].slice(0,3)}<b>${+d.slice(8)}</b><span class="dots">${[...new Set(ev.map(e => e.cat))].slice(0, 3).map(c => `<i class="i-${c}"></i>`).join('')}${n ? '<i class="i-task"></i>' : ''}</span></button>`; }).join('')}</div>
  ${SEL===T0?'<div id="linen-day"></div>':''}
  <button class="focus" data-tab="taches">
    <span><small>${SEL === T0 ? 'Aujourd’hui' : longDate(SEL)}</small><strong>${todayT.length} tâche${todayT.length === 1 ? '' : 's'} à faire</strong></span>
    <span class="ring"><svg viewBox="0 0 72 72" aria-hidden="true"><circle cx="36" cy="36" r="31"/><circle cx="36" cy="36" r="31" pathLength="100" stroke-dasharray="${tot?100*dn/tot:0} 100"/></svg><b>${dn}/${tot}</b></span>
  </button>
  ${evs.length ? `<div class="eventsA" role="button" tabindex="0" data-dayopen="${SEL}">${evs.map(evRow).join('')}</div>` : '<div class="sect"><span>Aucun rendez-vous</span><button class="btn txt" data-tab="agenda">Agenda</button></div>'}
  ${SEL === T0 && od.length ? `<div class="sect" id="od"><b>En retard</b><button class="btn txt" data-all-today>Reporter à aujourd’hui</button></div><div class="card">${od.map(t => taskRow(t)).join('')}</div>` : ''}
  <div class="sect"><b>Tâches</b><button class="btn txt" data-tab="taches">Tout voir</button></div>
  <div class="card">${todayT.length ? todayT.sort((a, b) => (a.prio === 'h' ? 0 : 1) - (b.prio === 'h' ? 0 : 1) || (a.rec ? 1 : 0) - (b.rec ? 1 : 0)).map(t => taskRow(t, SEL)).join('') : `<div class="empty">${SEL === T0 ? 'Tout est fait pour aujourd’hui.' : 'Rien de prévu ce jour-là.'}</div>`}</div>
  ${doneT.length ? `<div class="sect"><b>Terminées</b><span>${doneT.length}</span></div><div class="card">${doneT.map(t => taskRow(t, SEL)).join('')}</div>` : ''}
  ${active.length ? `<div class="sect"><b>Projets en cours</b><button class="btn txt" data-tab="projets">${active.length} projets</button></div><div class="card">${active.map(p => { const n = p.steps.find(s => !s.d); return `<div class="row"><span class="cat">${icoSvg(p.ico)}</span><span class="t" data-openp="${p.id}"><span class="h">${esc(n.t)}</span><span class="d">${esc(p.name || p.title)} · ${p.steps.filter(s => s.d).length}/${p.steps.length}</span></span></div>`; }).join('')}</div>` : ''}`;
}
