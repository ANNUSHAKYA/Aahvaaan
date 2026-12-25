import type { Breadcrumb, ErrorEvent, EventHint } from '@sentry/nextjs';

const SENSITIVE_HEADER_KEYS = new Set([
  'authorization',
  'cookie',
  'set-cookie',
  'x-forwarded-for',
  'x-real-ip',
  'x-vercel-forwarded-for',
  'cf-connecting-ip',
  'x-api-key',
  'x-razorpay-signature',
]);

const SENSITIVE_DATA_KEYS = new Set([
  'password',
  'confirm_password',
  'confirmpassword',
  'token',
  'access_token',
  'refresh_token',
  'secret',
  'razorpay_signature',
  'phone',
  'whatsapp',
  'email',
]);

const EMAIL_RE = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi;
const PHONE_RE = /(?<!\d)(?:\+?91[-.\s]?)?[6-9]\d{9}(?!\d)/g;

export function redactPiiString(value: string): string {
  return value.replace(EMAIL_RE, '[redacted-email]').replace(PHONE_RE, '[redacted-phone]');
}

function scrubUnknown(input: unknown, depth = 0): unknown {
  if (depth > 4 || input == null) return input;
  if (typeof input === 'string') return redactPiiString(input);
  if (Array.isArray(input)) return input.map((item) => scrubUnknown(item, depth + 1));
  if (typeof input === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(input as Record<string, unknown>)) {
      if (SENSITIVE_DATA_KEYS.has(k.toLowerCase())) {
        out[k] = '[redacted]';
      } else {
        out[k] = scrubUnknown(v, depth + 1);
      }
    }
    return out;
  }
  return input;
}

export function scrubSentryEvent(event: ErrorEvent, _hint?: EventHint): ErrorEvent {
  if (event.user) {
    event.user = {
      ...(event.user.id ? { id: event.user.id } : {}),
    };
  }

  if (event.request) {
    delete event.request.cookies;
    if (event.request.headers) {
      const cleanedHeaders: Record<string, string> = {};
      for (const [k, v] of Object.entries(event.request.headers)) {
        if (SENSITIVE_HEADER_KEYS.has(k.toLowerCase())) continue;
        cleanedHeaders[k] = typeof v === 'string' ? redactPiiString(v) : String(v);
      }
      event.request.headers = cleanedHeaders;
    }
    if (event.request.data !== undefined) {
      event.request.data = scrubUnknown(event.request.data);
    }
    if (typeof event.request.url === 'string') {
      event.request.url = redactPiiString(event.request.url);
    }
  }

  if (event.message) {
    event.message = redactPiiString(event.message);
  }

  if (event.exception?.values) {
    event.exception.values = event.exception.values.map((ex) => ({
      ...ex,
      value: typeof ex.value === 'string' ? redactPiiString(ex.value) : ex.value,
    }));
  }

  if (event.extra) {
    event.extra = scrubUnknown(event.extra) as Record<string, unknown>;
  }

  if (event.breadcrumbs) {
    event.breadcrumbs = event.breadcrumbs.map((b) => scrubSentryBreadcrumb(b));
  }

  return event;
}

export function scrubSentryBreadcrumb(breadcrumb: Breadcrumb): Breadcrumb {
  const next = { ...breadcrumb };
  if (typeof next.message === 'string') {
    next.message = redactPiiString(next.message);
  }
  if (next.data) {
    next.data = scrubUnknown(next.data) as Record<string, unknown>;
  }
  return next;
}
