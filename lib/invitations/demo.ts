import { buildGulbahaarDemo } from '@/src/components/invitation/templates/gulbahaar/demo';
import { buildLifafaDemo } from '@/src/components/invitation/templates/lifafa/demo';
import type { PublicInvitation } from './public';
import { resolveTemplateSlug } from '@/lib/templates';
import { formatCeremonyDate } from '@/lib/dates';
import { SAMPLE_PHOTOS } from '@/src/components/invitation/templates/mor-pankh-palace/content';

export const DEMO_GALLERY_IMAGES = [
  '/hero-couple.webp',
  '/invitation-frame.webp',
  '/templates/mor-pankh/palace/cover-landscape.webp',
  '/templates/mor-pankh/palace/cer-vivaah.webp',
  '/templates/gulbahaar/samples/ph1.webp',
  '/templates/gulbahaar/samples/ph2.webp',
];

export function buildDemoInvitation(
  templateSlug?: string | null,
  options?: { openLink?: boolean; slug?: string; guestName?: string }
): PublicInvitation & { is_demo: true } {
  const canonicalSlug = resolveTemplateSlug(templateSlug);
  if (canonicalSlug === 'gulbahaar' || canonicalSlug === 'lifafa') {
    const base = canonicalSlug === 'lifafa' ? buildLifafaDemo() : buildGulbahaarDemo();
    return options?.openLink
      ? { ...base, slug: options.slug || base.slug, guest: null }
      : options?.slug
        ? { ...base, slug: options.slug }
        : base;
  }

  const resolvedGuest = options?.openLink
    ? null
    : {
        id: 'demo-sharma-family',
        display_name: options?.guestName || 'Sharma Family',
        slug: options?.slug || 'sharma-family-demo',
        max_party_size: 6,
      };

  return {
    id: `demo-${canonicalSlug}`,
    slug: options?.slug || 'demo',
    status: 'published',
    bride_name: 'Ananya',
    groom_name: 'Kabir',
    wedding_date: '2027-02-14',
    events: [
      {
        id: 'demo-haldi',
        name: 'Haldi',
        name_hi: 'हल्दी समारोह',
        date: '2027-02-12',
        fullDate: formatCeremonyDate('2027-02-12'),
        time: '10:30 AM IST',
        venue: 'Courtyard Lawns, Rajmahal Gardens, Jaipur (sample)',
        maps_url: 'https://www.google.com/maps/search/?api=1&query=Jaipur+Rajasthan',
        note: 'A Splash of Love · Golden turmeric blessings & flower showers',
        attire: 'Marigold Yellow & Ivory',
        icon: '✨',
      },
      {
        id: 'demo-sangeet',
        name: 'Sangeet',
        name_hi: 'संगीत संध्या',
        date: '2027-02-13',
        fullDate: formatCeremonyDate('2027-02-13'),
        time: '7:00 PM IST',
        venue: 'Diwan Pavilion, Rajmahal Gardens, Jaipur (sample)',
        maps_url: 'https://www.google.com/maps/search/?api=1&query=Jaipur+Rajasthan',
        note: 'Music Brings Us Closer · Family dances & shehnai melodies',
        attire: 'Jewel-Toned Indo-Western',
        icon: '🎶',
      },
      {
        id: 'demo-vivaah',
        name: 'Vivaah / Phere',
        name_hi: 'शुभ विवाह एवं फेरे',
        date: '2027-02-14',
        fullDate: formatCeremonyDate('2027-02-14'),
        time: '4:30 PM (Baraat) · 7:15 PM (Phere)',
        venue: 'Surya Mandap, Rajmahal Gardens, Jaipur (sample)',
        maps_url: 'https://www.google.com/maps/search/?api=1&query=Jaipur+Rajasthan',
        note: 'Two Souls · Seven Promises · A Lifetime Together',
        attire: 'Traditional Royal Heritage Attire',
        icon: '🔥',
      },
    ],
    venue_name: 'Rajmahal Gardens, Jaipur (sample)',
    venue_address: 'Bhawani Singh Road, Jaipur, Rajasthan 302005 (sample)',
    maps_url: 'https://www.google.com/maps/search/?api=1&query=Jaipur+Rajasthan',
    photos: canonicalSlug === 'mor-pankh' ? SAMPLE_PHOTOS : DEMO_GALLERY_IMAGES,
    music_choice: 'shehnai-royal',
    music_meta: {
      source: 'library',
      track_id: 'shehnai-royal',
      title: 'Royal Shehnai & Sitar',
      artist: 'Aahvaaan Ensemble',
      audio_url: '/templates/mor-pankh/media/music.mp3',
    },
    family_note:
      'With joyous hearts and the blessings of our elders, we invite you to celebrate the wedding of Ananya & Kabir.',
    hindi: {
      bride_name: 'अनन्या',
      groom_name: 'कबीर',
      shloka: '॥ वक्रतुण्ड महाकाय सूर्यकोटि समप्रभ ॥',
      family_note:
        'बड़ों के आशीर्वाद और स्नेहपूर्ण हृदयों के साथ, हम आपको अनन्या और कबीर के शुभ विवाह समारोह में सपरिवार सादर आमंत्रित करते हैं।',
      venue_name: 'राजमहल गार्डन्स, जयपुर (नमूना)',
    },
    published_at: null,
    guest: resolvedGuest,
    template_slug: canonicalSlug,
    mor_pankh_details: {
      groomFullName: 'Chi. Kabir Sharma',
      brideFullName: 'Sau. Ka. Ananya Mehta',
      groomParents: 'Mrs. Sunita & Mr. Rajesh Sharma',
      brideParents: 'Mrs. Kavita & Mr. Vikram Mehta',
      hashtag: '#AnanyaWedsKabir',
      instagram: '@ananyawedskabir',
      contactNumber: '+91 98290 00108',
      hostedBy: 'Sharma & Mehta families',
      rsvpDeadline: '31 January 2027',
    },
    is_sample: true,
    is_demo: true,
  };
}
