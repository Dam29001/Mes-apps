;(()=>{
const lessons=[
['Gemini','Créer ton coach IA','5 min','Dans Gemini sur le Web, crée un Gem « Coach apps ». Colle cette consigne, teste-la sur Household et enregistre le Gem si le résultat te convient.','Tu es mon coach en développement. En français, explique une seule notion à partir de mon app. Donne un exercice de cinq minutes, attends mon essai puis propose une correction et un test sur mobile. Premier sujet, comment éviter un doublon dans Google Agenda ?','https://gemini.google.com/gems'],
['ChatGPT','Réduire le contexte envoyé','3 min','Utilise le crayon du Dashboard. Garde la page, le comportement attendu et un test. Compare la longueur avec ta demande habituelle.','Household › Linge. Sur 390 px, rendre toutes les icônes visibles. Conserver le glisser-déposer. Lis uniquement les fichiers concernés. Montre un aperçu avant publication.','https://chatgpt.com/'],
['Claude','Faire relire un changement','5 min','Transmets uniquement le diff utile et anonymisé. Vérifie toi-même le défaut signalé avant de modifier le code.','Relis ce diff VoxFlow. Vérifie la synchronisation du mot souligné après une pause et un changement de vitesse. Donne un scénario reproductible et la correction minimale.','https://claude.ai/new'],
['Multi-IA','Passer le relais entre modèles','8 min','Copie le même brief dans ChatGPT puis Claude. Donne les deux réponses à Gemini pour en tirer un test commun. Note quelle réponse a été la plus facile à vérifier.','Core Memory Meals importe une recette sans portions. Propose un comportement qui évite les quantités inventées, puis un test avec une recette incomplète.'],
['API','Relier les modèles au Dashboard','15 min','Sur papier, trace le trajet du brief. Le Dashboard envoie une demande authentifiée à une fonction Supabase. Elle vérifie les droits, limite le budget et appelle seulement le fournisseur choisi. Garde les clés côté serveur. Affiche le résultat avant tout partage ou écriture.','Décris un test avec deux fournisseurs simulés. Si Claude expire, conserve le brouillon et demande mon accord avant de transmettre à Gemini.'],
['Household','Vérifier une automatisation','5 min','Teste avec un événement fictif. Vérifie la date et le fuseau, annule puis contrôle que rien n’a été ajouté. Refais le test avec confirmation et vérifie qu’un seul événement existe.','Prépare un brouillon pour vendredi à 18 h, heure de Zurich. Demande confirmation et ne crée rien pendant ce test.']
]
const skills=[
['Plugin','Superpowers','Choisir la procédure selon la tâche : explorer une interface, planifier, écrire un test, isoler un bug, relire le diff puis vérifier le résultat. Aucune planification récurrente automatique.'],
['Skill','HyperFrames','Préparer une démo animée de VoxFlow. Vérifie que le sous-titre reste lisible pendant la transition.'],
['Skill','Supabase','Relire les règles d’accès avant de synchroniser les notes entre appareils. Teste avec deux comptes distincts.'],
['Skill','Google Sheets','Comparer les essais de prompts par durée, coût connu et résultat vérifié.'],
['Skill','Notion','Transformer un essai réussi en fiche réutilisable avec contraintes, consigne et test.'],
['Skill','Google Drive','Retrouver le dernier cahier des charges avant de demander une modification.'],
['Plugin','GitHub','Retrouver le dernier changement d’une page et relire son diff avant de demander un correctif.'],
['Plugin','Google Calendar','Vérifier les conflits dans le calendrier familial avant de proposer une date.'],
['À explorer','Playwright','Tester automatiquement les écrans à 390 et 1024 px avant publication. Commence par le parcours Linge.'],
['À explorer','Lighthouse','Mesurer le chargement et l’accessibilité de la page Recettes avant et après optimisation des photos.']
]
const host=document.createElement('div'),root=host.attachShadow({mode:'open'})
host.id='learningHost'
document.body.append(host)
root.innerHTML=`<style>
*{box-sizing:border-box}dialog{width:min(660px,100%);max-width:100%;max-height:94dvh;padding:0;border:1px solid var(--line);border-radius:18px;background:var(--paper);color:var(--ink);font:15px/1.45 Figtree,system-ui,sans-serif}dialog::backdrop{background:color-mix(in srgb,var(--ink) 62%,transparent)}
header,nav,.line{display:flex;align-items:center;justify-content:space-between;gap:6px}header{padding:19px 19px 12px}h1,h2,p{margin:0}h1{font-size:24px;letter-spacing:-1px}h2{font-size:18px;letter-spacing:-.45px;margin:21px 0 11px}
button,a,textarea,input,select{color:inherit;font:inherit}button,a{cursor:pointer;text-decoration:none;font-weight:650}button{border:0;background:var(--soft);border-radius:22px;padding:11px 15px}header button{display:grid;place-items:center;width:44px;height:44px;font-size:28px;line-height:1;padding:0 0 3px;border-radius:50%}nav{margin:0 16px;border-bottom:1px solid var(--line)}nav button{padding:10px 2px;background:none;font-size:13px;border-radius:0;border-bottom:3px solid transparent;color:var(--mute)}nav [aria-pressed=true]{border-color:var(--red);color:var(--ink)}
main{padding:18px}article{background:var(--soft);color:var(--ink);border:1px solid var(--line);border-radius:18px;padding:20px}
article h2{font-size:28px;line-height:1.1;margin:13px 0 9px}article button{background:var(--acc,var(--ink));color:var(--on-acc,var(--paper));margin-top:16px;font-size:14px}small{font-size:12px;color:var(--mute);display:block}article small{color:inherit;font-weight:700;letter-spacing:1px;font-size:11px}article p{font-size:14px}
details,.row,.box{padding:13px;background:var(--paper);border:1px solid var(--line);border-radius:15px;margin-bottom:8px;overflow-wrap:anywhere}summary{cursor:pointer;font-weight:650;list-style:none}summary:after{content:'+';float:right}details[open]>summary:after{content:'−'}summary small{font-weight:500}details p,.box p{margin:10px 0}details button,.action{background:var(--acc,var(--ink));color:var(--on-acc,var(--paper));font-size:13px;display:inline-block;margin:4px 6px 4px 0;padding:10px 14px;border-radius:22px}
textarea,input,select{width:100%;border:1px solid color-mix(in srgb,var(--ink) 24%,var(--line));border-radius:10px;background:var(--paper);padding:10px;font-size:16px}textarea,input{margin:6px 0}textarea{min-height:100px}progress{accent-color:var(--red);width:100%;height:10px}.tag{font-size:12px;color:var(--mute)}.row{display:flex;justify-content:space-between;align-items:center}.grow{flex:1}#msg{color:var(--ink);padding:0 15px}#msg:not(:empty){border-left:3px solid var(--red)}
@media(max-width:520px){dialog{height:100dvh;max-height:100dvh;border:0;border-radius:0}nav{margin:0 12px;flex-wrap:wrap;gap:0 2px}nav button{font-size:12px}main{padding:16px}}
.comparison article h2{margin:0 0 9px}
.compare-brief{margin-top:14px}.comparison label{display:block;font-weight:650;font-size:13px}
.comparison input,.comparison textarea,.comparison select{font-weight:400}
.comparison textarea{min-height:86px}.providers summary{position:relative;padding-right:20px}.providers summary:after{position:absolute;right:0;top:50%;transform:translateY(-50%);float:none}.comparison select{display:block;padding:8px;margin:6px 0 10px}
.metrics{display:grid;grid-template-columns:1fr 1fr;gap:8px}.metrics label{min-width:0}
.compare-entry{display:block;text-align:left;width:100%;border-radius:12px;margin-bottom:8px}
.compare-status{margin-top:8px}.compare-verdict{margin-top:16px}
.usage article h2{margin-top:0}.usage article p{max-width:48ch}
.usage label{display:block;font-weight:650;margin:18px 0 6px}
.usage .usage-task h3{font-size:16px;margin:0}.usage .usage-task p{margin:4px 0 0}
.usage .usage-links summary{padding-right:20px;position:relative}.usage .usage-links summary:after{position:absolute;top:50%;right:0;transform:translateY(-50%);float:none}
.usage .usage-links a{text-decoration:underline;text-decoration-color:var(--red);text-underline-offset:3px}
nav{flex-wrap:wrap;justify-content:flex-start;gap:4px;border:0}nav button{padding:9px 11px;border:1px solid var(--line);border-radius:22px;color:var(--ink)}nav [aria-pressed=true]{background:var(--acc,var(--ink));color:var(--on-acc,var(--paper));border-color:var(--acc,var(--ink))}
.lex .method small,.lex aside small,.lex .method b{color:var(--red);font-weight:bold;letter-spacing:.4px}.lex .method span{display:block;font-weight:400;margin:6px 0}.lex .method b{font-size:13px}.lex aside{background:var(--soft);padding:12px;border-radius:12px}.lex #total,.lex .line,.lex label{display:block;margin:10px 0}.lex .line{display:flex}.lex select{min-width:0;font-size:14px}.lex summary small{margin-top:3px}.lex summary{position:relative;padding-right:24px}.lex summary:after{position:absolute;right:0;top:0}.lex label{font-size:13px}.lex>small:last-child{margin-top:12px}
dialog{font:14px/1.45 Figtree,system-ui,sans-serif;background:var(--bg,var(--paper));height:min(100dvh,900px);overflow:auto}
h1,h2,.hub h3,.metrics b,.next strong{font-family:inherit}
h1:before{content:"";display:inline-block;background:var(--red);width:10px;height:10px;border-radius:50%;margin-right:9px}
nav{justify-content:start;gap:5px;overflow:auto}nav button{font-size:13px;white-space:nowrap}
.lex{display:flex;flex-direction:column}.lex .method{order:1}.hub{text-align:left}.hub button{text-align:left;font-size:14px;margin:0}
.cap,.cap div,.metrics,.filters,.menu button,.hub .lookup{display:flex;align-items:center;justify-content:space-between;gap:9px}
.cap{font-size:10px;letter-spacing:1.5px;color:var(--red);font-weight:bold}.cap img{width:21px;height:21px}.cap img:is([alt=ChatGPT],[alt=Grok]){filter:invert(80%) sepia(6%) saturate(260%) hue-rotate(145deg)}.cap a{display:grid;place-items:center;width:34px;height:36px}.cap div{gap:2px}
.hub h2{font-size:30px;margin:3px 0 12px;letter-spacing:-1px}
.metrics button{flex:1;background:var(--paper);border:1px solid var(--line);padding:12px 14px;border-radius:15px;font-size:12px}
.metrics b{display:block;font-size:27px}.metrics i{font:14px Figtree,system-ui,sans-serif;color:var(--mute)}
.metrics progress{display:block;width:100%;height:5px;margin:10px 0 4px;accent-color:var(--red)}
.hub .next{display:block;width:100%;background:var(--soft);color:var(--ink);border:1px solid var(--line);padding:18px;border-radius:16px;position:relative;margin-top:14px}
.next small{color:var(--red);font-size:10px;letter-spacing:1px}.next strong{display:block;font-size:19px;margin-top:5px;max-width:85%}
.next span{position:absolute;right:16px;top:28%;background:var(--red);border-radius:50%;width:34px;text-align:center;line-height:34px}
.hub h3{font-size:21px;margin:18px 0 8px}
.menu{display:grid;grid-template-columns:1fr 1fr;gap:7px}
.menu button,.hub .lookup{border:1px solid var(--line);background:var(--paper);border-radius:12px;padding:12px 10px;font-size:13px;min-height:46px}
.menu button:first-child{grid-column:1/-1}.menu span,.lookup span{color:var(--red);font-size:17px}
.hub .lookup{width:100%;background:color-mix(in srgb,var(--red) 16%,var(--paper));color:var(--red);margin:12px 0}
.filters{gap:2px;flex-wrap:wrap}.filters button{padding:9px;font-size:12px}.filters [aria-pressed=true]{background:var(--acc,var(--ink));color:var(--on-acc,var(--paper))}
#feed{border-left:1px solid var(--line);margin:15px 0 15px 6px;padding-left:18px}
#feed details{position:relative;padding:12px 0;border:0;border-bottom:1px solid var(--line);border-radius:0;margin:0;overflow-wrap:anywhere}
#feed summary{display:block;padding:0;font-size:15px}#feed summary:before{content:"";position:absolute;left:-23px;top:17px;width:9px;height:9px;background:var(--red);border-radius:50%;box-shadow:0 0 0 4px var(--bg,var(--paper))}
#feed small{display:block;color:var(--red);margin-bottom:4px;font-size:11px}#feed p{white-space:pre-line}
@media(prefers-reduced-motion:no-preference){main>* ,#feed details{animation:enter .32s ease-out both}@keyframes enter{from{opacity:0;transform:translateY(10px)}}}
.news{margin:4px 0 18px;text-align:left;color:var(--ink)}.news h3{font:600 20px Figtree,system-ui,sans-serif;margin:18px 0 8px}.news-state{color:var(--mute);font-size:13px;margin:0 0 8px}
.news-card{background:var(--paper);border:1px solid var(--line);border-left:4px solid var(--red);border-radius:14px;padding:13px 14px;margin-bottom:8px;overflow-wrap:anywhere}
.news-card h4{font:600 16px/1.3 Figtree,system-ui,sans-serif;margin:5px 0 6px}.news-meta{display:flex;flex-wrap:wrap;align-items:center;gap:6px;font-size:11px;color:var(--mute)}
.news-by{background:color-mix(in srgb,var(--red) 16%,var(--paper));color:var(--red);border-radius:20px;padding:2px 8px;font-weight:700}.news-card ul{margin:6px 0 0;padding-left:18px}.news-card li{margin:4px 0;line-height:1.4}
.news-src{display:inline-block;margin-top:8px;font-size:13px;color:var(--red);text-decoration:underline;text-underline-offset:3px}
.news-list{list-style:none;margin:0;padding:0;border:1px solid var(--line);border-radius:14px;background:var(--paper)}.news-list li{display:flex;gap:10px;justify-content:space-between;padding:10px 13px;border-bottom:1px solid var(--line);font-size:14px}.news-list li:last-child{border:0}.news-list small{color:var(--mute);white-space:nowrap;font-size:11px}
.news-more{width:100%;margin-top:8px;font-size:13px;background:color-mix(in srgb,var(--red) 16%,var(--paper));color:var(--red);border-radius:12px;padding:11px 12px}
:host([data-safe]) dialog[open]{width:min(860px,100%);height:100dvh;max-height:100dvh;padding-left:var(--rail-space);margin:auto;border:0;border-radius:0;overflow-x:hidden}
:host([data-safe]) main{min-width:0;overflow-wrap:anywhere}
/* Règle « sans bulles » (24.12.26), comme shared/fin.css */
article,details,.row,.box,.metrics button,.hub .next,.news-card,.news-list,.lex aside{background:none;border:0;border-radius:0;box-shadow:none}
article,.lex aside{padding:12px 0}details,.row,.box,.news-card{margin:0;padding:13px 0;border-bottom:1px solid var(--line)}
.metrics button{padding:12px 0}.metrics button+button{padding-left:14px;border-left:1px solid var(--line)}
.hub .next{padding:16px 0;border-block:1px solid var(--line)}.hub .next span{right:0}
.news-list li{padding:11px 0}
</style><dialog aria-label="AI Learning"><slot name="navigation"></slot><header><h1>AI Learning</h1><button aria-label="Fermer">×</button></header><nav></nav><div role="status" id="msg"></div><main></main></dialog>`
const el=s=>root.querySelector(s),d=el('dialog'),m=el('main'),tabs=['Parcours','Skills','Automatismes','Journal','Comparer','Usage']
let data,k,tab=0
el('header button').onclick=()=>d.close()
function save(next){
 try{localStorage.setItem(k,JSON.stringify(next));data=next;el('#msg').textContent='';return true}
 catch{el('#msg').textContent='Stockage indisponible. Copie ta note avant de fermer.';return false}
}
const groups=['Intelligence artificielle','Connexions','GitHub','Supabase','Sécurité','Automatisation']
const diagrams=['Demande → Modèle → Réponse','Application → Connecteur → Service','Branche → Commit → Relecture → Fusion','Application → Règles d’accès → Données','Connexion → Identité → Droits','Déclencheur → Tâche → Vérification']
const practice=['Comment vérifierais-tu la réponse de l’IA ?','Quelles données sont échangées et entre quels outils ?','Où chercherais-tu la dernière modification ?','Quelle information veux-tu retrouver ?','Qui doit pouvoir accéder à quoi ?','Quelle étape nécessite ton accord ?']
const levels=['À découvrir','En apprentissage','Maîtrisé']
const normalizeTerm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'')
const terms=`IA|Intelligence artificielle, ensemble de techniques qui permettent à une machine de réaliser des tâches comme reconnaître une voix.|un assistant|VoxFlow transcrit un podcast
IA générative|Crée du contenu à partir d’une demande.|un atelier de création|Générer un portrait pour Olympe
LLM|Large Language Model, modèle entraîné sur de grandes quantités de texte pour traiter et produire du langage.|un rédacteur|Reformuler une phrase allemande
Modèle|Système entraîné à produire des résultats à partir de données.|un moteur|Choisir le moteur de traduction
Prompt|Demande adressée au modèle.|un brief|Demander un audit sans modification
Token|Unité de texte traitée par le modèle, parfois un morceau de mot.|une brique|Un long fichier consomme plus de tokens qu’un extrait
Contexte|Informations disponibles pour répondre.|un dossier ouvert|Joindre le dernier changement de VoxFlow
Fenêtre de contexte|Quantité maximale de tokens que le modèle peut traiter ensemble.|la taille du bureau|Limiter la lecture aux fichiers utiles
Hallucination|Réponse plausible mais fausse ou inventée.|un faux souvenir|Vérifier que le commit annoncé existe
RAG|Recherche de documents pertinents avant de produire une réponse.|un livre ouvert pendant un examen|Chercher la recette avant de répondre
Embedding|Représentation numérique qui aide à comparer des contenus.|des coordonnées|Trouver les recettes proches du gratin
Inférence|Utilisation d’un modèle déjà entraîné pour produire un résultat.|un musicien qui joue|Traduire une phrase en direct
Entraînement|Ajustement du modèle à partir de données.|des répétitions|Apprendre à reconnaître des voix variées
Multimodal|Capable de traiter plusieurs types de contenus.|plusieurs sens|Analyser une capture et ta question
OCR|Reconnaissance de texte dans une image.|un scanner de texte|Lire un ticket d’essence
Transcription|Conversion de paroles en texte.|une dictée|Afficher le podcast en allemand
Latence|Temps d’attente avant un résultat.|un délai de livraison|Mesurer le retard des sous-titres
Streaming|Transmission progressive du contenu.|un robinet|Afficher les mots avant la fin du podcast

MCP|Model Context Protocol, standard qui permet à une IA de communiquer avec des outils externes.|une prise universelle|Lire un fichier avec un serveur MCP GitHub autorisé
Plugin|Extension qui ajoute des capacités à une application.|une boîte à outils|Superpowers fournit des méthodes de développement
Skill|Procédure réutilisable qui guide une IA pour une tâche précise.|une fiche de cuisine|Suivre une procédure de débogage dans VoxFlow
Connecteur|Lien entre deux services pour échanger des données selon les accès accordés.|un pont|Lire un agenda depuis ChatGPT
API|Interface qui décrit comment un logiciel peut communiquer avec un autre.|un guichet|Demander les événements du mois
Endpoint|Adresse précise d’une opération proposée par une API.|un guichet spécialisé|Envoyer une recette au service d’import
Requête|Message envoyé à un service pour demander une opération.|un bon de commande|Demander la liste des projets
Réponse HTTP|Résultat renvoyé par le serveur avec un code d’état.|un reçu|Une réponse 404 indique une ressource introuvable
JSON|Format de données organisé avec des champs, des listes et des valeurs.|une fiche structurée|Stocker les ingrédients par nom et quantité
Webhook|Notification qu’un service envoie à un autre quand un événement survient.|une sonnette|Signaler un nouveau commit au dashboard
OAuth|Mécanisme pour autoriser une application à accéder à certaines ressources.|une procuration limitée|Autoriser la lecture du calendrier familial
Client|Logiciel qui demande un service.|un client au comptoir|Le navigateur du Pixel demande les projets
Serveur|Programme ou machine qui répond aux demandes.|un comptoir de service|Fournir les données du dashboard
SDK|Ensemble d’outils de programmation pour utiliser un service.|un kit de montage|Utiliser la bibliothèque JavaScript de Supabase
URL|Adresse qui désigne une ressource.|une adresse postale|Retrouver un fil ChatGPT
Synchronisation|Mise en cohérence de plusieurs copies de données.|deux carnets mis à jour|Retrouver les mêmes événements sur tablette
Intégration|Assemblage de services dans une application.|des pièces emboîtées|Afficher YouTube dans VoxFlow

GitHub|Service qui héberge du code et facilite la collaboration.|un atelier partagé|Retrouver Mes-apps
Git|Outil qui conserve les versions des fichiers.|un historique de brouillons|Comparer deux versions du lecteur
Dépôt|Repository ou repo, espace qui contient les fichiers et leur historique Git.|un classeur|Mes-apps regroupe plusieurs applications
Branche|Ligne de développement indépendante, aussi appelée branch.|une copie de travail|Essayer un nouveau lecteur
main|Nom souvent donné à la branche principale.|le classeur de référence|Relire main avant une correction
Commit|Version enregistrée avec un message.|une photo datée|Retrouver la correction de la pause
Diff|Liste des différences entre deux versions.|un surligneur|Relire les lignes modifiées du dashboard
Pull request|PR, proposition de fusion à examiner.|une demande de validation|Relire un changement de Linge
Merge|Fusion de deux historiques de modifications.|une réunion de brouillons|Intégrer une branche validée dans main
Conflit|Modifications incompatibles à résoudre.|deux corrections sur la même phrase|Conserver les apports de Claude et ChatGPT
Push|Envoi de commits vers un dépôt distant.|un envoi postal|Transmettre une correction à GitHub
Pull|Récupération et intégration de modifications distantes.|une mise à jour du classeur|Récupérer le dernier travail de Claude
Clone|Copie locale d’un dépôt Git.|un double du classeur|Tester Mes-apps sur ordinateur
Issue|Fiche de suivi d’un problème ou d’une idée.|un ticket|Signaler un sous-titre décalé
GitHub Pages|Hébergement de pages web statiques depuis GitHub.|une vitrine|Publier le dashboard
GitHub Actions|Service qui exécute des tâches configurées dans le dépôt.|un robot d’atelier|Tester le code à chaque modification
Revert|Nouveau commit qui annule les effets d’un ancien.|une écriture inverse|Annuler une régression du lecteur

Supabase|Plateforme proposant une base PostgreSQL, la connexion des utilisateurs et d’autres services.|un centre de gestion|Charger les projets du dashboard
Base de données|Ensemble organisé d’informations consultables et modifiables.|une bibliothèque|Conserver les pleins de voiture
PostgreSQL|Logiciel qui gère des bases de données relationnelles.|un bibliothécaire|Relier un véhicule à ses pleins
SQL|Langage pour interroger ou modifier une base relationnelle.|un formulaire de recherche|Lister les projets en cours
Table|Données organisées en lignes et colonnes.|une feuille de calcul|La table projets regroupe tes applications
Ligne|Enregistrement individuel dans une table.|une fiche|La ligne VoxFlow décrit son avancement
Colonne|Champ commun à plusieurs lignes.|une rubrique|La colonne pct indique le pourcentage
Clé primaire|Champ ou combinaison de champs qui identifie chaque ligne.|un numéro de dossier|Distinguer deux projets
Clé étrangère|Référence vers une clé d’une autre table ou de la même table.|un renvoi de dossier|Associer un plein à sa voiture
RLS|Row Level Security, règles qui limitent les lignes accessibles selon l’utilisateur et l’action.|un casier personnel|Réserver les données personnelles au compte autorisé
Filtre|Condition qui limite les résultats affichés.|un tamis|Afficher les projets actifs
Index|Structure qui accélère certaines recherches.|un index de livre|Retrouver les pleins par date
Migration|Modification versionnée de la structure de la base.|un plan de rénovation|Ajouter une colonne de suivi
Sauvegarde|Copie qui permet de restaurer les données.|une photocopie de secours|Récupérer les recettes après une perte
Stockage local|Données conservées dans un navigateur sur un appareil, par exemple localStorage.|un carnet de poche|Ta progression du lexique reste sur ce navigateur
Edge Function|Fonction exécutée côté serveur à la demande.|un atelier à distance|Traiter un import de recette
Realtime|Transmission de changements aux applications abonnées.|un tableau en direct|Actualiser une lessive sur la tablette

Firewall|Pare-feu qui filtre les communications réseau selon des règles.|un poste de contrôle|Limiter les connexions à un serveur
Authentification|Vérification de ton identité.|un contrôle d’identité|Te connecter au dashboard
Autorisation|Vérification des actions permises pour ton compte.|un badge d’accès|Lire un agenda sans pouvoir le modifier
Clé API|Identifiant utilisé pour appeler un service, parfois secret.|une carte de service|Garder une clé privée Gemini côté serveur
Secret|Valeur confidentielle réservée aux composants autorisés.|une combinaison de coffre|Exclure les identifiants privés du code publié
Chiffrement|Transformation des données pour les rendre illisibles sans la clé adaptée.|une enveloppe verrouillée|Protéger des données pendant leur transport
HTTPS|Connexion web qui utilise TLS pour protéger les échanges.|un tunnel protégé|Charger le dashboard via une connexion chiffrée
Session|Période pendant laquelle une application reconnaît ton compte.|un bracelet temporaire|Rester connecté après actualisation
Jeton d’accès|Preuve numérique qui autorise certains appels pendant une durée donnée.|un billet temporaire|Lire un calendrier autorisé
Double authentification|2FA, vérification par deux facteurs différents.|deux contrôles complémentaires|Protéger ton compte GitHub
Moindre privilège|Accorder uniquement les droits nécessaires à une tâche.|une clé pour une seule porte|Donner un accès en lecture pour un audit
Permission|Droit accordé à une application ou à un utilisateur.|un feu vert|Autoriser le micro pour la dictée
Données personnelles|Informations qui permettent d’identifier une personne directement ou indirectement.|une fiche nominative|Retirer les noms avant de partager un agenda
Anonymisation|Traitement qui empêche raisonnablement de retrouver les personnes concernées.|une statistique sans identité|Utiliser des totaux anonymes dans un bilan
Journal d’audit|Historique des opérations utiles au contrôle.|un registre|Vérifier qui a modifié une tâche
Révocation|Retrait d’un droit ou d’un accès.|un badge désactivé|Déconnecter un service inutilisé
Gestionnaire de mots de passe|Outil qui conserve et génère des mots de passe.|un coffre numérique|Utiliser un mot de passe unique pour GitHub

Automatisation|Tâche exécutée selon une règle définie.|un minuteur|Lancer une revue chaque semaine
Workflow|Suite organisée d’étapes pour atteindre un objectif.|une recette|Analyser, corriger et vérifier VoxFlow
Agent IA|Système qui utilise un modèle et des outils pour poursuivre un objectif.|un assistant équipé|Examiner les modifications d’un projet
Déclencheur|Trigger, événement qui démarre une tâche.|un bouton de départ|Lancer les tests après un push
Cron|Notation ou service qui planifie des tâches récurrentes.|un réveil programmable|Prévoir une revue le dimanche
Superpowers|Ensemble de procédures pour guider le développement avec une IA.|un manuel de méthodes|Choisir une procédure de débogage pour VoxFlow
Brainstorming|Exploration de solutions avant de choisir une direction.|un tableau d’idées|Comparer deux dispositions du dashboard
Planification|Découpage du travail en étapes vérifiables.|un itinéraire|Préparer le lexique puis tester ses filtres
TDD|Test-driven development, écrire un test qui échoue avant de coder la solution.|une cible fixée avant le tir|Vérifier que pare feu retrouve Firewall
Débogage|Recherche et correction de la cause d’un défaut.|une enquête|Isoler le retard du mot souligné
Code review|Relecture des changements pour détecter des problèmes.|une seconde lecture|Vérifier le diff de Claude
Régression|Fonction qui cesse de marcher après un changement.|une réparation qui dérègle autre chose|La pause ne fonctionne plus après une refonte
Test unitaire|Vérification isolée d’une petite partie du programme.|un contrôle de pièce|Tester le calcul des kilomètres
Test d’intégration|Vérification de plusieurs composants ensemble.|un essai après assemblage|Contrôler la lecture de Supabase par le dashboard
CI|Intégration continue, contrôles automatisés des changements de code.|un contrôle qualité régulier|Tester une pull request avant fusion
Déploiement|Mise à disposition d’une version dans un environnement.|une ouverture au public|Publier la version validée sur Pages
Orchestrateur|Composant qui coordonne des outils ou des tâches.|un chef d’orchestre|Préparer une demande adaptée au projet et à l’IA choisie`.split('\n\n').flatMap((block,group)=>block.split('\n').map(line=>{
 const [name,desc,like,example]=line.split('|')
 return {name,desc,like,example,group,index:normalizeTerm(line)}
}))
function searchTerms(q,group,state,level){
 const query=normalizeTerm(q)
 return terms.filter(t=>(group<0||t.group===group)&&(level<0||(state[t.name]||0)===level)&&t.index.includes(query))
 .sort((a,b)=>Number(normalizeTerm(b.name).startsWith(query))-Number(normalizeTerm(a.name).startsWith(query)))
}
function showLexicon(){
 const key=k+':lexicon'
 let state={}
 try{const raw=JSON.parse(localStorage.getItem(key)||'{}')
 for(const {name} of terms)if([1,2].includes(raw[name]))state[name]=raw[name]}catch{}
 const opts=arr=>arr.map((v,j)=>'<option value="'+j+'">'+v+'</option>').join('')
 m.innerHTML=`<div class="lex">
 <details class="method"><summary><small>SUPERPOWERS</small>Comment vérifier un bug ?<span>Reproduire le problème, corriger sa cause, puis refaire le même test.</span><b>Cas pratique · VoxFlow</b></summary>
 <p>1. Note le mot souligné et l’heure de lecture avant de mettre en pause.</p><p>2. Reprends au même endroit. Si le mot change trop tôt, compare l’horloge audio et les repères du texte.</p><p>3. Après correction, rejoue ce passage à vitesse normale puis à 0,75×.</p></details>
 <input id="findTerm" type="search" placeholder="Rechercher un mot ou un outil…" aria-label="Rechercher dans le lexique">
 <div class="line"><select id="topic" aria-label="Thème"><option value="-1">Tous les thèmes</option>${opts(groups)}</select><select id="level" aria-label="Progression"><option value="-1">Tous les statuts</option>${opts(levels)}</select></div>
 <small id="total" role="status"></small><div id="results"></div><button id="moreTerms">Voir la suite</button><small>Progression locale sur ce navigateur, par compte.</small></div>`
 const results=el('#results'),more=el('#moreTerms'),q=el('#findTerm'),topic=el('#topic'),level=el('#level')
 let limit=10
 function stats(rows){
 el('#total').textContent=rows.length+' résultat'+(rows.length>1?'s':'')+' · '+terms.filter(t=>state[t.name]===2).length+' / '+terms.length+' maîtrisés'
 }
 function drawTerms(){
 const rows=searchTerms(q.value,+topic.value,state,+level.value)
 stats(rows)
 results.innerHTML=rows.slice(0,limit).map((t,j)=>`<details name="term" data-term="${j}"><summary>${t.name}<small>${groups[t.group]} · ${levels[state[t.name]||0]}</small></summary>
 <p>${t.desc}</p><p>Imagine ${t.like}.</p><aside><small>EXEMPLE · MES APPS</small>${t.example}.</aside><p><small>Repère · ${groups[t.group]}</small>${diagrams[t.group]}</p>
 <button type="button" aria-expanded="false">Mini-exercice</button><p hidden>Sans relire, explique « ${t.name} » avec tes mots. ${practice[t.group]}</p>
 <label>Mon statut<select>${opts(levels)}</select></label></details>`).join('')||'<p>Aucune fiche trouvée. Essaie un autre mot ou retire un filtre.</p>'
 more.hidden=limit>=rows.length
 results.querySelectorAll('details').forEach((item,j)=>{
 const t=rows[j],sel=item.querySelector('select'),btn=item.querySelector('button')
 sel.value=state[t.name]||0
 item.ontoggle=()=>{if(item.open)results.querySelectorAll('details[open]').forEach(other=>{if(other!==item)other.open=false})}
 btn.onclick=()=>{const a=btn.nextElementSibling;a.hidden=!a.hidden;btn.setAttribute('aria-expanded',String(!a.hidden))}
 sel.onchange=()=>{
 const next={...state,[t.name]:+sel.value}
 try{localStorage.setItem(key,JSON.stringify(next))}catch{sel.value=state[t.name]||0;el('#total').textContent='Enregistrement impossible sur ce navigateur.';return}
 state=next
 if(+level.value>=0){drawTerms();return}
 item.querySelector('small').textContent=groups[t.group]+' · '+levels[sel.value]
 stats(rows)
 }
 })
 }
 q.oninput=topic.onchange=level.onchange=()=>{limit=10;drawTerms()}
 more.onclick=()=>{const start=limit;limit+=10;drawTerms();results.children[start]?.querySelector('summary').focus()}
 drawTerms()
}
const labels=['Ateliers','Skills et plugins','Automatisations','Mes notes','Comparateur','Usage','Dictionnaire','Sommaire','Mon évolution']
const html=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
function overview(history){
 let state={}
 try{state=JSON.parse(localStorage.getItem(k+':lexicon'))||{}}catch{}
 const learned=terms.filter(t=>state[t.name]===2).length
 const done=new Set(data.map(x=>x.id).filter(id=>lessons[id]))
 const next=lessons.find((_,j)=>!done.has(j))
 const journal=typeof dashboardIA==='undefined'?[]:dashboardIA.entries
 const links=typeof saved==='undefined'?[]:(saved?.links||[]).filter(l=>provider(l.url)).map(l=>({agent:provider(l.url),title:l.title,at:l.at,url:l.url}))
 const items=[...links,...data.map(x=>({agent:'Mes notes',title:lessons[x.id]?.[1],body:x.note,at:x.at})),...journal]
 .sort((a,b)=>new Date(b.at)-new Date(a.at))
 const projectsList=typeof allProjects==='undefined'?[]:allProjects
 const icons=Array.from(document.querySelectorAll('.ask a img'),x=>'<a target="_blank" rel="noreferrer" href="'+html(x.parentNode.href)+'"><img alt="'+html(x.parentNode.getAttribute('aria-label'))+'" src="'+html(x.src)+'"></a>').join('')
 const menu=[6,0,1,2,4,5,3].map(j=>'<button data-go="'+j+'">'+labels[j]+'<span>→</span></button>').join('')
 m.innerHTML=`<section class="hub">
 <div class="cap">${history?'JOURNAL PERSONNEL':'MON PARCOURS'}<div>${icons}</div></div>
 <h2>${history?'Mon évolution':'Où j’en suis'}</h2>
 <div class="metrics">${[[done.size,lessons.length,'Ateliers validés',0],[learned,terms.length,'Mots maîtrisés',6]].map(([n,total,label,id])=>`<button data-go="${id}"><b>${n} <i>/ ${total}</i></b>${label}<progress value="${n}" max="${total}"></progress></button>`).join('')}</div><section class="news" id="news" aria-live="polite"></section>
 ${history?`<button class="lookup" data-go="6">Dictionnaire · ${terms.length} fiches <span>→</span></button>
 <div class="filters">${['Tout','Discussions','Projets','Notes'].map((v,j)=>'<button data-filter="'+j+'">'+v+'</button>').join('')}</div>
 <div id="feed"></div><small>Notes locales, fils liés, échanges Gemini disponibles et activité synchronisée.</small>`:
 `<button class="next" data-go="0"><small>${next?'À CONTINUER · '+next[2].toUpperCase():'PARCOURS TERMINÉ'}</small><strong>${next?next[1]:'Revoir mes ateliers'}</strong><span>→</span></button>
 <h3>Sommaire</h3><div class="menu">${menu}</div>
 <button class="lookup" data-go="8">Mon évolution <span>→</span></button>`}</section>`
 m.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>draw(+b.dataset.go))
 paintNews()
 if(!history)return
 const filters=[...m.querySelectorAll('[data-filter]')]
 function paint(j){
  filters.forEach((b,i)=>b.setAttribute('aria-pressed',i===j))
  const entries=j===2?projectsList.map(p=>({agent:'Projet · '+(p.pct??0)+' %',title:p.nom,body:p.prochaine_etape,at:p.maj})):items.filter(x=>!j||(j===1?x.url||x.agent==='Gemini · Household':x.agent==='Mes notes'))
  const feed=el('#feed')
  feed.replaceChildren()
  let offset=0
  function more(){
   for(const x of entries.slice(offset,offset+8)){
    const row=document.createElement('details')
    const date=new Date(x.at)
    row.innerHTML='<summary><small>'+html(Number.isFinite(+date)?date.toLocaleDateString('fr-CH',{day:'numeric',month:'short'})+' · ':'')+html(x.agent)+'</small>'+html(x.title)+'</summary><p>'+html(x.body||'Aucun détail supplémentaire.')+'</p>'
    if(x.url){const a=document.createElement('a');a.href=x.url;a.rel='noreferrer';a.target='_blank';a.textContent='Reprendre le fil';row.append(a)}
    feed.append(row)
   }
   offset+=8
   if(entries.length>offset){const b=document.createElement('button');b.textContent='Voir la suite';b.onclick=()=>{b.remove();more()};feed.append(b)}
  }
  more()
  if(!entries.length)feed.textContent='Aucune entrée disponible pour le moment.'
 }
 filters.forEach((b,j)=>b.onclick=()=>paint(j))
 paint(0)
}
// Fiches IA lues dans Supabase (docs · ia/nouveautes), lecture seule, rendu sans innerHTML
let news={status:'idle',items:[]}
const newsTime=x=>{const t=Date.parse(x.data?.date||'');return [isNaN(t)?0:t,Date.parse(x.updated_at||'')||0]}
async function loadNews(){
 if(news.status==='loading')return
 news={status:'loading',items:news.items}
 paintNews()
 try{
  if(typeof maClient!=='function'||!navigator.onLine)throw Error('offline')
  const db=await maClient()
  const {data:rows,error}=await db.from('docs').select('id,data,updated_at').eq('app','ia').eq('coll','nouveautes')
  if(error)throw error
  news={status:'ok',items:(rows||[]).filter(r=>r&&r.data&&typeof r.data.titre==='string'&&r.data.titre.trim())
   .sort((a,b)=>{const [da,ua]=newsTime(a),[db2,ub]=newsTime(b);return db2-da||ub-ua})}
 }catch{news={status:'error',items:news.items}}
 paintNews()
}
const mk=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e}
function newsDate(v){const t=Date.parse(v||'');return isNaN(t)?'':new Date(t).toLocaleDateString('fr-CH',{day:'numeric',month:'short',year:'numeric'})}
function newsSource(src){
 const m=String(src||'').match(/https:\/\/[^\s<>"']+/)
 if(!m)return null
 let url;try{url=new URL(m[0])}catch{return null}
 if(url.protocol!=='https:')return null
 const label=String(src).replace(m[0],'').replace(/[\s—–\-:·]+$/,'').trim()||url.hostname
 const a=mk('a','news-src','Source : '+label+' ↗');a.href=url.href;a.target='_blank';a.rel='noopener noreferrer'
 return a
}
function newsCard(x){
 const v=x.data,card=mk('div','news-card'),meta=mk('div','news-meta')
 const date=newsDate(v.date)
 if(date)meta.append(mk('span','',date))
 if(v.par)meta.append(mk('span','news-by',String(v.par)))
 card.append(meta,mk('h4','',String(v.titre)))
 const points=String(v.texte).split(' · ').map(t=>t.replace(/^\s*\d+[.)]\s*/,'').trim()).filter(Boolean)
 if(points.length>1){const ul=mk('ul');points.forEach(t=>ul.append(mk('li','',t)));card.append(ul)}
 else if(points.length)card.append(mk('p','',points[0]))
 const a=newsSource(v.source);if(a)card.append(a)
 return card
}
function newsShort(rows){
 const ul=mk('ul','news-list')
 rows.forEach(x=>{const li=mk('li');li.append(mk('span','',String(x.data.titre)+(x.data.par?' · '+x.data.par:'')));const dt=newsDate(x.data.date);if(dt)li.append(mk('small','',dt));ul.append(li)})
 return ul
}
// Remplit #news : complet dans Ateliers, aperçu (3 fiches) dans Sommaire et Mon évolution
function paintNews(){
 const box=root.getElementById('news')
 if(!box)return
 const full=box.dataset.mode==='full',parts=[mk('h3','','Nouveautés & fiches IA')]
 const items=full?news.items:news.items.slice(0,3)
 if(news.status==='loading'&&!news.items.length)parts.push(mk('p','news-state','Chargement des fiches…'))
 if(news.status==='error')parts.push(mk('p','news-state',news.items.length?'Hors ligne : dernières fiches chargées.':'Fiches indisponibles pour le moment (hors ligne ?). Les ateliers restent accessibles.'))
 if(news.status==='ok'&&!items.length)parts.push(mk('p','news-state','Aucune fiche pour le moment.'))
 const rich=full?items.filter(x=>typeof x.data.texte==='string'&&x.data.texte.trim()):[],short=items.filter(x=>!rich.includes(x))
 rich.forEach(x=>parts.push(newsCard(x)))
 if(short.length)parts.push(newsShort(short))
 if(!full&&news.items.length>3){const b=mk('button','news-more','Lire les '+news.items.length+' fiches →');b.onclick=()=>draw(0);parts.push(b)}
 box.replaceChildren(...parts)
}
const navOrder=[7,8,6]
function draw(i){
 tab=i
 el('nav').innerHTML=navOrder.map(j=>'<button aria-pressed="'+(i===j)+'">'+labels[j]+'</button>').join('')
 el('nav').querySelectorAll('button').forEach((b,j)=>b.onclick=()=>draw(navOrder[j]))
 d.scrollTop=0
 if(i===7||i===8){overview(i===8);return}
 if(i===6){showLexicon();return}
 if(i===0){
 const done=new Set(data.map(x=>x.id).filter(id=>Number.isInteger(id)&&id>=0&&id<lessons.length)),n=lessons.findIndex((_,j)=>!done.has(j)),l=lessons[n]
 m.innerHTML=`<article><small>${l?'PROCHAIN EXERCICE · '+l[2].toUpperCase():'PARCOURS TERMINÉ'}</small><h2>${l?l[1]:'Bravo, six essais réalisés'}</h2><p>${l?['Configure un Gem qui te fait pratiquer sur tes propres applications.','Prépare une demande ciblée avec le crayon.','Teste une relecture sur VoxFlow.','Compare deux solutions sur une recette.','Dessine une connexion sécurisée.','Contrôle un ajout au calendrier.'][n]:'Reprends un exercice et compare tes résultats.'}</p><button>${l?'Commencer  →':'Revoir mes essais'}</button></article>
 <div class="line"><h2>Ma progression</h2><b>${done.size} / ${lessons.length}</b></div><progress max="6" value="${done.size}"></progress><small>Exercices validés sur cet appareil</small><section class="news" id="news" data-mode="full" aria-live="polite"></section><h2>Ateliers pratiques</h2>`+
 lessons.map(([a,b,c,t,p,u],j)=>`<details><summary><small>${done.has(j)?'✓ Validé · ':''}${a} · ${c}</small>${b}</summary><p>${t}</p><textarea aria-label="Consigne">${p}</textarea><button class="copy">Copier</button>${u?'<a class="action" target="_blank" rel="noreferrer" href="'+u+'">Ouvrir '+a+' ↗</a>':''}<p>Qu’as-tu appris ou vérifié ?</p><textarea aria-label="Résultat" placeholder="Mon résultat, ma prochaine amélioration…"></textarea><button class="ok">Valider mon essai</button></details>`).join('')
 m.insertAdjacentHTML('beforeend',`<h2>Repères de tes projets</h2>
 <details><summary>Dashboard · économiser les tokens</summary><p>Pars du crayon sur la page concernée. Indique le geste, le résultat attendu et ce qui doit rester intact. Vérifie le dernier commit avant de retoucher un fichier partagé entre IA.</p></details>
 <details><summary>VoxFlow · isoler le problème</summary><p>Teste séparément la transcription, la traduction et la synchronisation. Si seul le mot souligné arrive en retard, relève le moment exact avant de changer de modèle.</p></details>
 <details><summary>Recettes · comprendre le stockage</summary><p>Modifier le code sur GitHub ne remplit pas le carnet local du téléphone. Prévois un aperçu des données importées et un enregistrement explicite.</p></details>
 <details><summary>Household · confirmer une action</summary><p>Sépare le brouillon proposé par Gemini de l’écriture dans Agenda. Vérifie le calendrier cible et l’heure, puis contrôle le résultat après confirmation.</p></details>
 <details><summary>Olympe · limiter les rendus</summary><p>Valide un portrait et son emblème à la taille réelle avant de produire une série complète. Compare les variantes avec le même cadrage.</p></details>`)
 const compareLesson=m.querySelectorAll('details:has(.ok)')[3]
 compareLesson.querySelector('.copy').insertAdjacentHTML('afterend','<button type="button" class="open-comparison">Ouvrir le comparateur</button>')
 compareLesson.querySelector('.open-comparison').onclick=()=>draw(4)
 paintNews()
 m.querySelector('article button').onclick=()=>{if(!l)return draw(3);let v=m.querySelectorAll('details')[n];v.open=true;v.scrollIntoView({block:'start'})}
 m.querySelectorAll('details:has(.ok)').forEach((v,j)=>{
 const [p,r]=v.querySelectorAll('textarea')
 v.querySelector('.copy').onclick=async e=>{const b=e.target;try{await navigator.clipboard.writeText(p.value);b.textContent='Copié ✓'}catch{p.focus();p.select();b.textContent='Copie manuelle'}}
 v.querySelector('.ok').onclick=()=>{if(!r.value.trim()){r.focus();return}if(save([{id:j,note:r.value.trim(),at:Date.now()},...data]))draw(0)}
 })
 }else if(i===1){
 m.innerHTML='<input type="search" placeholder="Chercher un outil, une app…" aria-label="Rechercher"><h2>Répertoire · sélection</h2>'+skills.map(([a,b,c])=>'<details><summary><small>'+a+'</small>'+b+'</summary><p>'+c+'</p></details>').join('')
 el('input').oninput=e=>m.querySelectorAll('details').forEach(v=>v.hidden=!v.textContent.toLowerCase().includes(e.target.value.toLowerCase()))
 }else if(i===2){
 m.innerHTML='<h2>Automatismes et assistants</h2><p>État repris du Dashboard. Un lien seul ne confirme aucune exécution.</p><br><div id="live"></div><h2>À essayer ensuite</h2><div class="box">Après chaque modification de Linge, lancer un test mobile avant de publier. Voir Playwright dans Skills.</div>'
 live()
 }else if(i===4){
 showComparison()
 }else if(i===5){
 showUsage()
 }else{
 m.innerHTML='<h2>Mes apprentissages</h2><form><textarea required aria-label="Note libre" placeholder="Une astuce, une erreur, un progrès…"></textarea><button>Ajouter au journal</button></form><p><small>Notes locales sur cet appareil · sans synchronisation</small></p><br><div id="notes"></div><h2>Activité des IA</h2><div id="live"></div>'
 el('form').onsubmit=e=>{e.preventDefault();const note=el('textarea').value.trim();if(note&&save([{note,at:Date.now()},...data]))draw(3)}
 data.forEach((x,j)=>{const v=document.createElement('div');v.className='box';v.innerHTML='<small></small><p></p><button>Supprimer</button>';v.firstChild.textContent=new Date(x.at).toLocaleDateString('fr-CH')+' · '+(lessons[x.id]?.[1]||'Note');v.children[1].textContent=x.note;v.lastChild.onclick=()=>{if(confirm('Supprimer cette entrée et recalculer la progression ?')&&save(data.filter((_,z)=>z!==j)))draw(3)};el('#notes').append(v)})
 live()
 }
}
const providers = [
  ['ChatGPT', 'https://chatgpt.com/'],
  ['Claude', 'https://claude.ai/new'],
  ['Gemini', 'https://gemini.google.com/'],['Grok','https://grok.com/']
];

const usageIdeas = {
  low: [
    ['VoxFlow · Relire un diff', 'Donne seulement le diff et le résultat attendu. Demande un scénario précis pour tester le mot souligné après une pause.'],
    ['Household · Préparer un test mobile', 'Utilise un modèle léger pour écrire trois gestes et leurs résultats attendus sur la page Linge.']
  ],
  room: [
    ['Recettes · Trouver les cas oubliés', 'Fais relire un exemple de recette sans portions et un exemple avec des quantités ambiguës. Garde les cas qui deviennent des tests.'],
    ['VoxFlow · Comparer deux réponses', 'Réutilise le Comparateur IA pour un seul problème. Note quelle réponse t’a donné le test le plus facile à vérifier.']
  ],
  limit: [
    ['Continuer sur une autre IA', 'Vérifie sa disponibilité, puis reprends avec quatre éléments : objectif, fichiers utiles, dernier résultat et prochain test.'],
    ['Préparer la reprise', 'Note le test qui échoue, le résultat attendu et l’heure de renouvellement affichée par le service.']
  ]
};

function showUsage() {
  m.innerHTML = `
  <div class="usage">
    <article><h2>Usage restant</h2><p>Choisis la marge que ton service affiche pour trouver une tâche utile.</p></article>
    <label for="usage-budget">Quelle marge te reste-t-il ?</label>
    <select id="usage-budget">
      <option value="low">Il me reste peu</option>
      <option value="room">J’ai de la marge</option>
      <option value="limit">Limite atteinte</option>
    </select>
    <h2>À faire maintenant</h2>
    <div id="usage-ideas" aria-live="polite"></div>
    <h2>Vérifier mes limites</h2>
    <div class="usage-links">
      <details><summary>ChatGPT <small>Paramètres › Utilisation</small></summary>
        <p>Choisis Instant pour une tâche texte simple. Si ChatGPT bascule vers un raisonnement plus élevé, l’activité peut compter dans ton quota.</p>
        <a href="https://help.openai.com/en/articles/12642688-chatgpt-rate-card-for-plus-pro-and-business" target="_blank" rel="noreferrer">Aide ChatGPT</a>
      </details>
      <details><summary>Claude <small>Paramètres › Utilisation</small></summary>
        <p>Envoie les fichiers utiles et regroupe les questions liées. Réserve l’effort élevé aux décisions qui demandent une analyse approfondie.</p>
        <a href="https://support.claude.com/en/articles/9797557-usage-limit-best-practices" target="_blank" rel="noreferrer">Aide Claude</a>
      </details>
      <details><summary>Gemini <small>Paramètres › Limites d’utilisation</small></summary>
        <p>Vérifie la limite de la fonctionnalité utilisée. Pour une demande simple, sélectionne un modèle plus léger si ton compte le propose.</p>
        <a href="https://support.google.com/gemini/answer/16275805?hl=fr" target="_blank" rel="noreferrer">Aide Gemini</a>
      </details>
    </div>
  </div>`;
  const budget = el('#usage-budget');
  const ideas = el('#usage-ideas');
  const refresh = () => {
    ideas.innerHTML = usageIdeas[budget.value].map(([title, description]) =>
      `<div class="box usage-task"><h3>${title}</h3><p>${description}</p></div>`
    ).join('');
    if (budget.value === 'room') {
      ideas.insertAdjacentHTML('beforeend', '<button type="button" class="action">Ouvrir le comparateur</button>');
      ideas.querySelector('button').onclick = () => draw(4);
    }
  };
  budget.onchange = refresh;
  refresh();
}

let comparisons = [], comparisonDraft = null;

function showComparison() {
  if (!comparisonDraft) comparisonDraft = newComparison();
  const draft = comparisonDraft;
  m.innerHTML = `
  <div class="comparison">
    <article><h2>Comparateur IA</h2><p>Teste le même brief sur ChatGPT, Claude, Gemini et Grok. Garde le verdict pour la prochaine tâche similaire.</p></article>
    <form>
      <div class="box compare-brief">
        <label>Tâche<input name="task" maxlength="120" required placeholder="Ex. Relire un diff VoxFlow"></label>
        <label>Brief commun<textarea name="brief" required placeholder="Objectif, contraintes et test attendu…"></textarea></label>
        <button type="button" id="copy-brief">Copier le brief</button>
      </div>
      <h2>Résultats</h2>
      <div class="providers">${providers.map(([name, url]) => `
        <details data-provider="${name}">
          <summary>${name}<small></small></summary>
          <a class="action" href="${url}" target="_blank" rel="noreferrer">Ouvrir ${name} ↗</a>
          <label>Modèle et réglage<input data-field="model" placeholder="Ex. modèle et niveau utilisés"></label>
          <label>Qualité<select data-field="quality">
            <option value="">Non évaluée</option><option value="1">1 / 5 · inutilisable</option>
            <option value="2">2 / 5 · refonte nécessaire</option><option value="3">3 / 5 · à corriger</option>
            <option value="4">4 / 5 · retouches mineures</option><option value="5">5 / 5 · validé au test</option>
          </select></label>
          <div class="metrics">
            <label>Correction (min)<input data-field="minutes" type="number" min="0" step="any" inputmode="decimal" placeholder="Inconnu"></label>
            <label>Coût réel (CHF)<input data-field="cost" type="number" min="0" step="any" inputmode="decimal" placeholder="Inconnu"></label>
          </div>
          <label>Résultat ou observation<textarea data-field="note" placeholder="Ce qui a marché, ce qui a dû être corrigé…"></textarea></label>
        </details>`).join('')}</div>
      <div class="box compare-verdict">
        <label>Mon verdict<select name="winner"><option value="">Pas encore de verdict</option>
          ${providers.map(([name]) => '<option>'+name+'</option>').join('')}<option>Égalité</option>
        </select></label>
        <label>Pourquoi ?<textarea name="reason" placeholder="Ex. Le défaut a été détecté et confirmé par le test."></textarea></label>
        <button class="action" type="submit">Enregistrer l’essai</button>
        <button type="button" id="compare-new">Nouvel essai</button>
      </div>
      <small class="compare-status" role="status">Stockage sur cet appareil · saisie manuelle</small>
    </form>
    <h2>Essais enregistrés</h2><div id="compare-history"></div>
  </div>`;
  const form = m.querySelector('form');
  const status = m.querySelector('.compare-status');
  for (const name of ['task', 'brief', 'winner', 'reason']) {
    form.elements[name].value = draft[name];
    form.elements[name].addEventListener('input', e => { draft[name] = e.target.value; });
  }
  for (const card of m.querySelectorAll('[data-provider]')) {
    const result = draft.results[card.dataset.provider];
    const metricText = () => [
      result.quality && result.quality + ' / 5',
      result.minutes !== '' && result.minutes + ' min',
      result.cost !== '' && result.cost + ' CHF'
    ].filter(Boolean).join(' · ');
    const refresh = () => {
      card.querySelector('small').textContent = metricText() || (result.note ? 'Observation saisie' : 'À évaluer');
    };
    for (const field of card.querySelectorAll('[data-field]')) {
      const key = field.dataset.field;
      field.value = result[key];
      field.addEventListener('input', () => { result[key] = field.value; refresh(); });
    }
    refresh();
  }
  m.querySelector('#copy-brief').onclick = async () => {
    if (!draft.brief.trim()) return form.elements.brief.focus();
    try {
      await navigator.clipboard.writeText(draft.brief);
      status.textContent = 'Brief copié.';
    } catch {
      form.elements.brief.focus();
      form.elements.brief.select();
      status.textContent = 'Brief sélectionné. Utilise la commande Copier.';
    }
  };
  m.querySelector('#compare-new').onclick = () => {
    if (!canLeaveComparison()) return;
    comparisonDraft = newComparison();
    showComparison();
  };
  form.onsubmit = event => {
    event.preventDefault();
    if (!draft.task.trim() || !draft.brief.trim()) {
      status.textContent = 'Indique une tâche et un brief.';
      return;
    }
    const tested = name => {
      const { quality, minutes, cost, note } = draft.results[name];
      return Boolean(quality || minutes !== '' || cost !== '' || note.trim());
    };
    if (draft.winner && (providers.filter(([name]) => tested(name)).length < 2 ||
        (draft.winner !== 'Égalité' && !tested(draft.winner)))) {
      status.textContent = 'Évalue au moins deux IA, dont celle que tu as choisie.';
      return;
    }
    const entry = { ...draft, id: draft.id || crypto.randomUUID(), at: Date.now() };
    const next = [entry, ...comparisons.filter(item => item.id !== entry.id)];
    try {
      localStorage.setItem(k + ':comparisons', JSON.stringify(next));
      comparisons = next;
      comparisonDraft = structuredClone(entry);
      showComparison();
      m.querySelector('.compare-status').textContent = 'Essai enregistré sur cet appareil.';
    } catch {
      status.textContent = 'Stockage indisponible. Le formulaire conserve ta saisie.';
    }
  };
  const history = m.querySelector('#compare-history');
  if (!comparisons.length) history.textContent = 'Aucun essai pour le moment.';
  for (const entry of comparisons) {
    const button = document.createElement('button');
    button.className = 'compare-entry';
    button.textContent = entry.task + ' · ' + (entry.winner || 'En cours');
    button.title = new Date(entry.at).toLocaleString('fr-CH');
    button.onclick = () => {
      if (!canLeaveComparison()) return;
      comparisonDraft = structuredClone(entry);
      showComparison();
      m.querySelector('input[name="task"]').focus();
    };
    history.append(button);
  }
}

function newComparison() {
  return {
    id: '', task: '', brief: '', winner: '', reason: '',
    results: Object.fromEntries(providers.map(([name]) => [name, {
      model: '', quality: '', minutes: '', cost: '', note: ''
    }]))
  };
}

function canLeaveComparison() {
  const saved = comparisons.find(entry => entry.id === comparisonDraft.id) || newComparison();
  return JSON.stringify(saved) === JSON.stringify(comparisonDraft) ||
    confirm('Quitter cet essai et perdre les modifications en cours ?');
}

function live(){
 if(tab===8&&d.open&&!el("#feed details")&&el("[data-filter=\"0\"]")?.getAttribute("aria-pressed")==="true"){overview(true);return}
 if(tab!==2&&tab!==3)return
 const src=document.getElementById(tab===2?'jobs':'activity'),dest=el('#live')
 dest.replaceChildren(...Array.from(src?.children||[],x=>x.cloneNode(true)))
 if(!dest.children.length)dest.textContent='Aucune donnée disponible pour le moment.'
}
const obs=new MutationObserver(live)
d.onclose=()=>obs.disconnect()
document.getElementById('learnOpen').onclick=e=>{
 e.preventDefault()
 if(!accountId){alert('Connecte-toi au Dashboard pour accéder au parcours.');return}
 const nextKey='learning-v1:'+accountId
 if(k!==nextKey){
   comparisonDraft=null
   try{
     comparisons=JSON.parse(localStorage.getItem(nextKey+':comparisons')||'[]')
     if(!Array.isArray(comparisons)) comparisons=[]
     comparisons.forEach(c=>{c.results={...newComparison().results,...c.results}})
   }catch{comparisons=[]}
 }
 k=nextKey
 try{data=JSON.parse(localStorage.getItem(k)||'[]');if(!Array.isArray(data))throw Error()}catch{alert('Notes locales inaccessibles.');return}
 draw(8);d.showModal()
 loadNews()
 for(const node of document.querySelectorAll('#jobs,#activity'))obs.observe(node,{childList:true,subtree:true,characterData:true})
}
})()
