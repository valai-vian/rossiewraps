import { Calendar, Minus, Plus, ShoppingBag, SlidersHorizontal, Star } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import React, { useMemo, useState } from 'react';
import { useStore } from '../context/StoreContext';
import {
  ARRANGEMENT_HOTSPOTS,
  CUSTOMER_TESTIMONIALS,
  STUDIO_IMAGES,
} from '../data/seedData';
import { formatINR } from '../utils/whatsappHelper';
import { InteractiveTiltCard } from './InteractiveTiltCard';
import { StudioImage } from './StudioImage';

export function SpotlightAndHotspots() {
  const {
    catalogItems,
    addReadyItemToCart,
    loadComboIntoBuilder,
    setAddonQty,
    setBuilderStep,
    showToast,
  } = useStore();

  const spotlightItem = useMemo(
    () =>
      catalogItems.find((i) => i.id === 'combo-royal-signature') ??
      catalogItems.find((i) => i.category === 'Ready-to-Ship Combos') ??
      catalogItems[0],
    [catalogItems]
  );

  const todayIso = useMemo(() => new Date().toISOString().split('T')[0], []);
  const [selectedDate, setSelectedDate] = useState<string>(todayIso);
  const [deliveryTier, setDeliveryTier] = useState<'local' | 'pan-india'>('local');
  const [qty, setQty] = useState<number>(1);
  const [activeHotspotId, setActiveHotspotId] = useState<string>(
    ARRANGEMENT_HOTSPOTS[0].id
  );
  const [spotlightSpot, setSpotlightSpot] = useState({ x: 50, y: 50, active: false });

  const activeHotspot =
    ARRANGEMENT_HOTSPOTS.find((h) => h.id === activeHotspotId) ??
    ARRANGEMENT_HOTSPOTS[0];

  const handleSpotlightAdd = () => {
    if (!spotlightItem || !spotlightItem.in_stock) return;
    for (let i = 0; i < qty; i += 1) {
      addReadyItemToCart(spotlightItem);
    }
    showToast(`Added ${qty} × ${spotlightItem.name} (Delivery ${selectedDate})`);
  };

  const handleSpotlightCustomize = () => {
    if (!spotlightItem) return;
    loadComboIntoBuilder(spotlightItem);
    document.getElementById('builder')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleAddHotspotToBuilder = (itemId: string, title: string) => {
    const matched = catalogItems.find((i) => i.id === itemId && i.in_stock);
    if (matched && matched.category !== 'Bouquet Bases') {
      setAddonQty(matched.id, 1);
      setBuilderStep(2);
    } else {
      setBuilderStep(1);
    }
    showToast(`Highlighted "${title}" in Custom Studio`);
    document.getElementById('builder')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSpotlightImageMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setSpotlightSpot({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
      active: true,
    });
  };

  return (
    <>
      {/* 1. Spotlight: "Our most-sent bouquet, right now." */}
      {spotlightItem && (
        <section className="py-16 md:py-20 bg-white border-t border-[#3D2322]/10">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="mb-8">
              <p className="text-xs font-medium tracking-wider uppercase text-[#3D2322]/55 mb-1.5">
                Studio Spotlight
              </p>
              <h2 className="text-3xl sm:text-4xl font-semibold text-[#3D2322] tracking-tight">
                Our most-sent bouquet, right now.
              </h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              <div className="lg:col-span-6 relative">
                <div
                  onMouseMove={handleSpotlightImageMove}
                  onMouseLeave={() =>
                    setSpotlightSpot((prev) => ({ ...prev, active: false }))
                  }
                  className="group relative aspect-[4/3] w-full rounded-2xl overflow-hidden bg-[#F7ECE6] border border-[#3D2322]/10 shadow-sm hover:shadow-xl transition-shadow duration-300"
                >
                  <StudioImage
                    src={spotlightItem.image_url}
                    alt={spotlightItem.name}
                    className="w-full h-full object-cover group-hover:scale-[1.06] transition-transform duration-500 ease-out"
                  />
                  {/* Tactile cursor light lens */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 transition-opacity duration-200"
                    style={{
                      opacity: spotlightSpot.active ? 1 : 0,
                      background: `radial-gradient(280px circle at ${spotlightSpot.x}% ${spotlightSpot.y}%, rgba(255,255,255,0.38), transparent 68%)`,
                    }}
                  />
                </div>
                <span className="absolute top-4 left-4 bg-white/95 text-[#3D2322] text-xs font-semibold px-3 py-1.5 rounded-full shadow-xs border border-[#3D2322]/10">
                  In high demand
                </span>
              </div>

              <div className="lg:col-span-6 space-y-5">
                <div>
                  <div className="flex items-center gap-1.5 text-xs text-[#3D2322]/70 mb-2">
                    <div className="flex items-center text-[#D49A2A]">
                      {[0, 1, 2, 3, 4].map((s) => (
                        <Star key={s} className="w-3.5 h-3.5 fill-current" />
                      ))}
                    </div>
                    <span className="font-semibold text-[#3D2322] tabular-nums">4.9</span>
                    <span>·</span>
                    <span>1k+ happy customers</span>
                  </div>

                  <h3 className="text-2xl sm:text-3xl font-semibold text-[#3D2322]">
                    {spotlightItem.name}
                  </h3>
                  <p className="text-xl font-semibold text-[#3D2322] tabular-nums mt-2">
                    {formatINR(spotlightItem.price)}
                  </p>
                  <p className="text-sm text-[#3D2322]/75 mt-3 leading-relaxed">
                    {spotlightItem.description} Hand-arranged fresh in Madurai with your handwritten card included.
                  </p>
                </div>

                {/* Delivery Date + Method Selector */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <div>
                    <label
                      htmlFor="spotlight-date"
                      className="flex items-center gap-1.5 text-xs font-medium text-[#3D2322]/75 mb-1.5"
                    >
                      <Calendar className="w-3.5 h-3.5" />
                      Delivery Date
                    </label>
                    <input
                      id="spotlight-date"
                      type="date"
                      min={todayIso}
                      value={selectedDate}
                      onChange={(e) => setSelectedDate(e.target.value)}
                      className="w-full rounded-xl border border-[#3D2322]/15 bg-[#FFFDF9] px-3.5 py-2.5 text-sm tabular-nums focus:outline-none focus:border-[#FF5C8A]"
                    />
                  </div>

                  <div>
                    <span className="block text-xs font-medium text-[#3D2322]/75 mb-1.5">
                      Delivery Zone
                    </span>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setDeliveryTier('local')}
                        className={`py-2 px-2.5 rounded-xl border text-xs font-medium studio-transition cursor-pointer ${
                          deliveryTier === 'local'
                            ? 'border-[#3D2322] bg-[#3D2322] text-white'
                            : 'border-[#3D2322]/15 bg-[#FFFDF9] text-[#3D2322] hover:border-[#3D2322]/35'
                        }`}
                      >
                        Madurai ₹60
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeliveryTier('pan-india')}
                        className={`py-2 px-2.5 rounded-xl border text-xs font-medium studio-transition cursor-pointer ${
                          deliveryTier === 'pan-india'
                            ? 'border-[#3D2322] bg-[#3D2322] text-white'
                            : 'border-[#3D2322]/15 bg-[#FFFDF9] text-[#3D2322] hover:border-[#3D2322]/35'
                        }`}
                      >
                        Pan-India ₹120
                      </button>
                    </div>
                  </div>
                </div>

                {/* Quantity + Add to Bag */}
                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <div className="inline-flex items-center border border-[#3D2322]/15 rounded-xl bg-[#FFFDF9] p-1">
                    <button
                      type="button"
                      onClick={() => setQty((q) => Math.max(1, q - 1))}
                      aria-label="Decrease spotlight quantity"
                      className="w-9 h-9 rounded-lg flex items-center justify-center hover:bg-[#3D2322]/5 active:scale-95 cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-8 text-center text-sm font-semibold tabular-nums">
                      {qty}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQty((q) => Math.min(10, q + 1))}
                      aria-label="Increase spotlight quantity"
                      className="w-9 h-9 rounded-lg flex items-center justify-center hover:bg-[#3D2322]/5 active:scale-95 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <motion.button
                    type="button"
                    whileHover={{ y: -2, scale: 1.02 }}
                    whileTap={{ scale: 0.97 }}
                    disabled={!spotlightItem.in_stock}
                    onClick={handleSpotlightAdd}
                    className="flex-1 min-w-[180px] py-3.5 px-6 rounded-xl bg-[#FF5C8A] hover:bg-[#EB4676] disabled:bg-[#3D2322]/20 text-white text-xs font-semibold tracking-wide uppercase inline-flex items-center justify-center gap-2 shadow-sm hover:shadow-md studio-transition cursor-pointer"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    {spotlightItem.in_stock
                      ? `Add to Bag · ${formatINR(spotlightItem.price * qty)}`
                      : 'Currently Sold Out'}
                  </motion.button>

                  <motion.button
                    type="button"
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={handleSpotlightCustomize}
                    className="py-3.5 px-4 rounded-xl border border-[#3D2322]/15 hover:border-[#3D2322]/40 text-xs font-semibold text-[#3D2322] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5" />
                    Customize
                  </motion.button>
                </div>

                <p className="text-xs text-[#3D2322]/60">
                  Prepaid orders only · No cancellation · No refund · Same-day dispatch available in Madurai
                </p>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 2. "What our customers say" with Tactile Cursor Tilt */}
      <section className="py-16 md:py-20 bg-[#FFFDF9] border-t border-[#3D2322]/10">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-xl mx-auto mb-12">
            <h2 className="text-3xl sm:text-4xl font-semibold text-[#3D2322] tracking-tight">
              What our customers say
            </h2>
            <p className="text-sm text-[#3D2322]/65 mt-2">
              Real orders, real moments · 1k+ happy customers from Madurai &amp; across India
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {CUSTOMER_TESTIMONIALS.map((item) => (
              <InteractiveTiltCard
                key={item.name}
                maxTilt={5}
                glowColor="rgba(255, 92, 138, 0.10)"
                className="bg-white border border-[#3D2322]/10 hover:border-[#FF5C8A]/35 rounded-2xl p-6 flex flex-col justify-between gap-5 hover:shadow-md"
              >
                <p className="relative z-20 text-sm text-[#3D2322]/85 leading-relaxed">
                  {item.quote}
                </p>
                <footer className="relative z-20 flex items-center gap-3 pt-3 border-t border-[#3D2322]/8">
                  <div className="w-9 h-9 rounded-full bg-[#F8DCE4] text-[#3D2322] font-semibold text-xs flex items-center justify-center shrink-0">
                    {item.name.slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-[#3D2322]">
                      {item.name}
                    </p>
                    <p className="text-[11px] text-[#3D2322]/60">{item.city}</p>
                  </div>
                </footer>
              </InteractiveTiltCard>
            ))}
          </div>
        </div>
      </section>

      {/* 3. "Explore the arrangement" Interactive Cursor Hotspot Diagram */}
      <section className="py-16 md:py-20 bg-[#FAF5EF] border-t border-[#3D2322]/10">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-medium tracking-wider uppercase text-[#FF5C8A] mb-1.5">
                Anatomy of a Rossie Wrap
              </p>
              <h2 className="text-3xl sm:text-4xl font-semibold text-[#3D2322] tracking-tight">
                Explore the arrangement
              </h2>
            </div>
            <p className="text-sm text-[#3D2322]/70 max-w-sm">
              Hover or tap any pin on the bouquet to inspect how Bhavana &amp; Charu layer treats, jewelry, and lights inside.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Interactive Image Stage with On-Photo Floating Callout */}
            <div className="lg:col-span-8 relative rounded-2xl overflow-hidden border border-[#3D2322]/10 bg-white shadow-sm aspect-[4/3]">
              <StudioImage
                src={STUDIO_IMAGES.hero}
                alt="Interactive Rossie Wraps bouquet arrangement"
                className="w-full h-full object-cover"
              />

              {/* Floating On-Image Tooltip near Active Hotspot */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeHotspot.id}
                  initial={{ opacity: 0, y: 6, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 4, scale: 0.96 }}
                  transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                  style={{
                    left: `${Math.min(Math.max(activeHotspot.xPercent, 22), 76)}%`,
                    top: `${Math.max(activeHotspot.yPercent - 12, 16)}%`,
                  }}
                  className="hidden sm:block absolute -translate-x-1/2 -translate-y-full z-20 w-56 rounded-xl bg-[#FFFDF9]/96 backdrop-blur-sm border border-[#3D2322]/15 p-3 shadow-lg pointer-events-none"
                >
                  <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-[#FF5C8A]">
                    <span className="truncate">{activeHotspot.title}</span>
                    <span className="tabular-nums shrink-0 text-[#3D2322]">
                      {formatINR(activeHotspot.price)}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#3D2322]/75 mt-1 line-clamp-2 leading-snug">
                    {activeHotspot.subtitle}
                  </p>
                </motion.div>
              </AnimatePresence>

              {ARRANGEMENT_HOTSPOTS.map((spot) => {
                const isActive = spot.id === activeHotspot.id;
                return (
                  <motion.button
                    key={spot.id}
                    type="button"
                    aria-label={`Inspect ${spot.title}`}
                    onMouseEnter={() => setActiveHotspotId(spot.id)}
                    onClick={() => setActiveHotspotId(spot.id)}
                    whileHover={{ scale: 1.18 }}
                    whileTap={{ scale: 0.92 }}
                    style={{
                      left: `${spot.xPercent}%`,
                      top: `${spot.yPercent}%`,
                    }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full flex items-center justify-center shadow-md studio-transition cursor-pointer ${
                      isActive
                        ? 'bg-[#FF5C8A] text-white scale-110 ring-4 ring-white/95'
                        : 'bg-white text-[#3D2322] hover:bg-[#3D2322] hover:text-white ring-2 ring-white/85'
                    }`}
                  >
                    <Plus
                      className={`w-4 h-4 studio-transition ${
                        isActive ? 'rotate-45' : ''
                      }`}
                    />
                  </motion.button>
                );
              })}
            </div>

            {/* Active Hotspot Detail Card */}
            <div className="lg:col-span-4 space-y-4">
              <div className="bg-white border border-[#3D2322]/12 rounded-2xl p-6 shadow-xs space-y-4">
                <div className="flex items-center justify-between text-xs text-[#3D2322]/60">
                  <span>Selected Detail</span>
                  <span className="font-semibold text-[#3D2322] tabular-nums">
                    Starts at {formatINR(activeHotspot.price)}
                  </span>
                </div>

                <div>
                  <h3 className="text-xl font-semibold text-[#3D2322]">
                    {activeHotspot.title}
                  </h3>
                  <p className="text-sm text-[#3D2322]/75 mt-2 leading-relaxed">
                    {activeHotspot.subtitle}
                  </p>
                </div>

                <motion.button
                  type="button"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() =>
                    handleAddHotspotToBuilder(
                      activeHotspot.itemId,
                      activeHotspot.title
                    )
                  }
                  className="w-full py-3 px-4 rounded-xl bg-[#3D2322] hover:bg-[#2A1716] text-white text-xs font-semibold studio-transition cursor-pointer"
                >
                  Add This Element to My Bouquet
                </motion.button>
              </div>

              {/* Quick Pin List (Hover-Synchronized!) */}
              <div className="bg-white border border-[#3D2322]/10 rounded-2xl p-4 space-y-1.5">
                {ARRANGEMENT_HOTSPOTS.map((spot) => {
                  const selected = spot.id === activeHotspot.id;
                  return (
                    <button
                      key={spot.id}
                      type="button"
                      onMouseEnter={() => setActiveHotspotId(spot.id)}
                      onClick={() => setActiveHotspotId(spot.id)}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs text-left studio-transition cursor-pointer ${
                        selected
                          ? 'bg-[#FF5C8A]/12 text-[#3D2322] font-semibold translate-x-1'
                          : 'text-[#3D2322]/75 hover:bg-[#FAF5EF]'
                      }`}
                    >
                      <span className="truncate">{spot.title}</span>
                      <span className="tabular-nums shrink-0 ml-2">
                        {formatINR(spot.price)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
