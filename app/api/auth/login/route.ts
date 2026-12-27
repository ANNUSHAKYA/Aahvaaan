import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { createClient as createSupabaseAdmin } from '@supabase/supabase-js';
import { z } from 'zod';
import { enforceRateLimit, hashRateLimitKey, rateLimitedResponse } from '@/lib/security/rateLimit';

const LoginRequestSchema = z.discriminatedUnion('mode', [
  z.object({
    mode: z.literal('password'),
    email: z.string().trim().email('Please enter a valid email address').max(160),
    password: z.string().min(1, 'Password is required').max(200),
  }),
  z.object({
    mode: z.literal('otp'),
    email: z.string().trim().email('Please enter a valid email address').max(160),
    emailRedirectTo: z.string().url().optional(),
  }),
]);

const DEFAULT_SITE_ORIGIN = 'https://www.aahvaaan.com';

/**
 * The sign-in email carries a one-time token, so its link may only point at our own site.
 * The address in the request is chosen by whoever sent it and cannot be trusted.
 */
function trustedRedirect(raw?: string): { origin: string; next: string } {
  let siteOrigin = DEFAULT_SITE_ORIGIN;
  try {
    if (process.env.NEXT_PUBLIC_SITE_URL) siteOrigin = new URL(process.env.NEXT_PUBLIC_SITE_URL).origin;
  } catch {
    // Keep the default when the setting is not a full address.
  }
  const fallback = { origin: siteOrigin, next: '/dashboard' };
  if (!raw) return fallback;

  const url = new URL(raw);
  if (![siteOrigin, DEFAULT_SITE_ORIGIN, 'https://aahvaaan.com'].includes(url.origin)) return fallback;
  const next = url.searchParams.get('next') || '';
  const safeNext = next.startsWith('/') && !next.startsWith('//') && !next.includes('\\') ? next : '/dashboard';
  return { origin: url.origin, next: safeNext };
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const parsed = LoginRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues?.[0]?.message || 'Invalid login input' },
      { status: 400 }
    );
  }

  const emailLower = parsed.data.email.toLowerCase();
  const rl = await enforceRateLimit({
    req,
    bucket: parsed.data.mode === 'otp' ? 'auth_otp' : 'auth_login',
    keySuffix: hashRateLimitKey(emailLower),
    maxHits: 10,
    windowSeconds: 900, // 10 attempts per 15 minutes
  });
  if (!rl.allowed) {
    return rateLimitedResponse(rl.retryAfterSeconds, 'Too many sign-in attempts. Please wait 15 minutes and try again.');
  }

  const supabaseUrl =
    process.env.NEXT_PUBLIC_SUPABASE_URL ||
    'https://nvoynqxwkbtzdlgbjvfl.supabase.co';
  const supabaseAnonKey =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im52b3lucXh3a2J0emRsZ2JqdmZsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU0MzAzMzIsImV4cCI6MjExMTAwNjMzMn0.Y0zB8XKG8fC2_Pb1pdTNXi9-sbOxfcjVuZrmbw6T6VM';

  const cookiesToSet: Array<{
    name: string;
    value: string;
    options?: Parameters<NextResponse['cookies']['set']>[2];
  }> = [];

  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return req.cookies.getAll();
      },
      setAll(list) {
        list.forEach((item) => cookiesToSet.push(item));
      },
    },
  });

  if (parsed.data.mode === 'otp') {
    const email = parsed.data.email;
    const redirectTo = parsed.data.emailRedirectTo;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    const resendKey = process.env.RESEND_API_KEY;
    const hasValidResendKey = Boolean(resendKey && resendKey.trim().startsWith('re_'));

    // 1. Prefer admin generateLink + Resend when configured so Supabase's built-in 2-emails/hr SMTP limit is never hit
    if (serviceKey && hasValidResendKey) {
      try {
        const admin = createSupabaseAdmin(supabaseUrl, serviceKey, {
          auth: { persistSession: false, autoRefreshToken: false },
        });
        const { data: linkData, error: linkErr } = await admin.auth.admin.generateLink({
          type: 'magiclink',
          email,
          options: redirectTo ? { redirectTo } : undefined,
        });

        const hashedToken = linkData?.properties?.hashed_token;
        const actionLink = linkData?.properties?.action_link;

        if (!linkErr && (hashedToken || actionLink)) {
          let verifyUrl = actionLink || '';
          if (hashedToken) {
            const target = trustedRedirect(redirectTo);
            verifyUrl = `${target.origin}/auth/callback?token_hash=${encodeURIComponent(hashedToken)}&type=magiclink&next=${encodeURIComponent(target.next)}`;
          }

          const buildEmailPayload = (fromHeader: string) => ({
            from: fromHeader,
            to: [email],
            subject: 'Your Aahvaaan sign-in link',
            html: `
              <div style="font-family: Georgia, serif; max-width: 520px; margin: 0 auto; color: #1f2937; padding: 24px; background: #FAF7F2; border: 1px solid #e5d7c3;">
                <h2 style="color: #512D38; margin: 0 0 12px;">Sign in to Aahvaaan</h2>
                <p style="font-size: 15px; line-height: 1.6; margin: 0 0 20px;">
                  Tap the button below to open your wedding invitation dashboard immediately.
                </p>
                <p style="margin: 0 0 24px;">
                  <a href="${verifyUrl}" style="display: inline-block; background: #512D38; color: #FAF7F2; text-decoration: none; padding: 12px 24px; border-radius: 9999px; font-weight: bold; font-size: 14px;">
                    Open My Invitations
                  </a>
                </p>
                <p style="font-size: 12px; color: #6b7280; margin: 0;">
                  If you did not request this link, you can safely ignore this email.
                </p>
              </div>
            `,
          });

          const rawFrom = (process.env.RESEND_FROM_EMAIL || 'onboarding@resend.dev').trim();
          const fromAddress = rawFrom.includes('<') ? rawFrom : `Aahvaaan <${rawFrom}>`;
          let resendRes = await fetch('https://api.resend.com/emails', {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${resendKey}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(buildEmailPayload(fromAddress)),
          });

          // If custom domain (e.g. aahvaaan.com) is not verified in Resend yet, retry once via onboarding@resend.dev (works for account owner testing)
          if (!resendRes.ok && resendRes.status === 403 && !fromAddress.includes('onboarding@resend.dev')) {
            resendRes = await fetch('https://api.resend.com/emails', {
              method: 'POST',
              headers: {
                Authorization: `Bearer ${resendKey}`,
                'Content-Type': 'application/json',
              },
              body: JSON.stringify(buildEmailPayload('Aahvaaan <onboarding@resend.dev>')),
            });
          }

          if (resendRes.ok) {
            return NextResponse.json({ ok: true, provider: 'resend' });
          }
          const resendText = await resendRes.text().catch(() => '');
          console.warn('Resend magic-link send skipped, falling back to Supabase SMTP:', resendRes.status, resendText);
        }
      } catch (e) {
        console.warn('Resend magic-link fallback triggered:', e);
      }
    }

    // 2. Standard Supabase Auth magic link fallback
    const { data, error } = await supabase.auth.signInWithOtp({
      email,
      options: redirectTo ? { emailRedirectTo: redirectTo } : undefined,
    });
    if (error) {
      const msg = error.message || 'Could not send login link.';
      const isCooldown = /only request this after\s+(\d+)\s+seconds/i.exec(msg);
      const isRateLimited = /rate\s*limit|too\s*many/i.test(msg);
      return NextResponse.json(
        {
          error: isCooldown
            ? `Please wait ${isCooldown[1]} seconds before requesting another email link (check your inbox/spam for the previous link, or tap "Continue with Google" above).`
            : isRateLimited
              ? 'Email limit reached temporarily. Please tap "Continue with Google" above for instant access, or try again shortly.'
              : msg,
        },
        { status: isCooldown || isRateLimited ? 429 : 400 }
      );
    }
    const res = NextResponse.json({ ok: true, data });
    cookiesToSet.forEach(({ name, value, options }) => res.cookies.set(name, value, options));
    return res;
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 401 });
  }

  const res = NextResponse.json({
    ok: true,
    user: data.user ? { id: data.user.id, email: data.user.email } : null,
  });
  cookiesToSet.forEach(({ name, value, options }) => res.cookies.set(name, value, options));
  return res;
}
