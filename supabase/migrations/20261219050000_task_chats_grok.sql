-- Allow Grok conversation links in public.task_chats.
-- Idempotent: drop and recreate the two CHECK constraints. RLS and other tables stay unchanged.
alter table public.task_chats drop constraint if exists task_chats_assistant_check;
alter table public.task_chats drop constraint if exists task_chats_url_check;

alter table public.task_chats
  add constraint task_chats_assistant_check
  check (assistant = any (array['Claude'::text, 'ChatGPT'::text, 'Gemini'::text, 'Grok'::text]));

alter table public.task_chats
  add constraint task_chats_url_check
  check (url ~ '^https://(claude\.ai|chatgpt\.com|gemini\.google\.com|grok\.com)/'::text);
