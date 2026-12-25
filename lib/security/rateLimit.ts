import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { createClient as createSupabaseClient } from '@supabase/supabase-js';

interface WindowBucket {
  timestamps: number[];
}

const memoryStore = new Map<string, WindowBucket>();
const MAX_MEMORY_KEYS = 5000;

export function getHashedClientIp(req: NextRequest): string {
  const forwarded = req.headers.get('x-forwarded-for') || '';
  const realIp = req.headers.get('x-real-ip') || '';
  const cfIp = req.headers.get('cf-connecting-ip') || '';
  const rawIp = forwarded.split(',')[0]?.trim() || realIp.trim() || cfIp.trim() || 'unknown';
  const salt = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.slice(0, 16) || 'aahvaaan-rl';
  return crypto.createHash('sha256').update(`${salt}:${rawIp}`).digest('hex');
}

export function hashRateLimitKey(raw: string): string {
  const salt = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.slice(0, 16) || 'aahvaaan-rl';
  return crypto.createHash('sha256').update(`${salt}:${raw}`).digest('hex');
}

function checkMemoryRateLimit(compositeKey: string, maxHits: number, windowSeconds: number) {
  const now = Date.now();
  const cutoff = now - windowSeconds * 1000;

  if (memoryStore.size > MAX_MEMORY_KEYS) {
    memoryStore.clear();
  }

  const entry = memoryStore.get(compositeKey) || { timestamps: [] };
  const recent = entry.timestamps.filter((ts) => ts > cutoff);

  if (recent.length >= maxHits) {
    const oldest = recent[0] || now;
    const retryAfterSeconds = Math.max(1, Math.ceil((oldest + windowSeconds * 1000 - now) / 1000));
    memoryStore.set(compositeKey, { timestamps: recent });
    return { allowed: false, retryAfterSeconds };
  }

  recent.push(now);
  memoryStore.set(compositeKey, { timestamps: recent });
  return { allowed: true, retryAfterSeconds: 0 };
}

export async function enforceRateLimit(params: {
  req: NextRequest;
  bucket: string;
  keySuffix?: string;
  maxHits: number;
  windowSeconds: number;
}): Promise<{ allowed: boolean; retryAfterSeconds: number }> {
  const ipHash = getHashedClientIp(params.req);
  const keyHash = params.keySuffix
    ? hashRateLimitKey(`${ipHash}:${params.keySuffix}`)
    : ipHash;

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (supabaseUrl && serviceKey) {
    try {
      const client = createSupabaseClient(supabaseUrl, serviceKey, {
        auth: { persistSession: false, autoRefreshToken: false },
      });
      const { data, error } = await client.rpc('check_api_rate_limit', {
        p_bucket: params.bucket,
        p_key_hash: keyHash,
        p_max_hits: params.maxHits,
        p_window_seconds: params.windowSeconds,
      });

      if (!error && typeof data === 'boolean') {
        return {
          allowed: data,
          retryAfterSeconds: data ? 0 : params.windowSeconds,
        };
      }
    } catch {
      // Fall back cleanly to sliding-window memory limiter if DB RPC is unavailable
    }
  }

  return checkMemoryRateLimit(`${params.bucket}:${keyHash}`, params.maxHits, params.windowSeconds);
}

export function rateLimitedResponse(retryAfterSeconds: number, message?: string) {
  return NextResponse.json(
    { error: message || 'Too many requests. Please wait a moment and try again.' },
    {
      status: 429,
      headers: {
        'Retry-After': String(Math.max(1, retryAfterSeconds)),
      },
    }
  );
}
