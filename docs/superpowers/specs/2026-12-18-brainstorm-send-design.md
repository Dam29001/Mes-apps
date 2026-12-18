# Brainstorm : un seul bouton Envoyer, aussi sur le Dashboard famille (design court)

## Pourquoi
Les 4 logos IA (Claude, ChatGPT, Gemini, Grok) apparaissent deux fois : dans le crayon Update (changer la page) et dans la barre Brainstorm (trier les idées). Damien veut un seul menu, sans doublon. Il veut aussi Brainstorm sur le Dashboard famille, pas seulement sur le Dashboard perso.

## Objectifs
- La barre Brainstorm ne montre que le micro et un bouton Envoyer.
- Un appui sur Envoyer fait ce que fait aujourd'hui un logo : garder l'idée dans Supabase, puis ouvrir l'IA avec la demande prête.
- Le bouton Brainstorm existe sur le Dashboard perso et sur le Dashboard famille, avec le même code.
- Blanc et rouge (`--red` #e52d27), vrais logos des IA.

## Hors périmètre
- Le crayon Update ne change pas.
- Pas d'appel d'API, pas de nouvelle table, la dictée et Cockpit › Idées ne changent pas.
- Pas de Brainstorm pour les autres membres de la famille (voir Contraintes).

## Contraintes
- Les idées sont gardées dans `docs` avec `app = 'moi'`. La règle RLS `docs_all` exige `is_member('moi')`. Aujourd'hui seul Damien est membre ; quand la famille aura accès, elle ne pourra pas écrire ces idées.
- Donc sur le Dashboard famille, le bouton Brainstorm s'affiche seulement pour un membre de `moi`, comme le lien « Espace perso ». Décision de Claude.

## Approches considérées
1. **Un bouton Envoyer, IA par défaut Claude** (choisie par Damien) : barre minimale, appui long pour changer d'IA.
2. Garder la barre avec seulement Claude et ChatGPT, le reste derrière « … » : plus sûr, mais le doublon de logos reste.
3. Réutiliser le menu du crayon pour Envoyer : un seul menu, mais un appui de plus à chaque envoi.

## Design
- Barre : `[micro] [Envoyer ▸ logo de l'IA par défaut]`.
- Appui court sur Envoyer : comme aujourd'hui (idée gardée, IA ouverte avec la demande). Gemini et Grok gardent leur chemin « copier la demande, puis ouvrir ».
- Appui long (~0,5 s) : petite pop-up avec les 4 logos. Choisir une IA change seulement l'IA par défaut (retenue sur le téléphone, `localStorage`) ; Damien appuie ensuite sur Envoyer. Décision de Claude (évite un envoi par erreur).
- IA par défaut au premier lancement : Claude (ChatGPT est en pause).
- Dashboard famille : bouton « Brainstorm » dans la barre de navigation, juste après « IA » (même place que sur le Dashboard perso). Caché si l'utilisateur n'est pas membre de `moi`.
- Code partagé : la fenêtre Brainstorm (HTML) est créée par `moi/pages/brainstorm.js` lui-même, avec les logos intégrés, pour que les deux dashboards chargent le même fichier. Décision de Claude.
- Fichiers : `moi/pages/brainstorm.js`, `moi/index.html`, `index.html`, `shared/dashboard.css`, numéros de version `?v=`.

## Vérification
- Aperçu 390 px des deux dashboards + GIF de l'appui long montrés à Damien avant publication.
- Test Pixel (à Damien) : sur chaque dashboard, dicter, Envoyer, appui long, changer d'IA.
