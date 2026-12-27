import { notFound } from 'next/navigation';
import { createClient as createSupabaseClient } from '@supabase/supabase-js';
import DemoInvitationClient from '@/src/components/invitation/DemoInvitationClient';
import { resolveTemplateSlug } from '@/lib/templates';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Draft Phone Preview | Aahvaaan',
  robots: { index: false, follow: false },
};

async function fetchDraftPreviewByToken(token) {
  if (!token || token.length < 16) return null;
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceKey) return null;

  const admin = createSupabaseClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data: inv } = await admin
    .from('invitations')
    .select('id, slug, template_id, couple_names, wedding_date, events, venue_name, venue_address, maps_url, photos, music_choice, music_meta, family_note')
    .eq('draft_preview_token', token)
    .maybeSingle();

  if (!inv) return null;

  const { data: draftRow } = await admin
    .from('invitation_drafts')
    .select('data')
    .eq('invitation_id', inv.id)
    .maybeSingle();

  const d = (draftRow && draftRow.data) || {};
  const couple = (inv.couple_names && typeof inv.couple_names === 'object') ? inv.couple_names : {};

  // Sign private storage photos if stored cleanly as bucket paths
  const rawPhotos = Array.isArray(d.photos) && d.photos.length > 0 ? d.photos : Array.isArray(inv.photos) ? inv.photos : [];
  const resolvedPhotos = [];
  for (const p of rawPhotos) {
    if (typeof p !== 'string' || !p.trim()) continue;
    if (p.startsWith('http') || p.startsWith('/')) {
      resolvedPhotos.push(p);
    } else {
      const { data: signed } = await admin.storage.from('invitation-photos').createSignedUrl(p, 3600);
      if (signed && signed.signedUrl) resolvedPhotos.push(signed.signedUrl);
    }
  }

  return {
    id: `preview-${inv.id}`,
    slug: inv.slug,
    status: 'published',
    bride_name: d.bride_name || couple.bride || 'Bride',
    groom_name: d.groom_name || couple.groom || 'Groom',
    wedding_date: d.wedding_date || inv.wedding_date || null,
    events: Array.isArray(d.events) && d.events.length > 0 ? d.events : (Array.isArray(inv.events) ? inv.events : []),
    venue_name: d.venue_name || inv.venue_name || '',
    venue_address: d.venue_address || inv.venue_address || '',
    maps_url: d.maps_url || inv.maps_url || '',
    photos: resolvedPhotos,
    music_choice: d.music_choice || inv.music_choice || 'shehnai-royal',
    music_meta: d.music_meta || inv.music_meta || null,
    family_note: d.family_note || inv.family_note || '',
    hindi: d.hindi || couple.hindi || null,
    published_at: null,
    guest: null,
    template_slug: resolveTemplateSlug(d.template_id || inv.template_id),
    mor_pankh_details: d.mor_pankh_details || couple.mor_pankh_details || null,
    is_sample: true,
  };
}

export default async function DraftPhonePreviewPage({ params }) {
  const token = params?.token || '';
  const invitation = await fetchDraftPreviewByToken(token);
  if (!invitation) {
    notFound();
  }
  return <DemoInvitationClient invitation={invitation} bannerLabel="Draft Preview" />;
}
