// Google Apps Script : chaque dimanche, met les deux coffres Obsidian dans un zip sur Drive, puis relit le zip pour vérifier.
// Lecture seule dans les coffres. Tout se passe chez Google : aucune IA, aucun fichier qui sort de Drive.
// Réglages (Paramètres du projet > Propriétés du script) : PERSO_ID, WORK_ID, DEST_ID (identifiants des dossiers Drive).
// Installation : lancer installer() une fois. Elle fait une première sauvegarde et programme les suivantes.
var LIMITE_MS = 5 * 60 * 1000;      // Google coupe à 6 min : on s'arrête avant, avec un message clair
var LIMITE_OCTETS = 45 * 1024 * 1024; // un fichier Apps Script ne peut pas dépasser 50 Mo

function installer() {
  sauvegarder(); // si ça échoue, rien n'est programmé et l'erreur s'affiche
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'sauvegarder') ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('sauvegarder').timeBased().onWeekDay(ScriptApp.WeekDay.SUNDAY).atHour(17).inTimezone('Europe/Zurich').create();
}

// Une erreur ici arrive par e-mail : Google prévient quand un déclencheur échoue.
function sauvegarder() {
  var debut = Date.now(), p = PropertiesService.getScriptProperties();
  var ids = { Perso: p.getProperty('PERSO_ID'), Work: p.getProperty('WORK_ID') }, dest = p.getProperty('DEST_ID');
  if (!ids.Perso || !ids.Work || !dest) throw new Error('PERSO_ID, WORK_ID ou DEST_ID manquant');

  var blobs = [], sommes = {}, vus = {}, octets = 0, nb = { Perso: 0, Work: 0 };
  Object.keys(ids).forEach(function (coffre) { parcourir(DriveApp.getFolderById(ids[coffre]), coffre, coffre); });
  if (!nb.Perso || !nb.Work) throw new Error('Coffre vide : Perso ' + nb.Perso + ', Work ' + nb.Work);

  var liste = Object.keys(sommes).sort().map(function (n) { return sommes[n] + '  ' + n; }).join('\n');
  blobs.push(Utilities.newBlob(liste, 'text/plain', 'liste-sha256.txt'));
  var nom = 'Obsidian-' + Utilities.formatDate(new Date(), 'Europe/Zurich', 'yyyy-MM-dd') + '.zip';
  var fichier = DriveApp.getFolderById(dest).createFile(Utilities.zip(blobs, nom));

  try { verifier(fichier.getId(), sommes); } catch (e) { fichier.setName('ECHEC-' + nom); throw e; }
  var texte = nom + ' : Perso ' + nb.Perso + ', Work ' + nb.Work + ' fichiers, ' + Math.round(fichier.getSize() / 1024) + ' Ko, restauration OK';
  Logger.log(texte);
  return texte;

  function parcourir(dossier, chemin, coffre) {
    var f = dossier.getFiles();
    while (f.hasNext()) {
      if (Date.now() - debut > LIMITE_MS) throw new Error('Trop long : arrêt après ' + blobs.length + ' fichiers');
      var b = f.next().getBlob(), octs = b.getBytes();
      octets += octs.length;
      if (octets > LIMITE_OCTETS) throw new Error('Coffres trop lourds pour un seul zip (plus de 45 Mo)');
      var n = unique(chemin + '/' + b.getName());
      b.setName(n); blobs.push(b); sommes[n] = sha(octs); nb[coffre]++;
    }
    var d = dossier.getFolders();
    while (d.hasNext()) {
      var s = d.next();
      if (s.getName() !== '.obsidian') parcourir(s, chemin + '/' + s.getName(), coffre);
    }
  }

  // Drive accepte deux notes du même nom dans un dossier, un zip non : « Note.md », « Note (2).md »
  function unique(n) {
    var i = 2, m = n.match(/^(.*?)(\.[^.\/]+)?$/), r = n;
    while (vus[r]) r = m[1] + ' (' + i++ + ')' + (m[2] || '');
    vus[r] = true;
    return r;
  }
}

// Test de restauration : relit le zip depuis Drive et compare chaque fichier à l'original.
function verifier(id, sommes) {
  var lus = {};
  Utilities.unzip(DriveApp.getFileById(id).getBlob().setContentType('application/zip')).forEach(function (b) { lus[b.getName()] = sha(b.getBytes()); });
  var ecarts = Object.keys(sommes).filter(function (n) { return lus[n] !== sommes[n]; });
  if (ecarts.length) throw new Error('Restauration : ' + ecarts.length + ' fichier(s) différent(s), dont ' + ecarts[0]);
}

function sha(octs) {
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, octs).map(function (x) { return ('0' + (x & 255).toString(16)).slice(-2); }).join('');
}
