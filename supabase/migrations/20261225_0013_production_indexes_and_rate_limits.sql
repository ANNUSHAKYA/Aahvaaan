-- Phase 9: Production Hardening Indexes & Distributed Rate Limiting
-- Run idempotently in Supabase SQL Editor.

-- 1. Performance indexes for public lookup, guest links, RSVPs, views & Razorpay idempotency
create index if not exists idx_invitations_slug
  on public.invitations(slug);

create index if not exists idx_guests_slug
  on public.guests(slug);

create index if not exists idx_rsvps_invitation_id
  on public.rsvps(invitation_id);

create index if not exists idx_views_invitation_id
  on public.views(invitation_id);

do $$
begin
  if not exists (
    select 1
    from pg_indexes
    where schemaname = 'public'
      and tablename = 'orders'
      and indexdef ilike '%unique%'
      and indexdef ilike '%razorpay_order_id%'
  ) then
    create unique index if not exists idx_orders_razorpay_order_id_unique
      on public.orders(razorpay_order_id)
      where razorpay_order_id is not null;
  end if;
end $$;

-- 2. Generic API rate-limit store (hashed keys only; never stores raw IP addresses)
create table if not exists public.api_rate_limits (
  id uuid primary key default gen_random_uuid(),
  bucket text not null,
  key_hash text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_api_rate_limits_lookup
  on public.api_rate_limits(bucket, key_hash, created_at desc);

alter table public.api_rate_limits enable row level security;

-- Lock direct table access; expose only the SECURITY DEFINER RPC below
revoke all on public.api_rate_limits from anon, authenticated;

create or replace function public.check_api_rate_limit(
  p_bucket text,
  p_key_hash text,
  p_max_hits integer,
  p_window_seconds integer
)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_count integer;
  v_cutoff timestamptz := now() - make_interval(secs => greatest(1, p_window_seconds));
begin
  -- Periodic cleanup of stale windows (> 24 hours old)
  delete from public.api_rate_limits
  where created_at < now() - interval '24 hours';

  select count(*) into v_count
  from public.api_rate_limits
  where bucket = p_bucket
    and key_hash = p_key_hash
    and created_at >= v_cutoff;

  if v_count >= greatest(1, p_max_hits) then
    return false;
  end if;

  insert into public.api_rate_limits (bucket, key_hash)
  values (p_bucket, p_key_hash);

  return true;
end;
$$;

grant execute on function public.check_api_rate_limit(text, text, integer, integer) to anon, authenticated;
