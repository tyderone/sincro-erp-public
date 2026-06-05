import { MasterProduct, MarketplaceChannel, Order } from '../types';

export const INITIAL_CHANNELS: MarketplaceChannel[] = [
  {
    id: 'ch-shopee',
    name: 'Shopee',
    logoColor: '#EE4D2D', // Orange
    status: 'connected',
    storeName: 'Sincro Official Store (Shopee)',
    avgResponseTime: '1.2s',
    orderCount: 142,
    syncInterval: 'Real-time',
    quotaUsed: 312,
    quotaLimit: 1000
  },
  {
    id: 'ch-tokoped',
    name: 'Tokopedia',
    logoColor: '#00AA5B', // Hijau Tokopedia
    status: 'connected',
    storeName: 'Sincro Tech ID (Tokopedia)',
    avgResponseTime: '1.5s',
    orderCount: 98,
    syncInterval: 'Real-time',
    quotaUsed: 215,
    quotaLimit: 1000
  },
  {
    id: 'ch-tiktok',
    name: 'TikTok Shop',
    logoColor: '#000000', // Black
    status: 'connected',
    storeName: 'Sincro Apparel & Co (TikTok Shop)',
    avgResponseTime: '0.8s',
    orderCount: 187,
    syncInterval: 'Real-time',
    quotaUsed: 428,
    quotaLimit: 2000
  },
  {
    id: 'ch-lazada',
    name: 'Lazada',
    logoColor: '#0F146D', // Dark Blue/Orange mixed
    status: 'disconnected',
    storeName: 'Sincro Asia (Lazada)',
    avgResponseTime: '2.4s',
    orderCount: 24,
    syncInterval: '10 mins',
    quotaUsed: 48,
    quotaLimit: 1000
  },
  {
    id: 'ch-shopify',
    name: 'Shopify',
    logoColor: '#96BF48', // Greenish Shopify
    status: 'disconnected',
    storeName: 'Sincro Global Store (Shopify Direct)',
    avgResponseTime: '0.5s',
    orderCount: 12,
    syncInterval: 'Interactive',
    quotaUsed: 15,
    quotaLimit: 5000
  }
];

export const INITIAL_PRODUCTS: MasterProduct[] = [
  {
    id: 'prod-001',
    sku: 'EGR-WNDR-32L',
    name: 'Eiger Wanderlust Backpack 32L - Black Accent',
    category: 'Travel & Backpacks',
    costPrice: 450000,
    sellingPrice: 850000,
    masterStock: 85,
    allocatedStock: 3,
    image: 'backpack',
    mappings: [
      { channelId: 'ch-shopee', storeName: 'Sincro Official Store (Shopee)', channelSku: 'SHP-EGR-BLK-M', channelStock: 30, channelPrice: 850000, status: 'synced' },
      { channelId: 'ch-tokoped', storeName: 'Sincro Tech ID (Tokopedia)', channelSku: 'TKP-EIGER-32L-B', channelStock: 35, channelPrice: 850000, status: 'synced' },
      { channelId: 'ch-tiktok', storeName: 'Sincro Apparel & Co (TikTok Shop)', channelSku: 'TTS-EIGER-BLK-32', channelStock: 20, channelPrice: 845000, status: 'synced' }
    ]
  },
  {
    id: 'prod-002',
    sku: 'ERG-CHN-NVY-32',
    name: 'Erigo Chino Pants Regular Navy Size 32',
    category: 'Apparel & Fashion',
    costPrice: 90000,
    sellingPrice: 199000,
    masterStock: 140,
    allocatedStock: 8,
    image: 'pants',
    mappings: [
      { channelId: 'ch-shopee', storeName: 'Sincro Official Store (Shopee)', channelSku: 'SHP-ERG-CHN-32', channelStock: 60, channelPrice: 199000, status: 'synced' },
      { channelId: 'ch-tokoped', storeName: 'Sincro Tech ID (Tokopedia)', channelSku: 'TKP-ERIGO-CH-NVY', channelStock: 50, channelPrice: 199000, status: 'synced' },
      { channelId: 'ch-tiktok', storeName: 'Sincro Apparel & Co (TikTok Shop)', channelSku: 'TTS-CHINO-NVY-32', channelStock: 30, channelPrice: 189000, status: 'synced' }
    ]
  },
  {
    id: 'prod-003',
    sku: 'SAM-A54-8-256',
    name: 'Samsung Galaxy A54 5G Sleek White (8/256GB)',
    category: 'Consumer Electronics',
    costPrice: 4200000,
    sellingPrice: 5399000,
    masterStock: 24,
    allocatedStock: 1,
    image: 'phone',
    mappings: [
      { channelId: 'ch-shopee', storeName: 'Sincro Official Store (Shopee)', channelSku: 'SHP-SAM-A54-W', channelStock: 10, channelPrice: 5399000, status: 'synced' },
      { channelId: 'ch-tokoped', storeName: 'Sincro Tech ID (Tokopedia)', channelSku: 'TKP-SAMS-A54-WHT', channelStock: 14, channelPrice: 5399000, status: 'synced' }
    ]
  },
  {
    id: 'prod-004',
    sku: 'ARS-HOOP-WHT-42',
    name: 'Aerostreet Sneakers Classic Hoops White Size 42',
    category: 'Shoes & Footwear',
    costPrice: 85000,
    sellingPrice: 179000,
    masterStock: 6, // Low stock indicator
    allocatedStock: 2,
    image: 'shoes',
    mappings: [
      { channelId: 'ch-shopee', storeName: 'Sincro Official Store (Shopee)', channelSku: 'SHP-ARS-HOOP-42', channelStock: 2, channelPrice: 179000, status: 'synced' },
      { channelId: 'ch-tokoped', storeName: 'Sincro Tech ID (Tokopedia)', channelSku: 'TKP-ASTR-HOOP-42', channelStock: 4, channelPrice: 179000, status: 'synced' }
    ]
  },
  {
    id: 'prod-005',
    sku: 'KKM-DRP-BAG-5S',
    name: 'Kopi Kenangan Mantan - Drip Bag Coffee (5 Sachet Pack)',
    category: 'Food & Beverages',
    costPrice: 22000,
    sellingPrice: 48000,
    masterStock: 300,
    allocatedStock: 15,
    image: 'coffee',
    mappings: [
      { channelId: 'ch-shopee', storeName: 'Sincro Official Store (Shopee)', channelSku: 'SHP-KKM-DRIP', channelStock: 120, channelPrice: 48000, status: 'synced' },
      { channelId: 'ch-tokoped', storeName: 'Sincro Tech ID (Tokopedia)', channelSku: 'TKP-KOPIKEN-5S', channelStock: 100, channelPrice: 48000, status: 'synced' },
      { channelId: 'ch-tiktok', storeName: 'Sincro Apparel & Co (TikTok Shop)', channelSku: 'TTS-DRIP-KK-MAN', channelStock: 80, channelPrice: 46000, status: 'synced' }
    ]
  }
];

export const INITIAL_ORDERS: Order[] = [
  {
    id: 'ORD-98402',
    channelOrderId: 'SHP-774029283-A',
    channel: 'Shopee',
    customerName: 'Aditya Perkasa',
    customerEmail: 'aditya.p@e-merchant.id',
    customerPhone: '+62 812-3456-7890',
    shippingAddress: 'Kuningan City Tower A Lt. 12, JL Prof Dr Satrio, Karet Kuningan, Setiabudi, Jakarta Selatan 12940',
    courier: 'J&T Express Premium (Reguler)',
    trackingNumber: 'JT92830849201',
    items: [
      { sku: 'EGR-WNDR-32L', productName: 'Eiger Wanderlust Backpack 32L - Black Accent', quantity: 1, price: 850000 },
      { sku: 'ERG-CHN-NVY-32', productName: 'Erigo Chino Pants Regular Navy Size 32', quantity: 1, price: 199000 }
    ],
    totalAmount: 1049000,
    status: 'delivered',
    createdAt: '2026-06-04T14:35:00Z',
    syncedAt: '2026-06-04T14:35:10Z'
  },
  {
    id: 'ORD-98394',
    channelOrderId: 'TKP-883901928-B',
    channel: 'Tokopedia',
    customerName: 'Dewi Lestari',
    customerEmail: 'dewi.le@gmail.com',
    customerPhone: '+62 821-9988-1122',
    shippingAddress: 'Kost Griya Syariah, Gg. Mangga No. 5B, Pogung Baru, Sinduadi, Sleman, DI Yogyakarta 55284',
    courier: 'SiCepat Halu',
    trackingNumber: 'SI9281048292',
    items: [
      { sku: 'SAM-A54-8-256', productName: 'Samsung Galaxy A54 5G Sleek White (8/256GB)', quantity: 1, price: 5399000 }
    ],
    totalAmount: 5399000,
    status: 'shipped',
    createdAt: '2026-06-04T18:12:00Z',
    syncedAt: '2026-06-04T18:12:45Z'
  },
  {
    id: 'ORD-98390',
    channelOrderId: 'TTS-552910482-Z',
    channel: 'TikTok Shop',
    customerName: 'Rian Hidayat',
    customerEmail: 'rian.hidayat@tiktok-fan.id',
    customerPhone: '+62 857-4403-9182',
    shippingAddress: 'Perumahan Graha Raya, Cluster Dahlia No. 42, Paku Jaya, Serpong Utara, Tangerang Selatan 15324',
    courier: 'GrabExpress Sameday',
    trackingNumber: 'GRB-9104829104',
    items: [
      { sku: 'ERG-CHN-NVY-32', productName: 'Erigo Chino Pants Regular Navy Size 32', quantity: 2, price: 189000 },
      { sku: 'KKM-DRP-BAG-5S', productName: 'Kopi Kenangan Mantan - Drip Bag Coffee', quantity: 3, price: 46000 }
    ],
    totalAmount: 516000,
    status: 'processing',
    createdAt: '2026-06-05T01:10:00Z',
    syncedAt: '2026-06-05T01:10:15Z'
  },
  {
    id: 'ORD-98382',
    channelOrderId: 'SHP-774029302-C',
    channel: 'Shopee',
    customerName: 'Siti Rahmawati',
    customerEmail: 'sitirahma@outlook.com',
    customerPhone: '+62 813-1122-3344',
    shippingAddress: 'JL. KH. Ahmad Dahlan No. 104, Kel. Sukajadi, Kec. Sukajadi, Pekanbaru, Riau 28161',
    courier: 'JNE Express (Reguler)',
    trackingNumber: undefined,
    items: [
      { sku: 'ARS-HOOP-WHT-42', productName: 'Aerostreet Sneakers Classic Hoops White Size 42', quantity: 1, price: 179000 }
    ],
    totalAmount: 179000,
    status: 'pending',
    createdAt: '2026-06-05T01:55:00Z',
    syncedAt: '2026-06-05T01:55:30Z'
  }
];

export const INITIAL_LOGS = [
  { id: 'log-1', timestamp: '02:10:11', type: 'success' as const, source: 'SYSTEM', message: 'Sincro ERP Core Engine initialized.' },
  { id: 'log-2', timestamp: '02:10:12', type: 'success' as const, source: 'Shopee', message: 'Connected to store [Sincro Official Store]. Stock sync complete.' },
  { id: 'log-3', timestamp: '02:10:12', type: 'success' as const, source: 'Tokopedia', message: 'Connected to store [Sincro Tech ID]. Webhook registered successfully.' },
  { id: 'log-4', timestamp: '02:10:12', type: 'success' as const, source: 'TikTok Shop', message: 'Connected to store [Sincro Apparel & Co]. API token valid for 30 days.' },
  { id: 'log-5', timestamp: '02:10:53', type: 'info' as const, source: 'SYSTEM', message: 'Switched database adapter to Native Offline-First mode.' }
];
