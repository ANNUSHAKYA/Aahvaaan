import type { PublicInvitation } from '@/lib/invitations/public';
import { ART, SAMPLE_DATE, SAMPLE_EVENTS, SAMPLE_PHOTOS } from './content';

/** The invitation shown at /demo/gulbahaar. Everything in it is made up. */
export function buildGulbahaarDemo(): PublicInvitation & { is_demo: true } {
  return {
    id: 'demo-gulbahaar',
    slug: 'demo',
    status: 'published',
    bride_name: 'Ananya',
    groom_name: 'Kabir',
    wedding_date: SAMPLE_DATE,
    events: SAMPLE_EVENTS,
    venue_name: 'Gulbahaar Palace (sample)',
    venue_address: 'Lake Road, Udaipur, Rajasthan',
    maps_url: 'https://www.google.com/maps/search/?api=1&query=Lake+Pichola+Udaipur',
    photos: SAMPLE_PHOTOS,
    music_choice: 'gulbahaar',
    music_meta: { source: 'library', track_id: 'gulbahaar', title: 'Gulbahaar', audio_url: `${ART}/music.mp3` },
    family_note: '',
    hindi: {
      bride_name: 'अनन्या',
      groom_name: 'कबीर',
      shloka: '॥ श्री गणेशाय नमः ॥',
      venue_name: 'गुलबहार पैलेस (नमूना)',
    },
    published_at: null,
    guest: { id: 'demo-sharma-family', display_name: 'Sharma Family', slug: 'sharma-family-demo', max_party_size: 6 },
    template_slug: 'gulbahaar',
    mor_pankh_details: {
      brideFullName: 'Ananya Mehta',
      groomFullName: 'Kabir Sharma',
      brideParents: 'Mrs. Kavita & Mr. Vikram Mehta',
      groomParents: 'Mrs. Sunita & Mr. Rajesh Sharma',
      hashtag: '#AnanyaWedsKabir',
      hostedBy: 'the Mehta and Sharma families',
      rsvpDeadline: '31 January 2027',
    },
    is_sample: true,
    is_demo: true,
  };
}
