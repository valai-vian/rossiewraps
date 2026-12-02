import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { INITIAL_CATALOG_ITEMS, INITIAL_SAMPLE_ORDERS } from '../data/seedData';
import { CatalogItem, OrderRecord, OrderStatus } from '../types';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

const CATALOG_STORAGE_KEY = 'rossiewraps_catalog_v1';
const ORDERS_STORAGE_KEY = 'rossiewraps_orders_v1';

export const isSupabaseConfigured = Boolean(
  SUPABASE_URL &&
    SUPABASE_ANON_KEY &&
    SUPABASE_URL.startsWith('http') &&
    !SUPABASE_URL.includes('YOUR_')
);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(SUPABASE_URL!, SUPABASE_ANON_KEY!)
  : null;

function readLocalCatalog(): CatalogItem[] {
  try {
    const raw = localStorage.getItem(CATALOG_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(CATALOG_STORAGE_KEY, JSON.stringify(INITIAL_CATALOG_ITEMS));
      return INITIAL_CATALOG_ITEMS;
    }
    const parsed = JSON.parse(raw) as CatalogItem[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_CATALOG_ITEMS;
  } catch {
    return INITIAL_CATALOG_ITEMS;
  }
}

function writeLocalCatalog(items: CatalogItem[]): void {
  try {
    localStorage.setItem(CATALOG_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // ignore storage quota errors
  }
}

function readLocalOrders(): OrderRecord[] {
  try {
    const raw = localStorage.getItem(ORDERS_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(INITIAL_SAMPLE_ORDERS));
      return INITIAL_SAMPLE_ORDERS;
    }
    const parsed = JSON.parse(raw) as OrderRecord[];
    return Array.isArray(parsed) ? parsed : INITIAL_SAMPLE_ORDERS;
  } catch {
    return INITIAL_SAMPLE_ORDERS;
  }
}

function writeLocalOrders(orders: OrderRecord[]): void {
  try {
    localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
  } catch {
    // ignore storage quota errors
  }
}

export async function fetchCatalogItems(): Promise<{
  items: CatalogItem[];
  source: 'supabase' | 'local';
}> {
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('catalog_items')
        .select('*')
        .order('category', { ascending: true });

      if (!error && data && data.length > 0) {
        const normalized = data as CatalogItem[];
        writeLocalCatalog(normalized);
        return { items: normalized, source: 'supabase' };
      }
    } catch {
      // fall through cleanly to localStorage fallback
    }
  }

  return { items: readLocalCatalog(), source: 'local' };
}

export async function upsertCatalogItem(item: CatalogItem): Promise<CatalogItem[]> {
  const current = readLocalCatalog();
  const exists = current.some((entry) => entry.id === item.id);
  const next = exists
    ? current.map((entry) => (entry.id === item.id ? item : entry))
    : [item, ...current];

  writeLocalCatalog(next);

  if (supabase) {
    try {
      await supabase.from('catalog_items').upsert({
        id: item.id,
        name: item.name,
        category: item.category,
        price: item.price,
        image_url: item.image_url,
        in_stock: item.in_stock,
        description: item.description,
        tag: item.tag,
      });
    } catch {
      // local cache already updated
    }
  }

  return next;
}

export async function removeCatalogItem(id: string): Promise<CatalogItem[]> {
  const next = readLocalCatalog().filter((item) => item.id !== id);
  writeLocalCatalog(next);

  if (supabase) {
    try {
      await supabase.from('catalog_items').delete().eq('id', id);
    } catch {
      // local cache already updated
    }
  }

  return next;
}

export async function resetLocalCatalogToSeed(): Promise<CatalogItem[]> {
  writeLocalCatalog(INITIAL_CATALOG_ITEMS);
  return INITIAL_CATALOG_ITEMS;
}

export async function fetchOrders(): Promise<{
  orders: OrderRecord[];
  source: 'supabase' | 'local';
}> {
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false });

      if (!error && data) {
        const normalized = data as OrderRecord[];
        writeLocalOrders(normalized);
        return { orders: normalized, source: 'supabase' };
      }
    } catch {
      // fall through cleanly to localStorage fallback
    }
  }

  return { orders: readLocalOrders(), source: 'local' };
}

export async function createOrder(order: OrderRecord): Promise<OrderRecord[]> {
  const current = readLocalOrders();
  const next = [order, ...current];
  writeLocalOrders(next);

  if (supabase) {
    try {
      await supabase.from('orders').insert({
        id: order.id,
        order_code: order.order_code,
        customer_name: order.customer_name,
        customer_phone: order.customer_phone,
        occasion: order.occasion,
        delivery_date: order.delivery_date,
        delivery_type: order.delivery_type,
        delivery_fee: order.delivery_fee,
        address: order.address,
        items_json: order.items_json,
        total_amount: order.total_amount,
        status: order.status,
        created_at: order.created_at,
      });
    } catch {
      // local cache already updated
    }
  }

  return next;
}

export async function updateOrderStatusInStore(
  orderId: string,
  status: OrderStatus
): Promise<OrderRecord[]> {
  const next = readLocalOrders().map((order) =>
    order.id === orderId ? { ...order, status } : order
  );
  writeLocalOrders(next);

  if (supabase) {
    try {
      await supabase.from('orders').update({ status }).eq('id', orderId);
    } catch {
      // local cache already updated
    }
  }

  return next;
}
