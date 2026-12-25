-- Copie de chaque nuit (docs, projets, activite), gardée 14 jours, et retour en arrière ligne par ligne.
-- La copie est dans la même base : elle répare une erreur d'écriture, pas la perte du projet Supabase.
-- Annuler : select cron.unschedule('sauvegarde-nuit'); drop function faire_sauvegarde, restaurer_doc, restaurer_projet; drop table sauvegardes;
create extension if not exists pg_cron;

create table if not exists public.sauvegardes (
  jour date primary key,
  contenu jsonb not null,
  cree timestamptz not null default now()
);
alter table public.sauvegardes enable row level security; -- aucune règle : invisible depuis les apps
revoke all on public.sauvegardes from public, anon, authenticated;

create or replace function public.faire_sauvegarde() returns date
language plpgsql set search_path = '' as $$
declare j date := (now() at time zone 'Europe/Zurich')::date;
begin
  insert into public.sauvegardes (jour, contenu) values (j, jsonb_build_object(
    'docs', (select coalesce(jsonb_agg(to_jsonb(d)), '[]') from public.docs d),
    'projets', (select coalesce(jsonb_agg(to_jsonb(p)), '[]') from public.projets p),
    'activite', (select coalesce(jsonb_agg(to_jsonb(a)), '[]') from public.activite a)))
  on conflict (jour) do update set contenu = excluded.contenu, cree = now();
  delete from public.sauvegardes where jour < j - 14;
  return j;
end $$;

-- select restaurer_doc('2026-12-24', 'household', 'linge', 'etat');
create or replace function public.restaurer_doc(p_jour date, p_app text, p_coll text, p_id text) returns boolean
language plpgsql set search_path = '' as $$
begin
  insert into public.docs (app, coll, id, data, updated_at)
  select x.app, x.coll, x.id, x.data, now()
  from public.sauvegardes s, jsonb_populate_recordset(null::public.docs, s.contenu -> 'docs') x
  where s.jour = p_jour and x.app = p_app and x.coll = p_coll and x.id = p_id
  on conflict (app, coll, id) do update set data = excluded.data, updated_at = now();
  return found;
end $$;

-- select restaurer_projet('2026-12-24', 'cockpit');
create or replace function public.restaurer_projet(p_jour date, p_id text) returns boolean
language plpgsql set search_path = '' as $$
declare trouve boolean;
begin
  select true into trouve from public.sauvegardes s, jsonb_array_elements(s.contenu -> 'projets') e
  where s.jour = p_jour and e ->> 'id' = p_id;
  if trouve is null then return false; end if;
  delete from public.projets where id = p_id;
  insert into public.projets
  select x.* from public.sauvegardes s, jsonb_populate_recordset(null::public.projets, s.contenu -> 'projets') x
  where s.jour = p_jour and x.id = p_id;
  return true;
end $$;

revoke execute on function public.faire_sauvegarde(), public.restaurer_doc(date, text, text, text), public.restaurer_projet(date, text) from public, anon, authenticated;

select cron.schedule('sauvegarde-nuit', '15 2 * * *', 'select public.faire_sauvegarde()');
