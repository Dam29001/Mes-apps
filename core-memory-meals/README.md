# Core Memory Meals

Un carnet de cuisine en français, pensé pour Chrome sur Android. On peut y importer une recette par lien, captures ou texte, corriger son contenu, puis la cuisiner étape par étape. Six recettes de départ illustrent le carnet à la première ouverture. Chacune peut être modifiée ou supprimée.

## Version GitHub Pages

Le bouton de Mes-apps ouvre le dossier public de cette application. Sur GitHub Pages, les captures sont analysées sur l’appareil avec Tesseract.js 6.0.1 et tesseract.js-core 6.0.0. Le navigateur peut importer un lien directement lorsque le site autorise la lecture depuis une autre origine (CORS) et fournit une recette JSON-LD. Sinon, choisir les captures ou le texte. Le lien reste attaché à la fiche. Le partage Android utilise le service worker après installation.

Le carnet est conservé dans le profil du navigateur, sur l’origine GitHub Pages commune aux applications du même domaine. Exporter la sauvegarde depuis l’ancien aperçu puis la restaurer ici pour retrouver ses recettes.

La suite du guide concerne la version complète avec serveur Python, à lancer depuis le dossier core-memory-meals.

## Lancer le projet

Prérequis : Python 3.10 ou plus, curl et Tesseract OCR 5. Sous Debian ou Ubuntu, les paquets système sont `python3-venv`, `curl` et `tesseract-ocr`. Le modèle français est fourni dans `data/`.

Depuis la racine du projet :

```sh
python3 -m venv .venv
. .venv/bin/activate
python -m pip install -r requirements.txt
python server.py
```

Ouvrir <http://localhost:3000>. Le serveur écoute sur `0.0.0.0:3000`. Les variables `HOST` et `PORT` permettent de modifier l’adresse et le port. L’interface ne nécessite ni compilation, ni service d’IA, ni clé API.

## Utiliser le carnet sur le Pixel

1. Ouvrir l’adresse HTTPS de l’application dans Chrome. L’aperçu Cloud privé demande l’accès au compte propriétaire de l’environnement. Core Memory Meals fonctionne ensuite sans compte applicatif.
2. Choisir **Importer une recette**. Pour un résultat Google, ouvrir d’abord la page du site de cuisine et copier son adresse. Pour Instagram, coller l’adresse de la publication.
3. Si le site limite la lecture, choisir **Importer des captures** ou **Coller la légende**. Le lien reste joint à la fiche. L’appareil photo et le sélecteur d’images sont accessibles depuis l’onglet **Capture**. La flèche de chaque image permet de la remonter dans l’ordre de lecture.
4. Corriger la fiche, puis l’enregistrer. Les zones d’ingrédients et d’étapes utilisent une ligne par élément. Pour les captures et le texte collé, le texte brut reste accessible dans **Source, temps et autres détails**.
5. Depuis une fiche, ajuster les portions, cocher les ingrédients ou ouvrir **Mode cuisine**. Utiliser le cœur pour retrouver une recette dans **Mes favoris**.
6. Pour installer le carnet, ouvrir le menu de Chrome, puis **Ajouter à l’écran d’accueil** ou **Installer l’application**, selon la version d’Android. Le manifeste et le service worker nécessitent HTTPS sur le téléphone. Après le premier chargement complet, le carnet, ses exemples, la recherche, le mode cuisine et l’import texte fonctionnent hors ligne.

### Raccourcis et collage

Sur l’accueil, **Coller** lit le lien du presse-papiers avec l’autorisation du navigateur. Coller directement dans le champ de l’accueil ou dans **Importer → Lien** lance également la lecture. La fiche reste à vérifier avant enregistrement.

Le bouton **Onglets** en bas de l’écran permet de choisir jusqu’à quatre raccourcis, de modifier leurs noms et de les déplacer avec les flèches. Les préférences sont enregistrées dans le navigateur de cet appareil.

### Partager directement vers Core Memory Meals

Dans Chrome sur Android, ouvrir Core Memory Meals puis choisir **⋮ → Ajouter à l’écran d’accueil → Installer** (ou **Installer l’application**). L’installation enregistre Core Memory Meals comme destination de partage dans Android. L’option **Créer un raccourci** crée uniquement une icône de lancement.

- Depuis Instagram, ouvrir le partage de la publication ou du Reel, puis **Partager vers…** ou **Plus** pour afficher les applications Android. Choisir **Core Memory Meals**.
- Depuis une page de recette dans Chrome, utiliser **⋮ → Partager → Core Memory Meals**.
- Core Memory Meals lance la lecture du lien et ouvre la fiche de vérification. **Enregistrer la recette** l’ajoute au carnet. Si Instagram limite l’accès, le lien reste présent et la légende envoyée par l’application source est disponible dans l’onglet Texte. Le partage de texte seul fonctionne aussi hors ligne.

Le mécanisme Web Share Target est déclaré dans le manifeste. Il accepte les champs Android de titre, texte et URL, y compris un lien intégré à une légende. Le service worker reçoit le POST et ouvre l’import. Le serveur accepte aussi cette navigation lorsque le worker n’est pas encore actif. Les paramètres de partage sont retirés de l’adresse avant de lancer la lecture.

### Changer d’appareil ou d’adresse

Dans **Sauvegardes**, exporter le JSON avant de changer de navigateur, de passer de l’aperçu à une autre adresse, ou d’effacer les données de Chrome. Sur le nouvel appareil, choisir ce fichier et confirmer la restauration. Le carnet est associé à l’origine web et au profil du navigateur. La restauration remplace le carnet courant après validation du fichier. L’export conserve les adresses des photos et vidéos externes, dont l’affichage dépend de leur disponibilité.

## Architecture

- **Interface** — HTML, CSS et modules JavaScript servis depuis `public/`. La navigation, l’édition, le filtrage et le recalcul des portions s’exécutent sur l’appareil. `localStorage` conserve les recettes et leurs favoris. Une erreur de quota est signalée avant de quitter l’éditeur.
- **Import de lien** — `POST /api/import` récupère la page publique côté serveur. L’extracteur cherche d’abord Schema.org Recipe dans le JSON-LD (y compris les graphes et sections), puis dans les microdonnées HTML. À défaut, il lit les rubriques d’ingrédients et de préparation de l’article ou les lignes culinaires identifiables. Pour Instagram, il peut lire la légende accessible. Les introductions et commentaires du site sont écartés. Une page bloquée, une demande de connexion ou un contenu insuffisant déclenche les choix de repli. Les textes de la source conservent leur langue.
- **Médias** — La fiche conserve la photo principale, les photos supplémentaires identifiées et l’adresse de la vidéo associée lorsqu’elle est fournie. Un fichier vidéo direct dispose d’un lecteur avec commandes. Une vidéo hébergée sur une plateforme s’ouvre par son lien.
- **Capture** — le navigateur redimensionne les images et les transmet une par une à `POST /api/ocr`. Pillow et Tesseract les traitent en mémoire, en français et dans l’ordre choisi. Le serveur renvoie le texte. Une connexion au serveur est nécessaire pour ce mode. Les captures et les recettes personnelles ne sont pas enregistrées côté serveur.
- **Extraction** — un analyseur déterministe reconnaît les rubriques, les ingrédients, les étapes et le matériel mentionné. Les champs manquants restent vides. Les éléments issus de l’OCR ou d’un texte libre sont signalés pour relecture. Un rendement tel que « Makes 12 » reste dans les notes lorsqu’il n’indique pas clairement des portions.
- **Quantités** — chaque ajustement repart des lignes et des portions d’origine. Le parseur accepte notamment `1,5`, `1/2`, `1 1/2`, `½`, `250ml` et `Farine : 250 g`. Il conserve les unités et les mentions qualitatives. Les intervalles comme « 2 à 3 » restent à vérifier. Sans nombre initial de portions, il faut compléter la fiche avant le recalcul.
- **Installation et cache** — polices, icônes, photographies de démonstration et fichiers d’interface sont fournis localement. Lors d’une modification des fichiers précachés, incrémenter le nom du cache dans `public/sw.js`.

L’interface et le serveur partagent la même origine. GitHub Pages seul ne peut pas exécuter les deux routes Python. Pour un hébergement durable, servir l’application derrière un frontal HTTPS et conserver les contrôles d’accès voulus.

### Sortie réseau du serveur

En mode direct, le serveur vérifie les destinations publiques, fixe l’adresse résolue pour la requête curl et revérifie chaque redirection. Les requêtes ont des limites de taille, de durée et de concurrence. Le serveur local n’a besoin d’aucun secret.

Sur l’environnement Cloud de l’aperçu, la résolution des destinations est déléguée au proxy de sortie de la plateforme. Le serveur y est lancé avec `MIJOTE_TRUST_PROXY=1`. Réserver ce réglage à un proxy de confiance qui bloque les réseaux internes et les services de métadonnées, y compris après résolution DNS. Il utilise les variables HTTP(S)_PROXY du serveur.

## Vérifications

Les parcours de bout en bout ont été exécutés dans Chromium avec un viewport tactile de **412 × 915 pixels CSS**, un facteur de pixels de 2,625 et la locale française. Les requêtes de pages, le moteur OCR, le stockage du navigateur et les fichiers de sauvegarde ont réellement été utilisés.

| Parcours | Résultat observé |
| --- | --- |
| Réception d’un partage Android simulé | Le POST déclaré dans le manifeste ouvre automatiquement la vérification pour une URL de recette. Un lien Instagram inclus dans une légende conserve le lien et le texte de repli. Le texte seul fonctionne également hors ligne avec le service worker. Le sélecteur natif Android reste à vérifier sur le téléphone. |
| URL publique avec Recipe | « Easy pancakes » de BBC Good Food : titre, source, photo, lien, 6 ingrédients, 5 étapes, préparation de 10 min et cuisson de 20 min. |
| Fiche avec vidéo | « Basil Pesto » de Love & Lemons : 8 ingrédients, 3 étapes, une photo (variantes de taille dédoublonnées) et une vidéo de 44 s. Lecture contrôlée dans Chromium mobile après enregistrement et rechargement. |
| Instagram inaccessible | Une URL de publication indisponible déclenche les deux choix de repli. Le lien est conservé en passant aux captures puis dans la fiche. |
| Deux captures | Deux images PNG de texte français ont été chargées à l’envers puis remises en ordre. L’OCR restitue le titre et les étapes. Le titre et les ingrédients corrigés sont enregistrés. |
| Portions et mode cuisine | Passage de 2 à 4 puis à 2 portions avec fraction simple, fraction mixte, décimale et « Sel au goût ». Navigation aller-retour entre les étapes. |
| Google et fiche incomplète | Le lien de résultats affiche l’aide. L’import de texte conserve le lien. La fiche sans étapes est signalée et peut être enregistrée. |
| Organisation | Recherche par ingrédient, ajout aux favoris et filtre par four vérifiés sur le carnet issu des imports. |
| Sauvegarde | Export de 9 recettes, restauration d’un carnet vide, rechargement, puis restauration du fichier initial et comparaison exacte de son contenu. |
| Installation | Manifeste lu sans erreur. Chromium, ouvert avec un profil normal, ne signale aucun obstacle à l’installation. |
| Hors ligne | Rechargement du carnet et enregistrement d’une nouvelle recette depuis du texte, réseau désactivé dans le navigateur. |

L’essai Instagram porte sur une publication indisponible. Le test OCR utilise deux captures de texte fabriquées pour rendre l’essai reproductible. La prise de vue avec la caméra physique et l’installation depuis le menu système restent à confirmer sur le Pixel 9a.

### Rejouer les essais

```sh
python tests/extraction.py
node tests/quantites.mjs
```

Le premier teste les microdonnées, le contenu lisible et l’écran de connexion Instagram. Le second vérifie les formats numériques et la conservation des données sources (Node.js 22.12 ou plus).

Pour les parcours mobiles, démarrer le serveur dans un premier terminal, puis dans l’environnement Python du projet :

```sh
python -m pip install playwright
python -m playwright install chromium
python tests/mobile.py
python tests/partage.py
```

Avec Chromium déjà installé, `CHROMIUM=/usr/bin/chromium python tests/mobile.py` permet d’utiliser ce binaire. `MIJOTE_URL` peut désigner une autre instance accessible au navigateur de test. Le test démarre un profil vierge et utilise une vraie page BBC Good Food. Une évolution du site ou une restriction de réseau peut changer le résultat de cet essai.

Page utilisée : <https://www.bbcgoodfood.com/recipes/easy-pancakes>.

## Ressources intégrées

- OCR : modèle français du projet [tessdata_fast](https://github.com/tesseract-ocr/tessdata_fast), sous licence Apache 2.0 (`data/LICENSE`).
- Icônes : [Lucide](https://lucide.dev), licence dans `public/assets/LICENCE-icones.txt`.
- Polices : DM Sans et Lora, licences SIL Open Font License dans `public/assets/`.
- Photographies illustratives des recettes de départ : Unsplash. [Farfalle](https://images.unsplash.com/photo-1473093295043-cdd812d0e601), [tagliatelles](https://images.unsplash.com/photo-1551183053-bf91a1d81141), [bowl](https://images.unsplash.com/photo-1512621776951-a57141f2eefd), [pancakes](https://images.unsplash.com/photo-1528207776546-365bb710ee93), [pizza](https://images.unsplash.com/photo-1574071318508-1cdbab80d002), [bol de riz](https://images.unsplash.com/photo-1547592180-85f173990554).

## Import en ligne (depuis le 13.12.2026)

Sur GitHub Pages, l’appli passe d’abord par la fonction Supabase `recipe-import` (projet Mes-apps, code dans `supabase/functions/recipe-import`). Elle lit les publications Instagram et les sites de recettes côté serveur, puis renvoie une fiche réduite à l’essentiel : photo, titre, catégorie, portions, temps, ingrédients et étapes, sans résumé ni hashtags. Avec le secret `GEMINI_API_KEY`, elle nettoie aussi les légendes et lit les captures. Sans ce secret, ou hors ligne, l’appli revient à la lecture sur l’appareil (JSON-LD, Tesseract.js, extraction locale).

Le partage Android utilise un `share_target` en GET (`./?text=…&url=…`) : il marche même avant que le service worker soit actif. Les photos importées sont réduites (760 px) et gardées dans le carnet local.
