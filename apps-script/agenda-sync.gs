// Google Apps Script : envoie l'agenda Family + l'agenda perso vers Household.
// Réglages (Paramètres du projet > Propriétés du script) : SYNC_URL, SYNC_TOKEN. Rien de secret dans ce fichier.
function sync() {
  var p = PropertiesService.getScriptProperties();
  var url = p.getProperty('SYNC_URL'), token = p.getProperty('SYNC_TOKEN');
  if (!url || !token) throw new Error('SYNC_URL ou SYNC_TOKEN manquant');
  var famName = p.getProperty('FAMILY_NAME') || 'Family';
  var from = new Date(Date.now() - 7 * 864e5), to = new Date(Date.now() + 120 * 864e5);
  var tz = Session.getScriptTimeZone();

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

  var fam = CalendarApp.getAllCalendars().filter(function (c) { return c.getName().toLowerCase().indexOf(famName.toLowerCase()) >= 0; })[0];
  var payload = { calendars: { family: read(fam), personal: read(CalendarApp.getDefaultCalendar()) } };
  var r = UrlFetchApp.fetch(url, { method: 'post', contentType: 'application/json', headers: { 'x-sync-token': token }, payload: JSON.stringify(payload), muteHttpExceptions: true });
  Logger.log(r.getResponseCode() + ' ' + r.getContentText());
  if (r.getResponseCode() !== 200) throw new Error('Échec ' + r.getResponseCode() + ' ' + r.getContentText());
}

// À lancer UNE fois : crée le déclencheur automatique (toutes les 15 min).
function installerDeclencheur() {
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'sync') ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('sync').timeBased().everyMinutes(15).create();
}
