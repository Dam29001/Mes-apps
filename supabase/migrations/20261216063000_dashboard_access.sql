-- The project had one owner in both the IA and cockpit memberships.
-- Copy that membership without recording an email in the repository.
do $$
begin
  if not exists (select 1 from public.members where app = 'moi') then
    if (select count(*) from public.members i
        where i.app = 'ia' and exists (
          select 1 from public.members c where c.app = 'cockpit' and lower(c.email) = lower(i.email)
        )) <> 1 then
      raise exception 'Expected exactly one existing IA and cockpit owner';
    end if;
    insert into public.members (email, app)
    select i.email, 'moi'
    from public.members i
    where i.app = 'ia' and exists (
      select 1 from public.members c where c.app = 'cockpit' and lower(c.email) = lower(i.email)
    );
  end if;
end
$$;

-- Update policies remain governed by the existing app membership.
create policy "Dashboards read IA documents"
  on public.docs for select to authenticated
  using (
    app = 'ia' and ((select public.is_member('moi')) or (
      coll in ('courses', 'automatisations')
      and (select public.is_member('household'))
    ))
  );

create policy "Dashboards restrict private documents"
  on public.docs as restrictive for select to authenticated
  using (
    (app <> 'ia' or (select public.is_member('moi')) or (
      coll in ('courses', 'automatisations')
      and (select public.is_member('household'))
    ))
    and (app <> 'household' or coll <> 'calendar' or id <> 'personal'
      or (select public.is_member('moi')))
  );

create policy "Family can read car tasks"
  on public.docs for select to authenticated
  using (app = 'carnet' and coll = 'tasks' and (select public.is_member('household')));
