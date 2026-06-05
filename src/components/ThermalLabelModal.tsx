import React from 'react';
import { X, Printer } from 'lucide-react';
import { Order } from '../types';

interface ThermalLabelModalProps {
  isOpen: boolean;
  order: Order | null;
  onClose: () => void;
  onPrint: (orderId: string, msg: string) => void;
}

export default function ThermalLabelModal({ isOpen, order, onClose, onPrint }: ThermalLabelModalProps) {
  if (!isOpen || !order) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in font-sans">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200/80 max-w-md w-full overflow-hidden">
        
        {/* Modal Header */}
        <div className="px-5 py-4.5 border-b border-slate-100 bg-slate-50 flex justify-between items-center shrink-0">
          <div>
            <span className="text-[9.5px] uppercase font-black text-rose-500 tracking-wider">REGULER AIRWAY BILL</span>
            <h3 className="font-extrabold text-slate-900 text-xs mt-0.5">Sincro Smart Thermal Label</h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Premium thermal label format */}
        <div className="p-6 flex flex-col items-center">
          <div 
            id="thermal-label-canvas" 
            className="w-full bg-white border-2 border-dashed border-slate-900 rounded-xl p-5 font-mono select-text leading-relaxed text-[11px] text-black"
            style={{ fontFamily: "'JetBrains Mono', monospace" }}
          >
            {/* Header info */}
            <div className="flex justify-between items-center border-b-2 border-black pb-2 mb-2">
              <span className="text-xs font-black tracking-tighter uppercase px-2 py-1 border-2 border-black bg-black text-white">
                {order.channel} Label
              </span>
              <div className="text-right">
                <span className="font-black text-[12px] block">REGULER</span>
                <span className="text-[9px] text-slate-500 block">SHOP: {order.storeName || 'SINCRO OFFICIAL'}</span>
              </div>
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
                <div className="w-2.5 h-full bg-white shrink-0" />
              </div>
              <span className="font-extrabold tracking-widest text-[11px] block mt-1.5 font-mono text-center">
                {order.trackingNumber || 'AWAITING_TRACKING_NO'}
              </span>
            </div>

            {/* Recipient Details */}
            <div className="py-2.5 border-b border-black text-[10px]">
              <strong className="block mb-0.5 uppercase">RECIPIENT: {order.customerName}</strong>
              <span className="block mb-1 font-bold">{order.customerPhone || 'N/A'}</span>
              <p className="leading-snug text-[9.5px] uppercase text-slate-800 font-medium font-mono">{order.shippingAddress}</p>
            </div>

            {/* Sender details */}
            <div className="py-2.5 border-b border-black text-[9.5px]">
              <strong>SENDER: SINCRO OMS CENTRAL HUB</strong>
              <span className="block text-slate-600 font-medium">Gateway: {order.storeId ? `ID-${order.storeId.toUpperCase()}` : 'STOCKPOOL-01'}</span>
              <span className="block text-slate-600">Kuningan, Jakarta, Indonesia (Tel: +62 21-8884-9302)</span>
            </div>

            {/* Items listing */}
            <div className="py-2">
              <span className="font-bold uppercase tracking-wide block mb-1 text-[9px]">Package Items Checklist:</span>
              <table className="w-full text-left text-[9px]">
                <tbody>
                  {order.items.map((item, idx) => (
                    <tr key={idx} className="border-b border-slate-100/40">
                      <td className="py-0.5 font-bold text-slate-800">{item.productName.substring(0, 32)}..</td>
                      <td className="py-0.5 text-right font-black">QTY: {item.quantity}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Dynamic stamp footer */}
            <div className="border-t border-black pt-2.5 mt-2 flex justify-between text-[8px] text-slate-500 font-mono">
              <span>Sincro OMS - Inv Ref: {order.id}</span>
              <span>Print Date: 2026-06-05 UTC</span>
            </div>
          </div>

          {/* ACTION TOGGLE */}
          <div className="w-full pt-4 mt-1 flex gap-2 shrink-0 justify-end">
            <button
              onClick={onClose}
              className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-lg px-4 py-2.5 cursor-pointer text-xs transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={() => {
                onPrint(order.id, `Shipping label for Order ${order.id} was compiled and dispatched to thermal system hardware.`);
                onClose();
              }}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg px-5 py-2.5 cursor-pointer text-xs shadow-sm flex items-center gap-1.5 transition-all"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print to Hardware</span>
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}
