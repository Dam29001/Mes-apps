---
name: dashboard-projets
description: À utiliser pour toute intervention sur Mes-apps, VoxFlow ou un projet suivi dans le Dashboard (table Supabase projets) - Brainstorm à trier, répartition des tâches IA / Damien, débogage, mise à jour de version ou fin de session.
---

# Dashboard projets

Règles communes : `AGENTS.md` (à lire en entier avant tout). Ce skill dit seulement **dans quel ordre** les appliquer et **quels skills Superpowers** utiliser.

Supabase : projet `pktyosdnzdxybnsdzhle`, table `projets`, idées dans `docs` (`app='moi'`, `coll='brainstorm'`).

## 1. Démarrer

1. Lis `AGENTS.md`.
2. Lis l'état :
   ```sql
   select id, nom, statut, pct, version, maj_version, maj_nom, maj_pct, maj_fin,
          prochaine_etape, en_attente from projets order by pct;
   ```
3. Repars de `main` et lis les derniers commits des fichiers concernés (ligne `IA:` = qui est passé avant toi).

## 2. Trier le Brainstorm (répartition automatique)

Suis la section « Brainstorm » d'`AGENTS.md`. Pour chaque idée `statut = 'à trier'` :

| Morceau de l'idée | Case | Colonne |
|---|---|---|
| Code, correction, vérification que l'IA peut faire seule | IA · en autonomie | `prochaine_etape` |
| Test sur le Pixel, validation d'un visuel, choix, clé ou compte à fournir | À toi (Damien) | `en_attente` |
| Nouveau projet, choix qui ne se défait pas | À toi (Damien) | `en_attente` |

- Rattache au projet existant ; sinon propose un nouveau projet (dans `en_attente`, pas de création seule).
- Étape de 1re version ou mise à jour ? Applique « Versions » (blanc / vert + bulle / orange `maj_*`) et réévalue `pct` ou `maj_pct`.
- Grosse idée floue : skill `superpowers:brainstorming` pour la cadrer, puis `superpowers:writing-plans` pour la découper en tâches avant de les ranger.

## 3. Coder et déboguer

- Bug : `superpowers:systematic-debugging` (reproduire, trouver la cause, corriger la cause, pas le symptôme).
- Nouvelle fonction : `superpowers:test-driven-development` quand c'est testable, sinon vérification dans le navigateur à 390 px.
- Avant de dire « fini » : `superpowers:verification-before-completion`.
- Montre l'aperçu (capture ; GIF pour un appui, un appui long ou une pop-up) à Damien avant de publier.
- Commit terminé par les lignes `IA:` et `Page:` d'`AGENTS.md`.

## 4. Finir (toujours, même si c'est interrompu ou reporté)

1. Pour chaque tâche finie (la tienne ou celle de Damien) : `select finir_tache(…)`, voir « Terminer une tâche » dans `AGENTS.md`.
   Puis mets à jour la ligne de chaque projet touché : `pct` (ou `maj_pct`), `statut`, `prochaine_etape`, `en_attente`, `maj = now()`.
2. `en_attente` : ajoute validations, tests et décisions attendus de Damien ; garde celles des autres IA ; pas de doublon ; retire seulement ce qui est vraiment résolu ; `NULL` s'il ne reste rien.
3. Bugs, corrections et suggestions restants → `prochaine_etape` (tâches IA).
   Cases courtes : une ligne d'environ 12 mots par élément, sans historique ni règle d'AGENTS.md. Une tâche finie part avec `finir_tache`, jamais à la main.
4. Relis les lignes modifiées :
   ```sql
   select id, pct, statut, prochaine_etape, en_attente, maj from projets where id in (...);
   ```
   Si la relecture ne montre pas tes changements, dis-le clairement à Damien.
5. Résume en 3 lignes : fait · à toi · prochaine étape IA.
