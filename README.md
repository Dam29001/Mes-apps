# Mes apps

Six applications web, publiées avec GitHub Pages :

| App | Dossier | Rôle |
|---|---|---|
| Dashboard | `index.html` (racine) | Page d'accueil : calendrier, avancement des projets, tâches, conversations IA à reprendre |
| AI Learning | `ai-learning.js` | Fenêtre ouverte depuis le Dashboard : leçons courtes, skills et plugins à essayer |
| Cockpit | [`cockpit/`](cockpit/) | Détail des projets (onglets Dashboard et Projets), lu en direct dans la table `projets` |
| Household | [`household/`](household/) | Jour, Agenda, Tâches, Projets, Linge, Assistant Gemini |
| Carnet voiture | [`carnet/`](carnet/) | Pleins, trajets, entretien, statistiques |
| Olympe | [`olympe/`](olympe/) | Programme sportif et séances chronométrées |
| Recettes (Core Memory Meals) | [`core-memory-meals/`](core-memory-meals/) | Carnet de recettes, enregistré sur l'appareil ([guide](core-memory-meals/README.md)) |

- Le code est public, mais il ne contient aucune donnée personnelle.
- Les données du Dashboard, de Household, Carnet voiture et Olympe sont dans une base Supabase, protégée par connexion et par des règles d'accès (RLS) : chaque adresse e-mail n'ouvre que les apps pour lesquelles elle a été autorisée.
- `shared/shim.js` fait le lien entre les apps et la base ; `shared/update.js` ajoute le bouton crayon « Update » sur chaque page.
- `supabase/functions/` contient les fonctions serveur (`ask`, `cal-sync`, `recipe-import`) et `supabase/migrations/` les changements de tables.
- `apps-script/agenda-sync.gs` envoie les agendas Google vers Household.
- Un petit job GitHub (`.github/workflows/keepalive.yml`) appelle la base chaque jour pour qu'elle ne se mette pas en pause.

Les IA qui travaillent sur ce dépôt suivent [AGENTS.md](AGENTS.md).
