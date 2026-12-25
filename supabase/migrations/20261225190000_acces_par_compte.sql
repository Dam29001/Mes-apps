-- Un accès est lié à un compte précis, plus à une adresse e-mail.
-- Avant : qui créait un compte avec une adresse déjà présente dans members recevait ses accès (e-mails non vérifiés).
-- Donner un accès : Damien crée le compte lui-même (Supabase › Authentication › Users › Add user) et donne le mot de passe en personne,
-- puis select donner_acces('adresse', 'household', true);  -- true = « ce compte, c'est moi qui l'ai créé »
-- Avec un service d'e-mail à soi (SMTP) : Invite user, puis donner_acces sans le true.
-- Annuler : remettre l'ancienne fonction is_member (comparaison des e-mails), puis alter table members drop column user_id;
alter table public.members add column if not exists user_id uuid references auth.users (id) on delete cascade;
update public.members m set user_id = u.id from auth.users u where m.user_id is null and lower(u.email) = lower(m.email);

-- Un accès sans compte bloquerait quelqu'un : on arrête tout et rien n'est changé.
do $$ begin
  if exists (select 1 from public.members where user_id is null) then
    raise exception 'Des accès n''ont pas de compte : crée le compte ou retire la ligne, puis relance.';
  end if;
end $$;
alter table public.members alter column user_id set not null;
create index if not exists members_user_app on public.members (user_id, app);

create or replace function public.is_member(a text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.members m where m.app = a and m.user_id = (select auth.uid()))
$$;
revoke execute on function public.is_member(text) from public, anon;
grant execute on function public.is_member(text) to authenticated, service_role;

create or replace function public.donner_acces(p_email text, p_app text, p_cree_par_moi boolean default false) returns text
language plpgsql set search_path = '' as $$
declare u auth.users;
begin
  select * into u from auth.users where lower(email) = lower(trim(p_email));
  if u.id is null then raise exception 'Aucun compte pour cette adresse : crée d''abord son compte.'; end if;
  if not p_cree_par_moi and (u.invited_at is null or u.last_sign_in_at is null) then
    raise exception 'Adresse non prouvée : crée le compte toi-même puis ajoute true, ou attends que la personne ouvre son invitation.';
  end if;
  insert into public.members (email, app, user_id) values (lower(u.email), p_app, u.id)
  on conflict (email, app) do update set user_id = excluded.user_id;
  return 'Accès donné';
end $$;
revoke execute on function public.donner_acces(text, text, boolean) from public, anon, authenticated;

-- Droits jamais utilisés par les apps.
revoke truncate, references, trigger on all tables in schema public from anon, authenticated;
