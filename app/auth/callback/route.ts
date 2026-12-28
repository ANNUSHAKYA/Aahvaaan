import { NextResponse, type NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL ||
  'https://nvoynqxwkbtzdlgbjvfl.supabase.co';

const supabaseAnonKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im52b3lucXh3a2J0emRsZ2JqdmZsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU0MzAzMzIsImV4cCI6MjExMTAwNjMzMn0.Y0zB8XKG8fC2_Pb1pdTNXi9-sbOxfcjVuZrmbw6T6VM';

function resolveBaseOrigin(request: NextRequest, requestUrl: URL): string {
  if (process.env.NODE_ENV === 'development') {
    return requestUrl.origin;
  }
  const forwardedHost = request.headers.get('x-forwarded-host')?.split(',')[0]?.trim();
  const forwardedProto = request.headers.get('x-forwarded-proto')?.split(',')[0]?.trim() || 'https';
  if (forwardedHost) {
    return `${forwardedProto}://${forwardedHost}`;
  }
  return process.env.NEXT_PUBLIC_SITE_URL || requestUrl.origin;
}

function resolveDestination(request: NextRequest, requestUrl: URL): string {
  const paramNext = requestUrl.searchParams.get('next');
  const cookieNext = request.cookies.get('aahvaaan_auth_next')?.value;
  let candidate = paramNext || '/dashboard';
  if (!paramNext && cookieNext) {
    try {
      candidate = decodeURIComponent(cookieNext);
    } catch {
      candidate = cookieNext;
    }
  }
  if (!candidate.startsWith('/') || candidate.startsWith('//') || candidate.includes('\\') || /%5c/i.test(candidate)) {
    return '/dashboard';
  }
  return candidate;
}

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url);
  const { searchParams } = requestUrl;
  const baseOrigin = resolveBaseOrigin(request, requestUrl);
  const destination = resolveDestination(request, requestUrl);

  const oauthError = searchParams.get('error_description') || searchParams.get('error');
  if (oauthError) {
    const failUrl = new URL('/login', baseOrigin);
    failUrl.searchParams.set('error', oauthError);
    if (destination !== '/dashboard') failUrl.searchParams.set('next', destination);
    const errRes = NextResponse.redirect(failUrl.toString());
    errRes.cookies.delete('aahvaaan_auth_next');
    return errRes;
  }

  const code = searchParams.get('code');
  const tokenHash = searchParams.get('token_hash');
  const otpType = searchParams.get('type');

  if (code || (tokenHash && otpType)) {
    const cookieStore = cookies();
    const cookiesToApply = new Map<
      string,
      { name: string; value: string; options?: Parameters<NextResponse['cookies']['set']>[2] }
    >();

    const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookiesToApply.set(name, { name, value, options });
            try {
              cookieStore.set(name, value, options);
            } catch {
              // Explicitly copied onto the NextResponse.redirect below
            }
          });
        },
      },
    });

    let authError: { message?: string } | null = null;
    if (tokenHash && otpType) {
      const { error } = await supabase.auth.verifyOtp({
        token_hash: tokenHash,
        type: otpType as 'magiclink' | 'email' | 'signup' | 'recovery' | 'invite' | 'email_change',
      });
      authError = error;
    } else if (code) {
      const { error } = await supabase.auth.exchangeCodeForSession(code);
      authError = error;
    }

    if (!authError) {
      const response = NextResponse.redirect(`${baseOrigin}${destination}`);
      cookiesToApply.forEach(({ name, value, options }) => {
        response.cookies.set(name, value, options);
      });
      response.cookies.delete('aahvaaan_auth_next');
      return response;
    }

    console.error('Auth callback verification error:', authError.message);
    const failUrl = new URL('/login', baseOrigin);
    failUrl.searchParams.set('error', authError.message || 'Could not authenticate user');
    if (destination !== '/dashboard') failUrl.searchParams.set('next', destination);
    const errRes = NextResponse.redirect(failUrl.toString());
    errRes.cookies.delete('aahvaaan_auth_next');
    return errRes;
  }

  // Fallback for implicit/hash callbacks (preserves #access_token or #error on client)
  const safeLoginFallback = JSON.stringify(
    `${baseOrigin}/login?error=${encodeURIComponent('Google sign-in did not return a session code. Please try again.')}${
      destination !== '/dashboard' ? `&next=${encodeURIComponent(destination)}` : ''
    }`
  );
  const safeLoginHashTarget = JSON.stringify(
    `${baseOrigin}/login${destination !== '/dashboard' ? `?next=${encodeURIComponent(destination)}` : ''}`
  );

  const html = `<!doctype html>
<html>
  <head><meta charset="utf-8" /><title>Completing sign in…</title></head>
  <body>
    <script>
      if (window.location.hash && window.location.hash.length > 1) {
        window.location.replace(${safeLoginHashTarget} + window.location.hash);
      } else {
        window.location.replace(${safeLoginFallback});
      }
    </script>
  </body>
</html>`;

  return new NextResponse(html, {
    status: 200,
    headers: { 'content-type': 'text/html; charset=utf-8' },
  });
}
