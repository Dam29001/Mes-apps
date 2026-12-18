# Brainstorm : un seul bouton Envoyer (design court)

## Pourquoi
Les 4 logos IA (Claude, ChatGPT, Gemini, Grok) apparaissent deux fois : dans le crayon Update (changer la page) et dans la barre Brainstorm (trier les idées). Damien veut un seul menu, sans doublon.

## Objectifs
- La barre Brainstorm ne montre que le micro et un bouton Envoyer.
- Un appui sur Envoyer fait ce que fait aujourd'hui un logo : garder l'idée dans Supabase, puis ouvrir l'IA avec la demande prête.

## Hors périmètre
- Le crayon Update ne change pas.
- Pas d'appel d'API, pas de nouvelle table, la dictée et Cockpit › Idées ne changent pas.

## Approches considérées
1. **Un bouton Envoyer, IA par défaut Claude** (choisie par Damien) : barre minimale, appui long pour changer d'IA.
2. Garder la barre avec seulement Claude et ChatGPT, le reste derrière « … » : plus sûr, mais le doublon de logos reste.
3. Réutiliser le menu du crayon pour Envoyer : un seul menu, mais un appui de plus à chaque envoi.

## Design
- Barre : `[🎤] [Envoyer ▸ logo de l'IA par défaut]`.
- Appui court sur Envoyer : comme aujourd'hui (idée gardée, IA ouverte avec la demande). Gemini et Grok gardent leur chemin « copier la demande, puis ouvrir ».
- Appui long (~0,5 s) : petite pop-up avec les 4 logos. Choisir une IA change seulement l'IA par défaut (retenue sur le téléphone, `localStorage`) ; Damien appuie ensuite sur Envoyer. Choix de l'IA : décision de Claude (évite un envoi par erreur).
- IA par défaut au premier lancement : Claude (ChatGPT est en pause).
- Fichiers : `moi/index.html` (barre), `moi/pages/brainstorm.js` (envoi, appui long), `shared/dashboard.css` (styles), numéros de version `?v=` des deux scripts/CSS.

## Vérification
- Aperçu 390 px + GIF de l'appui long montrés à Damien avant publication.
- Test Pixel (à Damien) : dicter, Envoyer, appui long, changer d'IA.
