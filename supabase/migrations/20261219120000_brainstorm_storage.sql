-- Brainstorm : pièces jointes (photos, PDF, notes) dans un bucket privé.
-- Seuls les membres de l'app « moi » lisent et écrivent ; jamais d'accès anon ni d'URL publique
-- (les pages utilisent des URL signées courtes). docs.data.pieces ne garde que les métadonnées.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'brainstorm-files', 'brainstorm-files', false, 5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'application/pdf', 'text/plain', 'text/markdown']
)
on conflict (id) do update set
  public = false,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy "Brainstorm files read"
  on storage.objects for select to authenticated
  using (bucket_id = 'brainstorm-files' and (select public.is_member('moi')));

create policy "Brainstorm files insert"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'brainstorm-files' and (select public.is_member('moi')));

create policy "Brainstorm files update"
  on storage.objects for update to authenticated
  using (bucket_id = 'brainstorm-files' and (select public.is_member('moi')))
  with check (bucket_id = 'brainstorm-files' and (select public.is_member('moi')));

create policy "Brainstorm files delete"
  on storage.objects for delete to authenticated
  using (bucket_id = 'brainstorm-files' and (select public.is_member('moi')));
