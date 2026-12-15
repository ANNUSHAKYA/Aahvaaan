-- Phase 6: Single Source of Truth for Plans & Bilingual Hindi Content Support
-- Run idempotently in Supabase SQL Editor.

-- 1. Add plan column to orders and invitations
alter table public.orders
  add column if not exists plan text not null default 'signature'
  check (plan in ('starter', 'signature', 'luxury'));

alter table public.invitations
  add column if not exists plan text not null default 'signature'
  check (plan in ('starter', 'signature', 'luxury'));

-- Backfill plan tier on existing invitation orders using INR amount
update public.orders
set plan = case
  when amount_inr >= 2999 then 'luxury'
  when amount_inr <= 999 then 'starter'
  else 'signature'
end
where coalesce(order_type, 'invitation') = 'invitation';

-- Sync invitations.plan from their most recent paid invitation order (if any)
update public.invitations i
set plan = sub.plan
from (
  select distinct on (invitation_id) invitation_id, plan
  from public.orders
  where status = 'paid'
    and coalesce(order_type, 'invitation') = 'invitation'
    and invitation_id is not null
  order by invitation_id, created_at desc
) sub
where i.id = sub.invitation_id;

-- Ensure Rajwada Sandhya slug rename works cleanly alongside legacy shahi-rajwada references
do $$
begin
  if exists (select 1 from public.templates where slug = 'shahi-rajwada')
     and not exists (select 1 from public.templates where slug = 'rajwada-sandhya') then
    update public.templates
    set name = 'Rajwada Sandhya',
        slug = 'rajwada-sandhya',
        price_inr = 999
    where slug = 'shahi-rajwada';
  end if;

  if exists (select 1 from public.templates where slug = 'mor-pankh') then
    update public.templates
    set price_inr = 999
    where slug = 'mor-pankh';
  end if;
end $$;
