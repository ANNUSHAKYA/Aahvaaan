-- Publishing and plan limits: only the website's server may change them.
--
-- NOT APPLIED. It is outside supabase/migrations so that nothing runs it by itself.
-- Run it by hand in the Supabase SQL editor, and only AFTER the code from the same
-- pull request is live. Before that, the older code publishes with the customer's own
-- access, and this file would stop every publish.
--
-- Runs as one block: if any step fails, nothing changes. No rows are changed or removed.
begin;

-- Stop if a column is missing, because the check below would then block normal saving.
do $$
declare
  missing text;
begin
  select string_agg(c, ', ') into missing
  from unnest(array[
    'status', 'plan', 'owner_id', 'extra_named_links', 'extra_live_updates',
    'live_updates_used', 'published_at', 'edit_window_ends_at', 'editing_locked'
  ]) as c
  where not exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'invitations' and column_name = c
  );
  if missing is not null then
    raise exception 'invitations is missing: %. Nothing was changed.', missing;
  end if;
end $$;

create or replace function public.protect_invitation_entitlements()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  -- The website's server uses the service role and passes. auth.role() reads the caller's
  -- sign-in, so this also covers functions that run with the owner's rights.
  if coalesce(auth.role(), '') not in ('anon', 'authenticated') then
    return new;
  end if;

  if tg_op = 'INSERT' then
    if coalesce(new.status, 'draft') <> 'draft'
      or coalesce(new.extra_named_links, 0) <> 0
      or coalesce(new.extra_live_updates, 0) <> 0
      or coalesce(new.live_updates_used, 0) <> 0
      or new.published_at is not null
      or new.edit_window_ends_at is not null
    then
      raise exception 'A new invitation must start as a plain draft.' using errcode = '42501';
    end if;
    return new;
  end if;

  if new.status = 'published' and old.status is distinct from 'published' then
    raise exception 'Invitations are published by the website after payment.' using errcode = '42501';
  end if;

  -- The plan can still be switched while the invitation is a draft.
  if new.plan is distinct from old.plan and old.status is distinct from 'draft' then
    raise exception 'The plan cannot be changed after publishing.' using errcode = '42501';
  end if;

  if new.owner_id is distinct from old.owner_id
    or new.extra_named_links is distinct from old.extra_named_links
    or new.extra_live_updates is distinct from old.extra_live_updates
    or new.live_updates_used is distinct from old.live_updates_used
    or new.published_at is distinct from old.published_at
    or new.edit_window_ends_at is distinct from old.edit_window_ends_at
    or new.editing_locked is distinct from old.editing_locked
  then
    raise exception 'These invitation details are set by the website.' using errcode = '42501';
  end if;

  return new;
end;
$$;

drop trigger if exists protect_invitation_entitlements on public.invitations;
create trigger protect_invitation_entitlements
  before insert or update on public.invitations
  for each row execute function public.protect_invitation_entitlements();

-- The website's server now writes orders, so customers need no write access to them.
drop policy if exists "Owners can insert own orders" on public.orders;

commit;

-- To undo:
--   drop trigger if exists protect_invitation_entitlements on public.invitations;
--   drop function if exists public.protect_invitation_entitlements();
--   create policy "Owners can insert own orders" on public.orders
--     for insert to authenticated
--     with check (
--       owner_id = auth.uid() and status = 'created' and razorpay_payment_id is null
--       and exists (select 1 from public.invitations i
--                   where i.id = invitation_id and i.owner_id = auth.uid())
--     );
