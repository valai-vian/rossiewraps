import { CatalogItem, OrderRecord, WrapStyleOption } from '../types';

export const BRAND_INFO = {
  name: 'Rossie Wraps',
  handle: 'rossie_wraps',
  subtitle: 'Wraps by Charvana',
  founders: 'Bhavana & Charu',
  location: 'Madurai',
  customersStat: '1k+ happy customers',
  postsCount: '113 posts',
  policyNote: 'Prepaid orders only · No cancellation · No refund',
  logoUrl: '/assets/aistudio/image_3769c893.png',
  instagramUrl: 'https://www.instagram.com/rossie_wraps/',
} as const;

export const STUDIO_IMAGES = {
  hero: '/src/assets/images/hero_bouquet_studio_1796191723462.jpg',
  chocoLuxe: '/src/assets/images/combo_chocolate_luxe_1796191723718.jpg',
  earringBloom: '/src/assets/images/combo_earring_bloom_1796191724272.jpg',
  plushCuddle: '/src/assets/images/combo_plush_cuddle_1796191724792.jpg',
  chocoFlatlay: '/src/assets/images/addon_chocolates_flatlay_1796191725486.jpg',
  jewelryPlush: '/src/assets/images/addon_jewelry_plush_1796191726539.jpg',
} as const;

export interface OccasionTheme {
  id: string;
  label: string;
  headline: string;
  ctaLabel: string;
  accentHex: string;
  petalHex: string;
  petalLightHex: string;
  image: string;
  presetComboId: string;
  notePrompt: string;
}

export const OCCASION_THEMES: OccasionTheme[] = [
  {
    id: 'everything',
    label: 'Everything',
    headline: 'Celebration',
    ctaLabel: 'Build Custom Wrap',
    accentHex: '#FF5C8A',
    petalHex: '#F38AA8',
    petalLightHex: '#FCE2EA',
    image: STUDIO_IMAGES.hero,
    presetComboId: 'combo-royal-signature',
    notePrompt: 'Crafting magic daily, wrapped around what they love.',
  },
  {
    id: 'birthday',
    label: 'Birthday',
    headline: 'Birthday',
    ctaLabel: 'Send Birthday',
    accentHex: '#6E459E',
    petalHex: '#A784D4',
    petalLightHex: '#EAE0F7',
    image: STUDIO_IMAGES.earringBloom,
    presetComboId: 'combo-jhumka-bloom',
    notePrompt: 'Wishing you a birthday filled with sweet surprises!',
  },
  {
    id: 'valentines',
    label: 'Romance',
    headline: 'Valentines',
    ctaLabel: 'Send Valentines',
    accentHex: '#9E1B32',
    petalHex: '#D85A70',
    petalLightHex: '#F9DDE2',
    image: STUDIO_IMAGES.chocoLuxe,
    presetComboId: 'combo-midnight-cacao',
    notePrompt: 'For every sweet moment we share together.',
  },
  {
    id: 'sorry',
    label: "I'm Sorry",
    headline: 'Sweet Peace',
    ctaLabel: 'Send Apology Wrap',
    accentHex: '#B66379',
    petalHex: '#E5A2B5',
    petalLightHex: '#FBEAF0',
    image: STUDIO_IMAGES.plushCuddle,
    presetComboId: 'combo-teddy-cuddle',
    notePrompt: 'Sending the softest teddy & chocolates to make you smile.',
  },
  {
    id: 'just-because',
    label: 'Just Because',
    headline: 'Just Because',
    ctaLabel: 'Send Just Because',
    accentHex: '#9C7324',
    petalHex: '#E6B84C',
    petalLightHex: '#FBF0D1',
    image: STUDIO_IMAGES.chocoFlatlay,
    presetComboId: 'combo-choco-mini',
    notePrompt: 'No occasion needed—just wanted to brighten your day!',
  },
];

export interface ArrangementHotspot {
  id: string;
  xPercent: number;
  yPercent: number;
  title: string;
  subtitle: string;
  price: number;
  itemId: string;
}

export const ARRANGEMENT_HOTSPOTS: ArrangementHotspot[] = [
  {
    id: 'hs-jhumkas',
    xPercent: 40,
    yPercent: 44,
    title: 'Handcrafted Earrings Slot',
    subtitle: 'Oxidized jhumkas or freshwater pearl studs pinned cleanly on velvet cardstock.',
    price: 199,
    itemId: 'jewel-jhumka',
  },
  {
    id: 'hs-chocolates',
    xPercent: 52,
    yPercent: 55,
    title: 'Ferrero Rocher & Silk',
    subtitle: 'Golden hazelnut truffles mounted securely on floral skewers without melting.',
    price: 249,
    itemId: 'choc-ferrero',
  },
  {
    id: 'hs-teddy',
    xPercent: 64,
    yPercent: 39,
    title: '15cm Cream Plush Teddy',
    subtitle: 'Soft buttercream keepsake teddy tucked beside silk blush blooms.',
    price: 299,
    itemId: 'toy-teddy',
  },
  {
    id: 'hs-wrap',
    xPercent: 32,
    yPercent: 68,
    title: 'Korean Matte Wrap & Satin Bow',
    subtitle: 'Multi-layered waterproof matte sheets hand-pleated in our Madurai studio.',
    price: 499,
    itemId: 'base-classic',
  },
  {
    id: 'hs-lights',
    xPercent: 58,
    yPercent: 26,
    title: 'Warm Micro Fairy Lights',
    subtitle: 'Copper-wire glowing strands woven through baby’s breath & velvet roses.',
    price: 99,
    itemId: 'decor-lights',
  },
];

export const CUSTOMER_TESTIMONIALS = [
  {
    quote:
      '“Ordered a midnight chocolate & jhumka wrap for my sister’s birthday in Madurai—she cried happy tears before even unwrapping the ribbon.”',
    name: 'Keerthana R.',
    city: 'Madurai',
  },
  {
    quote:
      '“Bhavana & Charu matched the exact pastel lavender paper I requested and tucked our Polaroid right beside the pearl studs.”',
    name: 'Shruti V.',
    city: 'Chennai',
  },
  {
    quote:
      '“Everything arrived intact in Pan-India bubble-cushioned packaging. The handwritten note made it feel deeply personal.”',
    name: 'Arjun Karthik',
    city: 'Bengaluru',
  },
  {
    quote:
      '“I loved customizing every chocolate bar and plushie myself instead of settling for a generic hamper. Worth every rupee.”',
    name: 'Divya Krishnan',
    city: 'Coimbatore',
  },
  {
    quote:
      '“The warm fairy lights woven around the Ferrero Rochers looked magical when she opened the box at dinner.”',
    name: 'Nikhil Subramanian',
    city: 'Madurai',
  },
  {
    quote:
      '“My third order with Rossie Wraps! Smooth WhatsApp confirmation and gorgeous Korean wrapping every single time.”',
    name: 'Meenakshi S.',
    city: 'Trichy',
  },
];

export const WRAP_STYLES: WrapStyleOption[] = [
  {
    id: 'korean-matte-pink',
    name: 'Korean Matte Pink',
    subtitle: 'Soft blush waterproof sheets with dusty rose ribbon',
    swatchHex: '#F7C9D4',
    accentHex: '#FF5C8A',
    borderHex: '#E59DB1',
  },
  {
    id: 'midnight-black-gold',
    name: 'Midnight Black & Gold',
    subtitle: 'Matte noir Korean wrap edged with champagne gold trim',
    swatchHex: '#231F20',
    accentHex: '#D4AF37',
    borderHex: '#4A413D',
  },
  {
    id: 'pastel-lavender',
    name: 'Pastel Lavender',
    subtitle: 'Dreamy lilac matte paper paired with ivory satin bow',
    swatchHex: '#DCD0EA',
    accentHex: '#8E6CB8',
    borderHex: '#BFAED6',
  },
  {
    id: 'satin-ribbon',
    name: 'Satin Ribbon Cream',
    subtitle: 'Warm buttercream textured wrap with double-faced silk bow',
    swatchHex: '#F4E8D8',
    accentHex: '#B67B5B',
    borderHex: '#D9C4AA',
  },
];

export const INITIAL_CATALOG_ITEMS: CatalogItem[] = [
  // Bouquet Bases
  {
    id: 'base-mini',
    name: 'Mini Cone Base',
    category: 'Bouquet Bases',
    price: 299,
    image_url: STUDIO_IMAGES.plushCuddle,
    in_stock: true,
    description: 'Compact single-hand bouquet base ideal for 2–4 treats and a sweet note.',
    tag: 'Starter',
  },
  {
    id: 'base-classic',
    name: 'Classic Studio Base',
    category: 'Bouquet Bases',
    price: 499,
    image_url: STUDIO_IMAGES.hero,
    in_stock: true,
    description: 'Our signature structured bouquet frame built to hold chocolates, jewelry, and florals.',
    tag: 'Bestseller',
  },
  {
    id: 'base-grand',
    name: 'Grand Luxury Base',
    category: 'Bouquet Bases',
    price: 799,
    image_url: STUDIO_IMAGES.chocoLuxe,
    in_stock: true,
    description: 'Extra-wide showcase bouquet with multi-layered Korean pleats and reinforced stem base.',
    tag: 'Luxury',
  },

  // Chocolates
  {
    id: 'choc-ferrero',
    name: 'Ferrero Rocher (4-Pc Pack)',
    category: 'Chocolates',
    price: 249,
    image_url: STUDIO_IMAGES.chocoFlatlay,
    in_stock: true,
    description: 'Four iconic gold-foil hazelnut crisp truffles mounted on floral skewers.',
    tag: 'Bestseller',
  },
  {
    id: 'choc-silk',
    name: 'Dairy Milk Silk Roast Almond',
    category: 'Chocolates',
    price: 180,
    image_url: STUDIO_IMAGES.chocoFlatlay,
    in_stock: true,
    description: 'Full 143g Cadbury Silk bar styled upright as a rich chocolate centerpiece.',
    tag: 'Trending',
  },
  {
    id: 'choc-kitkat',
    name: 'KitKat Chunky Duo',
    category: 'Chocolates',
    price: 110,
    image_url: STUDIO_IMAGES.chocoFlatlay,
    in_stock: true,
    description: 'Two crispy wafer chocolate bars tucked neatly beside silk florals.',
    tag: 'Classic',
  },
  {
    id: 'choc-kinder',
    name: 'Kinder Joy Surprise Egg',
    category: 'Chocolates',
    price: 90,
    image_url: STUDIO_IMAGES.plushCuddle,
    in_stock: true,
    description: 'Creamy cocoa wafer treat with a surprise toy capsule inside.',
    tag: 'Cute Add-On',
  },

  // Earrings & Jewelry
  {
    id: 'jewel-jhumka',
    name: 'Oxidized Silver Jhumkas',
    category: 'Earrings & Jewelry',
    price: 199,
    image_url: STUDIO_IMAGES.jewelryPlush,
    in_stock: true,
    description: 'Handcrafted temple-bell oxidized silver jhumkas pinned on a velvet studio card.',
    tag: 'Bestseller',
  },
  {
    id: 'jewel-pearl',
    name: 'Freshwater Pearl Studs',
    category: 'Earrings & Jewelry',
    price: 169,
    image_url: STUDIO_IMAGES.jewelryPlush,
    in_stock: true,
    description: 'Minimalist lustrous ivory pearl stud earrings for timeless everyday elegance.',
    tag: 'Delicate',
  },
  {
    id: 'jewel-hoops',
    name: 'Crystal Pavé Hoops',
    category: 'Earrings & Jewelry',
    price: 229,
    image_url: STUDIO_IMAGES.earringBloom,
    in_stock: true,
    description: 'Sparkling micro-pavé sterling-tone hoop earrings nestled in floral cushioning.',
    tag: 'Trending',
  },

  // Plushies & Toys
  {
    id: 'toy-teddy',
    name: '15cm Cream Plush Teddy',
    category: 'Plushies & Toys',
    price: 299,
    image_url: STUDIO_IMAGES.plushCuddle,
    in_stock: true,
    description: 'Ultra-soft buttercream plush bear wearing a satin cocoa ribbon bow.',
    tag: 'Bestseller',
  },
  {
    id: 'toy-bunny',
    name: 'Mini Knitted Bunny',
    category: 'Plushies & Toys',
    price: 249,
    image_url: STUDIO_IMAGES.jewelryPlush,
    in_stock: true,
    description: 'Pocket-sized soft knitted cream bunny with blush ears.',
    tag: 'Handcrafted',
  },
  {
    id: 'toy-hotwheels',
    name: 'Hot Wheels Collector Car',
    category: 'Plushies & Toys',
    price: 179,
    image_url: STUDIO_IMAGES.chocoLuxe,
    in_stock: true,
    description: 'Carded 1:64 die-cast collector car mounted playfully into the bouquet.',
    tag: 'Trending',
  },

  // Flowers & Lights
  {
    id: 'decor-roses',
    name: 'Artificial Velvet Roses (3 Stems)',
    category: 'Flowers & Lights',
    price: 149,
    image_url: STUDIO_IMAGES.hero,
    in_stock: true,
    description: 'Lifelike soft-touch silk roses in blush, ivory, or crimson.',
    tag: 'Essential',
  },
  {
    id: 'decor-lights',
    name: 'Warm Micro Fairy Lights (2m)',
    category: 'Flowers & Lights',
    price: 99,
    image_url: STUDIO_IMAGES.chocoLuxe,
    in_stock: true,
    description: 'Battery-powered warm copper-wire fairy lights woven throughout the bouquet.',
    tag: 'Bestseller',
  },
  {
    id: 'decor-gypso',
    name: "Preserved Baby's Breath Sprig",
    category: 'Flowers & Lights',
    price: 89,
    image_url: STUDIO_IMAGES.earringBloom,
    in_stock: true,
    description: 'Airy clusters of white gypsophila and eucalyptus foliage for boutique volume.',
    tag: 'Floral',
  },

  // Ready-to-Ship Combos
  {
    id: 'combo-midnight-cacao',
    name: 'Midnight Cacao & Crimson Roses',
    category: 'Ready-to-Ship Combos',
    price: 1177,
    image_url: STUDIO_IMAGES.chocoLuxe,
    in_stock: true,
    description: 'Classic Midnight Black & Gold wrap with Ferrero Rocher, Dairy Milk Silk, Velvet Roses, and Fairy Lights.',
    tag: 'Bestseller',
    preset: {
      baseName: 'Classic Studio Base',
      wrapStyleId: 'midnight-black-gold',
      addonNames: {
        'Ferrero Rocher (4-Pc Pack)': 1,
        'Dairy Milk Silk Roast Almond': 1,
        'Artificial Velvet Roses (3 Stems)': 1,
        'Warm Micro Fairy Lights (2m)': 1,
      },
      defaultNote: 'Sweetest moments with you, always.',
    },
  },
  {
    id: 'combo-jhumka-bloom',
    name: 'Jhumka & Pearl Lavender Bloom',
    category: 'Ready-to-Ship Combos',
    price: 1105,
    image_url: STUDIO_IMAGES.earringBloom,
    in_stock: true,
    description: "Pastel Lavender wrap showcasing Oxidized Silver Jhumkas, Freshwater Pearl Studs, Silk Roses, and Baby's Breath.",
    tag: 'Trending',
    preset: {
      baseName: 'Classic Studio Base',
      wrapStyleId: 'pastel-lavender',
      addonNames: {
        'Oxidized Silver Jhumkas': 1,
        'Freshwater Pearl Studs': 1,
        'Artificial Velvet Roses (3 Stems)': 1,
        "Preserved Baby's Breath Sprig": 1,
      },
      defaultNote: 'For the one who lights up every room.',
    },
  },
  {
    id: 'combo-teddy-cuddle',
    name: 'Blush Teddy & Treats Wrap',
    category: 'Ready-to-Ship Combos',
    price: 777,
    image_url: STUDIO_IMAGES.plushCuddle,
    in_stock: true,
    description: "Korean Matte Pink mini wrap with our 15cm Cream Plush Teddy, Kinder Joy Surprise, and Baby's Breath.",
    tag: 'Bestseller',
    preset: {
      baseName: 'Mini Cone Base',
      wrapStyleId: 'korean-matte-pink',
      addonNames: {
        '15cm Cream Plush Teddy': 1,
        'Kinder Joy Surprise Egg': 1,
        "Preserved Baby's Breath Sprig": 1,
      },
      defaultNote: 'Sending you the warmest hug in a bouquet!',
    },
  },
  {
    id: 'combo-choco-mini',
    name: 'Choco-Crush Mini Cone',
    category: 'Ready-to-Ship Combos',
    price: 589,
    image_url: STUDIO_IMAGES.chocoFlatlay,
    in_stock: true,
    description: 'Budget-friendly Korean Matte Pink mini cone packed with Dairy Milk Silk and KitKat Chunky Duo.',
    tag: 'Sweet Pick',
    preset: {
      baseName: 'Mini Cone Base',
      wrapStyleId: 'korean-matte-pink',
      addonNames: {
        'Dairy Milk Silk Roast Almond': 1,
        'KitKat Chunky Duo': 1,
      },
      defaultNote: 'A little sweetness just because!',
    },
  },
  {
    id: 'combo-royal-signature',
    name: 'Rossie Signature Grand',
    category: 'Ready-to-Ship Combos',
    price: 1824,
    image_url: STUDIO_IMAGES.hero,
    in_stock: true,
    description: 'Grand Luxury wrap loaded with Ferrero Rocher, Crystal Pavé Hoops, 15cm Plush Teddy, Silk Roses, and Fairy Lights.',
    tag: 'Most Sent',
    preset: {
      baseName: 'Grand Luxury Base',
      wrapStyleId: 'korean-matte-pink',
      addonNames: {
        'Ferrero Rocher (4-Pc Pack)': 1,
        'Crystal Pavé Hoops': 1,
        '15cm Cream Plush Teddy': 1,
        'Artificial Velvet Roses (3 Stems)': 1,
        'Warm Micro Fairy Lights (2m)': 1,
      },
      defaultNote: 'Happy Anniversary! Here is everything you adore in one wrap.',
    },
  },
  {
    id: 'combo-little-racer',
    name: 'Hot Wheels & Crunch Mini',
    category: 'Ready-to-Ship Combos',
    price: 588,
    image_url: STUDIO_IMAGES.jewelryPlush,
    in_stock: true,
    description: 'Midnight Black & Gold mini bouquet featuring a Hot Wheels Collector Car and KitKat Chunky Duo.',
    tag: 'Gift Hit',
    preset: {
      baseName: 'Mini Cone Base',
      wrapStyleId: 'midnight-black-gold',
      addonNames: {
        'Hot Wheels Collector Car': 1,
        'KitKat Chunky Duo': 1,
      },
      defaultNote: 'For my favourite co-pilot!',
    },
  },
];

export const INITIAL_SAMPLE_ORDERS: OrderRecord[] = [
  {
    id: 'ord-sample-1',
    order_code: '#RW-4812',
    customer_name: 'Ananya Sharma',
    customer_phone: '9840123456',
    occasion: 'Birthday',
    delivery_date: '2026-12-05',
    delivery_type: 'Local Delivery / Pickup',
    delivery_fee: 60,
    address: '14/2 KK Nagar Main Road, Madurai 625020',
    items_json: [
      {
        cartItemId: 'sample-cart-1',
        type: 'custom',
        title: 'Custom Classic Studio Bouquet',
        unitPrice: 1195,
        quantity: 1,
        image_url: STUDIO_IMAGES.hero,
        customDetails: {
          baseId: 'base-classic',
          baseName: 'Classic Studio Base',
          basePrice: 499,
          wrapStyleId: 'korean-matte-pink',
          wrapStyleName: 'Korean Matte Pink',
          addons: [
            {
              itemId: 'choc-ferrero',
              name: 'Ferrero Rocher (4-Pc Pack)',
              category: 'Chocolates',
              price: 249,
              quantity: 1,
            },
            {
              itemId: 'jewel-jhumka',
              name: 'Oxidized Silver Jhumkas',
              category: 'Earrings & Jewelry',
              price: 199,
              quantity: 1,
            },
            {
              itemId: 'decor-roses',
              name: 'Artificial Velvet Roses (3 Stems)',
              category: 'Flowers & Lights',
              price: 149,
              quantity: 1,
            },
            {
              itemId: 'decor-lights',
              name: 'Warm Micro Fairy Lights (2m)',
              category: 'Flowers & Lights',
              price: 99,
              quantity: 1,
            },
          ],
          specialWishes: 'Please tuck a tiny printed Polaroid near the jhumka card if possible!',
          referenceImageUrl: '',
          giftCardNote: 'Happy 24th Birthday Meera! Wishing you endless sparkles.',
        },
      },
    ],
    total_amount: 1255,
    status: 'Crafting',
    created_at: new Date(Date.now() - 86400000 * 1.5).toISOString(),
  },
  {
    id: 'ord-sample-2',
    order_code: '#RW-4819',
    customer_name: 'Rohan Nair',
    customer_phone: '9916543210',
    occasion: 'Anniversary',
    delivery_date: '2026-12-07',
    delivery_type: 'Pan-India Shipping',
    delivery_fee: 120,
    address: 'Flat 402, Skylark Nest, Indiranagar 100ft Rd, Bengaluru 560038',
    items_json: [
      {
        cartItemId: 'sample-cart-2',
        type: 'ready',
        title: 'Midnight Cacao & Crimson Roses',
        unitPrice: 1177,
        quantity: 1,
        image_url: STUDIO_IMAGES.chocoLuxe,
        catalogItemId: 'combo-midnight-cacao',
      },
    ],
    total_amount: 1297,
    status: 'Pending Quote',
    created_at: new Date(Date.now() - 3600000 * 4).toISOString(),
  },
];
