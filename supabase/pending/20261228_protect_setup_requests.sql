-- Setup help requests: only the website's server may write them.
--
-- NOT APPLIED. Run it by hand in the Supabase SQL editor, and only AFTER the code from
-- the same pull request is live. Before that, the older code writes the request with the
-- customer's own access, and this file would stop new requests.
--
-- No rows are changed or removed. Customers can still see their own requests.
begin;

drop policy if exists "Owners can create their setup requests" on public.setup_requests;
revoke insert, update, delete on public.setup_requests from anon, authenticated;

commit;

-- To undo:
--   grant insert on public.setup_requests to authenticated;
--   create policy "Owners can create their setup requests" on public.setup_requests
--     for insert to authenticated with check ((select auth.uid()) = owner_id);
