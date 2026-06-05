import { useState, FormEvent, useEffect } from 'react';
import { X, ArrowRightLeft, Link2, Terminal } from 'lucide-react';
import { MasterProduct, MarketplaceChannel, ChannelMapping } from '../types';

interface AddMappingModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: MasterProduct | null;
  connectedShops: MarketplaceChannel[];
  onAddMapping: (productId: string, mapping: ChannelMapping) => void;
}

export default function AddMappingModal({ isOpen, onClose, product, connectedShops, onAddMapping }: AddMappingModalProps) {
  const [selectedShopId, setSelectedShopId] = useState('');
  const [channelSku, setChannelSku] = useState('');
  const [channelPrice, setChannelPrice] = useState(0);
  const [allocationMode, setAllocationMode] = useState<'match' | 'custom'>('match');
  const [customStock, setCustomStock] = useState(0);

  // When product or shop list changes, update standard preset defaults
  useEffect(() => {
    if (product) {
      setChannelSku(`${product.sku}-MAPPED`);
      setChannelPrice(product.sellingPrice);
      setCustomStock(Math.round(product.masterStock / 2));
    }
    if (connectedShops.length > 0) {
      setSelectedShopId(connectedShops[0].id);
    }
  }, [product, connectedShops]);

  if (!isOpen || !product) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!selectedShopId || !channelSku) return;

    const matchedShop = connectedShops.find(s => s.id === selectedShopId);
    if (!matchedShop) return;

    const calculatedStock = allocationMode === 'match' 
      ? product.masterStock 
      : Math.min(customStock, product.masterStock);

    const mapping: ChannelMapping = {
      channelId: selectedShopId,
      storeName: matchedShop.storeName,
      channelSku: channelSku.trim().toUpperCase(),
      channelPrice: Number(channelPrice) || product.sellingPrice,
      channelStock: calculatedStock,
      status: 'synced'
    };

    onAddMapping(product.id, mapping);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 text-xs w-full max-w-md overflow-hidden font-sans">
        
        {/* Header */}
        <div className="px-5 py-4 border-b border-rose-100 flex justify-between items-center bg-slate-50/50">
          <div>
            <span className="text-[10px] text-indigo-600 font-bold uppercase tracking-wide">Unified Map Linker</span>
            <h3 className="text-sm font-extrabold text-slate-900 mt-0.5">Map Master SKU to Channel Listing</h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors cursor-pointer">
            <X className="w-4.5 h-4.5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          
          {/* Target Product Meta card */}
          <div className="p-3 bg-indigo-50/55 rounded-xl border border-indigo-100/50 flex items-center justify-between">
            <div>
              <span className="text-[10px] text-indigo-700 font-bold block uppercase">FOR PHYSICAL CATALOG SKU</span>
              <strong className="text-slate-900 block text-xs mt-0.5">{product.name}</strong>
              <span className="font-mono text-[9.5px] bg-indigo-100/60 font-semibold px-1 rounded block w-max mt-1">{product.sku}</span>
            </div>
            <div className="text-right">
              <span className="text-slate-500 block text-[10px]">Total Master Qty</span>
              <span className="text-sm font-black text-slate-800 font-mono">{product.masterStock} Units</span>
            </div>
          </div>

          {/* Connected Shop selection */}
          <div>
            <label className="block mb-1.5 font-bold uppercase text-slate-500">1. Select Target Connected Shop</label>
            {connectedShops.length === 0 ? (
              <div className="p-4 rounded-lg bg-amber-50 text-amber-700 border border-amber-100 font-medium">
                No active connected shops found! Please connect accounts under the 'Channel Connect' tab first.
              </div>
            ) : (
              <select
                value={selectedShopId}
                onChange={e => setSelectedShopId(e.target.value)}
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-indigo-500 cursor-pointer font-bold text-slate-800 text-xs"
              >
                {connectedShops.map(shop => (
                  <option key={shop.id} value={shop.id}>
                    ({shop.name}) {shop.storeName} - {shop.region || 'IDSegment'}
                  </option>
                ))}
              </select>
            )}
          </div>

          {/* Mapped SKU and pricing config */}
          <div className="grid grid-cols-2 gap-3 pt-1">
            <div>
              <label className="block mb-1 font-bold uppercase text-slate-500">Channel Listing SKU</label>
              <input
                type="text"
                required
                value={channelSku}
                onChange={e => setChannelSku(e.target.value)}
                placeholder="PROD-MAPPED-SKU"
                className="w-full px-2.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-indigo-500 font-mono text-xs text-slate-800 font-bold"
              />
            </div>
            <div>
              <label className="block mb-1 font-bold uppercase text-slate-500">Listing Price Override (Rp)</label>
              <input
                type="number"
                required
                value={channelPrice}
                onChange={e => setChannelPrice(Number(e.target.value))}
                placeholder="Price override"
                className="w-full px-2.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-indigo-500 font-mono text-xs text-slate-800 font-bold"
              />
            </div>
          </div>

          {/* Stock control mapping details */}
          <div>
            <label className="block mb-1.5 font-bold uppercase text-slate-500">2. Mapped Channel Stock Balancing</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setAllocationMode('match')}
                className={`p-2.5 border rounded-lg text-left transition-colors cursor-pointer ${
                  allocationMode === 'match'
                    ? 'border-indigo-600 bg-indigo-50/10'
                    : 'border-slate-200 hover:bg-slate-50'
                }`}
              >
                <span className="font-bold block text-slate-800">Standard Pool Match</span>
                <span className="text-[10px] text-slate-400 mt-0.5">Mirrors 100% of master physical stock ({product.masterStock} Qty)</span>
              </button>
              
              <button
                type="button"
                onClick={() => setAllocationMode('custom')}
                className={`p-2.5 border rounded-lg text-left transition-colors cursor-pointer ${
                  allocationMode === 'custom'
                    ? 'border-indigo-600 bg-indigo-50/10'
                    : 'border-slate-200 hover:bg-slate-50'
                }`}
              >
                <span className="font-bold block text-slate-800">Buffer Safety Limit</span>
                <span className="text-[10px] text-slate-400 mt-0.5">Pin a dedicated safety stock limit on this specific store</span>
              </button>
            </div>

            {allocationMode === 'custom' && (
              <div className="mt-2.5 p-2 bg-slate-50 border rounded-lg flex items-center justify-between">
                <span className="text-slate-500 font-semibold">Maximum mapped stock:</span>
                <input
                  type="number"
                  min="0"
                  max={product.masterStock}
                  value={customStock}
                  onChange={e => setCustomStock(Number(e.target.value))}
                  className="w-20 p-1 border rounded font-bold text-center bg-white"
                />
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-slate-100 flex justify-end gap-2 shrink-0 bg-white">
            <button
              type="button"
              onClick={onClose}
              className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg px-4 py-2.5 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={connectedShops.length === 0}
              className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-bold rounded-lg px-5 py-2.5 cursor-pointer shadow-sm flex items-center gap-1"
            >
              <Link2 className="w-3.5 h-3.5" />
              <span>Link SKU Mapping</span>
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}
