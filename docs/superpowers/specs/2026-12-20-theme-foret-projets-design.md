# Thème vert foncé, page Projets et rôles des IA — design (court)

Validé par Damien le 20.12.26.

## Intention
Une interface unique, sombre, lisible d'un coup d'œil sur le Pixel : voir où en est chaque projet et qui (quelle IA ou Damien) doit faire quoi, sans longs textes. Grok Bot orchestre les tâches.

## Objectifs
- Même thème partout sauf Olympe : fond et cartes du Dashboard famille (`#0e1013`, `#181a1e`, bordures `#2e3138`), une seule couleur : vert foncé `#06402B` (pastilles, boutons, cartes « terminé »). Le rond de progression utilise `#0a6b47` pour rester visible.
- Pages concernées : Carnet, Household (Linge compris), Cockpit, Dashboard perso, Dashboard famille.
- Page Projets : une carte par projet = rond de %, une ligne « Prochain », bulle de version. Plus de code-barre.
- Tâches : une ligne (~12 mots) commençant par un tag `[Claude]`, `[ChatGPT]` ou `[Grok]`, logo réel de l'IA, bouton ⇄ pour passer la tâche à l'IA suivante.
- Rôles : code → Claude, design → ChatGPT, orchestration → Grok Bot.
- Prompt Grok Bot : met à jour les tâches IA (`prochaine_etape`) et celles de Damien (`en_attente`).

## Non-objectifs
- Olympe ne change pas.
- Pas de nouvelle colonne en base (les tags vivent dans le texte).

## Anti-objectifs
- Plusieurs verts, couleurs vives, textes longs dans les cases.
- Casser les couleurs de statut (rouge V1 en cours, orange mise à jour, bulle de version).

## Approches
- Thème : A1 fichier commun `shared/theme-foret.css` (choisi) vs A2 couleurs modifiées app par app (5 endroits à maintenir).
- Projets : B1 composant de cartes partagé entre les 3 pages (choisi) vs B2 chaque page refaite (divergence).
- Tâches : C1 tag texte en tête de tâche (choisi, aucune migration) vs C2 colonne structurée (migration + nouvelles règles pour toutes les IA).

## Contraintes
- Envoi direct : Claude (`claude-dispatch`), Grok (`grok-dispatch`). ChatGPT s'ouvre avec la demande préremplie.
- Captures et animation du bouton ⇄ montrées à Damien avant publication.

## Laissé au constructeur
Noms exacts des fichiers, ordre des commits, correspondance des variables CSS de chaque app.
