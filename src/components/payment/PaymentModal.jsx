'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X, ChevronRight, AlertCircle,
  ShieldCheck, CreditCard, MessageCircle, ExternalLink, Sparkles, Loader2
} from 'lucide-react';
import { getWhatsAppUrl } from '../../config/site.config';
import { launchRazorpayCheckout } from '@/lib/payments/razorpayClient';
import { trackEvent } from '@/lib/analytics/track';

export default function PaymentModal({
  isOpen,
  onClose,
  amount = 1749,
  invoiceId = null,
  invitationId = null,
  templateId = 'mor-pankh',
  packageId = 'signature',
  guestAddon = 'none',
  couponCode = '',
  windowMonths = 9,
  userEmail = '',
  templateName = 'Mor Pankh',
  onPaymentSuccess = null,
}) {
  const [view, setView] = useState('options'); // 'options' | 'success'
  const [payingOnline, setPayingOnline] = useState(false);
  const [rzpError, setRzpError] = useState('');
  const [paidResult, setPaidResult] = useState(null);

  const displayInvoiceId =
    invoiceId ||
    `INV-${String((Math.abs(hashString(invitationId || templateName)) % 900000) + 100000)}`;

  if (!isOpen) return null;

  const formattedAmount = Number(amount).toFixed(2);

  // Launch verified Razorpay checkout via /api/payments/create-order & /api/payments/verify
  const handlePayViaRazorpay = async () => {
    if (payingOnline) return;
    setPayingOnline(true);
    setRzpError('');
    try {
      const result = await launchRazorpayCheckout({
        invitationId,
        templateId,
        planId: packageId,
        guestAddon,
        couponCode,
        description: `${templateName} · ${packageId.toUpperCase()} Plan`,
        prefill: { email: userEmail },
      });
      setPaidResult(result);
      if (!result.alreadyPaid) {
        trackEvent('payment_success', {
          plan: packageId,
          template: templateId,
          testMode: Boolean(result.testMode),
        });
      }
      setPayingOnline(false);
      setView('success');
      if (onPaymentSuccess) {
        onPaymentSuccess({
          method: result.testMode ? 'razorpay_test_mode' : 'razorpay',
          invoiceId: displayInvoiceId,
          invitationId: result.invitationId,
          orderId: result.orderId,
          razorpayPaymentId: result.razorpayPaymentId,
        });
      }
    } catch (err) {
      setPayingOnline(false);
      if (err?.message === 'AUTH_REQUIRED') {
        setRzpError('Please sign in first to complete your purchase.');
      } else {
        setRzpError(err?.message || 'Razorpay payment failed or was cancelled.');
      }
    }
  };

  const whatsappMsg = `Namaste Aahvaaan Team,\n\nI want to confirm payment for Invoice ${displayInvoiceId}.\nTemplate: ${templateName}\nPackage: ${packageId.toUpperCase()}\nAmount: ₹${formattedAmount}\n\nPlease help me complete/verify my activation.`;
  const targetDashboardUrl = paidResult?.invitationId
    ? `/dashboard/invitations/${paidResult.invitationId}/edit?payment=success`
    : '/dashboard?payment=success';

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          transition={{ duration: 0.2 }}
          className="bg-white rounded-[28px] max-w-md w-full shadow-2xl border border-gray-100 overflow-hidden text-left relative my-6"
        >
          {/* SCREEN 1: PAYMENT OPTIONS */}
          {view === 'options' && (
            <div className="p-6 sm:p-7 space-y-4 font-body">
              <div className="flex items-start justify-between pb-1">
                <div>
                  <h3 className="font-heading text-lg sm:text-xl font-bold text-gray-900 leading-tight">
                    Complete Checkout
                  </h3>
                  <p className="text-xs sm:text-sm font-semibold text-wine mt-0.5">
                    ₹{Number(amount).toLocaleString('en-IN')} · {templateName} ({packageId})
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close payment modal"
                  className="p-1.5 rounded-full text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
                >
                  <X size={18} />
                </button>
              </div>

              {rzpError && (
                <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700">
                  <AlertCircle size={15} className="shrink-0 mt-0.5" />
                  <span>{rzpError}</span>
                </div>
              )}

              {/* Primary: Pay via Razorpay */}
              <button
                type="button"
                disabled={payingOnline}
                onClick={handlePayViaRazorpay}
                className="w-full p-4 rounded-2xl border-2 border-[#512D38] bg-[#FAF7F2] hover:bg-[#FAF1E5] text-left cursor-pointer transition-all flex items-center justify-between group shadow-xs disabled:opacity-60"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#0C2340] text-[#00BAF2] flex items-center justify-center font-bold text-base shadow-xs shrink-0">
                    {payingOnline ? <Loader2 size={18} className="animate-spin" /> : <CreditCard size={18} />}
                  </div>
                  <div>
                    <h4 className="font-bold text-xs sm:text-sm text-gray-900 leading-tight group-hover:text-wine transition-colors">
                      {payingOnline ? 'Opening Razorpay…' : 'Pay via Razorpay'}
                    </h4>
                    <p className="text-[11px] text-gray-500 mt-0.5">
                      UPI (GPay / PhonePe), Cards, NetBanking · Instant activation
                    </p>
                  </div>
                </div>
                <ChevronRight size={18} className="text-wine group-hover:translate-x-0.5 transition-all" />
              </button>

              {/* WhatsApp Direct Concierge */}
              <a
                href={getWhatsAppUrl(whatsappMsg)}
                target="_blank"
                rel="noopener noreferrer"
                className="p-4 rounded-2xl border border-emerald-100 hover:border-emerald-300 bg-emerald-50/20 hover:bg-emerald-50/50 cursor-pointer transition-all flex items-center justify-between group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-xs shrink-0">
                    <MessageCircle size={18} />
                  </div>
                  <div>
                    <h4 className="font-bold text-xs sm:text-sm text-emerald-950 leading-tight">
                      Order via WhatsApp Concierge
                    </h4>
                    <p className="text-[11px] text-emerald-700 mt-0.5">
                      Need setup help? Chat with our team
                    </p>
                  </div>
                </div>
                <ExternalLink size={16} className="text-emerald-500 group-hover:translate-x-0.5 transition-all" />
              </a>

              <div className="pt-2 text-center">
                <span className="text-[11px] text-gray-400 inline-flex items-center gap-1.5">
                  <ShieldCheck size={13} className="text-emerald-600" />
                  <span>256-Bit SSL Encrypted &amp; Verified by Razorpay</span>
                </span>
              </div>
            </div>
          )}

          {/* SCREEN 2: SUCCESS CONFIRMATION RECEIPT */}
          {view === 'success' && (
            <div className="p-7 text-center space-y-4 font-body">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-xs">
                <Sparkles size={32} />
              </div>

              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-600 block mb-1">
                  PAYMENT CONFIRMED
                </span>
                <h3 className="font-heading text-2xl font-bold text-gray-900">
                  Your Invitation Plan Is Unlocked
                </h3>
                <p className="text-xs text-gray-500 mt-1">
                  Fill in your couple details, events, and photos — then publish live anytime within {windowMonths} months.
                </p>
              </div>

              <div className="bg-gray-50 border border-gray-100 rounded-2xl p-4 text-xs space-y-2 text-left">
                <div className="flex justify-between">
                  <span className="text-gray-500">Order Reference:</span>
                  <span className="font-mono font-bold text-gray-900">
                    {paidResult?.razorpayPaymentId || displayInvoiceId}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Amount Paid:</span>
                  <span className="font-bold text-emerald-600">₹{formattedAmount}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Package:</span>
                  <span className="font-semibold text-gray-800 uppercase">{packageId}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Edit Window:</span>
                  <span className="font-semibold text-gray-800">{windowMonths} Months</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  window.location.href = targetDashboardUrl;
                }}
                className="w-full py-3.5 rounded-full bg-gradient-to-r from-[#512D38] via-[#6B3D4A] to-[#8C3A50] hover:from-[#3E212A] hover:to-[#732F42] text-white font-semibold text-xs shadow-md transition-all border border-[#C9A24B]/30"
              >
                Open Invitation Editor
              </button>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

function hashString(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return hash;
}
