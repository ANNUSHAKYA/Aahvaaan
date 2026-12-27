const WEEKDAYS_EN = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
] as const;

const MONTHS_EN = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

const MONTHS_SHORT = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'] as const;

export interface ParsedCalendarDate {
  year: number;
  month: number; // 1-12
  day: number; // 1-31
  weekdayIndex: number; // 0 (Sunday) - 6 (Saturday)
}

/**
 * Parses an ISO date string (YYYY-MM-DD...) or readable date ("14 February 2027")
 * without local timezone drift, computing the exact calendar weekday in UTC.
 */
export function parseCalendarDate(value?: string | null): ParsedCalendarDate | null {
  if (!value || typeof value !== 'string') return null;
  const trimmed = value.trim();

  let year = 0;
  let month = 0;
  let day = 0;

  const iso = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (iso) {
    year = Number(iso[1]);
    month = Number(iso[2]);
    day = Number(iso[3]);
  } else {
    const words = trimmed.match(/(\d{1,2})(?:st|nd|rd|th)?\s+([A-Za-z]{3,})\.?,?\s+(\d{4})/);
    if (words) {
      day = Number(words[1]);
      month = MONTHS_EN.findIndex((m) => m.toLowerCase().startsWith(words[2].slice(0, 3).toLowerCase())) + 1;
      year = Number(words[3]);
    }
  }

  if (!year || month < 1 || month > 12 || day < 1 || day > 31) return null;
  const utc = new Date(Date.UTC(year, month - 1, day));
  if (
    utc.getUTCFullYear() !== year ||
    utc.getUTCMonth() + 1 !== month ||
    utc.getUTCDate() !== day
  ) {
    return null;
  }

  return {
    year,
    month,
    day,
    weekdayIndex: utc.getUTCDay(),
  };
}

/**
 * Formats a date string into "Friday, 12 February 2027" with an accurate calendar weekday.
 * Falls back to the trimmed input if the string is free-form non-date text.
 */
export function formatCeremonyDate(value?: string | null): string {
  const parts = parseCalendarDate(value);
  if (!parts) return (value || '').trim();
  return `${WEEKDAYS_EN[parts.weekdayIndex]}, ${parts.day} ${MONTHS_EN[parts.month - 1]} ${parts.year}`;
}

/**
 * Formats a date string into "14 February 2027".
 */
export function formatDateLong(value?: string | null): string {
  const parts = parseCalendarDate(value);
  if (!parts) return (value || '').trim();
  return `${parts.day} ${MONTHS_EN[parts.month - 1]} ${parts.year}`;
}

/**
 * Extracts padded day, uppercase 3-letter month, and 4-digit year for date reveal slots.
 */
export function getDateSlotParts(value?: string | null): { day: string; month: string; year: string } | null {
  const parts = parseCalendarDate(value);
  if (!parts) return null;
  return {
    day: String(parts.day).padStart(2, '0'),
    month: MONTHS_SHORT[parts.month - 1],
    year: String(parts.year),
  };
}
