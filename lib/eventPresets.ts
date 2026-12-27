export type TraditionPresetKey = 'hindu' | 'sikh' | 'muslim' | 'christian' | 'custom';

export interface PresetCeremony {
  id: string;
  name: string;
  name_hi: string;
  offsetDays: number;
  time: string;
  dressCode: string;
  tagline: string;
}

export const EVENT_PRESETS: Record<
  TraditionPresetKey,
  { label: string; badge: string; ceremonies: PresetCeremony[] }
> = {
  hindu: {
    label: 'Hindu Wedding',
    badge: '4 ceremonies',
    ceremonies: [
      {
        id: 'preset-haldi',
        name: 'Haldi',
        name_hi: 'हल्दी समारोह',
        offsetDays: -2,
        time: '10:30',
        dressCode: 'Marigold Yellow & Ivory',
        tagline: 'Morning turmeric blessings and flower petals',
      },
      {
        id: 'preset-sangeet',
        name: 'Mehendi & Sangeet',
        name_hi: 'मेहंदी व संगीत',
        offsetDays: -1,
        time: '19:00',
        dressCode: 'Jewel Tones & Festive Indo-Western',
        tagline: 'Music, dance, and evening celebration',
      },
      {
        id: 'preset-vivaah',
        name: 'Baraat & Vivaah',
        name_hi: 'बारात व शुभ विवाह',
        offsetDays: 0,
        time: '18:30',
        dressCode: 'Traditional Silk, Sherwani & Lehenga',
        tagline: 'Sacred vows around the ceremonial fire',
      },
      {
        id: 'preset-reception',
        name: 'Reception',
        name_hi: 'स्वागत समारोह',
        offsetDays: 1,
        time: '20:00',
        dressCode: 'Evening Formals & Festive Glamour',
        tagline: 'Blessings, dinner, and toasts',
      },
    ],
  },
  sikh: {
    label: 'Sikh Anand Karaj',
    badge: '4 ceremonies',
    ceremonies: [
      {
        id: 'preset-mehendi',
        name: 'Mehendi & Ladies Sangeet',
        name_hi: 'मेहंदी व संगीत',
        offsetDays: -2,
        time: '17:00',
        dressCode: 'Vibrant Greens, Pink & Gold',
        tagline: 'Dholki evening, henna, and songs',
      },
      {
        id: 'preset-jaago',
        name: 'Chooda & Jaago Night',
        name_hi: 'चूड़ा व जागो',
        offsetDays: -1,
        time: '20:00',
        dressCode: 'Phulkari, Mustard & Festive Suits',
        tagline: 'Lit pots, folk songs, and midnight dances',
      },
      {
        id: 'preset-anand-karaj',
        name: 'Anand Karaj',
        name_hi: 'आनंद कारज',
        offsetDays: 0,
        time: '10:00',
        dressCode: 'Modest Pastel Traditional with Headscarf',
        tagline: 'Four sacred Laavan around Guru Granth Sahib Ji',
      },
      {
        id: 'preset-reception-sikh',
        name: 'Wedding Reception',
        name_hi: 'प्रीतिभोज',
        offsetDays: 0,
        time: '20:00',
        dressCode: 'Royal Evening Attire',
        tagline: 'Dinner and blessings with family & friends',
      },
    ],
  },
  muslim: {
    label: 'Muslim Nikah',
    badge: '3 ceremonies',
    ceremonies: [
      {
        id: 'preset-mehendi-muslim',
        name: 'Mehendi & Dholki',
        name_hi: 'मेहंदी व ढोलकी',
        offsetDays: -1,
        time: '18:30',
        dressCode: 'Emerald Green & Antique Gold',
        tagline: 'An evening of henna art, music, and sweets',
      },
      {
        id: 'preset-nikah',
        name: 'Nikah',
        name_hi: 'निकाह',
        offsetDays: 0,
        time: '16:30',
        dressCode: 'Ivory, Gold & Traditional Sherwani',
        tagline: 'Sacred vows and blessings of Qubool Hai',
      },
      {
        id: 'preset-walima',
        name: 'Walima Banquet',
        name_hi: 'वलीमा दावत',
        offsetDays: 1,
        time: '19:30',
        dressCode: 'Evening Silks & Classic Formals',
        tagline: 'Joyous reception dinner hosted by the groom’s family',
      },
    ],
  },
  christian: {
    label: 'Christian Wedding',
    badge: '3 ceremonies',
    ceremonies: [
      {
        id: 'preset-roce',
        name: 'Roce & Sangeet Welcome',
        name_hi: 'प्रीति स्वागत',
        offsetDays: -1,
        time: '18:30',
        dressCode: 'Floral Pastels & Cocktails',
        tagline: 'Evening toast and family dinner',
      },
      {
        id: 'preset-nuptials',
        name: 'Church Nuptials & Vows',
        name_hi: 'चर्च विवाह समारोह',
        offsetDays: 0,
        time: '15:30',
        dressCode: 'Formal Suites & Gowns',
        tagline: 'Walking down the aisle and exchanging rings',
      },
      {
        id: 'preset-reception-chr',
        name: 'Dinner & Dance Reception',
        name_hi: 'डिनर और स्वागत',
        offsetDays: 0,
        time: '19:30',
        dressCode: 'Black Tie / Evening Elegance',
        tagline: 'Cake cutting, first dance, and celebration dinner',
      },
    ],
  },
  custom: {
    label: 'Custom Blank Event',
    badge: '1 blank row',
    ceremonies: [
      {
        id: 'preset-custom',
        name: 'Wedding Celebration',
        name_hi: 'शुभ विवाह समारोह',
        offsetDays: 0,
        time: '18:00',
        dressCode: '',
        tagline: '',
      },
    ],
  },
};

function addDaysIso(baseDate: string, delta: number): string {
  if (!baseDate) return '';
  const parsed = new Date(`${baseDate}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return '';
  parsed.setUTCDate(parsed.getUTCDate() + delta);
  return parsed.toISOString().slice(0, 10);
}

export function buildPresetEvents(
  presetKey: TraditionPresetKey,
  weddingDate?: string,
  venueName?: string,
  mapsUrl?: string
) {
  const preset = EVENT_PRESETS[presetKey] || EVENT_PRESETS.custom;
  return preset.ceremonies.map((c, idx) => ({
    id: `${presetKey}-${idx}-${Date.now()}`,
    name: c.name,
    name_hi: c.name_hi,
    date: weddingDate ? addDaysIso(weddingDate, c.offsetDays) : '',
    time: c.time,
    venue: venueName || '',
    maps_url: mapsUrl || '',
    dressCode: c.dressCode,
    description: c.tagline,
  }));
}
