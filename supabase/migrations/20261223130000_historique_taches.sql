-- Historique des tâches terminées (onglet Historique du Dashboard perso).
-- Le journal « activite » dit maintenant : quel projet, qui, ce qui a changé, ce que ça débloque, le % avant et après.
alter table public.activite
  add column if not exists projet text references public.projets(id) on update cascade on delete set null,
  add column if not exists cote text check (cote in ('toi','ia')),   -- case d'où vient la tâche (toi = en_attente, ia = prochaine_etape)
  add column if not exists tache text,                               -- texte exact de la tâche terminée
  add column if not exists rang integer,                             -- sa place dans la case, pour « Annuler »
  add column if not exists par text,                                 -- qui a fait le travail (agent = qui a écrit la ligne)
  add column if not exists modifs text[] not null default '{}',      -- ce qui a changé, une phrase simple par ligne
  add column if not exists debloque text[] not null default '{}',    -- tâches qui peuvent commencer maintenant
  add column if not exists pct_avant integer check (pct_avant between 0 and 100),
  add column if not exists pct_apres integer check (pct_apres between 0 and 100),
  add column if not exists preuve text check (preuve ~ '^https://'); -- lien de la PR ou de la page
create index if not exists activite_projet_quand on public.activite (projet, quand desc);

grant insert, delete on public.activite to authenticated;
drop policy if exists "Ajout membres cockpit" on public.activite;
create policy "Ajout membres cockpit" on public.activite for insert to authenticated with check ((select public.is_member('cockpit')));
drop policy if exists "Annulation membres cockpit" on public.activite;
create policy "Annulation membres cockpit" on public.activite for delete to authenticated using ((select public.is_member('cockpit')));

-- Tâche sans tag d'IA, sans priorité, sans différence d'apostrophe ou de majuscule : sert à la retrouver.
create or replace function public.tache_nue(t text) returns text
language sql immutable set search_path = '' as $$
  select lower(translate(btrim(regexp_replace(regexp_replace(coalesce(t,''),
    '^\s*\[(Claude|ChatGPT|Grok)\]\s*', '', 'i'), '\s*\(priorité (haute|basse)\)\s*$', '', 'i')), '’', ''''))
$$;

-- Terminer une tâche en un seul appel (Damien depuis le Dashboard, Claude, ChatGPT et Grok Bot en SQL) :
-- retire la tâche de sa case, marque le lien, met le %, écrit la ligne d'historique. Tout ou rien.
-- p_tache null = travail fait sans tâche prévue (p_titre obligatoire).
create or replace function public.finir_tache(
  p_projet text, p_tache text, p_par text,
  p_resume text default null, p_modifs text[] default '{}', p_debloque text[] default '{}',
  p_pct integer default null, p_preuve text default null, p_titre text default null, p_cote text default null
) returns public.activite
language plpgsql security invoker set search_path = '' as $$
declare
  p public.projets; r public.activite;
  v_ia text[]; v_toi text[]; v_liste text[]; v_reste text[]; v_debloque text[]; v_liens jsonb;
  v_cote text; v_rang integer; v_avant integer; v_x text; v_nue text := public.tache_nue(p_tache); v_now timestamptz := now();
begin
  if p_par is null or p_par not in ('Damien','Claude','ChatGPT','Grok Bot','Gemini') then
    raise exception 'p_par doit être Damien, Claude, ChatGPT, Grok Bot ou Gemini';
  end if;
  p_modifs := array(select btrim(m) from unnest(coalesce(p_modifs,'{}')) m where btrim(m) <> '');
  if p_par <> 'Damien' then
    if length(btrim(coalesce(p_resume,''))) < 40 then raise exception 'p_resume trop court : dis en 1 ou 2 phrases simples ce que Damien a maintenant'; end if;
    if cardinality(p_modifs) = 0 then raise exception 'p_modifs vide : liste ce qui a changé, une phrase par ligne'; end if;
    if p_pct is null then raise exception 'p_pct vide : réévalue le %% du projet (le même s''il ne bouge pas)'; end if;
  end if;

  select * into p from public.projets where id = p_projet for update;
  if not found then raise exception 'Projet introuvable : %', p_projet using errcode = 'P0002'; end if;
  v_ia  := array(select btrim(t) from unnest(string_to_array(p.prochaine_etape, ' · ')) with ordinality u(t,n) where btrim(t) <> '' order by n);
  v_toi := array(select btrim(t) from unnest(string_to_array(p.en_attente, ' · ')) with ordinality u(t,n) where btrim(t) <> '' order by n);

  if v_nue <> '' then
    if p_cote is distinct from 'toi' then
      select n into v_rang from unnest(v_ia) with ordinality u(t,n) where public.tache_nue(t) = v_nue order by (t = p_tache) desc, n limit 1;
      if v_rang is not null then v_cote := 'ia'; v_liste := v_ia; end if;
    end if;
    if v_rang is null and p_cote is distinct from 'ia' then
      select n into v_rang from unnest(v_toi) with ordinality u(t,n) where public.tache_nue(t) = v_nue order by (t = p_tache) desc, n limit 1;
      if v_rang is not null then v_cote := 'toi'; v_liste := v_toi; end if;
    end if;
    if v_rang is null then raise exception 'Tâche introuvable dans % : %', p_projet, p_tache using errcode = 'P0002'; end if;
    p_tache := v_liste[v_rang];
    v_reste := v_liste[:v_rang-1] || v_liste[v_rang+1:];
    if v_cote = 'ia' then v_ia := v_reste; else v_toi := v_reste; end if;
  elsif btrim(coalesce(p_titre,'')) = '' then
    raise exception 'Donne p_tache (tâche de la liste) ou p_titre (travail sans tâche prévue)';
  else p_tache := null;
  end if;

  -- Ce que ça débloque : les liens du projet, plus p_debloque. Chaque texte doit être une tâche encore à faire.
  foreach v_x in array coalesce(p_debloque,'{}') loop
    if not exists (select 1 from unnest(v_ia || v_toi) t where public.tache_nue(t) = public.tache_nue(v_x)) then
      raise exception 'p_debloque : « % » n''est pas une tâche à faire de %. Ajoute-la d''abord.', v_x, p_projet;
    end if;
  end loop;
  select coalesce(array_agg(t order by n), '{}') into v_debloque from unnest(v_ia || v_toi) with ordinality u(t,n)
   where exists (select 1 from unnest(coalesce(p_debloque,'{}')) d where public.tache_nue(d) = public.tache_nue(t))
      or (v_cote = 'toi' and exists (select 1 from jsonb_array_elements(p.liens) l
           where public.tache_nue(l->>'de') = v_nue and public.tache_nue(l->>'vers') = public.tache_nue(t)));

  if v_cote = 'toi' then
    select coalesce(jsonb_agg(case when public.tache_nue(l->>'de') = v_nue then l || jsonb_build_object('fait', v_now) else l end order by n), '[]')
      into v_liens from jsonb_array_elements(p.liens) with ordinality u(l,n);
    update public.projets set en_attente = nullif(array_to_string(v_toi,' · '),''), liens = v_liens, maj = v_now where id = p.id;
  elsif v_cote = 'ia' then
    update public.projets set prochaine_etape = nullif(array_to_string(v_ia,' · '),''), maj = v_now where id = p.id;
  end if;

  -- Mise à jour en cours : c'est son % qui avance, pas celui du projet.
  v_avant := case when p.maj_version is not null then p.maj_pct else p.pct end;
  if p_pct is not null and p_pct is distinct from v_avant then
    if p.maj_version is not null then update public.projets set maj_pct = p_pct, maj = v_now where id = p.id;
    else update public.projets set pct = p_pct, maj = v_now where id = p.id; end if;
  end if;

  insert into public.activite (agent, par, titre, detail, quand, projet, cote, tache, rang, modifs, debloque, pct_avant, pct_apres, preuve)
  values (p_par, p_par,
    coalesce(nullif(btrim(p_titre),''), regexp_replace(regexp_replace(p_tache, '^\s*\[(Claude|ChatGPT|Grok)\]\s*', '', 'i'), '\s*\(priorité (haute|basse)\)\s*$', '', 'i')),
    btrim(coalesce(p_resume,'')), v_now, p.id, v_cote, p_tache, v_rang, p_modifs, v_debloque, v_avant, coalesce(p_pct, v_avant), p_preuve)
  returning * into r;
  return r;
end $$;

-- Annuler : remet la tâche à sa place, enlève la marque du lien, remet le % s'il n'a pas rebougé, efface la ligne.
create or replace function public.annuler_tache(p_id uuid) returns void
language plpgsql security invoker set search_path = '' as $$
declare a public.activite; p public.projets; v text[]; v_liens jsonb;
begin
  select * into a from public.activite where id = p_id;
  if not found or a.tache is null then raise exception 'Rien à annuler' using errcode = 'P0002'; end if;
  select * into p from public.projets where id = a.projet for update;
  v := array(select btrim(t) from unnest(string_to_array(case when a.cote = 'ia' then p.prochaine_etape else p.en_attente end, ' · ')) with ordinality u(t,n) where btrim(t) <> '' order by n);
  if not a.tache = any(v) then v := v[:a.rang-1] || a.tache || v[a.rang:]; end if;
  if a.cote = 'ia' then
    update public.projets set prochaine_etape = array_to_string(v,' · '), maj = now() where id = p.id;
  else
    select coalesce(jsonb_agg(case when public.tache_nue(l->>'de') = public.tache_nue(a.tache) and (l->>'fait')::timestamptz = a.quand then l - 'fait' else l end order by n), '[]')
      into v_liens from jsonb_array_elements(p.liens) with ordinality u(l,n);
    update public.projets set en_attente = array_to_string(v,' · '), liens = v_liens, maj = now() where id = p.id;
  end if;
  if a.pct_avant is distinct from a.pct_apres then
    if p.maj_version is not null and p.maj_pct = a.pct_apres then update public.projets set maj_pct = a.pct_avant where id = p.id;
    elsif p.maj_version is null and p.pct = a.pct_apres then update public.projets set pct = a.pct_avant where id = p.id; end if;
  end if;
  delete from public.activite where id = a.id;
end $$;

revoke all on function public.finir_tache(text,text,text,text,text[],text[],integer,text,text,text) from public, anon;
revoke all on function public.annuler_tache(uuid) from public, anon;
grant execute on function public.finir_tache(text,text,text,text,text[],text[],integer,text,text,text) to authenticated, service_role;
grant execute on function public.annuler_tache(uuid) to authenticated, service_role;
