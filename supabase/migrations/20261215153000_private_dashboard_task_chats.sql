create table public.task_chats (
 user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 task_id text not null check(length(task_id) between 1 and 500),
 assistant text not null check(assistant in ('ChatGPT','Claude','Gemini')),
 url text not null check(length(url) <= 2048 and url like 'https://%'),
 primary key(user_id,task_id,assistant)
);
alter table public.task_chats enable row level security;
revoke all on public.task_chats from anon, public, authenticated;
grant select,insert,update,delete on public.task_chats to authenticated;
create policy "Own dashboard links" on public.task_chats for all to authenticated
 using (user_id=(select auth.uid()) and (select public.is_member('cockpit')))
 with check (user_id=(select auth.uid()) and (select public.is_member('cockpit')));
