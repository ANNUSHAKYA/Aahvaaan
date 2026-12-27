import { createClient as createSupabaseAdmin } from '@supabase/supabase-js';

/** Order types that pay for the invitation itself. Add-on packs never unlock publishing. */
export const PLAN_ORDER_TYPES = ['invitation', 'publish'];

export function getAdminSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) return null;
  return createSupabaseAdmin(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export async function fulfillPaidOrder(
  orderId: string,
  razorpayPaymentId?: string | null
): Promise<{ ok: boolean; invitationId?: string | null; error?: string }> {
  const admin = getAdminSupabase();
  if (!admin) {
    return { ok: false, error: 'Server service role key not configured' };
  }

  const { data: order, error: fetchErr } = await admin
    .from('orders')
    .select('id, invitation_id, status, order_type, addon_quantity, plan')
    .eq('id', orderId)
    .single();

  if (fetchErr || !order) {
    return { ok: false, error: 'Order not found' };
  }

  // Idempotency: if already paid, do not double-apply addon credits
  if (order.status === 'paid') {
    return { ok: true, invitationId: order.invitation_id };
  }

  const { data: claimed, error: updateOrderErr } = await admin
    .from('orders')
    .update({
      status: 'paid',
      razorpay_payment_id: razorpayPaymentId || null,
    })
    .eq('id', order.id)
    .neq('status', 'paid')
    .select('id');

  if (updateOrderErr) {
    return { ok: false, error: updateOrderErr.message };
  }

  // The checkout page and the Razorpay webhook can arrive together.
  // Only the one that changed the row adds the credits.
  if (!claimed || claimed.length === 0) {
    return { ok: true, invitationId: order.invitation_id };
  }

  if (order.invitation_id) {
    const creditErr = await creditInvitation(admin, order.invitation_id, order);
    if (creditErr) {
      // Hand the order back so that Razorpay's next webhook attempt can finish the job.
      await admin.from('orders').update({ status: 'created' }).eq('id', order.id);
      return { ok: false, error: creditErr };
    }
  }

  return { ok: true, invitationId: order.invitation_id };
}

async function creditInvitation(
  admin: NonNullable<ReturnType<typeof getAdminSupabase>>,
  invitationId: string,
  order: { order_type: string; addon_quantity: number; plan: string | null }
): Promise<string | null> {
  const { data: inv, error: invErr } = await admin
    .from('invitations')
    .select('id, extra_named_links, extra_live_updates')
    .eq('id', invitationId)
    .maybeSingle();

  if (invErr) return invErr.message;
  if (!inv) return null; // The host deleted the invitation; there is nothing to credit.

  const patch: Record<string, unknown> = {};
  if (order.order_type === 'addon_updates') {
    if (order.addon_quantity > 0) {
      patch.extra_live_updates = (inv.extra_live_updates || 0) + order.addon_quantity;
    }
  } else if (order.order_type === 'addon_links' || PLAN_ORDER_TYPES.includes(order.order_type)) {
    if (order.addon_quantity > 0) {
      patch.extra_named_links = (inv.extra_named_links || 0) + order.addon_quantity;
    }
    if (order.order_type !== 'addon_links' && order.plan) patch.plan = order.plan;
  }
  if (Object.keys(patch).length === 0) return null;

  const { error } = await admin.from('invitations').update(patch).eq('id', inv.id);
  return error ? error.message : null;
}
