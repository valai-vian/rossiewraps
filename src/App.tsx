import { CheckCircle2, ExternalLink, MapPin, ShoppingBag } from 'lucide-react';
import { MotionConfig } from 'motion/react';
import React, { useState } from 'react';
import { AdminDashboard } from './components/AdminDashboard';
import { BouquetBuilder } from './components/BouquetBuilder';
import { CartDrawer } from './components/CartDrawer';
import { CatalogGrid } from './components/CatalogGrid';
import { OccasionHero } from './components/OccasionHero';
import { SpotlightAndHotspots } from './components/SpotlightAndHotspots';
import { ThreeStepShowcase } from './components/ThreeStepShowcase';
import { StoreProvider, useStore } from './context/StoreContext';
import { BRAND_INFO } from './data/seedData';
import { formatINR } from './utils/whatsappHelper';

function StudioShell() {
  const { cartCount, cartSubtotal, setIsCartOpen, toastMessage, showToast } = useStore();
  const [view, setView] = useState<'storefront' | 'admin'>(() =>
    window.location.pathname === '/admin' ? 'admin' : 'storefront'
  );
  const [vipContact, setVipContact] = useState('');

  const navigateToSection = (sectionId: string) => {
    if (view !== 'storefront') {
      setView('storefront');
      window.setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
      return;
    }
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleVipSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!vipContact.trim()) return;
    setVipContact('');
    showToast('Subscribed to Rossie Wraps fresh bouquet drops!');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FFFDF9] text-[#3D2322]">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 bg-[#FFFDF9]/95 backdrop-blur-sm border-b border-[#3D2322]/10">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Wordmark with Circular Rossie Wraps Seal */}
          <button
            type="button"
            onClick={() => {
              setView('storefront');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span className="w-8 h-8 rounded-full overflow-hidden border border-[#3D2322]/15 bg-[#FFFDF9] shrink-0">
              <img
                src={BRAND_INFO.logoUrl}
                alt="Rossie Wraps Bouquet Studio logo"
                className="w-full h-full object-cover scale-[1.16]"
              />
            </span>
            <span className="font-editorial text-xl font-semibold tracking-tight text-[#3D2322]">
              {BRAND_INFO.name}
            </span>
          </button>

          {/* Zone 2: 4 single-line nav links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#3D2322]/75"
          >
            <button
              type="button"
              onClick={() => navigateToSection('builder')}
              className="hover:text-[#3D2322] hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Custom Studio
            </button>
            <button
              type="button"
              onClick={() => navigateToSection('catalog')}
              className="hover:text-[#3D2322] hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Ready Combos
            </button>
            <button
              type="button"
              onClick={() => navigateToSection('how-it-works')}
              className="hover:text-[#3D2322] hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Our Process
            </button>
            <button
              type="button"
              onClick={() => setView(view === 'admin' ? 'storefront' : 'admin')}
              className={`hover:text-[#3D2322] hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer ${
                view === 'admin' ? 'text-[#FF5C8A] font-semibold' : ''
              }`}
            >
              {view === 'admin' ? 'Storefront' : 'Owner Studio'}
            </button>
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setView(view === 'admin' ? 'storefront' : 'admin')}
              className="md:hidden text-xs font-medium text-[#3D2322]/80 hover:text-[#3D2322] whitespace-nowrap shrink-0 cursor-pointer"
            >
              {view === 'admin' ? 'Store' : 'Owner'}
            </button>

            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#3D2322] hover:bg-[#2A1716] text-white text-xs font-semibold studio-transition whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span className="tabular-nums">
                Bag ({cartCount})
                {cartCount > 0 ? ` · ${formatINR(cartSubtotal)}` : ''}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 pb-20 md:pb-0">
        {view === 'admin' ? (
          <AdminDashboard onExit={() => setView('storefront')} />
        ) : (
          <>
            {/* 1. Video-Inspired Editorial Occasion Hero + "What's the moment?" */}
            <OccasionHero
              onStartBuilder={() => navigateToSection('builder')}
              onBrowseCatalog={() => navigateToSection('catalog')}
            />

            {/* 2. Ready-to-Ship Combos ("This week's picks") */}
            <CatalogGrid />

            {/* 3. Tilted 3-Step Tactile Cards + Golden Studio Ribbon */}
            <ThreeStepShowcase />

            {/* 4. Interactive 4-Step Custom Bouquet Builder */}
            <BouquetBuilder />

            {/* 5. Spotlight ("Our most-sent bouquet") + Testimonials + Hotspot Anatomy */}
            <SpotlightAndHotspots />
          </>
        )}
      </main>

      {/* Editorial Boutique Footer */}
      <footer className="border-t border-[#3D2322]/10 bg-white py-14">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-[#3D2322]/10">
            {/* Brand Seal & Instagram Bio Details */}
            <div className="md:col-span-5 space-y-4">
              <div className="flex items-center gap-3.5">
                <div className="w-14 h-14 rounded-full overflow-hidden border border-[#3D2322]/15 bg-[#FFFDF9] shrink-0">
                  <img
                    src={BRAND_INFO.logoUrl}
                    alt="Rossie Wraps Bouquet Studio"
                    className="w-full h-full object-cover scale-[1.16]"
                  />
                </div>
                <div>
                  <p className="font-editorial text-2xl font-semibold text-[#3D2322]">
                    {BRAND_INFO.name}
                  </p>
                  <p className="text-xs text-[#3D2322]/65">
                    @{BRAND_INFO.handle} · {BRAND_INFO.subtitle}
                  </p>
                </div>
              </div>

              <p className="text-sm text-[#3D2322]/75 leading-relaxed max-w-sm">
                Crafting magic daily by {BRAND_INFO.founders}. {BRAND_INFO.customersStat} across India with handcrafted chocolate, jewelry &amp; plushie bouquets.
              </p>

              <div className="flex flex-wrap items-center gap-4 text-xs text-[#3D2322]/70">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-[#FF5C8A]" />
                  {BRAND_INFO.location}
                </span>
                <span>·</span>
                <a
                  href={BRAND_INFO.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-[#3D2322] hover:text-[#FF5C8A]"
                >
                  Instagram @{BRAND_INFO.handle}
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>

            {/* Studio Navigation */}
            <div className="md:col-span-3 grid grid-cols-2 gap-4 text-xs">
              <div className="space-y-2.5">
                <p className="font-semibold text-[#3D2322] uppercase tracking-wider text-[11px]">
                  Shop
                </p>
                <div className="flex flex-col items-start gap-2 text-[#3D2322]/70">
                  <button
                    type="button"
                    onClick={() => navigateToSection('builder')}
                    className="hover:text-[#3D2322] cursor-pointer"
                  >
                    Custom Builder
                  </button>
                  <button
                    type="button"
                    onClick={() => navigateToSection('catalog')}
                    className="hover:text-[#3D2322] cursor-pointer"
                  >
                    Ready Combos
                  </button>
                  <button
                    type="button"
                    onClick={() => navigateToSection('how-it-works')}
                    className="hover:text-[#3D2322] cursor-pointer"
                  >
                    How It Works
                  </button>
                </div>
              </div>

              <div className="space-y-2.5">
                <p className="font-semibold text-[#3D2322] uppercase tracking-wider text-[11px]">
                  Studio
                </p>
                <div className="flex flex-col items-start gap-2 text-[#3D2322]/70">
                  <button
                    type="button"
                    onClick={() => setView('admin')}
                    className="hover:text-[#3D2322] cursor-pointer"
                  >
                    Owner Studio
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsCartOpen(true)}
                    className="hover:text-[#3D2322] cursor-pointer"
                  >
                    Your Bag
                  </button>
                </div>
              </div>
            </div>

            {/* Newsletter / Drops Form (Video Footer Reference) */}
            <div className="md:col-span-4 space-y-3">
              <p className="font-editorial text-xl font-semibold text-[#3D2322]">
                Stay in the loop — Get freshly made bouquet drops
              </p>
              <p className="text-xs text-[#3D2322]/65">
                Receive festive combo alerts and Valentine/Birthday pre-booking slots from Madurai.
              </p>
              <form onSubmit={handleVipSubmit} className="flex gap-2">
                <input
                  type="email"
                  value={vipContact}
                  onChange={(e) => setVipContact(e.target.value)}
                  placeholder="Enter your email"
                  required
                  className="flex-1 min-w-0 rounded-full border border-[#3D2322]/15 bg-[#FFFDF9] px-4 py-2.5 text-xs focus:outline-none focus:border-[#FF5C8A]"
                />
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-full bg-[#3D2322] hover:bg-[#2A1716] text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Subscribe
                </button>
              </form>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-[#3D2322]/55">
            <span>© {new Date().getFullYear()} Rossie Wraps Bouquet Studio · Madurai</span>
            <span>{BRAND_INFO.policyNote}</span>
          </div>
        </div>
      </footer>

      {/* Mobile Sticky Bottom Cart Bar (compact <= 56px) */}
      {cartCount > 0 && view === 'storefront' && (
        <div className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-[#3D2322] text-white px-4 h-14 flex items-center justify-between shadow-lg">
          <div className="text-xs">
            <span className="font-semibold tabular-nums">
              {cartCount} {cartCount === 1 ? 'item' : 'items'}
            </span>
            <span className="mx-1.5 opacity-60">·</span>
            <span className="font-semibold tabular-nums">
              {formatINR(cartSubtotal)}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            className="px-4 py-1.5 rounded-lg bg-[#FF5C8A] text-white text-xs font-semibold whitespace-nowrap cursor-pointer"
          >
            View Bag
          </button>
        </div>
      )}

      {/* Slide-Over Cart Drawer */}
      <CartDrawer />

      {/* Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-18 md:bottom-6 right-4 sm:right-6 z-50 bg-[#3D2322] text-white px-4 py-3 rounded-xl shadow-lg flex items-center gap-2.5 text-xs font-medium max-w-sm"
        >
          <CheckCircle2 className="w-4 h-4 text-[#7CE3A6] shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <StoreProvider>
        <StudioShell />
      </StoreProvider>
    </MotionConfig>
  );
}
