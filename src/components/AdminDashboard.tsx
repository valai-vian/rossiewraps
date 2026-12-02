import {
  ArrowLeft,
  Check,
  Database,
  ExternalLink,
  Lock,
  LogOut,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { STUDIO_IMAGES } from '../data/seedData';
import { useStore } from '../context/StoreContext';
import { CatalogCategory, CatalogItem, OrderStatus } from '../types';
import { buildCustomerReplyWhatsAppUrl, formatINR } from '../utils/whatsappHelper';
import { StudioImage } from './StudioImage';

const OWNER_PIN = '1234';
const PIN_SESSION_KEY = 'blisswrap_owner_unlocked';

const ALL_CATEGORIES: CatalogCategory[] = [
  'Bouquet Bases',
  'Chocolates',
  'Earrings & Jewelry',
  'Plushies & Toys',
  'Flowers & Lights',
  'Ready-to-Ship Combos',
];

const ORDER_STATUSES: OrderStatus[] = [
  'Pending Quote',
  'Confirmed',
  'Crafting',
  'Delivered',
];

const STUDIO_IMAGE_PRESETS = [
  { label: 'Signature Bouquet', url: STUDIO_IMAGES.hero },
  { label: 'Chocolate Luxe', url: STUDIO_IMAGES.chocoLuxe },
  { label: 'Earring Bloom', url: STUDIO_IMAGES.earringBloom },
  { label: 'Plush Cuddle', url: STUDIO_IMAGES.plushCuddle },
  { label: 'Chocolates Flatlay', url: STUDIO_IMAGES.chocoFlatlay },
  { label: 'Jewelry & Bunny', url: STUDIO_IMAGES.jewelryPlush },
];

const SUPABASE_SCHEMA_SQL = `create table if not exists catalog_items (
  id text primary key,
  name text not null,
  category text not null,
  price integer not null,
  image_url text,
  in_stock boolean default true,
  description text,
  tag text
);

create table if not exists orders (
  id text primary key,
  order_code text not null,
  customer_name text not null,
  customer_phone text not null,
  occasion text,
  delivery_date text,
  delivery_type text,
  delivery_fee integer default 60,
  address text,
  items_json jsonb not null,
  total_amount integer not null,
  status text default 'Pending Quote',
  created_at timestamptz default now()
);`;

interface AdminDashboardProps {
  onExit: () => void;
}

export function AdminDashboard({ onExit }: AdminDashboardProps) {
  const {
    catalogItems,
    orders,
    dataSource,
    saveCatalogItem,
    deleteCatalogItem,
    toggleItemStock,
    updateItemPrice,
    updateOrderStatus,
  } = useStore();

  const [isUnlocked, setIsUnlocked] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(PIN_SESSION_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<'catalog' | 'orders'>('catalog');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'All' | CatalogCategory>('All');
  const [priceDrafts, setPriceDrafts] = useState<Record<string, string>>({});
  const [showAddModal, setShowAddModal] = useState(false);
  const [showSchemaHelp, setShowSchemaHelp] = useState(false);

  // Add Item Form State
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState<CatalogCategory>('Chocolates');
  const [newPrice, setNewPrice] = useState('');
  const [newTag, setNewTag] = useState('New');
  const [newDescription, setNewDescription] = useState('');
  const [newImageUrl, setNewImageUrl] = useState<string>(STUDIO_IMAGES.chocoFlatlay);

  const filteredCatalog = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return catalogItems.filter((item) => {
      if (categoryFilter !== 'All' && item.category !== categoryFilter) return false;
      if (q && !item.name.toLowerCase().includes(q) && !item.category.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [catalogItems, categoryFilter, searchQuery]);

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() === OWNER_PIN) {
      setIsUnlocked(true);
      setPinError(null);
      try {
        sessionStorage.setItem(PIN_SESSION_KEY, 'true');
      } catch {
        // ignore
      }
    } else {
      setPinError('Incorrect PIN. Default studio PIN is 1234.');
    }
  };

  const handleLock = () => {
    setIsUnlocked(false);
    setPinInput('');
    try {
      sessionStorage.removeItem(PIN_SESSION_KEY);
    } catch {
      // ignore
    }
  };

  const handleCreateItem = async (e: React.FormEvent) => {
    e.preventDefault();
    const numericPrice = Number(newPrice);
    if (!newName.trim() || Number.isNaN(numericPrice) || numericPrice <= 0) return;

    const item: CatalogItem = {
      id: `item-${Date.now()}`,
      name: newName.trim(),
      category: newCategory,
      price: Math.round(numericPrice),
      image_url: newImageUrl.trim() || STUDIO_IMAGES.hero,
      in_stock: true,
      description: newDescription.trim() || 'Handcrafted Rossie Wraps boutique item.',
      tag: newTag.trim() || 'Studio Pick',
    };

    await saveCatalogItem(item);
    setNewName('');
    setNewPrice('');
    setNewDescription('');
    setShowAddModal(false);
  };

  const commitPriceEdit = async (item: CatalogItem) => {
    const raw = priceDrafts[item.id];
    if (raw === undefined) return;
    const parsed = Number(raw);
    if (!Number.isNaN(parsed) && parsed >= 0 && parsed !== item.price) {
      await updateItemPrice(item.id, Math.round(parsed));
    }
    setPriceDrafts((prev) => {
      const next = { ...prev };
      delete next[item.id];
      return next;
    });
  };

  if (!isUnlocked) {
    return (
      <section className="min-h-[75vh] flex items-center justify-center px-4 py-16 bg-[#FFFDF9]">
        <div className="w-full max-w-md bg-white border border-[#3D2322]/12 rounded-2xl p-8 shadow-sm">
          <button
            type="button"
            onClick={onExit}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#3D2322]/70 hover:text-[#3D2322] mb-6 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Storefront
          </button>

          <div className="w-11 h-11 rounded-xl bg-[#F7ECE6] text-[#FF5C8A] flex items-center justify-center mb-4">
            <Lock className="w-5 h-5" />
          </div>

          <h1 className="text-2xl font-semibold text-[#3D2322]">
            Owner Studio Access
          </h1>
          <p className="text-sm text-[#3D2322]/70 mt-1.5">
            Enter your 4-digit studio PIN to manage bouquet prices, stock availability, and incoming WhatsApp orders.
          </p>

          <form onSubmit={handleUnlock} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="owner-pin"
                className="block text-xs font-medium text-[#3D2322]/80 mb-1.5"
              >
                Studio PIN (Default: 1234)
              </label>
              <input
                id="owner-pin"
                type="password"
                inputMode="numeric"
                maxLength={8}
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                placeholder="••••"
                autoFocus
                className="w-full rounded-xl border border-[#3D2322]/15 bg-[#FFFDF9] px-4 py-3 text-center text-lg tracking-[0.4em] font-semibold tabular-nums focus:outline-none focus:border-[#FF5C8A]"
              />
            </div>

            {pinError && (
              <p className="text-xs font-medium text-[#B42318]">{pinError}</p>
            )}

            <button
              type="submit"
              className="w-full py-3 px-4 rounded-xl bg-[#3D2322] hover:bg-[#2A1716] text-white text-sm font-semibold studio-transition cursor-pointer"
            >
              Unlock Owner Dashboard
            </button>
          </form>
        </div>
      </section>
    );
  }

  return (
    <section className="min-h-[82vh] bg-[#FFFDF9] py-10">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Top Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#3D2322]/10">
          <div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onExit}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#3D2322]/75 hover:text-[#3D2322] cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Storefront
              </button>
              <span className="text-[#3D2322]/30">/</span>
              <span className="text-xs font-medium text-[#3D2322]/70">
                {dataSource === 'supabase' ? 'Supabase Live Sync' : 'Local Studio Mode'}
              </span>
            </div>
            <h1 className="text-3xl font-semibold text-[#3D2322] mt-2">
              Rossie Wraps Owner Dashboard
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setShowSchemaHelp((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#3D2322]/15 bg-white text-xs font-medium text-[#3D2322] hover:border-[#3D2322]/30 cursor-pointer whitespace-nowrap"
            >
              <Database className="w-3.5 h-3.5" />
              Supabase SQL
            </button>

            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#FF5C8A] hover:bg-[#EB4676] text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              Add Item / Combo
            </button>

            <button
              type="button"
              onClick={handleLock}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#3D2322]/15 bg-white text-xs font-medium text-[#3D2322]/80 hover:text-[#3D2322] cursor-pointer whitespace-nowrap"
            >
              <LogOut className="w-3.5 h-3.5" />
              Lock
            </button>
          </div>
        </div>

        {/* Optional Supabase Schema Help Panel */}
        {showSchemaHelp && (
          <div className="bg-white border border-[#3D2322]/12 rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-[#3D2322]">
                Optional Supabase Tables (`catalog_items` &amp; `orders`)
              </p>
              <button
                type="button"
                onClick={() => setShowSchemaHelp(false)}
                className="text-xs text-[#3D2322]/60 hover:text-[#3D2322] cursor-pointer"
              >
                Close
              </button>
            </div>
            <p className="text-xs text-[#3D2322]/70">
              Currently running in{' '}
              <strong>
                {dataSource === 'supabase' ? 'Supabase Connected' : 'Local Fallback'}
              </strong>{' '}
              mode. Add <code className="px-1 bg-[#F7ECE6] rounded">VITE_SUPABASE_URL</code> and{' '}
              <code className="px-1 bg-[#F7ECE6] rounded">VITE_SUPABASE_ANON_KEY</code> to connect your project and run this SQL:
            </p>
            <pre className="text-xs bg-[#FAF5EF] border border-[#3D2322]/10 rounded-xl p-3.5 overflow-x-auto text-[#3D2322]">
              {SUPABASE_SCHEMA_SQL}
            </pre>
          </div>
        )}

        {/* Dashboard Tabs */}
        <div className="flex items-center gap-2 border-b border-[#3D2322]/10 pb-3">
          <button
            type="button"
            onClick={() => setActiveTab('catalog')}
            className={`px-4 py-2 rounded-lg text-sm font-medium studio-transition cursor-pointer whitespace-nowrap ${
              activeTab === 'catalog'
                ? 'bg-[#3D2322] text-white'
                : 'text-[#3D2322]/75 hover:bg-[#3D2322]/5'
            }`}
          >
            Catalog &amp; Stock ({catalogItems.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('orders')}
            className={`px-4 py-2 rounded-lg text-sm font-medium studio-transition cursor-pointer whitespace-nowrap ${
              activeTab === 'orders'
                ? 'bg-[#3D2322] text-white'
                : 'text-[#3D2322]/75 hover:bg-[#3D2322]/5'
            }`}
          >
            Customer Orders ({orders.length})
          </button>
        </div>

        {/* CATALOG TAB */}
        {activeTab === 'catalog' && (
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[#3D2322]/45 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search chocolates, earrings, combos..."
                  className="w-full rounded-xl border border-[#3D2322]/15 bg-white pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:border-[#FF5C8A]"
                />
              </div>
              <select
                value={categoryFilter}
                onChange={(e) =>
                  setCategoryFilter(e.target.value as 'All' | CatalogCategory)
                }
                className="rounded-xl border border-[#3D2322]/15 bg-white px-4 py-2.5 text-sm focus:outline-none focus:border-[#FF5C8A]"
              >
                <option value="All">All Categories</option>
                {ALL_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="bg-white border border-[#3D2322]/10 rounded-2xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#3D2322]/10 bg-[#FAF5EF] text-xs font-medium text-[#3D2322]/70">
                      <th className="py-3.5 px-4">Item</th>
                      <th className="py-3.5 px-4">Category</th>
                      <th className="py-3.5 px-4">Price (₹)</th>
                      <th className="py-3.5 px-4">Availability</th>
                      <th className="py-3.5 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#3D2322]/8 text-sm">
                    {filteredCatalog.map((item) => {
                      const draftVal =
                        priceDrafts[item.id] !== undefined
                          ? priceDrafts[item.id]
                          : String(item.price);
                      return (
                        <tr key={item.id} className="hover:bg-[#FFFDF9]">
                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-3">
                              <div className="w-11 h-11 rounded-lg overflow-hidden shrink-0 bg-[#F7ECE6]">
                                <StudioImage
                                  src={item.image_url}
                                  alt={item.name}
                                  className="w-full h-full object-cover"
                                />
                              </div>
                              <div className="min-w-0">
                                <p className="font-semibold text-[#3D2322] truncate max-w-[230px]">
                                  {item.name}
                                </p>
                                <p className="text-xs text-[#3D2322]/55 truncate max-w-[230px]">
                                  {item.tag || 'Studio Item'}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="py-3.5 px-4 text-xs text-[#3D2322]/75 whitespace-nowrap">
                            {item.category}
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="inline-flex items-center gap-1.5">
                              <span className="text-xs text-[#3D2322]/60">₹</span>
                              <input
                                type="number"
                                min={0}
                                value={draftVal}
                                onChange={(e) =>
                                  setPriceDrafts((prev) => ({
                                    ...prev,
                                    [item.id]: e.target.value,
                                  }))
                                }
                                onBlur={() => commitPriceEdit(item)}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') {
                                    commitPriceEdit(item);
                                  }
                                }}
                                className="w-20 rounded-lg border border-[#3D2322]/15 bg-[#FFFDF9] px-2.5 py-1.5 text-sm font-medium tabular-nums focus:outline-none focus:border-[#FF5C8A]"
                              />
                              {priceDrafts[item.id] !== undefined &&
                                Number(priceDrafts[item.id]) !== item.price && (
                                  <button
                                    type="button"
                                    onClick={() => commitPriceEdit(item)}
                                    title="Save Price"
                                    className="p-1.5 rounded-md bg-[#E6F7ED] text-[#1D6B42] cursor-pointer"
                                  >
                                    <Check className="w-3.5 h-3.5" />
                                  </button>
                                )}
                            </div>
                          </td>
                          <td className="py-3.5 px-4">
                            <button
                              type="button"
                              onClick={() => toggleItemStock(item.id)}
                              className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium studio-transition cursor-pointer whitespace-nowrap ${
                                item.in_stock
                                  ? 'bg-[#E6F7ED] text-[#1D6B42]'
                                  : 'bg-[#FDECEC] text-[#B42318]'
                              }`}
                            >
                              {item.in_stock ? 'In Stock' : 'Sold Out'}
                            </button>
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            <button
                              type="button"
                              onClick={() => deleteCatalogItem(item.id)}
                              aria-label={`Delete ${item.name}`}
                              className="p-2 rounded-lg text-[#3D2322]/45 hover:text-[#B42318] hover:bg-[#FDECEC]/60 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ORDERS TAB */}
        {activeTab === 'orders' && (
          <div className="space-y-4">
            {orders.length === 0 ? (
              <div className="bg-white border border-[#3D2322]/10 rounded-2xl p-10 text-center text-sm text-[#3D2322]/70">
                No customer orders yet. Orders placed via the Cart Drawer appear here automatically.
              </div>
            ) : (
              orders.map((order) => (
                <article
                  key={order.id}
                  className="bg-white border border-[#3D2322]/10 rounded-2xl p-5 sm:p-6 space-y-4"
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[#3D2322]/10">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#3D2322]/60">
                        <span className="font-semibold text-[#3D2322] text-sm tabular-nums">
                          {order.order_code}
                        </span>
                        <span>·</span>
                        <span>{order.occasion}</span>
                        <span>·</span>
                        <span>Delivery: {order.delivery_date}</span>
                        <span>·</span>
                        <span>{order.delivery_type}</span>
                      </div>
                      <h3 className="text-lg font-semibold text-[#3D2322] mt-1">
                        {order.customer_name} ·{' '}
                        <span className="tabular-nums font-medium text-[#3D2322]/80">
                          {order.customer_phone}
                        </span>
                      </h3>
                      <p className="text-xs text-[#3D2322]/70 mt-1">
                        {order.address}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <div className="text-right mr-2">
                        <span className="block text-[11px] text-[#3D2322]/55">
                          Total
                        </span>
                        <span className="text-lg font-semibold text-[#3D2322] tabular-nums">
                          {formatINR(order.total_amount)}
                        </span>
                      </div>

                      <select
                        value={order.status}
                        onChange={(e) =>
                          updateOrderStatus(order.id, e.target.value as OrderStatus)
                        }
                        className="rounded-lg border border-[#3D2322]/15 bg-[#FFFDF9] px-3 py-2 text-xs font-medium text-[#3D2322] focus:outline-none focus:border-[#FF5C8A]"
                      >
                        {ORDER_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>

                      <a
                        href={buildCustomerReplyWhatsAppUrl(order)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#216E45] hover:bg-[#1A5837] text-white text-xs font-semibold studio-transition whitespace-nowrap"
                      >
                        Reply on WhatsApp
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>

                  {/* Itemized Order Breakdown */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {order.items_json.map((item) => (
                      <div
                        key={item.cartItemId}
                        className="p-3.5 rounded-xl bg-[#FAF5EF] border border-[#3D2322]/8 text-xs space-y-1.5"
                      >
                        <div className="flex justify-between font-semibold text-[#3D2322]">
                          <span>
                            {item.title} × {item.quantity}
                          </span>
                          <span className="tabular-nums">
                            {formatINR(item.unitPrice * item.quantity)}
                          </span>
                        </div>
                        {item.customDetails && (
                          <div className="text-[#3D2322]/75 space-y-1">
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
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </article>
              ))
            )}
          </div>
        )}
      </div>

      {/* Add New Catalog Item Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-[#3D2322]/45"
            onClick={() => setShowAddModal(false)}
          />
          <div className="relative w-full max-w-lg bg-white rounded-2xl border border-[#3D2322]/12 p-6 shadow-xl space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-[#3D2322]/10">
              <h2 className="text-xl font-semibold text-[#3D2322]">
                Add Catalog Item or Combo
              </h2>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="p-1.5 rounded-lg text-[#3D2322]/60 hover:bg-[#3D2322]/5 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateItem} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#3D2322]/80 mb-1">
                  Item Name *
                </label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g., Lindt Lindor Strawberry Truffles"
                  className="w-full rounded-xl border border-[#3D2322]/15 bg-[#FFFDF9] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#FF5C8A]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#3D2322]/80 mb-1">
                    Category
                  </label>
                  <select
                    value={newCategory}
                    onChange={(e) =>
                      setNewCategory(e.target.value as CatalogCategory)
                    }
                    className="w-full rounded-xl border border-[#3D2322]/15 bg-[#FFFDF9] px-3 py-2.5 text-sm focus:outline-none focus:border-[#FF5C8A]"
                  >
                    {ALL_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#3D2322]/80 mb-1">
                    Price (₹ INR) *
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={newPrice}
                    onChange={(e) => setNewPrice(e.target.value)}
                    placeholder="299"
                    className="w-full rounded-xl border border-[#3D2322]/15 bg-[#FFFDF9] px-3.5 py-2.5 text-sm tabular-nums focus:outline-none focus:border-[#FF5C8A]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#3D2322]/80 mb-1">
                  Tag (e.g., Bestseller, Trending)
                </label>
                <input
                  type="text"
                  value={newTag}
                  onChange={(e) => setNewTag(e.target.value)}
                  className="w-full rounded-xl border border-[#3D2322]/15 bg-[#FFFDF9] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#FF5C8A]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#3D2322]/80 mb-1">
                  Image URL or Studio Preset
                </label>
                <input
                  type="text"
                  value={newImageUrl}
                  onChange={(e) => setNewImageUrl(e.target.value)}
                  placeholder="https://... or choose preset below"
                  className="w-full rounded-xl border border-[#3D2322]/15 bg-[#FFFDF9] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#FF5C8A]"
                />
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {STUDIO_IMAGE_PRESETS.map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => setNewImageUrl(preset.url)}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-medium border cursor-pointer ${
                        newImageUrl === preset.url
                          ? 'bg-[#3D2322] text-white border-[#3D2322]'
                          : 'bg-[#FFFDF9] text-[#3D2322]/75 border-[#3D2322]/15'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#3D2322]/80 mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  placeholder="Short boutique description for customers..."
                  className="w-full rounded-xl border border-[#3D2322]/15 bg-[#FFFDF9] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#FF5C8A]"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2.5 rounded-xl border border-[#3D2322]/15 text-xs font-medium text-[#3D2322] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#FF5C8A] hover:bg-[#EB4676] text-white text-xs font-semibold cursor-pointer"
                >
                  Save to Catalog
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
