import type { PublicInvitation } from '@/lib/invitations/public';
import { ART, SAMPLE_DATE, SAMPLE_DETAILS, SAMPLE_EVENTS, SAMPLE_MAPS, SAMPLE_VENUE } from './content';

/** The invitation shown at /demo/lifafa. Everything in it is made up. */
export function buildLifafaDemo(): PublicInvitation & { is_demo: true } {
  return {
    id: 'demo-lifafa',
    slug: 'demo',
    status: 'published',
    bride_name: 'Naina',
    groom_name: 'Veer',
    wedding_date: SAMPLE_DATE,
    events: SAMPLE_EVENTS,
    venue_name: SAMPLE_VENUE.name,
    venue_address: SAMPLE_VENUE.address,
    maps_url: SAMPLE_MAPS,
    photos: [],
    music_choice: 'lifafa',
    music_meta: {
      source: 'library',
      track_id: 'lifafa',
      title: 'Indian Wedding',
      artist: 'APALONBeats',
      audio_url: `${ART}/music.mp3`,
    },
    family_note: '',
    hindi: { bride_name: 'नैना', groom_name: 'वीर', shloka: '॥ श्री गणेशाय नमः ॥', venue_name: SAMPLE_VENUE.nameHi },
    published_at: null,
    guest: { id: 'demo-sharma-family', display_name: 'Sharma Family', slug: 'sharma-family-demo', max_party_size: 6 },
    template_slug: 'lifafa',
    mor_pankh_details: { ...SAMPLE_DETAILS, contactNumber: '+91 98290 00108', rsvpDeadline: '31 December 2027' },
    is_sample: true,
    is_demo: true,
  };
}
