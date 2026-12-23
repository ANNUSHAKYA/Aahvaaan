'use client';

import { useState } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X, ChevronRight, AlertCircle, Copy, Check, ArrowLeft,
  ShieldCheck, CreditCard, MessageCircle, ExternalLink, Sparkles, Loader2
} from 'lucide-react';
import siteConfig, { getWhatsAppUrl } from '../../config/site.config';
import { launchRazorpayCheckout } from '@/lib/payments/razorpayClient';
import { trackEvent } from '@/lib/analytics/track';
import supabase, { isSupabaseConfigured } from '../../lib/supabase';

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
  const [view, setView] = useState('options'); // 'options' | 'phonepe' | 'success'
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [utrNumber, setUtrNumber] = useState('');
  const [submittingUtr, setSubmittingUtr] = useState(false);
  const [utrError, setUtrError] = useState('');
  const [payingOnline, setPayingOnline] = useState(false);
  const [rzpError, setRzpError] = useState('');
  const [paidResult, setPaidResult] = useState(null);

  const displayInvoiceId =
    invoiceId ||
    `INV-${String((Math.abs(hashString(invitationId || templateName)) % 900000) + 100000)}`;

  if (!isOpen) return null;

  const formattedAmount = Number(amount).toFixed(2);
  const upiId = siteConfig.upiId || 'annushakya94526@ybl';
  const payeeName = siteConfig.payeeName || 'ANNU SHAKYA DO RAJVEER SINGH';
  const upiIntentUrl = `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent(payeeName)}&am=${formattedAmount}&cu=INR&tn=${encodeURIComponent(`Aahvaaan Invite ${displayInvoiceId}`)}`;

  const handleCopyUpi = () => {
    navigator.clipboard.writeText(upiId);
    setCopiedUpi(true);
    setTimeout(() => setCopiedUpi(false), 2500);
  };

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
      trackEvent('payment_success', {
        plan: packageId,
        template: templateId,
        testMode: Boolean(result.testMode),
      });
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

  // Optional PhonePe / manual UPI fallback with UTR capture
  const handleConfirmUtr = async (e) => {
    e.preventDefault();
    setUtrError('');
    const cleanUtr = utrNumber.trim().replace(/\s+/g, '');

    if (!cleanUtr || cleanUtr.length < 8) {
      setUtrError('Please enter a valid 12-digit UPI Reference / UTR Number.');
      return;
    }

    setSubmittingUtr(true);

    try {
      if (isSupabaseConfigured) {
        const { error: rpcErr } = await supabase.rpc('submit_phonepe_payment', {
          p_invitation_id: invitationId || null,
          p_invoice_id: displayInvoiceId,
          p_amount_inr: Number(formattedAmount),
          p_package_id: packageId,
          p_utr_number: cleanUtr,
        });

        if (rpcErr) {
          throw new Error(rpcErr.message || 'Could not record UPI payment reference.');
        }
      }

      setView('success');
      if (onPaymentSuccess) {
        onPaymentSuccess({ method: 'phonepe_qr', utr: cleanUtr, invoiceId: displayInvoiceId, invitationId });
      }
    } catch (err) {
      setUtrError(err?.message || 'Could not submit UTR right now. Please try Razorpay or WhatsApp.');
    } finally {
      setSubmittingUtr(false);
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

              {/* Secondary: Direct PhonePe QR */}
              <button
                type="button"
                onClick={() => setView('phonepe')}
                className="w-full p-4 rounded-2xl border border-gray-200 hover:border-wine/40 hover:bg-[#FAF7F2]/60 text-left cursor-pointer transition-all flex items-center justify-between group shadow-2xs"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#512D38] text-[#B69A70] flex items-center justify-center font-bold text-base shadow-xs shrink-0 border border-[#B69A70]/30">
                    पे
                  </div>
                  <div>
                    <h4 className="font-bold text-xs sm:text-sm text-gray-900 leading-tight group-hover:text-wine transition-colors">
                      Pay with PhonePe QR / UPI ID
                    </h4>
                    <p className="text-[11px] text-gray-500 mt-0.5">
                      Scan QR and submit 12-digit UTR reference
                    </p>
                  </div>
                </div>
                <ChevronRight size={18} className="text-gray-400 group-hover:text-wine group-hover:translate-x-0.5 transition-all" />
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

          {/* SCREEN 2: PHONEPE QR & UPI INTENT */}
          {view === 'phonepe' && (
            <div className="p-6 sm:p-7 space-y-4 font-body max-h-[88vh] overflow-y-auto">
              <div className="flex items-center justify-between pb-1 border-b border-gray-100">
                <button
                  type="button"
                  onClick={() => setView('options')}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-600 hover:text-wine transition-colors"
                >
                  <ArrowLeft size={14} />
                  <span>Back to options</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close payment modal"
                  className="p-1 rounded-full text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
                >
                  <X size={17} />
                </button>
              </div>

              <div className="bg-black text-white p-4 rounded-2xl text-center space-y-3 relative overflow-hidden shadow-lg border border-gray-900">
                <div className="flex items-center justify-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-[#512D38] flex items-center justify-center text-[#B69A70] font-bold text-sm border border-[#B69A70]/30">
                    पे
                  </div>
                  <span className="font-bold text-lg tracking-tight">PhonePe</span>
                </div>

                <div className="space-y-0.5">
                  <span className="text-[10px] uppercase tracking-widest text-[#B69A70] font-bold block">
                    ACCEPTED HERE
                  </span>
                  <p className="text-xs text-gray-300">Scan &amp; Pay Using Any UPI App</p>
                </div>

                <div className="bg-white p-3 rounded-2xl inline-block shadow-md mx-auto max-w-[220px]">
                  <Image
                    src={siteConfig.phonePeQrImage || '/payment/phonepe-qr.jpg'}
                    alt="PhonePe QR Code for payment"
                    width={200}
                    height={200}
                    className="w-full h-auto object-contain rounded-lg"
                  />
                </div>

                <div className="pt-1">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-gray-200">{payeeName}</p>
                  <p className="text-[10px] text-gray-400 mt-0.5">
                    Invoice: <span className="text-white font-mono">{displayInvoiceId}</span>
                  </p>
                </div>
              </div>

              <div className="bg-[#FAF7F2] border border-champagne/70 rounded-2xl p-3.5 space-y-2 text-xs">
                <div className="flex items-center justify-between text-gray-700">
                  <span className="text-gray-500">Payable Amount:</span>
                  <span className="font-heading text-base font-bold text-gray-900">₹{formattedAmount}</span>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-champagne/50">
                  <div>
                    <span className="text-[10px] text-gray-400 block uppercase tracking-wider">UPI ID</span>
                    <span className="font-mono font-semibold text-gray-800 text-xs">{upiId}</span>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyUpi}
                    className="px-2.5 py-1 rounded-lg border border-champagne bg-white hover:bg-[#FAF7F2] text-[11px] font-semibold text-wine flex items-center gap-1 transition-colors"
                  >
                    {copiedUpi ? (
                      <>
                        <Check size={12} className="text-emerald-600" />
                        <span className="text-emerald-600">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy size={12} />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              <a
                href={upiIntentUrl}
                className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-[#512D38] via-[#6B3D4A] to-[#8C3A50] text-white text-xs font-semibold flex items-center justify-center gap-2 shadow-md transition-all sm:hidden border border-[#B69A70]/30"
              >
                <span>Open PhonePe / UPI App</span>
              </a>

              <form onSubmit={handleConfirmUtr} className="pt-2 border-t border-gray-100 space-y-2.5">
                <div>
                  <label className="block text-xs font-semibold text-gray-800 mb-1">
                    Enter 12-Digit UPI Reference / UTR Number *
                  </label>
                  <input
                    type="text"
                    maxLength={16}
                    value={utrNumber}
                    onChange={(e) => {
                      setUtrNumber(e.target.value);
                      setUtrError('');
                    }}
                    placeholder="e.g. 432109876543"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs font-mono font-semibold focus:outline-none focus:border-wine transition-colors"
                  />
                  {utrError && <p className="text-[11px] text-rose-500 mt-1 pl-1">{utrError}</p>}
                </div>

                <button
                  type="submit"
                  disabled={submittingUtr}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white text-xs font-semibold shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <Check size={15} />
                  <span>{submittingUtr ? 'Submitting Reference…' : 'Confirm Payment & Continue'}</span>
                </button>
              </form>
            </div>
          )}

          {/* SCREEN 3: SUCCESS CONFIRMATION RECEIPT */}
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
