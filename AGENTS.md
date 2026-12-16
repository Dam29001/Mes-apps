# Pour toute IA qui reprend ce projet

Lis d'abord les données, pas le code.

1. **Où en est chaque projet** : table Supabase `projets` (projet `pktyosdnzdxybnsdzhle`).
   `select id, nom, statut, pct, fin, prochaine_etape, en_attente from projets order by pct;`
   Une ligne par projet. `en_attente` = ce qui attend une action de Damien.
2. **Données des apps** : table `docs` (colonnes `app`, `coll`, `id`, `data` jsonb, `updated_at`).
   - `carnet` : `fills` (pleins), `vehicles`, `tasks`, `config`
   - `household` : `tasks`, `projects`, `linge/etat`, `calendar/family` et `calendar/personal` (`data->'events'`)
   - `ia` : `automatisations` = liste affichée sur le Dashboard (champs `nom`, `par`, `quand`, `fait`, `etat`, `lien`, `ordre`, `actif`). Ajouter une ligne suffit, sans toucher au code. `etat` en clair (ex. « clé Gemini manquante ») passe en rouge.
3. **Accès** : table `members` (email, app) + fonction `is_member(app)` utilisée par les règles RLS.
4. **En fin de session** : mets à jour la ligne du projet (`pct`, `statut`, `prochaine_etape`, `en_attente`, `maj = now()`).
   À chaque session, même si le travail est reporté, actualise le Dashboard dès qu’une attente apparaît, change ou est levée. Pour chaque projet concerné, ajoute dans `en_attente` les validations, tests ou décisions attendus de Damien, sans doublons. Conserve les autres attentes et retire uniquement celles qui sont résolues. Mets `NULL` quand il ne reste rien. Place le travail restant pour les IA dans `prochaine_etape`. Relis les lignes pour vérifier la mise à jour et signale tout échec de synchronisation.

Pages : `cockpit/` lit tout ça en direct (onglets Cockpit et Projets).

## Où est le code de chaque page (pour économiser les tokens)

Ouvre seulement le fichier de la page concernée. `index.html` de chaque app ne garde que le HTML, les styles et les fonctions communes : ne l'ouvre que si la page en a besoin.

| App | Page | Fichier |
|---|---|---|
| Carnet voiture | Cockpit · Pleins · Trajets · Entretien · Stats | `carnet/pages/cockpit.js` · `pleins.js` · `trajets.js` · `entretien.js` · `stats.js` |
| Household | Jour · Agenda · Tâches · Projets | `household/pages/jour.js` · `agenda.js` · `taches.js` · `projets.js` |
| Household | Linge | `household/linen.js` (le tableau) + `household/pages/linge.js` (lien avec l'app) |
| Household | Assistant Gemini | `household/pages/assistant.js` |
| Olympe | Accueil · Programme · Gods · Progrès | `olympe/pages/accueil.js` · `programme.js` · `gods.js` · `progres.js` |
| Olympe | Fiche Séance (chrono) | `olympe/pages/seance.js` |

Les fichiers `pages/*.js` sont chargés avant le script principal et utilisent ses variables (`S`, `$`, `esc`…) au moment de l'appel. Une nouvelle fonction de page va dans son fichier `pages/` ; une nouvelle page ajoute aussi son fichier dans `data-pages` de la balise `update.js`.

## Bouton « Update » (toutes les pages)

Chaque page a un bouton crayon vert (en bas à gauche) qui ouvre Claude ou ChatGPT, dans `shared/update.js`.
La demande qui t'arrive commence par `Mise à jour · <App> › <Page>`, donne le lien de la page et liste ses fichiers.

- Repars toujours de la dernière version sur GitHub (`main`), jamais d'une ancienne conversation.
- Avant de coder, lis les derniers commits des fichiers de la page : la ligne `IA:` dit quelle IA a fait chaque changement (une autre IA a pu passer après toi).
- Ne modifie que la page demandée. Montre un aperçu à Damien avant de publier.
- Termine chaque commit par ces deux lignes (obligatoire, c'est ce que lit le bouton) :
  ```
  IA: Claude        (ou ChatGPT)
  Page: Household › Linge
  ```
- Une nouvelle page ou un nouveau fichier : ajoute-le dans `data-files` / `data-pages` de la balise `update.js` de l'app.
