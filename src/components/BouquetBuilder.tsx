import {
  Check,
  ChevronLeft,
  ChevronRight,
  ImagePlus,
  Minus,
  Plus,
  RotateCcw,
  ShoppingBag,
  Trash2,
} from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { WRAP_STYLES } from '../data/seedData';
import { useStore } from '../context/StoreContext';
import { CatalogCategory } from '../types';
import { formatINR } from '../utils/whatsappHelper';
import { StudioImage } from './StudioImage';

const STEPS = [
  { num: 1, title: 'Base & Wrap' },
  { num: 2, title: 'Stuffing & Goodies' },
  { num: 3, title: 'Special Wishes' },
  { num: 4, title: 'Card & Review' },
];

const ADDON_CATEGORIES: ('All' | CatalogCategory)[] = [
  'All',
  'Chocolates',
  'Earrings & Jewelry',
  'Plushies & Toys',
  'Flowers & Lights',
];

export function BouquetBuilder() {
  const {
    catalogItems,
    builderDraft,
    builderStep,
    setBuilderStep,
    updateBuilderDraft,
    setAddonQty,
    resetBuilder,
    builderTotal,
    addCustomBouquetToCart,
  } = useStore();

  const [addonFilter, setAddonFilter] = useState<'All' | CatalogCategory>('All');
  const [uploadError, setUploadError] = useState<string | null>(null);

  const bases = useMemo(
    () => catalogItems.filter((item) => item.category === 'Bouquet Bases'),
    [catalogItems]
  );

  const addonItems = useMemo(
    () =>
      catalogItems.filter((item) => {
        if (
          item.category === 'Bouquet Bases' ||
          item.category === 'Ready-to-Ship Combos'
        ) {
          return false;
        }
        return addonFilter === 'All' || item.category === addonFilter;
      }),
    [catalogItems, addonFilter]
  );

  const selectedBase = useMemo(
    () => bases.find((b) => b.id === builderDraft.baseId) ?? bases[0],
    [bases, builderDraft.baseId]
  );

  const selectedWrap = useMemo(
    () =>
      WRAP_STYLES.find((w) => w.id === builderDraft.wrapStyleId) ?? WRAP_STYLES[0],
    [builderDraft.wrapStyleId]
  );

  const selectedAddonEntries = useMemo(() => {
    return Object.entries(builderDraft.selectedAddons)
      .map(([id, qty]) => {
        const item = catalogItems.find((i) => i.id === id);
        if (!item || !item.in_stock || qty <= 0) return null;
        return { item, qty };
      })
      .filter((x): x is { item: (typeof catalogItems)[number]; qty: number } => x !== null);
  }, [builderDraft.selectedAddons, catalogItems]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUploadError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setUploadError('Please select a valid image file (PNG, JPG, WebP).');
      return;
    }
    if (file.size > 2.5 * 1024 * 1024) {
      setUploadError('Image must be under 2.5 MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateBuilderDraft({ referenceImageUrl: reader.result });
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <section
      id="builder"
      className="py-16 md:py-20 border-t border-[#3D2322]/10 bg-[#FFFDF9]"
    >
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-medium tracking-wider uppercase text-[#FF5C8A] mb-2">
              4-Step Interactive Studio
            </p>
            <h2 className="text-3xl md:text-4xl font-semibold text-[#3D2322] tracking-tight">
              Craft Your Custom Bouquet
            </h2>
          </div>
          <button
            type="button"
            onClick={resetBuilder}
            className="inline-flex items-center gap-2 text-xs font-medium text-[#3D2322]/70 hover:text-[#3D2322] py-2 px-3 rounded-lg border border-[#3D2322]/15 bg-white studio-transition self-start md:self-auto whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Studio
          </button>
        </div>

        {/* 4-Step Progress Navigation */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-8">
          {STEPS.map((step) => {
            const isActive = builderStep === step.num;
            const isCompleted = builderStep > step.num;
            return (
              <button
                key={step.num}
                type="button"
                onClick={() => setBuilderStep(step.num)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl border text-left studio-transition cursor-pointer ${
                  isActive
                    ? 'bg-white border-[#FF5C8A] shadow-sm'
                    : isCompleted
                      ? 'bg-[#E6F7ED]/60 border-[#3D2322]/10 hover:border-[#3D2322]/25'
                      : 'bg-white/60 border-[#3D2322]/10 hover:bg-white'
                }`}
              >
                <span
                  className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-semibold tabular-nums shrink-0 ${
                    isActive
                      ? 'bg-[#FF5C8A] text-white'
                      : isCompleted
                        ? 'bg-[#216E45] text-white'
                        : 'bg-[#3D2322]/8 text-[#3D2322]'
                  }`}
                >
                  {isCompleted ? <Check className="w-3.5 h-3.5" /> : `0${step.num}`}
                </span>
                <span className="text-sm font-medium text-[#3D2322] truncate">
                  {step.title}
                </span>
              </button>
            );
          })}
        </div>

        {/* Main 2-Column Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Interactive Step Area */}
          <div className="lg:col-span-8 bg-white border border-[#3D2322]/10 rounded-2xl p-5 sm:p-8 shadow-xs">
            {/* STEP 1: BASE & WRAP */}
            {builderStep === 1 && (
              <div className="space-y-8">
                <div>
                  <h3 className="text-xl font-semibold text-[#3D2322] mb-1">
                    01. Choose Bouquet Size
                  </h3>
                  <p className="text-sm text-[#3D2322]/70 mb-5">
                    Select the frame size that fits your treats and keepsakes.
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {bases.map((base) => {
                      const isSelected = builderDraft.baseId === base.id;
                      const outOfStock = !base.in_stock;
                      return (
                        <button
                          key={base.id}
                          type="button"
                          disabled={outOfStock}
                          onClick={() => updateBuilderDraft({ baseId: base.id })}
                          className={`group flex flex-col justify-between p-4 rounded-xl border text-left studio-transition ${
                            outOfStock
                              ? 'opacity-55 cursor-not-allowed bg-[#3D2322]/5 border-[#3D2322]/10'
                              : isSelected
                                ? 'border-[#FF5C8A] bg-[#FF5C8A]/[0.05] ring-1 ring-[#FF5C8A] shadow-sm cursor-pointer'
                                : 'border-[#3D2322]/12 hover:border-[#FF5C8A]/50 hover:-translate-y-1 hover:shadow-md bg-white cursor-pointer'
                          }`}
                        >
                          <div>
                            <div className="aspect-[4/3] w-full rounded-lg overflow-hidden mb-3 bg-[#F9F3EE]">
                              <StudioImage
                                src={base.image_url}
                                alt={base.name}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                              />
                            </div>
                            <div className="flex items-center justify-between gap-2 mb-1">
                              <span className="text-xs text-[#3D2322]/60 font-medium">
                                {outOfStock ? 'Sold Out' : base.tag}
                              </span>
                              <span className="text-sm font-semibold text-[#3D2322] tabular-nums">
                                {formatINR(base.price)}
                              </span>
                            </div>
                            <p className="text-base font-semibold text-[#3D2322]">
                              {base.name}
                            </p>
                            <p className="text-xs text-[#3D2322]/70 mt-1 leading-relaxed">
                              {base.description}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-6 border-t border-[#3D2322]/10">
                  <h3 className="text-xl font-semibold text-[#3D2322] mb-1">
                    Select Korean Wrap Paper & Ribbon
                  </h3>
                  <p className="text-sm text-[#3D2322]/70 mb-5">
                    Hand-pleated waterproof matte sheets finished with satin ribbon.
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    {WRAP_STYLES.map((wrap) => {
                      const isSelected = builderDraft.wrapStyleId === wrap.id;
                      return (
                        <button
                          key={wrap.id}
                          type="button"
                          onClick={() => updateBuilderDraft({ wrapStyleId: wrap.id })}
                          className={`group flex items-center gap-4 p-4 rounded-xl border text-left studio-transition cursor-pointer ${
                            isSelected
                              ? 'border-[#FF5C8A] bg-[#FF5C8A]/[0.05] ring-1 ring-[#FF5C8A] shadow-xs'
                              : 'border-[#3D2322]/12 hover:border-[#FF5C8A]/45 hover:-translate-y-0.5 hover:shadow-sm bg-white'
                          }`}
                        >
                          <div
                            className="w-11 h-11 rounded-lg shrink-0 flex items-center justify-center border group-hover:scale-110 group-hover:rotate-3 transition-transform duration-200"
                            style={{
                              backgroundColor: wrap.swatchHex,
                              borderColor: wrap.borderHex,
                            }}
                          >
                            <span
                              className="w-4 h-4 rounded-full"
                              style={{ backgroundColor: wrap.accentHex }}
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-[#3D2322] truncate">
                              {wrap.name}
                            </p>
                            <p className="text-xs text-[#3D2322]/70 line-clamp-2 mt-0.5">
                              {wrap.subtitle}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* STEP 2: STUFFING & GOODIES */}
            {builderStep === 2 && (
              <div>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                  <div>
                    <h3 className="text-xl font-semibold text-[#3D2322] mb-1">
                      02. Add Chocolates, Earrings, Toys & Florals
                    </h3>
                    <p className="text-sm text-[#3D2322]/70">
                      Mix and match as many goodies as you like—prices update live.
                    </p>
                  </div>
                </div>

                {/* Category Filter Tabs */}
                <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-5">
                  {ADDON_CATEGORIES.map((cat) => {
                    const active = addonFilter === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setAddonFilter(cat)}
                        className={`px-3.5 py-2 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 studio-transition cursor-pointer ${
                          active
                            ? 'bg-[#3D2322] text-white'
                            : 'bg-[#FFFDF9] border border-[#3D2322]/12 text-[#3D2322]/80 hover:border-[#3D2322]/35 hover:-translate-y-0.5'
                        }`}
                      >
                        {cat === 'All' ? 'All Goodies' : cat}
                      </button>
                    );
                  })}
                </div>

                {/* Goodies Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {addonItems.map((item) => {
                    const qty = builderDraft.selectedAddons[item.id] ?? 0;
                    const outOfStock = !item.in_stock;
                    return (
                      <div
                        key={item.id}
                        className={`group flex gap-3.5 p-3.5 rounded-xl border studio-transition ${
                          outOfStock
                            ? 'bg-[#3D2322]/[0.03] border-[#3D2322]/10 opacity-60'
                            : qty > 0
                              ? 'border-[#FF5C8A] bg-[#FF5C8A]/[0.04] shadow-xs'
                              : 'border-[#3D2322]/12 hover:border-[#FF5C8A]/45 hover:-translate-y-0.5 hover:shadow-md bg-white'
                        }`}
                      >
                        <div className="w-20 h-20 rounded-lg overflow-hidden shrink-0 bg-[#F9F3EE]">
                          <StudioImage
                            src={item.image_url}
                            alt={item.name}
                            className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-300"
                          />
                        </div>
                        <div className="flex-1 min-w-0 flex flex-col justify-between">
                          <div>
                            <div className="flex items-center justify-between gap-2 text-xs text-[#3D2322]/60">
                              <span className="truncate">{item.category}</span>
                              {outOfStock ? (
                                <span className="text-[#B42318] font-medium shrink-0">
                                  Sold Out
                                </span>
                              ) : (
                                <span className="text-[#1D6B42] bg-[#E6F7ED] px-1.5 py-0.5 rounded font-medium shrink-0">
                                  In Stock
                                </span>
                              )}
                            </div>
                            <p className="text-sm font-semibold text-[#3D2322] mt-0.5 truncate">
                              {item.name}
                            </p>
                            <p className="text-xs text-[#3D2322]/70 line-clamp-1 mt-0.5">
                              {item.description}
                            </p>
                          </div>

                          <div className="flex items-center justify-between gap-2 mt-2.5">
                            <span className="text-sm font-semibold text-[#3D2322] tabular-nums">
                              {formatINR(item.price)}
                            </span>

                            {outOfStock ? (
                              <span className="text-xs text-[#3D2322]/50 font-medium px-2 py-1">
                                Unavailable
                              </span>
                            ) : (
                              <div className="inline-flex items-center gap-1 border border-[#3D2322]/15 rounded-lg bg-white p-0.5">
                                <button
                                  type="button"
                                  aria-label={`Decrease ${item.name}`}
                                  disabled={qty === 0}
                                  onClick={() => setAddonQty(item.id, qty - 1)}
                                  className="w-8 h-8 rounded-md flex items-center justify-center text-[#3D2322] hover:bg-[#3D2322]/5 active:scale-90 disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                                >
                                  <Minus className="w-3.5 h-3.5" />
                                </button>
                                <span className="w-6 text-center text-xs font-semibold tabular-nums text-[#3D2322]">
                                  {qty}
                                </span>
                                <button
                                  type="button"
                                  aria-label={`Increase ${item.name}`}
                                  onClick={() => setAddonQty(item.id, qty + 1)}
                                  className="w-8 h-8 rounded-md flex items-center justify-center text-[#3D2322] hover:bg-[#FF5C8A]/10 hover:text-[#FF5C8A] active:scale-90 cursor-pointer"
                                >
                                  <Plus className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* STEP 3: SPECIAL WISHES */}
            {builderStep === 3 && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-xl font-semibold text-[#3D2322] mb-1">
                    03. Special Wishes & Reference Photo
                  </h3>
                  <p className="text-sm text-[#3D2322]/70">
                    Tell our bouquet artists about custom items, photo prints, or color preferences.
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="special-wishes"
                    className="block text-sm font-medium text-[#3D2322] mb-2"
                  >
                    Custom Studio Instructions (Optional)
                  </label>
                  <textarea
                    id="special-wishes"
                    rows={4}
                    value={builderDraft.specialWishes}
                    onChange={(e) =>
                      updateBuilderDraft({ specialWishes: e.target.value })
                    }
                    placeholder="e.g., Put a Polaroid photo inside, place the oxidized jhumkas in the center, or swap milk chocolate for dark chocolate..."
                    className="w-full rounded-xl border border-[#3D2322]/15 bg-[#FFFDF9] px-4 py-3 text-sm text-[#3D2322] placeholder:text-[#3D2322]/40 focus:outline-none focus:border-[#FF5C8A] focus:ring-2 focus:ring-[#FF5C8A]/15"
                  />
                </div>

                <div>
                  <p className="block text-sm font-medium text-[#3D2322] mb-2">
                    Upload Inspiration Photo or Picture to Print (Optional)
                  </p>

                  {builderDraft.referenceImageUrl ? (
                    <div className="flex items-start gap-4 p-4 rounded-xl border border-[#3D2322]/15 bg-[#FFFDF9]">
                      <img
                        src={builderDraft.referenceImageUrl}
                        alt="Uploaded bouquet reference"
                        className="w-24 h-24 rounded-lg object-cover border border-[#3D2322]/10"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-[#3D2322]">
                          Reference image attached
                        </p>
                        <p className="text-xs text-[#3D2322]/65 mt-1">
                          Saved with your custom bouquet order for our studio team.
                        </p>
                        <button
                          type="button"
                          onClick={() => updateBuilderDraft({ referenceImageUrl: '' })}
                          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#B42318] hover:underline mt-3 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Remove image
                        </button>
                      </div>
                    </div>
                  ) : (
                    <label className="flex flex-col items-center justify-center gap-2 p-6 rounded-xl border border-dashed border-[#3D2322]/25 bg-[#FFFDF9] hover:border-[#FF5C8A] hover:bg-[#FF5C8A]/[0.02] cursor-pointer studio-transition">
                      <ImagePlus className="w-6 h-6 text-[#FF5C8A]" />
                      <span className="text-sm font-medium text-[#3D2322]">
                        Click to choose an image from your device
                      </span>
                      <span className="text-xs text-[#3D2322]/55">
                        JPG, PNG or WebP up to 2.5 MB
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="sr-only"
                      />
                    </label>
                  )}
                  {uploadError && (
                    <p className="text-xs text-[#B42318] mt-2">{uploadError}</p>
                  )}
                </div>
              </div>
            )}

            {/* STEP 4: PERSONALIZATION & REVIEW */}
            {builderStep === 4 && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-xl font-semibold text-[#3D2322] mb-1">
                    04. Handwritten Gift Card & Final Review
                  </h3>
                  <p className="text-sm text-[#3D2322]/70">
                    Every Rossie Wraps bouquet includes a complimentary buttercream cardstock message written by hand.
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="gift-card-note"
                    className="block text-sm font-medium text-[#3D2322] mb-2"
                  >
                    Handwritten Gift Card Message
                  </label>
                  <textarea
                    id="gift-card-note"
                    rows={3}
                    maxLength={240}
                    value={builderDraft.giftCardNote}
                    onChange={(e) =>
                      updateBuilderDraft({ giftCardNote: e.target.value })
                    }
                    placeholder="Write your heartfelt message here..."
                    className="w-full rounded-xl border border-[#3D2322]/15 bg-[#FFFDF9] px-4 py-3 text-sm text-[#3D2322] placeholder:text-[#3D2322]/40 focus:outline-none focus:border-[#FF5C8A] focus:ring-2 focus:ring-[#FF5C8A]/15"
                  />
                  <div className="flex justify-between items-center mt-1.5 text-xs text-[#3D2322]/55">
                    <span>Included free with every bouquet</span>
                    <span className="tabular-nums">
                      {builderDraft.giftCardNote.length}/240
                    </span>
                  </div>
                </div>

                {/* Live Handwritten Card Preview */}
                <div className="p-6 rounded-xl bg-[#FFFDF9] border border-[#3D2322]/12">
                  <p className="text-xs uppercase tracking-wider text-[#3D2322]/50 mb-2">
                    Card Preview
                  </p>
                  <p className="font-editorial italic text-lg text-[#3D2322] leading-relaxed min-h-[3.25rem]">
                    {builderDraft.giftCardNote.trim()
                      ? `“${builderDraft.giftCardNote.trim()}”`
                      : '“Wishing you joy wrapped in every little detail.”'}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={addCustomBouquetToCart}
                  className="w-full py-3.5 px-6 rounded-xl bg-[#FF5C8A] hover:bg-[#EB4676] text-white font-semibold text-sm inline-flex items-center justify-center gap-2 studio-transition shadow-sm cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4" />
                  Add Custom Bouquet to Cart · {formatINR(builderTotal)}
                </button>
              </div>
            )}

            {/* Step Navigation Footer */}
            <div className="flex items-center justify-between gap-4 mt-8 pt-6 border-t border-[#3D2322]/10">
              <button
                type="button"
                disabled={builderStep === 1}
                onClick={() => setBuilderStep(Math.max(1, builderStep - 1))}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-[#3D2322]/15 text-sm font-medium text-[#3D2322] hover:bg-[#3D2322]/5 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed whitespace-nowrap shrink-0"
              >
                <ChevronLeft className="w-4 h-4" />
                Back
              </button>

              {builderStep < 4 ? (
                <button
                  type="button"
                  onClick={() => setBuilderStep(Math.min(4, builderStep + 1))}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-[#3D2322] hover:bg-[#2A1716] text-white text-sm font-medium studio-transition cursor-pointer whitespace-nowrap shrink-0"
                >
                  Continue to Step 0{builderStep + 1}
                  <ChevronRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={addCustomBouquetToCart}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#FF5C8A] hover:bg-[#EB4676] text-white text-sm font-semibold studio-transition cursor-pointer whitespace-nowrap shrink-0"
                >
                  <ShoppingBag className="w-4 h-4" />
                  Add to Cart
                </button>
              )}
            </div>
          </div>

          {/* Right Live Studio Summary */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 bg-white border border-[#3D2322]/10 rounded-2xl p-6 shadow-xs">
            <div className="flex items-center justify-between pb-4 border-b border-[#3D2322]/10">
              <h3 className="text-lg font-semibold text-[#3D2322]">
                Your Bouquet Recipe
              </h3>
              <span className="text-xs font-medium px-2 py-0.5 rounded bg-[#E6F7ED] text-[#1D6B42]">
                Made to Order
              </span>
            </div>

            <div className="space-y-4 py-4 text-sm">
              {/* Base */}
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-medium text-[#3D2322]">
                    {selectedBase?.name ?? 'Classic Studio Base'}
                  </p>
                  <p className="text-xs text-[#3D2322]/60 mt-0.5">
                    Wrap: {selectedWrap.name}
                  </p>
                </div>
                <span className="font-semibold text-[#3D2322] tabular-nums shrink-0">
                  {formatINR(selectedBase?.price ?? 499)}
                </span>
              </div>

              {/* Goodies */}
              <div className="pt-3 border-t border-[#3D2322]/8">
                <p className="text-xs font-medium text-[#3D2322]/60 mb-2.5">
                  Selected Goodies ({selectedAddonEntries.reduce((s, e) => s + e.qty, 0)})
                </p>
                {selectedAddonEntries.length === 0 ? (
                  <p className="text-xs text-[#3D2322]/55 italic">
                    No extras selected yet — add chocolates, earrings, or plushies in Step 02.
                  </p>
                ) : (
                  <ul className="space-y-2">
                    {selectedAddonEntries.map(({ item, qty }) => (
                      <li
                        key={item.id}
                        className="flex items-center justify-between gap-2 text-xs"
                      >
                        <span className="text-[#3D2322] truncate">
                          {item.name} × {qty}
                        </span>
                        <span className="font-medium text-[#3D2322] tabular-nums shrink-0">
                          {formatINR(item.price * qty)}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Wishes & Card */}
              {(builderDraft.specialWishes.trim() || builderDraft.giftCardNote.trim()) && (
                <div className="pt-3 border-t border-[#3D2322]/8 space-y-2 text-xs">
                  {builderDraft.specialWishes.trim() && (
                    <div>
                      <span className="font-medium text-[#3D2322]/60 block">
                        Special Request:
                      </span>
                      <p className="text-[#3D2322] line-clamp-2 mt-0.5">
                        {builderDraft.specialWishes}
                      </p>
                    </div>
                  )}
                  {builderDraft.giftCardNote.trim() && (
                    <div>
                      <span className="font-medium text-[#3D2322]/60 block">
                        Gift Note:
                      </span>
                      <p className="text-[#3D2322] italic line-clamp-2 mt-0.5">
                        “{builderDraft.giftCardNote}”
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-[#3D2322]/10">
              <div className="flex items-baseline justify-between mb-4">
                <span className="text-sm font-medium text-[#3D2322]/75">
                  Estimated Total
                </span>
                <span className="text-2xl font-semibold text-[#3D2322] tabular-nums">
                  {formatINR(builderTotal)}
                </span>
              </div>
              <button
                type="button"
                onClick={addCustomBouquetToCart}
                className="w-full py-3 px-4 rounded-xl bg-[#FF5C8A] hover:bg-[#EB4676] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 studio-transition cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" />
                Add Custom Bouquet to Cart
              </button>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
