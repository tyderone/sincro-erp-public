import { useState, FormEvent } from 'react';
import { X, ShieldAlert, Sparkles, RefreshCw } from 'lucide-react';
import { MarketplaceChannel } from '../types';

interface AddStoreModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConnect: (newStore: {
    name: MarketplaceChannel['name'];
    storeName: string;
    logoColor: string;
    syncInterval: string;
    region: string;
    apiKey: string;
    shopIdCode: string;
    autoSyncEnabled: boolean;
  }) => void;
}

const MARKETPLACE_PRESETS: {
  name: MarketplaceChannel['name'];
  logoColor: string;
  defaultSync: string;
  regions: string[];
}[] = [
  { name: 'Shopee', logoColor: '#EE4D2D', defaultSync: 'Real-time', regions: ['Indonesia (ID)', 'Malaysia (MY)', 'Singapore (SG)', 'Thailand (TH)', 'Vietnam (VN)'] },
  { name: 'Tokopedia', logoColor: '#00AA5B', defaultSync: 'Real-time', regions: ['Indonesia (ID)'] },
  { name: 'TikTok Shop', logoColor: '#000000', defaultSync: 'Real-time', regions: ['Indonesia (ID)', 'Malaysia (MY)', 'Singapore (SG)'] },
  { name: 'Lazada', logoColor: '#0F146D', defaultSync: '5 mins', regions: ['Indonesia (ID)', 'Singapore (SG)', 'Malaysia (MY)'] },
  { name: 'WooCommerce', logoColor: '#7F54B3', defaultSync: '10 mins', regions: ['Global Store'] },
  { name: 'Shopify', logoColor: '#96BF48', defaultSync: 'Real-time', regions: ['Global Store'] }
];

export default function AddStoreModal({ isOpen, onClose, onConnect }: AddStoreModalProps) {
  const [platformIndex, setPlatformIndex] = useState(0);
  const [storeName, setStoreName] = useState('');
  const [shopIdCode, setShopIdCode] = useState('');
  const [apiKey, setApiKey] = useState('');
  const [clientSecret, setClientSecret] = useState('');
  const [region, setRegion] = useState('Indonesia (ID)');
  const [autoSyncEnabled, setAutoSyncEnabled] = useState(true);
  
  // Connect simulation states
  const [isAuthorizing, setIsAuthorizing] = useState(false);
  const [authStep, setAuthStep] = useState('');

  if (!isOpen) return null;

  const currentPreset = MARKETPLACE_PRESETS[platformIndex];

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!storeName.trim() || !shopIdCode.trim() || !apiKey.trim()) {
      return;
    }

    setIsAuthorizing(true);
    setAuthStep('Requesting OAuth callback authorization token...');

    setTimeout(() => {
      setAuthStep('Validating partner API signatures with marketplace endpoint...');
      
      setTimeout(() => {
        setAuthStep('Registering webhook listeners and sync replication matrices...');
        
        setTimeout(() => {
          setIsAuthorizing(false);
          onConnect({
            name: currentPreset.name,
            storeName,
            logoColor: currentPreset.logoColor,
            syncInterval: currentPreset.defaultSync,
            region,
            apiKey,
            shopIdCode,
            autoSyncEnabled
          });
          onClose();
          // Reset form fields
          setStoreName('');
          setShopIdCode('');
          setApiKey('');
          setClientSecret('');
          setPlatformIndex(0);
        }, 600);
      }, 700);
    }, 600);
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 text-xs w-full max-w-xl overflow-hidden font-sans">
        
        {/* Header */}
        <div className="px-6 py-4.5 bg-slate-900 text-white flex justify-between items-center">
          <div>
            <h3 className="text-base font-extrabold tracking-tight flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-indigo-400 shrink-0" />
              Add Authorized Marketplace Store
            </h3>
            <p className="text-[10px] text-slate-400 mt-0.5">Integrate live multi-channel accounts securely under unified stock synchronization.</p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        {isAuthorizing ? (
          <div className="p-10 flex flex-col items-center justify-center space-y-4">
            <div className="w-12 h-12 rounded-full border-4 border-indigo-100 border-t-indigo-600 animate-spin flex items-center justify-center">
              <svg className="w-6 h-6 text-indigo-600" fill="none" viewBox="0 0 24 24">
                <path stroke="currentColor" strokeWidth="2.5" d="M12 4V2m0 20v-2m8-8h2M2 12h2" />
              </svg>
            </div>
            <div className="text-center">
              <span className="font-bold text-slate-800 text-sm block">Authenticating Sincro Connect Tunnel</span>
              <p className="text-slate-500 mt-1 font-mono text-[10.5px] tracking-wide animate-pulse">{authStep}</p>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            
            {/* Choose Platform */}
            <div>
              <label className="block mb-2 font-bold uppercase tracking-wider text-slate-500">1. Select Target Marketplace Platform</label>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                {MARKETPLACE_PRESETS.map((preset, idx) => (
                  <button
                    key={preset.name}
                    type="button"
                    onClick={() => {
                      setPlatformIndex(idx);
                      const prefRegion = preset.regions[0] || 'Global Store';
                      setRegion(prefRegion);
                    }}
                    className={`p-2.5 rounded-xl border flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      platformIndex === idx
                        ? 'border-indigo-600 bg-indigo-50/50 shadow-sm scale-[1.03]'
                        : 'border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <span
                      className="w-3.5 h-3.5 rounded-full block border"
                      style={{ backgroundColor: preset.logoColor, borderColor: platformIndex === idx ? 'transparent' : '#eee' }}
                    />
                    <span className="font-bold text-[9.5px] text-slate-700 leading-none">{preset.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Basic Store info */}
            <div className="grid grid-cols-2 gap-4 pt-2">
              <div className="col-span-2 sm:col-span-1">
                <label className="block mb-1.5 font-bold uppercase tracking-wider text-slate-500">Store / Outlet Brand Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Sincro Jakarta Fashion"
                  value={storeName}
                  onChange={e => setStoreName(e.target.value)}
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 focus:bg-white rounded-lg focus:outline-indigo-500 font-medium text-slate-800"
                />
              </div>
              <div className="col-span-2 sm:col-span-1">
                <label className="block mb-1.5 font-bold uppercase tracking-wider text-slate-500">Store Region Segment</label>
                <select
                  value={region}
                  onChange={e => setRegion(e.target.value)}
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 focus:bg-white rounded-lg focus:outline-indigo-500 cursor-pointer font-semibold text-slate-800"
                >
                  {currentPreset.regions.map(r => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Connection Secrets */}
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/60 space-y-3">
              <h4 className="font-bold text-slate-800 tracking-tight flex items-center gap-1">
                <ShieldAlert className="w-4 h-4 text-slate-500" />
                2. Live Marketplace SDK App Credentials
              </h4>
              <p className="text-[10px] text-slate-500 leading-normal">
                Sincro routes API requests through secure servers. Keys are securely formatted and never exposed in public DOM namespaces.
              </p>
              
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-1">
                  <label className="block mb-1 font-bold text-slate-500 uppercase tracking-widest text-[9px]">Platform Shop ID</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 54930129"
                    value={shopIdCode}
                    onChange={e => setShopIdCode(e.target.value)}
                    className="w-full px-2.5 py-2.5 bg-white border border-slate-200 rounded-lg focus:outline-indigo-500 font-mono text-slate-800 text-[10.5px]"
                  />
                </div>
                <div className="sm:col-span-1">
                  <label className="block mb-1 font-bold text-slate-500 uppercase tracking-widest text-[9px]">Developer Client ID</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. app_shopee_key_prod"
                    value={apiKey}
                    onChange={e => setApiKey(e.target.value)}
                    className="w-full px-2.5 py-2.5 bg-white border border-slate-200 rounded-lg focus:outline-indigo-500 font-mono text-slate-800 text-[10.5px]"
                  />
                </div>
                <div className="sm:col-span-1">
                  <label className="block mb-1 font-bold text-slate-500 uppercase tracking-widest text-[9px]">App Secret Token</label>
                  <input
                    type="password"
                    required
                    placeholder="•••••••••••••••••••••"
                    value={clientSecret}
                    onChange={e => setClientSecret(e.target.value)}
                    className="w-full px-2.5 py-2.5 bg-white border border-slate-200 rounded-lg focus:outline-indigo-500 font-mono text-slate-800 text-[10.5px]"
                  />
                </div>
              </div>
            </div>

            {/* Sync Toggles */}
            <div className="flex items-center justify-between p-3 border border-slate-100 rounded-lg">
              <div>
                <span className="font-bold text-slate-800 text-xs block">Automatic Real-Time Stock Pulling</span>
                <p className="text-[10px] text-slate-400 mt-0.5">Let Sincro write stock levels to this account immediately when other store sales occur.</p>
              </div>
              <button
                type="button"
                onClick={() => setAutoSyncEnabled(!autoSyncEnabled)}
                className={`w-11 h-6 rounded-full p-0.5 transition-colors cursor-pointer text-right flex items-center ${
                  autoSyncEnabled ? 'bg-indigo-600 justify-end' : 'bg-slate-200 justify-start'
                }`}
              >
                <span className="w-5 h-5 rounded-full bg-white block shadow" />
              </button>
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
                className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg px-5 py-2.5 cursor-pointer shadow-sm flex items-center gap-1.5"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Verify & Sync Account</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
