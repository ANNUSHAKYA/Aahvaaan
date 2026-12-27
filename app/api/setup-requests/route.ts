import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import siteConfig from '@/lib/siteConfig';

const SetupRequestSchema = z.object({
  invitationId: z.string().uuid().optional().nullable(),
  coupleNames: z.string().trim().min(2, 'Couple names required').max(120),
  weddingDate: z.string().trim().max(40).optional().default(''),
  city: z.string().trim().max(100).optional().default(''),
  whatsappPhone: z.string().trim().min(8, 'Valid WhatsApp number required').max(25),
  notes: z.string().trim().max(1200).optional().default(''),
});

export async function POST(req: NextRequest) {
  const supabase = createClient();
  const {
    data: { user },
    error: authErr,
  } = await supabase.auth.getUser();

  if (authErr || !user) {
    return NextResponse.json({ error: 'Please sign in first.' }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const parsed = SetupRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues.map((i) => i.message).join(', ') },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const priceInr = siteConfig.addons.doneForYouSetup.priceInr;

  const { data: inserted, error } = await supabase
    .from('setup_requests')
    .insert({
      owner_id: user.id,
      invitation_id: d.invitationId || null,
      couple_names: d.coupleNames,
      wedding_date: d.weddingDate || null,
      city: d.city || null,
      whatsapp_phone: d.whatsappPhone,
      notes: d.notes || null,
      price_inr: priceInr,
      status: 'requested',
    })
    .select('id, status, price_inr, created_at')
    .single();

  if (error) {
    return NextResponse.json(
      { error: error.message || 'Could not submit setup request.' },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true, request: inserted });
}
