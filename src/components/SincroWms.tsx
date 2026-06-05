import React, { useState, useEffect } from 'react';
import {
  Package,
  Layers,
  Search,
  RefreshCw,
  TrendingUp,
  TrendingDown,
  ArrowRightLeft,
  ChevronRight,
  ClipboardList,
  CheckCircle,
  AlertTriangle,
  MoveUp,
  Inbox,
  Truck,
  Printer,
  Barcode,
  Grid,
  MapPin,
  Clock,
  HelpCircle,
  MessageSquare,
  ArrowRight,
  Plus,
  Sliders,
  Check,
  X
} from 'lucide-react';
import { MasterProduct, Order, NotificationLog, MarketplaceChannel } from '../types';

interface SincroWmsProps {
  products: MasterProduct[];
  setProducts: React.Dispatch<React.SetStateAction<MasterProduct[]>>;
  orders: Order[];
  setOrders: React.Dispatch<React.SetStateAction<Order[]>>;
  channels: MarketplaceChannel[];
  setChannels: React.Dispatch<React.SetStateAction<MarketplaceChannel[]>>;
  addLog: (message: string, source?: string, type?: 'info' | 'success' | 'warn' | 'error') => void;
  showToast: (message: string, type?: 'success' | 'info' | 'warn') => void;
}

interface WarehouseData {
  id: string;
  name: string;
  code: string;
  address: string;
  inboundToday: number;
  outboundToday: number;
  abnormalItems: number;
  safetyStockCount: number;
}

const WAREHOUSES: WarehouseData[] = [
  {
    id: 'w-jkt',
    name: 'Jakarta Central Warehouse (JKT-01)',
    code: 'JKT-01',
    address: 'Kawasan Industri Pulogadung Blok B, Jaktim',
    inboundToday: 179,
    outboundToday: 30,
    abnormalItems: 2,
    safetyStockCount: 450
  },
  {
    id: 'w-sub',
    name: 'Surabaya Fulfillment Center (SUB-02)',
    code: 'SUB-02',
    address: 'Kawasan industri Rungkut Block C, Surabaya',
    inboundToday: 84,
    outboundToday: 12,
    abnormalItems: 0,
    safetyStockCount: 220
  },
  {
    id: 'w-mdn',
    name: 'Medan Logistics Hub (MDN-03)',
    code: 'MDN-03',
    address: 'Tanjung Morawa Km 12.5, Medan',
    inboundToday: 45,
    outboundToday: 5,
    abnormalItems: 1,
    safetyStockCount: 150
  }
];

export default function SincroWms({
  products,
  setProducts,
  orders,
  setOrders,
  channels,
  setChannels,
  addLog,
  showToast
}: SincroWmsProps) {
  // Warehouse selector state
  const [selectedWarehouseId, setSelectedWarehouseId] = useState<string>('w-jkt');
  const activeWh = WAREHOUSES.find(w => w.id === selectedWarehouseId) || WAREHOUSES[0];

  // Internal tab state for the WMS workspace
  // 'homepage' (dashboard), 'manual-inbound', 'scan-and-pack', 'stocktaking', 'statistic-report'
  const [wmsTab, setWmsTab] = useState<string>('homepage');
  const [sidebarSearch, setSidebarSearch] = useState('');

  // Manual Inbound Form states
  const [inboundSku, setInboundSku] = useState('');
  const [inboundQty, setInboundQty] = useState(10);
  const [inboundLocation, setInboundLocation] = useState('Aisle A-04');
  const [inboundNote, setInboundNote] = useState('');

  // Scan and Pack states
  const [packSearchQuery, setPackSearchQuery] = useState('');
  const [scanningOrderId, setScanningOrderId] = useState('');
  const [isPackingAnimation, setIsPackingAnimation] = useState(false);
  const [packedOrderRef, setPackedOrderRef] = useState<string | null>(null);

  // Stocktaking audit states
  const [stocktakingSearch, setStocktakingSearch] = useState('');
  const [auditQuantities, setAuditQuantities] = useState<{ [sku: string]: number }>({});
  const [auditCompleted, setAuditCompleted] = useState<string[]>([]);

  // Help support system queries
  const [helpSearch, setHelpSearch] = useState('');
  const [activeHelpArticle, setActiveHelpArticle] = useState<string | null>(null);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatMessage, setChatMessage] = useState('');
  const [chatDialog, setChatDialog] = useState<Array<{ sender: 'user' | 'support'; text: string; time: string }>>([
    { sender: 'support', text: 'Hello! Welcome to Sincro WMS VIP Enterprise support. How can I assist you with warehouse shelf placement or waybill configuration today?', time: '02:15' }
  ]);

  // Loading refresh effect
  const [isRefreshingStats, setIsRefreshingStats] = useState(false);
  const handleRefreshStats = () => {
    setIsRefreshingStats(true);
    setTimeout(() => {
      setIsRefreshingStats(false);
      showToast(`Recalculated safety levels for ${activeWh.name} successfully.`, 'success');
      addLog(`WMS AUDIT: Refreshed inventory metrics on ${activeWh.code} location arrays.`, 'Sincro WMS', 'info');
    }, 450);
  };

  // Setup initial quantities for audit panel when products change
  useEffect(() => {
    const qtys: { [sku: string]: number } = {};
    products.forEach(p => {
      qtys[p.sku] = p.masterStock;
    });
    setAuditQuantities(qtys);
  }, [products]);

  // Dynamic values depending on warehouse selection to simulate separate inventory divisions
  const getWarehouseScopedCount = (metric: 'pending' | 'processing' | 'abnormal' | 'dispatched') => {
    const coefficient = selectedWarehouseId === 'w-jkt' ? 1.0 : selectedWarehouseId === 'w-sub' ? 0.5 : 0.2;
    if (metric === 'pending') {
      return Math.max(1, Math.round(orders.filter(o => o.status === 'pending').length * coefficient));
    }
    if (metric === 'processing') {
      return Math.round(orders.filter(o => o.status === 'processing').length * coefficient);
    }
    if (metric === 'abnormal') {
      return activeWh.abnormalItems;
    }
    if (metric === 'dispatched') {
      return Math.round(activeWh.outboundToday + orders.filter(o => o.status === 'shipped' || o.status === 'delivered').length * coefficient);
    }
    return 0;
  };

  // Perform a manual warehouse inventory inbound
  const handleInboundSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inboundSku) {
      showToast('Please select a catalog SKU to inbound.', 'warn');
      return;
    }

    const prod = products.find(p => p.sku === inboundSku);
    if (!prod) return;

    const qtyNumber = Number(inboundQty);
    const beforeStock = prod.masterStock;
    const afterStock = beforeStock + qtyNumber;

    // 1. Update master state
    setProducts(prev =>
      prev.map(p => {
        if (p.id === prod.id) {
          // Increment stock maps
          const updatedMappings = p.mappings.map(m => ({
            ...m,
            channelStock: m.channelStock + qtyNumber,
            status: 'unsynced' as const // Marks for automatic OMS replication sweep
          }));
          return {
            ...p,
            masterStock: afterStock,
            mappings: updatedMappings
          };
        }
        return p;
      })
    );

    // Write audit log
    addLog(`WMS RECIEVING: Manual inbound completed for ${prod.sku}. Stock raised from ${beforeStock} -> ${afterStock} U at location [${inboundLocation}] (${activeWh.code}).`, 'WMS Inbound', 'success');
    showToast(`Inbounded ${qtyNumber} units into ${activeWh.code}! Sincro ERP will now propagate changes.`, 'success');

    // Reset forms and trigger automatic channel replication simulation background sweep
    setInboundQty(10);
    setInboundNote('');
    addLog(`PROPAGATION SWEEP: Sincro Omnichannel engine deploying updated balance (${afterStock}) to active marketplaces in 1.4s...`, 'Sincro OMS', 'info');

    // Trigger sequential shop sync logs in 1 second
    setTimeout(() => {
      prod.mappings.forEach((m, idx) => {
        setTimeout(() => {
          setProducts(current =>
            current.map(p => {
              if (p.id === prod.id) {
                return {
                  ...p,
                  mappings: p.mappings.map(mapItem => {
                    if (mapItem.channelId === m.channelId) {
                      return { ...mapItem, status: 'synced' as const };
                    }
                    return mapItem;
                  })
                };
              }
              return p;
            })
          );
          addLog(`SYNCED: Mapped channel [${m.storeName}] updated to match ${afterStock} physical units.`, m.storeName, 'success');
        }, (idx + 1) * 350);
      });
    }, 1000);
  };

  // Execute secondary sorting packing sequence
  const executeScanAndPack = (orderId: string) => {
    const o = orders.find(ord => ord.id === orderId);
    if (!o) return;

    setScanningOrderId(orderId);
    setIsPackingAnimation(true);
    setPackedOrderRef(null);

    addLog(`PACKAGING MACHINE: Scan validated. Wrapping Order [${o.id}] items: ${o.items.map(i => i.sku).join(', ')}`, 'WMS Outbound', 'info');

    setTimeout(() => {
      setIsPackingAnimation(false);
      setScanningOrderId('');
      setPackedOrderRef(orderId);

      // Advance state in OMS as well!
      setOrders(current =>
        current.map(item => {
          if (item.id === orderId) {
            let nextState = item.status;
            if (item.status === 'pending') nextState = 'processing';
            else if (item.status === 'processing') nextState = 'shipped';

            return {
              ...item,
              status: nextState,
              trackingNumber: item.trackingNumber || `SPX${Math.floor(100000000 + Math.random() * 900000000)}`
            };
          }
          return item;
        })
      );

      // Trigger automatic printer waybill output
      addLog(`WAYBILL AUTO-PRINTER: Hotway label compiled and printed for ${o.id}. Dispatched via ${o.courier} from ${activeWh.code}.`, 'Zebra ZD420', 'success');
      showToast(`Order ${o.id} successfully packed. Thermal labels dispatched to printer queue.`, 'success');
    }, 1200);
  };

  // Perform physical audit stocktaking
  const handleAuditReconcile = (sku: string) => {
    const targetVal = auditQuantities[sku];
    if (targetVal === undefined) return;

    const prod = products.find(p => p.sku === sku);
    if (!prod) return;

    const oldQty = prod.masterStock;
    const diff = targetVal - oldQty;

    setProducts(current =>
      current.map(p => {
        if (p.sku === sku) {
          return {
            ...p,
            masterStock: targetVal,
            mappings: p.mappings.map(m => ({ ...m, channelStock: targetVal, status: 'unsynced' as const }))
          };
        }
        return p;
      })
    );

    setAuditCompleted(prev => [...prev, sku]);
    showToast(`Stock verified: ${sku} adjusted to ${targetVal} units.`, 'success');
    addLog(`WMS STOCKTAKE: Reconciled physical auditing for ${sku}. Diff: ${diff > 0 ? '+' : ''}${diff} units. Balanced stock registered in ${activeWh.code}.`, 'Stock Audit', 'success');

    // Trigger sync replication block
    setTimeout(() => {
      setProducts(current =>
        current.map(p => {
          if (p.sku === sku) {
            return {
              ...p,
              mappings: p.mappings.map(m => ({ ...m, status: 'synced' as const }))
            };
          }
          return p;
        })
      );
      addLog(`REPLICATED DELTA: Adjusted Stock level (${targetVal}) successfully propagated safely to multichannel listings.`, 'Sincro OMS', 'info');
    }, 800);
  };

  // VIP Help Search simulation
  const helpArticles = [
    { title: 'How to configure Zebra thermal Waybill printer output on port 3000?', text: 'To bind the Waybill templates directly to local Bluetooth or USB Zebra labels printers, ensure that the Sincro desktop proxy is active and listening on port 3000. Open Settings > Thermal Waybill config, select ZPL Format output, and hit Link. Ensure target paper margins are set to 100mm x 150mm.' },
    { title: 'Splitting outbound Wave templates matching J&T courier slots', text: 'To generate courier-specific Wave picking bills: Go to Wave Shipping > Generate Wave > Filter by Courier (e.g. choose "J&T Express"). This partitions your To-Be-Processed orders into optimized path batches matching the courier pickup schedule.' },
    { title: 'Setting safety threshold targets when master shelves go low', text: 'In Sincro OMS config settings, set low stock safety parameters to warning thresholds. When your physical warehouse contains fewer than 10 units, it will automatically transmit a stock depletion check. Sincro WMS automatically creates replenishment alarms.' },
    { title: 'Connecting multi-platform Lazada sandbox endpoints', text: 'To complete sandboxed simulations, connect a store using Lazada API partner keying. Make sure callback webhooks point to your specific secure port 3000 SSL URI.' }
  ];

  const filteredArticles = helpArticles.filter(art =>
    art.title.toLowerCase().includes(helpSearch.toLowerCase()) ||
    art.text.toLowerCase().includes(helpSearch.toLowerCase())
  );

  // Send a message to the VIP Chat Support
  const handleSendChatMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatMessage.trim()) return;

    const userText = chatMessage.trim();
    setChatMessage('');

    const time = new Date().toTimeString().split(' ')[0].substring(0, 5);

    // Append user message
    setChatDialog(prev => [...prev, { sender: 'user', text: userText, time }]);

    // Support auto reply
    setTimeout(() => {
      const responses = [
        "That makes total sense! I have recorded this inquiry on your VIP profile. For stock taking differences, always execute 'Library Operation > Stocktaking' to enforce reconciliation deltas across Tokopedia and Shopee instantly.",
        "Understood! JKT-01 is configured as your dispatch hub. If order packages are flagged as 'Abnormal Outbound', verify if their postage zip codes match active J&T parcel regulations.",
        "Excellent query! Yes, our server-side API integrates directly with your physical barcode scanners. Simply focus the 'Scan and Pack' input and scan standard 1D/2D waybill barcodes!"
      ];
      const supportReply = responses[Math.floor(Math.random() * responses.length)];
      setChatDialog(prev => [...prev, { sender: 'support', text: supportReply, time }]);
    }, 850);
  };

  // Sidebar menus modeled from Screenshots 1 & 2
  const sidebarMenuGroups = [
    {
      groupName: 'Dashboard',
      items: [
        { id: 'homepage', label: 'Homepage', icon: Grid }
      ]
    },
    {
      groupName: 'Inbound Management',
      items: [
        { id: 'received-inbound', label: 'Product Received Inbound', icon: Inbox },
        { id: 'manual-inbound', label: 'Manual Inbound (Interactive)', icon: Plus, highlight: true },
        { id: 'inbound-transfer', label: 'Inbound Transfer', icon: ArrowRightLeft },
        { id: 'inbound-return', label: 'Inbound Return', icon: ClipboardList }
      ]
    },
    {
      groupName: 'Outbound Management',
      items: [
        { id: 'scan-and-pack', label: 'Scan and Pack (Interactive)', icon: Barcode, highlight: true },
        { id: 'abnormal-package', label: 'Abnormal Package Outbound', icon: AlertTriangle },
        { id: 'package-outbound', label: 'Package Outbound Outlay', icon: Truck }
      ]
    },
    {
      groupName: 'Wave Shipping',
      items: [
        { id: 'generate-wave', label: 'Generate Outbound Wave', icon: Layers },
        { id: 'secondary-sorting', label: 'Secondary Sorting Process', icon: Sliders }
      ]
    },
    {
      groupName: 'Library Operation & Stocktaking',
      items: [
        { id: 'stocktaking', label: 'Stocktaking Auditing (Interactive)', icon: ClipboardList, highlight: true },
        { id: 'location-transfer', label: 'Location Shelf Transfer', icon: ArrowRightLeft }
      ]
    }
  ];

  return (
    <div className="bg-slate-50 min-h-screen text-slate-800 flex flex-col md:flex-row rounded-3xl overflow-hidden border border-slate-200/80 shadow-2xl animate-fade-in">
      
      {/* 1. Sincro WMS Sidebar (Custom white & violet theme modeled from screenshots 1 & 2) */}
      <aside className="w-full md:w-[270px] bg-white border-r border-slate-200 flex flex-col p-4 shrink-0 shadow-sm">
        
        {/* Brand identity wrapper */}
        <div className="flex items-center gap-2.5 pb-4.5 border-b border-rose-50/10 mb-4 pl-1">
          <div className="w-10 h-10 rounded-xl bg-violet-600 shadow-md shadow-violet-100 flex items-center justify-center text-white font-extrabold animate-pulse">
            <Package className="w-5.5 h-5.5" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-[#3B0764] text-sm tracking-tight font-sans uppercase">Sincro WMS</span>
              <span className="bg-violet-50 text-violet-700 text-[8.5px] font-black px-1.5 py-0.5 rounded uppercase border border-violet-100 font-mono tracking-widest scale-90">
                PRO
              </span>
            </div>
            <p className="text-[10px] text-slate-400 font-medium font-sans">Warehouse Execution Matrix Panel</p>
          </div>
        </div>

        {/* Sidebar directory filter search */}
        <div className="relative mb-4">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
          <input
            type="text"
            placeholder="Search active menus..."
            value={sidebarSearch}
            onChange={e => setSidebarSearch(e.target.value)}
            className="w-full bg-slate-50 pl-8 pr-3 py-1.5 select-text rounded-lg border border-slate-200 text-[11px] font-semibold text-slate-700 focus:bg-white focus:outline-violet-500 placeholder-slate-400"
          />
        </div>

        {/* Dynamic Sidebar Group Navigator */}
        <div className="flex-1 overflow-y-auto space-y-4 max-h-[580px] pr-1 scrollbar-thin">
          {sidebarMenuGroups.map(group => {
            const matchedItems = group.items.filter(it =>
              it.label.toLowerCase().includes(sidebarSearch.toLowerCase())
            );
            if (matchedItems.length === 0) return null;

            return (
              <div key={group.groupName} className="space-y-1">
                <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest block pl-2 mb-1.5">
                  {group.groupName}
                </span>
                <div className="space-y-0.5">
                  {matchedItems.map(item => {
                    const Icon = item.icon;
                    const isActive = wmsTab === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => {
                          setWmsTab(item.id);
                          if (item.id !== 'homepage' && item.id !== 'manual-inbound' && item.id !== 'scan-and-pack' && item.id !== 'stocktaking') {
                            showToast(`Mock routing: '${item.label}' successfully simulated in client-side preview!`, 'info');
                          }
                        }}
                        className={`w-full text-left font-bold rounded-lg px-2.5 py-2 text-[11px] tracking-tight transition-all cursor-pointer flex items-center gap-2 ${
                          isActive
                            ? 'bg-violet-600 text-white font-black shadow shadow-violet-100'
                            : item.highlight
                            ? 'text-violet-600 hover:bg-violet-50/70 bg-violet-50/30 border border-transparent hover:border-violet-150'
                            : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 border border-transparent'
                        }`}
                      >
                        <Icon className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-slate-600'}`} />
                        <span className="truncate">{item.label}</span>
                        {item.id === 'manual-inbound' && (
                          <span className="ml-auto w-1.5 h-1.5 bg-violet-500 rounded-full animate-ping" />
                        )}
                        {item.id === 'scan-and-pack' && orders.filter(o => o.status === 'pending').length > 0 && (
                          <span className="ml-auto bg-rose-50 text-rose-600 font-extrabold text-[8.5px] px-1 py-0.5 rounded-full border border-rose-100">
                            {orders.filter(o => o.status === 'pending').length}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* Active connection metrics rail card */}
        <div className="bg-gradient-to-br from-violet-900 to-indigo-950 p-3.5 rounded-xl border border-violet-850 text-white mt-4 space-y-2.5">
          <div className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-[8px] font-black tracking-widest text-indigo-300 uppercase">WMS ORCHESTRATION</span>
          </div>
          <div className="text-[10px] text-slate-350 space-y-1 font-mono">
            <div className="flex justify-between">
              <span>Managed SKUs:</span>
              <span className="text-white font-bold">{products.length}</span>
            </div>
            <div className="flex justify-between">
              <span>Active Gate:</span>
              <span className="text-violet-300 font-bold">Port 3000</span>
            </div>
          </div>
        </div>

      </aside>

      {/* 2. Primary WMS Workplace Core Section */}
      <main className="flex-1 p-6 space-y-6 bg-slate-50/50 min-w-0">
        
        {/* Workspace Top Header Console (Select Warehouse dropdown + VIP metrics) */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-4.5 rounded-2xl border border-slate-200/80 shadow-sm">
          
          <div className="flex items-center gap-3">
            <div className="bg-violet-50 text-violet-600 p-2.5 rounded-xl border border-violet-100 shrink-0">
              <MapPin className="w-5 h-5 animate-bounce" />
            </div>
            
            {/* Warehouse Dropdown selector - Changing this immediately mutates data values! */}
            <div className="space-y-1">
              <span className="text-[9.5px] font-black uppercase text-slate-400 tracking-wider block font-sans">Active Stock Location</span>
              <div className="flex items-center gap-2">
                <select
                  value={selectedWarehouseId}
                  onChange={e => {
                    setSelectedWarehouseId(e.target.value);
                    showToast(`Switched active warehouse context to ${WAREHOUSES.find(w => w.id === e.target.value)?.code}.`, 'info');
                    addLog(`WMS SEGMENTATION: Pivot session database rows to active location context: ${e.target.value.toUpperCase()}`, 'Sincro WMS', 'info');
                  }}
                  className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-black text-slate-800 outline-none focus:outline-violet-500 cursor-pointer max-w-[280px]"
                >
                  {WAREHOUSES.map(w => (
                    <option key={w.id} value={w.id}>{w.name}</option>
                  ))}
                </select>
                
                <button
                  onClick={handleRefreshStats}
                  disabled={isRefreshingStats}
                  title="Force refresh database segments"
                  className="p-2 border border-slate-200 rounded-xl hover:bg-slate-55 hover:text-violet-600 transition-colors cursor-pointer bg-slate-50 inline-flex items-center justify-center shrink-0"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isRefreshingStats ? 'animate-spin text-violet-600' : ''}`} />
                </button>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 self-end md:self-auto font-sans">
            <div className="bg-violet-50 hover:bg-violet-100 text-violet-700 font-extrabold text-[10px] px-3 py-2 rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer">
              <Sliders className="w-3.5 h-3.5" />
              <span>Waybill Printer Plugin Config</span>
            </div>
            <div className="bg-amber-50 rounded-xl border border-amber-200 py-1 px-3 flex items-center gap-1.5 text-[9.5px] font-bold text-amber-700">
              <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse shrink-0" />
              <span>jordytan (VIP Business)</span>
            </div>
          </div>

        </div>

        {/* ----------------- TAB WMS 1: HOME DASHBOARD (Screenshot 3) ----------------- */}
        {wmsTab === 'homepage' && (
          <div className="space-y-6">
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 align-stretch">
              
              {/* Left & center columns (spans 2) */}
              <div className="lg:col-span-2 space-y-6">
                
                {/* A. TO-DO LIST (Replicated from Screenshot 3 UI) */}
                <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 space-y-4">
                  <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                    <h3 className="font-extrabold text-slate-900 text-xs uppercase tracking-wider block flex items-center gap-2">
                      <Clock className="w-4 h-4 text-violet-500" />
                      WMS Operational To-Do List
                    </h3>
                    <span className="text-[10px] font-bold bg-slate-150 text-slate-600 px-2 py-0.5 rounded-full">
                      Real-time Allocation Queue
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    
                    {/* Block A: Order metrics */}
                    <div className="bg-slate-50/50 p-4 rounded-xl border border-slate-150/60 hover:shadow-sm transition-shadow">
                      <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block border-b border-slate-200/50 pb-1.5 mb-2 flex items-center gap-1">
                        📦 Order Task
                      </span>
                      <div className="space-y-3 pt-0.5">
                        <div className="flex justify-between items-center">
                          <span className="text-[11.5px] font-bold text-slate-600">To Be Processed</span>
                          <button
                            onClick={() => setWmsTab('scan-and-pack')}
                            className="font-mono text-xs font-black text-violet-600 bg-violet-50 hover:bg-violet-100 px-2 py-0.5 rounded-md cursor-pointer transition-colors"
                          >
                            {getWarehouseScopedCount('pending')} task
                          </button>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-[11.5px] font-bold text-slate-600">Abnormal Block</span>
                          <span className="font-mono text-xs font-black text-rose-500 bg-rose-50 px-2 py-0.5 rounded-md">
                            {getWarehouseScopedCount('abnormal')} block
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Block B: Outbound tasks */}
                    <div className="bg-slate-50/50 p-4 rounded-xl border border-slate-150/60 hover:shadow-sm transition-shadow">
                      <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block border-b border-slate-200/50 pb-1.5 mb-2 flex items-center gap-1">
                        🚚 Outbound Task
                      </span>
                      <div className="space-y-3 pt-0.5">
                        <div className="flex justify-between items-center">
                          <span className="text-[11.5px] font-bold text-slate-600">Abnormal Pack</span>
                          <span className="font-mono text-xs font-black text-slate-700 bg-slate-100 px-2 py-0.5 rounded-md">
                            0 tasks
                          </span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-[11.5px] font-bold text-slate-600">In Outbound Task</span>
                          <button
                            onClick={() => setWmsTab('scan-and-pack')}
                            className="font-mono text-xs font-black text-slate-700 bg-slate-100 hover:bg-slate-200 px-2 py-0.5 rounded-md cursor-pointer"
                          >
                            {getWarehouseScopedCount('processing')} tasks
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Block C: Inbound tasks */}
                    <div className="bg-slate-50/50 p-4 rounded-xl border border-slate-150/60 hover:shadow-sm transition-shadow">
                      <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block border-b border-slate-200/50 pb-1.5 mb-2 flex items-center gap-1">
                        📥 Inbound Task
                      </span>
                      <div className="space-y-3.5 pt-0.5 text-[11.5px] font-bold text-slate-600">
                        <div className="flex justify-between items-center">
                          <span>Product Received</span>
                          <span className="font-mono text-xs text-slate-650 bg-slate-100 px-2 py-0.5 rounded-md">5 tasks</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span>Manual Inbound</span>
                          <button onClick={() => setWmsTab('manual-inbound')} className="font-mono text-xs font-black text-violet-600 hover:bg-violet-50 px-2 py-0.5 rounded-md cursor-pointer">
                            2 tasks
                          </button>
                        </div>
                      </div>
                    </div>

                  </div>
                </div>

                {/* B. WAREHOUSE TASK CONDITION (Meters/Donut Gauge from Screenshot 3) */}
                <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 space-y-4">
                  <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                    <h3 className="font-extrabold text-slate-900 text-xs uppercase tracking-wider block flex items-center gap-2">
                      <Layers className="w-4 h-4 text-violet-500" />
                      Warehouse Task Condition (Productive Load)
                    </h3>
                    <span className="text-[10px] font-mono text-slate-450 tracking-wider block uppercase">ACTIVE BUFFER: 100% SECURE</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 items-center">
                    
                    {/* Ring circular progress charts in raw scalable SVG */}
                    <div className="flex flex-col items-center justify-center p-2 relative h-40">
                      <svg className="w-32 h-32 transform -rotate-90">
                        {/* Underlay ring */}
                        <circle cx="64" cy="64" r="50" fill="transparent" stroke="#E2E8F0" strokeWidth="11" />
                        {/* Received Ring (Violet) */}
                        <circle
                          cx="64"
                          cy="64"
                          r="50"
                          fill="transparent"
                          stroke="#7C3AED"
                          strokeWidth="11"
                          strokeDasharray={2 * Math.PI * 50}
                          strokeDashoffset={2 * Math.PI * 50 * (1 - 0.75)}
                          strokeLinecap="round"
                        />
                        {/* Outbound Ring (Red/Amber overlay offset) */}
                        <circle
                          cx="64"
                          cy="64"
                          r="40"
                          fill="transparent"
                          stroke="#EF4444"
                          strokeWidth="9"
                          strokeDasharray={2 * Math.PI * 40}
                          strokeDashoffset={2 * Math.PI * 40 * (1 - 0.45)}
                          strokeLinecap="round"
                        />
                      </svg>
                      {/* Inside details */}
                      <div className="absolute text-center">
                        <span className="text-xl font-mono font-black text-slate-800 leading-none">
                          {activeWh.inboundToday + activeWh.outboundToday}
                        </span>
                        <span className="text-[8.5px] text-slate-400 font-extrabold uppercase block tracking-wider mt-0.5">Physical Ops</span>
                      </div>
                    </div>

                    {/* Numeric status logs */}
                    <div className="space-y-3 font-sans">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-violet-600 block shrink-0" />
                        <div>
                          <span className="text-[10px] text-slate-400 uppercase tracking-widest block font-bold">Inbound Received</span>
                          <strong className="text-sm font-mono font-black text-slate-800">
                            {activeWh.inboundToday} Units
                          </strong>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-indigo-400 block shrink-0" />
                        <div>
                          <span className="text-[10px] text-slate-400 uppercase tracking-widest block font-bold">Allocated Buffer</span>
                          <strong className="text-sm font-mono font-black text-slate-800">
                            {products.reduce((acc, p) => acc + p.allocatedStock, 0)} Units
                          </strong>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-red-500 block shrink-0" />
                        <div>
                          <span className="text-[10px] text-slate-400 uppercase tracking-widest block font-bold">Outbound Dispatched</span>
                          <strong className="text-sm font-mono font-black text-slate-800">
                            {getWarehouseScopedCount('dispatched')} Units
                          </strong>
                        </div>
                      </div>
                    </div>

                    {/* Performance summaries and metrics logs */}
                    <div className="bg-slate-50/50 p-4 rounded-xl border border-slate-100 font-medium text-xs leading-relaxed text-slate-550 space-y-2.5">
                      <strong className="font-extrabold text-slate-800 text-[11px] block uppercase tracking-wider">Hourly Dispatch Velocity</strong>
                      <div className="flex items-center gap-1.5 text-emerald-600 font-bold">
                        <TrendingUp className="w-4.5 h-4.5" />
                        <span>Today peak velocity: 14.5 pkgs/hr</span>
                      </div>
                      <p className="text-[10.5px] leading-relaxed">
                        Continuous packaging synchronization with Lazada, TikTok and Shopee API callbacks completed under 120ms latency.
                      </p>
                    </div>

                  </div>
                </div>

                {/* C. WAREHOUSE TASK TRENDS SPLINE SPLOT (Trends/Line-chart from Screenshot 3) */}
                <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 space-y-5">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 border-b border-slate-100 pb-3">
                    <div>
                      <h3 className="font-extrabold text-slate-900 text-xs uppercase tracking-wider block flex items-center gap-2">
                        <TrendingUp className="w-4 h-4 text-violet-500" />
                        Warehouse Inbound & Outbound Task History
                      </h3>
                      <p className="text-[10.5px] text-slate-400 font-medium">Daily transaction curves matching physical inventory counts (Past week sweep)</p>
                    </div>

                    {/* Chart legends */}
                    <div className="flex items-center gap-3 text-[10.5px] font-bold">
                      <div className="flex items-center gap-1.5">
                        <span className="w-2.5 h-1 bg-violet-600 rounded-full inline-block" />
                        <span className="text-slate-600">Inbound Received</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="w-2.5 h-1 bg-rose-500 rounded-full inline-block" />
                        <span className="text-slate-600">Outbound Dispatched</span>
                      </div>
                    </div>
                  </div>

                  {/* Elegant Wave Spline rendered in raw SVG */}
                  <div className="h-48 relative w-full pt-1">
                    <svg className="w-full h-full" viewBox="0 0 500 120" preserveAspectRatio="none">
                      {/* Grid lines */}
                      <line x1="0" y1="20" x2="500" y2="20" stroke="#f1f5f9" strokeWidth="1" strokeDasharray="4 4" />
                      <line x1="0" y1="50" x2="500" y2="50" stroke="#f1f5f9" strokeWidth="1" strokeDasharray="4 4" />
                      <line x1="0" y1="80" x2="500" y2="80" stroke="#f1f5f9" strokeWidth="1" strokeDasharray="4 4" />
                      <line x1="0" y1="110" x2="500" y2="110" stroke="#e2e8f0" strokeWidth="1" />

                      {/* Inbound spline path (Violet gradient & stroke) */}
                      <path
                        d="M 0 100 Q 80 40 160 50 T 320 20 T 500 45"
                        fill="none"
                        stroke="#7C3AED"
                        strokeWidth="3.5"
                        className="animate-pulse"
                      />
                      {/* Outbound spline path (Rose stroke) */}
                      <path
                        d="M 0 110 Q 80 80 160 90 T 320 60 T 500 85"
                        fill="none"
                        stroke="#EF4444"
                        strokeWidth="2.5"
                      />

                      {/* Interactive dots with tooltips */}
                      <circle cx="160" cy="50" r="4.5" fill="#7C3AED" stroke="#fff" strokeWidth="1.5" />
                      <circle cx="320" cy="20" r="4.5" fill="#7C3AED" stroke="#fff" strokeWidth="1.5" />
                      <circle cx="320" cy="60" r="4.5" fill="#EF4444" stroke="#fff" strokeWidth="1.5" />
                    </svg>

                    {/* Chart axis markers */}
                    <div className="flex justify-between text-[9px] font-mono font-bold text-slate-400 mt-2">
                      <span>Mon (May 31)</span>
                      <span>Tue (Jun 01)</span>
                      <span>Wed (Jun 02)</span>
                      <span>Thu (Jun 03)</span>
                      <span>Fri (Jun 04)</span>
                      <span>Sat (Jun 05 - Today)</span>
                    </div>
                  </div>
                </div>

              </div>

              {/* Right column: Help Center Panel + Support Chat (Screenshot 3 Right Side) */}
              <div className="space-y-6">
                
                {/* VIP Help Center Panel */}
                <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 space-y-4">
                  <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                    <HelpCircle className="w-5 h-5 text-violet-500 shrink-0" />
                    <div>
                      <h4 className="font-extrabold text-slate-900 text-xs uppercase tracking-wider block">Sincro WMS Help Desk</h4>
                      <p className="text-[9.5px] text-slate-400 font-semibold font-sans">Corporate VIP Knowledge library</p>
                    </div>
                  </div>

                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                    <input
                      type="text"
                      placeholder="Keyword: e.g. Waybill, Wave, low stock..."
                      required
                      value={helpSearch}
                      onChange={e => setHelpSearch(e.target.value)}
                      className="w-full bg-slate-50 pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold placeholder-slate-400 text-slate-700 outline-none focus:outline-violet-500"
                    />
                  </div>

                  {/* Checklist matching Screenshot 3 guide blocks */}
                  <div className="space-y-2 pt-1">
                    {filteredArticles.length === 0 ? (
                      <p className="text-[10.5px] text-slate-400 font-medium text-center py-2">No matching knowledge articles found.</p>
                    ) : (
                      filteredArticles.map((art, idx) => (
                        <div key={idx} className="border-b border-slate-50 pb-2.5 last:border-0 leading-normal">
                          <button
                            onClick={() => setActiveHelpArticle(activeHelpArticle === art.title ? null : art.title)}
                            className="w-full text-left font-bold text-xs text-slate-700 hover:text-violet-600 flex items-start gap-1 justify-between transition-colors cursor-pointer"
                          >
                            <span className="truncate pr-2">{idx + 1}. {art.title}</span>
                            <ChevronRight className={`w-3.5 h-3.5 shrink-0 text-slate-400 transition-transform ${activeHelpArticle === art.title ? 'rotate-90 text-violet-500' : ''}`} />
                          </button>
                          {activeHelpArticle === art.title && (
                            <p className="text-[10.5px] text-slate-500 font-medium mt-1.5 p-3 rounded-lg bg-slate-50 border border-slate-100 leading-normal animate-fade-in whitespace-pre-line">
                              {art.text}
                            </p>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* VIP Support Chat Box (Screenshot 4 styled chat layout inside dashboard) */}
                <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden flex flex-col h-[275px]">
                  <div className="bg-violet-600 p-3 flex justify-between items-center text-white shrink-0">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse shrink-0" />
                      <span className="font-extrabold text-xs tracking-tight uppercase">Sincro VIP Live Chat</span>
                    </div>
                    <span className="text-[9px] bg-white/15 px-1.5 py-0.5 rounded uppercase font-black tracking-widest leading-none block">
                      Support
                    </span>
                  </div>

                  {/* Conversation bubbles */}
                  <div className="flex-1 overflow-y-auto p-3.5 space-y-3 shrink-1 text-[11px] leading-relaxed scrollbar-thin">
                    {chatDialog.map((msg, idx) => (
                      <div key={idx} className={`flex flex-col max-w-[85%] ${msg.sender === 'user' ? 'ml-auto items-end' : 'items-start'}`}>
                        <div className={`p-2.5 rounded-xl border text-slate-700 shadow-sm leading-relaxed ${
                          msg.sender === 'user'
                            ? 'bg-violet-50 border-violet-100 rounded-tr-none text-slate-800'
                            : 'bg-slate-50 border-slate-100 rounded-tl-none'
                        }`}>
                          {msg.text}
                        </div>
                        <span className="text-[8.5px] text-slate-400 font-mono mt-0.5 block px-1">{msg.time}</span>
                      </div>
                    ))}
                  </div>

                  <form onSubmit={handleSendChatMessage} className="p-2 border-t border-slate-100 flex gap-1.5 bg-slate-50 shrink-0">
                    <input
                      type="text"
                      placeholder="Type a message..."
                      required
                      value={chatMessage}
                      onChange={e => setChatMessage(e.target.value)}
                      className="flex-1 bg-white px-3 py-1.5 select-text rounded-lg border border-slate-200 text-xs font-semibold placeholder-slate-400 text-slate-700 outline-none focus:outline-violet-500"
                    />
                    <button type="submit" className="bg-violet-600 hover:bg-violet-700 text-white rounded-lg px-3 flex items-center justify-center cursor-pointer transition-colors shrink-0">
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </form>
                </div>

              </div>

            </div>

          </div>
        )}

        {/* ----------------- TAB WMS 2: MANUAL INBOUND (Interactive) ----------------- */}
        {wmsTab === 'manual-inbound' && (
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden p-6 space-y-6 animate-fade-in max-w-3xl">
            <div>
              <span className="text-[10px] bg-violet-50 text-violet-700 font-black px-2 py-0.5 rounded uppercase tracking-wider block w-max">
                Product Allocation
              </span>
              <h3 className="font-extrabold text-slate-900 mt-2 block tracking-tight">Manual Inbound Storage Request</h3>
              <p className="text-slate-500 text-xs leading-normal mt-0.5 font-medium">Record incoming physical deliveries directly. Incoming stocks immediately update Sincro Sourcing catalogs and synchronize listings on Tokopedia and Shopee.</p>
            </div>

            <form onSubmit={handleInboundSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-xs font-semibold text-slate-700">
              
              <div className="space-y-1">
                <label className="block text-slate-500 uppercase tracking-wider text-[10px]">1. Select Product Catalog SKU</label>
                <select
                  value={inboundSku}
                  onChange={e => setInboundSku(e.target.value)}
                  className="w-full bg-slate-100 border border-slate-200 rounded-xl px-3 py-2.5 font-black text-slate-800 outline-none focus:outline-violet-500 cursor-pointer"
                >
                  <option value="">-- Choose Master SKU Record --</option>
                  {products.map(p => (
                    <option key={p.id} value={p.sku}>
                      ({p.sku}) {p.name.substring(0, 30)}..
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="block text-slate-500 uppercase tracking-wider text-[10px]">2. Physical Receiving Quantity</label>
                <input
                  type="number"
                  min="1"
                  required
                  value={inboundQty}
                  onChange={e => setInboundQty(Math.max(1, Number(e.target.value)))}
                  className="w-full bg-slate-100 border border-slate-200 rounded-xl px-3 py-2.5 font-black font-mono text-slate-800 focus:bg-white focus:outline-violet-500"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-slate-500 uppercase tracking-wider text-[10px]">3. Target Storage Aisle / Shelf Location</label>
                <input
                  type="text"
                  required
                  value={inboundLocation}
                  onChange={e => setInboundLocation(e.target.value)}
                  placeholder="e.g. Aisle A-04, Bin B-12"
                  className="w-full bg-slate-100 border border-slate-200 rounded-xl px-3 py-2.5 font-black text-slate-800 focus:bg-white focus:outline-violet-500"
                />
              </div>

              <div className="space-y-1 font-medium text-slate-550 text-[11px] leading-relaxed flex flex-col justify-center">
                <span className="font-extrabold text-slate-800 text-[10.5px] uppercase tracking-wider block mb-0.5">Automated Gateways sync</span>
                Submitting this form simulates warehouse stock arrivals, increments physical master balances, and sets mapping alerts automatically.
              </div>

              <div className="sm:col-span-2 space-y-1">
                <label className="block text-slate-500 uppercase tracking-wider text-[10px]">Receiving Note (Optional)</label>
                <textarea
                  value={inboundNote}
                  onChange={e => setInboundNote(e.target.value)}
                  placeholder="e.g. Courier: Sicepat Cargo, seal intact."
                  className="w-full bg-slate-100 border border-slate-200 rounded-xl p-3 h-20 text-xs font-semibold placeholder-slate-400 text-slate-750 focus:bg-white focus:outline-violet-500"
                />
              </div>

              <div className="sm:col-span-2 pt-2 flex justify-end gap-2 shrink-0 bg-white">
                <button
                  type="button"
                  onClick={() => setWmsTab('homepage')}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold rounded-xl px-5 py-2.5 cursor-pointer text-xs"
                >
                  Back to Homepage
                </button>
                <button
                  type="submit"
                  className="bg-violet-600 hover:bg-violet-700 text-white font-extrabold rounded-xl px-6 py-2.5 cursor-pointer shadow text-xs flex items-center justify-center gap-1.5"
                >
                  <Plus className="w-4 h-4.5" />
                  <span>Execute Inbound Arrival</span>
                </button>
              </div>

            </form>

            <div className="bg-violet-50 p-4 border border-violet-100 rounded-xl leading-relaxed text-violet-850">
              <span className="font-extrabold text-[#3B0764] uppercase block text-xs tracking-wider mb-0.5">🛒 Sourcing Loop integration</span>
              Verify mapped channels current stock in Master Inventory on normal OMS tab anytime. Both systems write in the same shared client-side variables!
            </div>
          </div>
        )}

        {/* ----------------- TAB WMS 3: SCAN & PACK OUTBOUND FULFILLMENTS ----------------- */}
        {wmsTab === 'scan-and-pack' && (
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden p-6 space-y-6 animate-fade-in">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <span className="text-[10px] bg-violet-50 text-violet-700 font-black px-2 py-0.5 rounded uppercase tracking-wider block w-max">
                  Outbound Packaging
                </span>
                <h3 className="font-extrabold text-slate-900 mt-2 block tracking-tight">Active Scan and Pack Assembly Lane</h3>
                <p className="text-slate-550 text-xs mt-0.5 font-medium leading-relaxed">
                  Fulfill pending customer orders in sequence. Selecting a package simulates Waybill barcode scanning, generates carrier packages, compiles Waybills, and updates the ERP.
                </p>
              </div>

              <div className="relative w-full sm:w-60">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-3" />
                <input
                  type="text"
                  placeholder="Order ID / Customer / Courier..."
                  value={packSearchQuery}
                  onChange={e => setPackSearchQuery(e.target.value)}
                  className="w-full bg-slate-50 pl-8 pr-3 py-1.5 select-text rounded-xl border border-slate-200 text-xs placeholder-slate-400 text-slate-700 outline-none focus:outline-violet-500"
                />
              </div>
            </div>

            {/* Simulated packing animation block */}
            {isPackingAnimation && (
              <div className="bg-violet-50 border border-violet-150 p-6 rounded-2xl text-center space-y-3 leading-normal max-w-md mx-auto">
                <Barcode className="w-12 h-12 text-violet-600 mx-auto animate-bounce" />
                <strong className="text-sm font-black text-[#3B0764] block">Fulfilling Package: {scanningOrderId}</strong>
                <p className="text-xs text-violet-850">
                  Compiling Waybill PDF layout metadata, validating Shopee callback token authentication and routing parcel to transport cart...
                </p>
                <div className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
                  <div className="bg-violet-600 h-1.5 rounded-full animate-pulse w-3/4" />
                </div>
              </div>
            )}

            {/* List of pending or processing orders available to be packed */}
            <div className="space-y-3 pt-2">
              <h4 className="text-[10px] font-black uppercase tracking-wider text-slate-400">Standard Orders Awaiting Package Assembly</h4>
              
              {orders.filter(o => o.status === 'pending' || o.status === 'processing').length === 0 ? (
                <div className="p-8 rounded-xl border border-dashed border-slate-200 text-center text-slate-400 font-medium leading-relaxed">
                  <CheckCircle className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
                  <span>No products left in packaging bins! Simulate webhook orders on the main ERP dashboard first.</span>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {orders
                    .filter(o => o.status === 'pending' || o.status === 'processing')
                    .filter(o => o.id.toLowerCase().includes(packSearchQuery.toLowerCase()) || o.customerName.toLowerCase().includes(packSearchQuery.toLowerCase()))
                    .map(item => (
                      <div key={item.id} className="bg-slate-50/50 hover:bg-white rounded-xl border border-slate-150/70 p-4.5 space-y-3 hover:shadow-md transition-all">
                        <div className="flex justify-between items-start gap-1">
                          <div>
                            <span className="font-mono text-[11px] font-black block text-slate-900 leading-none">{item.id}</span>
                            <span className="text-[9px] bg-slate-100 text-slate-500 font-extrabold px-1.5 py-0.5 rounded uppercase inline-block mt-1 font-mono">{item.channelOrderId}</span>
                          </div>
                          <span className={`px-2 py-0.5 mt-0.5 text-[8.5px] font-black uppercase rounded-full tracking-wider border leading-none block ${
                            item.status === 'pending' ? 'bg-amber-100 text-amber-700 border-amber-200' : 'bg-indigo-50 text-indigo-700 border-indigo-200'
                          }`}>
                            {item.status}
                          </span>
                        </div>

                        <div className="text-xs leading-relaxed text-slate-600 font-medium">
                          <div className="flex justify-between">
                            <span>Courier Slot:</span>
                            <strong className="text-slate-800">{item.courier}</strong>
                          </div>
                          <div className="flex justify-between">
                            <span>Recipient name:</span>
                            <strong className="text-slate-800">{item.customerName}</strong>
                          </div>
                        </div>

                        {/* Items listed */}
                        <div className="bg-white px-3 py-2 rounded-lg border border-slate-150/50 space-y-1 text-slate-650">
                          {item.items.map((it, idx) => (
                            <div key={idx} className="flex justify-between text-[11px] font-bold">
                              <span className="truncate pr-1 max-w-[190px]">{it.productName}</span>
                              <span className="bg-slate-100/80 px-1 py-0.2 rounded font-mono text-slate-700">x{it.quantity}</span>
                            </div>
                          ))}
                        </div>

                        <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                          <span className="font-mono text-[11px] font-black text-slate-800">
                            Rp {item.totalAmount.toLocaleString('id-ID')}
                          </span>

                          <button
                            onClick={() => executeScanAndPack(item.id)}
                            disabled={isPackingAnimation}
                            className="bg-violet-600 hover:bg-violet-700 disabled:opacity-50 text-white font-extrabold px-3 py-2 rounded-lg text-[10.5px] cursor-pointer transition-colors inline-flex items-center gap-1.5 shadow-sm"
                          >
                            <Barcode className="w-3.5 h-3.5" />
                            <span>Scan and Pack</span>
                          </button>
                        </div>
                      </div>
                    ))
                  }
                </div>
              )}
            </div>

            {/* Show success indicator of recently packed labels */}
            {packedOrderRef && (
              <div className="p-4 rounded-xl bg-violet-50/70 border border-violet-100 text-violet-850 flex items-center gap-3 animate-fade-in leading-relaxed">
                <CheckCircle className="w-6 h-6 text-violet-600" />
                <div className="flex-1">
                  <strong className="text-xs block font-extrabold text-[#3B0764]">Label Printed Successfully</strong>
                  <p className="text-[10.5px]">Waybill printed on physical thermal queue. Courier slot notified. Order advanced to processed state.</p>
                </div>
                <button onClick={() => setPackedOrderRef(null)} className="text-slate-500 hover:text-black">
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

          </div>
        )}

        {/* ----------------- TAB WMS 4: STOCKTAKING REGULATORY AUDITING ----------------- */}
        {wmsTab === 'stocktaking' && (
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden p-6 space-y-6 animate-fade-in">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <span className="text-[10px] bg-violet-50 text-violet-700 font-black px-2 py-0.5 rounded uppercase tracking-wider block w-max">
                  Regulatory Audit
                </span>
                <h3 className="font-extrabold text-slate-900 mt-2 block tracking-tight">Active Inventory Stocktaking</h3>
                <p className="text-slate-500 text-xs mt-0.5 font-medium leading-normal">
                  Audit and verify physical shelf counts against records. Reconciled balances immediately update Sincro Sourcing catalogs and synchronize with connected shops.
                </p>
              </div>

              <div className="relative w-full sm:w-60">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-3" />
                <input
                  type="text"
                  placeholder="SKU / Name / Category..."
                  value={stocktakingSearch}
                  onChange={e => setStocktakingSearch(e.target.value)}
                  className="w-full bg-slate-50 pl-8 pr-3 py-1.5 select-text rounded-xl border border-slate-200 text-xs placeholder-slate-400 text-slate-700 outline-none focus:outline-violet-500"
                />
              </div>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left text-xs font-semibold text-slate-700">
                <thead className="bg-slate-50 uppercase text-[9px] text-slate-400 tracking-wider">
                  <tr>
                    <th className="p-3.5">SKU Codename</th>
                    <th className="p-3.5">Product Identification</th>
                    <th className="p-3.5 text-center">Expected Record Count</th>
                    <th className="p-3.5 text-center">Actual Counted Stock</th>
                    <th className="p-3.5 text-center">Audit Status</th>
                    <th className="p-3.5 text-center">Action Reconcile</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-150">
                  {products
                    .filter(p => p.sku.toLowerCase().includes(stocktakingSearch.toLowerCase()) || p.name.toLowerCase().includes(stocktakingSearch.toLowerCase()))
                    .map(item => {
                      const value = auditQuantities[item.sku] ?? item.masterStock;
                      const hasCompleted = auditCompleted.includes(item.sku);
                      const discrepancy = value - item.masterStock;

                      return (
                        <tr key={item.id} className="hover:bg-slate-50/50">
                          <td className="p-3.5 font-mono font-bold text-slate-800">{item.sku}</td>
                          <td className="p-3.5 max-w-sm">
                            <span className="font-bold text-slate-900 block truncate">{item.name}</span>
                            <span className="text-[10px] text-slate-400 font-semibold">{item.category}</span>
                          </td>
                          <td className="p-3.5 font-mono text-center font-black text-slate-800 bg-slate-50/50">
                            {item.masterStock} Units
                          </td>
                          <td className="p-3.5 text-center">
                            <input
                              type="number"
                              min="0"
                              disabled={hasCompleted}
                              value={value}
                              onChange={e => {
                                const v = Math.max(0, Number(e.target.value));
                                setAuditQuantities(prev => ({ ...prev, [item.sku]: v }));
                              }}
                              className="w-16 bg-slate-100 border border-slate-200 rounded px-2 py-1 font-mono font-black text-center text-slate-800"
                            />
                          </td>
                          <td className="p-3.5 text-center">
                            {hasCompleted ? (
                              <span className="text-emerald-600 bg-emerald-50 px-2.5 py-0.5 rounded text-[8.5px] font-black uppercase tracking-wider border border-emerald-200">
                                ✔ VERIFIED
                              </span>
                            ) : discrepancy !== 0 ? (
                              <span className="text-amber-500 bg-amber-50 px-2.5 py-0.5 rounded text-[8.5px] font-black uppercase tracking-wider border border-amber-200">
                                Δ MISMATCH ({discrepancy > 0 ? '+' : ''}{discrepancy})
                              </span>
                            ) : (
                              <span className="text-slate-400 bg-slate-50 px-2.5 py-0.5 rounded text-[8.5px] font-black uppercase tracking-wider border border-slate-200">
                                ⚖ STANDING
                              </span>
                            )}
                          </td>
                          <td className="p-3.5 text-center">
                            <button
                              onClick={() => handleAuditReconcile(item.sku)}
                              disabled={hasCompleted}
                              className={`px-3 py-1.5 font-bold rounded-lg text-[10.5px] cursor-pointer transition-colors ${
                                hasCompleted
                                  ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                                  : 'bg-violet-600 hover:bg-violet-750 text-white shadow-sm'
                              }`}
                            >
                              Verify SKU
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            </div>

            <div className="bg-slate-50 p-4 border border-slate-200 rounded-xl leading-relaxed text-slate-550 text-xs">
              <strong className="font-extrabold text-slate-800 block mb-0.5 uppercase tracking-wider">🔒 Standard Operating Procedures</strong>
              Any modification on stocktaking requires physical visual confirmation from a secondary technician. Confirm shelf balances before pushing verify.
            </div>

          </div>
        )}

      </main>

    </div>
  );
}
