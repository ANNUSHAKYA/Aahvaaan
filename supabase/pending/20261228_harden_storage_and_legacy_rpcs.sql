-- Security hygiene: restrict SVG in public storage, gate legacy RPCs to published invites without guest phone PII,
-- and prevent authenticated users from escalating profiles.role or profiles.is_admin.
--
-- NOT APPLIED. Run manually in the Supabase SQL Editor.

begin;

-- 1. Disallow SVG uploads in the public invitation-assets bucket to avoid stored SVG script risk
update storage.buckets
set allowed_mime_types = array['image/webp', 'image/jpeg', 'image/png']
where id = 'invitation-assets';

-- 2. Prevent self-escalation of privilege columns on public.profiles
create or replace function public.protect_profile_privileges()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if coalesce(auth.role(), '') not in ('anon', 'authenticated') then
    return new;
  end if;

  if new.is_admin is distinct from old.is_admin or new.role is distinct from old.role then
    raise exception 'Privilege columns cannot be modified by clients.' using errcode = '42501';
  end if;

  return new;
end;
$$;

drop trigger if exists protect_profile_privileges on public.profiles;
create trigger protect_profile_privileges
  before update on public.profiles
  for each row execute function public.protect_profile_privileges();

-- 3. Tighten legacy guest lookup RPCs so drafts are never exposed and guest phone numbers are omitted
create or replace function public.get_invitation_by_common_code(p_code text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_inv record;
  v_tmpl record;
  v_result jsonb;
begin
  select i.* into v_inv
  from public.invitations i
  where (i.common_code = p_code or i.slug = p_code)
    and i.status = 'published'
  limit 1;

  if not found then
    return null;
  end if;

  select t.* into v_tmpl
  from public.templates t
  where t.slug = v_inv.template_id
  limit 1;

  v_result := jsonb_build_object(
    'id', v_inv.id,
    'slug', v_inv.slug,
    'common_code', v_inv.common_code,
    'status', v_inv.status,
    'package', v_inv.package,
    'content', v_inv.published_content,
    'is_personalized', false,
    'guest', null,
    'template', jsonb_build_object(
      'id', coalesce(v_tmpl.slug, v_inv.template_id),
      'name', coalesce(v_tmpl.name, 'Wedding Invitation'),
      'palette', v_tmpl.content_schema->'palette',
      'preview_image', v_tmpl.preview_image
    )
  );

  return v_result;
end;
$$;

create or replace function public.get_invitation_by_personal_slug(p_personal_slug text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_guest record;
  v_inv record;
  v_tmpl record;
  v_result jsonb;
begin
  select g.* into v_guest
  from public.guests g
  where g.personal_slug = p_personal_slug
  limit 1;

  if not found then
    return null;
  end if;

  select i.* into v_inv
  from public.invitations i
  where i.id = v_guest.invitation_id
    and i.status = 'published'
  limit 1;

  if not found then
    return null;
  end if;

  select t.* into v_tmpl
  from public.templates t
  where t.slug = v_inv.template_id
  limit 1;

  v_result := jsonb_build_object(
    'id', v_inv.id,
    'slug', v_inv.slug,
    'common_code', v_inv.common_code,
    'status', v_inv.status,
    'package', v_inv.package,
    'content', v_inv.published_content,
    'is_personalized', true,
    'guest', jsonb_build_object(
      'id', v_guest.id,
      'name', coalesce(v_guest.display_name, v_guest.name),
      'personal_slug', v_guest.personal_slug,
      'view_count', v_guest.view_count
    ),
    'template', jsonb_build_object(
      'id', coalesce(v_tmpl.slug, v_inv.template_id),
      'name', coalesce(v_tmpl.name, 'Wedding Invitation'),
      'palette', v_tmpl.content_schema->'palette',
      'preview_image', v_tmpl.preview_image
    )
  );

  return v_result;
end;
$$;

commit;
