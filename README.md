# Mes apps

Quatre applications web (Carnet voiture, Household, Olympe, Core Memory Meals), publiées avec GitHub Pages.

- Le code est public, mais il ne contient aucune donnée personnelle.
- Les données de Carnet voiture, Household et Olympe sont dans une base Supabase, protégée par connexion et par des règles d'accès (RLS) : chaque adresse e-mail n'ouvre que les apps pour lesquelles elle a été autorisée.
- `shared/shim.js` fait le lien entre les apps et la base.
- Un petit job GitHub (`.github/workflows/keepalive.yml`) appelle la base chaque jour pour qu'elle ne se mette pas en pause.

- [Core Memory Meals](core-memory-meals/) enregistre les recettes sur cet appareil. Le [guide](core-memory-meals/README.md) décrit les imports disponibles sur GitHub Pages.
