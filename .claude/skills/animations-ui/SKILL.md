---
name: animations-ui
description: À utiliser pour toute animation, transition ou micro-interaction dans Mes-apps (appui, ouverture de volet, changement d'état, compteur, liste qui apparaît, chargement) - mouvement utile, 3D et motion autorisés, sur Pixel 9a, en HTML/CSS/JS vanilla, accessible en mouvement réduit.
---

# Animations UI (Mes-apps)

Règles communes : `AGENTS.md`. Apps en HTML/CSS/JS vanilla (pas de React, pas de npm, pas d'outil payant). Styles communs : `shared/dashboard.css`. Cible : Pixel 9a, 390–412 px.

Principe : **une animation explique un changement ou confirme un geste. Sinon, on l'enlève.**

## 1. Géométrie d'abord

Avant d'animer, la forme doit être juste au repos.
- Rayons concentriques : `rayon intérieur = rayon extérieur − padding` (carte 18 px, padding 6 px → bouton intérieur 12 px).
- Chiffres : `font-variant-numeric: tabular-nums` sur tout compteur, prix, heure, pourcentage.
- Compteur sans saut de mise en page : largeur réservée (`min-width` en `ch`) ou les deux valeurs superposées ; jamais de texte qui pousse ses voisins.

## 2. Physique naturelle

- Pas d'`ease-in-out` sur un objet qui bouge (volet, carte, bouton) : entrée en `ease-out` rapide ou ressort.
- Ressort : CSS `linear()` (courbe précalculée) ou petite boucle `requestAnimationFrame`.
- Animer **uniquement** `transform` et `opacity`. Jamais `top`, `left`, `width`, `height`, `margin`.
- Durées :
  | Type | Durée |
  |---|---|
  | Micro (appui, case, interrupteur) | 120–200 ms |
  | Élément (carte, ligne, pop-up) | 200–350 ms |
  | Grand panneau (volet, page) | 300–500 ms |
- Au plus **un** léger dépassement (≈ 2–4 %). Jamais de rebond gratuit.

## 3. Changements d'état fluides

- Deux états superposés (même cellule de grille ou `position: absolute`) en **fondu croisé** : l'un passe à `opacity: 0` pendant que l'autre passe à `1`.
- Jamais de bascule brutale à mi-chemin (icône qui change d'un coup à 50 %).

## 4. Chorégraphie et interruptibilité

- **Une seule action focale à la fois** : pas deux éléments qui attirent l'œil en même temps.
- Stagger de 30–60 ms entre éléments, **6 éléments max** ; au-delà, le reste apparaît en bloc.
- Interruptible : un nouveau geste repart de la valeur **courante** (transitions CSS, ou lire la position actuelle en JS), jamais d'un saut au début.
- Retour tactile immédiat au `pointerdown` (léger `scale(.97)`), pas au `click`.

## 5. Déterminisme temporel

- L'animation JS se calcule depuis le temps écoulé `t` : `valeur = f((now − début) / durée)`.
- Pas de chaînes de `setTimeout` pour enchaîner des étapes : un seul `requestAnimationFrame` qui lit `t`.

## 6. Pas de bruit de fond

Le « calme TDAH » vise les textes longs, pas le visuel : il ne sert pas à refuser un effet.
- Pas de boucle infinie, pulsation ou clignotement (batterie, rien à expliquer). Seule exception : un chargement **en cours**, arrêté dès la fin.
- Éviter les 4 « signes IA » :
  1. bloc qui monte de `translateY(20px)` en fondu à chaque apparition ;
  2. halo néon qui pulse ;
  3. boucle `@keyframes` décorative qui tourne en fond ;
  4. compteur qui décale la page en changeant de largeur.

## 6 bis. 3D et motion (autorisés)

La 3D est permise quand elle accompagne un geste ou un changement. Garde-fous techniques :
- `perspective()` dans la fonction `transform` (ou sur le parent) ; seulement `transform` et `opacity`.
- Inclinaison au doigt : 3 à 8° selon la largeur (plus l'élément est large, moins il penche), retour en ressort.
- Volet ou popover : arrive en `rotateX` léger depuis son point d'ancrage ; la page peut reculer (`translateZ` négatif, origine sur le bouton touché).
- Entrée en relief : au chargement ou à l'activation seulement, 6 éléments max, stagger 40–60 ms.
- Texte lisible : pas de 3D pendant le défilement ni sur un texte long.
- Tout dans `@media (prefers-reduced-motion: no-preference)` et vérifié en JS.

## 7. Accessibilité obligatoire : `prefers-reduced-motion: reduce`

- Supprimer déplacements, zooms et ressorts.
- Garder seulement des fondus courts (≤ 150 ms) ou un changement instantané.
- À faire en CSS **et** en JS (`matchMedia('(prefers-reduced-motion: reduce)')`) pour les animations `requestAnimationFrame`.

## 8. Exemple vanilla réutilisable

À copier dans `shared/dashboard.css` **seulement** quand une tâche le demande (ce skill ne modifie aucun fichier).

```css
:root{
  --dur-micro:160ms;   /* appui, case */
  --dur-el:280ms;      /* carte, pop-up */
  --dur-panel:420ms;   /* volet, page */
  --ease-out:cubic-bezier(.2,.8,.2,1);
  /* ressort léger, un seul petit dépassement */
  --ease-spring:linear(0,.25 7%,.6 16%,.86 27%,1.02 40%,1.03 48%,1.01 62%,1);
}
.press{transition:transform var(--dur-micro) var(--ease-out)}
.press:active{transform:scale(.97)}
.sheet{transform:translateY(100%);transition:transform var(--dur-panel) var(--ease-spring)}
.sheet.open{transform:none}
.swap{display:grid}
.swap>*{grid-area:1/1;transition:opacity var(--dur-el) var(--ease-out)}
.swap>[hidden]{display:block;opacity:0;pointer-events:none}
.num{font-variant-numeric:tabular-nums}

@media (prefers-reduced-motion:reduce){
  :root{--dur-micro:0ms;--dur-el:150ms;--dur-panel:150ms;--ease-spring:linear}
  .press:active{transform:none}
  .sheet{transition:opacity var(--dur-panel) linear;opacity:0;transform:none}
  .sheet.open{opacity:1}
}
```

```js
// Animation dérivée du temps t, interruptible, respectant le mouvement réduit.
const reduit = matchMedia('(prefers-reduced-motion: reduce)');
function anime(el, de, vers, duree = 280){
  if (reduit.matches){ el.style.opacity = vers; return; }
  cancelAnimationFrame(el._raf);
  const v = parseFloat(el.style.opacity);
  const depart = Number.isNaN(v) ? de : v; // repart de la valeur courante si interrompue
  const t0 = performance.now();
  const pas = now => {
    const p = Math.min(1, (now - t0) / duree);
    const e = 1 - Math.pow(1 - p, 3); // ease-out
    el.style.opacity = depart + (vers - depart) * e;
    if (p < 1) el._raf = requestAnimationFrame(pas);
  };
  el._raf = requestAnimationFrame(pas);
}
```

## 9. Checklist avant de montrer à Damien

1. Pixel 9a, 390 et 412 px : rien ne déborde, aucun saut de mise en page.
2. Clics rapides répétés (5 appuis en 1 s) : pas de glitch, pas d'état bloqué.
3. Mouvement réduit activé (DevTools › Rendering › `prefers-reduced-motion`) : plus aucun déplacement, seulement des fondus courts.
4. Aucune boucle infinie restante (`grep -n "infinite" <fichier>`), sauf chargement actif.
5. GIF avant / après dans le chat pour tout appui, appui long ou pop-up.
