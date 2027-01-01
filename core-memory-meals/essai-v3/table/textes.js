// Langue de l'interface : anglais au départ, puis le choix fait dans les réglages, gardé sur l'appareil.
// Les recettes, les notes et tout ce que la famille écrit ne passent jamais par ici.
const CLE = "mijote.interface.v1";
export const LANGUES_UI = { en: "English", fr: "Français", de: "Deutsch" };
const permise = (l) => Object.hasOwn(LANGUES_UI, l || "");
let L = ""; try { L = localStorage.getItem(CLE); } catch { /* stockage fermé */ }
if (!permise(L)) L = "en";
export const langueUI = () => L;
// Rend faux quand le choix ne peut pas être gardé. Il vaut alors jusqu'à la fermeture.
export function choisirLangueUI(l) {
  if (!permise(l)) return false; L = l;
  try { localStorage.setItem(CLE, l); return true; } catch { return false; }
}
export const T = (fr, en, de) => (L === "fr" ? fr : L === "de" ? de : en);
// Dates, heures, micro et lecture à voix haute.
export const locale = () => T("fr-CH", "en-GB", "de-CH");

// ---------- Mots rangés en français dans les données, traduits seulement à l'affichage ----------
const MOTS = {
  "Petit déjeuner": ["Breakfast", "Frühstück"], "Entrée": ["Starter", "Vorspeise"], "Plat principal": ["Main course", "Hauptgericht"], "Pâtes": ["Pasta", "Pasta"], "Salade": ["Salad", "Salat"], "Soupe": ["Soup", "Suppe"],
  "Accompagnement": ["Side dish", "Beilage"], "Dessert": ["Dessert", "Dessert"], "Goûter": ["Snack", "Zvieri"], "Apéritif": ["Appetiser", "Apéro"], "Boisson": ["Drink", "Getränk"], "Sauce": ["Sauce", "Sauce"],
  "Four": ["Oven", "Ofen"], "Poêle": ["Frying pan", "Pfanne"], "Casserole": ["Saucepan", "Topf"], "Blender": ["Blender", "Mixer"], "Cookeo": ["Cookeo", "Cookeo"], "Air fryer": ["Air fryer", "Airfryer"], "Micro-ondes": ["Microwave", "Mikrowelle"], "Robot mixeur": ["Food processor", "Küchenmaschine"],
  "les ingrédients": ["ingredients", "Zutaten"], "les quantités": ["quantities", "Mengen"], "les étapes": ["steps", "Schritte"], "une photo": ["a photo", "ein Foto"], "un nom": ["a name", "ein Name"],
  "Ma cuisine": ["My kitchen", "Meine Küche"], "Cuisine familiale": ["Family cooking", "Familienküche"],
  "Adulte 1": ["Adult 1", "Erwachsene 1"], "Adulte 2": ["Adult 2", "Erwachsene 2"], "Enfant": ["Child", "Kind"],
};
export const libelle = (x) => (L === "fr" || !Object.hasOwn(MOTS, x || "") ? x : MOTS[x][L === "de" ? 1 : 0]);
// L'inverse, pour un champ modifié à la main : la donnée reste en français.
export const canonique = (x) => { const t = String(x || "").trim(); return L === "fr" ? x : Object.keys(MOTS).find((k) => libelle(k).toLowerCase() === t.toLowerCase()) || x; };
export const ilManque = (l) => T("Il manque ", "Missing: ", "Es fehlt: ") + l.map(libelle).join(T(" et ", " and ", " und "));

// ---------- Messages du serveur et des lectures : ils arrivent en français ----------
const MESSAGES = {
  "Pas connecté.": ["Not signed in.", "Nicht angemeldet."],
  "Partage familial indisponible.": ["Family sharing unavailable.", "Familienfreigabe nicht verfügbar."],
  "Accès au foyer indisponible.": ["Household access unavailable.", "Zugang zum Haushalt nicht verfügbar."],
  "Pas de connexion.": ["No connection.", "Keine Verbindung."],
  "Pas de connexion. Réessaie avec du réseau.": ["No connection. Try again when you’re online.", "Keine Verbindung. Versuch es mit Netz nochmals."],
  "Pas de réponse. Réessaie avec du réseau.": ["No answer. Try again when you’re online.", "Keine Antwort. Versuch es mit Netz nochmals."],
  "Pas de connexion pour traduire.": ["No connection to translate.", "Keine Verbindung zum Übersetzen."],
  "Pas de réseau.": ["No network.", "Kein Netz."],
  "Pas de réseau": ["No network", "Kein Netz"],
  "Connexion coupée": ["Connection lost", "Verbindung unterbrochen"],
  "Trop de lectures d’un coup": ["Too many requests at once", "Zu viele Anfragen auf einmal"],
  "Connecte-toi une fois sur le tableau de bord : la lecture en ligne est réservée à la famille.": ["Sign in once on the dashboard: online reading is for the family only.", "Melde dich einmal im Dashboard an: Online-Lesen ist nur für die Familie."],
  "Connecte-toi une fois sur le tableau de bord pour suivre un créateur.": ["Sign in once on the dashboard to follow a creator.", "Melde dich einmal im Dashboard an, um einem Creator zu folgen."],
  "Connecte-toi une fois sur le tableau de bord pour traduire.": ["Sign in once on the dashboard to translate.", "Melde dich einmal im Dashboard an, um zu übersetzen."],
  "Connecte-toi une fois sur le Dashboard.": ["Sign in once on the dashboard.", "Melde dich einmal im Dashboard an."],
  "Session expirée. Reconnecte-toi sur le Dashboard.": ["Session expired. Sign in again on the dashboard.", "Sitzung abgelaufen. Melde dich im Dashboard neu an."],
  "Ce compte n’a pas accès au carnet de la famille.": ["This account has no access to the family recipe book.", "Dieses Konto hat keinen Zugang zum Familien-Rezeptbuch."],
  "Connectez-vous pour utiliser l’import en ligne.": ["Sign in to use online import.", "Melde dich an, um online zu importieren."],
  "Session expirée. Reconnectez-vous pour utiliser l’import en ligne.": ["Session expired. Sign in again to use online import.", "Sitzung abgelaufen. Melde dich neu an, um online zu importieren."],
  "Ce compte n’a pas accès à l’import en ligne des recettes.": ["This account has no access to online recipe import.", "Dieses Konto hat keinen Zugang zum Online-Import."],
  "Ce compte n’a pas accès à la lecture en ligne.": ["This account has no access to online reading.", "Dieses Konto hat keinen Zugang zum Online-Lesen."],
  "La lecture a pris trop de temps.": ["Reading took too long.", "Das Lesen hat zu lange gedauert."],
  "La lecture a pris trop de temps. Réessaie.": ["Reading took too long. Try again.", "Das Lesen hat zu lange gedauert. Versuch es nochmals."],
  "La lecture a été coupée. Réessaie.": ["Reading was cut off. Try again.", "Das Lesen wurde unterbrochen. Versuch es nochmals."],
  "La lecture s’est arrêtée en route. Réessaie.": ["Reading stopped halfway. Try again.", "Das Lesen hat unterwegs gestoppt. Versuch es nochmals."],
  "Lecture en ligne indisponible.": ["Online reading unavailable.", "Online-Lesen nicht verfügbar."],
  "Lecture des créateurs indisponible.": ["Creator reading unavailable.", "Creators können gerade nicht gelesen werden."],
  "Lecture de la photo indisponible.": ["Photo reading unavailable.", "Foto kann gerade nicht gelesen werden."],
  "Lecture impossible pour le moment.": ["Can’t read right now.", "Lesen zurzeit nicht möglich."],
  "Extraits indisponibles.": ["Clips unavailable.", "Ausschnitte nicht verfügbar."],
  "Passages illisibles.": ["Clips can’t be read.", "Ausschnitte nicht lesbar."],
  "Traduction indisponible.": ["Translation unavailable.", "Übersetzung nicht verfügbar."],
  "Traduction indisponible (clé manquante).": ["Translation unavailable (key missing).", "Übersetzung nicht verfügbar (Schlüssel fehlt)."],
  "Traduction indisponible. Réessaie dans une minute.": ["Translation unavailable. Try again in a minute.", "Übersetzung nicht verfügbar. Versuch es in einer Minute nochmals."],
  "Trop de traductions en peu de temps. Réessaie dans une minute.": ["Too many translations in a short time. Try again in a minute.", "Zu viele Übersetzungen in kurzer Zeit. Versuch es in einer Minute nochmals."],
  "Demande de traduction non valide.": ["Invalid translation request.", "Ungültige Übersetzungsanfrage."],
  "Trop de lectures en peu de temps. Réessaie dans une minute.": ["Too many readings in a short time. Try again in a minute.", "Zu viele Lesungen in kurzer Zeit. Versuch es in einer Minute nochmals."],
  "Trop de photos d’un coup. Réessaie dans une minute.": ["Too many photos at once. Try again in a minute.", "Zu viele Fotos auf einmal. Versuch es in einer Minute nochmals."],
  "Trop d’imports en peu de temps. Réessayez dans une minute.": ["Too many imports in a short time. Try again in a minute.", "Zu viele Importe in kurzer Zeit. Versuch es in einer Minute nochmals."],
  "Limite d’imports atteinte pour l’heure. Réessayez plus tard.": ["Hourly import limit reached. Try again later.", "Import-Limit für diese Stunde erreicht. Versuch es später nochmals."],
  "Photo trop lourde. Recadre-la.": ["Photo too large. Crop it.", "Foto zu groß. Schneide es zu."],
  "Rien de lisible sur cette photo.": ["Nothing readable on this photo.", "Auf diesem Foto ist nichts lesbar."],
  "vidéo lente": ["slow video", "langsames Video"],
  "vidéo illisible": ["unreadable video", "Video nicht lesbar"],
  "vidéo illisible.": ["unreadable video.", "Video nicht lesbar."],
  "lecture impossible.": ["can’t read.", "nicht lesbar."],
  "Cette recette n’a pas de lien à lire.": ["This recipe has no link to read.", "Dieses Rezept hat keinen Link zum Lesen."],
  "Étapes non trouvées. Regarde la vidéo.": ["Steps not found. Watch the video.", "Schritte nicht gefunden. Sieh dir das Video an."],
  "Réponse illisible.": ["Unreadable answer.", "Antwort nicht lesbar."],
  "Adaptation impossible pour le moment.": ["Can’t adapt right now.", "Anpassung zurzeit nicht möglich."],
  "Fichiers trop lourds ensemble. Joins-les en deux fois.": ["Files too large together. Attach them in two goes.", "Dateien zusammen zu groß. Hänge sie in zwei Schritten an."],
  "Ouvrez la recette dans les résultats Google et copiez son adresse.": ["Open the recipe from the Google results and copy its address.", "Öffne das Rezept in den Google-Ergebnissen und kopiere die Adresse."],
  "Ce site ne permet pas la lecture directe. Utilisez des captures ou collez le texte.": ["This website can’t be read directly. Use screenshots or paste the text.", "Diese Website lässt sich nicht direkt lesen. Nutze Screenshots oder füge den Text ein."],
  "Adresse invalide.": ["Invalid address.", "Ungültige Adresse."],
  "Adresse non autorisée.": ["Address not allowed.", "Adresse nicht erlaubt."],
  "Trop de redirections.": ["Too many redirects.", "Zu viele Weiterleitungen."],
  "Lien Instagram sans publication. Partage la publication elle-même.": ["Instagram link without a post. Share the post itself.", "Instagram-Link ohne Beitrag. Teile den Beitrag selbst."],
  "Lien YouTube sans vidéo.": ["YouTube link without a video.", "YouTube-Link ohne Video."],
  "Analyse indisponible (clé manquante).": ["Analysis unavailable (key missing).", "Analyse nicht verfügbar (Schlüssel fehlt)."],
  "Gemini a atteint sa limite gratuite. Réessaie dans une minute, ou demain.": ["Gemini reached its free limit. Try again in a minute, or tomorrow.", "Gemini hat das Gratis-Limit erreicht. Versuch es in einer Minute oder morgen nochmals."],
  "Gemini a atteint sa limite gratuite. Réessaie plus tard.": ["Gemini reached its free limit. Try again later.", "Gemini hat das Gratis-Limit erreicht. Versuch es später nochmals."],
  "Gemini est surchargé. Réessaie dans une minute.": ["Gemini is overloaded. Try again in a minute.", "Gemini ist überlastet. Versuch es in einer Minute nochmals."],
  "Vidéo trop lourde.": ["Video too large.", "Video zu groß."],
  "Seuls les Reels Instagram donnent des extraits.": ["Only Instagram Reels give clips.", "Nur Instagram-Reels liefern Ausschnitte."],
  "Instagram ne donne pas cette vidéo.": ["Instagram doesn’t give access to this video.", "Instagram gibt dieses Video nicht frei."],
  "Dis ce qu’il faut remplacer, et par quoi.": ["Say what to replace, and with what.", "Sag, was ersetzt werden soll und womit."],
  "Ce remplacement ne marche pas dans cette recette. Essaie autre chose.": ["This swap doesn’t work in this recipe. Try something else.", "Dieser Ersatz passt nicht zu diesem Rezept. Versuch etwas anderes."],
  "Il faut deux recettes complètes et ta demande.": ["Two complete recipes and your request are needed.", "Es braucht zwei vollständige Rezepte und deinen Wunsch."],
  "Je ne trouve pas cet élément dans tes deux recettes.": ["I can’t find this item in your two recipes.", "Ich finde das nicht in deinen zwei Rezepten."],
  "Aucune recette lisible dans ces fichiers.": ["No readable recipe in these files.", "Kein lesbares Rezept in diesen Dateien."],
  "Ce texte ne contient pas de recette.": ["This text contains no recipe.", "Dieser Text enthält kein Rezept."],
  "La légende ne contient pas la recette (souvent « en commentaire » ou « en bio »). Faites des captures.": ["The caption doesn’t contain the recipe (often “in the comments” or “in bio”). Take screenshots.", "Der Bildtext enthält das Rezept nicht (oft „in den Kommentaren“ oder „in der Bio“). Mach Screenshots."],
  "Pas de recette trouvée sur cette page.": ["No recipe found on this page.", "Kein Rezept auf dieser Seite gefunden."],
  "Service mal configuré.": ["Service misconfigured.", "Dienst falsch eingerichtet."],
  "Méthode non permise.": ["Method not allowed.", "Methode nicht erlaubt."],
  "Requête illisible.": ["Unreadable request.", "Anfrage nicht lesbar."],
  "Ce lien ne mène à aucun créateur. Colle le lien de son profil.": ["This link leads to no creator. Paste the link to their profile.", "Dieser Link führt zu keinem Creator. Füge den Link zum Profil ein."],
  "Nom Instagram invalide.": ["Invalid Instagram name.", "Ungültiger Instagram-Name."],
  "non lisible": ["not readable", "nicht lesbar"], "non lisibles": ["not readable", "nicht lesbar"],
  "non lisible sans compte": ["not readable without an account", "ohne Konto nicht lesbar"], "non lisibles sans compte": ["not readable without an account", "ohne Konto nicht lesbar"],
  "renvoie au DM": ["points to a DM", "verweist auf eine DM"], "renvoie à la bio": ["points to the bio", "verweist auf die Bio"],
  "pas de recette": ["no recipe", "kein Rezept"], "recette pas sûre": ["recipe uncertain", "Rezept unsicher"], "recette non trouvée": ["recipe not found", "Rezept nicht gefunden"], "recette complète": ["complete recipe", "vollständiges Rezept"],
  "photos sans recette": ["photos without a recipe", "Fotos ohne Rezept"], "photos, pas de vidéo": ["photos, no video", "Fotos, kein Video"], "vidéo non accessible": ["video not accessible", "Video nicht zugänglich"], "lecture impossible": ["can’t read", "nicht lesbar"],
  "pas nécessaire": ["not needed", "nicht nötig"], "pas assez nets": ["not clear enough", "nicht deutlich genug"], "rien": ["nothing", "nichts"],
  "La valeur FIRECRAWL_API_KEY dans Supabase n’est pas une clé : elle doit commencer par fc-.": ["FIRECRAWL_API_KEY in Supabase is not a key: it must start with fc-.", "FIRECRAWL_API_KEY in Supabase ist kein Schlüssel: Er muss mit fc- beginnen."],
  "Il manque la clé FIRECRAWL_API_KEY dans Supabase.": ["The FIRECRAWL_API_KEY key is missing in Supabase.", "Der Schlüssel FIRECRAWL_API_KEY fehlt in Supabase."],
  "Accepte d’abord les conditions « Data sources » dans les réglages Firecrawl.": ["First accept the “Data sources” terms in the Firecrawl settings.", "Akzeptiere zuerst die Bedingungen „Data sources“ in den Firecrawl-Einstellungen."],
  "Firecrawl refuse la clé : supprimée ou mal copiée.": ["Firecrawl rejects the key: deleted or badly copied.", "Firecrawl lehnt den Schlüssel ab: gelöscht oder falsch kopiert."],
  "Plus de crédits Firecrawl.": ["No Firecrawl credits left.", "Keine Firecrawl-Credits mehr."],
  "Trop de lectures Firecrawl. Réessaie dans une minute.": ["Too many Firecrawl readings. Try again in a minute.", "Zu viele Firecrawl-Lesungen. Versuch es in einer Minute nochmals."],
  "Compte Instagram privé ou introuvable.": ["Instagram account private or not found.", "Instagram-Konto privat oder nicht gefunden."],
  "Firecrawl n’a rien renvoyé.": ["Firecrawl returned nothing.", "Firecrawl hat nichts geliefert."],
  "Firecrawl ne répond pas.": ["Firecrawl does not respond.", "Firecrawl antwortet nicht."],
  "pas de site trouvé": ["no website found", "keine Website gefunden"],
};
// Messages qui contiennent un nom ou un nombre.
const FORMES = [
  [/^« (.+) » : format non lu\. Utilise une image, un PDF, une vidéo ou du texte\.$/, "“$1”: format not supported. Use an image, a PDF, a video or text.", "„$1“: Format nicht lesbar. Nutze ein Bild, ein PDF, ein Video oder Text."],
  [/^« (.+) » dépasse 15 Mo\. Fais plutôt des captures\.$/, "“$1” is over 15 MB. Use screenshots instead.", "„$1“ ist größer als 15 MB. Mach lieber Screenshots."],
  [/^Partage indisponible \((\d+)\)\.$/, "Sharing unavailable ($1).", "Freigabe nicht verfügbar ($1)."],
  [/^La page ne répond pas \((\d+)\)\.$/, "The page does not respond ($1).", "Die Seite antwortet nicht ($1)."],
  [/^Il manque les ingrédients de « (.+) »\. Choisis une autre recette\.$/, "The ingredients of “$1” are missing. Choose another recipe.", "Die Zutaten von „$1“ fehlen. Wähle ein anderes Rezept."],
  [/^Firecrawl a répondu par une erreur \((\d+)\)\.$/, "Firecrawl answered with an error ($1).", "Firecrawl meldet einen Fehler ($1)."],
  [/^(\d+) lus, pas de recette$/, "$1 read, no recipe", "$1 gelesen, kein Rezept"],
  [/^(\d+) gestes? vus?$/, "$1 actions seen", "$1 Handgriffe gesehen"],
  [/^(\d+) recettes? sur (\d+)$/, "$1 recipes out of $2", "$1 Rezepte von $2"],
  [/^aucune recette sur (\d+)$/, "no recipe out of $1", "kein Rezept von $1"],
];
const simples = (m) => (Object.hasOwn(MESSAGES, m) ? MESSAGES[m][L === "de" ? 1 : 0] : "");
const FINS = { "ne répond pas": ["does not respond", "antwortet nicht"], "sans liste de recettes": ["has no recipe list", "ohne Rezeptliste"], "ne donne pas de liste de recettes": ["gives no recipe list", "zeigt keine Rezeptliste"] };
export function message(m) {
  if (L === "fr" || typeof m !== "string" || !m) return m;
  const s = simples(m); if (s) return s;
  for (const [re, en, de] of FORMES) if (re.test(m)) return m.replace(re, L === "de" ? de : en);
  let x; // « X » : raison
  if ((x = m.match(/^photos : (.+)$/))) return T("", "photos: ", "Fotos: ") + message(x[1]);
  if ((x = m.match(/^sans (ingrédients|quantités|étapes)(?: ni (étapes))?$/))) return T("", "no ", "ohne ") + [x[1], x[2]].filter(Boolean).map((k) => libelle("les " + k)).join(T("", " or ", " und "));
  if ((x = m.match(/^(« .+ ») : (.+)$/))) return x[1] + ": " + message(x[2]);
  if ((x = m.match(/^Instagram ne laisse pas lire (@[\w.]+)\.(?: (.+))?$/))) return T("", `Instagram does not let ${x[1]} be read.`, `Instagram lässt ${x[1]} nicht lesen.`) + (x[2] ? " " + message(x[2]) : "");
  for (const [fin, l] of Object.entries(FINS)) if (m.endsWith(" " + fin) || m.endsWith(" " + fin + ".")) { const p = m.endsWith("."); return m.slice(0, -(fin.length + (p ? 1 : 0))) + l[L === "de" ? 1 : 0] + (p ? "." : ""); }
  return m;
}
