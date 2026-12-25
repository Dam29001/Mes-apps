# Dashboard : prêt pour la production ?

Contrôle du 25.12.2026, d'après une liste « avant de publier une app » choisie par Damien. App privée, un seul compte.

| Point | État |
|---|---|
| Accès : chaque table et chaque fonction vérifie le compte | OK |
| Clés secrètes hors du code, fichiers privés, type et taille limités | OK |
| Secours si un modèle Gemini tombe, taille des demandes limitée | OK |
| Tests automatiques et recherche de clés à chaque PR | `.github/workflows/tests.yml`, `tests/fumee.py` |
| Hors ligne signalé, pannes notées dans Activité IA | `shared/garde.js` |
| Page 404, pages hors des moteurs de recherche | `404.html`, `noindex` |
| Bibliothèque Supabase figée et servie par le site | `shared/vendor/` (Carnet et Olympe : encore par le CDN) |
| Copie chaque nuit et restauration | `supabase/migrations/20261225180000_sauvegarde_nuit.sql`, à appliquer |
| Limite de débit de `ask` et `grok-dispatch` | dans le code, à déployer |
| Mot de passe oublié | manque |
| Copie hors de Supabase | manque |
| Politique de sécurité du navigateur (CSP) | manque |
| Fonctions inutiles `Ask-` et `dynamic-responder` | à supprimer dans Supabase |

Sans objet ici : référencement, cookies, conditions d'utilisation, paiements, domaine et e-mails propres, page de statut.

## En cas de panne

1. Mauvaise mise en ligne : sur GitHub, ouvre la PR fusionnée et touche « Revert ».
2. Données abîmées : `select restaurer_doc('<jour>', '<app>', '<coll>', '<id>')` ou `select restaurer_projet('<jour>', '<id>')`.
3. Une ligne « Dashboard … » dans Activité IA › erreurs est écrite par l'app. Corrige la cause, puis supprime la ligne (`docs`, `ia/erreurs`, `id` commençant par `auto-`).
