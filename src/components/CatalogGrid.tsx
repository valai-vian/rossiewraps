import { ShoppingBag, SlidersHorizontal } from 'lucide-react';
import { motion } from 'motion/react';
import { useMemo, useState } from 'react';
import { useStore } from '../context/StoreContext';
import { CatalogItem } from '../types';
import { formatINR } from '../utils/whatsappHelper';
import { InteractiveTiltCard } from './InteractiveTiltCard';
import { StudioImage } from './StudioImage';

type BudgetFilter = 'all' | 'under-599' | '600-1199' | 'luxury-1200';
type CollectionFilter = 'combos' | 'all-ready';

const BUDGET_PILLS: { id: BudgetFilter; label: string }[] = [
  { id: 'all', label: 'All Budgets' },
  { id: 'under-599', label: 'Under ₹599' },
  { id: '600-1199', label: '₹600–₹1,199' },
  { id: 'luxury-1200', label: 'Luxury ₹1,200+' },
];

export function CatalogGrid() {
  const { catalogItems, addReadyItemToCart, loadComboIntoBuilder } = useStore();
  const [collectionFilter, setCollectionFilter] = useState<CollectionFilter>('combos');
  const [budgetFilter, setBudgetFilter] = useState<BudgetFilter>('all');

  const visibleItems = useMemo(() => {
    return catalogItems.filter((item) => {
      if (item.category === 'Bouquet Bases') return false;
      if (collectionFilter === 'combos' && item.category !== 'Ready-to-Ship Combos') {
        return false;
      }

      if (budgetFilter === 'under-599' && item.price >= 600) return false;
      if (budgetFilter === '600-1199' && (item.price < 600 || item.price > 1199)) {
        return false;
      }
      if (budgetFilter === 'luxury-1200' && item.price < 1200) return false;

      return true;
    });
  }, [catalogItems, collectionFilter, budgetFilter]);

  const handleCustomize = (item: CatalogItem) => {
    loadComboIntoBuilder(item);
    const el = document.getElementById('builder');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section id="catalog" className="py-16 md:py-20 border-t border-[#3D2322]/10 bg-[#FAF5EF]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div>
            <p className="text-xs font-medium tracking-wider uppercase text-[#3D2322]/55 mb-1.5">
              Curated, Not Cookie-Cutter
            </p>
            <h2 className="text-3xl md:text-4xl font-semibold text-[#3D2322] tracking-tight">
              This week&apos;s picks &amp; combos
            </h2>
          </div>

          {/* Collection Switcher */}
          <div className="inline-flex items-center p-1 rounded-xl bg-white border border-[#3D2322]/10 self-start md:self-auto">
            <button
              type="button"
              onClick={() => setCollectionFilter('combos')}
              className={`px-3.5 py-2 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 studio-transition cursor-pointer ${
                collectionFilter === 'combos'
                  ? 'bg-[#3D2322] text-white'
                  : 'text-[#3D2322]/75 hover:text-[#3D2322]'
              }`}
            >
              Signature Combos
            </button>
            <button
              type="button"
              onClick={() => setCollectionFilter('all-ready')}
              className={`px-3.5 py-2 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 studio-transition cursor-pointer ${
                collectionFilter === 'all-ready'
                  ? 'bg-[#3D2322] text-white'
                  : 'text-[#3D2322]/75 hover:text-[#3D2322]'
              }`}
            >
              All Add-Ons &amp; Gifts
            </button>
          </div>
        </div>

        {/* Budget Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-8">
          {BUDGET_PILLS.map((pill) => {
            const active = budgetFilter === pill.id;
            return (
              <motion.button
                key={pill.id}
                type="button"
                whileHover={{ y: -1, scale: 1.03 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => setBudgetFilter(pill.id)}
                className={`px-4 py-2 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 studio-transition cursor-pointer ${
                  active
                    ? 'bg-[#FF5C8A] text-white shadow-xs'
                    : 'bg-white border border-[#3D2322]/12 text-[#3D2322]/80 hover:border-[#3D2322]/35'
                }`}
              >
                {pill.label}
              </motion.button>
            );
          })}
        </div>

        {/* Product Grid */}
        {visibleItems.length === 0 ? (
          <div className="bg-white border border-[#3D2322]/10 rounded-2xl p-10 text-center">
            <p className="text-base font-medium text-[#3D2322]">
              No creations match that budget filter right now.
            </p>
            <button
              type="button"
              onClick={() => {
                setBudgetFilter('all');
                setCollectionFilter('combos');
              }}
              className="mt-4 px-4 py-2 rounded-lg bg-[#3D2322] text-white text-xs font-medium cursor-pointer"
            >
              Show All Creations
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {visibleItems.map((item) => {
              const outOfStock = !item.in_stock;
              const isCombo = item.category === 'Ready-to-Ship Combos';
              return (
                <InteractiveTiltCard
                  key={item.id}
                  maxTilt={5}
                  glowColor="rgba(255, 92, 138, 0.12)"
                  className="group bg-white border border-[#3D2322]/10 hover:border-[#FF5C8A]/35 rounded-2xl overflow-hidden flex flex-col justify-between hover:shadow-lg"
                >
                  <div className="relative z-20">
                    <div className="relative aspect-[4/3] w-full bg-[#F7ECE6] overflow-hidden">
                      <StudioImage
                        src={item.image_url}
                        alt={item.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                      />
                      <motion.button
                        type="button"
                        disabled={outOfStock}
                        whileHover={{ scale: 1.12 }}
                        whileTap={{ scale: 0.92 }}
                        onClick={() => addReadyItemToCart(item)}
                        aria-label={`Quick add ${item.name} to bag`}
                        className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/95 hover:bg-[#FF5C8A] hover:text-white text-[#3D2322] shadow-sm border border-[#3D2322]/10 flex items-center justify-center studio-transition disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                      >
                        <ShoppingBag className="w-4 h-4" />
                      </motion.button>
                    </div>

                    <div className="p-5">
                      <div className="flex items-center justify-between gap-2 text-xs text-[#3D2322]/60 mb-1.5">
                        <span className="truncate">
                          {item.category}
                          {item.tag ? ` · ${item.tag}` : ''}
                        </span>
                        {outOfStock ? (
                          <span className="text-[#B42318] font-medium shrink-0">
                            Sold Out
                          </span>
                        ) : (
                          <span className="bg-[#E6F7ED] text-[#1D6B42] px-2 py-0.5 rounded font-medium shrink-0">
                            In Stock
                          </span>
                        )}
                      </div>

                      <div className="flex items-baseline justify-between gap-3">
                        <h3 className="text-lg font-semibold text-[#3D2322] leading-snug group-hover:text-[#FF5C8A] transition-colors">
                          {item.name}
                        </h3>
                        <span className="text-base font-semibold text-[#3D2322] tabular-nums shrink-0">
                          {formatINR(item.price)}
                        </span>
                      </div>

                      <p className="text-sm text-[#3D2322]/70 mt-2 line-clamp-2 leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </div>

                  <div className="relative z-20 px-5 pb-5 pt-2 flex items-center gap-2.5">
                    <motion.button
                      type="button"
                      disabled={outOfStock}
                      whileHover={outOfStock ? undefined : { y: -1 }}
                      whileTap={outOfStock ? undefined : { scale: 0.97 }}
                      onClick={() => addReadyItemToCart(item)}
                      className="flex-1 py-2.5 px-4 rounded-xl bg-[#FF5C8A] hover:bg-[#EB4676] disabled:bg-[#3D2322]/15 disabled:text-[#3D2322]/45 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 studio-transition whitespace-nowrap cursor-pointer disabled:cursor-not-allowed"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" />
                      {outOfStock ? 'Sold Out' : 'Add to Cart'}
                    </motion.button>

                    {isCombo && (
                      <motion.button
                        type="button"
                        whileHover={{ y: -1 }}
                        whileTap={{ scale: 0.97 }}
                        onClick={() => handleCustomize(item)}
                        className="py-2.5 px-3.5 rounded-xl border border-[#3D2322]/15 hover:border-[#3D2322]/40 bg-[#FFFDF9] text-[#3D2322] text-xs font-medium inline-flex items-center gap-1.5 studio-transition whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <SlidersHorizontal className="w-3.5 h-3.5" />
                        Customize This
                      </motion.button>
                    )}
                  </div>
                </InteractiveTiltCard>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
