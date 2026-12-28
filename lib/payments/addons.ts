import { createClient as createSupabaseAdmin } from '@supabase/supabase-js';
import siteConfig, { getPlanConfig } from '@/lib/siteConfig';

/** Order types that pay for the invitation itself. Add-on packs never unlock publishing. */
export const PLAN_ORDER_TYPES = ['invitation', 'publish'];

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function describeOrder(order: {
  order_type: string;
  addon_quantity: number;
  plan: string | null;
}): string {
  if (order.order_type === 'addon_links') {
    return `Add-on Pack: +${order.addon_quantity} Named Guest Links`;
  }
  if (order.order_type === 'addon_updates') {
    return `Add-on Pack: +${order.addon_quantity} Live Updates`;
  }
  const planCfg = getPlanConfig(order.plan);
  return order.addon_quantity > 0
    ? `${planCfg.name} Plan + ${order.addon_quantity} Extra Named Guest Links`
    : `${planCfg.name} Digital Wedding Invitation Plan`;
}

async function sendOrderConfirmationEmail(
  admin: NonNullable<ReturnType<typeof getAdminSupabase>>,
  order: {
    id: string;
    owner_id?: string | null;
    invitation_id: string | null;
    order_type: string;
    addon_quantity: number;
    plan: string | null;
    amount_inr?: number | null;
    razorpay_order_id?: string | null;
  },
  razorpayPaymentId?: string | null
) {
  const resendKey = process.env.RESEND_API_KEY?.trim();
  if (!resendKey || !resendKey.startsWith('re_') || !order.owner_id) return;

  try {
    const { data: userRes } = await admin.auth.admin.getUserById(order.owner_id);
    const hostEmail = userRes?.user?.email;
    if (!hostEmail) return;

    const siteOrigin = (process.env.NEXT_PUBLIC_SITE_URL || 'https://www.aahvaaan.com').replace(/\/$/, '');
    const targetUrl = order.invitation_id
      ? `${siteOrigin}/dashboard/invitations/${order.invitation_id}/edit`
      : `${siteOrigin}/dashboard`;
    const itemLabel = describeOrder(order);
    const amountDisplay =
      typeof order.amount_inr === 'number' && order.amount_inr > 0
        ? `₹${order.amount_inr.toLocaleString('en-IN')}`
        : getPlanConfig(order.plan).priceDisplay;
    const referenceId = order.razorpay_order_id || order.id;

    const buildPayload = (fromHeader: string) => ({
      from: fromHeader,
      to: [hostEmail],
      subject: `Payment confirmed — ${itemLabel} | Aahvaaan`,
      html: `
        <div style="font-family: Georgia, serif; max-width: 540px; margin: 0 auto; color: #1f2937; padding: 24px; background: #FAF7F2; border: 1px solid #e5d7c3; border-radius: 12px;">
          <h2 style="color: #512D38; margin: 0 0 12px;">Payment Confirmed</h2>
          <p style="font-size: 15px; line-height: 1.6; margin: 0 0 16px;">
            Thank you for choosing Aahvaaan. Your payment has been verified and credited to your account.
          </p>
          <table style="width: 100%; border-collapse: collapse; font-size: 14px; margin: 0 0 20px; background: #ffffff; border: 1px solid #eadfd0;">
            <tr>
              <td style="padding: 10px 12px; color: #6b7280; border-bottom: 1px solid #f3ede4;">Item</td>
              <td style="padding: 10px 12px; font-weight: bold; color: #1f2937; border-bottom: 1px solid #f3ede4;">${escapeHtml(itemLabel)}</td>
            </tr>
            <tr>
              <td style="padding: 10px 12px; color: #6b7280; border-bottom: 1px solid #f3ede4;">Amount Paid</td>
              <td style="padding: 10px 12px; font-weight: bold; color: #1f2937; border-bottom: 1px solid #f3ede4;">${escapeHtml(amountDisplay)} (${escapeHtml(siteConfig.gstNote)})</td>
            </tr>
            <tr>
              <td style="padding: 10px 12px; color: #6b7280; border-bottom: 1px solid #f3ede4;">Order Reference</td>
              <td style="padding: 10px 12px; color: #1f2937; border-bottom: 1px solid #f3ede4;">${escapeHtml(referenceId)}</td>
            </tr>
            ${
              razorpayPaymentId
                ? `<tr>
              <td style="padding: 10px 12px; color: #6b7280;">Payment ID</td>
              <td style="padding: 10px 12px; color: #1f2937;">${escapeHtml(razorpayPaymentId)}</td>
            </tr>`
                : ''
            }
          </table>
          <p style="margin: 0 0 20px;">
            <a href="${escapeHtml(targetUrl)}" style="display: inline-block; background: #512D38; color: #FAF7F2; text-decoration: none; padding: 12px 24px; border-radius: 9999px; font-weight: bold; font-size: 14px;">
              Open Invitation Dashboard
            </a>
          </p>
          <p style="font-size: 12px; color: #6b7280; margin: 0;">
            Need help? Reply to <a href="mailto:${escapeHtml(siteConfig.email)}" style="color: #512D38;">${escapeHtml(siteConfig.email)}</a> with your order reference.
          </p>
        </div>
      `,
    });

    const rawFrom = (process.env.RESEND_FROM_EMAIL || 'onboarding@resend.dev').trim();
    const fromAddress = rawFrom.includes('<') ? rawFrom : `Aahvaaan <${rawFrom}>`;

    let res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(buildPayload(fromAddress)),
    });

    if (!res.ok && res.status === 403 && !fromAddress.includes('onboarding@resend.dev')) {
      await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(buildPayload('Aahvaaan <onboarding@resend.dev>')),
      });
    }
  } catch (err) {
    console.warn('Order confirmation email skipped:', err);
  }
}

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
    .select('id, owner_id, invitation_id, status, order_type, addon_quantity, plan, amount_inr, razorpay_order_id')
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

  void sendOrderConfirmationEmail(admin, order, razorpayPaymentId);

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
