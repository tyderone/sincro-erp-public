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
  ArrowUpRight
} from 'lucide-react';
import { MasterProduct, MarketplaceChannel, Order, NotificationLog, DashboardStats } from './types';
import { INITIAL_CHANNELS, INITIAL_PRODUCTS, INITIAL_ORDERS, INITIAL_LOGS } from './data/seedData';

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

  const [currentTab, setCurrentTab] = useState<'dashboard' | 'products' | 'channels' | 'orders' | 'ai-copilot'>('dashboard');

  // --- Search & Filters State ---
  const [productSearch, setProductSearch] = useState('');
  const [productCategory, setProductCategory] = useState('All');
  const [orderSearch, setOrderSearch] = useState('');
  const [orderChannel, setOrderChannel] = useState('All');
  const [orderStatusFilter, setOrderStatusFilter] = useState('All');

  // --- Animation & UX States ---
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncProgress, setSyncProgress] = useState(0);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'info' | 'warn'; id: number } | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<MasterProduct | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [activeOrderLabel, setActiveOrderLabel] = useState<Order | null>(null);

  // --- Add Product Form State ---
  const [newProdName, setNewProdName] = useState('');
  const [newProdSku, setNewProdSku] = useState('');
  const [newProdCategory, setNewProdCategory] = useState('Apparel & Fashion');
  const [newProdCost, setNewProdCost] = useState(0);
  const [newProdPrice, setNewProdPrice] = useState(0);
  const [newProdStock, setNewProdStock] = useState(100);

  // --- AI Co-pilot State ---
  const [aiHistory, setAiHistory] = useState<{ role: 'user' | 'assistant'; content: string; timestamp: string }[]>([
    {
      role: 'assistant',
      content: 'Hello! I am Sincro AI Co-pilot. I can help write high-converting product titles initialized for Shopee, map your omnichannel items, write responses for customer refunds, or generate marketplace stock health logs. What can I do for you today?',
      timestamp: '02:10'
    }
  ]);
  const [aiInput, setAiInput] = useState('');
  const [aiIsTyping, setAiIsTyping] = useState(false);
  
  // Ref for auto-scrolling log terminal
  const logTerminalRef = useRef<HTMLDivElement>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Save states to localStorage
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
    if (logTerminalRef.current) {
      logTerminalRef.current.scrollTop = logTerminalRef.current.scrollHeight;
    }
  }, [logs]);

  // Toast Auto-dismiss
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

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

  // Trigger temporary Toast
  const showToast = (message: string, type: 'success' | 'info' | 'warn' = 'success') => {
    setToast({ message, type, id: Date.now() });
  };

  // --- Dynamic Dashboard Stat Calculations ---
  const stats: DashboardStats = {
    totalSales: orders
      .filter(o => o.status !== 'cancelled')
      .reduce((sum, o) => sum + o.totalAmount, 0),
    salesGrowth: 8.4,
    totalOrders: orders.filter(o => o.status !== 'cancelled').length,
    ordersGrowth: 12.1,
    averageOrderValue: orders.filter(o => o.status !== 'cancelled').length > 0
      ? Math.round(
          orders.filter(o => o.status !== 'cancelled').reduce((sum, o) => sum + o.totalAmount, 0) /
            orders.filter(o => o.status !== 'cancelled').length
        )
      : 0,
    aovGrowth: -2.3,
    outOfStockAlerts: products.filter(p => p.masterStock < 10).length
  };

  // --- API Sync Simulation ---
  const triggerManualSync = () => {
    if (isSyncing) return;
    setIsSyncing(true);
    setSyncProgress(10);
    addLog('Starting full omnichannel diagnostic and index replication...', 'SYSTEM', 'info');

    const interval = setInterval(() => {
      setSyncProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsSyncing(false);
          
          // Set Lazada to active occasionally to simulate connection
          setChannels(prevChannels =>
            prevChannels.map(c => (c.name === 'Lazada' && c.status === 'disconnected' ? { ...c, status: 'connected' as const } : c))
          );
          
          addLog('Master Inventory matrix matched across all marketplaces.', 'Sincro Engine', 'success');
          // Mock inventory mapped sync
          setProducts(prevProds =>
            prevProds.map(p => ({
              ...p,
              mappings: p.mappings.map(m => ({ ...m, status: 'synced' }))
            }))
          );
          showToast('Sincro complete sync successfully pushed to 3 connected channels.', 'success');
          return 100;
        }
        
        // Dynamic logs during progress
        const logTriggers = [
          { value: 30, msg: 'Connecting endpoints & authenticating token signatures...', src: 'API Gateway' },
          { value: 50, msg: 'Comparing master stock differentials with Tokopedia API...', src: 'Tokopedia Sync' },
          { value: 70, msg: 'Pushed inventory adjustment arrays to Shopee Open Platform...', src: 'Shopee Sync' },
          { value: 90, msg: 'Checking webhook backlog and order updates for TikTok Shop...', src: 'TikTok Dev' }
        ];
        
        const trigger = logTriggers.find(t => t.value === prev + 10);
        if (trigger) {
          addLog(trigger.msg, trigger.src, 'info');
        }
        return prev + 10;
      });
    }, 300);
  };

  // --- Dynamic Customer Order Simulator (Ginee's core ERP sync USP demo) ---
  const simulateCustomerOrder = (targetChannel?: 'Shopee' | 'Tokopedia' | 'TikTok Shop') => {
    const connectedChannels = channels.filter(c => c.status === 'connected');
    if (connectedChannels.length === 0) {
      showToast('Please connect at least one marketplace store channel is sandbox.', 'warn');
      addLog('Cannot simulate order: No marketplace channels are connected.', 'SYSTEM', 'error');
      return;
    }

    const matchedChannel = targetChannel || (connectedChannels[Math.floor(Math.random() * connectedChannels.length)].name as 'Shopee' | 'Tokopedia' | 'TikTok Shop');
    
    // Choose a random product with stock
    const activeProducts = products.filter(p => p.masterStock > 3);
    if (activeProducts.length === 0) {
      showToast('Master catalog has zero products with stock to sell.', 'warn');
      return;
    }
    const randProd = activeProducts[Math.floor(Math.random() * activeProducts.length)];
    const buyQty = Math.floor(Math.random() * 2) + 1; // 1-2 units

    // Prepare simulated channel details
    const orderId = `ORD-${Math.floor(10000 + Math.random() * 90000)}`;
    const channelIdPrefix = matchedChannel === 'Shopee' ? 'SHP' : matchedChannel === 'Tokopedia' ? 'TKP' : 'TTS';
    const channelOrderId = `${channelIdPrefix}-${Math.floor(100000000 + Math.random() * 900000000)}-X`;
    
    const customers = [
      { name: 'Bimo Yudhistira', phone: '+62 812-7749-3012', addr: 'Apartemen Kebagusan City Tower A Lt. 15, Jl. Baung Raya, Kebagusan, Pasar Minggu, Jakarta Selatan 12520' },
      { name: 'Amalia Siregar', phone: '+62 819-3382-9901', addr: 'Kavling Harmoni Lestari No. C27, Kel. Sekip Jaya, Kec. Kemuning, Palembang, Sumatera Selatan 30114' },
      { name: 'Rendra Wijaya', phone: '+62 851-9920-8392', addr: 'Perumahan Bukit Sari Residence Blok G/11, Padangsari, Banyumanik, Semarang, Jawa Tengah 50267' },
      { name: 'Jessica Han', phone: '+62 813-2041-5582', addr: 'Pantai Indah Kapuk Street, Cluster Lotus Block E4 No. 1, Kapuk Muara, Penjaringan, Jakarta Utara 14460' }
    ];
    const chosenCust = customers[Math.floor(Math.random() * customers.length)];
    const couriers = {
      Shopee: ['J&T Express Premium', 'Shopee Express Instant', 'JNE Reguler'],
      Tokopedia: ['SiCepat Halu', 'Anteraja Reguler', 'GoTo SameDay'],
      'TikTok Shop': ['J&T Cargo', 'TikTok Express Standard', 'Ninja Xpress']
    }[matchedChannel];
    const courier = couriers[Math.floor(Math.random() * couriers.length)];

    const calculatedTotal = randProd.sellingPrice * buyQty;

    // Create New Order
    const newOrder: Order = {
      id: orderId,
      channelOrderId,
      channel: matchedChannel,
      customerName: chosenCust.name,
      customerEmail: `${chosenCust.name.toLowerCase().replace(' ', '.')}@local-sandbox.id`,
      customerPhone: chosenCust.phone,
      shippingAddress: chosenCust.addr,
      courier,
      items: [
        {
          sku: randProd.sku,
          productName: randProd.name,
          quantity: buyQty,
          price: randProd.sellingPrice
        }
      ],
      totalAmount: calculatedTotal,
      status: 'pending',
      createdAt: new Date().toISOString(),
      syncedAt: new Date().toISOString()
    };

    // --- Dynamic Stock Balances Update (Omnichannel Core Math) ---
    // Update products to decrement master stock & rebuild mapped channels
    setProducts(prevProducts =>
      prevProducts.map(p => {
        if (p.id === randProd.id) {
          const newMasterStock = p.masterStock - buyQty;
          // Calculate even distribution across other connected channels
          const mappedChannelsCount = p.mappings.length;
          
          // Re-allocate stock levels safely to avoid Tokopedia overselling
          const updatedMappings = p.mappings.map(m => {
            const channelDeduction = Math.min(m.channelStock, buyQty);
            // Simulating real-time channel feedback
            return {
              ...m,
              channelStock: Math.max(0, m.channelStock - Math.round(buyQty / mappedChannelsCount)),
              status: 'synced' as const
            };
          });

          return {
            ...p,
            masterStock: Math.max(0, newMasterStock),
            allocatedStock: p.allocatedStock + buyQty,
            mappings: updatedMappings
          };
        }
        return p;
      })
    );

    // Update channels volume statistics
    setChannels(prev =>
      prev.map(c => (c.name === matchedChannel ? { ...c, orderCount: c.orderCount + 1 } : c))
    );

    // Insert order
    setOrders(prev => [newOrder, ...prev]);

    // Logs
    addLog(`🚨 New Customer Order [${orderId}] received on ${matchedChannel}! Customer: ${chosenCust.name}`, matchedChannel, 'info');
    addLog(`Stock Allocated: deducted ${buyQty} unit(s) of [${randProd.sku}]. Master Stock: ${randProd.masterStock - buyQty}`, 'Allocation Agent', 'success');
    addLog(`Propagating updated stock balance (${randProd.masterStock - buyQty}) automatically to remaining stores...`, 'Sincro OMS', 'info');

    showToast(`Order [${orderId}] simulated on ${matchedChannel}! Inventory automatically synced.`, 'success');
  };

  // --- Order Processing Actions ---
  const advanceOrderStatus = (orderId: string) => {
    let advancedStatus: 'processing' | 'shipped' | 'delivered' | 'cancelled' = 'processing';
    let labelMsg = '';

    setOrders(prev =>
      prev.map(ord => {
        if (ord.id === orderId) {
          if (ord.status === 'pending') {
            advancedStatus = 'processing';
            labelMsg = `Order [${orderId}] processed. Label printed & moved to [Packing].`;
          } else if (ord.status === 'processing') {
            advancedStatus = 'shipped';
            ord.trackingNumber = `TRK-${Math.floor(1000000000 + Math.random() * 9000000000)}`;
            labelMsg = `Order [${orderId}] shipped via ${ord.courier}. Tracking code generated: ${ord.trackingNumber}.`;
          } else if (ord.status === 'shipped') {
            advancedStatus = 'delivered';
            labelMsg = `Order [${orderId}] marked as Delivered successfully to recipient.`;

            // On delivery, release allocated stock completely
            setProducts(prevProds =>
              prevProds.map(p => {
                const orderItem = ord.items.find(item => item.sku === p.sku);
                if (orderItem) {
                  return {
                    ...p,
                    allocatedStock: Math.max(0, p.allocatedStock - orderItem.quantity)
                  };
                }
                return p;
              })
            );
          }
          return { ...ord, status: advancedStatus };
        }
        return ord;
      })
    );

    addLog(labelMsg, 'Fulfillment Center', 'success');
    showToast(labelMsg, 'success');
  };

  const cancelSimulatedOrder = (orderId: string) => {
    setOrders(prev =>
      prev.map(ord => {
        if (ord.id === orderId) {
          // Revert allocated inventory
          setProducts(prevProducts =>
            prevProducts.map(p => {
              const matchedItem = ord.items.find(item => item.sku === p.sku);
              if (matchedItem) {
                const revertedMaster = p.masterStock + matchedItem.quantity;
                const updatedMappings = p.mappings.map(m => ({
                  ...m,
                  channelStock: m.channelStock + Math.round(matchedItem.quantity / p.mappings.length)
                }));
                return {
                  ...p,
                  masterStock: revertedMaster,
                  allocatedStock: Math.max(0, p.allocatedStock - matchedItem.quantity),
                  mappings: updatedMappings
                };
              }
              return p;
            })
          );
          return { ...ord, status: 'cancelled' };
        }
        return ord;
      })
    );

    addLog(`Order [${orderId}] has been cancelled. Allocations returned to Master SKU stock.`, 'SYSTEM', 'warn');
    showToast(`Order [${orderId}] cancelled. Stock restored.`, 'info');
  };

  // --- Dynamic Channel Connector ---
  const toggleChannelConnection = (channelId: string) => {
    setChannels(prev =>
      prev.map(ch => {
        if (ch.id === channelId) {
          const newStatus = ch.status === 'connected' ? 'disconnected' : 'connected';
          const msg = newStatus === 'connected'
            ? `Store channel [${ch.storeName}] authenticated & synchronized.`
            : `Integration tunnel disconnected for [${ch.storeName}]. Master sync detached.`;
          addLog(msg, ch.name, newStatus === 'connected' ? 'success' : 'warn');
          showToast(msg, newStatus === 'connected' ? 'success' : 'info');
          return { ...ch, status: newStatus };
        }
        return ch;
      })
    );
  };

  // --- Master Inventory Adjustments ---
  const handleStockAdjustment = (prodId: string, value: number) => {
    setProducts(prev =>
      prev.map(p => {
        if (p.id === prodId) {
          const targetStock = Math.max(0, value);
          // Allocate evenly among mappings
          const numMappings = p.mappings.length;
          const updatedMappings = p.mappings.map(m => {
            const mappedStock = Math.max(0, Math.round(targetStock / (numMappings || 1)));
            return {
              ...m,
              channelStock: mappedStock,
              status: 'synced' as const
            };
          });

          addLog(`Master SKU ${p.sku} adjusted manually to ${targetStock}. Auto-shuffling stock on channels...`, 'Stock Control', 'info');
          return {
            ...p,
            masterStock: targetStock,
            mappings: updatedMappings
          };
        }
        return p;
      })
    );
    showToast('Master catalog stock updated. Distributed balances mapped.', 'success');
  };

  // --- Master Product Creator ---
  const handleCreateProduct = (e: FormEvent) => {
    e.preventDefault();
    if (!newProdName || !newProdSku) {
      showToast('Name and Master SKU are mandatory entries.', 'warn');
      return;
    }

    // Check duplicate SKU
    if (products.some(p => p.sku.toUpperCase() === newProdSku.toUpperCase())) {
      showToast('Product with SKU already exists in catalog.', 'warn');
      return;
    }

    const prodId = `prod-${Date.now()}`;
    const mappedStockPart = Math.round(newProdStock / 3);

    const newProduct: MasterProduct = {
      id: prodId,
      sku: newProdSku.toUpperCase(),
      name: newProdName,
      category: newProdCategory,
      costPrice: Number(newProdCost) || 0,
      sellingPrice: Number(newProdPrice) || 0,
      masterStock: Number(newProdStock) || 0,
      allocatedStock: 0,
      image: ['backpack', 'pants', 'phone', 'shoes', 'coffee'][Math.floor(Math.random() * 5)],
      mappings: [
        { channelId: 'ch-shopee', storeName: 'Sincro Official Store (Shopee)', channelSku: `SHP-${newProdSku.toUpperCase()}`, channelStock: mappedStockPart, channelPrice: Number(newProdPrice), status: 'synced' },
        { channelId: 'ch-tokoped', storeName: 'Sincro Tech ID (Tokopedia)', channelSku: `TKP-${newProdSku.toUpperCase()}`, channelStock: mappedStockPart, channelPrice: Number(newProdPrice), status: 'synced' },
        { channelId: 'ch-tiktok', storeName: 'Sincro Apparel & Co (TikTok Shop)', channelSku: `TTS-${newProdSku.toUpperCase()}`, channelStock: newProdStock - (2 * mappedStockPart), channelPrice: Number(newProdPrice) - 1000, status: 'synced' }
      ]
    };

    setProducts(prev => [...prev, newProduct]);
    setShowAddModal(false);
    
    // Reset Form
    setNewProdName('');
    setNewProdSku('');
    setNewProdCost(0);
    setNewProdPrice(0);
    setNewProdStock(100);

    addLog(`Successfully built new Master Product [${newProdSku.toUpperCase()}] and linked marketplace mappings.`, 'Sincro Catalog', 'success');
    showToast(`Master product [${newProdSku}] added to registry.`, 'success');
  };

  // --- Simulated local smart AI advisor & replies generator ---
  const handleAiQuerySubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!aiInput.trim()) return;

    const userMsg = aiInput.trim();
    const timeStr = new Date().toTimeString().split(' ')[0].substring(0, 5);
    
    const updatedHistory = [
      ...aiHistory,
      { role: 'user' as const, content: userMsg, timestamp: timeStr }
    ];
    setAiHistory(updatedHistory);
    setAiInput('');
    setAiIsTyping(true);

    setTimeout(() => {
      let replyTxt = '';
      const lowercaseMsg = userMsg.toLowerCase();

      if (lowercaseMsg.includes('optimize') || lowercaseMsg.includes('stock') || lowercaseMsg.includes('inventory')) {
        replyTxt = `💡 **Inventory Sync Audit**: 
Your lowest stock item is currently **Aerostreet Sneakers Series** with only **6 units remaining**. 
Since you have connected Shopee and Tokopedia, Sincro has protected you from overselling by splitting the allocation (Shopee: 2, Tokopedia: 4). 

**Recommendation**:
1. Place a supply order of **100 units** from your West Java production warehouse.
2. Sincro can instantly expand this on Shopee and Tokopedia in real-time when stock levels are uploaded. 
3. Recommend assigning an inventory buffer of **3 units** on Shopee during flash sales next Monday.`;
      } else if (lowercaseMsg.includes('title') || lowercaseMsg.includes('seo') || lowercaseMsg.includes('description')) {
        replyTxt = `📝 **Optimized SEO Title Creator (Southeast Asian Marketplace Standards)**:
Here are optimized keywords generated for maximum click-through rates (CTR):

**For Shopee Indonesia (Apparel Focus)**:
\`[BRAND NEW] Erigo Chino Pants Regular Navy Classic - Unisex Celana Bahan Import Premium Original Size 28-34\`

**For Tokopedia**:
\`Celana Panjang Chino Erigo Navy Bagus Adem Nyaman - Sincro Tech ID Official\`

*Using Sincro, listing these titles automatically assigns them to their respective store API buffers!*`;
      } else if (lowercaseMsg.includes('delayed') || lowercaseMsg.includes('shipment') || lowercaseMsg.includes('late') || lowercaseMsg.includes('template')) {
        replyTxt = `💬 **Automated Customer Support Chat Reply (Friendly & Professional)**:
Use this response copy for late logistics, customizable for Tokopedia or Shopee chat:

"Halo Kak! Terima kasih banyak sudah berbelanja di toko kami 🙏. Mohon maaf sekali atas keterlambatan pengiriman pesanan Anda dengan nomor resi {Tracking_Number}. 

Saat ini paket Kakak sedang diproses oleh kurir {Courier_Name} dan sedang dalam perjalanan ke Jakarta Selatan. Kami sudah bantu follow up ke pihak agen kurir agar paket Kakak bisa diprioritaskan. Terima kasih atas kesabarannya ya Kak! Selamat beraktivitas kembali 🌸"`;
      } else if (lowercaseMsg.includes('help') || lowercaseMsg.includes('features')) {
        replyTxt = `🎯 **What Sincro OMS can do**:
- **📊 Stock Allocator**: Prevents multi-channel overselling. Deducts Tokopedia quantities immediately when a Shopee sale occurs.
- **⚡ Integration Simulator**: Test disconnections, laggy APIs, and sync telemetry.
- **💸 Automated Sandbox**: Simulates real customer clicks with full trace logging.
- **📦 Express Shipping Engine**: Generates professional, compliant layout shipping thermal labels.`;
      } else {
        replyTxt = `🧠 **Omnichannel Operational Analytics**:
Based on your local system registries:
- **Fastest Channel**: **TikTok Shop** dominates with 51.5% of total sales volume this quarter!
- **AOV Champion**: **Shopee** has a higher basket size average of **Rp 262,250**.
- **Healthy Level**: Your master inventory contains **${products.length} master catalog SKUs** connected. Active channels are humming with zero buffer pipeline locks.

Ask me "How to optimize stock" or "SEO Title template" for specialized strategies!`;
      }

      setAiHistory(prev => [
        ...prev,
        { role: 'assistant' as const, content: replyTxt, timestamp: timeStr }
      ]);
      setAiIsTyping(false);
      
      // Auto scroll
      setTimeout(() => {
        if (chatEndRef.current) {
          chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
        }
      }, 50);
    }, 1200);
  };

  // Clear local storage to reset
  const handleResetSandbox = () => {
    localStorage.removeItem('sincro_channels');
    localStorage.removeItem('sincro_products');
    localStorage.removeItem('sincro_orders');
    localStorage.removeItem('sincro_logs');
    setChannels(INITIAL_CHANNELS);
    setProducts(INITIAL_PRODUCTS);
    setOrders(INITIAL_ORDERS);
    setLogs(INITIAL_LOGS);
    addLog('Local memory purged. Loaded pristine Sincro demo registry.', 'SYSTEM', 'warn');
    showToast('Database reset to clean state.', 'info');
  };

  // SVG Custom Graphic Assets mapper helper
  const getProductImageGraphic = (imgType: string) => {
    const classStr = "w-10 h-10 rounded-md bg-slate-100 flex items-center justify-center border border-slate-200 text-slate-500 overflow-hidden shrink-0";
    if (imgType === 'backpack') {
      return (
        <div className={classStr}>
          <svg className="w-6 h-6 stroke-slate-600" fill="none" viewBox="0 0 24 24" strokeWidth="1.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 14.15v4.25c0 1.094-.787 2.036-1.872 2.18-2.087.277-4.216.42-6.378.42s-4.291-.143-6.378-.42c-1.085-.144-1.872-1.086-1.872-2.18v-4.25m16.5 0a2.18 2.18 0 0 0 .75-1.661V8.706c0-1.081-.768-2.015-1.837-2.175a48.114 48.114 0 0 0-3.413-.387m4.5 8.006c-.194.165-.453.254-.75.254H2.4a.75.75 0 0 1-.75-.75V8.706c0-1.081.768-2.015 1.837-2.175a48.114 48.114 0 0 1 3.413-.387m13.2 0c-.512-.053-1.03-.09-1.551-.109m-11.4 0c.512-.053 1.03-.09 1.551-.109m0 0V4.08c0-1.011.754-1.843 1.759-1.928a48.513 48.513 0 0 1 3.085 0C13.246 2.237 14 3.069 14 4.08v.431M8.1 5.407A48.11 48.11 0 0 1 12 5.25c1.314 0 2.61.053 3.9.157" />
          </svg>
        </div>
      );
    }
    if (imgType === 'pants') {
      return (
        <div className={classStr}>
          <svg className="w-6 h-6 stroke-indigo-600" fill="none" viewBox="0 0 24 24" strokeWidth="1.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 21v-4.875c0-.621.504-1.125 1.125-1.125h5.25c.621 0 1.125.504 1.125 1.125V21m0 0h3.75V3.75h-15V21h3.75" />
          </svg>
        </div>
      );
    }
    if (imgType === 'phone') {
      return (
        <div className={classStr}>
          <svg className="w-6 h-6 stroke-teal-600" fill="none" viewBox="0 0 24 24" strokeWidth="1.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 1.5H8.25A2.25 2.25 0 0 0 6 3.75v16.5a2.25 2.25 0 0 0 2.25 2.25h7.5A2.25 2.25 0 0 0 18 20.25V3.75a2.25 2.25 0 0 0-2.25-2.25H13.5m-3 0V3h3V1.5m-3 0h3m-6 15h9" />
          </svg>
        </div>
      );
    }
    if (imgType === 'shoes') {
      return (
        <div className={classStr}>
          <svg className="w-6 h-6 stroke-amber-600" fill="none" viewBox="0 0 24 24" strokeWidth="1.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.362 5.214A8.252 8.252 0 0 1 12 21 8.25 8.25 0 0 1 6.038 7.047 8.287 8.287 0 0 0 9 9.601a8.983 8.983 0 0 1 3.361-6.867 8.21 8.21 0 0 0 3 2.48Z" />
          </svg>
        </div>
      );
    }
    return (
      <div className={classStr}>
        <svg className="w-6 h-6 stroke-rose-600" fill="none" viewBox="0 0 24 24" strokeWidth="1.5">
          <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 10.5V6a3.75 3.75 0 1 0-7.5 0v4.5m11.356-1.993 1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 0 1-1.12-1.243l1.264-12A1.125 1.125 0 0 1 5.513 7.5h12.974c.576 0 1.059.435 1.119 1.007ZM8.625 10.5a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm7.5 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z" />
        </svg>
      </div>
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800">
      
      {/* GLOBAL TOAST BANNER */}
      {toast && (
        <div id="toast-notify" className="fixed bottom-5 right-5 z-50 flex items-center gap-3 px-4 py-3 rounded-xl shadow-xl border bg-white animate-bounce transition-all duration-300">
          {toast.type === 'success' && <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />}
          {toast.type === 'warn' && <AlertCircle className="w-5 h-5 text-amber-500 shrink-0" />}
          {toast.type === 'info' && <Database className="w-5 h-5 text-indigo-500 shrink-0" />}
          <span className="text-sm font-medium text-slate-700">{toast.message}</span>
          <button onClick={() => setToast(null)} className="text-slate-400 hover:text-slate-600">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* TOP METADATA & SANDBOX CONTROL RAIL */}
      <div id="top-sandbox-rail" className="bg-slate-900 text-slate-200 text-xs px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 shrink-0 z-40">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1 bg-indigo-500/20 text-indigo-300 px-2.5 py-0.5 rounded-full font-semibold tracking-wider text-[10px]">
             SANDBOX DEVEL-STAGE
          </span>
          <span className="text-slate-400">
            Local Database Status: <strong className="text-slate-200">Active (In-Browser)</strong>
          </span>
          <span className="hidden md:inline text-slate-500">|</span>
          <span className="hidden md:inline text-slate-400">
            UTC Synchronization: <strong className="text-slate-200">Live</strong>
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="font-medium text-slate-400 mr-1">Simulate Order:</span>
          <button
            id="sand-shopee"
            onClick={() => simulateCustomerOrder('Shopee')}
            className="bg-orange-600 hover:bg-orange-500 transition-colors px-2.5 py-1 rounded text-white font-medium shadow-sm cursor-pointer"
          >
            + Shopee Item
          </button>
          <button
            id="sand-tokped"
            onClick={() => simulateCustomerOrder('Tokopedia')}
            className="bg-emerald-600 hover:bg-emerald-500 transition-colors px-2.5 py-1 rounded text-white font-medium shadow-sm cursor-pointer"
          >
            + Tokopedia Item
          </button>
          <button
            id="sand-tiktok"
            onClick={() => simulateCustomerOrder('TikTok Shop')}
            className="bg-zinc-800 hover:bg-zinc-700 transition-colors px-2.5 py-1 rounded text-white font-medium shadow-sm border border-slate-700 cursor-pointer"
          >
            + TikShop Item
          </button>
          <button
            id="sand-reset"
            onClick={handleResetSandbox}
            className="bg-rose-950/40 text-rose-300 hover:bg-rose-900/60 transition-colors px-2.5 py-1 rounded font-medium border border-rose-800 cursor-pointer ml-1"
            title="Reset storage & mock metrics"
          >
            Flush Data
          </button>
        </div>
      </div>

      <div className="flex-1 flex flex-col md:flex-row min-h-0">
        
        {/* SIDE BAR NAVIGATION */}
        <aside id="main-sidebar" className="w-full md:w-64 bg-slate-900 border-r border-slate-800 text-slate-300 flex flex-col justify-between shrink-0">
          <div>
            {/* BRAND LOGO AREA */}
            <div className="p-6 border-b border-slate-800">
              <div id="brand-logo" className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-500 via-purple-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
                  <svg className="w-5.5 h-5.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 12c0-1.232-.046-2.453-.138-3.662a4.006 4.006 0 0 0-3.7-3.7 48.656 48.656 0 0 0-7.324 0 4.006 4.006 0 0 0-3.7 3.7c-.017.22-.032.441-.046.662M19.5 12l3-3m-3 3-3-3m-12 3c0 1.232.046 2.453.138 3.662a4.006 4.006 0 0 0 3.7 3.7 48.656 48.656 0 0 0 7.324 0 4.006 4.006 0 0 0 3.7-3.7c.017-.22.032-.441.046-.662M4.5 12l3 3m-3-3-3 3" />
                  </svg>
                </div>
                <div>
                  <h1 className="text-base font-extrabold text-white tracking-tight flex items-center gap-1.5 leading-none">
                    SINCRO
                    <span className="text-[9px] font-bold bg-indigo-500/20 text-indigo-400 px-1 py-0.5 rounded">OMS</span>
                  </h1>
                  <span className="text-[10px] text-slate-500">Omnichannel Synergy</span>
                </div>
              </div>
            </div>

            {/* TAB SELECTOR LINKS */}
            <nav className="p-4 space-y-1.5">
              <button
                id="tab-btn-dashboard"
                onClick={() => setCurrentTab('dashboard')}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-semibold transition-all cursor-pointer ${
                  currentTab === 'dashboard'
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/10'
                    : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
                }`}
              >
                <LayoutDashboard className="w-4.5 h-4.5" />
                <span>Overview Dashboard</span>
              </button>

              <button
                id="tab-btn-products"
                onClick={() => setCurrentTab('products')}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-semibold transition-all cursor-pointer ${
                  currentTab === 'products'
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/10'
                    : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
                }`}
              >
                <ShoppingBag className="w-4.5 h-4.5" />
                <span className="flex-1 text-left">Master Inventory</span>
                {stats.outOfStockAlerts > 0 && (
                  <span className="w-2 h-2 rounded-full bg-amber-500" />
                )}
              </button>

              <button
                id="tab-btn-channels"
                onClick={() => setCurrentTab('channels')}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-semibold transition-all cursor-pointer ${
                  currentTab === 'channels'
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/10'
                    : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
                }`}
              >
                <Shuffle className="w-4.5 h-4.5" />
                <span className="flex-1 text-left">Channel Connect</span>
                <span className="bg-slate-800 text-slate-400 text-[10px] px-1.5 py-0.5 rounded-full">
                  {channels.filter(c => c.status === 'connected').length}/{channels.length}
                </span>
              </button>

              <button
                id="tab-btn-orders"
                onClick={() => setCurrentTab('orders')}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-semibold transition-all cursor-pointer ${
                  currentTab === 'orders'
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/10'
                    : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
                }`}
              >
                <ReceiptText className="w-4.5 h-4.5" />
                <span className="flex-1 text-left">Orders Fulfillment</span>
                {orders.filter(o => o.status === 'pending').length > 0 && (
                  <span className="bg-rose-500/20 text-rose-400 text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                    {orders.filter(o => o.status === 'pending').length} new
                  </span>
                )}
              </button>

              <button
                id="tab-btn-copilot"
                onClick={() => setCurrentTab('ai-copilot')}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-semibold transition-all cursor-pointer ${
                  currentTab === 'ai-copilot'
                    ? 'bg-gradient-to-r from-indigo-700 via-indigo-600 to-purple-700 text-white shadow-md'
                    : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
                }`}
              >
                <Sparkles className="w-4.5 h-4.5 text-indigo-400" />
                <span className="flex-1 text-left">Sincro AI Copilot</span>
                <span className="bg-indigo-500/30 text-indigo-300 text-[9px] font-semibold px-1.5 py-0.5 rounded uppercase">Smart</span>
              </button>
            </nav>
          </div>

          {/* RUNNING TELEMETRY CONSOLE FEED */}
          <div className="p-4 border-t border-slate-800 hidden md:block">
            <h3 className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              SINCRO ENGINE TELEMETRY
            </h3>
            <div
              id="telemetry-bar-logs"
              ref={logTerminalRef}
              className="bg-black/40 border border-slate-800 rounded-lg p-2.5 h-40 overflow-y-auto text-[10.5px] font-mono leading-relaxed space-y-1"
            >
              {logs.map((log) => (
                <div key={log.id} className="flex gap-1.5 text-slate-400">
                  <span className="text-slate-600 shrink-0">[{log.timestamp}]</span>
                  <span className={`shrink-0 ${
                    log.type === 'success' ? 'text-emerald-400' :
                    log.type === 'warn' ? 'text-amber-400' :
                    log.type === 'error' ? 'text-red-400' : 'text-indigo-400'
                  }`}>
                    {log.source}:
                  </span>
                  <span className="text-slate-300 break-words">{log.message}</span>
                </div>
              ))}
            </div>
            <div className="mt-2.5 flex items-center justify-between text-[10px] text-slate-500">
              <span>DB Size: ~34 KB</span>
              <span>Sync Status: Hooked</span>
            </div>
          </div>
        </aside>

        {/* WORKSPACE AREA */}
        <main className="flex-1 flex flex-col overflow-y-auto bg-slate-50/50">
          
          {/* TOP HEADER */}
          <header className="bg-white border-b border-slate-200/80 px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 sticky top-0 z-30 shadow-sm shrink-0">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold text-slate-900 tracking-tight capitalize">
                  {currentTab === 'ai-copilot' ? 'Sincro AI Copilot Assistant' : `${currentTab} Manager`}
                </h2>
                <div className="flex gap-1.5">
                  {channels.filter(c => c.status === 'connected').map(c => (
                    <span 
                      key={c.id} 
                      className="w-1.5 h-1.5 rounded-full animate-pulse" 
                      style={{ backgroundColor: c.logoColor }}
                      title={`${c.name} Connected`}
                    />
                  ))}
                </div>
              </div>
              <p className="text-xs text-slate-500">
                {currentTab === 'dashboard' && 'Omni-channel real-time stock allocation analytics.'}
                {currentTab === 'products' && 'Unified mapping list matching Master SKUs to Shopee, Tokopedia, & Lazada listings.'}
                {currentTab === 'channels' && 'Authorized API tunnels & webhook simulation triggers.'}
                {currentTab === 'orders' && 'Process multi-marketplace incoming transactions from unified fulfillment rail.'}
                {currentTab === 'ai-copilot' && 'AI-driven Southeast Asia marketplace strategy writer & reply writer.'}
              </p>
            </div>

            <div className="flex items-center gap-3">
              {/* TRIGGER MANUAL DIALOG SYNC BUTTON */}
              <button
                id="header-sync-now"
                onClick={triggerManualSync}
                disabled={isSyncing}
                className="bg-indigo-50 hover:bg-indigo-100/80 disabled:opacity-50 text-indigo-700 hover:text-indigo-800 transition-all font-semibold rounded-lg text-xs px-4 py-2 flex items-center gap-2 border border-indigo-200/50 shadow-sm shrink-0 cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
                <span>{isSyncing ? `Syncing (${syncProgress}%)` : 'Sync Stores Now'}</span>
              </button>
              
              <div className="w-px h-6 bg-slate-200 hidden sm:block"></div>

              {/* CURRENT LOGIN MOCK USER */}
              <div className="items-center gap-2.5 hidden sm:flex text-right">
                <div>
                  <span className="block text-xs font-semibold text-slate-800">Jordy Tan</span>
                  <span className="block text-[10px] text-indigo-600 font-medium">Platform Admin</span>
                </div>
                <div className="w-8.5 h-8.5 rounded-full bg-indigo-100 border border-indigo-200 flex items-center justify-center font-bold text-xs text-indigo-700">
                  JT
                </div>
              </div>
            </div>
          </header>

          {/* DYNAMIC VIEW CONTAINER */}
          <div className="p-6 flex-1 min-h-0">
            
            {/* VIEW 1: OVERVIEW DASHBOARD */}
            {currentTab === 'dashboard' && (
              <div className="space-y-6">
                
                {/* OMNICHANNEL REVENUE ANALYTICS SUMMARY GRID */}
                <div id="stats-grid-container" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                  
                  {/* CARD: TOTAL REVENUE */}
                  <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-sm relative overflow-hidden flex flex-col justify-between h-30 hover:scale-[1.01] transition-transform">
                    <div>
                      <div className="flex items-center justify-between text-slate-500 mb-1.5">
                        <span className="text-xs font-bold uppercase tracking-wider">Gross Sales</span>
                        <div className="w-7 h-7 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600">
                          <DollarSign className="w-4.5 h-4.5" />
                        </div>
                      </div>
                      <h4 className="text-2xl font-black text-slate-900 tracking-tight">
                        IDR {(stats.totalSales).toLocaleString('id-ID')}
                      </h4>
                    </div>
                    <div className="flex items-center gap-1 text-[11px] text-emerald-600 font-bold mt-2">
                      <TrendingUp className="w-3.5 h-3.5" />
                      <span>+{stats.salesGrowth}% vs last week</span>
                    </div>
                  </div>

                  {/* CARD: TOTAL COMPLETED ORDERS */}
                  <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-sm relative overflow-hidden flex flex-col justify-between h-30 hover:scale-[1.01] transition-transform">
                    <div>
                      <div className="flex items-center justify-between text-slate-500 mb-1.5">
                        <span className="text-xs font-bold uppercase tracking-wider">Omni-Orders</span>
                        <div className="w-7 h-7 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600">
                          <ShoppingCart className="w-4.5 h-4.5" />
                        </div>
                      </div>
                      <h4 className="text-2xl font-black text-slate-900 tracking-tight">
                        {stats.totalOrders} <span className="text-xs text-slate-400 font-normal">invoiced</span>
                      </h4>
                    </div>
                    <div className="flex items-center gap-1 text-[11px] text-emerald-600 font-bold mt-2">
                      <TrendingUp className="w-3.5 h-3.5" />
                      <span>+{stats.ordersGrowth}% vs last period</span>
                    </div>
                  </div>

                  {/* CARD: AVERAGE BASKET VALUE */}
                  <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-sm relative overflow-hidden flex flex-col justify-between h-30 hover:scale-[1.01] transition-transform">
                    <div>
                      <div className="flex items-center justify-between text-slate-500 mb-1.5">
                        <span className="text-xs font-bold uppercase tracking-wider">Basket Value (AOV)</span>
                        <div className="w-7 h-7 rounded-lg bg-teal-50 flex items-center justify-center text-teal-600">
                          <Sliders className="w-4.5 h-4.5" />
                        </div>
                      </div>
                      <h4 className="text-xl font-extrabold text-slate-900 tracking-tight">
                        Rp {stats.averageOrderValue.toLocaleString('id-ID')}
                      </h4>
                    </div>
                    <div className="flex items-center gap-1 text-[11px] text-slate-400 font-semibold mt-2">
                      <span>Automated channel matching dynamic</span>
                    </div>
                  </div>

                  {/* CARD: STOCK RUNOUT ALERT BANNER */}
                  <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-sm relative overflow-hidden flex flex-col justify-between h-30 hover:scale-[1.01] transition-transform">
                    <div>
                      <div className="flex items-center justify-between text-slate-500 mb-1.5">
                        <span className="text-xs font-bold uppercase tracking-wider">Stock Alert Limits</span>
                        <div className="w-7 h-7 rounded-lg bg-rose-50 flex items-center justify-center text-rose-600">
                          <Package className="w-4.5 h-4.5" />
                        </div>
                      </div>
                      <h4 className="text-2xl font-black text-slate-900 tracking-tight">
                        {stats.outOfStockAlerts} <span className="text-xs text-slate-400 font-normal">items low</span>
                      </h4>
                    </div>
                    <div className="flex items-center gap-1 text-[11px] font-bold mt-2 text-amber-600">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0 animate-ring-pulse" />
                      <span>Action required: stock &lt; 10 units</span>
                    </div>
                  </div>

                </div>

                {/* GRAPH & LIVE CHANNEL SYNC STATUS SPLIT */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  
                  {/* SALES TREND CHART PANEL */}
                  <div className="lg:col-span-2 bg-white p-6 rounded-xl border border-slate-200/80 shadow-sm">
                    <div className="flex items-center justify-between mb-6">
                      <div>
                        <h3 className="font-bold text-slate-900 leading-tight">Channel Revenue Contributions</h3>
                        <p className="text-xs text-slate-500">Live generated sales value split across connected API channels</p>
                      </div>
                      <div className="flex items-center gap-2 bg-slate-50 p-1 rounded-lg border border-slate-200/30">
                        <span className="w-2.5 h-2.5 rounded bg-[#EE4D2D]" title="Shopee" />
                        <span className="text-[10px] font-bold text-slate-600 pr-1.5">Shopee</span>
                        <span className="w-2.5 h-2.5 rounded bg-[#00AA5B]" title="Tokopedia" />
                        <span className="text-[10px] font-bold text-slate-600 pr-1.5">Tokopedia</span>
                        <span className="w-2.5 h-2.5 rounded bg-black" title="TikTok" />
                        <span className="text-[10px] font-bold text-slate-600">TikTok Shop</span>
                      </div>
                    </div>

                    {/* GRANDEUR CUSTOM SVG LINE/AREA CHART */}
                    <div className="w-full h-64 bg-slate-50/50 rounded-lg border border-slate-100 flex flex-col justify-between p-4 relative">
                      
                      {/* SVG Elements */}
                      <div className="flex-1 w-full relative">
                        <svg className="w-full h-full" viewBox="0 0 500 200" preserveAspectRatio="none">
                          {/* Grid lines */}
                          <line x1="0" y1="50" x2="500" y2="50" stroke="#f1f5f9" strokeWidth="1" strokeDasharray="3" />
                          <line x1="0" y1="100" x2="500" y2="100" stroke="#f1f5f9" strokeWidth="1" strokeDasharray="3" />
                          <line x1="0" y1="150" x2="500" y2="150" stroke="#f1f5f9" strokeWidth="1" strokeDasharray="3" />
                          
                          {/* Shopee Trend Line (Orange) */}
                          <path
                            d="M 10 160 Q 120 110 230 115 T 450 60"
                            fill="none"
                            stroke="#EE4D2D"
                            strokeWidth="3.5"
                            strokeLinecap="round"
                          />
                          {/* Tokopedia Trend Line (Green) */}
                          <path
                            d="M 10 180 Q 120 150 230 130 T 450 90"
                            fill="none"
                            stroke="#00AA5B"
                            strokeWidth="3"
                            strokeLinecap="round"
                          />
                          {/* TikShop Trend Line (Black) */}
                          <path
                            d="M 10 190 Q 120 140 230 90 T 450 40"
                            fill="none"
                            stroke="#000000"
                            strokeWidth="3.5"
                            strokeLinecap="round"
                          />

                          {/* Dots markers */}
                          <circle cx="450" cy="60" r="5" fill="#EE4D2D" stroke="white" strokeWidth="1.5" />
                          <circle cx="450" cy="90" r="5" fill="#00AA5B" stroke="white" strokeWidth="1.5" />
                          <circle cx="450" cy="40" r="5" fill="#000000" stroke="white" strokeWidth="1.5" />
                        </svg>

                        {/* Interactive floating indicator */}
                        <div className="absolute top-2 left-6 bg-white border border-slate-200 shadow-md p-2 rounded-lg text-[10.5px] z-10 font-sans">
                          <strong className="text-indigo-600 block mb-0.5">🚀 Peak Hour Order Sync</strong>
                          <span className="text-slate-500">TikTok Shop volume spikes +38% at 20:00 tonight.</span>
                        </div>
                      </div>

                      {/* X-Axis labels */}
                      <div className="flex justify-between text-[10px] text-slate-400 font-mono mt-2 pt-2 border-t border-slate-100">
                        <span>Monday</span>
                        <span>Tuesday</span>
                        <span>Wednesday</span>
                        <span>Thursday</span>
                        <span>Friday (Today)</span>
                      </div>
                    </div>
                  </div>

                  {/* RIGHT PANEL: LIVE CHANNEL TRAFFIC METER */}
                  <div className="bg-white p-6 rounded-xl border border-slate-200/80 shadow-sm flex flex-col justify-between">
                    <div>
                      <h3 className="font-bold text-slate-900 leading-tight">Fulfillment Allocation Status</h3>
                      <p className="text-xs text-slate-500 mb-5">Status comparison of pipeline APIs and throughput</p>

                      <div className="space-y-4">
                        {channels.map(ch => (
                          <div key={ch.id} className="p-3 bg-slate-50/50 rounded-lg border border-slate-100 flex items-center justify-between">
                            <div className="flex items-center gap-2.5">
                              <span 
                                className="w-2.5 h-2.5 rounded-full" 
                                style={{ backgroundColor: ch.logoColor }}
                              />
                              <div>
                                <span className="text-xs font-bold text-slate-800">{ch.name}</span>
                                <span className="block text-[10px] text-slate-500">{ch.storeName}</span>
                              </div>
                            </div>
                            <div className="text-right">
                              <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold ${
                                ch.status === 'connected' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' :
                                ch.status === 'syncing' ? 'bg-indigo-50 text-indigo-600 border border-indigo-100 animate-pulse' :
                                'bg-slate-100 text-slate-400 border border-slate-200'
                              }`}>
                                {ch.status === 'connected' ? 'Active Sync' : 'Offline'}
                              </span>
                              <span className="block text-[10.5px] text-slate-600 font-semibold mt-0.5">
                                {ch.orderCount} ords
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="pt-4 border-t border-slate-100 mt-4">
                      <button 
                        onClick={() => setCurrentTab('channels')}
                        className="w-full text-center text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <span>Configure Store Credentials</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                </div>

                {/* BOTTOM BLOCK: EXCELLENT LOGISTICS OVERVIEW */}
                <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm p-6">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-3">
                    <div>
                      <h3 className="font-bold text-slate-900 leading-tight">Live Fulfillment Queue ({orders.filter(o => o.status !== 'delivered').length})</h3>
                      <p className="text-xs text-slate-500">Incoming multi-channel orders flagged for printing packaging lists and postage labels</p>
                    </div>
                    <button
                      onClick={() => setCurrentTab('orders')}
                      className="text-xs text-indigo-700 bg-indigo-50 hover:bg-indigo-100 font-bold px-3.5 py-2 rounded-lg cursor-pointer"
                    >
                      Process Entire Queue
                    </button>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="border-b border-slate-100 bg-slate-50/50 text-slate-500 font-bold">
                          <th className="p-3">Order Code</th>
                          <th className="p-3">Channel</th>
                          <th className="p-3">Customer Recipient</th>
                          <th className="p-3">Package Contents</th>
                          <th className="p-3 text-right">Price Value</th>
                          <th className="p-3 text-center">Fulfillment Status</th>
                          <th className="p-3 text-right">Label Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {orders.slice(0, 4).map(ord => (
                          <tr key={ord.id} className="hover:bg-slate-50/40">
                            <td className="p-3">
                              <span className="font-bold text-indigo-600">{ord.id}</span>
                              <span className="block text-[10px] text-slate-400 select-all font-mono">{ord.channelOrderId}</span>
                            </td>
                            <td className="p-3 font-semibold text-slate-700">
                              <span className="inline-flex items-center gap-1.5">
                                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: 
                                  ord.channel === 'Shopee' ? '#EE4D2D' :
                                  ord.channel === 'Tokopedia' ? '#00AA5B' : 
                                  ord.channel === 'TikTok Shop' ? '#000000' : '#4f46e5'
                                }} />
                                {ord.channel}
                              </span>
                            </td>
                            <td className="p-3 font-medium text-slate-800">
                              {ord.customerName}
                              <span className="block text-[10px] text-slate-400">{ord.customerPhone}</span>
                            </td>
                            <td className="p-3 max-w-[200px] truncate text-slate-600">
                              {ord.items.map(item => `${item.productName} (x${item.quantity})`).join(', ')}
                            </td>
                            <td className="p-3 text-right font-bold text-slate-950">
                              Rp {ord.totalAmount.toLocaleString('id-ID')}
                            </td>
                            <td className="p-3 text-center">
                              <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                                ord.status === 'pending' ? 'bg-amber-100 text-amber-700' :
                                ord.status === 'processing' ? 'bg-blue-100 text-blue-700 animate-pulse' :
                                ord.status === 'shipped' ? 'bg-indigo-100 text-indigo-700' :
                                ord.status === 'delivered' ? 'bg-emerald-100 text-emerald-700' :
                                'bg-rose-100 text-rose-700'
                              }`}>
                                {ord.status === 'pending' ? 'Awaiting Pack' : ord.status}
                              </span>
                            </td>
                            <td className="p-3 text-right">
                              <button
                                onClick={() => setActiveOrderLabel(ord)}
                                className="bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 font-semibold px-2.5 py-1.5 rounded-md flex items-center gap-1.5 justify-end ml-auto cursor-pointer text-[11px]"
                              >
                                <Barcode className="w-3.5 h-3.5 text-slate-400" />
                                <span>Thermal label</span>
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

              </div>
            )}

            {/* VIEW 2: PRODUCT CATALOG & STOCK ALLOCATIONS */}
            {currentTab === 'products' && (
              <div className="space-y-6">
                
                {/* TOOLBAR CONTROLS */}
                <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
                  <div className="flex flex-1 flex-col sm:flex-row w-full gap-3">
                    <div className="relative flex-1">
                      <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        placeholder="Search by Product Name or Master SKU..."
                        value={productSearch}
                        onChange={e => setProductSearch(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 bg-slate-50 hover:bg-slate-100/50 focus:bg-white text-xs font-medium rounded-lg border border-slate-200 focus:outline-indigo-500 outline-none"
                      />
                    </div>
                    <div className="relative">
                      <Filter className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <select
                        value={productCategory}
                        onChange={e => setProductCategory(e.target.value)}
                        className="pl-8 pr-8 py-2 bg-slate-50 text-xs font-semibold rounded-lg border border-slate-200 focus:outline-indigo-500 outline-none cursor-pointer"
                      >
                        <option value="All">All Categories</option>
                        <option value="Travel & Backpacks">Travel & Backpacks</option>
                        <option value="Apparel & Fashion">Apparel & Fashion</option>
                        <option value="Consumer Electronics">Consumer Electronics</option>
                        <option value="Shoes & Footwear">Shoes & Footwear</option>
                        <option value="Food & Beverages">Food & Beverages</option>
                      </select>
                    </div>
                  </div>

                  <button
                    onClick={() => setShowAddModal(true)}
                    className="bg-indigo-600 hover:bg-indigo-700 transition-all font-semibold rounded-lg text-xs px-4 py-2.5 text-white flex items-center gap-2 shrink-0 cursor-pointer shadow-sm w-full md:w-auto justify-center"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Create Master SKU</span>
                  </button>
                </div>

                {/* MAIN INVENTORY PRODUCTS TABLE */}
                <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="border-b border-gray-100 bg-slate-50/50 text-slate-500 font-bold uppercase tracking-wider">
                          <th className="p-4 w-12 text-center">Thumbnail</th>
                          <th className="p-4">SKU / Item Identity</th>
                          <th className="p-4">Category</th>
                          <th className="p-4 text-right">Cost Price</th>
                          <th className="p-4 text-right">Selling Price</th>
                          <th className="p-4 text-center">Allocated Stock</th>
                          <th className="p-4 text-center">Master Stock Balance</th>
                          <th className="p-4 text-center">Marketplace Node mappings</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-medium">
                        {products
                          .filter(p => {
                            const matchSearch = p.name.toLowerCase().includes(productSearch.toLowerCase()) || p.sku.toLowerCase().includes(productSearch.toLowerCase());
                            const matchCat = productCategory === 'All' || p.category === productCategory;
                            return matchSearch && matchCat;
                          })
                          .map(p => (
                            <tr key={p.id} className="hover:bg-slate-50/30">
                              <td className="p-4 text-center">
                                {getProductImageGraphic(p.image)}
                              </td>
                              <td className="p-4">
                                <span className="font-extrabold text-slate-900 block">{p.name}</span>
                                <span className="font-mono text-[10px] text-indigo-600 select-all font-bold tracking-tight bg-indigo-50 px-1.5 py-0.5 rounded mt-0.5 inline-block">
                                  {p.sku}
                                </span>
                              </td>
                              <td className="p-4 font-semibold text-slate-500">
                                {p.category}
                              </td>
                              <td className="p-4 text-right text-slate-600">
                                Rp {p.costPrice.toLocaleString('id-ID')}
                              </td>
                              <td className="p-4 text-right font-bold text-slate-900">
                                Rp {p.sellingPrice.toLocaleString('id-ID')}
                              </td>
                              <td className="p-4 text-center font-bold text-slate-500">
                                {p.allocatedStock}
                              </td>
                              <td className="p-4 text-center">
                                {/* ADJUST STOCK DIRECTLY */}
                                <div className="flex items-center justify-center gap-2">
                                  <input
                                    type="number"
                                    min="0"
                                    value={p.masterStock}
                                    onChange={(e) => handleStockAdjustment(p.id, Number(e.target.value))}
                                    className={`w-16 p-1 text-center font-extrabold rounded-lg border text-sm focus:outline-indigo-500 ${
                                      p.masterStock < 10 ? 'border-amber-400 bg-amber-50 text-amber-800' : 'border-slate-200 bg-slate-50'
                                    }`}
                                  />
                                </div>
                                {p.masterStock < 10 && (
                                  <span className="text-[9px] text-amber-600 font-bold block mt-1">⚠️ Out-of-Stock Risk</span>
                                )}
                              </td>
                              <td className="p-4">
                                <div className="flex flex-col gap-1.5 max-w-[200px] mx-auto">
                                  {p.mappings.map((m, idx) => {
                                    const channelMeta = channels.find(c => c.id === m.channelId);
                                    const isConnected = channelMeta?.status === 'connected';
                                    return (
                                      <div key={idx} className="flex items-center justify-between text-[10px] bg-slate-50 p-1.5 rounded border border-slate-100">
                                        <span className="flex items-center gap-1 font-bold">
                                          <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: 
                                            m.channelId === 'ch-shopee' ? '#EE4D2D' :
                                            m.channelId === 'ch-tokoped' ? '#00AA5B' : '#000000'
                                          }} />
                                          {m.channelId === 'ch-shopee' ? 'Shopee' : m.channelId === 'ch-tokoped' ? 'Tokped' : 'TikTok'}
                                        </span>
                                        <div className="flex items-center gap-1.5">
                                          <span className="text-slate-500 font-mono text-[9px] hidden sm:inline" title={m.channelSku}>{m.channelSku.substring(0, 10)}..</span>
                                          <span className={`font-black ${isConnected ? 'text-indigo-600' : 'text-slate-400'}`}>
                                            {isConnected ? `${m.channelStock} Qty` : 'Offline'}
                                          </span>
                                        </div>
                                      </div>
                                    );
                                  })}
                                </div>
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                </div>

              </div>
            )}

            {/* VIEW 3: SIMULATED CHANNEL CONNECTORS */}
            {currentTab === 'channels' && (
              <div className="space-y-6">
                
                <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-sm leading-relaxed">
                  <h3 className="font-extrabold text-slate-900 text-sm mb-1">Omnichannel Synchronization Telemetry</h3>
                  <p className="text-xs text-slate-500 leading-normal">
                    Connect or disconnect simulated API endpoints. Turn off channel toggles to evaluate warning feedback, API quotas, and simulated stock isolation mechanisms. In "Connected" state, stock adjustments mapped above are instantly replicated.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {channels.map(ch => (
                    <div 
                      key={ch.id} 
                      className={`bg-white rounded-xl border p-5 shadow-sm transition-all flex flex-col justify-between h-64 ${
                        ch.status === 'connected' ? 'border-slate-200' : 'border-slate-200/50 opacity-75'
                      }`}
                    >
                      <div>
                        {/* Upper row header */}
                        <div className="flex items-center justify-between mb-4">
                          <span 
                            className="text-xs font-black uppercase px-2.5 py-0.5 rounded-full text-white" 
                            style={{ backgroundColor: ch.logoColor }}
                          >
                            {ch.name}
                          </span>
                          <span className={`inline-flex items-center gap-1 text-[10.5px] font-bold ${
                            ch.status === 'connected' ? 'text-emerald-600' : 'text-slate-400'
                          }`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${
                              ch.status === 'connected' ? 'bg-emerald-500 animate-pulse' : 'bg-slate-300'
                            }`} />
                            {ch.status === 'connected' ? 'Connected' : 'Disconnected'}
                          </span>
                        </div>

                        {/* Store Info */}
                        <h4 className="font-extrabold text-slate-900 truncate" title={ch.storeName}>
                          {ch.storeName}
                        </h4>
                        <div className="space-y-1.5 mt-3 text-xs text-slate-500 font-semibold">
                          <div className="flex justify-between">
                            <span>Avg Response latency:</span>
                            <span className="text-slate-800">{ch.avgResponseTime}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Sync Buffer Speed:</span>
                            <span className="text-slate-800">{ch.syncInterval}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Active Orders Logged:</span>
                            <span className="text-indigo-600 font-bold">{ch.orderCount} orders</span>
                          </div>
                        </div>

                        {/* Quota Bar */}
                        <div className="mt-4">
                          <div className="flex justify-between text-[10px] text-slate-400 font-mono mb-1">
                            <span>API Daily Limit:</span>
                            <span>{ch.quotaUsed}/{ch.quotaLimit} points</span>
                          </div>
                          <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-gradient-to-r transition-all duration-500" 
                              style={{ 
                                width: `${(ch.quotaUsed / ch.quotaLimit) * 100}%`,
                                backgroundColor: ch.logoColor 
                              }}
                            />
                          </div>
                        </div>
                      </div>

                      {/* Power switch button */}
                      <div className="pt-4 border-t border-slate-100 mt-4 flex items-center justify-between">
                        <span className="text-[10px] text-slate-400 font-mono">ID: {ch.id}</span>
                        <button
                          onClick={() => toggleChannelConnection(ch.id)}
                          className={`font-bold text-xs px-4 py-2 rounded-lg transition-colors cursor-pointer border ${
                            ch.status === 'connected'
                              ? 'bg-rose-50 text-rose-600 hover:bg-rose-100/50 border-rose-200'
                              : 'bg-indigo-600 text-white hover:bg-indigo-700 border-indigo-600 shadow-sm'
                          }`}
                        >
                          {ch.status === 'connected' ? 'Disconnect API' : 'Authenticate Integration'}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

              </div>
            )}

            {/* VIEW 4: ORDERS CONTROL PANEL & DYNAMIC THERMAL PRINTER */}
            {currentTab === 'orders' && (
              <div className="space-y-6">
                
                {/* TOOLBAR FILTERS */}
                <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-sm flex flex-wrap items-center justify-between gap-4">
                  <div className="flex flex-1 flex-col sm:flex-row w-full gap-3">
                    <div className="relative flex-1">
                      <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        placeholder="Search standard order / tracking ID / recipient name..."
                        value={orderSearch}
                        onChange={e => setOrderSearch(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 bg-slate-50 hover:bg-slate-100/50 focus:bg-white text-xs font-medium rounded-lg border border-slate-200 focus:outline-indigo-500 outline-none"
                      />
                    </div>
                    
                    {/* Marketplace Filter */}
                    <div className="relative">
                      <select
                        value={orderChannel}
                        onChange={e => setOrderChannel(e.target.value)}
                        className="pl-3 pr-8 py-2 bg-slate-50 text-xs font-semibold rounded-lg border border-slate-200 focus:outline-indigo-500 outline-none cursor-pointer"
                      >
                        <option value="All">All Marketplaces</option>
                        <option value="Shopee">Shopee</option>
                        <option value="Tokopedia">Tokopedia</option>
                        <option value="TikTok Shop">TikTok Shop</option>
                      </select>
                    </div>

                    {/* Status filter */}
                    <div className="relative">
                      <select
                        value={orderStatusFilter}
                        onChange={e => setOrderStatusFilter(e.target.value)}
                        className="pl-3 pr-8 py-2 bg-slate-50 text-xs font-semibold rounded-lg border border-slate-200 focus:outline-indigo-500 outline-none cursor-pointer"
                      >
                        <option value="All">All Statuses</option>
                        <option value="pending">Awaiting Process (Pending)</option>
                        <option value="processing">Packing (Processing)</option>
                        <option value="shipped">On Transit (Shipped)</option>
                        <option value="delivered">Completed (Delivered)</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </div>
                  </div>

                  <div className="text-slate-400 font-mono text-xs flex items-center gap-1">
                    <Database className="w-3.5 h-3.5" />
                    <span>Invoices: {orders.length} total</span>
                  </div>
                </div>

                {/* MAIN INWARD ORDERS GRID */}
                <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="border-b border-slate-100 bg-slate-50/50 text-slate-500 font-bold uppercase tracking-wider">
                          <th className="p-4">Order Identity</th>
                          <th className="p-4">Source Marketplace</th>
                          <th className="p-4">Customer Details</th>
                          <th className="p-4">Purchased Items</th>
                          <th className="p-4 text-right">Invoiced Amount</th>
                          <th className="p-4">Courier Resi</th>
                          <th className="p-4 text-center">Flow Milestone</th>
                          <th className="p-4 text-right">Actions Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-semibold text-slate-700">
                        {orders
                          .filter(ord => {
                            const matchSearch = ord.id.toLowerCase().includes(orderSearch.toLowerCase()) || 
                                                ord.customerName.toLowerCase().includes(orderSearch.toLowerCase()) ||
                                                (ord.trackingNumber && ord.trackingNumber.includes(orderSearch));
                            const matchChannel = orderChannel === 'All' || ord.channel === orderChannel;
                            const matchStatus = orderStatusFilter === 'All' || ord.status === orderStatusFilter;
                            return matchSearch && matchChannel && matchStatus;
                          })
                          .map(ord => (
                            <tr key={ord.id} className="hover:bg-slate-50/20">
                              <td className="p-4">
                                <span className="font-extrabold text-indigo-600 block">{ord.id}</span>
                                <span className="block text-[10px] text-slate-400 font-mono select-all font-semibold mt-0.5">{ord.channelOrderId}</span>
                                <span className="text-[9.5px] font-mono text-slate-400 block mt-1">Synced: {ord.syncedAt.substring(11, 16)} UTC</span>
                              </td>
                              <td className="p-4">
                                <span 
                                  className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold text-white shadow-sm"
                                  style={{ backgroundColor: 
                                    ord.channel === 'Shopee' ? '#EE4D2D' :
                                    ord.channel === 'Tokopedia' ? '#00AA5B' : '#000000'
                                  }}
                                >
                                  {ord.channel}
                                </span>
                              </td>
                              <td className="p-4">
                                <span className="font-extrabold text-slate-900 block">{ord.customerName}</span>
                                <span className="block text-[10.5px] font-mono text-slate-500 mt-0.5">{ord.customerPhone}</span>
                                <span id="cust-address-cell" className="text-[10px] text-slate-400 font-medium block truncate max-w-[200px]" title={ord.shippingAddress}>
                                  {ord.shippingAddress}
                                </span>
                              </td>
                              <td className="p-4">
                                <div className="space-y-1">
                                  {ord.items.map((item, idx) => (
                                    <div key={idx} className="text-xs">
                                      <span className="font-bold text-slate-800">{item.productName}</span>
                                      <span className="text-indigo-600 font-black"> x{item.quantity}</span>
                                      <span className="block text-[10px] text-slate-400 font-mono">SKU: {item.sku}</span>
                                    </div>
                                  ))}
                                </div>
                              </td>
                              <td className="p-4 text-right font-black text-slate-950">
                                Rp {ord.totalAmount.toLocaleString('id-ID')}
                              </td>
                              <td className="p-4">
                                <span className="font-bold text-slate-800 block">{ord.courier}</span>
                                <span className="block text-[10.5px] font-mono text-indigo-600 select-all font-bold mt-0.5">
                                  {ord.trackingNumber || 'Awaiting resi..'}
                                </span>
                              </td>
                              <td className="p-4 text-center">
                                <span className={`inline-flex px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                                  ord.status === 'pending' ? 'bg-amber-100 text-amber-700' :
                                  ord.status === 'processing' ? 'bg-blue-100 text-blue-700 animate-pulse' :
                                  ord.status === 'shipped' ? 'bg-indigo-100 text-indigo-700' :
                                  ord.status === 'delivered' ? 'bg-emerald-100 text-emerald-700' :
                                  'bg-slate-100 text-slate-400'
                                }`}>
                                  {ord.status === 'pending' ? 'Awaiting Pack' :
                                   ord.status === 'processing' ? 'Packing' :
                                   ord.status === 'shipped' ? 'In Transit' :
                                   ord.status === 'delivered' ? 'Completed' : 'Cancelled'}
                                </span>
                              </td>
                              <td className="p-4 text-right">
                                <div className="flex items-center justify-end gap-1.5">
                                  
                                  {/* PRINT LABEL ACTION */}
                                  <button
                                    onClick={() => setActiveOrderLabel(ord)}
                                    className="bg-slate-100 hover:bg-slate-200 text-slate-700 p-2 rounded-lg border border-slate-200 cursor-pointer"
                                    title="View Shipping barcode label"
                                  >
                                    <Printer className="w-3.5 h-3.5" />
                                  </button>

                                  {/* PROCESS ORDER STATE ADVANCEMENT */}
                                  {ord.status !== 'delivered' && ord.status !== 'cancelled' && (
                                    <button
                                      onClick={() => advanceOrderStatus(ord.id)}
                                      className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[10.5px] px-3 py-1.5 rounded-lg cursor-pointer flex items-center gap-1 shadow-sm"
                                    >
                                      <span>
                                        {ord.status === 'pending' && 'Pack'}
                                        {ord.status === 'processing' && 'Ship'}
                                        {ord.status === 'shipped' && 'Deliver'}
                                      </span>
                                      <ChevronRight className="w-3 h-3" />
                                    </button>
                                  )}

                                  {ord.status === 'pending' && (
                                    <button
                                      onClick={() => cancelSimulatedOrder(ord.id)}
                                      className="bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs p-2 rounded-lg cursor-pointer"
                                      title="Cancel simulated order"
                                    >
                                      <X className="w-3.5 h-3.5" />
                                    </button>
                                  )}

                                </div>
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                </div>

              </div>
            )}

            {/* VIEW 5: SINCRO AI EXPERT CONSULTANT */}
            {currentTab === 'ai-copilot' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full">
                
                {/* LEFT CONTEXT SELECTION COLUMN */}
                <div className="space-y-5">
                  <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-sm leading-relaxed">
                    <h3 className="font-extrabold text-slate-900 text-sm mb-1.5 flex items-center gap-1.5">
                      <Sparkles className="w-4.5 h-4.5 text-indigo-500 animate-spin" />
                      Sincro Intelligent Sandbox AI
                    </h3>
                    <p className="text-xs text-slate-500 leading-normal">
                      Sincro ERP auto-embeds an instant copy assistant. In this offline simulation, Sincro has pre-loaded optimized sales logs matching Southeast Asian marketplaces. Select any prompt preset below to generate instant copy!
                    </p>
                  </div>

                  {/* PRESET CHEVRON CONSOLE ACTIONS */}
                  <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-sm">
                    <h4 className="text-[10.5px] font-black uppercase tracking-wider text-slate-400 mb-3.5">
                      Operational Presets
                    </h4>
                    <div className="space-y-2.5">
                      <button
                        onClick={() => {
                          setAiInput('Optimize my master inventory stock levels');
                        }}
                        className="w-full text-left bg-slate-50 hover:bg-indigo-50 border border-slate-200/60 hover:border-indigo-200 p-3 rounded-lg text-xs font-semibold text-slate-700 hover:text-indigo-800 transition-all flex items-center justify-between"
                      >
                        <span>📊 Stock Optimization Report</span>
                        <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                      </button>
                      <button
                        onClick={() => {
                          setAiInput('Tell me standard Indonesia SEO listing title templates');
                        }}
                        className="w-full text-left bg-slate-50 hover:bg-indigo-50 border border-slate-200/60 hover:border-indigo-200 p-3 rounded-lg text-xs font-semibold text-slate-700 hover:text-indigo-800 transition-all flex items-center justify-between"
                      >
                        <span>📝 Shopee SEO Title Creator</span>
                        <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                      </button>
                      <button
                        onClick={() => {
                          setAiInput('Write automated Shopee customer reply for delayed courier shipment');
                        }}
                        className="w-full text-left bg-slate-50 hover:bg-indigo-50 border border-slate-200/60 hover:border-indigo-200 p-3 rounded-lg text-xs font-semibold text-slate-700 hover:text-indigo-800 transition-all flex items-center justify-between"
                      >
                        <span>💬 Late shipment reply templates</span>
                        <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* MAIN CONVERSATIONAL CHAT SCREEN */}
                <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200/80 shadow-sm flex flex-col justify-between h-[32rem]">
                  
                  {/* Chat Header */}
                  <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center font-bold text-white shadow">
                        🤖
                      </div>
                      <div>
                        <span className="font-extrabold text-slate-900 block text-xs">Sincro Intelligent Copilot</span>
                        <span className="block text-[10px] text-emerald-500 font-bold">● Active Advisor Session</span>
                      </div>
                    </div>
                    <button 
                      onClick={() => setAiHistory([{
                        role: 'assistant',
                        content: 'Chat session restarted. Let\'s write product listings or optimize Tokopedia inventory maps!',
                        timestamp: '02:11'
                      }])}
                      className="text-[10px] bg-slate-100 hover:bg-slate-200/80 px-2 py-1.5 rounded font-bold text-slate-600 cursor-pointer"
                    >
                      Clear Log
                    </button>
                  </div>

                  {/* Chat History */}
                  <div className="flex-1 overflow-y-auto p-5 space-y-4 font-normal leading-relaxed text-slate-700 text-xs">
                    {aiHistory.map((item, idx) => (
                      <div key={idx} className={`flex gap-3 max-w-[85%] ${item.role === 'user' ? 'ml-auto flex-row-reverse' : ''}`}>
                        <div className={`w-6.5 h-6.5 rounded-full flex items-center justify-center shrink-0 font-bold ${
                          item.role === 'user' ? 'bg-indigo-100 text-indigo-700 text-[10px]' : 'bg-slate-100 text-[11px]'
                        }`}>
                          {item.role === 'user' ? <User className="w-3.5 h-3.5" /> : 'S'}
                        </div>
                        <div className={`p-4 rounded-xl shadow-sm border ${
                          item.role === 'user' 
                            ? 'bg-indigo-600 text-white rounded-tr-none border-indigo-500' 
                            : 'bg-slate-50 text-slate-800 rounded-tl-none border-slate-100'
                        }`}>
                          <div className="whitespace-pre-line leading-relaxed select-text font-medium">
                            {item.content}
                          </div>
                          <span className={`block text-[9px] mt-2 text-right ${item.role === 'user' ? 'text-indigo-200' : 'text-slate-400 font-mono'}`}>
                            {item.timestamp} UTC
                          </span>
                        </div>
                      </div>
                    ))}
                    
                    {/* Simulated typing status */}
                    {aiIsTyping && (
                      <div className="flex gap-3 max-w-[85%]">
                        <div className="w-6.5 h-6.5 rounded-full bg-slate-100 flex items-center justify-center shrink-0 font-bold">
                          S
                        </div>
                        <div className="bg-slate-50 p-4 rounded-xl rounded-tl-none border border-slate-100 text-slate-400">
                          <span className="animate-pulse">Thinking & mapping stores...</span>
                        </div>
                      </div>
                    )}
                    <div ref={chatEndRef} />
                  </div>

                  {/* Input form */}
                  <form onSubmit={handleAiQuerySubmit} className="p-4 border-t border-slate-100 flex gap-2 shrink-0">
                    <input
                      type="text"
                      placeholder="Type your query: 'Optimize my warehouses' or 'Write Shopee shipment reply'..."
                      value={aiInput}
                      onChange={e => setAiInput(e.target.value)}
                      className="flex-1 px-3 py-2 bg-slate-50 text-xs font-semibold rounded-lg border border-slate-200 focus:bg-white focus:outline-indigo-500 outline-none"
                    />
                    <button
                      type="submit"
                      className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg px-4 flex items-center justify-center cursor-pointer shadow"
                    >
                      <Send className="w-3.5 h-3.5" />
                    </button>
                  </form>
                </div>

              </div>
            )}

          </div>
        </main>
      </div>

      {/* MODAL WINDOW 1: NEW PRODUCT ENTRY */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-xl shadow-2xl border border-slate-200/80 max-w-lg w-full overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <h3 className="font-extrabold text-slate-900 text-sm">Add New Master catalog Item (SKU Mapping)</h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4.5 h-4.5" />
              </button>
            </div>
            
            <form onSubmit={handleCreateProduct} className="p-6 space-y-4 text-xs font-semibold text-slate-700">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block mb-1.5 text-slate-500 uppercase tracking-wide">Master Product Name</label>
                  <input
                    type="text"
                    required
                    value={newProdName}
                    onChange={e => setNewProdName(e.target.value)}
                    placeholder="e.g. Erigo Coach Jacket Classic Black"
                    className="w-full px-3 py-2.5 bg-slate-50/50 rounded-lg border border-slate-200 focus:bg-white focus:outline-indigo-500 outline-none font-medium text-slate-800"
                  />
                </div>
                <div>
                  <label className="block mb-1.5 text-slate-500 uppercase tracking-wide text-[10px]">Master SKU Code</label>
                  <input
                    type="text"
                    required
                    value={newProdSku}
                    onChange={e => setNewProdSku(e.target.value)}
                    placeholder="e.g. ERG-JKT-BLK"
                    className="w-full px-3 py-2.5 bg-slate-50/50 rounded-lg border border-slate-200 focus:bg-white focus:outline-indigo-500 outline-none font-mono text-slate-800"
                  />
                </div>
                <div>
                  <label className="block mb-1.5 text-slate-500 uppercase tracking-wide text-[10px]">Product Category</label>
                  <select
                    value={newProdCategory}
                    onChange={e => setNewProdCategory(e.target.value)}
                    className="w-full px-3 py-2.5 bg-slate-50/50 rounded-lg border border-slate-200 focus:bg-white focus:outline-indigo-500 outline-none cursor-pointer text-slate-800 font-medium"
                  >
                    <option value="Travel & Backpacks">Travel & Backpacks</option>
                    <option value="Apparel & Fashion">Apparel & Fashion</option>
                    <option value="Consumer Electronics">Consumer Electronics</option>
                    <option value="Shoes & Footwear">Shoes & Footwear</option>
                    <option value="Food & Beverages">Food & Beverages</option>
                  </select>
                </div>
                <div>
                  <label className="block mb-1.5 text-slate-500 uppercase tracking-wide text-[10px]">Production Cost (costPrice)</label>
                  <input
                    type="number"
                    min="100"
                    value={newProdCost}
                    onChange={e => setNewProdCost(Number(e.target.value))}
                    className="w-full px-3 py-2.5 bg-slate-50/50 rounded-lg border border-slate-200 focus:bg-white focus:outline-indigo-500 outline-none font-mono text-slate-800"
                  />
                </div>
                <div>
                  <label className="block mb-1.5 text-slate-500 uppercase tracking-wide text-[10px]">Selling Price (Rp IDR)</label>
                  <input
                    type="number"
                    min="100"
                    value={newProdPrice}
                    onChange={e => setNewProdPrice(Number(e.target.value))}
                    className="w-full px-3 py-2.5 bg-slate-50/50 rounded-lg border border-slate-200 focus:bg-white focus:outline-indigo-500 outline-none font-mono text-slate-800"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block mb-1.5 text-slate-500 uppercase tracking-wide text-[10px]">Initial Master Stock Quantity</label>
                  <input
                    type="number"
                    min="0"
                    value={newProdStock}
                    onChange={e => setNewProdStock(Number(e.target.value))}
                    className="w-full px-3 py-2.5 bg-slate-50/50 rounded-lg border border-slate-200 focus:bg-white focus:outline-indigo-500 outline-none font-mono text-slate-800"
                  />
                </div>
              </div>

              <div className="bg-indigo-50/50 p-3.5 rounded-lg border border-indigo-100 text-indigo-800">
                <span className="font-extrabold block text-[10.5px] uppercase mb-1">⚡ Dynamic Mapping Engine</span>
                <p className="font-medium text-[10.5px] leading-relaxed text-indigo-700">
                  Clicking "Synthesize Product" will create individual SKU mapping rules on connected stores (Shopee, Tokopedia, TikTok Shop) with automatic sync buffers enabled.
                </p>
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-end gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-lg px-4 py-2.5 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg px-5 py-2.5 cursor-pointer shadow-sm"
                >
                  Synthesize Product
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL WINDOW 2: COMPLIANT THERMAL PACKAGING POSTAGE LABEL PRINTER */}
      {activeOrderLabel && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-xl shadow-2xl border border-slate-200/80 max-w-md w-full overflow-hidden">
            <div className="px-5 py-3 border-b border-slate-100 bg-slate-50/40 flex justify-between items-center shrink-0">
              <span className="font-extrabold text-slate-900 text-xs">Dynamic Thermal Label Preview</span>
              <button onClick={() => setActiveOrderLabel(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4.5 h-4.5" />
              </button>
            </div>

            {/* Premium thermal label format */}
            <div className="p-6 flex flex-col items-center">
              <div 
                id="thermal-label-canvas" 
                className="w-full bg-white border-2 border-dashed border-slate-900 rounded p-4 font-mono select-text leading-relaxed text-[11px] text-black"
                style={{ fontFamily: "'JetBrains Mono', monospace" }}
              >
                {/* Header info */}
                <div className="flex justify-between items-center border-b-2 border-black pb-2 mb-2">
                  <span className="text-sm font-black tracking-tighter uppercase px-2 py-0.5 border-2 border-black">
                    {activeOrderLabel.channel} Label
                  </span>
                  <span className="font-extrabold text-right">REGULER</span>
                </div>

                {/* Tracking bar */}
                <div className="flex flex-col items-center justify-center py-4 border-b border-black">
                  {/* Styled mock barcode visual representation */}
                  <div className="w-full h-11 bg-black flex gap-0.5 px-3 py-1 overflow-hidden shrink-0">
                    <div className="w-1.5 h-full bg-white shrink-0" />
                    <div className="w-2.5 h-full bg-white shrink-0" />
                    <div className="w-1 h-full bg-white shrink-0" />
                    <div className="w-3.5 h-full bg-white shrink-0" />
                    <div className="w-1.5 h-full bg-white shrink-0" />
                    <div className="w-0.5 h-full bg-white shrink-0" />
                    <div className="w-2 h-full bg-white shrink-0" />
                    <div className="w-1 h-full bg-white shrink-0" />
                    <div className="w-0.5 h-full bg-white shrink-0" />
                    <div className="w-3 h-full bg-white shrink-0" />
                    <div className="w-1 h-full bg-white shrink-0" />
                    <div className="w-1.5 h-full bg-white shrink-0" />
                    <div className="w-0.5 h-full bg-white shrink-0" />
                    <div className="w-3.5 h-full bg-white shrink-0" />
                    <div className="w-1 h-full bg-white shrink-0" />
                    <div className="w-2 h-full bg-white shrink-0" />
                    <div className="w-1 h-full bg-white shrink-0" />
                    <div className="w-0.5 h-full bg-white shrink-0" />
                    <div className="w-3 h-full bg-white shrink-0" />
                    <div className="w-1.5 h-full bg-white shrink-0" />
                    <div className="w-2 h-full bg-white shrink-0" />
                    <div className="w-1 h-full bg-white shrink-0" />
                    <div className="w-0.5 h-full bg-white shrink-0" />
                    <div className="w-3 h-full bg-white shrink-0" />
                  </div>
                  <span className="font-extrabold tracking-widest text-[12px] block mt-1">
                    {activeOrderLabel.trackingNumber || 'AWAITING_TRACKING_NO'}
                  </span>
                </div>

                {/* Recipient Details */}
                <div className="py-2.5 border-b border-black text-[10.5px]">
                  <strong className="block mb-0.5">RECIPIENT: {activeOrderLabel.customerName}</strong>
                  <span className="block mb-1">{activeOrderLabel.customerPhone}</span>
                  <p className="leading-snug text-[10px] uppercase font-medium">{activeOrderLabel.shippingAddress}</p>
                </div>

                {/* Sender details */}
                <div className="py-2.5 border-b border-black text-[10px]">
                  <strong>SENDER: SINCRO LOGISTICS HUB</strong>
                  <span className="block text-slate-600">Tel: +62 21-8884-9302 (Kuningan, Jakarta)</span>
                </div>

                {/* Items listing */}
                <div className="py-2">
                  <span className="font-bold uppercase tracking-wide block mb-1">Package Contents:</span>
                  <table className="w-full text-left text-[10px]">
                    <tbody>
                      {activeOrderLabel.items.map((item, idx) => (
                        <tr key={idx}>
                          <td className="py-0.5 font-bold">{item.productName.substring(0, 30)}..</td>
                          <td className="py-0.5 text-right font-extrabold pr-2">QTY: {item.quantity}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Dynamic stamp footer */}
                <div className="border-t border-black pt-2.5 mt-2 flex justify-between text-[8px] text-slate-500 font-mono">
                  <span>Sincro OMS - Inv Ref: {activeOrderLabel.id}</span>
                  <span>Print Date: 2026-06-05</span>
                </div>
              </div>

              {/* ACTION TOGGLE */}
              <div className="w-full pt-4 mt-1 flex gap-2 shrink-0 justify-end">
                <button
                  onClick={() => setActiveOrderLabel(null)}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-lg px-4 py-2.5 cursor-pointer text-xs"
                >
                  Close Preview
                </button>
                <button
                  onClick={() => {
                    showToast(`Shipping label for order ${activeOrderLabel.id} dispatched to physical thermal system.`, 'success');
                    setActiveOrderLabel(null);
                  }}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg px-5 py-2.5 cursor-pointer text-xs shadow-sm"
                >
                  Print To Hardware
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
