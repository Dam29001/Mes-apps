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
| Accès lié au compte, plus à l'e-mail | `supabase/migrations/20261225190000_acces_par_compte.sql`, à appliquer |
| Mot de passe oublié | `mot-de-passe.html` ; adresse à autoriser dans Supabase › Auth › URL Configuration |
| Inscriptions | à fermer dans Supabase ; ensuite, comptes créés par Damien |
| Copie hors de Supabase | modèle prêt : `docs/modeles/sauvegarde-depot-prive.yml`, dépôt privé à créer |
| Politique de sécurité du navigateur (CSP) | sur les Dashboards (`<meta>`) ; un nouveau site appelé par la page doit y être ajouté |
| Fonctions inutiles `Ask-` et `dynamic-responder` | à supprimer dans Supabase |

Sans objet ici : référencement, cookies, conditions d'utilisation, paiements, domaine et e-mails propres, page de statut.

Donner un accès : Damien crée le compte (Supabase › Authentication › Users › Add user), donne le mot de passe en personne, puis `select donner_acces('<e-mail>', '<app>', true)`. Jamais de ligne ajoutée à la main dans `members`.

Limite : sans service d'e-mail à soi (SMTP), Supabase n'écrit qu'aux adresses de l'équipe du projet, 2 fois par heure. Les invitations et « Mot de passe oublié » ne marchent donc pas pour la famille ; Damien change leur mot de passe dans Supabase.

Ouvrir une app au public : `docs/app-publique.md`.

## En cas de panne

1. Mauvaise mise en ligne : sur GitHub, ouvre la PR fusionnée et touche « Revert ».
2. Données abîmées : `select restaurer_doc('<jour>', '<app>', '<coll>', '<id>')` ou `select restaurer_projet('<jour>', '<id>')`.
3. Une ligne « Dashboard … » dans Activité IA › erreurs est écrite par l'app. Corrige la cause, puis supprime la ligne (`docs`, `ia/erreurs`, `id` commençant par `auto-`).
