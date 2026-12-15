# Pour toute IA qui reprend ce projet

Lis d'abord les données, pas le code.

1. **Où en est chaque projet** : table Supabase `projets` (projet `pktyosdnzdxybnsdzhle`).
   `select id, nom, statut, pct, fin, prochaine_etape, en_attente from projets order by pct;`
   Une ligne par projet. `en_attente` = ce qui attend une action de Damien.
2. **Données des apps** : table `docs` (colonnes `app`, `coll`, `id`, `data` jsonb, `updated_at`).
   - `carnet` : `fills` (pleins), `vehicles`, `tasks`, `config`
   - `household` : `tasks`, `projects`, `linge/etat`, `calendar/family` et `calendar/personal` (`data->'events'`)
3. **Accès** : table `members` (email, app) + fonction `is_member(app)` utilisée par les règles RLS.
4. **En fin de session** : mets à jour la ligne du projet (`pct`, `statut`, `prochaine_etape`, `en_attente`, `maj = now()`).

Pages : `cockpit/` lit tout ça en direct (onglets Cockpit et Projets).
