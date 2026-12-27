'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { useParams, useSearchParams, Link, useNavigate } from '../lib/router-compat';
import {
  ArrowLeft, Clock, Edit3, ShieldCheck, Check, Lock
} from 'lucide-react';
import templates from '../data/templates';
import { useAuth } from '../context/AuthContext';
import PaymentModal from '../components/payment/PaymentModal';
import siteConfig, { getPlanConfig } from '../../lib/siteConfig';

export default function BuyTemplate() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  // Find template by id or alias, or default to the first one
  const selectedTemplate =
    templates.find((t) => t.id === id || t.alias === id || t.aliases?.includes(id)) ||
    templates[0];

  const templateDisplayName =
    id === 'rose-watercolor' || id === 'rose-invitation'
      ? 'Rose - Watercolor'
      : selectedTemplate.name;

  const planParam = searchParams.get('plan') || searchParams.get('package') || 'signature';
  const planCfg = getPlanConfig(planParam);
  const initialAddon = searchParams.get('addon') || 'none';
  const [guestAddon, setGuestAddon] = useState(initialAddon);
  const [coupon, setCoupon] = useState('');
  const [couponApplied, setCouponApplied] = useState(false);
  const [couponError, setCouponError] = useState('');
  const [payingOnline, setPayingOnline] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);

  const basePrice = planCfg.priceInr;
  const addonCost = guestAddon === '50' ? 249 : guestAddon === '500' ? 1499 : 0;
  const minPlanPrice = siteConfig.plans.starter.priceInr;
  const canApplyCoupon = basePrice + addonCost - 150 >= minPlanPrice;
  const effectiveCouponApplied = couponApplied && canApplyCoupon;
  const couponDiscount = effectiveCouponApplied ? 150 : 0;
  const finalTotal = Math.max(0, basePrice + addonCost - couponDiscount);

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    setCouponError('');
    if (!coupon.trim()) return;
    if (!canApplyCoupon) {
      setCouponApplied(false);
      setCouponError(`Coupons apply on Signature, Luxury, or orders above ₹${minPlanPrice + 149}.`);
      return;
    }
    if (coupon.trim().toUpperCase() === 'SPECIAL50' || coupon.trim().toUpperCase() === 'VOW2026') {
      setCouponApplied(true);
    } else {
      setCouponApplied(false);
      setCouponError('Invalid coupon code');
    }
  };

  const handleBuyAndEdit = () => {
    if (!user) {
      const returnTo = `/buy/${selectedTemplate.id}?plan=${planCfg.id}`;
      navigate(`/login?from=${encodeURIComponent(returnTo)}`);
      return;
    }
    setShowPaymentModal(true);
  };

  return (
    <div className="pt-24 pb-24 min-h-screen bg-[#FAF7F2] font-body text-charcoal">
      <div className="container-custom mx-auto px-4 sm:px-6 lg:px-8 max-w-6xl">
        {/* Top Breadcrumb Link */}
        <div className="mb-4">
          <Link
            to={`/templates/${selectedTemplate.id}`}
            className="px-3.5 py-1.5 rounded-full border border-gray-200 text-xs font-semibold text-gray-700 bg-white hover:bg-gray-50 inline-flex items-center gap-1.5 shadow-2xs transition-all"
          >
            <ArrowLeft size={13} />
            <span>Keep editing</span>
          </Link>
        </div>

        {/* Page Heading & Trust Badges */}
        <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-widest text-[#512D38] block mb-1">
              WEDDING • YOUR INVITATION
            </span>
            <h1 className="font-heading text-3xl sm:text-4xl font-bold text-gray-900 tracking-tight mb-2">
              {templateDisplayName}
            </h1>
            <p className="text-xs sm:text-sm text-gray-500 max-w-xl leading-relaxed">
              Everything you edited stays exactly as it is - it all unlocks the moment you buy.
            </p>
          </div>

          {/* 3 Trust Badges */}
          <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-gray-600">
            <span className="inline-flex items-center gap-1.5">
              <Clock size={15} className="text-[#B69A70]" />
              <span>Valid {planCfg.windowMonths} months</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Edit3 size={15} className="text-[#B69A70]" />
              <span>Keep editing after you buy</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck size={15} className="text-[#B69A70]" />
              <span>Secure payment</span>
            </span>
          </div>
        </div>

        {/* Split 2-Column Grid (Left: Preview & Inclusions; Right: Order Summary) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column (7 Cols) */}
          <div className="lg:col-span-7 space-y-6">
            {/* Template Large Image Preview */}
            <div className="bg-white rounded-3xl border border-gray-100 shadow-[0_2px_12px_rgba(0,0,0,0.03)] overflow-hidden aspect-[16/10] relative">
              <Image
                src={selectedTemplate.image || '/templates/mor-pankh/palace/cover-landscape.webp'}
                alt={`${templateDisplayName} wedding invitation preview`}
                width={800}
                height={500}
                className="w-full h-full object-cover"
              />
            </div>

            {/* INCLUDED WITH YOUR INVITATION Card */}
            <div className="bg-white rounded-3xl border border-gray-100 p-6 sm:p-8 shadow-[0_2px_12px_rgba(0,0,0,0.03)]">
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-5">
                INCLUDED WITH YOUR INVITATION
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm text-gray-700">
                <div className="flex items-start gap-2.5">
                  <span className="text-[#B69A70] font-bold text-base leading-none">✓</span>
                  <span>1 open link for your entire guest list</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <span className="text-[#B69A70] font-bold text-base leading-none">✓</span>
                  <span>Diya reveal, wedding music, maps and calendar</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <span className="text-[#B69A70] font-bold text-base leading-none">✓</span>
                  <span>{planCfg.namedLinks} named {planCfg.namedLinks === 1 ? 'link' : 'links'} for your closest families</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <span className="text-[#B69A70] font-bold text-base leading-none">✓</span>
                  <span>{planCfg.liveUpdates === 'unlimited' ? 'Unlimited live updates' : `${planCfg.liveUpdates} live ${planCfg.liveUpdates === 1 ? 'update' : 'updates'} included`}</span>
                </div>
              </div>

              <p className="text-xs text-gray-400 mt-6 pt-5 border-t border-gray-100 leading-relaxed">
                Live updates valid for {planCfg.windowMonths} months from publishing — edit and push changes live anytime without resending.
              </p>
            </div>
          </div>

          {/* Right Column: ORDER SUMMARY Card */}
          <div className="lg:col-span-5">
            <div className="bg-white rounded-3xl border border-gray-100 p-6 sm:p-7 shadow-[0_4px_20px_rgba(0,0,0,0.04)] space-y-5">
              {/* Card Header */}
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-3">
                  ORDER SUMMARY
                </h3>
                <div className="flex items-center gap-3 pb-4 border-b border-gray-100">
                  <div className="w-12 h-12 rounded-xl bg-gray-100 overflow-hidden shrink-0 border border-gray-200 relative">
                    <Image
                      src={selectedTemplate.image || '/templates/mor-pankh/palace/cover-landscape.webp'}
                      alt={`${templateDisplayName} thumbnail`}
                      width={48}
                      height={48}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <h4 className="font-heading text-base font-bold text-gray-900 leading-tight">
                      {templateDisplayName} · {planCfg.name}
                    </h4>
                    <p className="text-xs text-gray-400">
                      Invitation • valid {planCfg.windowMonths} months
                    </p>
                  </div>
                </div>
              </div>

              {/* Line Items */}
              <div className="space-y-2.5 text-xs">
                <div className="flex items-center justify-between text-gray-700">
                  <span>{planCfg.name} Plan</span>
                  <div className="flex items-center gap-1.5">
                    <span className="font-semibold text-gray-900">{planCfg.priceDisplay}</span>
                  </div>
                </div>
                <div className="flex items-center justify-between text-gray-700">
                  <span>{planCfg.namedLinks} named {planCfg.namedLinks === 1 ? 'link' : 'links'}</span>
                  <span className="font-semibold text-emerald-600">Included</span>
                </div>
                <div className="flex items-center justify-between text-gray-700">
                  <span>GST</span>
                  <span className="font-semibold text-emerald-600">Included</span>
                </div>
                <p className="text-[11px] text-gray-500">{siteConfig.gstNote}</p>
              </div>

              {/* Want to greet guests by name? Option */}
              <div className="pt-4 border-t border-gray-100">
                <div className="flex items-center justify-between mb-1.5">
                  <h4 className="font-bold text-xs text-gray-900">
                    Want to greet guests by name?
                  </h4>
                  <span className="text-[10px] font-bold text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full uppercase tracking-wider">
                    OPTIONAL
                  </span>
                </div>
                <p className="text-[11px] text-gray-500 leading-relaxed mb-3">
                  Everyone opens the same invitation link. A personalized guest gets their own instead, which opens with their name on it. Add more now, or anytime later from your dashboard.
                </p>

                {/* 3 Radio Options */}
                <div className="space-y-2 text-xs">
                  <label
                    onClick={() => setGuestAddon('none')}
                    className={`block p-3 rounded-2xl border cursor-pointer transition-all ${
                      guestAddon === 'none'
                        ? 'border-[#512D38] bg-[#FAF7F2] ring-1 ring-[#512D38]'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-0.5">
                      <div className="flex items-center gap-2">
                        <input
                          type="radio"
                          name="checkoutAddon"
                          checked={guestAddon === 'none'}
                          onChange={() => setGuestAddon('none')}
                          className="accent-[#512D38]"
                        />
                        <span className="font-bold text-gray-800">Not now</span>
                      </div>
                      <span className="font-semibold text-gray-700">₹0</span>
                    </div>
                    <p className="text-[11px] text-gray-400 pl-5">
                      Keep the {planCfg.namedLinks} named {planCfg.namedLinks === 1 ? 'guest link' : 'guest links'} that come with {planCfg.name}.
                    </p>
                  </label>

                  <label
                    onClick={() => setGuestAddon('50')}
                    className={`block p-3 rounded-2xl border cursor-pointer transition-all ${
                      guestAddon === '50'
                        ? 'border-[#512D38] bg-[#FAF7F2] ring-1 ring-[#512D38]'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-0.5">
                      <div className="flex items-center gap-2">
                        <input
                          type="radio"
                          name="checkoutAddon"
                          checked={guestAddon === '50'}
                          onChange={() => setGuestAddon('50')}
                          className="accent-[#512D38]"
                        />
                        <span className="font-bold text-gray-800">50 Guests</span>
                      </div>
                      <span className="font-semibold text-gray-700">+₹249</span>
                    </div>
                    <p className="text-[11px] text-gray-400 pl-5">
                      Personalize invitations for up to 50 guests.
                    </p>
                  </label>

                  <label
                    onClick={() => setGuestAddon('500')}
                    className={`block p-3 rounded-2xl border cursor-pointer transition-all ${
                      guestAddon === '500'
                        ? 'border-[#512D38] bg-[#FAF7F2] ring-1 ring-[#512D38]'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-0.5">
                      <div className="flex items-center gap-2">
                        <input
                          type="radio"
                          name="checkoutAddon"
                          checked={guestAddon === '500'}
                          onChange={() => setGuestAddon('500')}
                          className="accent-[#512D38]"
                        />
                        <span className="font-bold text-gray-800">500 Guests</span>
                      </div>
                      <span className="font-semibold text-gray-700">+₹1,499</span>
                    </div>
                    <p className="text-[11px] text-gray-400 pl-5">
                      Personalize invitations for up to 500 guests.
                    </p>
                  </label>
                </div>
              </div>

              {/* Coupon Code Input */}
              <div className="pt-3 border-t border-gray-100">
                <form onSubmit={handleApplyCoupon} className="flex gap-2">
                  <input
                    type="text"
                    placeholder="COUPON CODE"
                    value={coupon}
                    onChange={(e) => setCoupon(e.target.value)}
                    className="flex-1 px-3.5 py-2 rounded-xl border border-gray-200 text-xs uppercase tracking-wider font-semibold focus:outline-none focus:border-[#512D38]"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-xs font-semibold text-gray-700 transition-colors"
                  >
                    Apply
                  </button>
                </form>
                {effectiveCouponApplied && (
                  <p className="text-[11px] text-emerald-600 mt-1 pl-1">
                    Coupon applied! ₹150 discount added.
                  </p>
                )}
                {couponError && (
                  <p className="text-[11px] text-rose-500 mt-1 pl-1">
                    {couponError}
                  </p>
                )}
              </div>

              <div className="pt-4 border-t border-gray-100 flex items-center justify-between">
                <span className="text-xs font-bold text-gray-800">TOTAL</span>
                <span className="font-heading text-2xl font-bold text-gray-900">
                  ₹{finalTotal.toLocaleString('en-IN')}
                </span>
              </div>

              {/* Main Primary Buy Button */}
              <button
                type="button"
                disabled={payingOnline}
                onClick={handleBuyAndEdit}
                className="w-full py-3.5 rounded-full bg-gradient-to-r from-[#512D38] via-[#6B3D4A] to-[#8C3A50] hover:from-[#3E212A] hover:to-[#732F42] text-white font-semibold text-xs sm:text-sm shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 disabled:opacity-50 border border-[#B69A70]/30"
              >
                <span>Buy &amp; keep editing - ₹{finalTotal.toLocaleString('en-IN')}</span>
              </button>

              {/* Razorpay Trust Badge */}
              <div className="flex items-center justify-center gap-1.5 text-[11px] text-gray-400 pt-1">
                <Lock size={12} />
                <span>Secure checkout powered by Razorpay · UPI, Cards &amp; NetBanking</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <PaymentModal
        isOpen={showPaymentModal}
        onClose={() => setShowPaymentModal(false)}
        amount={finalTotal}
        templateId={selectedTemplate.id}
        packageId={planCfg.id}
        guestAddon={guestAddon}
        couponCode={effectiveCouponApplied ? coupon.trim().toUpperCase() : ''}
        windowMonths={planCfg.windowMonths}
        userEmail={user?.email || ''}
        templateName={templateDisplayName}
        onPaymentSuccess={(res) => {
          if (res?.invitationId) {
            navigate(`/dashboard/invitations/${res.invitationId}/edit?payment=success`);
          } else {
            navigate('/dashboard?payment=success');
          }
        }}
      />
    </div>
  );
}
