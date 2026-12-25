# Core Memory Meals

Le carnet de recettes de la famille, ouvert depuis le Dashboard famille (icône couverts). V2 « Ma table » (25.12.2026, design choisi par Damien) : les plats sont des assiettes vues d’en haut, posées sur le fond de braise.

## Ce que fait l’app

- **Ma table** : une assiette par recette, nom et temps écrits le long du bord. Toucher une assiette l’agrandit en fiche. Loupe : chercher, favoris, catégories, matériel.
- **En cuisine** : une action par écran, ingrédients de l’étape, minuteur tiré du texte (il continue à l’étape suivante), glisser à gauche ou à droite.
- **Parler** : la dictée est rangée en ingrédients et étapes. Une quantité qui n’a pas été dite reste « combien ? », jamais inventée (`quantiteDite`).
- **Importer** : lien, plusieurs liens d’un coup (réponse de Muse), texte, captures, PDF ou courte vidéo. Partage Android : `./?text=…`.
- **Créateurs** : suivre quelqu’un avec le lien de son profil Instagram, un de ses Reels, son @nom ou son site. Un profil partagé depuis Instagram fait pareil. Ses recettes sont relues deux fois par jour, les anciennes restent (48 au plus).
- **Découvrir** : les recettes des créateurs suivis, un onglet par créateur, puis `public/decouvrir.json`, de vraies recettes simples et saines (600 kcal au plus par personne, 30 min au plus). Ce fichier est public : titre, lien, temps et calories seulement, jamais le texte de la recette. Jamais de recette écrite par une IA.
- **Muse** (Réglages › Muse) : l’assistant de Meta lit Instagram avec le compte de Damien et pose la recette sur la table. Bouton « Demander à Muse » quand un Reel reste incomplet.
- **Ingrédients et quantités** : ceux du créateur, mot pour mot si le site est en français. Étapes raccourcies, bouton vers l’original.

## Fichiers (`public/`)

| Fichier | Rôle |
|---|---|
| `index.html`, `table/style.css` | page et style |
| `table/app.js` | navigation, gestes, minuteurs, cadrage de la photo |
| `table/vues.js` | écrans : table, fiche, cuisine, découvrir, modifier, réglages |
| `table/muse.js` | relier Muse : demande à copier, clé, état, déconnexion |
| `table/createurs.js` | créateurs : suivre, relire, partager la liste, écrans |
| `table/parler.js`, `table/importer.js` | dictée, import et ses vérifications |
| `table/noyau.js` | carnet, photos (IndexedDB), partage en famille, doublons, dépôt Muse |
| `table/nuage.js` | session Supabase, table `docs`, fonction `recipe-import` |
| `table/recette.js` | quantités, durées, liens, contrôle de la dictée |
| `pages.js`, `ocr/` | lecture directe d’un site par le navigateur, si le service est indisponible |

Après une modification : changer `?v=` dans `index.html` (feuille de style, `importmap` et `app.js` : tous le même numéro) et `sw.js`, et le numéro de cache dans `sw.js`.

## Données

- Téléphone : `localStorage` `mijote.carnet.v1` (même format que la V1), photos dans IndexedDB `core-memory-meals`. Au premier passage en V2, l’ancien carnet est copié dans `copies/avant-v2` et les 6 recettes d’exemple non modifiées sont retirées.
- Famille : table `docs`, `app = 'household'` : `recettes` (une ligne par recette, `supprime: true` après une suppression), `recettes_photos`, `recettes_favoris` (une ligne par personne), `recettes_createurs` (une ligne par créateur : nom, portrait, site). La modification la plus récente gagne. Accès : ceux du Dashboard famille (`members`, `household`).
- Cadre de l’assiette : `cadre = {x, y, r}`, centre et rayon dans la photo, de 0 à 1.

## Lecture d’un Reel ou d’une vidéo (`supabase/functions/recipe-import`)

Dans l’ordre, jusqu’à ce que la recette soit complète : légende, texte à l’écran, paroles, commentaires, site du créateur (lien en bio). Chaque résultat est envoyé tout de suite à l’app. S’il manque quelque chose : ce qui manque est nommé, et « Joindre le DM » complète la fiche.

Secrets : `GEMINI_API_KEY` (obligatoire), `FIRECRAWL_API_KEY` (facultatif : lit la vidéo et les commentaires quand Instagram refuse l’accès sans compte, environ 2 crédits par Reel).

## Lecture d’un créateur (`supabase/functions/recipe-createurs`)

Profil public Instagram (page d’intégration, puis profil web), puis son site : écrit dans ses légendes, lien en bio, ou `nom.com` s’il porte son nom et parle de recettes. Les concours, publicités et compilations sont écartés. Titre court tiré de la publication. Si Instagram refuse, le site suffit ; si le site filtre les robots, l’app le dit.

Mêmes secrets que `recipe-import`. Sans `FIRECRAWL_API_KEY` : les 6 à 12 dernières publications au plus.

## Porte de Muse (`supabase/functions/muse-recettes`)

Serveur MCP (HTTP « streamable », sans session), un seul outil : `ajouter_recette`. Pas de lecture, de modification ni de suppression. La clé est créée dans l’app et n’est jamais gardée : `household/recettes_cles/muse` contient son empreinte SHA-256, la date de connexion et le titre de la dernière recette. « Déconnecter » coupe l’accès tout de suite. `verify_jwt = false` : Muse n’a pas de compte Supabase, la fonction vérifie elle-même la clé (en-tête `x-api-key`).

Une recette arrive dans `recettes` (`id` en `m-…`, `par: "Muse"`), sa photo dans `recettes_photos`. Même lien ou même titre : rien n’est ajouté.

## Essais

```sh
node core-memory-meals/tests/quantites.mjs
node core-memory-meals/tests/recette.mjs
deno run -A core-memory-meals/tests/import_serveur.ts <dossier avec migusto.html et reels.json>
deno run -A core-memory-meals/tests/createurs_serveur.ts <dossier avec createurs-insta.json et createurs-site.json>
deno run -A core-memory-meals/tests/muse_serveur.ts
```

Les pages d’essai restent hors de git. Gemini y est simulé.

## Ressources intégrées

- OCR : modèle français du projet [tessdata_fast](https://github.com/tesseract-ocr/tessdata_fast), sous licence Apache 2.0 (`data/LICENSE`).
- Police : Figtree (`shared/fonts/`), licence SIL Open Font License.
- Photos d’exemple de la V1 (Unsplash), gardées pour les recettes d’exemple modifiées ou favorites.
- `server.py` : ancien serveur local facultatif, sans interface dédiée.
