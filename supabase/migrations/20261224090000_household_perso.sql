-- Tâches et ajouts d'agenda marqués « Perso » : lisibles par les membres « moi » seulement.
create policy "Household perso reserve a moi"
  on public.docs as restrictive for select to authenticated
  using (
    app <> 'household' or coll not in ('tasks', 'agenda_queue')
    or coalesce(data->>'pour', '') <> 'perso'
    or (select public.is_member('moi'))
  );
