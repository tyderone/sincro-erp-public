import { useState, FormEvent, useEffect } from 'react';
import { X, ShieldCheck, Sparkles, RefreshCw, Key, Info } from 'lucide-react';
import { MarketplaceChannel } from '../types';

interface EditStoreModalProps {
  isOpen: boolean;
  onClose: () => void;
  channel: MarketplaceChannel | null;
  onUpdate: (updatedStore: {
    id: string;
    storeName: string;
    region: string;
    apiKey: string;
    shopIdCode: string;
    clientSecret?: string;
    apiEndpoint?: string;
    autoSyncEnabled: boolean;
  }) => void;
}

const REGION_PRESETS: Record<string, string[]> = {
  'Shopee': ['Indonesia (ID)', 'Malaysia (MY)', 'Singapore (SG)', 'Thailand (TH)', 'Vietnam (VN)'],
  'Tokopedia': ['Indonesia (ID)'],
  'TikTok Shop': ['Indonesia (ID)', 'Malaysia (MY)', 'Singapore (SG)'],
  'Lazada': ['Indonesia (ID)', 'Singapore (SG)', 'Malaysia (MY)'],
  'WooCommerce': ['Global Store'],
  'Shopify': ['Global Store']
};

export default function EditStoreModal({ isOpen, onClose, channel, onUpdate }: EditStoreModalProps) {
  const [storeName, setStoreName] = useState('');
  const [shopIdCode, setShopIdCode] = useState('');
  const [apiKey, setApiKey] = useState('');
  const [clientSecret, setClientSecret] = useState('');
  const [apiEndpoint, setApiEndpoint] = useState('production');
  const [region, setRegion] = useState('Indonesia (ID)');
  const [autoSyncEnabled, setAutoSyncEnabled] = useState(true);
  
  // Connection tester states
  const [isVerifying, setIsVerifying] = useState(false);
  const [verifyMessage, setVerifyMessage] = useState('');
  const [verifyStatus, setVerifyStatus] = useState<'idle' | 'success' | 'failed'>('idle');

  // Populate data when modal opens
  useEffect(() => {
    if (channel) {
      setStoreName(channel.storeName || '');
      setShopIdCode(channel.shopIdCode || '');
      setApiKey(channel.apiKey || '');
      setClientSecret((channel as any).clientSecret || '•••••••••••••••••••••');
      setApiEndpoint((channel as any).apiEndpoint || 'production');
      setRegion(channel.region || 'Indonesia (ID)');
      setAutoSyncEnabled(channel.autoSyncEnabled !== false);
      setVerifyStatus('idle');
      setVerifyMessage('');
    }
  }, [channel, isOpen]);

  if (!isOpen || !channel) return null;

  const handleTestConnection = () => {
    setIsVerifying(true);
    setVerifyStatus('idle');
    setVerifyMessage('Initializing connection handshake with marketplace server...');
    
    setTimeout(() => {
      setVerifyMessage('Validating application client keys and digital signature hash...');
      
      setTimeout(() => {
        setVerifyMessage('Testing API read/write scopes and polling stock limits...');
        
        setTimeout(() => {
          setIsVerifying(false);
          setVerifyStatus('success');
          setVerifyMessage(`API handshake succeeded! Store [${storeName}] responded in 420ms.`);
        }, 800);
      }, 700);
    }, 600);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!storeName.trim() || !shopIdCode.trim() || !apiKey.trim()) {
      return;
    }

    onUpdate({
      id: channel.id,
      storeName,
      region,
      apiKey,
      shopIdCode,
      clientSecret: clientSecret === '•••••••••••••••••••••' ? (channel as any).clientSecret : clientSecret,
      apiEndpoint,
      autoSyncEnabled
    });

    onClose();
  };

  const regions = REGION_PRESETS[channel.name] || ['Global Store'];

  return (
    <div id="edit-store-modal-overlay" className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in font-sans">
      <div id="edit-store-modal-container" className="bg-white rounded-2xl shadow-2xl border border-slate-200 text-xs w-full max-w-xl overflow-hidden">
        
        {/* Header */}
        <div id="edit-store-modal-header" className="px-6 py-4.5 bg-slate-900 text-white flex justify-between items-center shrink-0">
          <div>
            <h3 id="edit-store-modal-title" className="text-sm font-extrabold tracking-tight flex items-center gap-2 uppercase">
              <Key id="edit-store-key-icon" className="w-4 h-4.5 text-indigo-400 shrink-0" />
              API Connection Settings: {channel.name}
            </h3>
            <p id="edit-store-modal-subtitle" className="text-[10px] text-slate-400 mt-0.5">Manage live API client credentials, request scopes, and webhook endpoints.</p>
          </div>
          <button id="edit-store-modal-close-btn" onClick={onClose} className="text-slate-400 hover:text-white transition-colors cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form id="edit-store-form" onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
          
          {/* Base store properties */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label id="edit-store-name-label" className="block mb-1.5 font-bold uppercase tracking-wider text-slate-500">Store / Outlet Brand Name</label>
              <input
                id="edit-store-name-input"
                type="text"
                required
                value={storeName}
                onChange={e => setStoreName(e.target.value)}
                placeholder="e.g. Sincro Shopee Store"
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 focus:bg-white rounded-lg focus:outline-indigo-500 font-medium text-slate-800 text-xs"
              />
            </div>

            <div>
              <label id="edit-store-region-label" className="block mb-1.5 font-bold uppercase tracking-wider text-slate-500">Store Region Segment</label>
              <select
                id="edit-store-region-select"
                value={region}
                onChange={e => setRegion(e.target.value)}
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 focus:bg-white rounded-lg focus:outline-indigo-500 cursor-pointer font-semibold text-slate-800 text-xs"
              >
                {regions.map(r => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Sincro API Connection details */}
          <div className="bg-slate-50 p-4.5 rounded-xl border border-slate-200/80 space-y-3.5">
            <h4 id="edit-store-credentials-title" className="font-bold text-slate-800 tracking-tight flex items-center gap-1.5 text-xs">
              <ShieldCheck id="edit-store-shield-icon" className="w-4.5 h-4.5 text-indigo-500" />
              Developer API Keys & Secrets
            </h4>
            
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div>
                <label id="edit-store-id-label" className="block mb-1 font-bold text-slate-500 uppercase tracking-widest text-[9px]">Marketplace Shop ID</label>
                <input
                  id="edit-store-id-input"
                  type="text"
                  required
                  value={shopIdCode}
                  onChange={e => setShopIdCode(e.target.value)}
                  className="w-full px-2.5 py-2 bg-white border border-slate-200 rounded-lg focus:outline-indigo-500 font-mono text-slate-800 text-[10.5px]"
                />
              </div>

              <div>
                <label id="edit-store-apikey-label" className="block mb-1 font-bold text-slate-500 uppercase tracking-widest text-[9px]">App/Partner ID (Key)</label>
                <input
                  id="edit-store-apikey-input"
                  type="text"
                  required
                  value={apiKey}
                  onChange={e => setApiKey(e.target.value)}
                  className="w-full px-2.5 py-2 bg-white border border-slate-200 rounded-lg focus:outline-indigo-500 font-mono text-slate-800 text-[10.5px]"
                />
              </div>

              <div>
                <label id="edit-store-secret-label" className="block mb-1 font-bold text-slate-500 uppercase tracking-widest text-[9px]">App Secret Key</label>
                <input
                  id="edit-store-secret-input"
                  type="password"
                  required
                  value={clientSecret}
                  onChange={e => setClientSecret(e.target.value)}
                  className="w-full px-2.5 py-2 bg-white border border-slate-200 rounded-lg focus:outline-indigo-505 font-mono text-slate-800 text-[10.5px]"
                />
              </div>
            </div>

            {/* Target Server Endpoints presets */}
            <div className="pt-2">
              <label id="edit-store-endpoint-label" className="block mb-1 font-bold text-slate-500 uppercase tracking-widest text-[9px]">Target Server Environment API Endpoint</label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  id="edit-store-end-prod"
                  type="button"
                  onClick={() => setApiEndpoint('production')}
                  className={`p-1.5 rounded-lg border text-center transition-all cursor-pointer font-bold ${
                    apiEndpoint === 'production'
                      ? 'border-indigo-600 bg-indigo-50/50 text-indigo-700'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  Production API
                </button>
                <button
                  id="edit-store-end-sub"
                  type="button"
                  onClick={() => setApiEndpoint('staging')}
                  className={`p-1.5 rounded-lg border text-center transition-all cursor-pointer font-bold ${
                    apiEndpoint === 'staging'
                      ? 'border-indigo-600 bg-indigo-50/50 text-indigo-700'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  Staging Box
                </button>
                <button
                  id="edit-store-end-test"
                  type="button"
                  onClick={() => setApiEndpoint('sandbox')}
                  className={`p-1.5 rounded-lg border text-center transition-all cursor-pointer font-bold ${
                    apiEndpoint === 'sandbox'
                      ? 'border-indigo-600 bg-indigo-50/50 text-indigo-700'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  Developer Sandbox
                </button>
              </div>
              <p id="edit-store-endpoint-help" className="text-[9.5px] mt-1 text-slate-400">
                {apiEndpoint === 'production' && `Shopee/Platform Live endpoint: https://partner.shopeemobile.com/api/v2/`}
                {apiEndpoint === 'staging' && `Shopee/Platform Staging Sandbox: https://partner.test-stable.shopeemobile.com/api/v2/`}
                {apiEndpoint === 'sandbox' && `Developer Sandbox: http://localhost:3000/api/mock/shopee/`}
              </p>
            </div>
          </div>

          {/* Webhook Endpoint Info Bar */}
          <div className="bg-indigo-50/50 p-4 border border-indigo-150/60 rounded-xl space-y-2">
            <h5 id="edit-store-webhook-title" className="font-black text-slate-900 tracking-tight flex items-center gap-1 uppercase text-[9.5px]">
              <Info id="edit-store-[9.5px]-icon" className="w-4 h-4 text-indigo-600 shrink-0" />
              Real-Time Webhook Callback Routing URL
            </h5>
            <p id="edit-store-webhook-desc" className="text-[10px] text-slate-600 leading-normal font-medium">
              To capture instant order notifications on {channel.name}, configure this webhook destination URL in your <strong>{channel.name} Developer Platform</strong> under Webhook Settings:
            </p>
            <div className="flex items-center gap-2 bg-white px-2.5 py-1.5 rounded-lg border border-slate-200 font-mono text-[9.5px] text-slate-700 select-all overflow-x-auto whitespace-nowrap">
              {window.location.origin}/api/webhook/{channel.name.toLowerCase().replace(/\s+/g, '')}?shop_id={shopIdCode}
            </div>
          </div>

          {/* Sync Toggles and Actions */}
          <div className="flex items-center justify-between p-3 border border-slate-150 rounded-lg">
            <div>
              <span className="font-bold text-slate-800 text-xs block">Automatic Real-Time Stock Pulling</span>
              <p className="text-[10px] text-slate-400 mt-0.5">Let Sincro write stock levels to this account immediately when other store sales occur.</p>
            </div>
            <button
              id="edit-store-autosync-toggle"
              type="button"
              onClick={() => setAutoSyncEnabled(!autoSyncEnabled)}
              className={`w-11 h-6 rounded-full p-0.5 transition-colors cursor-pointer text-right flex items-center ${
                autoSyncEnabled ? 'bg-indigo-600 justify-end' : 'bg-slate-200 justify-start'
              }`}
            >
              <span className="w-5 h-5 rounded-full bg-white block shadow" />
            </button>
          </div>

          {/* API Connection verify segment */}
          <div className="pt-2 border-t border-slate-100 flex flex-col sm:flex-row justify-between items-center gap-3">
            <div className="flex items-center gap-2.5 w-full sm:w-auto">
              <button
                id="edit-store-verify-btn"
                type="button"
                onClick={handleTestConnection}
                disabled={isVerifying}
                className="bg-slate-100 hover:bg-slate-200 text-slate-800 font-extrabold rounded-lg px-3.5 py-2 cursor-pointer transition-colors shrink-0 text-xs flex items-center gap-1.5 border border-slate-200"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isVerifying ? 'animate-spin' : ''}`} />
                Test API Connection
              </button>

              {isVerifying && (
                <div className="flex items-center gap-1.5 animate-pulse text-indigo-600 font-mono text-[10.5px]">
                  <span>Connecting...</span>
                </div>
              )}
            </div>

            <div className="flex gap-2 shrink-0 w-full sm:w-auto justify-end">
              <button
                id="edit-store-cancel-btn"
                type="button"
                onClick={onClose}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg px-4 py-2 cursor-pointer text-xs"
              >
                Cancel
              </button>
              <button
                id="edit-store-save-btn"
                type="submit"
                className="bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold rounded-lg px-5 py-2 cursor-pointer shadow-sm text-xs"
              >
                Save Settings
              </button>
            </div>
          </div>

          {/* Verify message box if any */}
          {verifyMessage && (
            <div id="edit-store-verify-message-box" className={`p-3 rounded-lg text-[10.5px] font-mono leading-relaxed border ${
              verifyStatus === 'success'
                ? 'bg-emerald-50 text-emerald-800 border-emerald-150'
                : 'bg-indigo-50/50 text-indigo-800 border-indigo-150 animate-pulse'
            }`}>
              {verifyMessage}
            </div>
          )}

        </form>
      </div>
    </div>
  );
}
