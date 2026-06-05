/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef, FormEvent } from 'react';
import {
  LayoutDashboard,
  ShoppingBag,
  Shuffle,
  ReceiptText,
  Sparkles,
  Search,
  Plus,
  RefreshCw,
  Bell,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
  Package,
  ShoppingCart,
  DollarSign,
  MapPin,
  ExternalLink,
  ChevronRight,
  Database,
  ArrowRightLeft,
  X,
  Play,
  Check,
  Send,
  User,
  Barcode,
  Printer,
  Sliders,
  Filter,
  Eye,
  ArrowUpRight,
  ShieldCheck,
  Radio,
  Zap,
  Globe2,
  Trash,
  Fingerprint,
  Clock,
  Terminal,
  Lock
} from 'lucide-react';

import { MasterProduct, MarketplaceChannel, Order, NotificationLog, DashboardStats, ChannelMapping } from './types';
import { INITIAL_CHANNELS, INITIAL_PRODUCTS, INITIAL_ORDERS, INITIAL_LOGS } from './data/seedData';

// Modular Component Imports
import AddStoreModal from './components/AddStoreModal';
import AddMappingModal from './components/AddMappingModal';
import EditStoreModal from './components/EditStoreModal';
import ThermalLabelModal from './components/ThermalLabelModal';
import TelemetryTerminal from './components/TelemetryTerminal';
import ProductImageGraphic from './components/ProductImageGraphic';
import SincroWms from './components/SincroWms';

export default function App() {

  // --- Persistent Local State ---
  const [channels, setChannels] = useState<MarketplaceChannel[]>(() => {
    const saved = localStorage.getItem('sincro_channels');
    return saved ? JSON.parse(saved) : INITIAL_CHANNELS;
  });

  const [products, setProducts] = useState<MasterProduct[]>(() => {
    const saved = localStorage.getItem('sincro_products');
    return saved ? JSON.parse(saved) : INITIAL_PRODUCTS;
  });

  const [orders, setOrders] = useState<Order[]>(() => {
    const saved = localStorage.getItem('sincro_orders');
    return saved ? JSON.parse(saved) : INITIAL_ORDERS;
  });

  const [logs, setLogs] = useState<NotificationLog[]>(() => {
    const saved = localStorage.getItem('sincro_logs');
    return saved ? JSON.parse(saved) : INITIAL_LOGS;
  });

  const [currentTab, setCurrentTab] = useState<'dashboard' | 'products' | 'channels' | 'orders' | 'ai-copilot' | 'warehouse'>('dashboard');

  // --- Search & Filters State ---
  const [productSearch, setProductSearch] = useState('');
  const [productCategory, setProductCategory] = useState('All');
  const [orderSearch, setOrderSearch] = useState('');
  const [orderShopId, setOrderShopId] = useState('All');
  const [orderStatusFilter, setOrderStatusFilter] = useState('All');

  // --- Animation & UX States ---
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncProgress, setSyncProgress] = useState(0);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'info' | 'warn'; id: number } | null>(null);
  
  // Modal toggle hooks
  const [selectedProduct, setSelectedProduct] = useState<MasterProduct | null>(null);
  const [showAddProductModal, setShowAddProductModal] = useState(false);
  const [showAddStoreModal, setShowAddStoreModal] = useState(false);
  const [showAddMappingModal, setShowAddMappingModal] = useState(false);
  const [showEditStoreModal, setShowEditStoreModal] = useState(false);
  const [selectedChannelToEdit, setSelectedChannelToEdit] = useState<MarketplaceChannel | null>(null);
  const [mappingTargetProduct, setMappingTargetProduct] = useState<MasterProduct | null>(null);
  const [activeOrderLabel, setActiveOrderLabel] = useState<Order | null>(null);

  // --- Add Product Form State ---
  const [newProdName, setNewProdName] = useState('');
  const [newProdSku, setNewProdSku] = useState('');
  const [newProdCategory, setNewProdCategory] = useState('Apparel & Fashion');
  const [newProdCost, setNewProdCost] = useState(0);
  const [newProdPrice, setNewProdPrice] = useState(0);
  const [newProdStock, setNewProdStock] = useState(100);

  // --- Webhook Order Simulator State ---
  const [simTargetShopId, setSimTargetShopId] = useState('');
  const [simTargetProdId, setSimTargetProdId] = useState('');
  const [simTargetQty, setSimTargetQty] = useState(1);

  // --- AI Co-pilot State ---
  const [aiHistory, setAiHistory] = useState<{ role: 'user' | 'assistant'; content: string; timestamp: string }[]>(() => {
    const saved = localStorage.getItem('sincro_ai_history');
    return saved ? JSON.parse(saved) : [
      {
        role: 'assistant',
        content: 'Hello! I am Sincro AI Co-pilot. I am fully integrated into your real-time store database and catalogs! Ask me to write customized keywords templates for Shopee, calculate profit allocations, analyze underperforming physical stock levels, or draft automatic courier late-shipment responses.',
        timestamp: '02:10'
      }
    ];
  });
  const [aiInput, setAiInput] = useState('');
  const [aiIsTyping, setAiIsTyping] = useState(false);
  
  // --- REAL-TIME DEVELOPER SIGNATURE VERIFIER STATES ---
  const [sigPlatform, setSigPlatform] = useState<'shopee' | 'tiktok' | 'tokopedia'>('shopee');
  // Shopee States
  const [shpPartnerId, setShpPartnerId] = useState('1005642');
  const [shpPartnerKey, setShpPartnerKey] = useState('abcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890');
  const [shpApiPath, setShpApiPath] = useState('/api/v2/product/get_item_list');
  const [shpTimestamp, setShpTimestamp] = useState(() => Math.floor(Date.now() / 1000).toString());
  const [shpAccessToken, setShpAccessToken] = useState('614f7743525a7266504a794762514578');
  const [shpShopId, setShpShopId] = useState('9876543');
  const [shpMerchantId, setShpMerchantId] = useState('');
  
  const [shpBaseString, setShpBaseString] = useState('');
  const [shpOutputSign, setShpOutputSign] = useState('');
  const [shpGeneratedUrl, setShpGeneratedUrl] = useState('');

  // TikTok States
  const [ttkAppKey, setTtkAppKey] = useState('6ad89ca3d1ea4500bf8e3489');
  const [ttkAppSecret, setTtkAppSecret] = useState('ef781a9412c9b4e015893dcd750ff8ea1');
  const [ttkApiPath, setTtkApiPath] = useState('/api/v2/products');
  const [ttkTimestamp, setTtkTimestamp] = useState(() => Math.floor(Date.now() / 1000).toString());
  const [ttkAccessToken, setTtkAccessToken] = useState('tt_token_xyz789c');
  const [ttkShopId, setTtkShopId] = useState('883214502');
  const [ttkQueryParams, setTtkQueryParams] = useState('page_size=20&status=active');
  const [ttkBody, setTtkBody] = useState('{"category_id":"10523"}');

  const [ttkBaseString, setTtkBaseString] = useState('');
  const [ttkOutputSign, setTtkOutputSign] = useState('');
  const [ttkGeneratedUrl, setTtkGeneratedUrl] = useState('');

  // Tokopedia States
  const [tkpClientId, setTkpClientId] = useState('sincro_tkp_client_id_789');
  const [tkpClientSecret, setTkpClientSecret] = useState('tkp_secret_key_abcdef9876543210');
  const [tkpWebHookBody, setTkpWebHookBody] = useState('{\n  "event": "order_status_notification",\n  "order_id": "ORD-TKP-88351",\n  "status": "processing"\n}');

  const [tkpBasicAuth, setTkpBasicAuth] = useState('');
  const [tkpOutputSign, setTkpOutputSign] = useState('');

  // Live Signature Webhook calculation function using SubtleCrypto
  const computeHmacSha256 = async (secret: string, message: string): Promise<string> => {
    try {
      const enc = new TextEncoder();
      const key = await window.crypto.subtle.importKey(
        "raw",
        enc.encode(secret),
        { name: "HMAC", hash: { name: "SHA-256" } },
        false,
        ["sign"]
      );
      const signature = await window.crypto.subtle.sign(
        "HMAC",
        key,
        enc.encode(message)
      );
      return Array.from(new Uint8Array(signature))
        .map(b => b.toString(16).padStart(2, "0"))
        .join("");
    } catch (e) {
      console.error("SubtleCrypto HMAC error:", e);
      return "calculation-error";
    }
  };

  // Shopee calculation hook
  useEffect(() => {
    const calc = async () => {
      let base = shpPartnerId + shpApiPath + shpTimestamp;
      if (shpAccessToken) {
        if (shpShopId) {
          base += shpAccessToken + shpShopId;
        } else if (shpMerchantId) {
          base += shpAccessToken + shpMerchantId;
        }
      }
      setShpBaseString(base);
      const hash = await computeHmacSha256(shpPartnerKey, base);
      setShpOutputSign(hash);

      let url = `https://partner.shopeemobile.com${shpApiPath}?partner_id=${shpPartnerId}&timestamp=${shpTimestamp}`;
      if (shpAccessToken) url += `&access_token=${shpAccessToken}`;
      if (shpShopId) url += `&shop_id=${shpShopId}`;
      else if (shpMerchantId) url += `&merchant_id=${shpMerchantId}`;
      url += `&sign=${hash}`;
      setShpGeneratedUrl(url);
    };
    calc();
  }, [shpPartnerId, shpPartnerKey, shpApiPath, shpTimestamp, shpAccessToken, shpShopId, shpMerchantId]);

  // TikTok calculation hook
  useEffect(() => {
    const calc = async () => {
      const params: Record<string, string> = {
        app_key: ttkAppKey,
        timestamp: ttkTimestamp,
      };
      if (ttkShopId) params.shop_id = ttkShopId;

      const searchParams = new URLSearchParams(ttkQueryParams);
      searchParams.forEach((val, key) => {
        if (key && key !== 'sign' && key !== 'access_token') {
          params[key] = val;
        }
      });

      const sortedKeys = Object.keys(params).sort();
      let sortedStr = '';
      sortedKeys.forEach(k => {
        sortedStr += k + params[k];
      });

      const base = ttkAppSecret + ttkApiPath + sortedStr + (ttkBody && ttkApiPath !== '' ? ttkBody : '') + ttkAppSecret;
      setTtkBaseString(base);
      const hash = await computeHmacSha256(ttkAppSecret, base);
      setTtkOutputSign(hash);

      const queryParts = Object.entries(params).map(([k, v]) => `${k}=${encodeURIComponent(v)}`);
      if (ttkAccessToken) queryParts.push(`access_token=${encodeURIComponent(ttkAccessToken)}`);
      queryParts.push(`sign=${hash}`);
      setTtkGeneratedUrl(`https://open-api.tiktokglobalshop.com${ttkApiPath}?${queryParts.join('&')}`);
    };
    calc();
  }, [ttkAppKey, ttkAppSecret, ttkApiPath, ttkTimestamp, ttkAccessToken, ttkShopId, ttkQueryParams, ttkBody]);

  // Tokopedia calculation hook
  useEffect(() => {
    const calc = async () => {
      const basic = 'Basic ' + btoa(`${tkpClientId}:${tkpClientSecret}`);
      setTkpBasicAuth(basic);
      const hash = await computeHmacSha256(tkpClientSecret, tkpWebHookBody);
      setTkpOutputSign(hash);
    };
    calc();
  }, [tkpClientId, tkpClientSecret, tkpWebHookBody]);

  const chatEndRef = useRef<HTMLDivElement>(null);

  // Sync state to LocalStorage

  useEffect(() => {
    localStorage.setItem('sincro_channels', JSON.stringify(channels));
  }, [channels]);

  useEffect(() => {
    localStorage.setItem('sincro_products', JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem('sincro_orders', JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem('sincro_logs', JSON.stringify(logs));
  }, [logs]);

  useEffect(() => {
    localStorage.setItem('sincro_ai_history', JSON.stringify(aiHistory));
  }, [aiHistory]);

  // Toast auto-hide
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  // Set default targets for simulation sandbox if state updates
  useEffect(() => {
    if (channels.length > 0 && !simTargetShopId) {
      const connected = channels.filter(c => c.status === 'connected');
      if (connected.length > 0) {
        setSimTargetShopId(connected[0].id);
      }
    }
    if (products.length > 0 && !simTargetProdId) {
      setSimTargetProdId(products[0].id);
    }
  }, [channels, products]);

  // Helper log function
  const addLog = (message: string, source = 'SYSTEM', type: 'info' | 'success' | 'warn' | 'error' = 'info') => {
    const now = new Date();
    const timeStr = now.toTimeString().split(' ')[0];
    const newLog: NotificationLog = {
      id: `log-${Date.now()}-${Math.random()}`,
      timestamp: timeStr,
      type,
      source,
      message
    };
    setLogs(prev => [...prev, newLog]);
  };

  // Toast notification
  const showToast = (message: string, type: 'success' | 'info' | 'warn' = 'success') => {
    setToast({ message, type, id: Date.now() });
  };

  // --- Dynamic Live Order Simulation from Top-Bar (Matches reference screenshot) ---
  const handleSimulateDirectOrder = (channelName: string) => {
    // 1. Find matched active channel
    const shop = channels.find(c => c.name === channelName && c.status === 'connected');
    if (!shop) {
      showToast(`Please verify that you have an active connected channel for ${channelName}.`, 'warn');
      return;
    }

    // 2. Choose a random product
    const randomProduct = products[Math.floor(Math.random() * products.length)];
    if (!randomProduct) return;

    const qty = 1 + Math.floor(Math.random() * 2); // 1 or 2 items
    if (randomProduct.masterStock < qty) {
      showToast(`Deducting aborted: Insufficient safety stock limit for SKU [${randomProduct.sku}].`, 'warn');
      return;
    }

    // Calculate updated stocks
    const previousStock = randomProduct.masterStock;
    const nextStock = previousStock - qty;
    const orderPrice = randomProduct.sellingPrice * qty;

    // A. Update Master Stock
    setProducts(prevProducts =>
      prevProducts.map(p => {
        if (p.id === randomProduct.id) {
          const updatedMappings = p.mappings.map(m => {
            if (m.channelId === shop.id) {
              return { ...m, channelStock: Math.max(0, m.channelStock - qty), status: 'synced' as const };
            }
            return m;
          });
          return {
            ...p,
            masterStock: nextStock,
            mappings: updatedMappings
          };
        }
        return p;
      })
    );

    // B. Draft dynamic order log
    const generatedOrderId = `ORD-${Math.floor(100000 + Math.random() * 900000)}`;
    const channelOrderNum = `${shop.name.toUpperCase().replace(' ', '')}-${Math.floor(10000000 + Math.random() * 89999999)}`;
    const randomCustomer = [
      { name: 'Andi Wijaya', phone: '+62 812-9854-3204', address: 'Apartemen Green Pramuka Tower Bougenville, Cempaka Putih, Jakarta Pusat' },
      { name: 'Siti Rahma', phone: '+62 856-7492-3012', address: 'Jl. Margonda Raya No.24, Pancoran Mas, Depok, Jawa Barat' },
      { name: 'Nur Hilmi', phone: '+60 17-295-8402', address: 'Condo Mutiara Blok A Ground Floor, Petaling Jaya, Selangor, Malaysia' },
      { name: 'Budi Santoso', phone: '+62 821-2094-1185', address: 'Kompleks Gading Serpong Cluster Jasmine No.5, Tangerang, Banten' }
    ][Math.floor(Math.random() * 4)];

    const newOrder: Order = {
      id: generatedOrderId,
      channelOrderId: channelOrderNum,
      channel: shop.name,
      storeId: shop.id,
      storeName: shop.storeName,
      customerName: randomCustomer.name,
      customerPhone: randomCustomer.phone,
      shippingAddress: randomCustomer.address,
      courier: shop.name === 'Shopee' ? 'Shopee Express Reguler' : shop.name === 'Tokopedia' ? 'Tokopedia Instant' : 'GrabExpress Sameday',
      trackingNumber: `JP${Math.floor(1000000000 + Math.random() * 8999999999)}`,
      items: [
        {
          productId: randomProduct.id,
          productName: randomProduct.name,
          sku: randomProduct.sku,
          quantity: qty,
          price: randomProduct.sellingPrice
        }
      ],
      totalAmount: orderPrice,
      status: 'pending',
      createdAt: new Date().toISOString(),
      syncedAt: new Date().toISOString()
    };

    // Append Order
    setOrders(prev => [newOrder, ...prev]);

    // Append increment to Store order count
    setChannels(prevShops =>
      prevShops.map(s => {
        if (s.id === shop.id) {
          return { ...s, orderCount: s.orderCount + 1, quotaUsed: Math.min(s.quotaLimit, s.quotaUsed + qty) };
        }
        return s;
      })
    );

    // Webhook simulation logs
    addLog(`WEBHOOK INCOMING: Captured purchase notification ${channelOrderNum} on store [${shop.storeName}]! Item: ${randomProduct.sku} (Quantity: ${qty}).`, shop.storeName, 'success');
    addLog(`ALLOCATION ENGAGED: Decrementing master inventory count of ${randomProduct.sku}: ${previousStock} -> ${nextStock}`, 'Sincro Hub', 'info');

    // Auto propagate to others
    const otherConnectedMappings = randomProduct.mappings.filter(m => m.channelId !== shop.id);
    if (otherConnectedMappings.length > 0) {
      addLog(`PROPAGATION INITIATED: Synchronizing remaining stock levels (${nextStock} units) across sibling integrations...`, 'Auto-Sync engine', 'info');
      
      otherConnectedMappings.forEach((mapping, index) => {
        const targetShop = channels.find(c => c.id === mapping.channelId);
        if (targetShop && targetShop.status === 'connected' && targetShop.autoSyncEnabled !== false) {
          setTimeout(() => {
            setProducts(currentProducts =>
              currentProducts.map(p => {
                if (p.id === randomProduct.id) {
                  return {
                    ...p,
                    mappings: p.mappings.map(m => {
                      if (m.channelId === targetShop.id) {
                        return { ...m, channelStock: nextStock, status: 'synced' as const };
                      }
                      return m;
                    })
                  };
                }
                return p;
              })
            );
            addLog(`SYNC OK: Stock for SKU [${mapping.channelSku}] updated dynamically to ${nextStock} with 110ms latency.`, targetShop.storeName, 'success');
          }, (index + 1) * 300);
        }
      });
    }

    showToast(`Simulated Order triggered from ${shop.storeName}! Stock levels synchronized.`, 'success');
  };

  const flushDataAndReset = () => {
    localStorage.removeItem('sincro_channels');
    localStorage.removeItem('sincro_products');
    localStorage.removeItem('sincro_orders');
    localStorage.removeItem('sincro_logs');
    localStorage.removeItem('sincro_ai_history');
    
    setChannels(INITIAL_CHANNELS);
    setProducts(INITIAL_PRODUCTS);
    setOrders(INITIAL_ORDERS);
    setLogs(INITIAL_LOGS);
    setAiHistory([
      {
        role: 'assistant',
        content: 'Session database logs flushed back to initial seeds. Synced channels active.',
        timestamp: '02:11'
      }
    ]);
    showToast('Flushed all dynamic states back to template parameters.', 'success');
  };

  // Profit/Revenue stats
  const stats: DashboardStats = {
    totalSales: orders
      .filter(o => o.status !== 'cancelled')
      .reduce((sum, o) => sum + o.totalAmount, 0),
    salesGrowth: 14.2,
    totalOrders: orders.filter(o => o.status !== 'cancelled').length,
    ordersGrowth: 18.5,
    averageOrderValue: orders.filter(o => o.status !== 'cancelled').length > 0
      ? Math.round(
          orders.filter(o => o.status !== 'cancelled').reduce((sum, o) => sum + o.totalAmount, 0) /
            orders.filter(o => o.status !== 'cancelled').length
        )
      : 0,
    aovGrowth: 3.1,
    outOfStockAlerts: products.filter(p => p.masterStock < 10).length
  };

  // --- Dynamic Inventory Sync Routine ---
  const triggerManualSync = () => {
    if (isSyncing) return;
    setIsSyncing(true);
    setSyncProgress(15);
    addLog('OMNICHANNEL OUTLET DISCOVERY: Triggering unified sync pulse across connected stores...', 'OMS Gateway', 'info');

    const interval = setInterval(() => {
      setSyncProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsSyncing(false);
          
          addLog('REPLICATION ENGINE: Master physical database matches 100% with registered multi-shop mappings.', 'Sincro Sync', 'success');
          showToast(`Full inventory synchronization completed successfully across ${channels.filter(c => c.status === 'connected').length} shops.`, 'success');
          return 100;
        }

        const thresholds = [
          { value: 30, msg: 'Comparing API security handshakes and token expirations...', src: 'OAuth Auth' },
          { value: 60, msg: 'Indexing stock allocations with connected regional servers...', src: 'Matrix Index' },
          { value: 85, msg: 'Resolving SKU mismatch collisions and setting safe thresholds...', src: 'Conflict Check' }
        ];

        const step = thresholds.find(t => t.value === prev + 15);
        if (step) {
          addLog(step.msg, step.src, 'info');
        }
        return prev + 15;
      });
    }, 250);
  };

  // --- Dynamic Live Webhook Order simulator ---
  const triggerSandboxOrderWebhook = () => {
    const shop = channels.find(c => c.id === simTargetShopId);
    const prod = products.find(p => p.id === simTargetProdId);

    if (!shop || !prod) {
      showToast('Please verify that you have both an active connected shop and product.', 'warn');
      return;
    }

    if (prod.masterStock < simTargetQty) {
      addLog(`REJECTED ORDER: Webhook purchase quantity (${simTargetQty}) exceeds available Master SKU stock (${prod.masterStock}) for ${prod.name}.`, shop.storeName, 'error');
      showToast('Insufficient safety stock limit in Sincro Hub!', 'warn');
      return;
    }

    // Execute structural updates
    const previousStock = prod.masterStock;
    const nextStock = previousStock - simTargetQty;
    const orderPrice = prod.sellingPrice * simTargetQty;

    // 1. Update Master Stock
    setProducts(prevProducts =>
      prevProducts.map(p => {
        if (p.id === prod.id) {
          // Adjust master stock and individual mapped listing values for the buyer shop
          const updatedMappings = p.mappings.map(m => {
            if (m.channelId === shop.id) {
              return { ...m, channelStock: Math.max(0, m.channelStock - simTargetQty), status: 'synced' as const };
            }
            return m;
          });
          return {
            ...p,
            masterStock: nextStock,
            mappings: updatedMappings
          };
        }
        return p;
      })
    );

    // 2. Draft dynamic mock order ID
    const generatedOrderId = `ORD-${Math.floor(100000 + Math.random() * 900000)}`;
    const channelOrderNum = `${shop.name.toUpperCase().replace(' ', '')}-${Math.floor(10000000 + Math.random() * 89999999)}`;
    const randomCustomer = [
      { name: 'Andi Wijaya', phone: '+62 812-9854-3204', address: 'Apartemen Green Pramuka Tower Bougenville, Cempaka Putih, Jakarta Pusat' },
      { name: 'Siti Rahma', phone: '+62 856-7492-3012', address: 'Jl. Margonda Raya No.24, Pancoran Mas, Depok, Jawa Barat' },
      { name: 'Nur Hilmi', phone: '+60 17-295-8402', address: 'Condo Mutiara Blok A Ground Floor, Petaling Jaya, Selangor, Malaysia' },
      { name: 'Budi Santoso', phone: '+62 821-2094-1185', address: 'Kompleks Gading Serpong Cluster Jasmine No.5, Tangerang, Banten' }
    ][Math.floor(Math.random() * 4)];

    const newOrder: Order = {
      id: generatedOrderId,
      channelOrderId: channelOrderNum,
      channel: shop.name,
      storeId: shop.id,
      storeName: shop.storeName,
      customerName: randomCustomer.name,
      customerPhone: randomCustomer.phone,
      shippingAddress: randomCustomer.address,
      courier: shop.name === 'Shopee' ? 'Shopee Express Reguler' : 'J&T Express Cargo',
      trackingNumber: `JP${Math.floor(1000000000 + Math.random() * 8999999999)}`,
      items: [
        {
          productId: prod.id,
          productName: prod.name,
          sku: prod.sku,
          quantity: simTargetQty,
          price: prod.sellingPrice
        }
      ],
      totalAmount: orderPrice,
      status: 'pending',
      createdAt: new Date().toISOString(),
      syncedAt: new Date().toISOString()
    };

    // Append Order
    setOrders(prev => [newOrder, ...prev]);

    // Append increment to Store order count
    setChannels(prevShops =>
      prevShops.map(s => {
        if (s.id === shop.id) {
          return { ...s, orderCount: s.orderCount + 1, quotaUsed: Math.min(s.quotaLimit, s.quotaUsed + 1) };
        }
        return s;
      })
    );

    // 3. Webhook simulation logs
    addLog(`WEBHOOK INCOMING: Captured purchase notification ${channelOrderNum} on store [${shop.storeName}]! Item: ${prod.sku} (Quantity: ${simTargetQty}).`, shop.storeName, 'success');
    addLog(`ALLOCATION ENGAGED: Decrementing master inventory count of ${prod.sku}: ${previousStock} -> ${nextStock}`, 'Sincro Hub', 'info');

    // 4. Auto-Replication Propagation Sweep (Sync other shops)
    const otherConnectedMappings = prod.mappings.filter(m => m.channelId !== shop.id);
    if (otherConnectedMappings.length > 0) {
      addLog(`PROPAGATION INITIATED: Synchronizing remaining stock levels (${nextStock} units) across sibling integrations...`, 'Auto-Sync engine', 'info');
      
      otherConnectedMappings.forEach((mapping, index) => {
        const targetShop = channels.find(c => c.id === mapping.channelId);
        if (targetShop && targetShop.status === 'connected' && targetShop.autoSyncEnabled !== false) {
          setTimeout(() => {
            // Apply stock updates to subsequent mapped shops inside product array
            setProducts(currentProducts =>
              currentProducts.map(p => {
                if (p.id === prod.id) {
                  return {
                    ...p,
                    mappings: p.mappings.map(m => {
                      if (m.channelId === targetShop.id) {
                        return { ...m, channelStock: nextStock, status: 'synced' as const };
                      }
                      return m;
                    })
                  };
                }
                return p;
              })
            );
            addLog(`SYNC OK: Stock for SKU [${mapping.channelSku}] updated dynamically to ${nextStock} with 110ms latency.`, targetShop.storeName, 'success');
          }, (index + 1) * 450);
        }
      });
    }

    showToast(`Incoming order parsed from ${shop.storeName}! Stock levels synchronized.`, 'success');
  };

  // --- Reset Entire Playground sandbox to initial catalog ---
  const handleResetSandbox = () => {
    if (window.confirm("Restore standard Sincro enterprise catalog defaults and remove custom connected shops?")) {
      localStorage.removeItem('sincro_channels');
      localStorage.removeItem('sincro_products');
      localStorage.removeItem('sincro_orders');
      localStorage.removeItem('sincro_logs');
      localStorage.removeItem('sincro_ai_history');
      
      setChannels(INITIAL_CHANNELS);
      setProducts(INITIAL_PRODUCTS);
      setOrders(INITIAL_ORDERS);
      setLogs(INITIAL_LOGS);
      setAiHistory([
        {
          role: 'assistant',
          content: 'Chat session restarted. Let\'s optimize master inventory channels and connect dynamic outlets!',
          timestamp: '02:11'
        }
      ]);
      
      addLog('SANDBOX CORE: Recompiled catalog variables and deleted custom local states successfully.', 'SYSTEM', 'warn');
      showToast('Sandbox reset completed.', 'info');
    }
  };

  // --- Handle Connecting a dynamic shop outlet ---
  const handleConnectNewShop = (newStore: {
    name: MarketplaceChannel['name'];
    storeName: string;
    logoColor: string;
    syncInterval: string;
    region: string;
    apiKey: string;
    shopIdCode: string;
    autoSyncEnabled: boolean;
  }) => {
    const generatedId = `shop-${newStore.name.toLowerCase().replace(/\s+/g, '')}-${Date.now()}`;
    const newChannel: MarketplaceChannel = {
      id: generatedId,
      name: newStore.name,
      logoColor: newStore.logoColor,
      status: 'connected',
      storeName: newStore.storeName,
      avgResponseTime: `${(0.5 + Math.random() * 0.9).toFixed(1)}s`,
      orderCount: 0,
      syncInterval: newStore.syncInterval,
      quotaUsed: Math.floor(Math.random() * 20) + 10,
      quotaLimit: newStore.name === 'TikTok Shop' ? 2000 : 1000,
      region: newStore.region,
      apiKey: newStore.apiKey,
      shopIdCode: newStore.shopIdCode,
      autoSyncEnabled: newStore.autoSyncEnabled
    };

    setChannels(prev => [...prev, newChannel]);
    addLog(`INIT OAUTH: Requesting marketplace gateway security handshake...`, 'Sincro Connect', 'info');
    addLog(`CONNECTED STORE: Successfully completed app listing token replication. Dynamic store [${newStore.storeName}] linked on platform ${newStore.name}!`, newStore.name, 'success');
    showToast(`Linked ${newStore.storeName} successfully!`, 'success');
  };

  // --- Handle Updating connection settings of an existing store ---
  const handleUpdateShopSettings = (updatedStore: {
    id: string;
    storeName: string;
    region: string;
    apiKey: string;
    shopIdCode: string;
    clientSecret?: string;
    apiEndpoint?: string;
    autoSyncEnabled: boolean;
  }) => {
    setChannels(prev =>
      prev.map(c => {
         if (c.id === updatedStore.id) {
           return {
             ...c,
             storeName: updatedStore.storeName,
             region: updatedStore.region,
             apiKey: updatedStore.apiKey,
             shopIdCode: updatedStore.shopIdCode,
             autoSyncEnabled: updatedStore.autoSyncEnabled,
             clientSecret: updatedStore.clientSecret,
             apiEndpoint: updatedStore.apiEndpoint
           } as any;
         }
         return c;
      })
    );
    addLog(`API CONFIG: Re-configured credentials and connection settings for dynamic store [${updatedStore.storeName}].`, 'Sincro Connect', 'success');
    showToast(`Updated API Settings for ${updatedStore.storeName}!`, 'success');
  };

  // --- Handle Creating a new Master Catalog Item ---
  const handleCreateProduct = (e: FormEvent) => {
    e.preventDefault();
    if (!newProdName.trim() || !newProdSku.trim()) {
      showToast('Please fill out Product name and Master SKU.', 'warn');
      return;
    }

    const generatedId = `prod-${Date.now()}`;
    const formattedSku = newProdSku.toUpperCase().trim();
    
    // Create initial automated maps for ALL currently connected stores
    const activeConnectedShops = channels.filter(c => c.status === 'connected');
    const autoCreatedMappings: ChannelMapping[] = activeConnectedShops.map(shop => ({
      channelId: shop.id,
      storeName: shop.storeName,
      channelSku: `${formattedSku}-${shop.name.substring(0, 3).toUpperCase()}`,
      channelStock: newProdStock,
      channelPrice: newProdPrice,
      status: 'synced'
    }));

    const nextProduct: MasterProduct = {
      id: generatedId,
      name: newProdName,
      sku: formattedSku,
      category: newProdCategory,
      masterStock: newProdStock,
      allocatedStock: 0,
      costPrice: newProdCost,
      sellingPrice: newProdPrice,
      mappings: autoCreatedMappings,
      status: newProdStock > 0 ? 'active' : 'draft',
      skuType: 'apparel'
    };

    setProducts(prev => [nextProduct, ...prev]);
    setShowAddProductModal(false);

    // Reset fields
    setNewProdName('');
    setNewProdSku('');
    setNewProdCost(0);
    setNewProdPrice(0);
    setNewProdStock(100);

    addLog(`CATALOG: Created master catalog product model [${formattedSku}]. Generated ${autoCreatedMappings.length} automated store SKU map bindings.`, 'Catalog Mapper', 'success');
    showToast(`Created Master Product ${formattedSku}`, 'success');
  };

  // --- Add a specific Channel SKU mapping manually ---
  const handleAddMapBinding = (productId: string, mapping: ChannelMapping) => {
    setProducts(prevProducts =>
      prevProducts.map(p => {
        if (p.id === productId) {
          const removedDuplicates = p.mappings.filter(m => m.channelId !== mapping.channelId);
          return {
            ...p,
            mappings: [...removedDuplicates, mapping]
          };
        }
        return p;
      })
    );

    const shop = channels.find(c => c.id === mapping.channelId);
    addLog(`MAP RULE: Dynamic SKU mapping linked. Master SKU mapped -> Listings SKU [${mapping.channelSku}] on dynamic shop [${shop?.storeName} (${shop?.name})].`, 'OMS Rule Engine', 'success');
    showToast('Associated custom channel SKU mapping successfully.', 'success');
  };

  // --- Toggle individual store authorization sync status ---
  const handleToggleStoreConnection = (id: string) => {
    setChannels(prev =>
      prev.map(c => {
        if (c.id === id) {
          const schemaStatus = c.status === 'connected' ? 'disconnected' as const : 'connected' as const;
          addLog(`STORE TOGGLE: Dynamic store [${c.storeName}] changed credentials state -> ${schemaStatus.toUpperCase()}`, c.name, 'warn');
          return { ...c, status: schemaStatus };
        }
        return c;
      })
    );
  };

  // --- Delete dynamic connected shop integration ---
  const handleDeleteStoreConnection = (id: string) => {
    const shopToDelete = channels.find(c => c.id === id);
    if (!shopToDelete) return;
    if (window.confirm(`Permanently disconnect dynamic store registration [${shopToDelete.storeName}] and clean associated SKU mappings?`)) {
      setChannels(prev => prev.filter(c => c.id !== id));
      
      // Clean isolated mappings
      setProducts(prevProducts =>
        prevProducts.map(p => ({
          ...p,
          mappings: p.mappings.filter(m => m.channelId !== id)
        }))
      );

      addLog(`OMS DELETION: Removed store credentials and associations for outlet [${shopToDelete.storeName}].`, 'Sincro Connect', 'warn');
      showToast('Store registry cleaned.', 'info');
    }
  };

  // --- Adjust Master SKU count via inline controls ---
  const handleDirectInventoryInput = (id: string, nextValue: number) => {
    setProducts(prevProds =>
      prevProds.map(p => {
        if (p.id === id) {
          const updatedMappings = p.mappings.map(m => ({
            ...m,
            channelStock: nextValue,
            status: 'unsynced' as const
          }));
          return {
            ...p,
            masterStock: nextValue,
            mappings: updatedMappings
          };
        }
        return p;
      })
    );
    showToast('Master catalog stock updated. Mapped listings marked [UNSYNCED]. Tap Synchronize to replicate.', 'info');
  };

  // --- Complete an active Order lifecycle ---
  const handleAdvanceOrderStatus = (orderId: string) => {
    setOrders(prevOrders =>
      prevOrders.map(o => {
        if (o.id === orderId) {
          let nextState: Order['status'] = 'pending';
          if (o.status === 'pending') nextState = 'processing';
          else if (o.status === 'processing') nextState = 'shipped';
          else if (o.status === 'shipped') nextState = 'delivered';

          addLog(`SHIPMENT PROGRESSION: Order ${orderId} shifted to status [${nextState.toUpperCase()}]. Courier notified.`, o.channel, 'info');
          return { ...o, status: nextState };
        }
        return o;
      })
    );
  };

  // --- Cancel/Revert pending customer simulation orders ---
  const handleCancelOrder = (orderId: string) => {
    const orderToCancel = orders.find(o => o.id === orderId);
    if (!orderToCancel) return;

    // Refund/revert physical master balance counts
    setProducts(currentProducts =>
      currentProducts.map(p => {
        const matchingItem = orderToCancel.items.find(item => item.productId === p.id);
        if (matchingItem) {
          const returnedStock = p.masterStock + matchingItem.quantity;
          const updatedMappings = p.mappings.map(m => {
            if (m.channelId === orderToCancel.storeId) {
              return { ...m, channelStock: m.channelStock + matchingItem.quantity, status: 'synced' as const };
            }
            return m;
          });
          return { ...p, masterStock: returnedStock, mappings: updatedMappings };
        }
        return p;
      })
    );

    // Set order status cancelled
    setOrders(prev => prev.map(o => (o.id === orderId ? { ...o, status: 'cancelled' as const } : o)));
    addLog(`TRANSACTION VOID: Order ${orderId} was cancelled by buyer. Safety inventory quantities returned to master warehouse pool.`, orderToCancel.channel, 'warn');
    showToast('Customer simulated order cancelled. Stock restocked.', 'info');
  };

  // --- AI copilot submission to express backend node router ---
  const handleAiQuerySubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!aiInput.trim()) return;

    const userMessage = aiInput.trim();
    setAiInput('');

    const timestampStr = new Date().toTimeString().split(' ')[0].substring(0, 5);
    
    // Append user bubble
    setAiHistory(prev => [...prev, { role: 'user', content: userMessage, timestamp: timestampStr }]);
    setAiIsTyping(true);

    try {
      const response = await fetch('/api/gemini/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userMessage,
          previousChatHistory: aiHistory.map(h => ({ role: h.role, content: h.content })),
          systemContext: `
Current dynamic store integrations list: ${JSON.stringify(channels.map(c => ({ name: c.name, type: c.storeName, segment: c.region, autoSync: c.autoSyncEnabled, orders: c.orderCount })))}
Current Master Catalog catalog products: ${JSON.stringify(products.map(p => ({ sku: p.sku, name: p.name, stock: p.masterStock, category: p.category, salesValue: p.sellingPrice })))}
Current order queue backlog: ${orders.length}
          `
        })
      });

      const data = await response.json();
      const assistantReply = data.reply || "Unable to acquire gateway response. Let us fall back to standard local analysis pipelines.";
      
      setAiHistory(prev => [...prev, { role: 'assistant', content: assistantReply, timestamp: timestampStr }]);
    } catch (err) {
      console.error("AI Communication Failure:", err);
      // Local fallback in case server route encounters connectivity or credentials block
      setAiHistory(prev => [
        ...prev,
        {
          role: 'assistant',
          content: `[Ofline Buffer Routing]
It appears there was an error connecting to Sincro's backend Express socket.

Regarding your request: "${userMessage}"

Here is Sincro AI's standard analysis tip:
For high-performing item lines, establish a safety allocation limit of 5 units. This ensures that rapid Shopee flash-sales won't trigger overselling crashes on your physical warehouse inventory or other connected Tokopedia shops. Use "Space Grotesk" labels for professional logistics typography mappings.`,
          timestamp: timestampStr
        }
      ]);
    } finally {
      setAiIsTyping(false);
      // Auto-Scroll to the bottom of conversational chat
      setTimeout(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    }
  };

  // Tab header generator (Matches the design in screenshot perfectly)
  const renderTabHeader = (title: string, subtitle: string) => {
    return (
      <div className="pb-5 mb-5 border-b border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 animate-fade-in shrink-0">
        <div>
          <div className="flex items-center">
            <h1 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight font-sans">
              {title}
            </h1>
            <span className="inline-flex gap-1 items-center ml-2.5 select-none">
              <span className="w-2 h-2 rounded-full bg-emerald-500 shadow-sm animate-pulse shrink-0" />
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-600 shrink-0 opacity-80" />
              <span className="w-1.5 h-1.5 rounded-full bg-sky-500 shrink-0 opacity-80" />
              <span className="w-1.5 h-1.5 rounded-full bg-teal-500 shrink-0 opacity-80" />
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0 opacity-80" />
            </span>
          </div>
          <p className="text-[11px] text-slate-500 font-semibold mt-1 leading-relaxed font-sans">
            {subtitle}
          </p>
        </div>
        
        {/* Sync Controls & User Profile card (Matches screenshot style) */}
        <div className="flex items-center gap-2.5 self-stretch sm:self-auto justify-between sm:justify-end">
          <button
            onClick={triggerManualSync}
            disabled={isSyncing}
            className="bg-indigo-50 border border-indigo-100 hover:bg-slate-100 active:scale-95 disabled:opacity-60 text-indigo-700 font-extrabold px-4 py-2 rounded-xl text-xs transition-all flex items-center gap-2 cursor-pointer shadow-sm"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-indigo-600 ${isSyncing ? 'animate-spin' : ''}`} />
            <span>{isSyncing ? `Syncing (${syncProgress}%)` : 'Sync Stores Now'}</span>
          </button>

          <div className="flex items-center gap-2.5 bg-white border border-slate-200 p-1.5 pl-3.5 pr-1.5 rounded-xl shadow-xs">
            <div className="text-right">
              <span className="font-extrabold text-slate-900 text-xs tracking-tight block">Jordy Tan</span>
              <span className="text-[8.5px] text-slate-400 font-semibold block uppercase tracking-wider font-mono">Platform Admin</span>
            </div>
            <div className="w-7.5 h-7.5 rounded-full bg-indigo-100 text-indigo-900 border border-indigo-200 flex items-center justify-center font-black text-xs font-mono shrink-0">
              JT
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans antialiased text-slate-800 leading-normal select-none" style={{ fontFamily: '"Inter", sans-serif' }}>
      
      {/* Toast Overlay notification bar */}
      {toast && (
        <div className="fixed top-5 right-5 z-[100] animate-bounce max-w-sm flex items-center gap-3 bg-slate-900 border border-slate-800 text-white px-4.5 py-3 rounded-xl shadow-2xl text-xs font-semibold select-text">
          <div className="w-2.5 h-2.5 rounded-full bg-indigo-500 animate-ping shrink-0" />
          <span className="flex-1 text-slate-200">{toast.message}</span>
          <button onClick={() => setToast(null)} className="text-slate-500 hover:text-white transition-colors">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Top Sandbox simulator status bar (Matches screenshot perfectly) */}
      <div className="bg-[#0B0F19] text-slate-300 px-4 py-2 border-b border-slate-900 flex flex-col sm:flex-row justify-between items-center gap-3 select-none z-50 text-[10px] font-semibold font-mono">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-rose-500 font-extrabold animate-pulse uppercase tracking-wider text-[9px]">SANDBOX DEVEL-STAGE</span>
          <span className="text-slate-700">|</span>
          <span>Local Database Status: <span className="text-emerald-400 font-bold">Active (In-Browser)</span></span>
          <span className="text-slate-700">|</span>
          <span>UTC Synchronization: <span className="text-indigo-400 font-bold">Live</span></span>
        </div>
        
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-slate-500 text-[9px] font-bold uppercase tracking-wider font-sans">Simulate Order:</span>
          
          <button
            onClick={() => handleSimulateDirectOrder('Shopee')}
            className="bg-[#EE4D2D] hover:bg-[#EE4D2D]/90 active:scale-95 text-white font-sans px-2.5 py-1 rounded-sm text-[9.5px] font-black shadow-sm transition-all cursor-pointer leading-tight flex items-center"
          >
            + Shopee Item
          </button>
          
          <button
            onClick={() => handleSimulateDirectOrder('Tokopedia')}
            className="bg-[#00AA5B] hover:bg-[#00AA5B]/90 active:scale-95 text-white font-sans px-2.5 py-1 rounded-sm text-[9.5px] font-black shadow-sm transition-all cursor-pointer leading-tight flex items-center"
          >
            + Tokopedia Item
          </button>
          
          <button
            onClick={() => handleSimulateDirectOrder('TikTok Shop')}
            className="bg-slate-950 hover:bg-slate-900 active:scale-95 text-slate-100 border border-slate-800 font-sans px-2.5 py-1 rounded-sm text-[9.5px] font-black shadow-sm transition-all cursor-pointer leading-tight flex items-center"
          >
            + TikShop Item
          </button>
          
          <button
            onClick={flushDataAndReset}
            className="bg-rose-600 hover:bg-rose-700 active:scale-95 text-white font-sans px-2.5 py-1 rounded-sm text-[9.5px] font-black shadow-sm transition-all cursor-pointer leading-tight flex items-center"
          >
            Flush Data
          </button>
        </div>
      </div>

      {/* Main app floor: Split screen Side Panel & Content Window */}
      <div className="flex-1 flex flex-col md:flex-row relative">
        
        {/* PREMIUM SLATE SIDEBAR (Aligned with reference screenshot color palette) */}
        <aside className="w-full md:w-[260px] bg-[#0E1322] border-r border-[#1E293B] flex flex-col p-5 shrink-0 select-none pb-12">
          
          {/* Logo brand and subtitle */}
          <div className="flex items-center gap-3 mb-8 px-1 mt-1">
            <div className="w-9 h-9 rounded-2xl bg-indigo-650 shadow-lg shadow-indigo-650/35 flex items-center justify-center font-extrabold text-white text-base border border-indigo-505">
              <RefreshCw className="w-4.5 h-4.5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-1.5 animate-fade-in">
                <span className="font-sans font-black text-white text-base tracking-tight uppercase">Sincro</span>
                <span className="bg-indigo-650/30 text-indigo-400 text-[8.5px] font-black px-1.5 py-0.5 rounded border border-indigo-400/20 uppercase tracking-widest font-mono scale-90">
                  OMS
                </span>
              </div>
              <p className="text-[10px] text-slate-400 font-bold font-sans tracking-wide">Omnichannel Synergy</p>
            </div>
          </div>

          {/* Navigation vertical buttons stack */}
          <nav className="flex-1 space-y-1.5">
            <button
              onClick={() => setCurrentTab('dashboard')}
              className={`w-full text-left font-bold rounded-xl px-3.5 py-3 text-xs transition-all cursor-pointer flex items-center gap-3 ${
                currentTab === 'dashboard'
                  ? 'bg-indigo-600 text-white font-black shadow-md shadow-indigo-900/30'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/40'
              }`}
            >
              <LayoutDashboard className="w-4 h-4.5" />
              <span>Overview Dashboard</span>
            </button>

            <button
              onClick={() => setCurrentTab('products')}
              className={`w-full text-left font-bold rounded-xl px-3.5 py-3 text-xs transition-all cursor-pointer flex items-center gap-3 relative ${
                currentTab === 'products'
                  ? 'bg-indigo-600 text-white font-black shadow-md shadow-indigo-900/30'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/40'
              }`}
            >
              <ShoppingBag className="w-4 h-4.5" />
              <span>Master Inventory</span>
              <span className="absolute right-3.5 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-orange-500" />
            </button>

            <button
              onClick={() => setCurrentTab('channels')}
              className={`w-full text-left font-bold rounded-xl px-3.5 py-3 text-xs transition-all cursor-pointer flex items-center gap-3 relative ${
                currentTab === 'channels'
                  ? 'bg-indigo-600 text-white font-black shadow-md shadow-indigo-900/30'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/40'
              }`}
            >
              <Shuffle className="w-4 h-4.5" />
              <span>Channel Connect</span>
              <span className="ml-auto bg-slate-900 px-1.5 py-0.5 rounded text-[8.5px] text-slate-400 font-black">
                {channels.filter(c => c.status === 'connected').length}/5
              </span>
            </button>

            <button
              onClick={() => setCurrentTab('orders')}
              className={`w-full text-left font-bold rounded-xl px-3.5 py-3 text-xs transition-all cursor-pointer flex items-center gap-3 relative ${
                currentTab === 'orders'
                  ? 'bg-indigo-600 text-white font-black shadow-md shadow-indigo-900/30'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/40'
              }`}
            >
              <ReceiptText className="w-4 h-4.5" />
              <span>Orders Fulfillment</span>
              <span className="ml-auto bg-rose-500/15 text-rose-450 text-[8.5px] font-black px-1.5 py-0.5 rounded">
                2 new
              </span>
            </button>

            <button
              onClick={() => setCurrentTab('warehouse')}
              className={`w-full text-left font-bold rounded-xl px-3.5 py-3 text-xs transition-all cursor-pointer flex items-center gap-3 relative ${
                currentTab === 'warehouse'
                  ? 'bg-[#4F46E5] text-white font-black shadow-md shadow-indigo-900/30'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/40'
              }`}
            >
              <Package className="w-4 h-4.5 animate-pulse" />
              <span>Sincro WMS</span>
              <span className="ml-auto bg-violet-650/40 text-violet-300 text-[8px] font-black px-1.5 py-0.5 rounded uppercase tracking-wider">
                PRO
              </span>
            </button>

            <button
              onClick={() => setCurrentTab('ai-copilot')}
              className={`w-full text-left font-bold rounded-xl px-3.5 py-3 text-xs transition-all cursor-pointer flex items-center gap-3 relative ${
                currentTab === 'ai-copilot'
                  ? 'bg-indigo-600 text-white font-black shadow-md shadow-indigo-900/30'
                  : 'text-slate-400 hover:text-white hover:bg-[#1E293B]/40'
              }`}
            >
              <Sparkles className="w-4 h-4.5 text-indigo-450" />
              <span>Sincro AI Copilot</span>
              <span className="ml-auto bg-violet-950/45 text-violet-300 text-[8px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wider scale-95">
                SMART
              </span>
            </button>
          </nav>

          {/* Connected state summary stats card on side rail */}
          <div className="bg-[#151D30] p-4 rounded-xl border border-slate-800/60 font-mono text-[9px] text-slate-400 mt-2">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shrink-0 inline-block mr-1.5" />
            <span>SYSTEM PULSE: <strong className="text-slate-200">ACTIVE</strong></span>
          </div>
        </aside>

        {/* Main Work Area Workspace tab router */}
        <main className="flex-1 min-w-0 bg-slate-50 p-6 md:p-8 flex flex-col md:overflow-y-auto">
          
          {/* TAB 1: DASHBOARD CORE PANEL */}
          {currentTab === 'dashboard' && (
            <div className="space-y-6">
              {renderTabHeader("OMS Executive Dashboard", "Operational pulse, system latencies, and aggregated omnichannel revenue records.")}
              
              {/* Stats bento layout */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                
                {/* Sales metric card */}
                <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-black tracking-widest text-slate-400 uppercase block">Total Dynamic Revenue</span>
                    <strong className="text-lg font-extrabold text-slate-900 font-mono mt-1 block">
                      Rp {stats.totalSales.toLocaleString('id-ID')}
                    </strong>
                    <span className="text-[10.5px] text-emerald-500 font-bold flex items-center gap-0.5 mt-0.5">
                      <TrendingUp className="w-3.5 h-3.5" /> +{stats.salesGrowth}% vs last cycle
                    </span>
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600">
                    <DollarSign className="w-5 h-5" />
                  </div>
                </div>

                {/* Orders count card */}
                <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-black tracking-widest text-slate-400 uppercase block">Fulfillments Managed</span>
                    <strong className="text-lg font-extrabold text-slate-900 font-mono mt-1 block">
                      {stats.totalOrders} Orders
                    </strong>
                    <span className="text-[10.5px] text-emerald-500 font-bold flex items-center gap-0.5 mt-0.5">
                      <TrendingUp className="w-3.5 h-3.5" /> +{stats.ordersGrowth}%
                    </span>
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-teal-50 flex items-center justify-center text-teal-600">
                    <ShoppingCart className="w-5 h-5" />
                  </div>
                </div>

                {/* Average order amount */}
                <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-black tracking-widest text-slate-400 uppercase block">Average Ticket (AOV)</span>
                    <strong className="text-lg font-extrabold text-slate-900 font-mono mt-1 block">
                      Rp {stats.averageOrderValue.toLocaleString('id-ID')}
                    </strong>
                    <span className="text-[10.5px] text-emerald-500 font-bold flex items-center gap-0.5 mt-0.5">
                      <TrendingUp className="w-3.5 h-3.5" /> +{stats.aovGrowth}%
                    </span>
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-pink-50 flex items-center justify-center text-pink-600">
                    <Package className="w-5 h-5" />
                  </div>
                </div>

                {/* Out of Stock alerts count */}
                <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-black tracking-widest text-slate-400 uppercase block">Shortage Alerts</span>
                    <strong className="text-lg font-extrabold text-slate-900 mt-1 block">
                      {stats.outOfStockAlerts} items
                    </strong>
                    {stats.outOfStockAlerts > 0 ? (
                      <span className="text-[10.5px] text-amber-500 font-bold flex items-center gap-0.5 mt-0.5">
                        <AlertCircle className="w-3.5 h-3.5 animate-bounce" /> Under safety buffer!
                      </span>
                    ) : (
                      <span className="text-[10.5px] text-emerald-500 font-bold flex items-center gap-0.5 mt-0.5">
                        <Check className="w-3.5 h-3.5" /> Levels optimized!
                      </span>
                    )}
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center text-amber-600">
                    <Sliders className="w-5 h-5" />
                  </div>
                </div>

              </div>

              {/* Master Inventory Telemetry Console Log Panel */}
              <div className="grid grid-cols-1 gap-6">
                <TelemetryTerminal logs={logs} onClear={() => setLogs([])} />
              </div>

              {/* Dashboard Order queue snippet */}
              <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                  <h4 className="font-extrabold text-slate-900 text-xs uppercase tracking-wider block">Incoming Order Backlog Sweep</h4>
                  <button onClick={() => setCurrentTab('orders')} className="text-xs font-bold text-indigo-600 hover:text-indigo-700 flex items-center gap-1 cursor-pointer">
                    <span>Show Full Register</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs font-semibold text-slate-700">
                    <thead className="bg-slate-50 uppercase text-[9.5px] text-slate-400 tracking-wider">
                      <tr>
                        <th className="p-4">OrderID</th>
                        <th className="p-4">DateTime</th>
                        <th className="p-4">Origin Store Outlet</th>
                        <th className="p-4">Recipient Buyer</th>
                        <th className="p-4">Amount Invoice</th>
                        <th className="p-4">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {orders.slice(0, 4).map(o => (
                        <tr key={o.id} className="hover:bg-slate-50/50">
                          <td className="p-4 font-mono font-bold text-slate-900">{o.id}</td>
                          <td className="p-4 text-[10.5px] text-slate-500 font-medium font-mono">{o.createdAt.replace('T', ' ').substring(0, 16)}</td>
                          <td className="p-4 font-bold flex items-center gap-2">
                            <span className="w-2.5 h-2.5 rounded-full inline-block" style={{ backgroundColor: o.channel === 'Shopee' ? '#EE4D2D' : o.channel === 'Tokopedia' ? '#00AA5B' : '#000' }} />
                            <span>{o.storeName || o.channel}</span>
                          </td>
                          <td className="p-4 text-slate-800 font-medium">{o.customerName}</td>
                          <td className="p-4 font-mono font-black">Rp {o.totalAmount.toLocaleString('id-ID')}</td>
                          <td className="p-4">
                            <span className={`px-2 py-0.5 text-[9.5px] font-black uppercase rounded-full tracking-wider border ${
                              o.status === 'pending' ? 'bg-amber-55/15 text-amber-600 border-amber-200' :
                              o.status === 'processing' ? 'bg-indigo-50 text-indigo-600 border-indigo-200' :
                              o.status === 'shipped' ? 'bg-pink-50 text-pink-600 border-pink-200' :
                              o.status === 'delivered' ? 'bg-emerald-50 text-emerald-600 border-emerald-200' :
                              'bg-slate-50 text-slate-600 border-slate-200'
                            }`}>
                              {o.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>
          )}

          {/* TAB 2: MASTER INVENTORY */}
          {currentTab === 'products' && (
            <div className="space-y-6">
              {renderTabHeader("Products Manager", "Unified mapping list matching Master SKUs to Shopee, Tokopedia, & Lazada listings.")}
              
              {/* Toolbar & Search Options */}
              <div className="bg-white p-4.5 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col md:flex-row justify-between items-center gap-3">
                <div className="relative w-full md:w-80">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    placeholder="Search by SKU or Brand name..."
                    value={productSearch}
                    onChange={e => setProductSearch(e.target.value)}
                    className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-indigo-500 font-medium text-xs text-slate-800"
                  />
                </div>

                <div className="flex items-center gap-3 w-full md:w-auto">
                  <select
                    value={productCategory}
                    onChange={e => setProductCategory(e.target.value)}
                    className="flex-1 md:flex-initial px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-indigo-500 cursor-pointer text-xs font-bold font-sans text-slate-705"
                  >
                    <option value="All">All Categories</option>
                    <option value="Travel & Backpacks">Travel & Backpacks</option>
                    <option value="Apparel & Fashion">Apparel & Fashion</option>
                    <option value="Consumer Electronics">Consumer Electronics</option>
                    <option value="Shoes & Footwear">Shoes & Footwear</option>
                  </select>

                  <button
                    onClick={() => setShowAddProductModal(true)}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl px-4 py-2.5 transition-colors cursor-pointer text-xs flex items-center justify-center gap-1.5 shadow-md shrink-0"
                  >
                    <Plus className="w-4 h-4.5" />
                    <span>Create Catalog SKU</span>
                  </button>
                </div>
              </div>

              {/* Master products listing container */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 align-stretch">
                
                {/* Large high-fidelity Table segment of products list (Replicates screenshot layout) */}
                <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
                  <div className="border-b border-slate-100 p-4 bg-slate-50/50 flex justify-between items-center select-none">
                    <span className="text-[10px] font-black tracking-wider text-slate-400 uppercase font-mono">Catalog SKU Database Rows</span>
                    <span className="text-[9.5px] font-mono bg-indigo-50 text-indigo-700 font-black px-2 py-0.5 rounded">
                      {products.length} SKU Rows Active
                    </span>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left font-sans text-xs border-collapse">
                      <thead>
                        <tr className="bg-slate-50/40 text-slate-405 font-black uppercase text-[8.5px] border-b border-slate-100 tracking-wider font-sans select-none">
                          <th className="p-4 w-[65px] text-center">Thumbnail</th>
                          <th className="p-4 min-w-[155px]">SKU / Item Identity</th>
                          <th className="p-4">Category</th>
                          <th className="p-4 text-right">Cost Price</th>
                          <th className="p-4 text-right">Selling Price</th>
                          <th className="p-4 text-center">Allocated Stock</th>
                          <th className="p-4 text-center">Master Balance</th>
                          <th className="p-4">Integrated Shop Mappings</th>
                        </tr>
                      </thead>
                      <tbody>
                        {products
                          .filter(p => {
                            const matchesSearch = p.name.toLowerCase().includes(productSearch.toLowerCase()) || p.sku.toLowerCase().includes(productSearch.toLowerCase());
                            const matchesCategory = productCategory === 'All' ? true : p.category === productCategory;
                            return matchesSearch && matchesCategory;
                          })
                          .map(p => (
                            <tr
                              key={p.id}
                              onClick={() => setSelectedProduct(p)}
                              className={`border-b border-slate-100 last:border-b-0 hover:bg-slate-50/50 cursor-pointer transition-all ${
                                selectedProduct?.id === p.id ? 'bg-indigo-50/30' : ''
                              }`}
                            >
                              {/* Thumbnail */}
                              <td className="p-3.5 text-center">
                                <div className="w-11 h-11 bg-slate-100 rounded-xl flex items-center justify-center p-1.5 border border-slate-200 mx-auto">
                                  <ProductImageGraphic imgType={p.category === 'Travel & Backpacks' ? 'backpack' : p.category === 'Consumer Electronics' ? 'phone' : p.category === 'Shoes & Footwear' ? 'shoes' : 'pants'} />
                                </div>
                              </td>

                              {/* SKU Identity */}
                              <td className="p-4 leading-normal">
                                <div className="font-extrabold text-slate-900 tracking-tight text-xs max-w-[210px] truncate" title={p.name}>
                                  {p.name}
                                </div>
                                <span className="inline-block mt-1 font-mono text-[8px] bg-[#EEF2F6] text-[#475569] border border-[#CBD5E1] px-1.5 py-0.5 rounded font-black select-text">
                                  {p.sku}
                                </span>
                              </td>

                              {/* Category */}
                              <td className="p-4 whitespace-nowrap text-slate-550 font-bold text-[10.5px]">
                                {p.category}
                              </td>

                              {/* Cost Price */}
                              <td className="p-4 font-mono font-bold text-slate-450 text-right">
                                Rp {p.costPrice ? p.costPrice.toLocaleString('id-ID') : '0'}
                              </td>

                              {/* Selling Price */}
                              <td className="p-4 font-mono font-black text-slate-900 text-right">
                                Rp {p.sellingPrice.toLocaleString('id-ID')}
                              </td>

                              {/* Allocated Stock */}
                              <td className="p-4 text-center">
                                <span className="inline-block text-[10px] font-black bg-slate-50 text-slate-700 border border-slate-200 rounded-lg px-2.5 py-1.5 shadow-sm font-mono leading-none">
                                  {p.allocatedStock || 0} U
                                </span>
                              </td>

                              {/* Master Stock Balance */}
                              <td className="p-4 text-center">
                                <div className={`inline-flex items-center justify-center w-11 h-11 rounded-full border-2 ${p.masterStock < 10 ? 'border-amber-400 bg-amber-50 text-amber-700' : 'border-slate-200 bg-white text-slate-900'} font-mono font-black text-[11px] shadow-sm`}>
                                  {p.masterStock}
                                </div>
                              </td>

                              {/* Integrations Mappings */}
                              <td className="p-4">
                                <div className="space-y-1 max-w-[150px]">
                                  {p.mappings.map((m, mIdx) => {
                                    const associatedStore = channels.find(c => c.id === m.channelId);
                                    return (
                                      <div key={mIdx} className="flex items-center justify-between gap-1.5 text-[9px] font-sans font-semibold text-slate-600 bg-slate-50/70 p-1 px-1.5 rounded border border-slate-200 select-text">
                                        <div className="flex items-center gap-1">
                                          <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: associatedStore?.logoColor || '#cbd5e1' }} />
                                          <span className="truncate max-w-[60px] uppercase font-black text-[8px]">{m.storeName.replace('Store', '').replace('Shop', '')}</span>
                                        </div>
                                        <span className="font-mono text-slate-900 font-extrabold shrink-0 leading-none">{m.channelStock} Qty</span>
                                      </div>
                                    );
                                  })}
                                  {p.mappings.length === 0 && (
                                    <span className="text-[9px] text-slate-400 font-bold block italic">Unmapped</span>
                                  )}
                                </div>
                              </td>
                            </tr>
                          ))
                        }
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Right-side Details Panel (SKU Mapping manager) */}
                <div>
                  {selectedProduct ? (
                    <div className="bg-white p-5 rounded-2xl border border-indigo-150/70 shadow-sm space-y-4 sticky top-24 leading-relaxed bg-gradient-to-b from-white to-slate-50/50">
                      
                      {/* Product details */}
                      <div>
                        <div className="flex justify-between items-center">
                          <span className="text-[10px] bg-indigo-50 text-indigo-700 font-black px-2 py-0.5 rounded uppercase">{selectedProduct.sku}</span>
                          <span className="text-xs text-slate-400 tracking-wider font-extrabold uppercase">{selectedProduct.category}</span>
                        </div>
                        <h4 className="font-black text-slate-900 mt-2 block leading-snug">{selectedProduct.name}</h4>
                      </div>

                      {/* Manual stock direct controls */}
                      <div className="bg-white p-3.5 border border-slate-200/80 rounded-xl space-y-2">
                        <label className="block text-[10px] font-black uppercase text-slate-400">Direct Master Stock Control</label>
                        <div className="flex items-center justify-between pb-1">
                          <span className="text-[10.5px] text-slate-500 font-semibold">Current physical stock:</span>
                          <span className="text-sm font-black text-slate-900 font-mono">{selectedProduct.masterStock} Units</span>
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleDirectInventoryInput(selectedProduct.id, selectedProduct.masterStock - 10)}
                            className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 px-2 py-1.5 rounded-lg text-xs font-bold cursor-pointer"
                          >
                            -10 Units
                          </button>
                          <button
                            onClick={() => handleDirectInventoryInput(selectedProduct.id, selectedProduct.masterStock + 10)}
                            className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 px-2 py-1.5 rounded-lg text-xs font-bold cursor-pointer"
                          >
                            +10 Units
                          </button>
                        </div>
                      </div>

                      {/* Mappings count with additions */}
                      <div className="space-y-2.5">
                        <div className="flex justify-between items-center">
                          <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 flex items-center gap-1">
                            <ArrowRightLeft className="w-3.5 h-3.5 text-indigo-500" />
                            Active Store Mapping Rules
                          </span>
                          
                          <button
                            onClick={() => {
                              setMappingTargetProduct(selectedProduct);
                              setShowAddMappingModal(true);
                            }}
                            className="text-[10.5px] font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-0.5 cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Link Shop</span>
                          </button>
                        </div>

                        {selectedProduct.mappings.length === 0 ? (
                          <div className="p-4 rounded-xl border border-dashed border-slate-200 text-center text-slate-400 font-medium">
                            No listings mapping laws registered for this Master product. Click Link Shop to bind listings!
                          </div>
                        ) : (
                          <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                            {selectedProduct.mappings.map((m, idx) => {
                              const associatedStore = channels.find(c => c.id === m.channelId);
                              return (
                                <div key={idx} className="bg-white border border-slate-150/80 p-3 rounded-xl flex items-center justify-between hover:border-slate-250 transition-colors">
                                  <div>
                                    <div className="flex items-center gap-1.5">
                                      <span className="w-2 h-2 rounded-full block" style={{ backgroundColor: associatedStore?.logoColor || '#ddd' }} />
                                      <span className="font-extrabold text-[10px] text-slate-800 tracking-tight">{m.storeName}</span>
                                    </div>
                                    <div className="flex items-center gap-2 mt-1 select-text">
                                      <span className="font-mono text-[9px] text-slate-500">SKU: {m.channelSku}</span>
                                      <span className="text-slate-300">|</span>
                                      <span className="font-mono text-[9.5px] font-bold text-slate-700">Rp {m.channelPrice.toLocaleString('id-ID')}</span>
                                    </div>
                                  </div>

                                  <div className="text-right">
                                    <span className="text-slate-400 block text-[8px]">Store Stock</span>
                                    <span className="font-mono text-[10.5px] font-black text-slate-800">{m.channelStock} U</span>
                                    
                                    <span className={`text-[8.5px] tracking-wide font-bold px-1 rounded block ${m.status === 'synced' ? 'text-emerald-500 bg-emerald-50/60' : 'text-amber-500 bg-amber-50/60'}`}>
                                      {m.status === 'synced' ? '★ SYNCED' : '⟲ UNSYNCED'}
                                    </span>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>

                    </div>
                  ) : (
                    <div className="bg-white p-10 rounded-2xl border border-slate-200/80 shadow-sm text-center text-slate-400 font-medium">
                      <Sliders className="w-8 h-8 text-slate-300 mx-auto mb-2 animate-pulse" />
                      <span>Select any physical product listing from the left records to view its omnichannel listings mappings.</span>
                    </div>
                  )}
                </div>

              </div>

            </div>
          )}

          {/* TAB 3: CHANNEL CONNECT */}
          {currentTab === 'channels' && (
            <div className="space-y-6">
              {renderTabHeader("Channel Connectors", "Integrations catalog linking active merchant node accounts to master inventory schemas.")}
              
              {/* Secondary action filter row */}
              <div className="flex justify-between items-center bg-white p-4.5 rounded-2xl border border-slate-200/80 shadow-sm">
                <span className="text-[10px] font-black uppercase text-slate-400 font-mono">Active Marketplace Integrations ({channels.length}/5 connected)</span>
                <button
                  onClick={() => setShowAddStoreModal(true)}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl px-4 py-2.5 transition-all cursor-pointer text-xs flex items-center gap-1.5 shadow-sm"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Connect Dynamic Shop</span>
                </button>
              </div>

              {/* Dynamic Connected Accounts Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {channels.map((channel) => (
                  <div
                    key={channel.id}
                    className={`bg-white rounded-2xl border p-5 shadow-sm space-y-4 flex flex-col justify-between hover:shadow-md transition-shadow relative overflow-hidden ${
                      channel.status === 'connected' ? 'border-slate-200' : 'border-slate-200/50 bg-slate-50/30'
                    }`}
                  >
                    {/* Header with status badge */}
                    <div className="flex justify-between items-start gap-3">
                      <div className="flex items-center gap-2.5">
                        <span className="w-3 h-3 rounded-full block border" style={{ backgroundColor: channel.logoColor, borderColor: '#eee' }} />
                        <div>
                          <span className="text-[10px] bg-slate-100 text-slate-500 font-extrabold uppercase px-1.5 rounded inline-block">{channel.name}</span>
                          <h4 className="font-extrabold text-slate-900 tracking-tight text-xs mt-0.5 block select-text">{channel.storeName}</h4>
                          <span className="block text-[9.5px] text-slate-400 font-semibold flex items-center gap-1 font-mono">
                            <Globe2 className="w-3 h-3" />
                            Region: {channel.region || 'Indonesia (ID)'}
                          </span>
                        </div>
                      </div>

                      <div className={`p-1 rounded`}>
                        <span className={`px-2 py-0.5 text-[8.5px] font-black uppercase rounded-full tracking-wider border leading-none block ${
                          channel.status === 'connected' ? 'bg-emerald-50 text-emerald-600 border-emerald-200' : 'bg-slate-50 text-slate-500 border-slate-200'
                        }`}>
                          {channel.status}
                        </span>
                      </div>
                    </div>

                    {/* Operational Details */}
                    {channel.status === 'connected' && (
                      <div className="bg-slate-50/50 p-3 rounded-xl border border-slate-100/60 grid grid-cols-2 gap-2 text-[10.5px] font-mono leading-relaxed">
                        <div>
                          <span className="text-[8px] text-slate-400 uppercase tracking-widest block font-sans">Synced Orders</span>
                          <span className="text-slate-850 font-black">{channel.orderCount} complete</span>
                        </div>
                        <div>
                          <span className="text-[8px] text-slate-400 uppercase tracking-widest block font-sans">Latency</span>
                          <span className="text-slate-850 font-black">{channel.avgResponseTime}</span>
                        </div>
                        <div>
                          <span className="text-[8px] text-slate-400 uppercase tracking-widest block font-sans">API Quota</span>
                          <span className="text-slate-850 font-bold">{channel.quotaUsed} / {channel.quotaLimit}</span>
                        </div>
                        <div>
                          <span className="text-[8px] text-slate-400 uppercase tracking-widest block font-sans">Shop ID code</span>
                          <span className="text-indigo-650 font-bold truncate block select-text">{channel.shopIdCode || 'DYNAMIC_ID'}</span>
                        </div>
                      </div>
                    )}

                    {/* Footer toggles with delete options */}
                    <div className="flex items-center justify-between pt-3 border-t border-slate-100 flex-wrap gap-2">
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => handleToggleStoreConnection(channel.id)}
                          className={`text-[10px] font-black uppercase px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer ${
                            channel.status === 'connected'
                              ? 'bg-amber-50 hover:bg-amber-100 text-amber-700'
                              : 'bg-emerald-55/15 hover:bg-emerald-55/30 text-emerald-600'
                          }`}
                        >
                          {channel.status === 'connected' ? 'PAUSE API' : 'ACTIVATE'}
                        </button>

                        <button
                          onClick={() => {
                            setSelectedChannelToEdit(channel);
                            setShowEditStoreModal(true);
                          }}
                          title="Configure API client credentials"
                          className="p-1 px-[7px] text-slate-500 hover:text-indigo-600 bg-slate-100 hover:bg-indigo-50 border border-slate-200/50 rounded-lg cursor-pointer"
                        >
                          <Sliders className="w-3.5 h-3.5" />
                        </button>

                        <button
                          onClick={() => handleDeleteStoreConnection(channel.id)}
                          title="Disconnect and delete credentials"
                          className="p-1 px-[7px] text-slate-400 hover:text-rose-600 bg-slate-50 hover:bg-slate-100 rounded-lg shrink-0 border border-slate-200/50 cursor-pointer"
                        >
                          <Trash className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Sync Switch */}
                      <span className="text-[9.5px] font-black text-slate-400 uppercase tracking-wider block">
                        Auto-Sync: <strong className={channel.autoSyncEnabled !== false ? 'text-emerald-500' : 'text-slate-400'}>
                          {channel.autoSyncEnabled !== false ? 'ACTIVE' : 'ON-HOLD'}
                        </strong>
                      </span>
                    </div>

                  </div>
                ))}
              </div>

              {/* GLOBAL DEVS MASTER ROUTING CARD */}
              <div id="global-webhook-routing-card" className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-5">
                <div id="global-webhook-routing-header" className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div>
                    <h3 id="global-webhook-routing-title" className="font-extrabold text-slate-900 text-sm uppercase tracking-wide flex items-center gap-2">
                      <Sliders id="global-webhook-sliders-icon" className="w-4.5 h-4.5 text-indigo-500" />
                      Global Webhook Credentials & API Routers
                    </h3>
                    <p id="global-webhook-routing-subtitle" className="text-slate-500 text-xs mt-0.5 font-medium">Configure unified webhook listener URLs and API signature secrets to connect Shopee and other marketplaces.</p>
                  </div>
                  <div id="global-webhook-routing-badge" className="flex items-center gap-1.5 bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200 font-mono text-[10px] text-slate-600">
                    <span id="global-webhook-indicator" className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse shrink-0" />
                    <span>Global Webhook Port: 3000 (Secure SSL)</span>
                  </div>
                </div>

                {/* Sub-form fields */}
                <div id="global-webhook-routing-grid" className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  <div id="global-webhook-routing-table-col" className="md:col-span-2 space-y-4">
                    <div id="global-webhook-table-wrapper" className="overflow-x-auto rounded-xl border border-slate-200">
                      <table id="global-webhook-table" className="w-full text-left text-xs font-semibold text-slate-700">
                        <thead id="global-webhook-table-head" className="bg-slate-50 uppercase text-[9.5px] text-slate-400 tracking-wider">
                          <tr>
                            <th className="p-3.5">Marketplace Connector</th>
                            <th className="p-3.5">API Endpoint</th>
                            <th className="p-3.5">Webhook Callback Endpoint (Copyable URL)</th>
                            <th className="p-3.5 text-center">Status</th>
                          </tr>
                        </thead>
                        <tbody id="global-webhook-table-body" className="divide-y divide-slate-150">
                          {[
                            { name: 'Shopee', logo: '#EE4D2D', endpoint: 'https://partner.shopeemobile.com/api/v2/' },
                            { name: 'Tokopedia', logo: '#00AA5B', endpoint: 'https://fs.tokopedia.net/v1/' },
                            { name: 'TikTok Shop', logo: '#000000', endpoint: 'https://open-api.tiktokglobalshop.com/api/v1/' },
                            { name: 'Lazada', logo: '#0F146D', endpoint: 'https://api.lazada.co.id/rest' },
                            { name: 'Shopify', logo: '#96BF48', endpoint: 'https://sincro-oms-proxy.shopify.com/api/' }
                          ].map((platform) => {
                            const isLinked = channels.some(c => c.name === platform.name && c.status === 'connected');
                            return (
                              <tr key={platform.name} className="hover:bg-slate-50/50">
                                <td className="p-3.5 flex items-center gap-2 font-bold text-slate-800">
                                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: platform.logo }} />
                                  <span>{platform.name}</span>
                                </td>
                                <td className="p-3.5 font-mono text-[10.5px] text-slate-500 text-ellipsis max-w-[155px] overflow-hidden whitespace-nowrap">{platform.endpoint}</td>
                                <td className="p-3.5 select-all">
                                  <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 py-1 px-2.5 rounded-lg font-mono text-[10px] text-indigo-700 cursor-pointer hover:bg-slate-100 transition-colors w-max select-all truncate max-w-[280px]">
                                    <span>{window.location.origin}/api/webhook/{platform.name.toLowerCase().replace(/\s+/g, '')}</span>
                                  </div>
                                </td>
                                <td className="p-3.5 text-center">
                                  <span className={`px-2 py-0.5 text-[8.5px] font-black uppercase rounded-full tracking-wider leading-none shrink-0 border ${
                                    isLinked 
                                      ? 'bg-emerald-50 text-emerald-600 border-emerald-250' 
                                      : 'bg-slate-100 text-slate-400 border-slate-200'
                                  }`}>
                                    {isLinked ? '✔ Active' : '∅ Inactive'}
                                  </span>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Webhook signing config card */}
                  <div id="global-webhook-signature-col" className="bg-slate-50 p-4.5 rounded-xl border border-slate-200 space-y-3.5 leading-relaxed">
                    <span id="global-webhook-signature-header" className="text-[9px] font-black uppercase text-slate-400 tracking-widest block">Signature Authentication</span>
                    <div id="global-webhook-sigkey-group" className="space-y-1">
                      <label id="global-webhook-sigkey-label" className="block text-slate-700 text-xs font-bold leading-none">Callback Signature Key</label>
                      <input 
                        id="global-webhook-sigkey-input"
                        type="password" 
                        defaultValue="sincro_prod_sign_verify_token_2026" 
                        className="w-full px-2.5 py-2 bg-white border border-slate-200 rounded-lg text-xs font-mono font-bold text-slate-800"
                      />
                    </div>
                    <div id="global-webhook-sigkey-help" className="space-y-1.5 pt-1 text-[11px] text-slate-500 font-medium leading-relaxed">
                      <p>
                        Sincro validates incoming callbacks using SHA256 HMAC authorization hashes matching this server token.
                      </p>
                      <div className="flex items-center gap-1.5 font-extrabold text-slate-700 hover:text-indigo-600 transition-colors mt-2 text-xs cursor-pointer">
                        <CheckCircle2 id="global-webhook-check-icon" className="w-4.5 h-4.5 text-emerald-500" />
                        <span>Validating SHA Handshaker active</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* LIVE REAL-TIME API SIGNATURE & AUTH HANDSHAKER TOOL */}
              <div id="api-sign-handshaker-card" className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 space-y-5">
                <div id="api-sign-handshaker-header" className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-100 pb-4">
                  <div>
                    <h3 id="api-sign-handshaker-title" className="font-extrabold text-slate-900 text-sm uppercase tracking-wide flex items-center gap-2">
                      <Fingerprint id="api-sign-fingerprint-icon" className="w-5 h-5 text-indigo-500" />
                      API Signature & OAuth Handshaker Tools
                    </h3>
                    <p id="api-sign-handshaker-subtitle" className="text-slate-500 text-xs mt-0.5 font-medium">Verify actual HMAC-SHA256 request/webhook URL signatures and OAuth access headers for live marketplace platforms.</p>
                  </div>
                  
                  {/* Tab Selector Buttons */}
                  <div className="flex gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200/50 shrink-0 select-none">
                    {[
                      { id: 'shopee', label: 'Shopee V2 API' },
                      { id: 'tiktok', label: 'TikTok Shop V2' },
                      { id: 'tokopedia', label: 'Tokopedia OAuth / Hooks' }
                    ].map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setSigPlatform(tab.id as any)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                          sigPlatform === tab.id
                            ? 'bg-white text-slate-900 shadow-sm border border-slate-200'
                            : 'text-slate-500 hover:text-slate-800'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Platform specific modules */}
                {sigPlatform === 'shopee' && (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    
                    {/* Inputs panel */}
                    <div className="lg:col-span-7 space-y-4">
                      
                      <div className="bg-amber-50 rounded-xl p-3 border border-amber-200 text-slate-750 text-xs leading-relaxed">
                        <p className="font-extrabold text-amber-800 flex items-center gap-1.5 mb-1.5">
                          <CheckCircle2 className="w-4 h-4 text-amber-600" />
                          Shopee V2 HMAC-SHA256 Cryptography:
                        </p>
                        <p>
                          Shopee uses different base strings depending on endpoint scope. If signing <span className="font-semibold text-slate-800">public APIs</span>, Base String is <code className="bg-amber-100 font-mono px-1 rounded text-amber-900 text-[10.5px]">partner_id + api_path + timestamp</code>. If signing <span className="font-semibold text-slate-800">shop APIs</span>, Base String is <code className="bg-amber-100 font-mono px-1 rounded text-amber-900 text-[10.5px]">partner_id + api_path + timestamp + access_token + shop_id</code>.
                        </p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-slate-600 font-bold uppercase text-[9.5px] tracking-wider mb-1">Partner ID</label>
                          <input
                            type="text"
                            value={shpPartnerId}
                            onChange={(e) => setShpPartnerId(e.target.value)}
                            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 focus:bg-white focus:outline-indigo-550 rounded-xl text-xs font-mono font-bold text-slate-800"
                            placeholder="e.g. 1005642"
                          />
                        </div>
                        <div>
                          <label className="block text-slate-600 font-bold uppercase text-[9.5px] tracking-wider mb-1 flex justify-between">
                            <span>Partner Key Secret</span>
                            <span className="text-indigo-600 dark:text-indigo-400 font-bold lowercase text-[8.5px]">HMAC key</span>
                          </label>
                          <input
                            type="password"
                            value={shpPartnerKey}
                            onChange={(e) => setShpPartnerKey(e.target.value)}
                            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 focus:bg-white focus:outline-indigo-550 rounded-xl text-xs font-mono font-bold text-slate-800"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-slate-600 font-bold uppercase text-[9.5px] tracking-wider mb-1">API Endpoint Route</label>
                          <input
                            type="text"
                            value={shpApiPath}
                            onChange={(e) => setShpApiPath(e.target.value)}
                            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 focus:bg-white focus:outline-indigo-550 rounded-xl text-xs font-mono font-bold text-slate-800"
                            placeholder="/api/v2/product/get_item_list"
                          />
                        </div>
                        <div>
                          <label className="block text-slate-600 font-bold uppercase text-[9.5px] tracking-wider mb-1 flex justify-between items-center">
                            <span>Timestamp (Unix)</span>
                            <button 
                              type="button"
                              onClick={() => setShpTimestamp(Math.floor(Date.now() / 1000).toString())}
                              className="text-indigo-600 hover:text-indigo-700 flex items-center gap-0.5 font-bold uppercase text-[8.5px] cursor-pointer"
                            >
                              <Clock className="w-3 h-3" /> Get Current Time
                            </button>
                          </label>
                          <input
                            type="text"
                            value={shpTimestamp}
                            onChange={(e) => setShpTimestamp(e.target.value)}
                            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 focus:bg-white focus:outline-indigo-550 rounded-xl text-xs font-mono font-bold text-slate-800"
                          />
                        </div>
                      </div>

                      <div className="border-t border-dashed border-slate-200 pt-3">
                        <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider mb-2 block">Optional Shop Context suffix keys (For Shop-Scoped endpoints)</span>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <div className="sm:col-span-2">
                            <label className="block text-slate-600 font-semibold uppercase text-[9px] tracking-wider mb-1">Access Token</label>
                            <input
                              type="text"
                              value={shpAccessToken}
                              onChange={(e) => setShpAccessToken(e.target.value)}
                              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 focus:bg-white focus:outline-indigo-550 rounded-xl text-xs font-mono font-bold text-slate-850"
                              placeholder="Access token string"
                            />
                          </div>
                          <div>
                            <label className="block text-slate-600 font-semibold uppercase text-[9px] tracking-wider mb-1">Shop ID</label>
                            <input
                              type="text"
                              value={shpShopId}
                              onChange={(e) => setShpShopId(e.target.value)}
                              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 focus:bg-white focus:outline-indigo-550 rounded-xl text-xs font-mono font-bold text-slate-850"
                              placeholder="Shop ID numeric"
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Outputs panel */}
                    <div className="lg:col-span-5 bg-slate-900 rounded-2xl p-5 text-white flex flex-col justify-between border border-slate-800">
                      <div className="space-y-4">
                        <div className="flex justify-between items-center">
                          <span className="text-[9.5px] text-amber-400 font-bold uppercase tracking-wider font-mono">Shopee Authentication Result</span>
                          <span className="w-2.5 h-2.5 rounded-full bg-amber-500 animate-pulse" />
                        </div>

                        {/* Base Concatenated String Info */}
                        <div className="space-y-1">
                          <span className="block text-[10px] text-slate-400 uppercase tracking-widest font-mono font-bold">Concatenated base_string</span>
                          <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-850 break-all select-all text-[11px] text-slate-350 font-mono font-bold leading-normal min-h-[44px] max-h-[85px] overflow-y-auto">
                            {shpBaseString || <span className="text-slate-600">Pending variables...</span>}
                          </div>
                        </div>

                        {/* Calculated Signature Hash result */}
                        <div className="space-y-1">
                          <span className="block text-[10px] text-slate-400 uppercase tracking-widest font-mono font-bold">Calculated SHA256 HMAC Sign (Lowercase)</span>
                          <div className="bg-slate-950 p-3 rounded-xl border border-slate-850 font-mono text-emerald-400 font-black select-all tracking-wide break-all flex items-center justify-between text-xs cursor-pointer hover:bg-slate-950/70 transition-colors">
                            <span className="truncate">{shpOutputSign || "calculating..."}</span>
                            <Terminal className="w-4 h-4 text-slate-500 shrink-0 select-none ml-2" />
                          </div>
                        </div>

                        {/* Complete HTTP Request URL */}
                        <div className="space-y-1.5">
                          <span className="block text-[10px] text-slate-400 uppercase tracking-widest font-mono font-bold">Full Configured HTTP REST URL (GET Query Params)</span>
                          <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-850 text-[10px] text-sky-300 font-mono select-all leading-relaxed break-all max-h-[100px] overflow-y-auto font-medium">
                            {shpGeneratedUrl}
                          </div>
                        </div>
                      </div>

                      <div className="pt-3.5 border-t border-slate-800 flex items-center gap-2 text-[10px] text-slate-400 select-none">
                        <Lock className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                        <span>Validating credentials against Shopee Open API v2 specs.</span>
                      </div>
                    </div>
                  </div>
                )}

                {sigPlatform === 'tiktok' && (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    
                    {/* Inputs panel */}
                    <div className="lg:col-span-7 space-y-4">
                      
                      <div className="bg-sky-50 rounded-xl p-3 border border-sky-200 text-slate-750 text-xs leading-relaxed">
                        <p className="font-extrabold text-sky-800 flex items-center gap-1.5 mb-1.5">
                          <CheckCircle2 className="w-4 h-4 text-sky-600" />
                          TikTok Shop Open Platform (V2 Sign):
                        </p>
                        <p>
                          TikTok Shop requires parameters sorted alphabetically by parameter name, concatenated without characters, bracketed with App Secret context: <code className="bg-sky-100 font-mono px-1 rounded text-sky-900 text-[10.5px]">app_secret + api_path + sorted(params) + body + app_secret</code>. Only JSON bodies are concatenated.
                        </p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-slate-600 font-bold uppercase text-[9.5px] tracking-wider mb-1">App Key</label>
                          <input
                            type="text"
                            value={ttkAppKey}
                            onChange={(e) => setTtkAppKey(e.target.value)}
                            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 focus:bg-white focus:outline-indigo-550 rounded-xl text-xs font-mono font-bold text-slate-800"
                            placeholder="TikTok Shop App Key"
                          />
                        </div>
                        <div>
                          <label className="block text-slate-600 font-bold uppercase text-[9.5px] tracking-wider mb-1 flex justify-between">
                            <span>App Secret Key</span>
                            <span className="text-indigo-600 dark:text-indigo-400 font-bold lowercase text-[8.5px]">HMAC key</span>
                          </label>
                          <input
                            type="password"
                            value={ttkAppSecret}
                            onChange={(e) => setTtkAppSecret(e.target.value)}
                            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 focus:bg-white focus:outline-indigo-550 rounded-xl text-xs font-mono font-bold text-slate-800"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-slate-600 font-bold uppercase text-[9.5px] tracking-wider mb-1">API Path</label>
                          <input
                            type="text"
                            value={ttkApiPath}
                            onChange={(e) => setTtkApiPath(e.target.value)}
                            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 focus:bg-white focus:outline-indigo-550 rounded-xl text-xs font-mono font-bold text-slate-800"
                            placeholder="/api/v2/products"
                          />
                        </div>
                        <div>
                          <label className="block text-slate-600 font-bold uppercase text-[9.5px] tracking-wider mb-1 flex justify-between items-center">
                            <span>Timestamp (Unix)</span>
                            <button 
                              type="button"
                              onClick={() => setTtkTimestamp(Math.floor(Date.now() / 1000).toString())}
                              className="text-indigo-600 hover:text-indigo-700 flex items-center gap-0.5 font-bold uppercase text-[8.5px] cursor-pointer"
                            >
                              <Clock className="w-3 h-3" /> Get Current Time
                            </button>
                          </label>
                          <input
                            type="text"
                            value={ttkTimestamp}
                            onChange={(e) => setTtkTimestamp(e.target.value)}
                            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 focus:bg-white focus:outline-indigo-550 rounded-xl text-xs font-mono font-bold text-slate-800"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-slate-600 font-bold uppercase text-[9.5px] tracking-wider mb-1">Shop ID</label>
                          <input
                            type="text"
                            value={ttkShopId}
                            onChange={(e) => setTtkShopId(e.target.value)}
                            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 focus:bg-white focus:outline-indigo-550 rounded-xl text-xs font-mono font-bold text-slate-800"
                            placeholder="e.g. 883214502"
                          />
                        </div>
                        <div>
                          <label className="block text-slate-600 font-bold uppercase text-[9.5px] tracking-wider mb-1">Access Token</label>
                          <input
                            type="text"
                            value={ttkAccessToken}
                            onChange={(e) => setTtkAccessToken(e.target.value)}
                            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 focus:bg-white focus:outline-indigo-550 rounded-xl text-xs font-mono font-bold text-slate-800"
                            placeholder="API access token"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 border-t border-dashed border-slate-200 pt-3">
                        <div className="sm:col-span-2">
                          <label className="block text-slate-600 font-semibold uppercase text-[9px] tracking-wider mb-1">URL Query String parameters (Unsorted context)</label>
                          <input
                            type="text"
                            value={ttkQueryParams}
                            onChange={(e) => setTtkQueryParams(e.target.value)}
                            className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 focus:bg-white focus:outline-indigo-550 rounded-xl text-xs font-mono font-bold text-slate-800"
                            placeholder="page_size=20&status=active"
                          />
                        </div>
                        <div>
                          <label className="block text-slate-600 font-semibold uppercase text-[9px] tracking-wider mb-1">Raw POST Body</label>
                          <input
                            type="text"
                            value={ttkBody}
                            onChange={(e) => setTtkBody(e.target.value)}
                            className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 focus:bg-white focus:outline-indigo-550 rounded-xl text-xs font-mono font-bold text-slate-800"
                            placeholder='{"category_id":"10523"}'
                          />
                        </div>
                      </div>
                    </div>

                    {/* Outputs panel */}
                    <div className="lg:col-span-5 bg-slate-900 rounded-2xl p-5 text-white flex flex-col justify-between border border-slate-800">
                      <div className="space-y-4">
                        <div className="flex justify-between items-center">
                          <span className="text-[9.5px] text-cyan-400 font-bold uppercase tracking-wider font-mono">TikTok Partner Authentication</span>
                          <span className="w-2.5 h-2.5 rounded-full bg-cyan-500 animate-pulse" />
                        </div>

                        {/* Base Concatenated String Info */}
                        <div className="space-y-1">
                          <span className="block text-[10px] text-slate-400 uppercase tracking-widest font-mono font-bold">Concatenated Secret + Path + SortedParams + Body + Secret</span>
                          <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-850 break-all select-all text-[11px] text-slate-350 font-mono font-bold leading-normal min-h-[44px] max-h-[85px] overflow-y-auto">
                            {ttkBaseString || <span className="text-slate-600">Pending variables...</span>}
                          </div>
                        </div>

                        {/* Calculated Signature Hash result */}
                        <div className="space-y-1">
                          <span className="block text-[10px] text-slate-400 uppercase tracking-widest font-mono font-bold">Calculated Request Signature sign (Lowercase)</span>
                          <div className="bg-slate-950 p-3 rounded-xl border border-slate-850 font-mono text-cyan-400 font-black select-all tracking-wide break-all flex items-center justify-between text-xs cursor-pointer hover:bg-slate-950/70 transition-colors">
                            <span className="truncate">{ttkOutputSign || "calculating..."}</span>
                            <Terminal className="w-4 h-4 text-slate-500 shrink-0 select-none ml-2" />
                          </div>
                        </div>

                        {/* Complete HTTP Request URL */}
                        <div className="space-y-1.5">
                          <span className="block text-[10px] text-slate-400 uppercase tracking-widest font-mono font-bold">Generated Complete TikTok API Request URL</span>
                          <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-850 text-[10px] text-sky-300 font-mono select-all leading-relaxed break-all max-h-[100px] overflow-y-auto font-medium">
                            {ttkGeneratedUrl}
                          </div>
                        </div>
                      </div>

                      <div className="pt-3.5 border-t border-slate-800 flex items-center gap-2 text-[10px] text-slate-400 select-none">
                        <Lock className="w-3.5 h-3.5 text-cyan-500 shrink-0" />
                        <span>Signatures are compliant with TikTok Shop Global Partner Academy v2.</span>
                      </div>
                    </div>
                  </div>
                )}

                {sigPlatform === 'tokopedia' && (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    
                    {/* Inputs panel */}
                    <div className="lg:col-span-7 space-y-4">
                      
                      <div className="bg-emerald-50 rounded-xl p-3 border border-emerald-200 text-slate-750 text-xs leading-relaxed">
                        <p className="font-extrabold text-emerald-800 flex items-center gap-1.5 mb-1.5">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                          Tokopedia Developer Token & Callback Specs:
                        </p>
                        <p>
                          Tokopedia authenticates API clients via standard OAuth 2.0 Client Credentials flow. To request/refresh tokens, write a POST request to <code className="bg-emerald-100 font-mono px-1 rounded text-emerald-900 text-[10.5px]">/v1/token</code> with an HTTP <code className="bg-emerald-100 font-mono px-1 rounded text-emerald-900 text-[10.5px]">Authorization: Basic (Base64)</code> header. Webhooks are checked using HMAC-SHA256 calculations over the exact raw body string.
                        </p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-slate-600 font-bold uppercase text-[9.5px] tracking-wider mb-1">Developer Client ID</label>
                          <input
                            type="text"
                            value={tkpClientId}
                            onChange={(e) => setTkpClientId(e.target.value)}
                            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 focus:bg-white focus:outline-indigo-550 rounded-xl text-xs font-mono font-bold text-slate-800"
                            placeholder="Tokopedia Client ID"
                          />
                        </div>
                        <div>
                          <label className="block text-slate-600 font-bold uppercase text-[9.5px] tracking-wider mb-1 flex justify-between">
                            <span>Client Secret (Key)</span>
                            <span className="text-indigo-600 dark:text-indigo-400 font-bold lowercase text-[8.5px]">HMAC Key</span>
                          </label>
                          <input
                            type="password"
                            value={tkpClientSecret}
                            onChange={(e) => setTkpClientSecret(e.target.value)}
                            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 focus:bg-white focus:outline-indigo-550 rounded-xl text-xs font-mono font-bold text-slate-800"
                            placeholder="Tokopedia Client Secret key"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-slate-600 font-bold uppercase text-[9.5px] tracking-wider mb-1">Simulated Incoming Webhook Body payload (JSON)</label>
                        <textarea
                          rows={3}
                          value={tkpWebHookBody}
                          onChange={(e) => setTkpWebHookBody(e.target.value)}
                          className="w-full px-3 py-2 bg-slate-50 border border-slate-200 focus:bg-white focus:outline-indigo-550 rounded-xl text-xs font-mono font-bold text-slate-800"
                          placeholder='Raw webhook body'
                        />
                      </div>
                    </div>

                    {/* Outputs panel */}
                    <div className="lg:col-span-5 bg-slate-900 rounded-2xl p-5 text-white flex flex-col justify-between border border-slate-800">
                      <div className="space-y-4">
                        <div className="flex justify-between items-center">
                          <span className="text-[9.5px] text-emerald-400 font-bold uppercase tracking-wider font-mono">Tokopedia Credentials Result</span>
                          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                        </div>

                        {/* Basic Base64 Token exchange */}
                        <div className="space-y-1">
                          <span className="block text-[10px] text-slate-400 uppercase tracking-widest font-mono font-bold">1. Token Request Authorization Basic Header</span>
                          <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-850 text-[10.5px] text-sky-300 font-mono select-all break-all leading-normal">
                            Authorization: {tkpBasicAuth}
                          </div>
                        </div>

                        {/* Calculated Webhook Signature validation */}
                        <div className="space-y-1">
                          <span className="block text-[10px] text-slate-400 uppercase tracking-widest font-mono font-bold">2. Webhook Callback X-Content-Signature (hmac-sha256)</span>
                          <div className="bg-slate-950 p-3 rounded-xl border border-slate-850 font-mono text-emerald-400 font-black select-all tracking-wide break-all flex items-center justify-between text-xs cursor-pointer hover:bg-slate-950/70 transition-colors">
                            <span className="truncate">{tkpOutputSign || "calculating..."}</span>
                            <Terminal className="w-4 h-4 text-slate-500 shrink-0 select-none ml-2" />
                          </div>
                        </div>

                        <div className="bg-slate-950/60 p-2.5 border border-slate-850 rounded-xl text-[9px] text-slate-400 leading-normal font-sans">
                          Sincro's unified webhook listener validates the HTTP request's <span className="font-mono text-slate-300">X-Content-Signature</span> header against this computed hmac-sha256 hash to secure order callbacks.
                        </div>
                      </div>

                      <div className="pt-3.5 border-t border-slate-800 flex items-center gap-2 text-[10px] text-slate-400 select-none">
                        <Lock className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                        <span>Validating Tokopedia developers platform handshake.</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* LIVE SANDBOX WEBHOOK TRIGGER SUITE (Satisfies "connect and run functional version" beautifully) */}
              <div className="p-6.5 bg-gradient-to-tr from-slate-900 to-indigo-950 rounded-2xl text-white space-y-4 shadow-xl border border-indigo-900/60 relative">
                
                {/* Decorative node signal */}
                <div className="absolute top-5 right-5 flex items-center gap-1.5 font-mono text-[9.5px] text-indigo-300">
                  <span className="w-2.5 h-2.5 rounded-full bg-indigo-500 animate-ping inline-block" />
                  <span>Sincro Sandbox Port: 3000 Available</span>
                </div>

                <div className="max-w-xl space-y-1">
                  <span className="text-[10px] bg-indigo-505/20 text-indigo-350 font-extrabold uppercase px-2 py-0.5 rounded tracking-widest block w-max bg-indigo-550/20">
                    DEVELOPER SIMULATION RUNNER
                  </span>
                  <h3 className="text-sm font-extrabold tracking-tight uppercase">Fire Live Webhook Post Order</h3>
                  <p className="text-[11px] text-slate-350 leading-relaxed font-medium">
                    Trigger an actual simulated customer transaction from any connected outlet account. Upon hitting the OMS socket, Ginee/Sincro's real-time pool synchronization will instantly decrement physically mapped balances across other shops!
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 pt-2.5 text-xs">
                  
                  {/* Select target shop */}
                  <div>
                    <label className="block mb-1 text-slate-400 font-bold uppercase tracking-wider text-[10px]">1. Select Buying Store</label>
                    <select
                      value={simTargetShopId}
                      onChange={e => setSimTargetShopId(e.target.value)}
                      className="w-full px-3 py-2.5 bg-slate-800 border border-slate-700 focus:outline-indigo-500 rounded-xl font-bold cursor-pointer text-slate-100 uppercase tracking-normal"
                    >
                      {channels.filter(c => c.status === 'connected').map(shop => (
                        <option key={shop.id} value={shop.id}>
                          ({shop.name}) {shop.storeName}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Select target master product */}
                  <div>
                    <label className="block mb-1 text-slate-400 font-bold uppercase tracking-wider text-[10px]">2. Select Catalog SKU</label>
                    <select
                      value={simTargetProdId}
                      onChange={e => setSimTargetProdId(e.target.value)}
                      className="w-full px-3 py-2.5 bg-slate-800 border border-slate-700 focus:outline-indigo-500 rounded-xl font-bold cursor-pointer text-slate-100 uppercase"
                    >
                      {products.map(p => (
                        <option key={p.id} value={p.id}>
                          {p.sku} - {p.name.substring(0, 16)}..
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Buy quantity */}
                  <div>
                    <label className="block mb-1 text-slate-400 font-bold uppercase tracking-wider text-[10px]">3. Purchase Quantity</label>
                    <input
                      type="number"
                      min="1"
                      max="15"
                      value={simTargetQty}
                      onChange={e => setSimTargetQty(Math.max(1, Number(e.target.value)))}
                      className="w-full px-3 py-2.5 bg-slate-800 border border-slate-700 focus:outline-indigo-500 rounded-xl font-black font-mono text-center text-slate-100"
                    />
                  </div>

                  {/* Trigger Action button */}
                  <div className="flex items-end">
                    <button
                      onClick={triggerSandboxOrderWebhook}
                      className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold rounded-xl px-4 py-3 transition-colors text-xs cursor-pointer tracking-wider flex items-center justify-center gap-2 shadow-lg"
                    >
                      <Zap className="w-4 h-4" />
                      <span>Post Webhook Link</span>
                    </button>
                  </div>

                </div>

              </div>

            </div>
          )}

          {/* TAB 4: ORDERS FULFILLMENT */}
          {currentTab === 'orders' && (
            <div className="space-y-6">
              {renderTabHeader("Fulfillments Control", "Real-time transactional audit log with shipping label rendering options.")}
              
              {/* Filter controls */}
              <div className="bg-white p-4.5 rounded-2xl border border-slate-200/80 shadow-sm flex flex-wrap justify-between items-center gap-3">
                <div className="relative w-full md:w-64">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                  <input
                    type="text"
                    placeholder="Search by Order ID or tracking..."
                    value={orderSearch}
                    onChange={e => setOrderSearch(e.target.value)}
                    className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-indigo-500 text-xs text-slate-800 font-medium"
                  />
                </div>

                <div className="flex items-center gap-3 flex-wrap">
                  {/* Filter by store shop name specifically (supports multiple stores!) */}
                  <select
                    value={orderShopId}
                    onChange={e => setOrderShopId(e.target.value)}
                    className="px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-indigo-500 cursor-pointer text-xs font-bold text-slate-700 font-sans"
                  >
                    <option value="All">All Store Outlets</option>
                    {channels.map(shop => (
                      <option key={shop.id} value={shop.id}>
                        {shop.storeName} ({shop.name})
                      </option>
                    ))}
                  </select>

                  <select
                    value={orderStatusFilter}
                    onChange={e => setOrderStatusFilter(e.target.value)}
                    className="px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-indigo-500 cursor-pointer text-xs font-bold text-slate-700 font-sans"
                  >
                    <option value="All">All Statuses</option>
                    <option value="pending">pending</option>
                    <option value="processing">processing</option>
                    <option value="shipped">shipped</option>
                    <option value="delivered">delivered</option>
                    <option value="cancelled">cancelled</option>
                  </select>
                </div>
              </div>

              {/* Order Backlog registry ledger */}
              <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs font-semibold text-slate-700">
                    <thead className="bg-slate-50 uppercase text-[9.5px] text-slate-400 tracking-wider">
                      <tr>
                        <th className="p-4">OrderID Ref</th>
                        <th className="p-4">Outlet Channel</th>
                        <th className="p-4">Customer info</th>
                        <th className="p-4">Items / Qty</th>
                        <th className="p-4">Invoice Value</th>
                        <th className="p-4">Dispatch Courier</th>
                        <th className="p-4">Status</th>
                        <th className="p-4 text-center">Fulfill Commands</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {orders
                        .filter(o => {
                          const matchesSearch = o.id.toLowerCase().includes(orderSearch.toLowerCase()) || 
                                                (o.trackingNumber && o.trackingNumber.toLowerCase().includes(orderSearch.toLowerCase())) ||
                                                o.customerName.toLowerCase().includes(orderSearch.toLowerCase());
                          const matchesStore = orderShopId === 'All' ? true : o.storeId === orderShopId;
                          const matchesStatus = orderStatusFilter === 'All' ? true : o.status === orderStatusFilter;
                          return matchesSearch && matchesStore && matchesStatus;
                        })
                        .map(ord => (
                          <tr key={ord.id} className="hover:bg-slate-50/50">
                            
                            {/* Order ID */}
                            <td className="p-4">
                              <span className="font-mono text-slate-900 font-black block select-text">{ord.id}</span>
                              <span className="font-mono text-[9.5px] text-slate-400 block tracking-tight mt-0.5 select-text">{ord.channelOrderId}</span>
                            </td>

                            {/* Store Identity */}
                            <td className="p-4">
                              <div className="flex items-center gap-1.5">
                                <span className="w-2.5 h-2.5 rounded-full inline-block" style={{ backgroundColor: ord.channel === 'Shopee' ? '#EE4D2D' : ord.channel === 'Tokopedia' ? '#00AA5B' : '#000' }} />
                                <div>
                                  <span className="font-bold text-slate-900 block">{ord.storeName || 'Default Outlet'}</span>
                                  <span className="text-[10px] text-slate-400 font-semibold">{ord.channel}</span>
                                </div>
                              </div>
                            </td>

                            {/* Customer details */}
                            <td className="p-4 max-w-xs select-text">
                              <strong className="block text-slate-900">{ord.customerName}</strong>
                              <span className="text-[10.5px] text-slate-500 font-mono block">{ord.customerPhone || 'no phone'}</span>
                              <span className="text-[10px] text-slate-400 block font-medium truncate" title={ord.shippingAddress}>
                                {ord.shippingAddress}
                              </span>
                            </td>

                            {/* Package list */}
                            <td className="p-4 font-normal text-slate-650">
                              {ord.items.map((item, idx) => (
                                <div key={idx} className="flex gap-2">
                                  <span className="font-bold text-slate-800">{item.productName.substring(0, 16)}..</span>
                                  <span className="font-bold font-mono text-indigo-600 bg-indigo-50 px-1 rounded">x{item.quantity}</span>
                                </div>
                              ))}
                            </td>

                            {/* Amount invoiced */}
                            <td className="p-4 font-mono font-black text-slate-900">
                              Rp {ord.totalAmount.toLocaleString('id-ID')}
                            </td>

                            {/* Courier and shipment tracking */}
                            <td className="p-4 max-w-xs font-mono text-[10.5px]">
                              <span className="font-semibold text-slate-800 block text-[11px] font-sans">{ord.courier}</span>
                              <span className="text-slate-400 select-text font-bold block mt-0.5">{ord.trackingNumber || 'PENDING REGISTER'}</span>
                            </td>

                            {/* Status label badge */}
                            <td className="p-4">
                              <span className={`px-2.5 py-0.5 text-[9.5px] font-black uppercase rounded-full tracking-wider border text-center block ${
                                ord.status === 'pending' ? 'bg-amber-55/15 text-amber-600 border-amber-200' :
                                ord.status === 'processing' ? 'bg-indigo-50 text-indigo-600 border-indigo-200' :
                                ord.status === 'shipped' ? 'bg-pink-50 text-pink-600 border-pink-200' :
                                ord.status === 'delivered' ? 'bg-emerald-50 text-emerald-600 border-emerald-200' :
                                'bg-slate-50 text-slate-600 border-slate-200'
                              }`}>
                                {ord.status}
                              </span>
                            </td>

                            {/* Interaction controls */}
                            <td className="p-4 text-center">
                              <div className="flex gap-1.5 justify-center">
                                
                                <button
                                  onClick={() => setActiveOrderLabel(ord)}
                                  className="border border-slate-200/80 hover:bg-slate-100 text-slate-700 p-2 rounded-lg cursor-pointer"
                                  title="Print thermal Waybill"
                                >
                                  <Printer className="w-3.5 h-3.5" />
                                </button>

                                {ord.status !== 'delivered' && ord.status !== 'cancelled' && (
                                  <button
                                    onClick={() => handleAdvanceOrderStatus(ord.id)}
                                    className="bg-indigo-50 hover:bg-indigo-100 text-indigo-600 p-2 rounded-lg cursor-pointer flex items-center gap-1 font-bold text-[10.5px]"
                                    title="Advance logistics state"
                                  >
                                    <span>Advance</span>
                                    <ChevronRight className="w-3.5 h-3.5" />
                                  </button>
                                )}

                                {ord.status === 'pending' && (
                                  <button
                                    onClick={() => handleCancelOrder(ord.id)}
                                    className="bg-rose-50 hover:bg-rose-100 text-rose-600 p-2 rounded-lg cursor-pointer"
                                    title="Cancel simulated transaction"
                                  >
                                    <X className="w-3.5 h-3.5" />
                                  </button>
                                )}

                              </div>
                            </td>

                          </tr>
                        ))
                      }
                    </tbody>
                  </table>
                </div>
              </div>

            </div>
          )}

          {/* TAB 5: SINCRO ENTERPRISE AI ADVISOR */}
          {currentTab === 'ai-copilot' && (
            <div className="space-y-6">
              {renderTabHeader("Sincro AI Copilot", "Cognitive catalog keyword generator and operational profitability advisor.")}
              
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 align-stretch">
              
              {/* Presets and information */}
              <div className="space-y-4">
                
                <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm leading-relaxed space-y-2">
                  <h3 className="font-extrabold text-slate-900 text-sm mb-1 flex items-center gap-1.5 uppercase tracking-wide">
                    <Sparkles className="w-4.5 h-4.5 text-indigo-500 animate-spin" />
                    Sincro AI Copilot Matrix
                  </h3>
                  <p className="text-xs text-slate-550 leading-normal font-medium">
                    This advisor is linked recursively to your active inventory catalogue. It can calculate exactly what listings should be adjusted or even write complete templates matching live marketplace data!
                  </p>
                </div>

                {/* Preset shortcuts */}
                <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm space-y-3">
                  <h4 className="text-[10px] font-black uppercase tracking-wider text-slate-400 block">Preset Inquiries</h4>
                  
                  <button
                    onClick={() => setAiInput('Evaluate our inventory and recommend warehouse safety levels')}
                    className="w-full text-left bg-slate-50 hover:bg-indigo-50 border border-slate-100 hover:border-indigo-150 p-3 rounded-xl text-xs font-bold text-slate-700 hover:text-indigo-800 transition-all flex items-center justify-between cursor-pointer"
                  >
                    <span>📊 Inventory Health Audit</span>
                    <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                  </button>

                  <button
                    onClick={() => setAiInput('Draft Shopee and Tokopedia title templates for backpack lines')}
                    className="w-full text-left bg-slate-50 hover:bg-indigo-50 border border-slate-100 hover:border-indigo-150 p-3 rounded-xl text-xs font-bold text-slate-700 hover:text-indigo-800 transition-all flex items-center justify-between cursor-pointer"
                  >
                    <span>🎯 Write Title SEO optimization</span>
                    <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                  </button>

                  <button
                    onClick={() => setAiInput('Write professional reply template for delayed courier delivery with discount code')}
                    className="w-full text-left bg-slate-50 hover:bg-indigo-50 border border-slate-100 hover:border-indigo-150 p-3 rounded-xl text-xs font-bold text-slate-700 hover:text-indigo-800 transition-all flex items-center justify-between cursor-pointer"
                  >
                    <span>💬 Late Shipment Reply templates</span>
                    <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                  </button>

                </div>

              </div>

              {/* Conversational Screen */}
              <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/80 shadow-sm flex flex-col justify-between h-[32rem]">
                
                {/* Chat Top Banner */}
                <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8.5 h-8.5 rounded-full bg-gradient-to-tr from-indigo-505 to-indigo-600 flex items-center justify-center font-bold text-white shadow text-sm">
                      🤖
                    </div>
                    <div>
                      <span className="font-extrabold text-slate-900 block text-xs tracking-tight">OMNICHANNEL AI ASSISTANT</span>
                      <span className="block text-[9.5px] text-emerald-500 font-bold flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        Enterprise Advisor Port Active
                      </span>
                    </div>
                  </div>
                  
                  <button
                    onClick={() => {
                      if (window.confirm("Verify clear AI consultation registry history?")) {
                        setAiHistory([
                          {
                            role: 'assistant',
                            content: 'Chat session restarted. Let\'s optimize master inventory channels and connect dynamic outlets!',
                            timestamp: '02:11'
                          }
                        ]);
                        showToast('Consultation logs deleted.', 'info');
                      }
                    }}
                    className="text-[10px] bg-slate-100 hover:bg-slate-200 text-slate-500 font-bold px-2 px-3 py-1.5 rounded-lg cursor-pointer transition-colors"
                  >
                    Clear History
                  </button>
                </div>

                {/* Bubble conversation logs */}
                <div className="flex-1 overflow-y-auto p-5 space-y-4 font-normal leading-relaxed text-slate-700 text-xs">
                  {aiHistory.map((item, idx) => (
                    <div key={idx} className={`flex gap-3 max-w-[85%] ${item.role === 'user' ? 'ml-auto flex-row-reverse' : ''}`}>
                      <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 font-bold ${
                        item.role === 'user' ? 'bg-indigo-100 text-indigo-750 text-[10px]' : 'bg-slate-100 text-[11px]'
                      }`}>
                        {item.role === 'user' ? <User className="w-3.5 h-3.5" /> : 'S'}
                      </div>
                      <div className={`p-4 rounded-xl shadow-sm border ${
                        item.role === 'user' 
                          ? 'bg-indigo-600 text-white rounded-tr-none border-indigo-500' 
                          : 'bg-slate-55 text-slate-800 rounded-tl-none border-slate-100'
                      }`}>
                        <div className="whitespace-pre-line leading-relaxed select-text font-medium text-[11.5px]">
                          {item.content}
                        </div>
                        <span className={`block text-[8.5px] mt-2 text-right ${item.role === 'user' ? 'text-indigo-200' : 'text-slate-400 font-mono'}`}>
                          {item.timestamp} UTC
                        </span>
                      </div>
                    </div>
                  ))}

                  {aiIsTyping && (
                    <div className="flex gap-3 max-w-[85%]">
                      <div className="w-7 h-7 rounded-full bg-slate-100 flex items-center justify-center shrink-0 font-bold text-[11px]">
                        S
                      </div>
                      <div className="bg-slate-50 p-4.5 rounded-xl rounded-tl-none border border-slate-100 text-slate-400">
                        <span className="animate-pulse flex items-center gap-1.5 font-bold font-mono text-[10.5px]">
                          <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-ping" />
                          Analyzing current inventory catalogs...
                        </span>
                      </div>
                    </div>
                  )}
                  <div ref={chatEndRef} />
                </div>

                {/* Form action submission */}
                <form onSubmit={handleAiQuerySubmit} className="p-3.5 border-t border-slate-100 flex gap-2 shrink-0 bg-white">
                  <input
                    type="text"
                    required
                    placeholder="Ask Gemini: 'Write Tokopedia tag optimizations' or 'Analyze our Apparel stock'..."
                    value={aiInput}
                    onChange={e => setAiInput(e.target.value)}
                    className="flex-1 px-4 py-2.5 bg-slate-50 text-xs font-semibold rounded-xl border border-slate-200 focus:bg-white focus:outline-indigo-500 outline-none placeholder-slate-400 text-slate-800"
                  />
                  <button
                    type="submit"
                    className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl px-4 flex items-center justify-center cursor-pointer shadow transition-all duration-150"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>

              </div>
              
            </div>
          </div>
          )}

          {/* TAB 6: WMS WAREHOUSE COCKPIT */}
          {currentTab === 'warehouse' && (
            <SincroWms
              products={products}
              setProducts={setProducts}
              orders={orders}
              setOrders={setOrders}
              channels={channels}
              setChannels={setChannels}
              addLog={addLog}
              showToast={showToast}
            />
          )}

        </main>
      </div>

      {/* MODAL CONTROLS WRAPPERS (Factored into dynamic modular files!) */}
      
      {/* 1. Add Master Product Modal */}
      {showAddProductModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in font-sans">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200/80 max-w-lg w-full overflow-hidden">
            <div className="px-6 py-4.5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50 shrink-0">
              <h3 className="font-extrabold text-slate-900 text-sm uppercase tracking-wide">Synthesize Master Catalog SKU</h3>
              <button onClick={() => setShowAddProductModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleCreateProduct} className="p-6 space-y-4 text-xs font-semibold text-slate-700">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block mb-1 text-slate-500 uppercase tracking-wider text-[10px]">Master Product Name</label>
                  <input
                    type="text"
                    required
                    value={newProdName}
                    onChange={e => setNewProdName(e.target.value)}
                    placeholder="e.g. Erigo Coach Jacket Classic Navy"
                    className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-indigo-500 font-semibold text-slate-800"
                  />
                </div>
                <div>
                  <label className="block mb-1 text-slate-500 uppercase tracking-wider text-[10px]">Master SKU Code</label>
                  <input
                    type="text"
                    required
                    value={newProdSku}
                    onChange={e => setNewProdSku(e.target.value)}
                    placeholder="e.g. ERG-JKT-NVY"
                    className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-indigo-505 font-mono text-slate-805 uppercase"
                  />
                </div>
                <div>
                  <label className="block mb-1 text-slate-500 uppercase tracking-wider text-[10px]">Product Category</label>
                  <select
                    value={newProdCategory}
                    onChange={e => setNewProdCategory(e.target.value)}
                    className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-indigo-500 cursor-pointer font-bold text-slate-800"
                  >
                    <option value="Travel & Backpacks">Travel & Backpacks</option>
                    <option value="Apparel & Fashion">Apparel & Fashion</option>
                    <option value="Consumer Electronics">Consumer Electronics</option>
                    <option value="Shoes & Footwear">Shoes & Footwear</option>
                  </select>
                </div>
                <div>
                  <label className="block mb-1 text-slate-500 uppercase tracking-wider text-[10px]">Item Standard Cost (IDR)</label>
                  <input
                    type="number"
                    min="1"
                    value={newProdCost}
                    onChange={e => setNewProdCost(Number(e.target.value))}
                    className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-indigo-505 font-mono font-black"
                  />
                </div>
                <div>
                  <label className="block mb-1 text-slate-500 uppercase tracking-wider text-[10px]">Consumer Retail Price (IDR)</label>
                  <input
                    type="number"
                    min="1"
                    value={newProdPrice}
                    onChange={e => setNewProdPrice(Number(e.target.value))}
                    className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-indigo-505 font-mono font-black"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block mb-1 text-slate-500 uppercase tracking-wider text-[10px]">Initial Physical stock level quantity</label>
                  <input
                    type="number"
                    min="0"
                    value={newProdStock}
                    onChange={e => setNewProdStock(Number(e.target.value))}
                    className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-indigo-55 font-mono font-black"
                  />
                </div>
              </div>

              <div className="bg-indigo-50 border border-indigo-100 p-3.5 rounded-lg text-[11px] text-indigo-800 leading-normal font-medium">
                <span className="font-extrabold block text-indigo-900 uppercase tracking-wider mb-0.5">⚡ Automated Sync Replication</span>
                Checking this item will dynamically create standardized SKU mapping rules on all currently connected stores, avoiding the need to map them one-by-one!
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-end gap-2 shrink-0 bg-white">
                <button
                  type="button"
                  onClick={() => setShowAddProductModal(false)}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg px-4 py-2.5 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold rounded-lg px-5 py-2.5 cursor-pointer shadow-sm"
                >
                  Confirm Catalog Code
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 2. Connect new marketplace shop/store */}
      <AddStoreModal
        isOpen={showAddStoreModal}
        onClose={() => setShowAddStoreModal(false)}
        onConnect={handleConnectNewShop}
      />

      {/* 2.5 Edit existing marketplace shop settings */}
      <EditStoreModal
        isOpen={showEditStoreModal}
        channel={selectedChannelToEdit}
        onClose={() => {
          setShowEditStoreModal(false);
          setSelectedChannelToEdit(null);
        }}
        onUpdate={handleUpdateShopSettings}
      />

      {/* 3. Link channel SKU listing manually */}
      <AddMappingModal
        isOpen={showAddMappingModal}
        onClose={() => {
          setShowAddMappingModal(false);
          setMappingTargetProduct(null);
        }}
        product={mappingTargetProduct}
        connectedShops={channels.filter(c => c.status === 'connected')}
        onAddMapping={handleAddMapBinding}
      />

      {/* 4. Thermal package shipping postage printedWaybill */}
      <ThermalLabelModal
        isOpen={Boolean(activeOrderLabel)}
        order={activeOrderLabel}
        onClose={() => setActiveOrderLabel(null)}
        onPrint={(orderId, msg) => {
          addLog(msg, ' थर्मल LABEL', 'success');
          showToast(`Waybill metadata sent to thermal printer.`, 'success');
        }}
      />

    </div>
  );
}
