# Pour toute IA qui reprend ce projet

Lis d'abord les données, pas le code.

1. **Où en est chaque projet** : table Supabase `projets` (projet `pktyosdnzdxybnsdzhle`).
   `select id, nom, statut, pct, fin, prochaine_etape, en_attente from projets order by pct;`
   Une ligne par projet. `en_attente` = ce qui attend une action de Damien.
2. **Données des apps** : table `docs` (colonnes `app`, `coll`, `id`, `data` jsonb, `updated_at`).
   - `carnet` : `fills` (pleins), `vehicles`, `tasks`, `config`
   - `household` : `recettes`, `recettes_photos`, `recettes_favoris`, `recettes_createurs`, `recettes_cles` (carnet de recettes de la famille), `tasks`, `projects`, `couple` (envies à deux 2027 : un document par dimanche, un par envie de l’année), `linge/etat`, `calendar/family` et `calendar/personal` (`data->'events'`)
   - `ia` : `automatisations` (et `automatisations_perso` sur le Dashboard perso), `scans`, `erreurs`, `nouveautes`, lus par l'onglet IA (`moi/pages/ia.js`). Une automatisation = `nom`, `fait`, `quand`, `par`, `etat`, `derniere_execution` : ajouter une ligne suffit, sans toucher au code. Un état « Terminé » ou « OK » n’est vert qu’avec `derniere_execution` et `preuve` (lien https, ou « docs · app · coll · id » relu). Commence `etat` par 1 à 4 mots (« Partiel : … ») : seul ce début est affiché, le reste est dans le détail, une ligne par « ; ». Écris `fait` et `etat` pour Damien, sans jargon. `suite` (facultatif) = qui agit ensuite : « À toi : … », « Grok : … » ; vide-le une fois fait. 4 mots au plus. `trajet` = le schéma affiché quand la ligne est ouverte : `[{"i":"agenda","n":"Google"},{"i":"dashboard","n":"Dashboard","s":"ko"}]`, 2 ou 3 étapes, `i` = icône (`ICONS` dans `moi/pages/ia.js`) ou IA (son logo), `n` = 1 mot, `s` = lien qui arrive à l’étape (`ok`, `ko`, `test`, `main` ; vide = déduit de `etat`), une liste d’étapes = plusieurs branches. Damien veut du visuel : le texte reste sous « Détails ». « aucun, jamais, manquant, partiel, attente, attendu » rangent la ligne dans « À régler » : mets `etat` à jour dès que c’est réglé.
3. **Accès** : table `members` (email, app) + fonction `is_member(app)` utilisée par les règles RLS.
4. **Tâche terminée** : appelle `finir_tache` (voir « Terminer une tâche »). Ne supprime jamais une tâche finie à la main : elle manquerait dans l’historique.
5. **En fin de session** : mets à jour la ligne du projet (`pct`, `statut`, `prochaine_etape`, `en_attente`, `maj = now()`).
   À chaque session, même si le travail est reporté, actualise le Dashboard dès qu’une attente apparaît, change ou est levée. Pour chaque projet concerné, ajoute dans `en_attente` les validations, tests ou décisions attendus de Damien, sans doublons. Conserve les autres attentes et retire uniquement celles qui sont résolues. Mets `NULL` quand il ne reste rien. Place le travail restant pour les IA dans `prochaine_etape`. Relis les lignes pour vérifier la mise à jour et signale tout échec de synchronisation.
   **Cases courtes (économie de tokens)** : une attente ou une tâche = une ligne d'environ 12 mots, séparées par ` · `. Pas d'historique (« Publié (commit)… ») ni de règles déjà écrites ici : l'historique est dans git. Regroupe les tests sur le Pixel sous la forme `Pixel : …`.

## Terminer une tâche (Claude, ChatGPT, Grok Bot : même règle)

Chaque tâche finie entre dans l’onglet **Historique** du Dashboard perso (table `activite`). Un seul appel SQL retire la tâche, met le % et écrit l’historique :

```sql
select finir_tache(
  p_projet   => 'recettes',                       -- id du projet
  p_tache    => 'texte de la tâche',              -- copié depuis prochaine_etape ou en_attente (tag et priorité facultatifs)
  p_par      => 'Claude',                         -- Claude, ChatGPT, Grok Bot, Gemini ou Damien : qui a fait le travail
  p_resume   => 'L’import lit maintenant les captures d’écran de recettes.',
  p_modifs   => array['Import : lecture des captures ajoutée', 'Message clair si la photo est floue'],
  p_debloque => array['Pixel : tester l’import d’une capture'],
  p_pct      => 70,                               -- nouveau % (celui de la mise à jour si `maj_version` est remplie)
  p_preuve   => 'https://github.com/Dam29001/Mes-apps/pull/41'
);
```

- **`p_resume`** : 1 phrase courte pour Damien, sans jargon : ce qu’il a maintenant, pas ce que tu as codé. Refusé sous 40 caractères.
- **`p_modifs`** : ce qui a changé, 3 lignes courtes au plus (écran, bouton, réglage). Pas de nom de fichier ni de numéro de commit. Au moins une ligne.
- **`p_debloque`** : les tâches qui peuvent commencer maintenant, pour une IA ou pour Damien. Elles doivent déjà être dans `prochaine_etape` ou `en_attente` : ajoute-les d’abord. `'{}'` si rien.
- **`p_pct`** : réévalue-le à chaque fois ; redonne le même s’il ne bouge pas.
- **`p_preuve`** : lien `https` de la PR ou de la page, si tu en as un.
- Damien a fait sa part dans le chat (clé installée, test validé, choix) : même appel avec `p_par => 'Damien'`, et remplis aussi `p_resume` et `p_modifs`. Exemple : clé Gemini installée → l’import de recettes peut être testé.
- Travail fait sans tâche prévue : `p_tache => null` et `p_titre => 'titre court'`.
- Tâche devenue inutile, doublon ou reformulée : ce n’est pas « fini ». Modifie la case à la main, sans `finir_tache`.
- Erreur : `select annuler_tache('<id de la ligne>')` remet tout comme avant.
- Relis ensuite : `select quand, projet, par, titre, debloque, pct_avant, pct_apres from activite order by quand desc limit 3;`

## Skill design

Pour créer ou revoir un écran, utilise `.claude/skills/ui-ux-pro-max/SKILL.md` (recherche locale, Python 3). Le thème Calm sombre, `animations-ui` et les choix de Damien passent avant ses résultats.

## Versions des projets

Colonnes de `projets` : `version` (version publiée, ex. `V1`), `maj_version`, `maj_nom`, `maj_pct`, `maj_debut`, `maj_fin` (mise à jour en cours).
- Première version en construction : blanc, pas de bulle, `pct` < 100.
- Projet terminé : vert, bulle de `version`. Un projet n'est jamais clos : une nouvelle fonction devient une mise à jour.
- Mise à jour en cours : orange, avec son propre `maj_pct`. `V1.1`, `V1.2` pour une petite fonction ; `V2` pour un gros chantier. À 100 % : `version = maj_version`, puis vide les colonnes `maj_*`.
- Réévalue `pct` ou `maj_pct` à chaque nouvelle demande : il peut baisser si le travail grandit.

## Tâches de projet et routines de Grok Bot

Les projets sont seulement dans l’espace Perso (23.12.26 : retirés du Dashboard famille). Sur le Dashboard perso, une ligne de frise par projet ouvre sa fiche (`moi/pages/projets.js`), les tuiles « à moi » et « aux IA » ouvrent toutes les tâches ; Cockpit › Projets garde les cartes (`shared/project-cards.js`). Les tâches sont rangées par IA. Toucher une tâche la coche, toucher le nom de l’IA coche tout son groupe. Appui long sur n’importe quelle tâche, IA ou « À toi » (fiche, tuiles, cartes, À faire, Flux, Historique, Activité IA) : choisir l’IA, pour elle ou pour toutes les tâches cochées (réécrit leur tag). Un tag dans `en_attente` = l’IA que Damien a choisie pour l’aider : la tâche reste à lui, garde ce tag. « Valider » fait un seul lancement par IA et par projet ; « ✓ Fait » termine les tâches (`shared/task-sheet.js`).
- **Rôles (20.12.26)** : code, correction, publication → **Claude** · design, visuels, couleurs, maquettes → **ChatGPT** · orchestration, tri, audit, vérification, veille → **Grok Bot**.
- **Tag** : une tâche IA commence par `[Claude]`, `[ChatGPT]` ou `[Grok]`. Sans tag, l’IA est devinée avec les rôles ci-dessus. Mets toujours le tag quand tu écris une tâche.
- **Priorité** : range les tâches par importance. Termine par `(priorité haute)` pour l’urgent (rare) ou `(priorité basse)` ; l’affichage trie et pose un fanion devant l’urgent (`shared/priority.js` ; `level` et `plain` dans `shared/task-sheet.js`).
- L’envoi : Grok Bot via `grok-dispatch`, Claude via `claude-dispatch` (routine Claude Code « Mes-apps · tâche du Dashboard », secrets `CLAUDE_ROUTINE_URL` et `CLAUDE_ROUTINE_TOKEN` ; sans eux, Claude s’ouvre avec la demande préremplie). ChatGPT s’ouvre avec la demande préremplie et copiée.
- Le prompt de l’orchestrateur est dans `docs/grok-bot-orchestrateur.md`.

Grok Bot lit la table `projets` pour ses routines. À chaque intervention, garde donc à jour `pct`, `statut`, `fin` et surtout `prochaine_etape` : une tâche future par ligne d’environ 12 mots, séparées par ` · `, commençant par le tag de l’IA puis un verbe d’action (« [Grok] Vérifier… », « [Claude] Corriger… »), pour qu’elle soit attribuable sans contexte.

## Liens entre tâches (onglet Flux)

`projets.liens` dit quelle tâche de Damien débloque quelle tâche IA : `[{"de": "<texte exact dans en_attente>", "vers": "<texte exact dans prochaine_etape, sans tag>"}]`.
- Une nouvelle tâche IA attend une action de Damien (« après validation ») : ajoute le lien. Si tu reformules une des deux tâches, corrige aussi `de` ou `vers`.
- Damien a validé dans le chat : `finir_tache` avec `p_par => 'Damien'` retire sa tâche et marque le lien `fait`.
- Tu es bloqué par une erreur : ajoute `"erreur": "<une phrase simple>"` au lien, retire-la une fois corrigée.
- Tâche IA finie : `finir_tache` la retire de `prochaine_etape`, le lien reste (carte orange) ; supprime les liens finis depuis plus de 14 jours.
- Remplis aussi `p_debloque` dans `finir_tache` : c'est ce qui relie les étapes finies à la suivante dans le Flux. Un parcours sans tâche ouverte n'est plus affiché ici (il reste dans l'Historique).
- Une tâche sans lien est aussi dans le Flux, sous sa catégorie : Tester (`Pixel :`), Valider, Choisir, Installer (1er mot de la tâche) ou l’IA qui travaille. Commence donc une attente par « Pixel : », « Valider », « Choisir », « Décider », « Installer » ou « Configurer ».
- Couleurs : blanc argenté = à Damien, orange = à l'IA, pastille verte = fait, pointillés = pas encore débloqué, rouge = erreur.

## Brainstorm

Le bouton Brainstorm du Dashboard perso ouvre le micro, transcrit en direct et enregistre chaque idée dans `docs` (`app` = `moi`, `coll` = `brainstorm`, `data` = `{texte, at, ia, statut}`) avant l'envoi. Appui court sur Envoyer : Grok Bot reçoit l'idée en arrière-plan (`grok-dispatch`), rien ne s'ouvre. Appui long : un autre logo reçoit cette idée et démarre seul (Gemini : fonction `Ask`, la page range et marque « trié » ; Claude : `claude-dispatch` ; ChatGPT : page ouverte, demande lancée par `?q=`). Grok reste le choix par défaut. Les idées se gèrent dans Cockpit › Idées (`cockpit/#idees`).
Idée déjà « En cours » : toucher sa vignette, puis « Envoyer à une IA » (même geste). L'IA reçoit la dictée, les tâches restantes et l'historique : ne la retrie pas, reprends le fil. Chaque renvoi est noté dans `data.fil` = `[{at, ia, mot}]` (`mot` = réponse de Gemini) : garde `fil` quand tu réécris `data`.
1. Lis les idées `statut = 'à trier'` et la table `projets`.
2. Rattache chaque idée à un projet (ou propose un nouveau projet), et dis si c'est une étape de la première version ou une mise à jour (voir Versions).
3. Range directement dans les bonnes cases, sans attendre : travail que l'IA peut faire seule → `prochaine_etape` (IA · en autonomie) ; validations, tests ou décisions de Damien → `en_attente` (À toi). Sans doublons, garde les attentes des autres IA. Un nouveau projet ou un choix qui ne se défait pas va dans `en_attente`.
4. Passe l'idée à `statut = 'trié'` avec `titre` (2 à 5 mots, affiché dans Cockpit › Idées ; exemple « Retouches de l’Agenda ») et `tri` = liste de `{projet, version, case: 'IA' | 'Damien', texte}` (où chaque morceau est allé), relis pour vérifier, puis résume le tri à Damien.

Pages : le Dashboard perso (`moi/`) et le cockpit des projets (`cockpit/`, onglets Cockpit et Projets) lisent tout ça en direct.

## Où est le code de chaque page (pour économiser les tokens)

Ouvre seulement le fichier de la page concernée. `cockpit/` tient dans un seul fichier. Pour Carnet et Olympe, `index.html` ne garde que le HTML, les styles et les fonctions communes : ne l'ouvre que si la page en a besoin.

| App | Page | Fichier |
|---|---|---|
| Mes-apps | Dashboard famille (ex-bêta : Accueil, Tâches, Linge, À deux ; `#projets` renvoie au Dashboard perso) | `index.html` (une seule page ; `beta/` redirige ici) |
| Mes-apps | Boutons, onglets et transitions Safelight du Dashboard famille | `shared/safelight.css` (mouvement repris de la barre latérale, sans la modifier) |
| Mes-apps | Dashboard famille › Tâches : ajout, modification et projets maison (repris de Household, mêmes données) | `shared/maison.js` |
| Mes-apps | Dashboard famille › À deux (27.12.26) : 3 gestes du dimanche, 3 envies de l’année, dessins SVG et bocal qui se remplit. Tient sur un écran de téléphone : à garder | `shared/a-deux.js` |
| Mes-apps | Couleurs Braise du Dashboard famille (orange fondu sur fond sombre) ; Linge : attribut `braise` dans `household/linen.js` | `shared/braise.css` |
| Mes-apps | Dashboard perso › Ensemble : tuiles, frise des projets et fiche (volet du bas) | `moi/pages/projets.js` ; matière orange des barres : `shared/fusion.webp` |
| Mes-apps | Ancien Dashboard famille (onglet IA, vue agrandie) | `classique.html` + `shared/dashboard-family.js` |
| Mes-apps | Dashboard perso : s’ouvre sur Brainstorm (`moi/`) ; la frise et ses onglets sont à `moi/#ensemble`, 2e icône. Le micro ne démarre qu’au toucher | `moi/index.html` + `moi/pages/dashboard.js` ; passage d’une page à l’autre : fin de `moi/pages/brainstorm.js` |
| Mes-apps | Onglet À faire du Dashboard perso (tests, décisions, tâches IA) | `moi/pages/a-faire.js` |
| Mes-apps | Onglet Flux du Dashboard perso : atelier de parcours (toutes les tâches ouvertes, filtre par catégorie `CATS`, toile à glisser et zoomer, Rejouer, Étapes, Journal ; câbles = `liens` + `activite.debloque`) | `moi/pages/flux.js` |
| Mes-apps | Onglet Historique du Dashboard perso (terminé, ce que ça débloque, % ; table `activite`) | `moi/pages/historique.js` ; SQL : `supabase/migrations/20261223130000_historique_taches.sql` |
| Mes-apps | Onglet IA (famille et perso) : onglets texte, une ligne par élément, détail au toucher (même style que Cockpit › Idées) | `moi/pages/ia.js` + `shared/ia.css` (chargé en dernier) |
| Mes-apps | Page Brainstorm (les deux Dashboards) : dictée et envoi · idées en vignettes, détail, barres · style | `moi/pages/brainstorm.js` · `moi/pages/brainstorm-idees.js` · `shared/brainstorm.css` (seul fichier de style ; images `shared/brainstorm-*.webp`). Vignettes en image voulues par Damien (24.12.26), le reste sans cadres |
| Mes-apps | Volet tâche (C’est fait / envoi à l’IA, les deux Dashboards) | `shared/task-sheet.js` |
| Mes-apps | Cartes Projets superposées (arc lumineux, logo, thème, échéance, priorité ; nouveau projet : ajouter son logo et son thème) | `shared/project-space.js` |
| Mes-apps | Tâches dans les cartes Projets (groupes par IA) | `shared/project-cards.js` |
| Mes-apps | Thème sombre, accent orange partout (23.12.26 ; vert réservé à « terminé, publié, OK » ; Olympe garde le sien) | `shared/theme-dashboard.css` |
| Mes-apps | Finitions communes Famille et Perso (titres, contrastes, police ; chargé en dernier) | `shared/finitions.css` |
| Mes-apps | Règle « sans bulles » (24.12.26) : listes et sections posées sur le fond, séparées par un trait fin ; pas de cadre arrondi autour d’une ligne ou d’une section. Dashboards, Cockpit (sauf les cartes Projets superposées, à garder) et Carnet ; AI Learning : fin du style de `ai-learning.js` | `shared/fin.css` (chargé en dernier) |
| Mes-apps | Fond de braise des Dashboards Famille et Perso (24.12.26) : image fixe derrière la page, force réglée par `--braise`. Ne peins plus un bloc à la couleur du fond pour cacher ce qui est dessous : ça ferait une tache | `shared/fond.css` (chargé en dernier) ; image `shared/brainstorm-fond.webp` |
| Mes-apps | Agenda Famille : calendrier (Semaine d’abord, vacances et piquet à part) | `index.html` (`calendar`, `bars`, `byDay`) |
| Mes-apps | Agenda Famille : chat et micro (ajouter, changer, supprimer), file `household/agenda_queue` écrite dans Google par `apps-script/agenda-sync.gs` | `shared/agenda-chat.js` ; Gemini : `supabase/functions/agenda-ask/` (secret `GEMINI_API_KEY`, modèles gratuits essayés l’un après l’autre, sinon lecture simple) |
| Mes-apps | Barre latérale (Dashboards et apps) : liste des icônes | `shared/flow.js` |
| Mes-apps | AI Learning (fenêtre du Dashboard perso) | `ai-learning.js` |
| Mes-apps | Cockpit des projets (onglets Cockpit et Projets) | `cockpit/index.html` |
| Carnet voiture | Cockpit · Pleins · Trajets · Entretien · Stats | `carnet/pages/cockpit.js` · `pleins.js` · `trajets.js` · `entretien.js` · `stats.js` |
| Carnet voiture | « Lire les photos » (ticket, compteur, facture) | `lecteur` dans `carnet/index.html` ; Gemini : `supabase/functions/carnet-lire/` |
| Mes-apps | Linge (Dashboard famille) | `household/linen.js`. L’app Household est supprimée (23.12.26) : `household/index.html` renvoie au Dashboard, l’espace `household` de `docs` reste la source des données de la maison |
| Olympe | Accueil · Programme · Gods · Progrès | `olympe/pages/accueil.js` · `programme.js` · `gods.js` · `progres.js` |
| Olympe | Thème « Les marches » (noir, terre cuite, crème) | `olympe/marches.css` ; escalier : `escalier()` dans `olympe/pages/accueil.js` |
| Olympe | Fiche Séance (chrono) | `olympe/pages/seance.js` |
| Recettes « Ma table » A8 (30.12.26, thème clair ivoire et chocolat : exception au critère 7) | Style (tout se règle ici) · Accueil et semaine · fiche, Adapter, note perso · cuisine, minuteurs, appareils · Réserves, courses, planning familial, tickets, Learning (lots 2 et 3) | `core-memory-meals/public/table/` : `theme.css`, `a8.css` · `accueil.js`, `semaine.js` · `fiche.js`, `adapter.js`, `perso.js` · `cuisine.js`, `cuisson.js`, `appareils.js` · `reserves.js`, `famille.js`, `tickets.js`, `learning.js`, `assiettes.js`, `maison.css`, `epure.css` |
| Recettes (Core Memory Meals), V2 « Ma table » (25.12.26) | Table (recettes choisies dans la Bibliothèque avec le +), fiche, cuisine, découvrir, bibliothèque (tout : liens importés, combos, mix) · Parler · Importer · Pour toi (plus récentes, suggestions, filtres avec tes recettes ; page d’ouverture) · recettes en VO, FR, EN ou DE · Réglages (créateurs, Muse) · Combo (étapes regroupées, remplacer) · carnet et partage en famille. Plein écran, sans barre latérale (`data-plein` dans `shared/modules.js`) | `core-memory-meals/public/table/` (`vues.js` · `parler.js` · `importer.js` · `collections.js` · `createurs.js` · `langue.js` · `muse.js` · `combo.js` et `plan.js` · `noyau.js` ; voir `core-memory-meals/README.md`) ; lecture en ligne : `supabase/functions/recipe-import/`, `recipe-createurs/` et `recipe-traduire/` ; ajout par Muse : `muse-recettes/` |
| Allemand (A1 à B2, progression gardée sur l’appareil, aucune donnée en ligne) | Parcours · Écoute · Réviser · Grammaire | `allemand/js/parcours.js` (décor : `scene.js`) · `ecoute.js` · `reviser.js` · `grammaire.js` ; style : `allemand/app.css` |
| Allemand | Test de niveau · Leçon (5 étapes) · Exercices · Réglages | `allemand/js/test.js` · `lecon.js` · `exercices.js` · `reglages.js` ; navigation : `depart.js`, fonctions communes : `noyau.js` |
| Allemand | Contenu : 36 leçons, questions du test, genres et astuces, 748 épisodes (liens du flux public, jamais de transcription recopiée) | `allemand/donnees/lecons.js` · `test.js` · `plus.js` · `episodes.js` |

Les fichiers `pages/*.js` sont chargés avant le script principal et utilisent ses variables (`S`, `$`, `esc`…) au moment de l'appel. Une nouvelle fonction de page va dans son fichier `pages/` ; une nouvelle page ajoute aussi son fichier dans `data-pages` de la balise `update.js`.

## Captures et tests : vraies données (toutes les IA)

- Avant une capture ou un test, lis dans Supabase les lignes `projets` et `docs` utiles, et charge cette copie dans la page. N’invente ni ligne, ni date, ni `version` (`version` remplie = cercle vert « En ligne »).
- Teste **toutes** les lignes lues, pas un exemple choisi, et compare avec `main` : ce que Damien n’a pas demandé de changer reste identique.
- Dépôt public : la copie reste hors de git, et les captures ne vont que dans le chat.
- Une réponse d’IA ou un envoi simulé se dit à Damien : « simulé, à vérifier en vrai ».

## CRITÈRES avant de rendre (toutes les IA)

Pour chaque modification d'une app, réponds oui ou non à chacun avant de rendre, et montre le résultat à Damien :

1. La demande est faite en entier ?
2. Le reste de l'app est identique à `main` ?
3. Rien ne déborde à 390 px ?
4. La capture avant/après est jointe ?
5. Les données affichées sont vraies, rien d'inventé ?
6. Le geste modifié marche, sans erreur dans la console ?
7. Le style est respecté : sombre, sans bulles, plus de visuel que de texte (Olympe garde le sien) ?
8. Le Dashboard est synchronisé et relu ?

Un « non » : corrige et revérifie, 3 essais max. Encore « non » après 3 essais : arrête-toi, montre ce qui bloque et ne dis pas que c'est fini.
Ne publie rien sans l'accord de Damien.

## Bouton « Update » (toutes les pages)

Le bouton commun `shared/update.js` ouvre Claude ou ChatGPT. Sur les deux dashboards, l’en-tête tient sur une ligne et les 4 logos, toujours visibles, n’existent qu’une fois : appui = modifier la page, appui long = page d’utilisation de l’IA (`shared/usage-shortcuts.js`).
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
