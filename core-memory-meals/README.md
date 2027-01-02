# Core Memory Meals

Le carnet de recettes de la famille, ouvert depuis le Dashboard famille (icône couverts). « Ma table » A8 (30.12.2026, prototype A8.1 validé par Damien) : thème clair, ivoire et chocolat. C’est une exception au style sombre d’`AGENTS.md`.

Barre : Accueil, Recettes, Planning, Réserves, Learning. L’app s’ouvre sur l’Accueil. Dans Recettes, une rangée mène à Toutes, Favoris, Cuisinées, Ma table (les assiettes), Découvrir et Parler. Importer et la langue (Réglages) sont en haut. Retour au Dashboard famille : Réglages.

## A8 : où changer quoi

- **Style** : `table/theme.css` porte toutes les couleurs, polices, tailles, rayons et durées. `table/a8.css` dessine les écrans A8, `table/style.css` les écrans plus anciens. Aucune couleur ailleurs, sauf la porcelaine des assiettes.
- **Accueil** : cuisine à reprendre et minuteurs, plat du jour (sinon une idée de la Bibliothèque), semaine, derniers imports. Avec au moins trois aliments en réserve : jusqu’à trois plats dont tu as déjà la moitié, avec ce qui manque.
- **Semaine** (`semaine.js`) : heure de Zurich. Mardi à jeudi, la prépa de mercredi passe devant ; vendredi à lundi, celle de dimanche. Un groupe passé montre ses prochaines dates. Commun à la famille (`recettes_planning`, une ligne par jour et un plat par repas ; l’ancien `mijote.semaine.v1` est repris sans être modifié).semaine.v1`).
- **Planning** (`famille.js`, `prepa.js`) : quatre repas activables par personne, part réglable, restes du midi. « Proposer » remplit les jours vides (réserves, ingrédients communs, protéine et féculent variés) et ne pose rien sans accord. « Prépa » : ordre (le plus long d’abord), bases communes, frigo ou congélateur. Conservation : Migros iMpuls ; enfant de moins de 3 ans : HUG. Aucun autre conseil n’est écrit.
- **Réserves et courses** (`reserves.js`, `aliments.js`) : un aliment est là ou pas ; quantité et date facultatives. À la main, à la voix, en photo ou par ticket : toujours vérifié avant d’entrer. Courses : chaque source (recette, semaine, toi) garde sa part, la redemander ne double pas. Unités incompatibles : les deux quantités restent écrites. Après la cuisson, le retrait est proposé, jamais automatique.
- **Utilisé** : un appui sur un aliment l’archive en bas, dans « Utilisés » (`utilise`, il ne compte plus nulle part) ; un autre appui le remet avec sa quantité et sa date. Appui long : modifier, à racheter.
- **Doublons d’un ticket** : le même article écrit deux fois devient une ligne, prix et rabais additionnés. Un autre format reste à part.
- **Mes plats** (`assiettes.js`) : à la fin de la cuisson ou avec le +, la photo du plat remplace celle de la recette. On la glisse, on l’agrandit, on choisit sa forme. Aucune assiette ajoutée (choix de Damien). Tout se fait sur le téléphone.
- **Ce qu’on a mangé** (`#/mois`) : un calendrier des plats cuisinés. Collections ajoutées : `recettes_plats` (une ligne par plat et par jour) et `recettes_plats_photos` (les photos, réservées à la famille, jamais dans le dépôt).
- **Mise en page épurée** (`epure.css`, chargée en dernier) : plats ronds trois par ligne, puces pleines, barre flottante à icônes. Accueil et Recettes ne font qu’un écran, « Ma cuisine ». Police Figtree.
- **Le +** : appareil photo rond (il s’ouvre seul s’il est déjà autorisé), galerie, lien de recette ou Parler. Ensuite : quel plat, quelle forme (ronde, naturelle, fleur, carrée).
- **Planning** : deux semaines en ronds à glisser, puis les repas du jour touché. Mois et année dans `#/mois`.
- **Photo du frigo** : envoyée à la fonction `ask` déjà en service (IA, famille seulement), non gardée.
- **Visuels des aliments** (`visuels.js`) : emojis du téléphone (gratuits, hors ligne). Sans image fidèle, le picto du rayon reste. Exception voulue par Damien aux deux couleurs.
- **Œufs** : prix à la pièce, d’après le nombre par boîte (demandé une fois, retenu). Sans ce nombre, aucun prix unitaire.
- **Tickets et budget** (`ticket.js`, `tickets.js`) : lecture sur le téléphone (OCR), photo non gardée, somme des lignes comparée au total, doublon = même magasin, date et total. Un nom corrigé est retenu (`recettes_produits`). 30 jours d’observation sans plafond, puis la moyenne par semaine de ce mois sert de repère. Payé, mangé (prix réparti sur la durée d’un achat) et prévu sont séparés ; ce qui n’est pas connu est compté à part, jamais estimé.
- **Learning** (`learning.js`) : 12 gestes en vidéos YouTube intégrées (lecture au toucher), limites des appareils d’après les notices, SOS avec source. En cuisine, un bouton ouvre le geste de l’étape.
- **Scans du chat** (`scans.js`) : l’IA lit la photo dans le chat et écrit une ligne dans `docs` (`household`, `recettes_scans`). L’app montre une carte dans Réserves et un chiffre sur l’onglet. Rien n’entre dans les réserves ni le budget avant l’appui sur « Confirmer et ranger ». Un ticket déjà compté redemande. Format : `{ type: "ticket", par, magasin, date: "AAAA-MM-JJ", total, lignes: [{ nom, n, prix, remise, poids_g, maison, doute }], maj }` (`prix` = montant de la ligne avant rabais ; `maison: true` = ne se mange pas ; `doute: true` = mal lu) ou `{ type: "frigo", par, aliments: [{ nom, q, lieu }], maj }` (`lieu` : `frigo`, `placards`, `congelateur`). `id` neuf à chaque envoi (`scan-` + date et heure), `maj` en millisecondes.
- **Partage** (`partage.js`) : collections ajoutées `recettes_reserves`, `recettes_courses`, `recettes_planning`, `recettes_foyer`, `recettes_tickets`, `recettes_produits`, `recettes_gestes`. Une ligne par élément, la dernière modification gagne, une ligne retirée est marquée `supprime`. Aucune table ni règle modifiée.
- **Fiche** : quantité à droite (`partager` ; une ligne ambiguë reste entière), recette écrite et vidéo originale, note perso, étapes sans photo ou à photo répétée signalées (`photosEtapes`). Filtre « Photos à compléter » dans Recettes.
- **Adapter** : panneau du bas, avant et après, « Annuler » et « Revenir à l’original ». Note, portions et ingrédient remplacé vont dans `perso.js`, jamais dans la recette.
- **Cuisine** : l’étape, les portions, l’appareil et les minuteurs sont gardés (`mijote.cuisson.v1`). Un minuteur garde son heure de fin : une fermeture ne le décale pas. Une seule cuisson à la fois, l’app demande avant de la remplacer.
- **Appareils** (`appareils.js`) : un réglage n’est affiché que si la source l’écrit pour cet appareil et s’il tient dans la notice ; sinon il est barré avec la raison. Notices lues : Monsieur Cuisine Smart SKMS 1200 A1, HYSapientia HYS-AFO-01A. Cookeo Touch Mini CE922110 : réglages toujours bloqués. Rice cooker : modèle inconnu. Les modèles exacts de Damien restent à confirmer.
- **Langue de l’app** : anglais au départ, quelle que soit la langue du téléphone, puis English, Français ou Deutsch dans Réglages. Tous les écrans, messages et aides suivent (`textes.js`, `T(fr, en, de)`). Choix gardé sur le téléphone (`mijote.interface.v1`), aussi hors ligne. Recettes, notes et données de la famille ne changent pas. Une phrase ajoutée doit avoir ses trois langues (`tests/langues.mjs`).
- **Langue des recettes** : réglage à part, VO, FR, EN ou DE (`langue.js`).

## Ce que fait l’app

- **Ma table** : les recettes de la Bibliothèque que tu y poses (`horsTable: true` = seulement dans la Bibliothèque ; sans ce champ, la recette est sur la table). Le + ouvre la Bibliothèque : un appui pose ou retire, rien n’est supprimé. Une assiette par recette, nom et temps écrits le long du bord. Toucher une assiette l’agrandit en fiche. Loupe : chercher, favoris, catégories, matériel. « Tout effacer », en haut à droite, demande d’abord confirmation (la table est partagée avec la famille), puis vide la table sans rien supprimer (« Annuler » remet tout).
- **Le + de chaque plat** : choisir 2 plats à mixer, ou 2 à 4 à cuisiner ensemble. Les plats de la table d’abord, puis le reste de la Bibliothèque.
- **Appui long** sur une assiette de Ma table : retirer de la table, modifier, faire un combo, supprimer (avec confirmation). Dans la fiche, les mêmes choix sont sous le titre.
- **Combo** : 2 à 4 recettes, une seule liste d’étapes (`plan.js`). On part du service et on remonte le temps : les gestes d’un plat se glissent pendant qu’un autre cuit seul. Aucun texte réécrit ; les durées non écrites sont estimées d’après le temps total. « Remplacer » : tout le plat par une recette du carnet, ou un ingrédient par autre chose (adapté par Gemini, l’écart est montré avant d’accepter). Les recettes d’origine ne changent pas ; « Enregistrer », ou cuisiner jusqu’à la dernière étape, l’ajoute une seule fois à la Bibliothèque avec `combo = {plats, ordre, servir}`. Un mix fini y va aussi.
- **Bibliothèque** (page d’ouverture) : les liens que tu as collés, tes dictées, tes combos et les recettes aimées, la plus récente d’abord. Filtres combinés : cuisinées, à essayer, collection, plat, créateur, temps, matériel. Seuls les choix qui donnent une recette sont proposés. En haut, « Liens en attente » : les liens en lecture ou incomplets. Une lecture finie restée « à garder » y entre à l’ouverture (`rattraper()`).
- **Collections** : un dossier facultatif par recette (« Fitness », « Rapide »), commun à la famille. Filtre « Collection » › « Gérer » : créer, renommer, supprimer (les recettes restent). Une recette change de collection depuis sa fiche.
- **Appui long sur une carte** (Bibliothèque et Favoris) : une croix paraît sur la photo ; la toucher supprime la recette pour toute la famille, toucher ailleurs la range ; « Annuler » la remet (`remettre()`). Sur une recette seulement aimée, elle retire le cœur. Un import raté se supprime aussi depuis sa page. Quand rien n’a été trouvé, « Supprimer » remplace « Compléter » dans la liste, avec « Annuler ».
- **Favoris** : la même page, cœurs seulement. Une recette aimée est toujours aussi dans la Bibliothèque.
- **Cuisinées** : « Terminé » à la dernière étape compte la recette (`cuisinee()` dans `noyau.js`, gardé par personne dans `recettes_cuisinees`) et une coche verte paraît sur sa photo. La croix, en haut à droite des étapes, quitte sans rien compter.
- **Cœur** : sur chaque carte et chaque fiche. Une recette aimée hors du carnet garde sa carte (titre, lien, photo) dans la Bibliothèque ; mise sur la table, elle garde son cœur.
- **Vidéo** : le bouton lecture sur la photo ouvre la vidéo dans la page (`lecteur` dans `noyau.js`, Instagram et YouTube). Le nom du créateur ouvre l’original.
- **En cuisine** : une action par écran, ingrédients de l’étape, minuteurs tirés du texte ou libres, plusieurs à la fois, glisser à gauche ou à droite. La photo de l’étape est à côté de l’extrait du Reel, en boucle et sans le son ; toucher = pause. Sans photo d’étape : la photo du plat, avec l’étiquette « Photo du plat ». Peu de texte (retour de Damien, 30.12.26) : réglages en pictos (`tuiles`), minuteurs en cadrans, première phrase en grand. Un réglage déjà dans une tuile n’est pas réécrit (`alleger`), rien ne se perd.
- **Parler** : la dictée est rangée en ingrédients et étapes. Une quantité qui n’a pas été dite reste « combien ? », jamais inventée (`quantiteDite`).
- **Compléter à la main** : un import incomplet ou raté garde son lien jusqu’à ce que tu le complètes ou le supprimes. Ce qui a été lu est déjà rempli.
- **Importer** : lien, plusieurs liens d’un coup (réponse de Muse), texte, captures, PDF ou courte vidéo. Collection facultative au-dessus du champ. Chaque lien a sa ligne dans « Tes imports » (en attente, étape en cours, prête, ce qui manque) et un rond dans la barre au-dessus des onglets. Deux lectures à la fois. En lecture : l’étape, le temps total et la raison de l’attente (`pourquoi`, `attend` dans `suivi.js`). À l’échec : l’étape exacte de l’arrêt (`arret`). Une recette complète, avec sa photo et une photo à chaque étape, va seule dans la Bibliothèque, pas sur la table. Sans photo, elle reste dans « À compléter » avec « Ajouter une photo », même venue d’un texte ou de captures ; si une recette du même nom y est déjà, l’app demande. Le suivi est gardé sur le téléphone : app fermée ou nouveau partage, rien n’est perdu, la lecture reprend à la réouverture. Une aura tourne autour du logo, il devient vert quand c’est prêt.
- **File d’attente** : un lien partagé depuis Android (`./?text=…`) attend dans la file au lieu d’être lu. L’app demande sa collection (existante, nouvelle ou aucune) et la repropose au partage suivant tant que la file n’est pas vide. Elle survit à la fermeture ; un lien déjà dans la file, en lecture ou dans la Bibliothèque est refusé ; toucher un lien change sa collection, la croix le retire. « Importer tout » passe 60 liens au plus dans « Tes imports » ; une recette incomplète garde sa collection. Un profil ou un texte partagé marche comme avant.
- **Découvrir** (code `createurs`) : seulement les recettes de tes créateurs ; les tiennes sont dans la Bibliothèque. D’abord les 3 plus récentes, puis 5 suggestions du jour : pas encore gardées, proches de ce que tu gardes ou aimes. La catégorie est devinée d’après le titre tant que la recette n’est pas importée. Leurs recettes sont relues deux fois par jour, les anciennes restent (48 au plus). Loupe : chercher chez eux, puis dans leurs sites. L’ancien onglet « Pour toi » y a été réuni (26.12.2026).
- **Bouton +** : un seul champ. Un lien de recette la lit ; un profil Instagram, un @nom ou la page d’accueil d’un site ajoute le créateur, sans quitter la page. En cas d’échec, le logo ouvre l’explication.
- **Filtres de Découvrir** : Catégorie et Créateur, qui se croisent, et la langue. Chacun ouvre une petite bulle sous son bouton (`bulle()` dans `noyau.js`), comme le bouton + (lien de recette, créateur, photo ou PDF).
- **Langue des recettes** (`langue.js`) : VO, FR, EN ou DE, un seul choix pour toute l’app, français au départ. Titres, ingrédients, étapes et cuisine sont traduits tout seuls, puis gardés sur le téléphone. La recette enregistrée ne change jamais ; « Modifier » reste sur son texte. VO montre le texte du créateur (`vo`) ; un combo n’est pas traduit.
- **Réglages** (engrenage, en haut des quatre onglets) : tes créateurs (voir, ajouter, retirer), partage en famille, copie de sécurité.
- Migusto et FOOBY sont retirés de Découvrir (25.12.2026, demande de Damien) ; un lien collé de ces sites se lit toujours. Jamais de recette écrite par une IA.
- **Muse** (Réglages › Muse) : l’assistant de Meta lit Instagram avec le compte de Damien et pose la recette dans la Bibliothèque, pas sur la table. Bouton « Demander à Muse » quand un Reel reste incomplet ; quand la recette arrive, le lien en attente se ferme tout seul.
- **Photo à chaque étape** (règle de Damien) : la fiche montre la photo de chaque étape à côté du texte. Elle vient de la source : photos pas à pas du site, images des étapes dans la recette structurée, ou image de la vidéo au moment du geste. Jamais une image générée ni la photo du plat répétée. Une étape sans photo rejoint sa voisine (`rejoindre` dans `etapes.js`) ; s’il en reste une seule sans photo, la recette attend dans « À compléter » avec « Pas de photo à chaque étape — cherche une autre recette », et tu peux y poser tes propres photos. Vaut aussi depuis Découvrir. Vidéo YouTube : pas d’image lisible, donc « À compléter ». Les recettes déjà dans la Bibliothèque et les dépôts de Muse ne changent pas.
- **Ingrédients et quantités** : ceux du créateur, mot pour mot si le site est en français. Étapes toujours courtes (`etapes.js`) : 6 à 8 étapes essentielles, micro-étapes réunies, sans récit ; aucune quantité, durée, température ni réglage de robot (vitesse, sens inverse) perdu ni ajouté. Bouton vers l’original.

## Fichiers (`public/`)

| Fichier | Rôle |
|---|---|
| `index.html`, `table/style.css` | page et style des écrans plus anciens |
| `table/theme.css`, `table/a8.css` | réglages du style A8 · écrans A8 |
| `table/accueil.js`, `table/semaine.js` | Accueil, Planning · calcul de la semaine (testé) |
| `table/fiche.js`, `table/adapter.js`, `table/perso.js` | fiche · panneau Adapter · note et version de chacun |
| `table/cuisine.js`, `table/cuisson.js`, `table/appareils.js` | écran de cuisine · session et minuteurs (testé) · réglages des appareils (testé) |
| `table/partage.js` | listes communes à la famille |
| `table/aliments.js`, `table/prepa.js`, `table/ticket.js` | aliments et quantités · proposer et préparer · lire et compter les tickets (calcul seul, testés) |
| `table/reserves.js`, `table/famille.js`, `table/tickets.js`, `table/learning.js`, `table/maison.css` | écrans des lots 2 et 3 |
| `table/scans.js` | scans envoyés par l’IA depuis le chat, à confirmer |
| `table/heure.js` | heure commune : celle du serveur, gardée hors ligne ; toute date `maj` partagée passe par `dater()` |
| `table/textes.js` | langue de l’app, `T(fr, en, de)`, traduction des messages d’erreur et des mots enregistrés en français |
| `table/app.js` | navigation, gestes, minuteurs, cadrage de la photo |
| `table/vues.js` | écrans : table, découvrir, bibliothèque, modifier, réglages |
| `table/muse.js` | relier Muse : demande à copier, clé, état, déconnexion |
| `table/createurs.js` | créateurs : suivre, relire, partager la liste, écrans |
| `table/combo.js`, `table/plan.js` | combo : écran, remplacer · ordre des étapes (calcul seul, testé) |
| `table/extraits.js` | extraits du Reel en cuisine : passages gardés (`mijote.extraits.v1`, partagés dans `recettes_extraits`), 12 vidéos au plus sur le téléphone |
| `table/parler.js`, `table/importer.js` | dictée · import, ses vérifications et la file d’attente (`mijote.file.v1`) |
| `table/suivi.js` | suivi des imports : lignes gardées (`mijote.suivi.v1`, 40 au plus sans compter celles à compléter ; finies : 1 jour, à voir : 7 jours) et barre au-dessus des onglets |
| `table/collections.js` | collections : liste (`mijote.collections.v1`), partage en famille, volets choisir et gérer |
| `table/noyau.js` | carnet, photos (IndexedDB), partage en famille, doublons, dépôt Muse |
| `table/nuage.js` | session Supabase, table `docs`, fonction `recipe-import` |
| `table/recette.js` | quantités, durées, liens, contrôle de la dictée, calculs des collections et de la file |
| `table/etapes.js` | étapes courtes et contrôle des nombres (calcul seul, testé), partagé avec la fonction `recipe-import` |
| `pages.js`, `ocr/` | lecture directe d’un site par le navigateur, si le service est indisponible |

Après une modification : changer `?v=` dans `index.html` (feuille de style, `importmap` et `app.js` : tous le même numéro) et `sw.js`, et le numéro de cache dans `sw.js`. Un nouveau fichier s’ajoute aussi dans `data-files` du bouton Update (`index.html`).

## Données

- Téléphone : `localStorage` `mijote.carnet.v1` (même format que la V1), photos dans IndexedDB `core-memory-meals` (étapes : clés `e:<recette>:<étape>`). Au premier passage en V2, l’ancien carnet est copié dans `copies/avant-v2` et les 6 recettes d’exemple non modifiées sont retirées.
- Famille : table `docs`, `app = 'household'` : `recettes` (une ligne par recette, `supprime: true` après une suppression), `recettes_photos`, `recettes_etapes` (photos des étapes, une ligne par recette), `recettes_favoris` (une ligne par personne : `ids` du carnet, `idees` = cartes aimées hors du carnet), `recettes_createurs` (une ligne par créateur : nom, portrait, site), `recettes_perso` (une ligne par personne : `liste` = recette → `{note, portions, adapte, maj}` ; ajoutée par A8, sans migration : l’effacer remet les originaux), `recettes_collections` (une ligne par collection : `nom`, `maj`, `supprime`). Une recette porte l’`id` de sa collection dans `collection` ; sans ce champ, ou si la collection est supprimée, elle n’en a pas. La modification la plus récente gagne. Accès : ceux du Dashboard famille (`members`, `household`).
- Cadre de l’assiette : `cadre = {x, y, r}`, centre et rayon dans la photo, de 0 à 1.

## Lecture d’un Reel ou d’une vidéo (`supabase/functions/recipe-import`)

Du moins cher au plus cher en jetons, et on s’arrête dès que la recette est complète :

1. **Légende** : si elle renvoie seulement au DM ou à la bio, sans rien qui ressemble à une recette, Gemini n’est pas appelé.
2. **Site du créateur** (lien en bio) : recette structurée, sans IA. En français et complète, ingrédients repris tels quels et étapes réunies par `etapes.js`. S’il en reste trop ou de trop longues, un seul appel à Gemini les raccourcit ; si un nombre, un réglage ou une étape manque, un seul nouvel essai, puis le texte du créateur. Les photos d’étapes de la page suivent leur étape (`etapesPhotos`). La recherche Google via Gemini ne part que si la légende parle du blog ou du site. Une page au titre trop peu ressemblant attend en réserve et ne sert que si la suite ne donne rien de complet.
3. **Commentaires** : seulement ceux qui ressemblent à une recette, 6000 caractères au plus.
4. **Vidéo** : texte à l’écran et paroles dans le même appel, avec 1000 caractères de légende au plus. Les gestes vus à l’image sont le dernier recours.

**Photo**, sans IA et dans cet ordre : image de la recette (JSON-LD), `og:image`, miniature Instagram, même recette sur le site du créateur, puis une image de la vidéo prise par le téléphone. Rien trouvé : la recette attend dans « À compléter ».

**Mise en ligne** : la fonction publiée charge ce fichier, et `etapes.js`, depuis GitHub à un commit précis. Après une modification de l’un des deux : fusionner, puis remplacer le numéro de commit. Coller `index.ts` seul ne suffit plus.

Chaque résultat est envoyé tout de suite à l’app. S’il manque quelque chose : ce qui manque est nommé, et « Joindre le DM » complète la fiche.

Lecture coupée : l’app envoie un numéro `suivi`. La fonction va au bout même si le téléphone est parti et note chaque vérification puis la fiche dans `docs` (`household` / `recettes_imports`). L’app la reprend à la réouverture, sans deuxième lecture, puis efface la ligne ; les lignes oubliées partent après 2 jours.

Secrets : `GEMINI_API_KEY` (obligatoire), `FIRECRAWL_API_KEY` (facultatif : lit la vidéo et les commentaires quand Instagram refuse l’accès sans compte, environ 2 crédits par Reel).

Extraits : `{ extraits: { url, steps } }` renvoie la vidéo du Reel et, dans l’en-tête `x-extraits`, le passage `[début, fin]` de chaque étape, ou `null` si le geste n’est pas filmé. Sans `steps`, la vidéo seule, sans IA. `clip` : l’adresse de la vidéo déjà trouvée par l’import (Instagram seulement), pour ne pas la chercher deux fois. `fichier` : une vidéo jointe, seuls les passages reviennent.

Combo : `{ adapter: { title, servings, ingredients, steps, enlever, mettre } }` renvoie la recette adaptée (`kind: "adapte"`).

## Traduction (`supabase/functions/recipe-traduire`)

`{ langue: "fr" | "en" | "de", lignes: [...] }` rend autant de lignes, dans le même ordre (80 au plus par envoi). Aucune unité n’est convertie. Si un nombre change ou si une ligne manque, la ligne d’origine est rendue. Rien n’est stocké sur le serveur. Seul secret : `GEMINI_API_KEY`.

## Lecture d’un créateur (`supabase/functions/recipe-createurs`)

Profil public Instagram (page d’intégration, puis profil web), puis son site : écrit dans ses légendes, lien en bio, ou `nom.com` s’il porte son nom et parle de recettes. Les concours, publicités et compilations sont écartés. Titre court tiré de la publication. Si Instagram refuse, le site suffit ; si le site filtre les robots, l’app le dit.

Mêmes secrets que `recipe-import`. Instagram refuse souvent les serveurs : `FIRECRAWL_API_KEY` est alors nécessaire (1 crédit par lecture). Si la lecture échoue, l’app affiche la raison (clé absente, refusée, plus de crédits) et « Réessayer ».

## Porte de Muse (`supabase/functions/muse-recettes`)

Serveur MCP (HTTP « streamable », sans session), un seul outil : `ajouter_recette`. Pas de lecture, de modification ni de suppression. La clé est créée dans l’app et n’est jamais gardée : `household/recettes_cles/muse` contient son empreinte SHA-256, la date de connexion et le titre de la dernière recette. « Déconnecter » coupe l’accès tout de suite. `verify_jwt = false` : Muse n’a pas de compte Supabase, la fonction vérifie elle-même la clé (en-tête `x-api-key`).

Une recette arrive dans `recettes` (`id` en `m-…`, `par: "Muse"`), sa photo dans `recettes_photos`. Même lien ou même titre : rien n’est ajouté.

## Essais

```sh
node core-memory-meals/tests/a8.mjs
node core-memory-meals/tests/quantites.mjs
node core-memory-meals/tests/recette.mjs
node core-memory-meals/tests/plan.mjs
node core-memory-meals/tests/collections.mjs
node core-memory-meals/tests/etapes.mjs
deno run -A core-memory-meals/tests/import_serveur.ts <dossier avec migusto.html, reels.json, site.html et site-recherche.json ; boeuf.html facultatif, page aux étapes illustrées>
deno run -A core-memory-meals/tests/traduire_serveur.ts
deno run -A core-memory-meals/tests/createurs_serveur.ts <dossier avec createurs-insta.json et createurs-site.json>
deno run -A core-memory-meals/tests/muse_serveur.ts
```

Les pages d’essai restent hors de git. Gemini y est simulé.

## Ressources intégrées

- OCR : modèle français du projet [tessdata_fast](https://github.com/tesseract-ocr/tessdata_fast), sous licence Apache 2.0 (`data/LICENSE`).
- Polices : Fraunces et DM Sans (`shared/fonts/`), licence SIL Open Font License.
- Photos d’exemple de la V1 (Unsplash), gardées pour les recettes d’exemple modifiées ou favorites.
- `server.py` : ancien serveur local facultatif, sans interface dédiée.
