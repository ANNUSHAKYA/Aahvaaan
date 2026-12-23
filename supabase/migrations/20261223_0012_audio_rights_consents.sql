-- Phase 7: Store audit trail for custom audio rights confirmation
create table if not exists public.audio_upload_consents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  invitation_id uuid not null references public.invitations(id) on delete cascade,
  file_id text not null,
  file_name text,
  confirmed_at timestamptz not null default now()
);

alter table public.audio_upload_consents enable row level security;

drop policy if exists "Users can insert own audio consents" on public.audio_upload_consents;
create policy "Users can insert own audio consents"
  on public.audio_upload_consents for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users can view own audio consents" on public.audio_upload_consents;
create policy "Users can view own audio consents"
  on public.audio_upload_consents for select
  to authenticated
  using (auth.uid() = user_id);

create index if not exists idx_audio_upload_consents_user_inv
  on public.audio_upload_consents(user_id, invitation_id);
