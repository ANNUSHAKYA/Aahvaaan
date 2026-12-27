'use server';

import crypto from 'node:crypto';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { createClient } from '../../lib/supabase/server';
import { getPlanConfig, type PlanId } from '../../lib/siteConfig';
import { PLAN_ORDER_TYPES, getAdminSupabase } from '../../lib/payments/addons';

// ─── Zod Schemas ─────────────────────────────────────────────────────────────

const CoupleSchema = z.object({
  bride_name: z.string().max(50).optional().default(''),
  groom_name: z.string().max(50).optional().default(''),
  family_note: z.string().max(500).optional().default(''),
  wedding_date: z.string().optional().default(''),
});

const EventSchema = z.object({
  id: z.string().optional(),
  name: z.string().max(60),
  name_hi: z.string().max(80).optional().default(''),
  date: z.string().optional().default(''),
  time: z.string().optional().default(''),
  venue: z.string().max(100).optional().default(''),
  maps_url: z.string().url().optional().or(z.literal('')).default(''),
  dressCode: z.string().max(120).optional().default(''),
  dress_code: z.string().max(120).optional().default(''),
}).passthrough();

const MusicMetaSchema = z.object({
  source: z.enum(['library', 'custom']).optional().default('library'),
  track_id: z.string().max(100).optional().default(''),
  title: z.string().max(120).optional().default(''),
  artist: z.string().max(120).optional().nullable().default(''),
  movie_or_album: z.string().max(120).optional().nullable().default(''),
  category: z.string().max(80).optional().default(''),
  audio_url: z.string().max(1000).optional().default(''),
  storage_path: z.string().max(500).optional().nullable().default(null),
  cover_url: z.string().max(1000).optional().nullable().default(null),
  duration_seconds: z.number().int().min(0).max(3600).optional().default(0),
  rights_confirmed: z.boolean().optional().default(false),
  file_id: z.string().max(500).optional().nullable().default(null),
  consent_user_id: z.string().max(80).optional().nullable().default(null),
  consent_timestamp: z.string().max(64).optional().nullable().default(null),
}).nullable().optional();

const HindiDraftSchema = z.object({
  bride_name: z.string().max(60).optional().default(''),
  groom_name: z.string().max(60).optional().default(''),
  family_note: z.string().max(600).optional().default(''),
  shloka: z.string().max(160).optional().default(''),
  venue_name: z.string().max(150).optional().default(''),
}).optional();

const DraftDataSchema = z.object({
  bride_name: z.string().max(50).optional().default(''),
  groom_name: z.string().max(50).optional().default(''),
  family_note: z.string().max(500).optional().default(''),
  wedding_date: z.string().optional().default(''),
  city: z.string().max(100).optional().default(''),
  events: z.array(EventSchema).optional().default([]),
  photos: z.array(z.string()).optional().default([]),
  music_choice: z.string().optional().default(''),
  music_meta: MusicMetaSchema,
  venue_name: z.string().max(150).optional().default(''),
  venue_address: z.string().max(300).optional().default(''),
  place_id: z.string().max(255).optional().default(''),
  maps_url: z.string().optional().default(''),
  template_id: z.string().optional().default('mor-pankh'),
  hindi: HindiDraftSchema,
}).passthrough();

const GuestSchema = z.object({
  display_name: z.string().min(1, 'Name required').max(80),
  max_party_size: z.number().int().min(1).max(20).default(2),
});

// ─── Helpers ─────────────────────────────────────────────────────────────────

function sanitize(str: string): string {
  return str.trim().replace(/[<>]/g, '');
}

function buildCoupleNamesPayload(src: Record<string, unknown>): Record<string, unknown> {
  const payload: Record<string, unknown> = {
    bride: sanitize(String(src.bride_name || '')),
    groom: sanitize(String(src.groom_name || '')),
  };
  if (src.mor_pankh_details && typeof src.mor_pankh_details === 'object') {
    payload.mor_pankh_details = src.mor_pankh_details;
  }
  if (src.hindi && typeof src.hindi === 'object') {
    const h = src.hindi as Record<string, unknown>;
    payload.hindi = {
      bride_name: sanitize(String(h.bride_name || '')),
      groom_name: sanitize(String(h.groom_name || '')),
      family_note: sanitize(String(h.family_note || '')),
      shloka: sanitize(String(h.shloka || '')),
      venue_name: sanitize(String(h.venue_name || '')),
    };
  }
  return payload;
}

async function requireAuth() {
  const supabase = createClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) redirect('/login?from=/dashboard');
  return { supabase, user };
}

// ─── Actions ─────────────────────────────────────────────────────────────────

/**
 * Create a new draft invitation from a template slug.
 * Returns { id, slug } of the new invitation.
 */
export async function createInvitation(templateSlug: string, planId: PlanId = 'signature') {
  const { supabase, user } = await requireAuth();
  const safePlan = getPlanConfig(planId).id;

  const safeSlug = `${templateSlug.split('-')[0] || 'invite'}-${crypto.randomBytes(4).toString('hex')}`;
  const previewToken = crypto.randomBytes(16).toString('hex');

  const insertPayload: Record<string, unknown> = {
    owner_id: user.id,
    slug: safeSlug,
    template_id: templateSlug,
    plan: safePlan,
    status: 'draft',
    draft_preview_token: previewToken,
    couple_names: { bride: '', groom: '' },
    events: [],
    photos: [],
  };

  let inv: { id: string; slug: string } | null = null;
  let invErr: { message?: string } | null = null;

  for (let i = 0; i < 2; i++) {
    const res = await supabase
      .from('invitations')
      .insert(insertPayload)
      .select('id, slug')
      .single();
    if (!res.error && res.data) {
      inv = res.data;
      invErr = null;
      break;
    }
    invErr = res.error;
    if (res.error?.message?.includes('draft_preview_token')) {
      delete insertPayload.draft_preview_token;
      continue;
    }
    break;
  }

  if (invErr || !inv) {
    console.error('createInvitation error', invErr);
    return { error: invErr?.message || 'Failed to create invitation' };
  }

  // Insert empty draft
  const { error: draftErr } = await supabase
    .from('invitation_drafts')
    .insert({
      invitation_id: inv.id,
      data: {},
    });

  if (draftErr) {
    console.error('createInvitation draft error', draftErr);
    // Non-fatal — invitation was created, we can still proceed
  }

  revalidatePath('/dashboard');
  return { id: inv.id, slug: inv.slug };
}

/**
 * Update the chosen plan on an unpaid draft invitation before publishing.
 */
export async function setDraftPlan(invitationId: string, planId: PlanId) {
  const { supabase, user } = await requireAuth();
  const safePlan = getPlanConfig(planId).id;

  const { data: inv, error: fetchErr } = await supabase
    .from('invitations')
    .select('id, owner_id, status, editing_locked')
    .eq('id', invitationId)
    .eq('owner_id', user.id)
    .single();

  if (fetchErr || !inv) return { error: 'Invitation not found or access denied' };
  if (inv.editing_locked) return { error: 'Editing window has closed for this invitation.' };

  const { data: paidOrder } = await supabase
    .from('orders')
    .select('id')
    .eq('invitation_id', invitationId)
    .eq('status', 'paid')
    .in('order_type', PLAN_ORDER_TYPES)
    .limit(1)
    .maybeSingle();

  if (paidOrder) {
    return { error: 'Plan is already locked to a paid order.' };
  }

  const { error: upErr } = await supabase
    .from('invitations')
    .update({ plan: safePlan, updated_at: new Date().toISOString() })
    .eq('id', invitationId)
    .eq('owner_id', user.id);

  if (upErr) return { error: upErr.message };

  revalidatePath('/dashboard');
  revalidatePath(`/dashboard/invitations/${invitationId}/edit`);
  return { ok: true, plan: safePlan };
}

/**
 * Autosave draft data for an invitation.
 */
export async function saveDraft(invitationId: string, rawData: unknown) {
  const { supabase, user } = await requireAuth();

  // Verify ownership & edit lock
  const { data: inv, error: fetchErr } = await supabase
    .from('invitations')
    .select('id, owner_id, plan, editing_locked, edit_window_ends_at, status')
    .eq('id', invitationId)
    .eq('owner_id', user.id)
    .single();

  if (fetchErr || !inv) {
    return { error: 'Invitation not found or access denied' };
  }
  if (inv.editing_locked || (inv.edit_window_ends_at && new Date(inv.edit_window_ends_at) < new Date())) {
    return { error: 'Editing window has closed for this invitation.' };
  }
  if (inv.status === 'archived') {
    return { error: 'Archived invitations cannot be edited.' };
  }

  const parsed = DraftDataSchema.safeParse(rawData);
  if (!parsed.success) {
    return { error: parsed.error.issues.map(e => e.message).join(', ') };
  }

  const data = parsed.data;
  const planCfg = getPlanConfig(inv.plan as string | undefined);
  if (data.music_meta?.source === 'custom' && !planCfg.customAudio) {
    return { error: 'Custom audio upload is not available on Starter. Choose Signature or Luxury.' };
  }

  // Also mirror top-level fields to invitations table for easier querying
  const coupleNames = buildCoupleNamesPayload(data as unknown as Record<string, unknown>);

  const { error: draftErr } = await supabase
    .from('invitation_drafts')
    .upsert(
      { invitation_id: invitationId, data, updated_at: new Date().toISOString() },
      { onConflict: 'invitation_id' }
    );

  if (data.template_id) {
    await supabase
      .from('invitations')
      .update({ template_id: data.template_id })
      .eq('id', invitationId);
  }

  if (draftErr) return { error: draftErr.message };

  // Mirror couple names, place_id, and wedding date to invitations
  const mirrorPatch: Record<string, unknown> = {
    couple_names: coupleNames,
    wedding_date: data.wedding_date || null,
    updated_at: new Date().toISOString(),
  };
  if (typeof data.place_id === 'string') {
    mirrorPatch.place_id = data.place_id || null;
  }

  let { error: invErr } = await supabase
    .from('invitations')
    .update(mirrorPatch)
    .eq('id', invitationId)
    .eq('owner_id', user.id);

  if (invErr?.message?.includes('place_id')) {
    delete mirrorPatch.place_id;
    const retry = await supabase
      .from('invitations')
      .update(mirrorPatch)
      .eq('id', invitationId)
      .eq('owner_id', user.id);
    invErr = retry.error;
  }

  if (invErr) console.warn('saveDraft mirror error', invErr);

  return { ok: true };
}

async function revalidatePublicInvitationPaths(
  supabase: ReturnType<typeof createClient>,
  invitationId: string,
  slug?: string | null
) {
  let invSlug = slug || null;
  if (!invSlug) {
    const { data: invRow } = await supabase
      .from('invitations')
      .select('slug')
      .eq('id', invitationId)
      .maybeSingle();
    invSlug = invRow?.slug || null;
  }

  if (invSlug) {
    revalidatePath(`/i/${invSlug}`);
    revalidatePath(`/i/${invSlug}/opengraph-image`);
  }

  const { data: guestRows } = await supabase
    .from('guests')
    .select('slug')
    .eq('invitation_id', invitationId);

  if (Array.isArray(guestRows)) {
    for (const g of guestRows) {
      if (g?.slug) {
        revalidatePath(`/n/${g.slug}`);
        revalidatePath(`/n/${g.slug}/opengraph-image`);
      }
    }
  }
}

/**
 * Publish an invitation: copy draft → invitation, set status and timestamps.
 * Blocked behind PAYMENTS_ENABLED env flag (stub: false = allow in test mode).
 */
export async function publishInvitation(invitationId: string, chosenPlanId?: PlanId) {
  const { supabase, user } = await requireAuth();

  // Check ownership
  const { data: inv, error: fetchErr } = await supabase
    .from('invitations')
    .select('id, slug, owner_id, status, plan, live_updates_used, edit_window_ends_at')
    .eq('id', invitationId)
    .eq('owner_id', user.id)
    .single();

  if (fetchErr || !inv) return { error: 'Invitation not found or access denied' };

  // Payment gate
  const paymentsEnabled = process.env.PAYMENTS_ENABLED === 'true';
  let paidOrderPlan: string | null = null;
  const { data: order } = await supabase
    .from('orders')
    .select('status, plan')
    .eq('invitation_id', invitationId)
    .eq('status', 'paid')
    .in('order_type', PLAN_ORDER_TYPES)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (order) {
    paidOrderPlan = order.plan || null;
  } else if (paymentsEnabled) {
    return { error: 'Payment required before publishing.' };
  }

  // Get draft data
  const { data: draft } = await supabase
    .from('invitation_drafts')
    .select('data')
    .eq('invitation_id', invitationId)
    .maybeSingle();

  const draftData: Record<string, unknown> = (draft?.data as Record<string, unknown>) || {};
  const effectivePlanId = paidOrderPlan || chosenPlanId || (inv.plan as string | undefined);
  const planCfg = getPlanConfig(effectivePlanId);

  const musicMeta = draftData.music_meta as { source?: string } | null | undefined;
  if (musicMeta?.source === 'custom' && !planCfg.customAudio) {
    return { error: 'Custom audio upload requires Signature or Luxury plan. Please upgrade your plan or select curated music.' };
  }

  const now = new Date();
  const windowEnds = new Date(now);
  windowEnds.setMonth(windowEnds.getMonth() + planCfg.windowMonths);

  const publishPayload: Record<string, unknown> = {
    status: 'published',
    plan: planCfg.id,
    couple_names: buildCoupleNamesPayload(draftData),
    wedding_date: (draftData.wedding_date as string) || null,
    events: (draftData.events as unknown[]) || [],
    photos: (draftData.photos as string[]) || [],
    music_choice: (draftData.music_choice as string) || null,
    music_meta: draftData.music_meta || null,
    family_note: (draftData.family_note as string) || null,
    venue_name: (draftData.venue_name as string) || null,
    venue_address: (draftData.venue_address as string) || null,
    place_id: (draftData.place_id as string) || null,
    maps_url: (draftData.maps_url as string) || null,
    ...(draftData.template_id ? { template_id: draftData.template_id as string } : {}),
    published_at: now.toISOString(),
    edit_window_ends_at: windowEnds.toISOString(),
    updated_at: now.toISOString(),
  };

  const publishClient = getAdminSupabase() || supabase;
  // Ownership and payment are checked above. The server key makes the change, so that
  // the database can refuse customers who try to publish directly.
  let { error: pubErr } = await publishClient
    .from('invitations')
    .update(publishPayload)
    .eq('id', invitationId)
    .eq('owner_id', user.id);

  if (pubErr?.message?.includes('place_id')) {
    delete publishPayload.place_id;
    const retry = await publishClient
      .from('invitations')
      .update(publishPayload)
      .eq('id', invitationId)
      .eq('owner_id', user.id);
    pubErr = retry.error;
  }

  if (pubErr) return { error: pubErr.message };

  revalidatePath('/dashboard');
  revalidatePath(`/dashboard/invitations/${invitationId}/edit`);
  await revalidatePublicInvitationPaths(supabase, invitationId, inv.slug);
  return { ok: true };
}

/**
 * Push a live update: re-sync draft → invitations and increment counter.
 */
export async function updateLive(invitationId: string) {
  const { supabase, user } = await requireAuth();

  const { data: inv, error: fetchErr } = await supabase
    .from('invitations')
    .select('id, slug, owner_id, status, plan, live_updates_used, extra_live_updates, editing_locked, edit_window_ends_at')
    .eq('id', invitationId)
    .eq('owner_id', user.id)
    .single();

  if (fetchErr || !inv) return { error: 'Invitation not found or access denied' };
  if (inv.status !== 'published') return { error: 'Invitation is not published' };

  const planCfg = getPlanConfig(inv.plan as string | undefined);
  const isUnlimitedUpdates = planCfg.liveUpdates === 'unlimited';
  const totalUpdatesAllowed = isUnlimitedUpdates
    ? null
    : Number(planCfg.liveUpdates) + (inv.extra_live_updates || 0);
  if (totalUpdatesAllowed !== null && inv.live_updates_used >= totalUpdatesAllowed) {
    return { error: `Live update limit reached (${totalUpdatesAllowed} updates included in ${planCfg.name} plan)` };
  }

  if (inv.editing_locked || (inv.edit_window_ends_at && new Date(inv.edit_window_ends_at) < new Date())) {
    return { error: 'Edit window has closed' };
  }

  // Get draft
  const { data: draft } = await supabase
    .from('invitation_drafts')
    .select('data')
    .eq('invitation_id', invitationId)
    .maybeSingle();

  const draftData: Record<string, unknown> = (draft?.data as Record<string, unknown>) || {};
  const updateMusicMeta = draftData.music_meta as { source?: string } | null | undefined;
  if (updateMusicMeta?.source === 'custom' && !planCfg.customAudio) {
    return { error: 'Custom audio upload requires Signature or Luxury plan.' };
  }

  const { error: upErr } = await (getAdminSupabase() || supabase)
    .from('invitations')
    .update({
      couple_names: buildCoupleNamesPayload(draftData),
      wedding_date: (draftData.wedding_date as string) || null,
      events: (draftData.events as unknown[]) || [],
      photos: (draftData.photos as string[]) || [],
      music_choice: (draftData.music_choice as string) || null,
      music_meta: draftData.music_meta || null,
      family_note: (draftData.family_note as string) || null,
      venue_name: (draftData.venue_name as string) || null,
      venue_address: (draftData.venue_address as string) || null,
      maps_url: (draftData.maps_url as string) || null,
      ...(draftData.template_id ? { template_id: draftData.template_id as string } : {}),
      live_updates_used: (inv.live_updates_used || 0) + 1,
      updated_at: new Date().toISOString(),
    })
    .eq('id', invitationId)
    .eq('owner_id', user.id);

  if (upErr) return { error: upErr.message };

  revalidatePath(`/dashboard/invitations/${invitationId}/edit`);
  await revalidatePublicInvitationPaths(supabase, invitationId, inv.slug);
  return {
    ok: true,
    updatesRemaining:
      totalUpdatesAllowed === null ? null : Math.max(0, totalUpdatesAllowed - (inv.live_updates_used + 1)),
  };
}

/**
 * Archive an invitation (shows polite inactive notice on public URL).
 */
export async function archiveInvitation(invitationId: string) {
  const { supabase, user } = await requireAuth();

  const { error } = await supabase
    .from('invitations')
    .update({ status: 'archived', updated_at: new Date().toISOString() })
    .eq('id', invitationId)
    .eq('owner_id', user.id);

  if (error) return { error: error.message };

  revalidatePath('/dashboard');
  revalidatePath(`/dashboard/invitations/${invitationId}/edit`);
  await revalidatePublicInvitationPaths(supabase, invitationId);
  return { ok: true };
}

/**
 * Add a named guest link to an invitation.
 */
export async function createGuest(invitationId: string, displayName: string, maxPartySize: number) {
  const { supabase, user } = await requireAuth();

  // Verify ownership & limits
  const { data: inv, error: fetchErr } = await supabase
    .from('invitations')
    .select('id, owner_id, plan, extra_named_links, editing_locked')
    .eq('id', invitationId)
    .eq('owner_id', user.id)
    .single();

  if (fetchErr || !inv) return { error: 'Invitation not found or access denied' };
  if (inv.editing_locked) return { error: 'Editing window has closed for this invitation.' };

  // Count existing guests to enforce limit (base from plan + paid add-ons)
  const { count } = await supabase
    .from('guests')
    .select('*', { count: 'exact', head: true })
    .eq('invitation_id', invitationId);

  const planCfg = getPlanConfig(inv.plan as string | undefined);
  const totalLinksAllowed = planCfg.namedLinks + (inv.extra_named_links || 0);
  if ((count || 0) >= totalLinksAllowed) {
    return { error: `Named link limit reached (${totalLinksAllowed} included in ${planCfg.name} plan). Buy an add-on pack to add more.` };
  }

  const validated = GuestSchema.safeParse({ display_name: sanitize(displayName), max_party_size: maxPartySize });
  if (!validated.success) return { error: validated.error.errors[0]?.message };

  const guestSlug = `g-${crypto.randomBytes(5).toString('hex')}`;
  const cleanDisplayName = validated.data.display_name;
  const maxPartySizeVal = validated.data.max_party_size;

  const legacyFallbacks: Record<string, unknown> = {
    salutation_name: cleanDisplayName,
    name: cleanDisplayName,
    guest_code: guestSlug,
    personal_slug: guestSlug,
    max_attendees: maxPartySizeVal,
    delivery_status: 'pending',
    view_count: 0,
  };

  const insertPayload: Record<string, unknown> = {
    invitation_id: invitationId,
    slug: guestSlug,
    display_name: cleanDisplayName,
    salutation_name: cleanDisplayName,
    max_party_size: maxPartySizeVal,
  };

  let rawGuest: Record<string, any> | null = null;
  let guestErr: { message?: string; code?: string } | null = null;

  for (let attempt = 0; attempt < 10; attempt++) {
    const res = await supabase
      .from('guests')
      .insert(insertPayload)
      .select('*')
      .single();

    if (!res.error && res.data) {
      rawGuest = res.data as Record<string, any>;
      guestErr = null;
      break;
    }

    guestErr = res.error;
    const msg = res.error?.message || '';
    const code = res.error?.code || '';

    const missingCol =
      msg.match(/Could not find the '([^']+)' column/i)?.[1] ||
      msg.match(/column "([^"]+)" of relation "guests" does not exist/i)?.[1];
    if ((code === 'PGRST204' || missingCol) && missingCol && missingCol in insertPayload) {
      delete insertPayload[missingCol];
      continue;
    }

    const notNullCol = msg.match(
      /null value in column "([^"]+)" of relation "guests" violates not-null constraint/i
    )?.[1];
    if ((code === '23502' || notNullCol) && notNullCol && !(notNullCol in insertPayload)) {
      insertPayload[notNullCol] =
        notNullCol in legacyFallbacks ? legacyFallbacks[notNullCol] : cleanDisplayName;
      continue;
    }

    break;
  }

  if (guestErr || !rawGuest) {
    return { error: guestErr?.message || 'Failed to create guest' };
  }

  const guest = {
    id: rawGuest.id,
    slug: rawGuest.slug || rawGuest.personal_slug || rawGuest.guest_code || guestSlug,
    display_name: rawGuest.display_name || rawGuest.salutation_name || rawGuest.name || cleanDisplayName,
    max_party_size: rawGuest.max_party_size ?? rawGuest.max_attendees ?? maxPartySizeVal,
    delivery_status: rawGuest.delivery_status || 'pending',
    sent_at: rawGuest.sent_at || null,
    created_at: rawGuest.created_at,
  };

  revalidatePath(`/dashboard/invitations/${invitationId}/edit`);
  return { ok: true, guest };
}

/**
 * Mark a guest invitation link as sent/unsent on WhatsApp.
 */
export async function markGuestSent(guestId: string, invitationId: string, sent = true) {
  const { supabase, user } = await requireAuth();

  const { data: inv } = await supabase
    .from('invitations')
    .select('id')
    .eq('id', invitationId)
    .eq('owner_id', user.id)
    .single();

  if (!inv) return { error: 'Access denied' };

  const nextStatus = sent ? 'sent' : 'pending';
  const nextSentAt = sent ? new Date().toISOString() : null;
  const patch: Record<string, unknown> = {
    delivery_status: nextStatus,
    sent_at: nextSentAt,
  };

  let { error } = await supabase
    .from('guests')
    .update(patch)
    .eq('id', guestId)
    .eq('invitation_id', invitationId);

  if (error?.message?.includes('sent_at')) {
    delete patch.sent_at;
    const retry = await supabase
      .from('guests')
      .update(patch)
      .eq('id', guestId)
      .eq('invitation_id', invitationId);
    error = retry.error;
  }

  if (error) return { error: error.message };
  return { ok: true, delivery_status: nextStatus, sent_at: nextSentAt };
}

/**
 * Ensure the draft invitation has a random shareable phone-preview token.
 */
export async function ensureDraftPreviewToken(invitationId: string) {
  const { supabase, user } = await requireAuth();

  const { data: inv } = await supabase
    .from('invitations')
    .select('id, owner_id, draft_preview_token')
    .eq('id', invitationId)
    .eq('owner_id', user.id)
    .maybeSingle();

  if (!inv) return { error: 'Invitation not found' };
  if (inv.draft_preview_token) return { ok: true, token: inv.draft_preview_token };

  const token = crypto.randomBytes(16).toString('hex');
  const { error } = await supabase
    .from('invitations')
    .update({ draft_preview_token: token })
    .eq('id', invitationId)
    .eq('owner_id', user.id);

  if (error) return { error: error.message };
  return { ok: true, token };
}

/**
 * Delete a named guest link.
 */
export async function deleteGuest(guestId: string, invitationId: string) {
  const { supabase, user } = await requireAuth();

  // Verify ownership via invitation
  const { data: inv } = await supabase
    .from('invitations')
    .select('id')
    .eq('id', invitationId)
    .eq('owner_id', user.id)
    .single();

  if (!inv) return { error: 'Access denied' };

  const { error } = await supabase
    .from('guests')
    .delete()
    .eq('id', guestId)
    .eq('invitation_id', invitationId);

  if (error) return { error: error.message };

  revalidatePath(`/dashboard/invitations/${invitationId}/edit`);
  return { ok: true };
}
