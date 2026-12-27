import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { fulfillPaidOrder, getAdminSupabase } from '@/lib/payments/addons';

export async function POST(req: NextRequest) {
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET?.trim();
  if (!webhookSecret) {
    return NextResponse.json({ error: 'Webhook secret not configured' }, { status: 500 });
  }

  const signature = req.headers.get('x-razorpay-signature') || '';
  const rawBody = await req.text();

  const expected = crypto
    .createHmac('sha256', webhookSecret)
    .update(rawBody)
    .digest('hex');

  const sigBuf = Buffer.from(signature, 'utf8');
  const expBuf = Buffer.from(expected, 'utf8');
  if (!signature || sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return NextResponse.json({ error: 'Invalid webhook signature' }, { status: 400 });
  }

  let event: Record<string, any> = {};
  try {
    event = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const admin = getAdminSupabase();
  const payment = event?.payload?.payment?.entity;
  const rzpOrderId = payment?.order_id || event?.payload?.order?.entity?.id;
  const rzpPaymentId = payment?.id;

  if (rzpOrderId && admin) {
    if (event?.event === 'payment.captured' || event?.event === 'order.paid') {
      const { data: order } = await admin
        .from('orders')
        .select('id')
        .eq('razorpay_order_id', rzpOrderId)
        .maybeSingle();

      if (order) {
        const fulfilled = await fulfillPaidOrder(order.id, rzpPaymentId);
        if (!fulfilled.ok) {
          // A non-2xx answer makes Razorpay send the event again later.
          return NextResponse.json({ error: 'Fulfillment failed' }, { status: 500 });
        }
      }
    } else if (event?.event === 'payment.failed') {
      await admin
        .from('orders')
        .update({
          status: 'failed',
          razorpay_payment_id: rzpPaymentId || null,
        })
        .eq('razorpay_order_id', rzpOrderId)
        .eq('status', 'created');
    }
  }

  return NextResponse.json({ ok: true });
}
