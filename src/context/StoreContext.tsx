import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { INITIAL_CATALOG_ITEMS, STUDIO_IMAGES, WRAP_STYLES } from '../data/seedData';
import {
  createOrder,
  fetchCatalogItems,
  fetchOrders,
  removeCatalogItem,
  updateOrderStatusInStore,
  upsertCatalogItem,
} from '../lib/supabase';
import {
  BuilderDraft,
  CartItem,
  CatalogItem,
  CustomBouquetItemEntry,
  DeliveryType,
  OrderRecord,
  OrderStatus,
} from '../types';
import { generateOrderCode } from '../utils/whatsappHelper';

const CART_STORAGE_KEY = 'blisswrap_cart_v1';

const DEFAULT_BUILDER_DRAFT: BuilderDraft = {
  baseId: 'base-classic',
  wrapStyleId: 'korean-matte-pink',
  selectedAddons: {
    'choc-ferrero': 1,
    'decor-roses': 1,
  },
  specialWishes: '',
  referenceImageUrl: '',
  giftCardNote: '',
};

interface SubmitOrderPayload {
  customerName: string;
  customerPhone: string;
  occasion: string;
  deliveryDate: string;
  deliveryType: DeliveryType;
  address: string;
}

interface StoreContextValue {
  catalogItems: CatalogItem[];
  orders: OrderRecord[];
  dataSource: 'supabase' | 'local';
  isLoading: boolean;
  cart: CartItem[];
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  cartCount: number;
  cartSubtotal: number;
  builderDraft: BuilderDraft;
  builderStep: number;
  setBuilderStep: (step: number) => void;
  updateBuilderDraft: (patch: Partial<BuilderDraft>) => void;
  setAddonQty: (itemId: string, qty: number) => void;
  resetBuilder: () => void;
  loadComboIntoBuilder: (combo: CatalogItem) => void;
  builderTotal: number;
  addCustomBouquetToCart: () => void;
  addReadyItemToCart: (item: CatalogItem) => void;
  updateCartQty: (cartItemId: string, qty: number) => void;
  removeFromCart: (cartItemId: string) => void;
  clearCart: () => void;
  submitOrder: (payload: SubmitOrderPayload) => Promise<OrderRecord>;
  updateOrderStatus: (orderId: string, status: OrderStatus) => Promise<void>;
  saveCatalogItem: (item: CatalogItem) => Promise<void>;
  deleteCatalogItem: (id: string) => Promise<void>;
  toggleItemStock: (id: string) => Promise<void>;
  updateItemPrice: (id: string, price: number) => Promise<void>;
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

function loadInitialCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as CartItem[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [catalogItems, setCatalogItems] = useState<CatalogItem[]>(INITIAL_CATALOG_ITEMS);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [dataSource, setDataSource] = useState<'supabase' | 'local'>('local');
  const [isLoading, setIsLoading] = useState(true);

  const [cart, setCart] = useState<CartItem[]>(loadInitialCart);
  const [isCartOpen, setIsCartOpen] = useState(false);

  const [builderDraft, setBuilderDraft] = useState<BuilderDraft>(DEFAULT_BUILDER_DRAFT);
  const [builderStep, setBuilderStep] = useState<number>(1);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  useEffect(() => {
    let active = true;
    async function hydrate() {
      setIsLoading(true);
      const [catalogRes, ordersRes] = await Promise.all([fetchCatalogItems(), fetchOrders()]);
      if (!active) return;
      setCatalogItems(catalogRes.items);
      setOrders(ordersRes.orders);
      setDataSource(catalogRes.source);
      setIsLoading(false);
    }
    hydrate();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage quota errors
    }
  }, [cart]);

  const updateBuilderDraft = useCallback((patch: Partial<BuilderDraft>) => {
    setBuilderDraft((prev) => ({ ...prev, ...patch }));
  }, []);

  const setAddonQty = useCallback((itemId: string, qty: number) => {
    setBuilderDraft((prev) => {
      const nextAddons = { ...prev.selectedAddons };
      if (qty <= 0) {
        delete nextAddons[itemId];
      } else {
        nextAddons[itemId] = Math.min(qty, 12);
      }
      return { ...prev, selectedAddons: nextAddons };
    });
  }, []);

  const resetBuilder = useCallback(() => {
    const firstInStockBase =
      catalogItems.find((i) => i.category === 'Bouquet Bases' && i.in_stock)?.id ?? 'base-classic';
    setBuilderDraft({
      ...DEFAULT_BUILDER_DRAFT,
      baseId: firstInStockBase,
      selectedAddons: {},
    });
    setBuilderStep(1);
  }, [catalogItems]);

  const loadComboIntoBuilder = useCallback(
    (combo: CatalogItem) => {
      const preset = combo.preset;
      const bases = catalogItems.filter((i) => i.category === 'Bouquet Bases');
      const matchedBase =
        bases.find((b) => preset && b.name === preset.baseName && b.in_stock) ??
        bases.find((b) => b.in_stock) ??
        bases[0];

      const selectedAddons: Record<string, number> = {};
      if (preset?.addonNames) {
        Object.entries(preset.addonNames).forEach(([addonName, qty]) => {
          const found = catalogItems.find((item) => item.name === addonName && item.in_stock);
          if (found) {
            selectedAddons[found.id] = qty;
          }
        });
      }

      setBuilderDraft({
        baseId: matchedBase?.id ?? 'base-classic',
        wrapStyleId: preset?.wrapStyleId ?? 'korean-matte-pink',
        selectedAddons,
        specialWishes: `Inspired by "${combo.name}"`,
        referenceImageUrl: '',
        giftCardNote: preset?.defaultNote ?? '',
      });
      setBuilderStep(2);
      showToast(`Loaded "${combo.name}" into your Custom Studio`);
    },
    [catalogItems, showToast]
  );

  const builderTotal = useMemo(() => {
    const baseItem = catalogItems.find((i) => i.id === builderDraft.baseId);
    const basePrice = baseItem ? baseItem.price : 499;
    const addonsPrice = Object.entries(builderDraft.selectedAddons).reduce((sum, [id, qty]) => {
      const item = catalogItems.find((i) => i.id === id);
      if (!item || !item.in_stock) return sum;
      return sum + item.price * qty;
    }, 0);
    return basePrice + addonsPrice;
  }, [builderDraft, catalogItems]);

  const addCustomBouquetToCart = useCallback(() => {
    const baseItem =
      catalogItems.find((i) => i.id === builderDraft.baseId) ??
      catalogItems.find((i) => i.category === 'Bouquet Bases');
    const wrapStyle =
      WRAP_STYLES.find((w) => w.id === builderDraft.wrapStyleId) ?? WRAP_STYLES[0];

    if (!baseItem) return;

    const addons: CustomBouquetItemEntry[] = Object.entries(builderDraft.selectedAddons)
      .map(([itemId, quantity]) => {
        const found = catalogItems.find((i) => i.id === itemId);
        if (!found || !found.in_stock || quantity <= 0) return null;
        return {
          itemId: found.id,
          name: found.name,
          category: found.category,
          price: found.price,
          quantity,
        };
      })
      .filter((entry): entry is CustomBouquetItemEntry => entry !== null);

    const addonsCost = addons.reduce((acc, a) => acc + a.price * a.quantity, 0);
    const unitPrice = baseItem.price + addonsCost;

    const customCartItem: CartItem = {
      cartItemId: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      type: 'custom',
      title: `Custom ${baseItem.name.replace(' Base', '')} Bouquet`,
      unitPrice,
      quantity: 1,
      image_url: baseItem.image_url || STUDIO_IMAGES.hero,
      customDetails: {
        baseId: baseItem.id,
        baseName: baseItem.name,
        basePrice: baseItem.price,
        wrapStyleId: wrapStyle.id,
        wrapStyleName: wrapStyle.name,
        addons,
        specialWishes: builderDraft.specialWishes.trim(),
        referenceImageUrl: builderDraft.referenceImageUrl,
        giftCardNote: builderDraft.giftCardNote.trim(),
      },
    };

    setCart((prev) => [customCartItem, ...prev]);
    resetBuilder();
    setIsCartOpen(true);
    showToast('Custom bouquet added to your bag!');
  }, [builderDraft, catalogItems, resetBuilder, showToast]);

  const addReadyItemToCart = useCallback(
    (item: CatalogItem) => {
      if (!item.in_stock) return;
      setCart((prev) => {
        const existing = prev.find(
          (entry) => entry.type === 'ready' && entry.catalogItemId === item.id
        );
        if (existing) {
          return prev.map((entry) =>
            entry.cartItemId === existing.cartItemId
              ? { ...entry, quantity: entry.quantity + 1 }
              : entry
          );
        }
        return [
          {
            cartItemId: `ready-${item.id}-${Date.now()}`,
            type: 'ready',
            title: item.name,
            unitPrice: item.price,
            quantity: 1,
            image_url: item.image_url || STUDIO_IMAGES.hero,
            catalogItemId: item.id,
          },
          ...prev,
        ];
      });
      setIsCartOpen(true);
      showToast(`Added "${item.name}" to your bag`);
    },
    [showToast]
  );

  const updateCartQty = useCallback((cartItemId: string, qty: number) => {
    setCart((prev) => {
      if (qty <= 0) {
        return prev.filter((item) => item.cartItemId !== cartItemId);
      }
      return prev.map((item) =>
        item.cartItemId === cartItemId ? { ...item, quantity: qty } : item
      );
    });
  }, []);

  const removeFromCart = useCallback((cartItemId: string) => {
    setCart((prev) => prev.filter((item) => item.cartItemId !== cartItemId));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const cartSubtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
    [cart]
  );

  const submitOrder = useCallback(
    async (payload: SubmitOrderPayload): Promise<OrderRecord> => {
      const deliveryFee = payload.deliveryType === 'Pan-India Shipping' ? 120 : 60;
      const newOrder: OrderRecord = {
        id: `ord-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        order_code: generateOrderCode(),
        customer_name: payload.customerName.trim(),
        customer_phone: payload.customerPhone.trim(),
        occasion: payload.occasion,
        delivery_date: payload.deliveryDate,
        delivery_type: payload.deliveryType,
        delivery_fee: deliveryFee,
        address: payload.address.trim(),
        items_json: cart,
        total_amount: cartSubtotal + deliveryFee,
        status: 'Pending Quote',
        created_at: new Date().toISOString(),
      };

      const nextOrders = await createOrder(newOrder);
      setOrders(nextOrders);
      clearCart();
      showToast(`Order ${newOrder.order_code} saved!`);
      return newOrder;
    },
    [cart, cartSubtotal, clearCart, showToast]
  );

  const updateOrderStatus = useCallback(
    async (orderId: string, status: OrderStatus) => {
      const next = await updateOrderStatusInStore(orderId, status);
      setOrders(next);
      showToast(`Order updated to ${status}`);
    },
    [showToast]
  );

  const saveCatalogItem = useCallback(
    async (item: CatalogItem) => {
      const next = await upsertCatalogItem(item);
      setCatalogItems(next);
      showToast(`Saved "${item.name}"`);
    },
    [showToast]
  );

  const deleteCatalogItem = useCallback(
    async (id: string) => {
      const next = await removeCatalogItem(id);
      setCatalogItems(next);
      showToast('Item removed from catalog');
    },
    [showToast]
  );

  const toggleItemStock = useCallback(
    async (id: string) => {
      const found = catalogItems.find((i) => i.id === id);
      if (!found) return;
      const updated = { ...found, in_stock: !found.in_stock };
      const next = await upsertCatalogItem(updated);
      setCatalogItems(next);
      showToast(
        `${updated.name} marked ${updated.in_stock ? 'In Stock' : 'Sold Out'}`
      );
    },
    [catalogItems, showToast]
  );

  const updateItemPrice = useCallback(
    async (id: string, price: number) => {
      const found = catalogItems.find((i) => i.id === id);
      if (!found || Number.isNaN(price) || price < 0) return;
      const updated = { ...found, price };
      const next = await upsertCatalogItem(updated);
      setCatalogItems(next);
      showToast(`Updated ${updated.name} to ₹${price}`);
    },
    [catalogItems, showToast]
  );

  const value: StoreContextValue = {
    catalogItems,
    orders,
    dataSource,
    isLoading,
    cart,
    isCartOpen,
    setIsCartOpen,
    cartCount,
    cartSubtotal,
    builderDraft,
    builderStep,
    setBuilderStep,
    updateBuilderDraft,
    setAddonQty,
    resetBuilder,
    loadComboIntoBuilder,
    builderTotal,
    addCustomBouquetToCart,
    addReadyItemToCart,
    updateCartQty,
    removeFromCart,
    clearCart,
    submitOrder,
    updateOrderStatus,
    saveCatalogItem,
    deleteCatalogItem,
    toggleItemStock,
    updateItemPrice,
    toastMessage,
    showToast,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used inside StoreProvider');
  }
  return ctx;
}
