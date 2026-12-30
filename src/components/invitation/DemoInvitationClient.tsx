'use client';

import React, { useEffect, useMemo } from 'react';
import Link from 'next/link';
import { Sparkles, ArrowRight } from 'lucide-react';
import MorPankhInvitation from '@/src/components/invitation/templates/MorPankhInvitation';
import ShahiRajwadaTemplate from '@/src/components/templates/shahi-rajwada/ShahiRajwadaTemplate';
import GulbahaarInvitation from '@/src/components/invitation/templates/gulbahaar/GulbahaarInvitation';
import LifafaInvitation from '@/src/components/invitation/templates/lifafa/LifafaInvitation';
import InvitationMotionShell from '@/src/components/invitation/shared/InvitationMotionShell';
import GuestRsvpForm from '@/src/components/invitation/GuestRsvpForm';
import type { PublicInvitation } from '@/lib/invitations/public';
import { getTemplateTheme } from '@/lib/templates';
import { formatDateLong } from '@/lib/dates';
import { rememberSelectedTemplate, trackEvent } from '@/lib/analytics/track';

export default function DemoInvitationClient({
  invitation,
  bannerLabel = 'Live Demo',
}: {
  invitation: PublicInvitation;
  bannerLabel?: string;
}) {
  const theme = getTemplateTheme(invitation.template_slug);
  const isRajwada = theme.id === 'rajwada-sandhya';
  const isGulbahaar = theme.id === 'gulbahaar';
  const isLifafa = theme.id === 'lifafa';

  useEffect(() => {
    rememberSelectedTemplate(theme.id);
    trackEvent('demo_opened', { template: theme.id });
  }, [theme.id]);

  const content = useMemo(() => {
    return {
      id: invitation.id,
      slug: undefined, // Demo uses client .ics download so zero DB queries are required
      brideName: invitation.bride_name,
      groomName: invitation.groom_name,
      weddingDate: invitation.wedding_date || '2027-02-14',
      weddingDateDisplay: formatDateLong(invitation.wedding_date || '2027-02-14'),
      familyNote: invitation.family_note || '',
      hindi: invitation.hindi || null,
      venue: invitation.venue_name,
      address: invitation.venue_address,
      maps_url: invitation.maps_url,
      mapUrl: invitation.maps_url,
      events: invitation.events,
      gallery: invitation.photos,
      musicChoice: invitation.music_choice,
      audioTrack: invitation.music_meta?.audio_url,
      musicTitle: invitation.music_meta?.title,
      musicMeta: invitation.music_meta,
      guestName: invitation.guest?.display_name || undefined,
      morPankhDetails: invitation.mor_pankh_details || {},
    };
  }, [invitation]);

  const greetingDisplay = invitation.guest?.display_name
    ? `Namaste, ${invitation.guest.display_name}`
    : undefined;

  const summary = {
    coupleName: `${invitation.bride_name} & ${invitation.groom_name}`,
    dateLabel: formatDateLong(invitation.wedding_date || '2027-02-14'),
    venueLabel: invitation.venue_name || invitation.venue_address,
    eventsCount: Array.isArray(invitation.events) ? invitation.events.length : 0,
    mapsUrl: invitation.maps_url || undefined,
  };

  return (
    <InvitationMotionShell theme={theme} isPreview={false} showLangToggle={true} isDemoBanner={true} summary={summary}>
      {/* Top Floating Demo Banner + Switcher */}
      <div className="fixed top-3.5 left-3.5 z-50 flex flex-wrap items-center gap-2">
        <div
          className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-semibold tracking-wider text-[#FAF7F2] shadow-lg backdrop-blur-md"
          style={{
            backgroundColor: `${theme.colors.textDark}E8`,
            borderColor: `${theme.colors.accent}88`,
          }}
        >
          <Sparkles size={12} style={{ color: theme.colors.accent }} />
          <span>{bannerLabel}</span>
          <span className="text-white/40 hidden sm:inline">·</span>
          <Link
            href={isRajwada ? '/demo/mor-pankh' : '/demo/rajwada-sandhya'}
            className="hidden sm:inline underline underline-offset-2 hover:text-[#F4E7C8]"
          >
            Try {isRajwada ? 'Mor Pankh' : 'Rajwada Sandhya'}
          </Link>
        </div>
      </div>

      {isGulbahaar ? (
        <GulbahaarInvitation content={content} isDemo />
      ) : isLifafa ? (
        <LifafaInvitation content={content} isDemo />
      ) : isRajwada ? (
        <ShahiRajwadaTemplate
          theme={theme}
          content={content}
          guestName={greetingDisplay}
          rsvpComponent={<GuestRsvpForm invitation={invitation} demoMode />}
          isPreview={false}
        />
      ) : (
        <MorPankhInvitation
          template={theme}
          content={content}
          guestName={greetingDisplay}
          rsvpComponent={
            <GuestRsvpForm
              invitation={invitation}
              variant="mor-pankh"
              rsvpDeadline={invitation.mor_pankh_details?.rsvpDeadline}
              demoMode
            />
          }
          isPreview={false}
        />
      )}

      {/* Floating "Make this invitation yours" CTA -> Pricing section */}
      <div className="fixed bottom-16 right-4 z-40">
        <Link
          href="/#pricing"
          className="inline-flex min-h-10 items-center gap-2 rounded-full border border-[#F5E5BC]/80 bg-gradient-to-r from-[#512D38] via-[#6B3D4A] to-[#8C3A50] px-4 sm:px-5 py-2 text-xs font-semibold text-[#FAF7F2] shadow-[0_14px_34px_rgba(0,0,0,0.45)] transition hover:brightness-110 active:scale-95 whitespace-nowrap"
        >
          <span>Make this invitation yours</span>
          <ArrowRight size={14} className="text-[#E3D3AE]" />
        </Link>
      </div>
    </InvitationMotionShell>
  );
}
