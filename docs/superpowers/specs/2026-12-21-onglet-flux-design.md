# Onglet Flux du Dashboard perso — design (court)

Maquette et couleurs validées par Damien le 21.12.26.

## Intention
Voir d'un coup d'œil à qui c'est le tour, et ce que chaque tâche de Damien débloque pour une IA.

## Règles visuelles
- Blanc argenté = à Damien (choix du 21.12.26, à la place du bleu). Vert = à l'IA. Gris = bloquée, pas encore son tour.
- Contour seul = à faire. Carte remplie = fini. Carte remplie en rouge = erreur, avec le message.
- Le mot (« À toi », « Prête », « Fini », « Erreur ») accompagne toujours la couleur.

## Approches
- Colonne `projets.liens` (choisie) : liens explicites, tenus par les IA.
- Liens devinés par le texte : aucune migration, mais des liens faux.
- Table à part : plus propre en théorie, une lecture et des droits de plus pour peu de liens.

## Comportement
- Cocher retire la tâche de `en_attente` et note `fait` dans le lien ; « Annuler » remet tout.
- Une IA qui finit retire sa tâche de `prochaine_etape` : la carte se remplit en vert.
- Envoi raté ou `erreur` écrite par une IA : carte rouge, « Réessayer » et ouverture de l'IA.
- Un lien dont une tâche a été renommée est ignoré : mieux vaut aucun câble qu'un faux.

## Hors périmètre
Barre latérale inchangée. Dashboard famille et Cockpit inchangés.
