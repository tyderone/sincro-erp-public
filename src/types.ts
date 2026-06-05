export interface MarketplaceChannel {
  id: string;
  name: 'Shopee' | 'Tokopedia' | 'TikTok Shop' | 'Lazada' | 'WooCommerce' | 'Shopify';
  logoColor: string;
  status: 'connected' | 'disconnected' | 'syncing' | 'error';
  storeName: string;
  avgResponseTime: string;
  orderCount: number;
  syncInterval: string;
  quotaUsed: number;
  quotaLimit: number;
}

export interface ChannelMapping {
  channelId: string;
  storeName: string;
  channelSku: string;
  channelStock: number;
  channelPrice: number;
  status: 'synced' | 'unsynced';
}

export interface MasterProduct {
  id: string;
  sku: string;
  name: string;
  category: string;
  costPrice: number;
  sellingPrice: number;
  masterStock: number;
  allocatedStock: number; // Stock currently locked for pending orders
  image: string;
  mappings: ChannelMapping[];
}

export interface OrderItem {
  sku: string;
  productName: string;
  quantity: number;
  price: number;
}

export interface Order {
  id: string;
  channelOrderId: string;
  channel: 'Shopee' | 'Tokopedia' | 'TikTok Shop' | 'Lazada' | 'WooCommerce' | 'Shopify';
  customerName: string;
  customerEmail?: string;
  customerPhone?: string;
  shippingAddress: string;
  courier: string;
  trackingNumber?: string;
  items: OrderItem[];
  totalAmount: number;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  createdAt: string;
  syncedAt: string;
}

export interface NotificationLog {
  id: string;
  timestamp: string;
  type: 'info' | 'success' | 'warn' | 'error';
  source: string;
  message: string;
}

export interface DashboardStats {
  totalSales: number;
  salesGrowth: number;
  totalOrders: number;
  ordersGrowth: number;
  averageOrderValue: number;
  aovGrowth: number;
  outOfStockAlerts: number;
}
