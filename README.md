# Mes apps

Les applications web, publiées avec GitHub Pages :

| App | Dossier | Rôle |
|---|---|---|
| Dashboard famille | `index.html` (racine) | Page d'accueil familiale |
| Dashboard perso | [`moi/`](moi/) | Calendrier, avancement des projets, tâches, onglet IA |
| AI Learning | `ai-learning.js` | Fenêtre ouverte depuis le Dashboard perso : leçons courtes, skills et plugins à essayer |
| Cockpit des projets | [`cockpit/`](cockpit/) | Onglets Dashboard et Projets, lus en direct dans la table `projets` |
| Carnet voiture | [`carnet/`](carnet/) | Pleins, trajets, entretien, statistiques |
| Olympe | [`olympe/`](olympe/) | Programme sportif et séances chronométrées |
| Recettes (Core Memory Meals) | [`core-memory-meals/`](core-memory-meals/) | Carnet de recettes, enregistré sur l'appareil ([guide](core-memory-meals/README.md)) |
| Allemand | [`allemand/`](allemand/) | Cours d'allemand de A1 à B2 avec Easy German : test de niveau, leçons, écoute, révisions |

- Le code est public, mais il ne contient aucune donnée personnelle.
- Les données des Dashboards, de Carnet voiture et Olympe sont dans une base Supabase, protégée par connexion et par des règles d'accès (RLS) : chaque adresse e-mail n'ouvre que les apps pour lesquelles elle a été autorisée.
- `shared/shim.js` fait le lien entre les apps et la base ; `shared/update.js` ajoute le bouton crayon « Update » sur chaque page.
- `supabase/functions/` contient les fonctions serveur (`ask`, `cal-sync`, `recipe-import`) et `supabase/migrations/` les changements de tables.
- `apps-script/agenda-sync.gs` envoie les agendas Google vers le Dashboard famille.
- Un petit job GitHub (`.github/workflows/keepalive.yml`) appelle la base chaque jour pour qu'elle ne se mette pas en pause.

Les IA qui travaillent sur ce dépôt suivent [AGENTS.md](AGENTS.md).
