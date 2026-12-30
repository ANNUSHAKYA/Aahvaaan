import { createClient as createSupabaseClient } from '@supabase/supabase-js';
import { resolveTemplateSlug } from '@/lib/templates';
import { formatCeremonyDate } from '@/lib/dates';

function createPublicAnonClient() {
  const supabaseUrl =
    process.env.NEXT_PUBLIC_SUPABASE_URL ||
    'https://nvoynqxwkbtzdlgbjvfl.supabase.co';
  const supabaseAnonKey =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im52b3lucXh3a2J0emRsZ2JqdmZsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU0MzAzMzIsImV4cCI6MjExMTAwNjMzMn0.Y0zB8XKG8fC2_Pb1pdTNXi9-sbOxfcjVuZrmbw6T6VM';

  return createSupabaseClient(supabaseUrl, supabaseAnonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export interface PublicEvent {
  id?: string;
  name: string;
  name_hi?: string;
  date?: string;
  fullDate?: string;
  time?: string;
  venue?: string;
  maps_url?: string;
  mapUrl?: string;
  note?: string;
  attire?: string;
  icon?: string;
}

export interface PublicHindiContent {
  bride_name?: string;
  groom_name?: string;
  family_note?: string;
  shloka?: string;
  venue_name?: string;
}

export interface PublicGuest {
  id: string;
  display_name: string;
  slug: string;
  max_party_size: number;
}

export interface PublicInvitation {
  id: string;
  slug: string;
  status: 'published' | 'archived';
  bride_name: string;
  groom_name: string;
  wedding_date: string | null;
  events: PublicEvent[];
  venue_name: string;
  venue_address: string;
  maps_url: string;
  photos: string[];
  music_choice: string;
  music_meta: {
    source?: string;
    track_id?: string;
    title?: string;
    artist?: string | null;
    audio_url?: string;
    storage_path?: string | null;
    cover_url?: string | null;
  } | null;
  family_note: string;
  hindi?: PublicHindiContent | null;
  published_at: string | null;
  guest: PublicGuest | null;
  template_slug: string;
  mor_pankh_details?: Record<string, any> | null;
  is_sample?: boolean;
  is_demo?: boolean;
}

const SAMPLE_EVENTS: PublicEvent[] = [
  {
    name: 'Haldi',
    date: '2027-02-12',
    fullDate: formatCeremonyDate('2027-02-12'),
    time: '10:30 AM IST',
    venue: 'Courtyard Lawns, Rajmahal Gardens, Jaipur (sample)',
    maps_url: 'https://www.google.com/maps/search/?api=1&query=Jaipur+Rajasthan',
    note: 'A Splash of Love · Golden turmeric blessings & marigold rituals',
    attire: 'Marigold Yellow & Ivory Indian Wear',
    icon: '✨',
  },
  {
    name: 'Sangeet',
    date: '2027-02-13',
    fullDate: formatCeremonyDate('2027-02-13'),
    time: '7:00 PM IST',
    venue: 'Diwan-e-Khas Pavilion, Rajmahal Gardens, Jaipur (sample)',
    maps_url: 'https://www.google.com/maps/search/?api=1&query=Jaipur+Rajasthan',
    note: 'Music Brings Us Closer · Family performances & dholak beats',
    attire: 'Royal Jewel-Toned Indo-Western',
    icon: '🎶',
  },
  {
    name: 'Vivaah / Phere',
    date: '2027-02-14',
    fullDate: formatCeremonyDate('2027-02-14'),
    time: '4:30 PM IST (Baraat) · 7:15 PM (Phere)',
    venue: 'Suryavanshi Mandap, Rajmahal Gardens, Jaipur (sample)',
    maps_url: 'https://www.google.com/maps/search/?api=1&query=Jaipur+Rajasthan',
    note: 'Two Souls · Seven Promises · A Lifetime Together',
    attire: 'Traditional Heritage Attire',
    icon: '🔥',
  },
  {
    name: 'Reception',
    date: '2027-02-15',
    fullDate: formatCeremonyDate('2027-02-15'),
    time: '8:00 PM IST',
    venue: 'Royal Ballroom, Rajmahal Gardens, Jaipur (sample)',
    maps_url: 'https://www.google.com/maps/search/?api=1&query=Jaipur+Rajasthan',
    note: 'Good Food · Great Company · New Beginnings',
    attire: 'Regal Evening Formals & Silk Sarees',
    icon: '🥂',
  },
];

function buildSampleInvitation(slug: string, guestName?: string | null): PublicInvitation {
  return {
    id: 'sample-mor-pankh',
    slug,
    status: 'published',
    bride_name: 'Ananya',
    groom_name: 'Kabir',
    wedding_date: '2027-02-14',
    events: SAMPLE_EVENTS,
    venue_name: 'Rajmahal Gardens, Jaipur (sample)',
    venue_address: 'Bhawani Singh Road, Jaipur, Rajasthan 302005',
    maps_url: 'https://www.google.com/maps/search/?api=1&query=Jaipur+Rajasthan',
    photos: [],
    music_choice: 'shehnai-royal',
    music_meta: {
      source: 'library',
      track_id: 'shehnai-royal',
      title: 'Royal Shehnai & Sitar',
      artist: 'Aahvaaan Ensemble',
      audio_url: '/templates/mor-pankh/media/music.mp3',
    },
    family_note:
      'With the blessings of our families, we joyfully invite you to celebrate our union.',
    hindi: {
      bride_name: 'अनन्या',
      groom_name: 'कबीर',
      shloka: '॥ श्री गणेशाय नमः ॥',
      family_note:
        'बड़ों के आशीर्वाद और स्नेह के साथ, हम आपको हमारे शुभ विवाह में सपरिवार आमंत्रित करते हैं।',
      venue_name: 'राजमहल गार्डन्स, जयपुर (नमूना)',
    },
    published_at: null,
    guest: guestName
      ? {
          id: 'sample-guest',
          display_name: guestName,
          slug,
          max_party_size: 4,
        }
      : null,
    template_slug: 'mor-pankh',
    is_sample: true,
  };
}

async function signPrivatePhotos(photos: unknown): Promise<string[]> {
  if (!Array.isArray(photos)) return [];
  const rawList = photos.filter((p): p is string => typeof p === 'string' && p.trim().length > 0);
  if (rawList.length === 0) return [];

  const needsSigning = rawList.some((p) => !p.startsWith('http://') && !p.startsWith('https://') && !p.startsWith('/'));
  if (!needsSigning) return rawList;

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceKey) {
    return rawList.filter((p) => p.startsWith('http://') || p.startsWith('https://') || p.startsWith('/'));
  }

  const admin = createSupabaseClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const signed = await Promise.all(
    rawList.map(async (item) => {
      if (item.startsWith('http://') || item.startsWith('https://') || item.startsWith('/')) {
        return item;
      }
      const { data } = await admin.storage
        .from('invitation-photos')
        .createSignedUrl(item, 60 * 60); // 1 hour signed URL
      return data?.signedUrl || null;
    })
  );

  return signed.filter((u): u is string => Boolean(u));
}

function normalizeRpcPayload(raw: Record<string, any>): Omit<PublicInvitation, 'photos'> & { rawPhotos: unknown } {
  const couple = (raw.couple_names && typeof raw.couple_names === 'object') ? raw.couple_names : {};
  const bride = (typeof couple.bride === 'string' && couple.bride.trim()) ? couple.bride.trim() : 'Bride';
  const groom = (typeof couple.groom === 'string' && couple.groom.trim()) ? couple.groom.trim() : 'Groom';
  const events: PublicEvent[] = Array.isArray(raw.events) ? raw.events : [];
  const firstEventVenue = events[0]?.venue || '';

  return {
    id: String(raw.id),
    slug: String(raw.slug),
    status: raw.status === 'archived' ? 'archived' : 'published',
    bride_name: bride,
    groom_name: groom,
    wedding_date: raw.wedding_date ? String(raw.wedding_date) : null,
    events,
    venue_name: raw.venue_name || firstEventVenue || 'Wedding Venue',
    venue_address: raw.venue_address || firstEventVenue || '',
    maps_url: raw.maps_url || events[0]?.maps_url || '',
    rawPhotos: raw.photos,
    music_choice: raw.music_choice || 'shehnai-royal',
    music_meta: (raw.music_meta && typeof raw.music_meta === 'object') ? raw.music_meta : null,
    family_note: raw.family_note || '',
    hindi: (couple.hindi && typeof couple.hindi === 'object') ? couple.hindi : null,
    published_at: raw.published_at || null,
    guest: raw.guest || null,
    template_slug: resolveTemplateSlug(
      raw.template?.slug ||
        raw.template_id ||
        (raw.template?.name?.toLowerCase().includes('rajwada')
          ? 'rajwada-sandhya'
          : raw.template?.name?.toLowerCase().includes('gulbahaar')
            ? 'gulbahaar'
            : raw.template?.name?.toLowerCase().includes('lifafa')
              ? 'lifafa'
              : 'mor-pankh')
    ),
    mor_pankh_details: (couple.mor_pankh_details && typeof couple.mor_pankh_details === 'object') ? couple.mor_pankh_details : null,
  };
}

async function signPrivateMusic(meta: PublicInvitation['music_meta']): Promise<PublicInvitation['music_meta']> {
  if (!meta) return null;
  const path = meta.storage_path || (meta.audio_url && !meta.audio_url.startsWith('http') && !meta.audio_url.startsWith('/') ? meta.audio_url : null);
  if (!path) return meta;

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceKey) return meta;

  const admin = createSupabaseClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data } = await admin.storage
    .from('invitation-music')
    .createSignedUrl(path, 60 * 60);
  if (data?.signedUrl) {
    return { ...meta, audio_url: data.signedUrl };
  }
  return meta;
}

export async function fetchPublicInvitation(slug: string): Promise<PublicInvitation | null> {
  if (!slug) return null;

  const supabase = createPublicAnonClient();
  const { data, error } = await supabase.rpc('get_public_invitation', {
    p_slug: slug,
  });

  if (!error && data && typeof data === 'object') {
    const normalized = normalizeRpcPayload(data as Record<string, any>);
    const details = normalized.mor_pankh_details ? { ...normalized.mor_pankh_details } : null;
    const portraitInputs = details
      ? [details.groomPhoto || '', details.bridePhoto || '', details.venuePhoto || '']
      : [];
    const [photos, music_meta, signedPortraits] = await Promise.all([
      signPrivatePhotos(normalized.rawPhotos),
      signPrivateMusic(normalized.music_meta),
      portraitInputs.length > 0 ? signPrivatePhotos(portraitInputs) : Promise.resolve([]),
    ]);
    if (details) {
      if (details.groomPhoto && signedPortraits[0]) details.groomPhoto = signedPortraits[0];
      if (details.bridePhoto && signedPortraits[1]) details.bridePhoto = signedPortraits[1];
      if (details.venuePhoto && signedPortraits[2]) details.venuePhoto = signedPortraits[2];
    }
    return { ...normalized, photos, music_meta, mor_pankh_details: details };
  }

  // Fallback for built-in sample slugs
  if (slug === 'sample' || slug === 'ananya-kabir') {
    return buildSampleInvitation(slug);
  }

  return null;
}

export async function fetchPublicGuestInvitation(guestSlug: string): Promise<PublicInvitation | null> {
  if (!guestSlug) return null;

  const supabase = createPublicAnonClient();
  const { data, error } = await supabase.rpc('get_public_guest', {
    p_guest_slug: guestSlug,
  });

  if (!error && data && typeof data === 'object') {
    const normalized = normalizeRpcPayload(data as Record<string, any>);
    const details = normalized.mor_pankh_details ? { ...normalized.mor_pankh_details } : null;
    const portraitInputs = details
      ? [details.groomPhoto || '', details.bridePhoto || '', details.venuePhoto || '']
      : [];
    const [photos, music_meta, signedPortraits] = await Promise.all([
      signPrivatePhotos(normalized.rawPhotos),
      signPrivateMusic(normalized.music_meta),
      portraitInputs.length > 0 ? signPrivatePhotos(portraitInputs) : Promise.resolve([]),
    ]);
    if (details) {
      if (details.groomPhoto && signedPortraits[0]) details.groomPhoto = signedPortraits[0];
      if (details.bridePhoto && signedPortraits[1]) details.bridePhoto = signedPortraits[1];
      if (details.venuePhoto && signedPortraits[2]) details.venuePhoto = signedPortraits[2];
    }
    return { ...normalized, photos, music_meta, mor_pankh_details: details };
  }

  // Fallback for built-in sample named slugs
  if (guestSlug === 'sharma-family-sample' || guestSlug === 'sharma-family') {
    return buildSampleInvitation('sample', 'Sharma Family');
  }

  return null;
}
