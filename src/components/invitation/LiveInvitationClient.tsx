'use client';

import { useEffect, useMemo } from 'react';
import MorPankhInvitation from '@/src/components/invitation/templates/MorPankhInvitation';
import ShahiRajwadaTemplate from '@/src/components/templates/shahi-rajwada/ShahiRajwadaTemplate';
import GulbahaarInvitation from '@/src/components/invitation/templates/gulbahaar/GulbahaarInvitation';
import LifafaInvitation from '@/src/components/invitation/templates/lifafa/LifafaInvitation';
import InvitationMotionShell from '@/src/components/invitation/shared/InvitationMotionShell';
import GuestRsvpForm from '@/src/components/invitation/GuestRsvpForm';
import supabase, { isSupabaseConfigured } from '@/src/lib/supabase';
import type { PublicInvitation } from '@/lib/invitations/public';
import { getTemplateTheme, resolveTemplateSlug } from '@/lib/templates';

function formatWeddingDate(dateStr?: string | null): string {
  if (!dateStr) return '27 February 2027';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return String(dateStr);
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function detectDevice(): 'mobile' | 'desktop' {
  if (typeof navigator === 'undefined') return 'desktop';
  const ua = navigator.userAgent || '';
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(ua)
    ? 'mobile'
    : 'desktop';
}

export default function LiveInvitationClient({
  invitation,
}: {
  invitation: PublicInvitation;
}) {
  useEffect(() => {
    if (!invitation?.slug || invitation.is_sample || !isSupabaseConfigured) return;

    const storageKey = `aahvaaan_viewed_${invitation.slug}_${invitation.guest?.slug || 'open'}`;
    try {
      if (sessionStorage.getItem(storageKey)) return;
      sessionStorage.setItem(storageKey, '1');
    } catch {
      // sessionStorage may be unavailable in restricted contexts; proceed once
    }

    const device = detectDevice();
    supabase
      .rpc('track_view', {
        p_invitation_slug: invitation.slug,
        p_device: device,
        p_guest_slug: invitation.guest?.slug || null,
      })
      .then(
        () => {},
        () => {}
      );
  }, [invitation.slug, invitation.guest?.slug, invitation.is_sample]);

  const content = useMemo(() => {
    const formattedDate = formatWeddingDate(invitation.wedding_date);
    return {
      id: invitation.id,
      slug: invitation.slug,
      brideName: invitation.bride_name,
      groomName: invitation.groom_name,
      weddingDate: invitation.wedding_date || '2026-12-14',
      hasWeddingDate: Boolean(invitation.wedding_date),
      weddingDateDisplay: formattedDate,
      familyNote: invitation.family_note || '',
      hindi: invitation.hindi || null,
      venue: invitation.venue_name,
      address: invitation.venue_address,
      maps_url: invitation.maps_url,
      mapUrl: invitation.maps_url,
      events: invitation.events?.length > 0 ? invitation.events : undefined,
      gallery: invitation.photos?.length > 0 ? invitation.photos : undefined,
      musicChoice: invitation.music_choice || undefined,
      audioTrack: invitation.music_meta?.audio_url || undefined,
      musicTitle: invitation.music_meta?.title || undefined,
      musicMeta: invitation.music_meta || undefined,
      guestName: invitation.guest?.display_name || undefined,
      morPankhDetails: invitation.mor_pankh_details || undefined,
    };
  }, [invitation]);

  // Gulbahaar and Lifafa hide the date when the host has not set one, so they get no stand-in.
  const contentAsGiven = useMemo(
    () => ({ ...content, weddingDate: invitation.wedding_date }),
    [content, invitation.wedding_date]
  );

  const canonicalSlug = resolveTemplateSlug(invitation.template_slug);
  const theme = getTemplateTheme(canonicalSlug);
  const summary = {
    coupleName: `${invitation.bride_name} & ${invitation.groom_name}`,
    dateLabel: invitation.wedding_date ? formatWeddingDate(invitation.wedding_date) : undefined,
    venueLabel: invitation.venue_name || invitation.venue_address || undefined,
    eventsCount: Array.isArray(invitation.events) ? invitation.events.length : 0,
    mapsUrl: invitation.maps_url || undefined,
  };

  if (canonicalSlug === 'gulbahaar') {
    return (
      <InvitationMotionShell theme={theme} isPreview={false} showLangToggle={true} summary={summary}>
        <GulbahaarInvitation content={contentAsGiven} invitation={invitation} />
      </InvitationMotionShell>
    );
  }

  if (canonicalSlug === 'lifafa') {
    return (
      <InvitationMotionShell theme={theme} isPreview={false} showLangToggle={true} summary={summary}>
        <LifafaInvitation content={contentAsGiven} invitation={invitation} />
      </InvitationMotionShell>
    );
  }

  if (canonicalSlug === 'rajwada-sandhya') {
    return (
      <InvitationMotionShell theme={theme} isPreview={false} showLangToggle={true} summary={summary}>
        <ShahiRajwadaTemplate
          theme={theme}
          content={content}
          guestName={invitation.guest?.display_name}
          rsvpComponent={<GuestRsvpForm invitation={invitation} />}
          isPreview={Boolean(invitation.is_sample)}
        />
      </InvitationMotionShell>
    );
  }

  return (
    <InvitationMotionShell theme={theme} isPreview={false} showLangToggle={true} summary={summary}>
      <MorPankhInvitation
        template={theme}
        content={content}
        guestName={invitation.guest?.display_name}
        rsvpComponent={
          <GuestRsvpForm
            invitation={invitation}
            variant="mor-pankh"
            rsvpDeadline={invitation.mor_pankh_details?.rsvpDeadline}
          />
        }
        isPreview={Boolean(invitation.is_sample)}
      />
    </InvitationMotionShell>
  );
}
