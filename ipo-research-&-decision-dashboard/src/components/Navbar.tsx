import React from 'react';
import { 
  TrendingUp, 
  FlaskConical, 
  SlidersHorizontal, 
  Database, 
  ShieldCheck, 
  RefreshCw 
} from 'lucide-react';

interface NavbarProps {
  activeTab: 'dashboard' | 'detail' | 'lab' | 'simulator' | 'data';
  setActiveTab: (tab: 'dashboard' | 'detail' | 'lab' | 'simulator' | 'data') => void;
  selectedIPOName?: string;
  onRefreshData?: () => void;
  isRefreshing?: boolean;
  onSyncLive?: () => void;
  isSyncingLive?: boolean;
  liveStatus?: {
    isLive: boolean;
    status: string;
    lastSyncedAt: string | null;
    liveCount: number;
  };
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  selectedIPOName,
  onRefreshData,
  isRefreshing = false,
  onSyncLive,
  isSyncingLive = false,
  liveStatus,
}) => {
  return (
    <header className="sticky top-0 z-30 bg-slate-900/95 border-b border-slate-800 backdrop-blur-md px-4 lg:px-8 py-3 transition-colors">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        
        {/* Brand & Identity */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-700 flex items-center justify-center text-white font-bold shadow-md shadow-emerald-500/20">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold text-white tracking-tight">IPO Rubrik Terminal</h1>
              <span className="text-[11px] font-semibold tracking-wider uppercase px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                Indian Markets
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Rule-Based IPO Research, 100-Pt Rubrik Scoring & Sentiment Engine
            </p>
          </div>
        </div>

        {/* Navigation Controls */}
        <nav className="flex items-center flex-wrap gap-1.5 bg-slate-950/60 p-1 rounded-xl border border-slate-800">
          <button
            id="nav-dashboard-btn"
            onClick={() => setActiveTab('dashboard')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5 ${
              activeTab === 'dashboard'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <span>IPO Dashboard</span>
          </button>

          {selectedIPOName && (
            <button
              id="nav-detail-btn"
              onClick={() => setActiveTab('detail')}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5 ${
                activeTab === 'detail'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <span>Dossier:</span>
              <span className="max-w-[120px] truncate text-emerald-200">{selectedIPOName}</span>
            </button>
          )}

          <button
            id="nav-lab-btn"
            onClick={() => setActiveTab('lab')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5 ${
              activeTab === 'lab'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <FlaskConical className="w-3.5 h-3.5" />
            <span>Scoring Lab & Tests</span>
          </button>

          <button
            id="nav-simulator-btn"
            onClick={() => setActiveTab('simulator')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5 ${
              activeTab === 'simulator'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>What-If Simulator</span>
          </button>

          <button
            id="nav-data-btn"
            onClick={() => setActiveTab('data')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5 ${
              activeTab === 'data'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <Database className="w-3.5 h-3.5" />
            <span>Data Ingestion</span>
          </button>
        </nav>

        {/* Action Controls */}
        <div className="flex items-center flex-wrap gap-2">
          {/* Dynamic Live Market Feed Status Badge */}
          <div className="flex items-center gap-1.5 px-2.5 py-1 bg-slate-950/80 rounded-lg border border-slate-800 text-[11px]">
            <span className="relative flex h-2 w-2">
              <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                liveStatus?.isLive ? 'bg-emerald-400' : 'bg-amber-400'
              }`}></span>
              <span className={`relative inline-flex rounded-full h-2 w-2 ${
                liveStatus?.isLive ? 'bg-emerald-500' : 'bg-amber-500'
              }`}></span>
            </span>
            <span className="font-semibold text-slate-200">
              {liveStatus?.isLive ? 'Live Feed' : 'Local Feed'}
            </span>
            <span className="text-slate-500 hidden sm:inline">•</span>
            <span className="text-slate-400 hidden sm:inline">
              {liveStatus?.liveCount ? `${liveStatus.liveCount} live` : 'NSE & GMP'}
            </span>
          </div>

          {/* Sync Live Button */}
          {onSyncLive && (
            <button
              id="sync-live-market-btn"
              onClick={onSyncLive}
              disabled={isSyncingLive}
              className="px-3 py-1.5 text-xs font-semibold text-emerald-300 hover:text-emerald-100 bg-emerald-950/60 hover:bg-emerald-900/80 rounded-lg border border-emerald-500/30 hover:border-emerald-500/60 transition shadow-sm flex items-center gap-1.5 disabled:opacity-50"
              title="Fetch real-time active IPOs, subscription bids, and GMP from NSE and market feeds"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncingLive ? 'animate-spin text-emerald-300' : 'text-emerald-400'}`} />
              <span>{isSyncingLive ? 'Syncing Live...' : 'Sync Live Data'}</span>
            </button>
          )}

          <div className="hidden xl:flex items-center gap-1.5 text-[11px] text-slate-400 border-l border-slate-800 pl-2.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>100-Pt Rubrik</span>
          </div>
        </div>

      </div>
    </header>
  );
};
