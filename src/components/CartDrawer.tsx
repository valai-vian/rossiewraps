import {
  CheckCircle2,
  ExternalLink,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { useStore } from '../context/StoreContext';
import { DeliveryType, OrderRecord } from '../types';
import { buildStudioWhatsAppUrl, formatINR } from '../utils/whatsappHelper';
import { StudioImage } from './StudioImage';

const OCCASIONS = [
  'Birthday',
  'Anniversary',
  "Valentine's",
  'Just Because',
  'Festive / Rakhi',
];

export function CartDrawer() {
  const {
    cart,
    isCartOpen,
    setIsCartOpen,
    cartSubtotal,
    updateCartQty,
    removeFromCart,
    submitOrder,
  } = useStore();

  const todayIso = useMemo(() => new Date().toISOString().split('T')[0], []);

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [occasion, setOccasion] = useState('Birthday');
  const [deliveryDate, setDeliveryDate] = useState(todayIso);
  const [deliveryType, setDeliveryType] = useState<DeliveryType>(
    'Local Delivery / Pickup'
  );
  const [address, setAddress] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<{
    order: OrderRecord;
    whatsappUrl: string;
  } | null>(null);

  const deliveryFee = deliveryType === 'Pan-India Shipping' ? 120 : 60;
  const grandTotal = cartSubtotal + (cart.length > 0 ? deliveryFee : 0);

  if (!isCartOpen) return null;

  const handleClose = () => {
    setIsCartOpen(false);
    if (confirmedOrder) {
      setConfirmedOrder(null);
    }
  };

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (cart.length === 0) {
      setFormError('Your bag is empty. Add a bouquet or gift item first.');
      return;
    }

    if (customerName.trim().length < 2) {
      setFormError('Please enter your full name.');
      return;
    }

    const digits = customerPhone.replace(/\D/g, '');
    if (digits.length < 10) {
      setFormError('Please enter a valid 10-digit WhatsApp phone number.');
      return;
    }

    if (!deliveryDate) {
      setFormError('Please choose a preferred delivery date.');
      return;
    }

    if (address.trim().length < 8) {
      setFormError('Please enter your full delivery address and pincode.');
      return;
    }

    setIsSubmitting(true);
    try {
      const savedOrder = await submitOrder({
        customerName,
        customerPhone,
        occasion,
        deliveryDate,
        deliveryType,
        address,
      });

      const whatsappUrl = buildStudioWhatsAppUrl(savedOrder);
      setConfirmedOrder({ order: savedOrder, whatsappUrl });

      // Trigger external WhatsApp link safely via anchor element
      const link = document.createElement('a');
      link.href = whatsappUrl;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#3D2322]/40 backdrop-blur-[2px]"
        onClick={handleClose}
        aria-hidden="true"
      />

      {/* Drawer Panel */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Shopping Bag & Checkout"
        className="relative w-full max-w-lg bg-[#FFFDF9] h-full shadow-2xl border-l border-[#3D2322]/10 flex flex-col"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#3D2322]/10 bg-white">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#FF5C8A]" />
            <h2 className="text-lg font-semibold text-[#3D2322]">
              {confirmedOrder ? 'Order Confirmed' : 'Your Studio Bag'}
            </h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close bag"
            className="w-9 h-9 rounded-lg flex items-center justify-center text-[#3D2322]/70 hover:bg-[#3D2322]/5 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
          {confirmedOrder ? (
            <div className="bg-white border border-[#3D2322]/10 rounded-2xl p-6 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#E6F7ED] text-[#1D6B42] flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-medium text-[#1D6B42]">
                    Saved to Studio Order Log
                  </p>
                  <h3 className="text-xl font-semibold text-[#3D2322]">
                    Order {confirmedOrder.order.order_code}
                  </h3>
                </div>
              </div>

              <p className="text-sm text-[#3D2322]/80 leading-relaxed">
                Thank you, <strong>{confirmedOrder.order.customer_name}</strong>! Your bouquet order for{' '}
                <strong>{confirmedOrder.order.delivery_date}</strong> (Total:{' '}
                <strong className="tabular-nums">
                  {formatINR(confirmedOrder.order.total_amount)}
                </strong>
                ) has been logged. Tap below if WhatsApp did not open automatically.
              </p>

              <a
                href={confirmedOrder.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3.5 px-5 rounded-xl bg-[#216E45] hover:bg-[#1A5837] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 studio-transition"
              >
                Open WhatsApp Receipt
                <ExternalLink className="w-4 h-4" />
              </a>

              <button
                type="button"
                onClick={handleClose}
                className="w-full py-2.5 px-4 rounded-xl border border-[#3D2322]/15 text-xs font-medium text-[#3D2322] hover:bg-[#3D2322]/5 cursor-pointer"
              >
                Continue Browsing Studio
              </button>
            </div>
          ) : cart.length === 0 ? (
            <div className="py-16 text-center space-y-3">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-[#F7ECE6] flex items-center justify-center text-[#FF5C8A]">
                <ShoppingBag className="w-6 h-6" />
              </div>
              <p className="text-base font-semibold text-[#3D2322]">
                Your studio bag is empty
              </p>
              <p className="text-sm text-[#3D2322]/65 max-w-xs mx-auto">
                Build a custom bouquet with chocolates, earrings &amp; plushies, or pick a ready-to-ship combo.
              </p>
              <button
                type="button"
                onClick={handleClose}
                className="mt-2 px-5 py-2.5 rounded-xl bg-[#FF5C8A] text-white text-xs font-semibold cursor-pointer"
              >
                Start Crafting
              </button>
            </div>
          ) : (
            <>
              {/* Cart Line Items */}
              <div className="space-y-3.5">
                {cart.map((item) => (
                  <div
                    key={item.cartItemId}
                    className="bg-white border border-[#3D2322]/10 rounded-xl p-4 flex gap-3.5"
                  >
                    <div className="w-18 h-18 rounded-lg overflow-hidden shrink-0 bg-[#F7ECE6]">
                      <StudioImage
                        src={item.image_url}
                        alt={item.title}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="text-[11px] font-medium text-[#FF5C8A]">
                            {item.type === 'custom' ? 'Custom Bouquet' : 'Ready-to-Ship'}
                          </span>
                          <h4 className="text-sm font-semibold text-[#3D2322]">
                            {item.title}
                          </h4>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.cartItemId)}
                          aria-label={`Remove ${item.title}`}
                          className="text-[#3D2322]/45 hover:text-[#B42318] p-1 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Custom Bouquet Breakdown */}
                      {item.type === 'custom' && item.customDetails && (
                        <div className="mt-2 pt-2 border-t border-[#3D2322]/8 text-xs text-[#3D2322]/75 space-y-1">
                          <p>
                            Base: {item.customDetails.baseName} · Wrap:{' '}
                            {item.customDetails.wrapStyleName}
                          </p>
                          {item.customDetails.addons.length > 0 && (
                            <p>
                              Goodies:{' '}
                              {item.customDetails.addons
                                .map((a) => `${a.name} ×${a.quantity}`)
                                .join(', ')}
                            </p>
                          )}
                          {item.customDetails.giftCardNote && (
                            <p className="italic">
                              Note: “{item.customDetails.giftCardNote}”
                            </p>
                          )}
                          {item.customDetails.specialWishes && (
                            <p>Wishes: {item.customDetails.specialWishes}</p>
                          )}
                          {item.customDetails.referenceImageUrl && (
                            <div className="flex items-center gap-2 pt-1">
                              <img
                                src={item.customDetails.referenceImageUrl}
                                alt="Reference upload"
                                className="w-9 h-9 rounded object-cover border border-[#3D2322]/15"
                              />
                              <span className="text-[11px] text-[#1D6B42]">
                                Reference photo attached
                              </span>
                            </div>
                          )}
                        </div>
                      )}

                      <div className="flex items-center justify-between mt-3">
                        <div className="inline-flex items-center gap-1 border border-[#3D2322]/15 rounded-lg p-0.5 bg-[#FFFDF9]">
                          <button
                            type="button"
                            onClick={() =>
                              updateCartQty(item.cartItemId, item.quantity - 1)
                            }
                            aria-label="Decrease quantity"
                            className="w-7 h-7 rounded flex items-center justify-center hover:bg-[#3D2322]/5 cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-6 text-center text-xs font-semibold tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateCartQty(item.cartItemId, item.quantity + 1)
                            }
                            aria-label="Increase quantity"
                            className="w-7 h-7 rounded flex items-center justify-center hover:bg-[#3D2322]/5 cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        <span className="text-sm font-semibold text-[#3D2322] tabular-nums">
                          {formatINR(item.unitPrice * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Delivery Method & Checkout Form */}
              <form
                id="checkout-form"
                onSubmit={handleCheckoutSubmit}
                className="bg-white border border-[#3D2322]/10 rounded-2xl p-5 space-y-4"
              >
                <h3 className="text-base font-semibold text-[#3D2322]">
                  Delivery &amp; WhatsApp Confirmation
                </h3>

                {/* Delivery Type */}
                <div className="grid grid-cols-2 gap-2.5">
                  {(
                    [
                      {
                        label: 'Local Delivery / Pickup',
                        fee: 60,
                      },
                      {
                        label: 'Pan-India Shipping',
                        fee: 120,
                      },
                    ] as const
                  ).map((opt) => {
                    const active = deliveryType === opt.label;
                    return (
                      <button
                        key={opt.label}
                        type="button"
                        onClick={() => setDeliveryType(opt.label)}
                        className={`p-3 rounded-xl border text-left studio-transition cursor-pointer ${
                          active
                            ? 'border-[#FF5C8A] bg-[#FF5C8A]/[0.05]'
                            : 'border-[#3D2322]/12 hover:border-[#3D2322]/30'
                        }`}
                      >
                        <p className="text-xs font-semibold text-[#3D2322]">
                          {opt.label}
                        </p>
                        <p className="text-xs text-[#3D2322]/65 tabular-nums mt-0.5">
                          {formatINR(opt.fee)}
                        </p>
                      </button>
                    );
                  })}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-[#3D2322]/80 mb-1">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Priya Menon"
                      className="w-full rounded-lg border border-[#3D2322]/15 bg-[#FFFDF9] px-3 py-2 text-sm focus:outline-none focus:border-[#FF5C8A]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#3D2322]/80 mb-1">
                      WhatsApp Phone *
                    </label>
                    <input
                      type="tel"
                      required
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="98401 23456"
                      className="w-full rounded-lg border border-[#3D2322]/15 bg-[#FFFDF9] px-3 py-2 text-sm tabular-nums focus:outline-none focus:border-[#FF5C8A]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-[#3D2322]/80 mb-1">
                      Occasion
                    </label>
                    <select
                      value={occasion}
                      onChange={(e) => setOccasion(e.target.value)}
                      className="w-full rounded-lg border border-[#3D2322]/15 bg-[#FFFDF9] px-3 py-2 text-sm focus:outline-none focus:border-[#FF5C8A]"
                    >
                      {OCCASIONS.map((occ) => (
                        <option key={occ} value={occ}>
                          {occ}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#3D2322]/80 mb-1">
                      Delivery Date *
                    </label>
                    <input
                      type="date"
                      required
                      min={todayIso}
                      value={deliveryDate}
                      onChange={(e) => setDeliveryDate(e.target.value)}
                      className="w-full rounded-lg border border-[#3D2322]/15 bg-[#FFFDF9] px-3 py-2 text-sm tabular-nums focus:outline-none focus:border-[#FF5C8A]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#3D2322]/80 mb-1">
                    Full Delivery Address &amp; Pincode *
                  </label>
                  <textarea
                    rows={2}
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="House/Flat No, Street, Landmark, City & Pincode"
                    className="w-full rounded-lg border border-[#3D2322]/15 bg-[#FFFDF9] px-3 py-2 text-sm focus:outline-none focus:border-[#FF5C8A]"
                  />
                </div>

                {formError && (
                  <p className="text-xs font-medium text-[#B42318] bg-[#B42318]/8 px-3 py-2 rounded-lg">
                    {formError}
                  </p>
                )}
              </form>
            </>
          )}
        </div>

        {/* Sticky Footer Totals & CTA */}
        {!confirmedOrder && cart.length > 0 && (
          <div className="border-t border-[#3D2322]/10 bg-white px-6 py-4 space-y-3">
            <div className="space-y-1 text-xs text-[#3D2322]/75">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="tabular-nums font-medium text-[#3D2322]">
                  {formatINR(cartSubtotal)}
                </span>
              </div>
              <div className="flex justify-between">
                <span>
                  {deliveryType === 'Local Delivery / Pickup'
                    ? 'Madurai Local / Pickup'
                    : deliveryType}
                </span>
                <span className="tabular-nums font-medium text-[#3D2322]">
                  {formatINR(deliveryFee)}
                </span>
              </div>
            </div>

            <div className="flex items-baseline justify-between pt-2 border-t border-[#3D2322]/10">
              <span className="text-sm font-semibold text-[#3D2322]">Total Payable (Prepaid)</span>
              <span className="text-xl font-semibold text-[#3D2322] tabular-nums">
                {formatINR(grandTotal)}
              </span>
            </div>

            <p className="text-[11px] text-[#3D2322]/65 text-center">
              Studio Policy: Prepaid orders only · No cancellation · No refund
            </p>

            <button
              type="submit"
              form="checkout-form"
              disabled={isSubmitting}
              className="w-full py-3.5 px-5 rounded-xl bg-[#FF5C8A] hover:bg-[#EB4676] disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 studio-transition cursor-pointer"
            >
              {isSubmitting
                ? 'Saving Order...'
                : 'Proceed & Confirm Order on WhatsApp'}
              <ExternalLink className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
