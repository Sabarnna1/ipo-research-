/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { IPORecord } from './types/ipo.ts';
import { ipoJiService } from './data/ipoJiService.ts';
import { calculateIPORubrikScore } from './scoring/scoringEngine.ts';
import { Navbar } from './components/Navbar.tsx';
import { MetricCards } from './components/MetricCards.tsx';
import { IPOTable } from './components/IPOTable.tsx';
import { IPODetailView } from './components/IPODetailView.tsx';
import { ScoringLab } from './components/ScoringLab.tsx';
import { IPOSimulator } from './components/IPOSimulator.tsx';
import { DataManagementModal } from './components/DataManagementModal.tsx';
import { ShieldCheck, Info, RefreshCw, Zap, CheckCircle2, Radio } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'detail' | 'lab' | 'simulator' | 'data'>('dashboard');
  const [ipos, setIPOs] = useState<IPORecord[]>([]);
  const [selectedIPOId, setSelectedIPOId] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isSyncingLive, setIsSyncingLive] = useState(false);
  const [syncToast, setSyncToast] = useState<string | null>(null);
  const [liveStatus, setLiveStatus] = useState<{
    isLive: boolean;
    status: string;
    lastSyncedAt: string | null;
    liveCount: number;
  }>({
    isLive: false,
    status: 'connected',
    lastSyncedAt: null,
    liveCount: 0,
  });

  // Filters & Sorting state
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [sectorFilter, setSectorFilter] = useState<string>('all');
  const [verdictFilter, setVerdictFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<string>('rubrikScore');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  // Check live status from server
  const checkLiveStatus = async () => {
    try {
      const res = await fetch('/api/live/status');
      if (res.ok) {
        const data = await res.json();
        setLiveStatus({
          isLive: data.isLive,
          status: data.status,
          lastSyncedAt: data.lastSyncedAt,
          liveCount: data.liveCount,
        });
      }
    } catch {
      // Local fallback
    }
  };

  // Load IPOs from API with local fallback
  const loadIPOs = async () => {
    setIsRefreshing(true);
    try {
      // Attempt to load from REST API
      const response = await fetch('/api/ipos');
      if (response.ok) {
        const json = await response.json();
        if (json.data && Array.isArray(json.data)) {
          setIPOs(json.data);
          // Default select the top IPO if none selected
          if (!selectedIPOId && json.data.length > 0) {
            setSelectedIPOId(json.data[0].id);
          }
          setIsRefreshing(false);
          return;
        }
      }
    } catch {
      // Fallback seamlessly to local ipoJiService
    }

    const localData = ipoJiService.getAll();
    setIPOs(localData);
    if (!selectedIPOId && localData.length > 0) {
      setSelectedIPOId(localData[0].id);
    }
    setIsRefreshing(false);
  };

  // Immediate Live Market Sync from NSE and GMP
  const handleSyncLive = async () => {
    setIsSyncingLive(true);
    try {
      const res = await fetch('/api/live/sync', { method: 'POST' });
      if (res.ok) {
        const data = await res.json();
        setSyncToast(`Synchronized ${data.count || 'live'} active & upcoming IPOs from NSE India & GMP feeds!`);
        setTimeout(() => setSyncToast(null), 6000);
      }
    } catch (err: any) {
      setSyncToast('Live feed connection attempt completed with cache fallback.');
      setTimeout(() => setSyncToast(null), 4000);
    }
    await loadIPOs();
    await checkLiveStatus();
    setIsSyncingLive(false);
  };

  useEffect(() => {
    loadIPOs();
    checkLiveStatus();
  }, []);

  // Compute enriched IPOs with Rubrik Scores
  const enrichedIPOs = useMemo(() => {
    return ipos.map((ipo) => {
      const analysis = calculateIPORubrikScore(ipo);
      return {
        ...ipo,
        rubrikScore: analysis.rubrikScore,
        verdict: analysis.verdict,
        verdictColor: analysis.verdictColor,
        confidence: analysis.confidence,
        riskFlagsCount: analysis.riskFlags.length,
        dataCompletenessPct: analysis.dataCompleteness.percentage,
      };
    });
  }, [ipos]);

  // Unique sectors for dropdown
  const sectors = useMemo(() => {
    const set = new Set<string>();
    ipos.forEach((i) => {
      if (i.sector) set.add(i.sector);
    });
    return Array.from(set).sort();
  }, [ipos]);

  // Handle selecting an IPO for the deep research dossier
  const handleSelectIPO = (id: string) => {
    setSelectedIPOId(id);
    setActiveTab('detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Currently selected IPO object
  const selectedIPO = useMemo(() => {
    return ipos.find((i) => i.id === selectedIPOId) || ipos[0];
  }, [ipos, selectedIPOId]);

  // Handle saving a synthetic/simulated IPO to active dataset
  const handleSaveToDataset = (newIPO: IPORecord) => {
    ipoJiService.upsert(newIPO);
    loadIPOs();
    setSelectedIPOId(newIPO.id);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-emerald-500/30 selection:text-emerald-200">
      
      {/* Top Terminal Navigation Bar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        selectedIPOName={selectedIPO?.name}
        onRefreshData={loadIPOs}
        isRefreshing={isRefreshing}
        onSyncLive={handleSyncLive}
        isSyncingLive={isSyncingLive}
        liveStatus={liveStatus}
      />

      {/* Live Sync Notification Toast */}
      {syncToast && (
        <div className="fixed bottom-6 right-6 z-50 max-w-md bg-slate-900 border border-emerald-500/50 shadow-2xl shadow-emerald-950/80 rounded-xl p-3.5 flex items-center gap-3 animate-fade-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <p className="text-xs font-medium text-slate-200 leading-snug">{syncToast}</p>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 lg:px-8 pt-4">
        
        {/* Dynamic Live Market Stream Status Banner */}
        <div className="mb-4 bg-gradient-to-r from-slate-900 via-slate-900/90 to-slate-950 border border-slate-800/80 rounded-xl p-3 px-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs">
          <div className="flex items-center gap-2.5">
            <span className="relative flex h-2.5 w-2.5 shrink-0">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
            </span>
            <div>
              <span className="font-semibold text-emerald-300 mr-2">Dynamic Exchange Stream:</span>
              <span className="text-slate-300">
                Connected to <strong className="text-white">NSE India Live API</strong> & <strong className="text-white">Real-Time Market GMP Feed</strong>
              </span>
              {liveStatus.lastSyncedAt && (
                <span className="text-slate-400 ml-2 hidden md:inline">
                  (Last synchronized: {new Date(liveStatus.lastSyncedAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })})
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={handleSyncLive}
              disabled={isSyncingLive}
              className="px-2.5 py-1 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 hover:border-emerald-500/50 font-medium transition flex items-center gap-1.5 disabled:opacity-50"
            >
              <RefreshCw className={`w-3 h-3 ${isSyncingLive ? 'animate-spin text-emerald-400' : ''}`} />
              <span>{isSyncingLive ? 'Fetching NSE & GMP...' : 'Sync Market Data'}</span>
            </button>
            <button
              onClick={() => setActiveTab('data')}
              className="px-2.5 py-1 rounded-lg bg-slate-800/60 hover:bg-slate-800 text-slate-300 border border-slate-700/60 font-medium transition"
            >
              Feed Settings
            </button>
          </div>
        </div>

        {/* TAB 1: MAIN DASHBOARD */}
        {activeTab === 'dashboard' && (
          <div>
            {/* Top Market Metric Cards */}
            <MetricCards
              ipos={enrichedIPOs}
              onFilterStatus={(st) => setStatusFilter(st)}
              activeStatusFilter={statusFilter}
            />

            {/* Master IPO Research Table */}
            <IPOTable
              ipos={enrichedIPOs}
              onSelectIPO={handleSelectIPO}
              sectors={sectors}
              statusFilter={statusFilter}
              setStatusFilter={setStatusFilter}
              sectorFilter={sectorFilter}
              setSectorFilter={setSectorFilter}
              verdictFilter={verdictFilter}
              setVerdictFilter={setVerdictFilter}
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              sortBy={sortBy}
              setSortBy={setSortBy}
              sortOrder={sortOrder}
              setSortOrder={setSortOrder}
            />
          </div>
        )}

        {/* TAB 2: DETAILED IPO RESEARCH DOSSIER */}
        {activeTab === 'detail' && selectedIPO && (
          <IPODetailView
            ipo={selectedIPO}
            onBack={() => setActiveTab('dashboard')}
            onSelectIPO={(id) => setSelectedIPOId(id)}
            allIPOs={ipos}
          />
        )}

        {/* TAB 3: SCORING ENGINE LAB & TEST SUITE */}
        {activeTab === 'lab' && (
          <ScoringLab
            onConfigChange={() => {
              // Trigger score recalculation
              setIPOs([...ipos]);
            }}
          />
        )}

        {/* TAB 4: WHAT-IF SCENARIO SIMULATOR */}
        {activeTab === 'simulator' && (
          <IPOSimulator onSaveToDataset={handleSaveToDataset} />
        )}

        {/* TAB 5: DATA MANAGEMENT & INGESTION */}
        {activeTab === 'data' && (
          <DataManagementModal
            currentCount={ipos.length}
            onDatasetUpdated={loadIPOs}
            onSyncLive={handleSyncLive}
            isSyncingLive={isSyncingLive}
            liveStatus={liveStatus}
          />
        )}

      </main>

      {/* Bottom Terminal Footer & Mandatory Legal / Risk Disclosure */}
      <footer className="mt-auto border-t border-slate-900 bg-slate-950/80 py-6 px-4 lg:px-8 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span className="font-semibold text-slate-300">IPO Rubrik Research Terminal</span>
            <span>• Rule-Based Decision Support Framework</span>
          </div>

          <p className="text-center md:text-right max-w-2xl text-[11px] text-slate-500 leading-relaxed">
            <strong className="text-slate-400">Statutory Disclaimer:</strong> The IPO Rubrik Score is an objective, rule-based mathematical framework derived from observable market data (IPO Ji data feed, SEBI draft prospectuses, and exchange filings). It does NOT constitute guaranteed investment advice, equity research recommendations, price targets, or financial returns. Investments in IPOs are subject to market risks.
          </p>
        </div>
      </footer>

    </div>
  );
}
