-- Phase 11: Price integrity, Rajwada Sandhya active state, Google Places, Guest delivery marker, Draft phone preview & Setup Requests
-- Safe and idempotent to run repeatedly in Supabase SQL Editor.

-- 1. Remove any stale <999 pricing on public.templates and ensure Rajwada Sandhya exists & is active
update public.templates
set
  price_inr = 999,
  starting_price = 999,
  price_display = 'Starts at ₹999'
where price_inr is null
   or price_inr < 999
   or starting_price is null
   or starting_price < 999;

do $$
begin
  if exists (
    select 1 from public.templates
    where id = 'rajwada-sandhya' or slug = 'rajwada-sandhya'
  ) then
    update public.templates
    set
      slug = 'rajwada-sandhya',
      name = 'Rajwada Sandhya',
      price_inr = 999,
      starting_price = 999,
      price_display = 'Starts at ₹999',
      is_active = true
    where id = 'rajwada-sandhya' or slug = 'rajwada-sandhya';
  else
    insert into public.templates (
      id,
      slug,
      name,
      collection,
      category,
      starting_price,
      price_inr,
      price_display,
      short_description,
      image_url,
      is_active
    )
    values (
      'rajwada-sandhya',
      'rajwada-sandhya',
      'Rajwada Sandhya',
      'The Royal Collection',
      'Royal Heritage',
      999,
      999,
      'Starts at ₹999',
      'Carved jharokha windows frame a moonlit palace courtyard in a maroon-gold palette crafted for royal ceremonies.',
      '/templates/shahi-rajwada/hero-mandap.webp',
      true
    );
  end if;
end $$;

-- 2. Invitation venue Place ID + shareable Phone Draft Preview token
alter table public.invitations
  add column if not exists place_id text,
  add column if not exists draft_preview_token text;

create unique index if not exists idx_invitations_draft_preview_token
  on public.invitations (draft_preview_token)
  where draft_preview_token is not null;

-- 3. Persistent WhatsApp sent marker on named guests
alter table public.guests
  add column if not exists delivery_status text not null default 'pending',
  add column if not exists sent_at timestamptz;

-- 4. Done-for-you setup concierge requests table
create table if not exists public.setup_requests (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  invitation_id uuid references public.invitations(id) on delete set null,
  couple_names text not null,
  wedding_date text,
  city text,
  whatsapp_phone text not null,
  notes text,
  price_inr integer not null default 799,
  status text not null default 'requested',
  created_at timestamptz not null default now()
);

create index if not exists idx_setup_requests_owner_id
  on public.setup_requests (owner_id);

create index if not exists idx_setup_requests_invitation_id
  on public.setup_requests (invitation_id)
  where invitation_id is not null;

alter table public.setup_requests enable row level security;

grant select, insert on public.setup_requests to authenticated;

drop policy if exists "Owners can view their setup requests" on public.setup_requests;
create policy "Owners can view their setup requests"
  on public.setup_requests
  for select
  to authenticated
  using ((select auth.uid()) = owner_id);

drop policy if exists "Owners can create their setup requests" on public.setup_requests;
create policy "Owners can create their setup requests"
  on public.setup_requests
  for insert




  
  to authenticated
  with check ((select auth.uid()) = owner_id);
