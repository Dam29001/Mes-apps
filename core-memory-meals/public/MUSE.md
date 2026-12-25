# Ajouter une recette à Core Memory Meals

**À utiliser d’abord : la connexion privée** (app › Réglages › Muse, outil `ajouter_recette`). Le dépôt public ci-dessous reste un secours, pour des recettes que Damien veut rendre publiques.

Quand Damien demande un ajout via Muse, lire la dernière version de `core-memory-meals/public/muse.json` sur la branche `main` de `dam29001/Mes-apps`. Ce fichier est servi avec le site. Y déposer uniquement des informations destinées à être publiées. Ne jamais y mettre de données privées, de jetons ou de liens d’accès privés.

Ajouter un objet à la fin du tableau JSON, sans supprimer les autres. Exemple fictif du format

```json
{
  "id": "tartines-radis",
  "title": "Tartines aux radis",
  "servings": 2,
  "ingredients": ["2 tranches de pain", "4 radis", "50 g de fromage frais"],
  "steps": ["Rincer et émincer les radis.", "Tartiner le pain et répartir les rondelles."],
  "category": "Entrée",
  "prep": "5 min"
}
```

- Renseigner obligatoirement id (unique, stable, 1 à 100 lettres minuscules ASCII, chiffres ou tirets), title, ingredients et steps. Les deux listes contiennent des textes non vides. Écrire en français et reformuler les étapes.
- Ajouter si disponibles url (lien original), source, photo (adresse HTTPS publique autorisée), servings (entier positif), prep, cook, equipment (liste de textes), category et notes. Omettre les données inconnues.
- Vérifier les doublons par identifiant, titre et URL. Vérifier le JSON avant de publier uniquement ce fichier sur main. Si la branche a changé, relire et fusionner les ajouts.
- Confirmer le dépôt à Damien. L’application importe à l’ouverture ou au retour en ligne au premier plan. Elle ignore les fiches déjà traitées sur chaque appareil et ne remplace jamais les modifications locales. Le dépôt ne permet pas de vérifier l’import sur le téléphone.
