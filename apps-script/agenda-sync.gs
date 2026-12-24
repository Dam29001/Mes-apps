// Google Apps Script : envoie l'agenda Family + l'agenda perso vers Household,
// et écrit dans l'agenda Family (ou perso si pour = 'perso') les changements confirmés dans le chat Agenda ou le Brainstorm.
// Réglages (Paramètres du projet > Propriétés du script) : SYNC_URL, SYNC_TOKEN. Rien de secret dans ce fichier.
function sync() {
  var p = PropertiesService.getScriptProperties();
  var url = p.getProperty('SYNC_URL'), token = p.getProperty('SYNC_TOKEN');
  if (!url || !token) throw new Error('SYNC_URL ou SYNC_TOKEN manquant');
  var famName = p.getProperty('FAMILY_NAME') || 'Family';
  var from = new Date(Date.now() - 7 * 864e5), to = new Date(Date.now() + 120 * 864e5);
  var tz = Session.getScriptTimeZone();
  var fam = CalendarApp.getAllCalendars().filter(function (c) { return c.getName().toLowerCase().indexOf(famName.toLowerCase()) >= 0; })[0];

  function post(body) {
    var r = UrlFetchApp.fetch(url, { method: 'post', contentType: 'application/json', headers: { 'x-sync-token': token }, payload: JSON.stringify(body), muteHttpExceptions: true });
    Logger.log(r.getResponseCode() + ' ' + r.getContentText().slice(0, 300));
    if (r.getResponseCode() !== 200) throw new Error('Échec ' + r.getResponseCode() + ' ' + r.getContentText());
    return JSON.parse(r.getContentText());
  }

  // 1. Changements confirmés dans le Brainstorm → agenda Family
  var done = [];
  if (fam) {
    var queue = post({ pull: true }).queue || [];
    queue.forEach(function (c) {
      try { apply(c.pour === 'perso' ? CalendarApp.getDefaultCalendar() : fam, c); done.push({ id: c.id, ok: true }); }
      catch (e) { done.push({ id: c.id, ok: false, error: String(e && e.message || e) }); }
    });
  }

  // 2. Agenda complet → Household et Dashboards
  function conv(ev) {
    var allDay = ev.isAllDayEvent();
    var s = ev.getStartTime(), e = ev.getEndTime();
    var f = allDay ? 'yyyy-MM-dd' : "yyyy-MM-dd'T'HH:mm:ssXXX";
    var k = allDay ? 'date' : 'dateTime';
    var o = { id: ev.getId() + '_' + s.getTime(), status: 'confirmed', summary: ev.getTitle() || '(sans titre)', start: {}, end: {} };
    o.start[k] = Utilities.formatDate(s, tz, f);
    o.end[k] = Utilities.formatDate(e, tz, f);
    var loc = ev.getLocation(); if (loc) o.location = loc;
    return o;
  }
  function read(cal) { return cal ? cal.getEvents(from, to).map(conv) : []; }
  post({ done: done, calendars: { family: read(fam), personal: read(CalendarApp.getDefaultCalendar()) } });
}

// Un changement : {action: add|update|delete, event_id, title, date, end_date, start, end, all_day}
function apply(cal, c) {
  function day(s) { var a = String(s).split('-'); return new Date(+a[0], +a[1] - 1, +a[2]); }
  function at(d, hm) { var t = String(hm).split(':'); var x = new Date(d); x.setHours(+t[0], +t[1], 0, 0); return x; }
  function plusDays(d, n) { var x = new Date(d); x.setDate(x.getDate() + n); return x; }
  function find(id) {
    var i = String(id || '').lastIndexOf('_'); if (i < 0) throw new Error('événement introuvable');
    var uid = id.slice(0, i), t = +id.slice(i + 1);
    var list = cal.getEvents(new Date(t - 864e5), new Date(t + 864e5)).filter(function (e) { return e.getId() === uid && e.getStartTime().getTime() === t; });
    if (!list.length) throw new Error('événement introuvable');
    return list[0];
  }
  if (c.action === 'add') {
    if (!c.title || !c.date) throw new Error('titre ou date manquant');
    var d0 = day(c.date), last = c.end_date ? day(c.end_date) : d0;
    if (c.all_day || !c.start) return cal.createAllDayEvent(c.title, d0, plusDays(last, 1));
    var s = at(d0, c.start), e = c.end ? at(last, c.end) : new Date(s.getTime() + 36e5);
    if (e <= s) e = new Date(s.getTime() + 36e5);
    return cal.createEvent(c.title, s, e);
  }
  var ev = find(c.event_id);
  if (c.action === 'delete') return ev.deleteEvent();
  if (c.title) ev.setTitle(c.title);
  if (!c.date && !c.end_date && !c.start && !c.end && !c.all_day) return;
  var dur = ev.getEndTime() - ev.getStartTime();
  var first = c.date ? day(c.date) : ev.getStartTime();
  if (c.all_day || (ev.isAllDayEvent() && !c.start)) {
    var days = Math.max(1, Math.round(dur / 864e5));
    var endEx = c.end_date ? plusDays(day(c.end_date), 1) : plusDays(first, days);
    return ev.setAllDayDates(first, endEx);
  }
  var hm = c.start || Utilities.formatDate(ev.getStartTime(), Session.getScriptTimeZone(), 'HH:mm');
  var st = at(first, hm), en = c.end ? at(c.end_date ? day(c.end_date) : first, c.end) : new Date(st.getTime() + (ev.isAllDayEvent() ? 36e5 : dur));
  if (en <= st) en = new Date(st.getTime() + 36e5);
  ev.setTime(st, en);
}

// À lancer UNE fois : crée le déclencheur automatique (toutes les 15 min).
function installerDeclencheur() {
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'sync') ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('sync').timeBased().everyMinutes(15).create();
}
