-- Reprise du journal existant dans l'historique : projet, qui a fait le travail, lien de la PR,
-- et pour les dernières publications ce qui a changé et ce que ça débloque. Aucune ligne effacée ; seul le titre de la clé Gemini est simplifié.
update public.activite set projet = case
    when titre ~* '(PR #28|PR #29) ' then 'linge'
    when titre ~* '(PR #30|PR #34) ' then 'olympe'
    when titre ~* '(GEMINI_API_KEY|audit sécurité recettes|travail de Claude du 19\.12)' then 'recettes'
    when titre ~* '(sécurité SQL|grok-dispatch)' then 'supabase'
    else 'cockpit' end
 where projet is null;

update public.activite set preuve = 'https://github.com/Dam29001/Mes-apps/pull/' || substring(titre from 'PR #(\d+) (?:fusionnée|fermée)')
 where preuve is null and titre ~ 'PR #\d+ (fusionnée|fermée)';

-- Auteur du travail : d'après la branche de chaque PR (le journal était écrit par Grok Bot).
update public.activite set par = case
    when substring(titre from 'PR #(\d+) fusionnée')::int in (7,17,25,26,27,28,29,30,31,32,33,34,35,37,38,39,40,11,22) then 'Claude'
    when substring(titre from 'PR #(\d+) fusionnée')::int in (20,21,23) then 'ChatGPT' end
 where par is null and titre ~ 'PR #\d+ fusionnée';

with r(cle, modifs, debloque) as (values
 ('PR #40 ', array['Perso, Cockpit, Carnet et Recettes passent en orange, comme le Dashboard famille','Même barre latérale et mêmes onglets Famille | Perso partout','Le vert reste réservé à « terminé, publié »'], array['Pixel : tester Tâches famille (ajout, projets maison, fanions, orange partout) et l’onglet IA']),
 ('PR #39 ', array['Le fanion revient devant les tâches urgentes','Il prend la couleur de chaque Dashboard'], array[]::text[]),
 ('PR #38 ', array['L’app Household est supprimée ; son ancienne adresse ouvre le Dashboard famille','Le Linge reste dans le Dashboard, avec les mêmes données'], array[]::text[]),
 ('PR #37 ', array['Dashboard famille : ajouter et modifier une tâche, projets maison','Nouvel onglet IA dans le Dashboard famille','Les tâches urgentes passent devant'], array['Pixel : tester Tâches famille (ajout, projets maison, fanions, orange partout) et l’onglet IA']),
 ('PR #35 ', array['Cartes Projets superposées à gauche et à droite','Chaque carte montre logo, %, échéance et priorité'], array['Pixel : tester Projets (cartes superposées, barre orange) et les couleurs Braise']),
 ('PR #34 ', array['Olympe prend le thème « Les marches » : noir, terre cuite et crème','Nouvel accueil en escalier et nouvelle fiche Séance'], array['Pixel : tester Olympe « Les marches » (accueil, séance complète, enregistrement, barre orange)']),
 ('PR #33 ', array['Un rendez-vous peut être modifié tant qu’il attend Google','« 8am » et « non, à 8 h » sont compris','Chat de l’agenda préparé pour Claude Haiku'], array['Pixel : tester Agenda (micro, « 8am », « non à 9h », Modifier, 7 jours, Mois) (priorité haute)','Ajouter la clé ANTHROPIC_API_KEY dans les secrets Supabase']),
 ('PR #32 ', array['Projets : barre orange à faire glisser (Fait, Aux IA, À toi)','Couleurs Braise dans Agenda, Tâches et Linge'], array['Pixel : tester Projets (cartes superposées, barre orange) et les couleurs Braise']),
 ('PR #31 ', array['En-tête des Dashboards sur une seule ligne','Logo IA : appui court = modifier la page, appui long = usage'], array[]::text[]),
 ('PR #30 ', array['Olympe retrouve ses 90 avatars en marbre','Dashboards : défilement et changements de page plus fluides'], array['Pixel : vérifier les avatars d''Olympe (accueil, Gods, Programme)']),
 ('PR #29 ', array['Le Linge s’ouvre directement sur le Tableau','Thème blanc argenté (remplacé ensuite par l’orange)'], array[]::text[]),
 ('PR #28 ', array['Linge : vues Catégorie, Étape et Tableau','Nouvelles icônes et animations machine, sèche-linge, étendoir'], array['Pixel : tester le nouveau Linge (3 vues, animations, flèche Annuler, fluidité)']),
 ('PR #27 ', array['Nouvel onglet Flux : on voit quelle tâche de Damien débloque quelle tâche IA'], array['Pixel : tester À faire et Flux (cocher, Annuler, Envoyer, ⇄, appui long)']),
 ('PR #25 ', array['Agenda famille : vue Mois, micro et chat pour ajouter un rendez-vous','Projets : demi-cercle animé avec le %'], array[]::text[]),
 ('GEMINI_API_KEY', array['L’import de recettes peut utiliser Gemini','Il nettoie les légendes Instagram et lit les captures d’écran'], array['Pixel : tester import bourguignon, alerte doublon, crayon Update et Muse'])
)
update public.activite a set modifs = r.modifs, debloque = r.debloque from r
 where position(r.cle in a.titre) > 0 and a.modifs = '{}' and a.quand < '2026-12-23 12:00+00';

update public.activite set titre = 'Clé Gemini installée dans Supabase', par = 'Damien', cote = 'toi', pct_apres = 60
 where position('GEMINI_API_KEY' in titre) > 0;
