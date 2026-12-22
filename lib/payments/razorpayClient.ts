'use client';

export interface RazorpayCheckoutParams {
  invitationId?: string | null;
  templateId?: string;
  planId?: string;
  packId?: string;
  guestAddon?: 'none' | '50' | '500';
  couponCode?: string;
  description?: string;
  prefill?: {
    name?: string;
    email?: string;
    contact?: string;
  };
}

export interface RazorpayCheckoutResult {
  ok: boolean;
  testMode: boolean;
  invitationId?: string | null;
  orderId?: string;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  addonQuantity?: number;
}

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
      on: (event: string, cb: (resp: { error?: { description?: string } }) => void) => void;
    };
  }
}

export function loadRazorpayScript(): Promise<boolean> {
  if (typeof window === 'undefined') return Promise.resolve(false);
  if (window.Razorpay) return Promise.resolve(true);

  return new Promise((resolve) => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[src="https://checkout.razorpay.com/v1/checkout.js"]'
    );
    if (existing) {
      existing.addEventListener('load', () => resolve(Boolean(window.Razorpay)));
      existing.addEventListener('error', () => resolve(false));
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(Boolean(window.Razorpay));
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export async function launchRazorpayCheckout(
  params: RazorpayCheckoutParams
): Promise<RazorpayCheckoutResult> {
  const res = await fetch('/api/payments/create-order', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      invitationId: params.invitationId || undefined,
      templateId: params.templateId || undefined,
      planId: params.planId || undefined,
      packId: params.packId || undefined,
      guestAddon: params.guestAddon || undefined,
      couponCode: params.couponCode || undefined,
    }),
  });

  const json = await res.json().catch(() => ({}));
  if (res.status === 401) {
    throw new Error('AUTH_REQUIRED');
  }
  if (!res.ok || json.error || !json.order) {
    throw new Error(json.error || 'Could not initiate payment order.');
  }

  if (json.testMode) {
    return {
      ok: true,
      testMode: true,
      invitationId: json.invitationId || json.order.invitation_id || params.invitationId,
      orderId: json.order.id,
      razorpayOrderId: json.order.razorpay_order_id,
      addonQuantity: json.order.addon_quantity || 0,
    };
  }

  const loaded = await loadRazorpayScript();
  if (!loaded || !window.Razorpay) {
    throw new Error('Could not load Razorpay Checkout. Please check your connection and try again.');
  }

  return new Promise<RazorpayCheckoutResult>((resolve, reject) => {
    let settled = false;

    const rzp = new window.Razorpay!({
      key: json.keyId,
      amount: json.order.amount_inr * 100,
      currency: 'INR',
      name: 'Aahvaaan',
      description:
        params.description ||
        (json.order.order_type === 'invitation'
          ? 'Digital Wedding Invitation Plan'
          : `Add-on Pack (${json.order.addon_quantity})`),
      image: '/favicon.svg',
      order_id: json.order.razorpay_order_id,
      prefill: {
        name: params.prefill?.name || '',
        email: params.prefill?.email || '',
        contact: params.prefill?.contact || '',
      },
      theme: { color: '#512D38' },
      modal: {
        ondismiss: () => {
          if (!settled) {
            settled = true;
            reject(new Error('Payment window closed before completing payment.'));
          }
        },
      },
      handler: async (resp: {
        razorpay_order_id: string;
        razorpay_payment_id: string;
        razorpay_signature: string;
      }) => {
        try {
          const verifyRes = await fetch('/api/payments/verify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              orderId: json.order.id,
              razorpay_order_id: resp.razorpay_order_id,
              razorpay_payment_id: resp.razorpay_payment_id,
              razorpay_signature: resp.razorpay_signature,
            }),
          });
          const vJson = await verifyRes.json().catch(() => ({}));
          if (!verifyRes.ok || vJson.error) {
            if (!settled) {
              settled = true;
              reject(new Error(vJson.error || 'Payment verification failed.'));
            }
            return;
          }

          if (!settled) {
            settled = true;
            resolve({
              ok: true,
              testMode: false,
              invitationId:
                vJson.invitationId || json.invitationId || json.order.invitation_id || params.invitationId,
              orderId: json.order.id,
              razorpayOrderId: resp.razorpay_order_id,
              razorpayPaymentId: resp.razorpay_payment_id,
              addonQuantity: json.order.addon_quantity || 0,
            });
          }
        } catch {
          if (!settled) {
            settled = true;
            reject(new Error('Network error while verifying payment. Please refresh in a moment.'));
          }
        }
      },
    });

    rzp.on('payment.failed', (resp) => {
      if (!settled) {
        settled = true;
        reject(new Error(resp?.error?.description || 'Payment failed. Please try again.'));
      }
    });

    rzp.open();
  });
}
