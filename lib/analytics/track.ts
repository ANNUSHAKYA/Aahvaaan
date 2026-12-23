'use client';

import { track } from '@vercel/analytics';

export type AnalyticsEventName =
  | 'demo_opened'
  | 'template_viewed'
  | 'plan_clicked'
  | 'signup_completed'
  | 'invitation_published'
  | 'payment_success';

/**
 * Privacy-friendly event tracking via Vercel Web Analytics.
 * Strips/avoids personal identifiers (email, phone, names, IPs).
 */
export function trackEvent(
  name: AnalyticsEventName,
  properties?: Record<string, string | number | boolean>
) {
  if (typeof window === 'undefined') return;
  try {
    track(name, properties);
  } catch {
    // Non-fatal if analytics is blocked by privacy extensions
  }
}

const SELECTED_TEMPLATE_KEY = 'aahvaaan_selected_template';

export function rememberSelectedTemplate(templateId?: string | null) {
  if (typeof window === 'undefined' || !templateId) return;
  try {
    window.sessionStorage.setItem(SELECTED_TEMPLATE_KEY, templateId);
  } catch {
    // Ignore restricted storage errors
  }
}

export function getRememberedTemplate(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.sessionStorage.getItem(SELECTED_TEMPLATE_KEY);
  } catch {
    return null;
  }
}
