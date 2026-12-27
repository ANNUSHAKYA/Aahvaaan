import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import type { SupabaseClient } from '@supabase/supabase-js';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import siteConfig, { getMinPlanPrice, getPlanConfig, type PlanId } from '@/lib/siteConfig';
import { resolveTemplateSlug } from '@/lib/templates';
import { PLAN_ORDER_TYPES, fulfillPaidOrder, getAdminSupabase } from '@/lib/payments/addons';
import { enforceRateLimit, rateLimitedResponse } from '@/lib/security/rateLimit';

const CreateOrderSchema = z.object({
  invitationId: z.string().uuid().optional(),
  templateId: z.string().trim().max(80).optional(),
  planId: z.enum(['starter', 'signature', 'luxury']).optional(),
  packId: z.string().trim().max(40).optional(),
  guestAddon: z.enum(['none', '50', '500']).optional().default('none'),
  couponCode: z.string().trim().max(30).optional(),
});

const VALID_COUPONS: Record<string, number> = {
  SPECIAL50: 150,
  VOW2026: 150,
};

const CHECKOUT_ADDON_MAP: Record<'none' | '50' | '500', { priceInr: number; quantity: number }> = {
  none: { priceInr: 0, quantity: 0 },
  '50': { priceInr: 249, quantity: 50 },
  '500': { priceInr: 1499, quantity: 500 },
};

/**
 * Find a draft that an earlier, unfinished checkout for this design left behind and
 * that the host has not touched since, so that a new try does not add another one.
 */
async function findUnusedCheckoutDraft(
  supabase: SupabaseClient,
  ownerId: string,
  templateSlug: string
): Promise<string | null> {
  const { data: drafts } = await supabase
    .from('invitations')
    .select('id, couple_names')
    .eq('owner_id', ownerId)
    .eq('template_id', templateSlug)
    .eq('status', 'draft')
    .order('created_at', { ascending: false })
    .limit(20);

  const ids = (drafts || [])
    .filter((d) => {
      const names = (d.couple_names || {}) as { bride?: string; groom?: string };
      return !names.bride && !names.groom;
    })
    .map((d) => d.id as string);
  if (ids.length === 0) return null;

  const [draftRes, orderRes, guestRes] = await Promise.all([
    supabase.from('invitation_drafts').select('invitation_id, data').in('invitation_id', ids),
    supabase.from('orders').select('invitation_id, status').in('invitation_id', ids),
    supabase.from('guests').select('invitation_id').in('invitation_id', ids),
  ]);
  // When anything about the drafts is unknown, start a new one instead of risking real work.
  if (draftRes.error || orderRes.error || guestRes.error) return null;

  const edited = new Set(
    (draftRes.data || [])
      .filter((d) => Object.keys((d.data as object) || {}).some((key) => key !== 'template_id'))
      .map((d) => d.invitation_id)
  );
  const withGuests = new Set((guestRes.data || []).map((g) => g.invitation_id));

  return (
    ids.find((id) => {
      const orders = (orderRes.data || []).filter((o) => o.invitation_id === id);
      return (
        orders.length > 0 &&
        orders.every((o) => o.status === 'created' || o.status === 'failed') &&
        !edited.has(id) &&
        !withGuests.has(id)
      );
    }) || null
  );
}

async function findPaidPlan(
  supabase: SupabaseClient,
  invitationId: string
): Promise<{ plan: string | null } | null> {
  const { data } = await supabase
    .from('orders')
    .select('plan')
    .eq('invitation_id', invitationId)
    .eq('status', 'paid')
    .in('order_type', PLAN_ORDER_TYPES)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();
  return data;
}

export async function POST(req: NextRequest) {
  const supabase = createClient();
  const {
    data: { user },
    error: authErr,
  } = await supabase.auth.getUser();
  if (authErr || !user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const rl = await enforceRateLimit({
    req,
    bucket: 'create_order',
    keySuffix: user.id,
    maxHits: 10,
    windowSeconds: 900,
  });
  if (!rl.allowed) {
    return rateLimitedResponse(rl.retryAfterSeconds, 'Too many checkout attempts. Please wait a few minutes and try again.');
  }

  const body = await req.json().catch(() => null);
  const parsed = CreateOrderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid order request' }, { status: 400 });
  }

  const { invitationId: requestedInvId, templateId, planId, packId, guestAddon, couponCode } = parsed.data;

  if (!packId && !planId) {
    return NextResponse.json({ error: 'Specify a plan or add-on pack' }, { status: 400 });
  }

  let targetInvitationId = requestedInvId || null;
  let amountInr = 0;
  let orderType: 'invitation' | 'addon_links' | 'addon_updates' = 'invitation';
  let addonQuantity = 0;
  let orderPlan: PlanId = 'signature';

  let effectiveTemplateSlug = templateId ? resolveTemplateSlug(templateId) : null;

  if (packId) {
    if (!targetInvitationId) {
      return NextResponse.json({ error: 'Invitation ID required for add-on packs' }, { status: 400 });
    }
    const allPacks = [...siteConfig.addons.linksPacks, ...siteConfig.addons.updatesPacks];
    const pack = allPacks.find((p) => p.id === packId);
    if (!pack) {
      return NextResponse.json({ error: 'Unknown add-on pack' }, { status: 400 });
    }

    const { data: inv, error: invErr } = await supabase
      .from('invitations')
      .select('id, owner_id, plan, template_id')
      .eq('id', targetInvitationId)
      .eq('owner_id', user.id)
      .single();

    if (invErr || !inv) {
      return NextResponse.json({ error: 'Invitation not found' }, { status: 403 });
    }

    if (!effectiveTemplateSlug && inv.template_id) {
      effectiveTemplateSlug = resolveTemplateSlug(inv.template_id);
    }
    amountInr = pack.priceInr;
    orderType = pack.orderType;
    addonQuantity = pack.quantity;
    orderPlan = getPlanConfig(inv.plan).id;
  } else {
    let existingInv: { id: string; owner_id: string; template_id: string | null } | null = null;
    if (targetInvitationId) {
      const { data: inv, error: invErr } = await supabase
        .from('invitations')
        .select('id, owner_id, template_id')
        .eq('id', targetInvitationId)
        .eq('owner_id', user.id)
        .single();

      if (invErr || !inv) {
        return NextResponse.json({ error: 'Invitation not found' }, { status: 403 });
      }
      existingInv = inv;
      if (!effectiveTemplateSlug && inv.template_id) {
        effectiveTemplateSlug = resolveTemplateSlug(inv.template_id);
      }

      // A payment can be confirmed by the webhook after the checkout window was closed.
      const paidPlan = await findPaidPlan(supabase as unknown as SupabaseClient, targetInvitationId);
      if (paidPlan) {
        return NextResponse.json({
          ok: true,
          alreadyPaid: true,
          invitationId: targetInvitationId,
          planId: paidPlan.plan,
        });
      }
    }

    const safeTemplate = effectiveTemplateSlug || 'mor-pankh';
    effectiveTemplateSlug = safeTemplate;
    const planCfg = getPlanConfig(planId);
    orderPlan = planCfg.id;
    orderType = 'invitation';

    const addonInfo = CHECKOUT_ADDON_MAP[guestAddon || 'none'];
    addonQuantity = addonInfo.quantity;
    const normalizedCoupon = (couponCode || '').trim().toUpperCase();
    const discount = normalizedCoupon && VALID_COUPONS[normalizedCoupon] ? VALID_COUPONS[normalizedCoupon] : 0;
    const minPlanPrice = getMinPlanPrice();
    const computedAmount = planCfg.priceInr + addonInfo.priceInr - discount;
    const isTestMode = process.env.PAYMENTS_TEST_MODE === 'true';

    if (computedAmount < minPlanPrice && !isTestMode) {
      return NextResponse.json(
        { error: `Order amount ₹${computedAmount} is below the minimum plan price of ₹${minPlanPrice}.` },
        { status: 400 }
      );
    }

    amountInr = Math.max(1, computedAmount);

    if (!existingInv) {
      targetInvitationId = await findUnusedCheckoutDraft(
        supabase as unknown as SupabaseClient,
        user.id,
        safeTemplate
      );
    }

    if (!targetInvitationId) {
      const generatedSlug = `${safeTemplate.split('-')[0]}-${crypto.randomBytes(4).toString('hex')}`;
      const { data: createdInv, error: createErr } = await supabase
        .from('invitations')
        .insert({
          owner_id: user.id,
          slug: generatedSlug,
          template_id: safeTemplate,
          plan: orderPlan,
          status: 'draft',
          couple_names: { bride: '', groom: '' },
          events: [],
          photos: [],
        })
        .select('id')
        .single();

      if (createErr || !createdInv) {
        return NextResponse.json(
          { error: createErr?.message || 'Failed to create draft invitation for checkout' },
          { status: 500 }
        );
      }

      targetInvitationId = createdInv.id;
      await supabase.from('invitation_drafts').insert({
        invitation_id: targetInvitationId,
        data: { template_id: safeTemplate },
      });
    }
  }

  const paymentsEnabled = process.env.PAYMENTS_ENABLED === 'true';
  const rzpKeyId = process.env.RAZORPAY_KEY_ID?.trim();
  const rzpKeySecret = process.env.RAZORPAY_KEY_SECRET?.trim();

  let razorpayOrderId: string;

  if (paymentsEnabled) {
    if (!rzpKeyId || !rzpKeySecret) {
      return NextResponse.json(
        { error: 'Razorpay credentials (RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET) are not configured on the server.' },
        { status: 500 }
      );
    }

    const authHeader = Buffer.from(`${rzpKeyId}:${rzpKeySecret}`).toString('base64');
    const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${authHeader}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: amountInr * 100,
        currency: 'INR',
        receipt: `${orderType}_${(targetInvitationId || user.id).slice(0, 8)}_${Date.now()}`,
        notes: {
          invitation_id: targetInvitationId || '',
          order_type: orderType,
          plan: orderPlan,
          addon_quantity: String(addonQuantity),
          owner_id: user.id,
        },
      }),
    });

    const rzpData = await rzpRes.json().catch(() => ({}));
    if (!rzpRes.ok || !rzpData.id) {
      return NextResponse.json(
        { error: rzpData?.error?.description || 'Failed to create Razorpay order' },
        { status: 502 }
      );
    }
    razorpayOrderId = rzpData.id;
  } else {
    razorpayOrderId = `order_test_${Date.now()}`;
  }

  const safeTemplateSlug = effectiveTemplateSlug || resolveTemplateSlug(templateId);
  const legacyFallbacks: Record<string, unknown> = {
    package_id: orderPlan,
    user_id: user.id,
    type: orderType === 'invitation' ? 'package' : 'extra_guests',
    amount: amountInr,
    template_id: safeTemplateSlug,
    customer_name:
      (user.user_metadata?.full_name as string) ||
      (user.user_metadata?.name as string) ||
      user.email?.split('@')[0] ||
      'Aahvaaan Host',
    whatsapp: (user.phone as string) || 'NA',
    email: user.email || 'host@aahvaaan.com',
    bride_name: 'Bride',
    groom_name: 'Groom',
    wedding_date: new Date().toISOString().slice(0, 10),
    payment_method: 'razorpay',
  };

  const insertPayload: Record<string, unknown> = {
    owner_id: user.id,
    invitation_id: targetInvitationId,
    amount_inr: amountInr,
    status: 'created',
    order_type: orderType,
    addon_quantity: addonQuantity,
    plan: orderPlan,
    package_id: orderPlan,
    razorpay_order_id: razorpayOrderId,
  };

  let order: {
    id: string;
    invitation_id: string | null;
    razorpay_order_id: string;
    amount_inr: number;
    order_type: string;
    addon_quantity: number;
    plan: string;
  } | null = null;
  let orderErr: { message?: string; code?: string } | null = null;

  // Orders are written with the server key, so that a customer never needs write access to them.
  const orderWriter = getAdminSupabase() || supabase;

  for (let attempt = 0; attempt < 12; attempt++) {
    const res = await orderWriter
      .from('orders')
      .insert(insertPayload)
      .select('id, invitation_id, razorpay_order_id, amount_inr, order_type, addon_quantity, plan')
      .single();

    if (!res.error && res.data) {
      order = res.data;
      orderErr = null;
      break;
    }

    orderErr = res.error;
    const msg = res.error?.message || '';
    const code = res.error?.code || '';

    // Handle missing optional column in older/newer schemas (PostgREST PGRST204)
    const missingCol =
      msg.match(/Could not find the '([^']+)' column/i)?.[1] ||
      msg.match(/column "([^"]+)" of relation "orders" does not exist/i)?.[1];
    if ((code === 'PGRST204' || missingCol) && missingCol && missingCol in insertPayload) {
      delete insertPayload[missingCol];
      continue;
    }

    // Handle legacy NOT NULL columns (Postgres 23502)
    const notNullCol = msg.match(/null value in column "([^"]+)" of relation "orders" violates not-null constraint/i)?.[1];
    if ((code === '23502' || notNullCol) && notNullCol && notNullCol in legacyFallbacks && !(notNullCol in insertPayload)) {
      insertPayload[notNullCol] = legacyFallbacks[notNullCol];
      continue;
    }

    break;
  }

  if (orderErr || !order) {
    return NextResponse.json(
      { error: orderErr?.message || 'Failed to record order' },
      { status: 500 }
    );
  }

  if (!paymentsEnabled) {
    const fulfilled = await fulfillPaidOrder(order.id, `pay_test_${Date.now()}`);
    if (!fulfilled.ok && targetInvitationId) {
      await supabase
        .from('orders')
        .update({ status: 'paid', razorpay_payment_id: `pay_test_${Date.now()}` })
        .eq('id', order.id)
        .eq('owner_id', user.id);

      const { data: curInv } = await supabase
        .from('invitations')
        .select('extra_named_links, extra_live_updates')
        .eq('id', targetInvitationId)
        .eq('owner_id', user.id)
        .single();

      if (curInv) {
        if (orderType === 'addon_links' && addonQuantity > 0) {
          await supabase
            .from('invitations')
            .update({ extra_named_links: (curInv.extra_named_links || 0) + addonQuantity })
            .eq('id', targetInvitationId)
            .eq('owner_id', user.id);
        } else if (orderType === 'addon_updates' && addonQuantity > 0) {
          await supabase
            .from('invitations')
            .update({ extra_live_updates: (curInv.extra_live_updates || 0) + addonQuantity })
            .eq('id', targetInvitationId)
            .eq('owner_id', user.id);
        } else if (orderType === 'invitation') {
          const patch: Record<string, unknown> = { plan: orderPlan };
          if (addonQuantity > 0) {
            patch.extra_named_links = (curInv.extra_named_links || 0) + addonQuantity;
          }
          await supabase
            .from('invitations')
            .update(patch)
            .eq('id', targetInvitationId)
            .eq('owner_id', user.id);
        }
      }
    }

    return NextResponse.json({
      ok: true,
      testMode: true,
      invitationId: targetInvitationId,
      order,
    });
  }

  return NextResponse.json({
    ok: true,
    testMode: false,
    keyId: rzpKeyId,
    invitationId: targetInvitationId,
    order,
  });
}
