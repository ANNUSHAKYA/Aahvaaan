import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';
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
    const { data, error } = await supabase.auth.signInWithOtp({
      email: parsed.data.email,
      options: parsed.data.emailRedirectTo ? { emailRedirectTo: parsed.data.emailRedirectTo } : undefined,
    });
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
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
