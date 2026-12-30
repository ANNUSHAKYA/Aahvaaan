import type { PublicInvitation } from '@/lib/invitations/public';

export type Side = 'bride' | 'groom' | 'both';

export interface Reply {
  name: string;
  side: Side | null;
  attending: boolean;
  party: number;
  events: string[];
  note: string;
}

export interface Blessing {
  name: string;
  words: string;
}

/** The replies table keeps 300 characters of message. Side, note and blessing share them. */
export const NOTE_MAX = 90;
export const BLESSING_MAX = 150;

const SIDES: Record<Side, string> = { bride: "Bride's side", groom: "Groom's side", both: 'Both sides' };

/** A blessing can come from someone else than the person who replies. */
function blessingFor(reply: Reply, blessing: Blessing): string {
  const from = blessing.name === reply.name ? '' : ` (${blessing.name.slice(0, 28)})`;
  return `Blessing${from}: ${blessing.words.trim().slice(0, BLESSING_MAX)}`;
}

function messageFor(reply: Reply, blessing: Blessing | null): string | null {
  const parts = [
    reply.side ? SIDES[reply.side] : '',
    reply.note.trim().slice(0, NOTE_MAX),
    blessing ? blessingFor(reply, blessing) : '',
  ].filter(Boolean);
  return parts.join(' | ').slice(0, 300) || null;
}

/** Saves a reply, with the guest's blessing inside it, in the host's list of replies. */
export async function saveReply(
  invitation: PublicInvitation,
  reply: Reply,
  blessing: Blessing | null,
  website = '',
): Promise<{ ok: boolean; error: string; update: boolean }> {
  const { guest } = invitation;
  try {
    const res = await fetch('/api/rsvp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        invitation_slug: invitation.slug,
        guest_slug: guest?.slug || null,
        name: guest ? guest.display_name : reply.name,
        attending: reply.attending,
        party_size: reply.attending ? reply.party : 1,
        events_attending: reply.attending ? reply.events : [],
        meal_preference: null,
        message: messageFor(reply, blessing),
        website,
      }),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok || json.error) return { ok: false, error: json.error || '', update: false };
    return { ok: true, error: '', update: Boolean(json.is_update) };
  } catch {
    return { ok: false, error: '', update: false };
  }
}
