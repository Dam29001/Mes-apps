# Pour toute IA qui reprend ce projet

Lis d'abord les données, pas le code.

1. **Où en est chaque projet** : table Supabase `projets` (projet `pktyosdnzdxybnsdzhle`).
   `select id, nom, statut, pct, fin, prochaine_etape, en_attente from projets order by pct;`
   Une ligne par projet. `en_attente` = ce qui attend une action de Damien.
2. **Données des apps** : table `docs` (colonnes `app`, `coll`, `id`, `data` jsonb, `updated_at`).
   - `carnet` : `fills` (pleins), `vehicles`, `tasks`, `config`
   - `household` : `tasks`, `projects`, `linge/etat`, `calendar/family` et `calendar/personal` (`data->'events'`)
   - `ia` : `automatisations` (et `automatisations_perso` sur le Dashboard perso), `scans`, `erreurs`, `nouveautes`, lus par l'onglet IA (`moi/pages/ia.js`). Une automatisation = `nom`, `fait`, `quand`, `par`, `etat`, `derniere_execution` : ajouter une ligne suffit, sans toucher au code.
3. **Accès** : table `members` (email, app) + fonction `is_member(app)` utilisée par les règles RLS.
4. **En fin de session** : mets à jour la ligne du projet (`pct`, `statut`, `prochaine_etape`, `en_attente`, `maj = now()`).
   À chaque session, même si le travail est reporté, actualise le Dashboard dès qu’une attente apparaît, change ou est levée. Pour chaque projet concerné, ajoute dans `en_attente` les validations, tests ou décisions attendus de Damien, sans doublons. Conserve les autres attentes et retire uniquement celles qui sont résolues. Mets `NULL` quand il ne reste rien. Place le travail restant pour les IA dans `prochaine_etape`. Relis les lignes pour vérifier la mise à jour et signale tout échec de synchronisation.
   **Cases courtes (économie de tokens)** : une attente ou une tâche = une ligne d'environ 12 mots, séparées par ` · `. Pas d'historique (« Publié (commit)… ») ni de règles déjà écrites ici : l'historique est dans git. Regroupe les tests sur le Pixel sous la forme `Pixel : …`.

## Skill design

Pour créer ou revoir un écran, utilise `.claude/skills/ui-ux-pro-max/SKILL.md` (recherche locale, Python 3). Le thème Calm sombre, `animations-ui` et les choix de Damien passent avant ses résultats.

## Règles anti-défauts UI (390 px / TDAH), demandées par Damien le 23.12.26

Elles passent avant les goûts d'un skill de design et avant l'ancien thème Braise.
- Zéro texte inutile : aucun sous-titre explicatif, slogan ou jargon technique dans l'interface.
- Boutons clairs : 1 seul bouton plein par écran, avec un verbe d'action précis (« Ajouter une tâche », pas « Valider »).
- Couleur et badges réservés aux exceptions : pas de halos, dégradés, points clignotants, bordures imbriquées ni barre colorée à gauche.
- Hiérarchie simple : 1 seul bloc dominant par écran, résumé d'abord + « Voir plus » pour les longues listes, toute la ligne cliquable, jamais 2 fenêtres empilées.
- Zéro saut d'écran : réserver la place du chargement avec 1 seul skeleton à la forme finale (état fixe si `prefers-reduced-motion: reduce`).
- Avant de livrer : auto-critique sur 390 px, puis supprimer encore tout ce qui est superflu.

## Versions des projets

Colonnes de `projets` : `version` (version publiée, ex. `V1`), `maj_version`, `maj_nom`, `maj_pct`, `maj_debut`, `maj_fin` (mise à jour en cours).
- Première version en construction : blanc, pas de bulle, `pct` < 100.
- Projet terminé : vert, bulle de `version`. Un projet n'est jamais clos : une nouvelle fonction devient une mise à jour.
- Mise à jour en cours : orange, avec son propre `maj_pct`. `V1.1`, `V1.2` pour une petite fonction ; `V2` pour un gros chantier. À 100 % : `version = maj_version`, puis vide les colonnes `maj_*`.
- Réévalue `pct` ou `maj_pct` à chaque nouvelle demande : il peut baisser si le travail grandit.

## Tâches de projet et routines de Grok Bot

Sur les deux Dashboards et dans Cockpit › Projets, les cartes Projets (`shared/project-cards.js`) montrent les tâches une ligne chacune, avec le logo de l’IA qui s’en occupe. Toucher une tâche ouvre le volet (`shared/task-sheet.js`) : « C’est fait » la retire de `en_attente` ou `prochaine_etape` ; sinon elle part à l’IA choisie. Le bouton ⇄ confie la tâche à l’IA suivante (réécrit son tag).
- **Rôles (20.12.26)** : code, correction, publication → **Claude** · design, visuels, couleurs, maquettes → **ChatGPT** · orchestration, tri, audit, vérification, veille → **Grok Bot**.
- **Tag** : une tâche IA commence par `[Claude]`, `[ChatGPT]` ou `[Grok]`. Sans tag, l’IA est devinée avec les rôles ci-dessus. Mets toujours le tag quand tu écris une tâche.
- L’envoi : Grok Bot via `grok-dispatch`, Claude via `claude-dispatch` (routine Claude Code « Mes-apps · tâche du Dashboard », secrets `CLAUDE_ROUTINE_URL` et `CLAUDE_ROUTINE_TOKEN` ; sans eux, Claude s’ouvre avec la demande préremplie). ChatGPT s’ouvre avec la demande préremplie et copiée.
- Le prompt de l’orchestrateur est dans `docs/grok-bot-orchestrateur.md`.

Grok Bot lit la table `projets` pour ses routines. À chaque intervention, garde donc à jour `pct`, `statut`, `fin` et surtout `prochaine_etape` : une tâche future par ligne d’environ 12 mots, séparées par ` · `, commençant par le tag de l’IA puis un verbe d’action (« [Grok] Vérifier… », « [Claude] Corriger… »), pour qu’elle soit attribuable sans contexte.

## Liens entre tâches (onglet Flux)

`projets.liens` dit quelle tâche de Damien débloque quelle tâche IA : `[{"de": "<texte exact dans en_attente>", "vers": "<texte exact dans prochaine_etape, sans tag>"}]`.
- Une nouvelle tâche IA attend une action de Damien (« après validation ») : ajoute le lien. Si tu reformules une des deux tâches, corrige aussi `de` ou `vers`.
- Damien a validé dans le chat : retire sa tâche de `en_attente` et ajoute `"fait": "<date ISO>"` au lien.
- Tu es bloqué par une erreur : ajoute `"erreur": "<une phrase simple>"` au lien, retire-la une fois corrigée.
- Tâche IA finie : retire-la de `prochaine_etape`, le lien reste (carte verte) ; supprime les liens finis depuis plus de 14 jours.
- Couleurs : blanc argenté = à Damien, vert = à l'IA, contour = à faire, carte remplie = fini, rouge = erreur.

## Brainstorm

Le bouton Brainstorm du Dashboard perso ouvre le micro, transcrit en direct et enregistre chaque idée dans `docs` (`app` = `moi`, `coll` = `brainstorm`, `data` = `{texte, at, ia, statut}`) avant d'ouvrir Claude ou ChatGPT. Les idées se gèrent dans Cockpit › Idées (`cockpit/#idees`).
1. Lis les idées `statut = 'à trier'` et la table `projets`.
2. Rattache chaque idée à un projet (ou propose un nouveau projet), et dis si c'est une étape de la première version ou une mise à jour (voir Versions).
3. Range directement dans les bonnes cases, sans attendre : travail que l'IA peut faire seule → `prochaine_etape` (IA · en autonomie) ; validations, tests ou décisions de Damien → `en_attente` (À toi). Sans doublons, garde les attentes des autres IA. Un nouveau projet ou un choix qui ne se défait pas va dans `en_attente`.
4. Passe l'idée à `statut = 'trié'` avec `tri` = liste de `{projet, version, case: 'IA' | 'Damien', texte}` (où chaque morceau est allé), relis pour vérifier, puis résume le tri à Damien.

Pages : le Dashboard perso (`moi/`) et le cockpit des projets (`cockpit/`, onglets Cockpit et Projets) lisent tout ça en direct.

## Où est le code de chaque page (pour économiser les tokens)

Ouvre seulement le fichier de la page concernée. `cockpit/` tient dans un seul fichier. Pour Carnet, Household et Olympe, `index.html` ne garde que le HTML, les styles et les fonctions communes : ne l'ouvre que si la page en a besoin.

| App | Page | Fichier |
|---|---|---|
| Mes-apps | Dashboard famille (ex-bêta : Accueil, Projets, Tâches, Linge) | `index.html` (une seule page ; `beta/` redirige ici) |
| Mes-apps | Boutons, onglets et transitions Safelight du Dashboard famille | `shared/safelight.css` (mouvement repris de la barre latérale, sans la modifier) |
| Mes-apps | Couleurs du Dashboard famille ; Linge : attribut `braise` dans `household/linen.js` | `shared/braise.css`, puis `shared/epure.css` (règles anti-défauts, chargé en dernier) |
| Mes-apps | Barre de l’onglet Projets (projet choisi : fait · aux IA · à toi) | `shared/coulee.js` + `shared/coulee.css` |
| Mes-apps | Ancien Dashboard famille (onglet IA, vue agrandie) | `classique.html` + `shared/dashboard-family.js` |
| Mes-apps | Dashboard perso | `moi/index.html` + `moi/pages/dashboard.js` |
| Mes-apps | Onglet À faire du Dashboard perso (tests, décisions, tâches IA) | `moi/pages/a-faire.js` |
| Mes-apps | Onglet Flux du Dashboard perso (câbles entre tâches, colonne `liens`) | `moi/pages/flux.js` |
| Mes-apps | Onglet IA (famille et perso) | `moi/pages/ia.js` |
| Mes-apps | Brainstorm (perso) | `moi/pages/brainstorm.js` |
| Mes-apps | Volet tâche (C’est fait / envoi à l’IA, les deux Dashboards) | `shared/task-sheet.js` |
| Mes-apps | Cartes Projets superposées (arc lumineux, logo, thème, échéance, priorité ; nouveau projet : ajouter son logo et son thème) | `shared/project-space.js` |
| Mes-apps | Tâches dans les cartes Projets (logo IA et ⇄) | `shared/project-cards.js` |
| Mes-apps | Thème sombre vert foncé (toutes les apps sauf Olympe) | `shared/theme-dashboard.css` |
| Mes-apps | Finitions communes Famille et Perso (titres, contrastes, police ; chargé en dernier) | `shared/finitions.css` |
| Mes-apps | Agenda Famille : chat et micro, file `household/agenda_queue` écrite dans Google par `apps-script/agenda-sync.gs` | `shared/agenda-chat.js` ; Claude Haiku 5.5 : `supabase/functions/agenda-ask/` (secret `ANTHROPIC_API_KEY`, sinon lecture simple) |
| Mes-apps | Barre latérale (Dashboards et apps) : liste des icônes ; Household n’y est plus (22.12.26), sauf quand on est dedans | `shared/flow.js` |
| Mes-apps | AI Learning (fenêtre du Dashboard perso) | `ai-learning.js` |
| Mes-apps | Cockpit des projets (onglets Cockpit et Projets) | `cockpit/index.html` |
| Carnet voiture | Cockpit · Pleins · Trajets · Entretien · Stats | `carnet/pages/cockpit.js` · `pleins.js` · `trajets.js` · `entretien.js` · `stats.js` |
| Household | Jour · Agenda · Tâches · Projets | `household/pages/jour.js` · `agenda.js` · `taches.js` · `projets.js` |
| Household | Linge | `household/linen.js` (le tableau) + `household/pages/linge.js` (lien avec l'app) |
| Household | Assistant Gemini | `household/pages/assistant.js` |
| Olympe | Accueil · Programme · Gods · Progrès | `olympe/pages/accueil.js` · `programme.js` · `gods.js` · `progres.js` |
| Olympe | Thème « Les marches » (noir, terre cuite, crème) | `olympe/marches.css` ; escalier : `escalier()` dans `olympe/pages/accueil.js` |
| Olympe | Fiche Séance (chrono) | `olympe/pages/seance.js` |
| Recettes (Core Memory Meals) | Toute l'app | `core-memory-meals/public/` (`app.js`, `recipe.js`, `pages.js`, `style.css` ; voir `core-memory-meals/README.md`) ; import serveur : `supabase/functions/recipe-import/` |

Les fichiers `pages/*.js` sont chargés avant le script principal et utilisent ses variables (`S`, `$`, `esc`…) au moment de l'appel. Une nouvelle fonction de page va dans son fichier `pages/` ; une nouvelle page ajoute aussi son fichier dans `data-pages` de la balise `update.js`.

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
