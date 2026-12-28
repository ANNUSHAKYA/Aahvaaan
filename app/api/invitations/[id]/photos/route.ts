import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '../../../../../lib/supabase/server';
import { enforceRateLimit, rateLimitedResponse } from '@/lib/security/rateLimit';

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_SIZE_BYTES = 3 * 1024 * 1024; // 3 MB
const MAX_PHOTOS = 8;

function detectImageType(buf: Buffer): 'image/jpeg' | 'image/png' | 'image/webp' | null {
  if (buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return 'image/jpeg';
  }
  if (
    buf.length >= 8 &&
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return 'image/png';
  }
  if (
    buf.length >= 12 &&
    buf.toString('ascii', 0, 4) === 'RIFF' &&
    buf.toString('ascii', 8, 12) === 'WEBP'
  ) {
    return 'image/webp';
  }
  return null;
}

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const supabase = createClient();
  const { data: { user }, error: authErr } = await supabase.auth.getUser();

  if (authErr || !user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const rl = await enforceRateLimit({
    req,
    bucket: 'upload_photos',
    keySuffix: user.id,
    maxHits: 30,
    windowSeconds: 900,
  });
  if (!rl.allowed) {
    return rateLimitedResponse(rl.retryAfterSeconds, 'Upload rate limit reached. Please wait a few minutes.');
  }

  const invitationId = params.id;

  // Verify ownership
  const { data: inv, error: fetchErr } = await supabase
    .from('invitations')
    .select('id, owner_id, photos')
    .eq('id', invitationId)
    .eq('owner_id', user.id)
    .single();

  if (fetchErr || !inv) {
    return NextResponse.json({ error: 'Invitation not found or access denied' }, { status: 403 });
  }

  // Check existing photo count in draft
  const { data: draft } = await supabase
    .from('invitation_drafts')
    .select('data')
    .eq('invitation_id', invitationId)
    .maybeSingle();

  const draftData = (draft?.data as Record<string, unknown>) || {};
  const existingPhotos: string[] = Array.isArray(draftData.photos) ? (draftData.photos as string[]) : [];

  if (existingPhotos.length >= MAX_PHOTOS) {
    return NextResponse.json({ error: `Maximum ${MAX_PHOTOS} photos allowed` }, { status: 400 });
  }

  // Parse multipart form
  const formData = await req.formData();
  const file = formData.get('file') as File | null;

  if (!file) {
    return NextResponse.json({ error: 'No file provided' }, { status: 400 });
  }

  if (!ALLOWED_TYPES.includes(file.type)) {
    return NextResponse.json({ error: 'Only jpg, png, webp images are allowed' }, { status: 400 });
  }

  if (file.size > MAX_SIZE_BYTES) {
    return NextResponse.json({ error: 'File must be under 3 MB' }, { status: 400 });
  }

  if (existingPhotos.length >= MAX_PHOTOS) {
    return NextResponse.json({ error: 'Photo limit reached' }, { status: 400 });
  }

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  const detectedMime = detectImageType(buffer);
  if (!detectedMime) {
    return NextResponse.json({ error: 'Invalid or unsupported image file content' }, { status: 400 });
  }

  const finalExt = detectedMime === 'image/webp' ? 'webp' : detectedMime === 'image/png' ? 'png' : 'jpg';
  const safeFilename = `${Date.now()}-${Math.random().toString(36).slice(2)}.${finalExt}`;
  const finalStoragePath = `${user.id}/${invitationId}/${safeFilename}`;

  const { error: uploadErr } = await supabase.storage
    .from('invitation-photos')
    .upload(finalStoragePath, buffer, {
      contentType: detectedMime,
      upsert: false,
    });

  if (uploadErr) {
    console.error('Photo upload error:', uploadErr);
    return NextResponse.json({ error: uploadErr.message }, { status: 500 });
  }

  // Generate a signed URL valid for 1 year
  const { data: signedData } = await supabase.storage
    .from('invitation-photos')
    .createSignedUrl(finalStoragePath, 60 * 60 * 24 * 365);

  return NextResponse.json({
    ok: true,
    path: finalStoragePath,
    signedUrl: signedData?.signedUrl || null,
  });
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const supabase = createClient();
  const { data: { user }, error: authErr } = await supabase.auth.getUser();
  if (authErr || !user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const rl = await enforceRateLimit({
    req,
    bucket: 'upload_photos',
    keySuffix: user.id,
    maxHits: 30,
    windowSeconds: 900,
  });
  if (!rl.allowed) {
    return rateLimitedResponse(rl.retryAfterSeconds, 'Upload rate limit reached. Please wait a few minutes.');
  }

  const { data: inv, error: invErr } = await supabase
    .from('invitations')
    .select('id, editing_locked')
    .eq('id', params.id)
    .eq('owner_id', user.id)
    .single();
  if (invErr || !inv) return NextResponse.json({ error: 'Invitation not found or access denied' }, { status: 403 });
  if (inv.editing_locked) return NextResponse.json({ error: 'Editing window has closed' }, { status: 403 });

  const { path } = await req.json().catch(() => ({}));
  if (!path || typeof path !== 'string') return NextResponse.json({ error: 'path required' }, { status: 400 });

  // Security: path must belong strictly to owner_id/invitation_id
  if (!path.startsWith(`${user.id}/${params.id}/`)) {
    return NextResponse.json({ error: 'Access denied' }, { status: 403 });
  }

  const { error } = await supabase.storage.from('invitation-photos').remove([path]);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ ok: true });
}
