export type CatalogCategory =
  | 'Bouquet Bases'
  | 'Chocolates'
  | 'Earrings & Jewelry'
  | 'Plushies & Toys'
  | 'Flowers & Lights'
  | 'Ready-to-Ship Combos';

export interface ComboPresetConfig {
  baseName: string;
  wrapStyleId: string;
  addonNames: Record<string, number>;
  defaultNote?: string;
}

export interface CatalogItem {
  id: string;
  name: string;
  category: CatalogCategory;
  price: number;
  image_url: string;
  in_stock: boolean;
  description: string;
  tag: string;
  preset?: ComboPresetConfig;
}

export interface WrapStyleOption {
  id: string;
  name: string;
  subtitle: string;
  swatchHex: string;
  accentHex: string;
  borderHex: string;
}

export interface CustomBouquetItemEntry {
  itemId: string;
  name: string;
  category: CatalogCategory;
  price: number;
  quantity: number;
}

export interface CustomBouquetDetails {
  baseId: string;
  baseName: string;
  basePrice: number;
  wrapStyleId: string;
  wrapStyleName: string;
  addons: CustomBouquetItemEntry[];
  specialWishes: string;
  referenceImageUrl: string;
  giftCardNote: string;
}

export interface CartItem {
  cartItemId: string;
  type: 'custom' | 'ready';
  title: string;
  unitPrice: number;
  quantity: number;
  image_url: string;
  catalogItemId?: string;
  customDetails?: CustomBouquetDetails;
}

export type OrderStatus = 'Pending Quote' | 'Confirmed' | 'Crafting' | 'Delivered';

export type DeliveryType = 'Local Delivery / Pickup' | 'Pan-India Shipping';

export interface OrderRecord {
  id: string;
  order_code: string;
  customer_name: string;
  customer_phone: string;
  occasion: string;
  delivery_date: string;
  delivery_type: DeliveryType;
  delivery_fee: number;
  address: string;
  items_json: CartItem[];
  total_amount: number;
  status: OrderStatus;
  created_at: string;
}

export interface BuilderDraft {
  baseId: string;
  wrapStyleId: string;
  selectedAddons: Record<string, number>;
  specialWishes: string;
  referenceImageUrl: string;
  giftCardNote: string;
}
