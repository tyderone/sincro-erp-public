import React, { useState, useRef, useEffect } from 'react';
import { Database, Search, Trash2, ArrowRightLeft, Sliders, AlertCircle } from 'lucide-react';
import { NotificationLog } from '../types';

interface TelemetryTerminalProps {
  logs: NotificationLog[];
  onClear: () => void;
}

export default function TelemetryTerminal({ logs, onClear }: TelemetryTerminalProps) {
  const [logSearch, setLogSearch] = useState('');
  const [logFilter, setLogFilter] = useState<'all' | 'success' | 'info' | 'warn' | 'error'>('all');
  const terminalEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll when logs change
  useEffect(() => {
    if (terminalEndRef.current) {
      terminalEndRef.current.scrollTop = terminalEndRef.current.scrollHeight;
    }
  }, [logs]);

  const filteredLogs = logs.filter(log => {
    const matchesSearch = log.message.toLowerCase().includes(logSearch.toLowerCase()) || 
                          log.source.toLowerCase().includes(logSearch.toLowerCase());
    const matchesFilter = logFilter === 'all' ? true : log.type === logFilter;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="bg-slate-900 rounded-xl border border-slate-800 shadow-xl overflow-hidden flex flex-col h-[23rem] font-mono text-[11px] text-slate-300">
      
      {/* Console Header */}
      <div className="bg-slate-950 px-4 py-3.5 border-b border-slate-800 flex flex-wrap justify-between items-center gap-2">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse shrink-0" />
          <span className="font-extrabold text-white text-xs tracking-tight flex items-center gap-1.5 font-sans">
            <Database className="w-3.5 h-3.5 text-indigo-400" />
            Sincro OMS Telemetry & Sync Stream
          </span>
        </div>

        {/* Filters and Inputs */}
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="w-3 h-3 text-slate-500 absolute left-2 top-1.5" />
            <input
              type="text"
              placeholder="Search logs..."
              value={logSearch}
              onChange={e => setLogSearch(e.target.value)}
              className="bg-slate-900 border border-slate-800 rounded-md py-1 pl-6 pr-2 text-[10px] w-28 focus:outline-none focus:border-indigo-600 text-white placeholder-slate-500 font-sans"
            />
          </div>

          <select
            value={logFilter}
            onChange={e => setLogFilter(e.target.value as any)}
            className="bg-slate-900 border border-slate-800 rounded-md py-1 px-1.5 text-[10px] font-sans text-slate-400 focus:outline-none cursor-pointer"
          >
            <option value="all">ALL SEVERITIES</option>
            <option value="info">INFO</option>
            <option value="success">SUCCESS</option>
            <option value="warn">WARN</option>
            <option value="error">ERROR</option>
          </select>

          <button
            onClick={onClear}
            title="Clean terminal session logs"
            className="p-1 text-slate-500 hover:text-red-400 bg-slate-900 hover:bg-slate-850 rounded border border-slate-800 transition-colors cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Terminal View Panel */}
      <div 
        ref={terminalEndRef}
        className="flex-1 p-4 overflow-y-auto space-y-1.5 select-text bg-slate-950/80 scrollbar-thin scrollbar-thumb-slate-800"
      >
        {filteredLogs.length === 0 ? (
          <div className="text-slate-600 flex flex-col items-center justify-center h-full py-10 font-sans">
            <Sliders className="w-6 h-6 mb-2 stroke-slate-700" />
            <span>No log execution lines match the filters.</span>
          </div>
        ) : (
          filteredLogs.map((log) => {
            let typeColor = 'text-slate-400';
            let prefix = '[⚙️ SYS]';
            if (log.type === 'success') {
              typeColor = 'text-emerald-400';
              prefix = '[✅ OK ]';
            } else if (log.type === 'warn') {
              typeColor = 'text-amber-400';
              prefix = '[⚠️ WRN]';
            } else if (log.type === 'error') {
              typeColor = 'text-rose-500';
              prefix = '[❌ ERR]';
            } else if (log.type === 'info') {
              typeColor = 'text-indigo-300';
              prefix = '[🛰️ SYNC]';
            }

            return (
              <div key={log.id} className="hover:bg-slate-900/60 p-1 rounded transition-colors flex items-start gap-2.5 hover:text-white font-mono leading-relaxed">
                <span className="text-slate-600 shrink-0 text-[10px]">{log.timestamp}</span>
                <span className={`${typeColor} font-bold shrink-0`}>{prefix}</span>
                <span className="text-sky-400 font-extrabold shrink-0 border-r border-slate-800 pr-1 w-20 truncate">{log.source}</span>
                <span className="flex-1 whitespace-pre-wrap">{log.message}</span>
              </div>
            );
          })
        )}
      </div>

      {/* Console status rail */}
      <div className="bg-slate-950 text-slate-500 font-sans text-[9px] font-semibold tracking-wider uppercase px-4 py-1.5 border-t border-slate-800 flex justify-between items-center shrink-0">
        <span>Sincro Replication Daemon v2.4 (Active)</span>
        <span className="text-emerald-500 font-bold flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
          Gateway Live
        </span>
      </div>

    </div>
  );
}
