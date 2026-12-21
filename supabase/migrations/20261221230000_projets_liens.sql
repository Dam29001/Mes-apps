-- Onglet Flux du Dashboard perso : quelle tâche de Damien débloque quelle tâche IA.
-- Liste de {de, vers, fait?, envoi?, erreur?} ; de = texte dans en_attente, vers = texte dans prochaine_etape (sans tag).
alter table public.projets add column if not exists liens jsonb not null default '[]'::jsonb;
alter table public.projets drop constraint if exists projets_liens_liste;
alter table public.projets add constraint projets_liens_liste check (jsonb_typeof(liens) = 'array');
grant update (liens) on public.projets to authenticated;
