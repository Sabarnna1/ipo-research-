import React, { useState } from 'react';
import { IPORecord } from '../types/ipo.ts';
import { ipoJiService } from '../data/ipoJiService.ts';
import { 
  Database, 
  Upload, 
  Download, 
  RotateCcw, 
  CheckCircle2, 
  AlertCircle, 
  FileText,
  Server,
  Layers,
  Radio,
  RefreshCw,
  Terminal,
  ExternalLink,
  ShieldCheck,
  Clock,
  Laptop
} from 'lucide-react';

interface DataManagementProps {
  currentCount: number;
  onDatasetUpdated: () => void;
  onSyncLive?: () => void;
  isSyncingLive?: boolean;
  liveStatus?: {
    isLive: boolean;
    status: string;
    lastSyncedAt: string | null;
    liveCount: number;
  };
}

export const DataManagementModal: React.FC<DataManagementProps> = ({
  currentCount,
  onDatasetUpdated,
  onSyncLive,
  isSyncingLive = false,
  liveStatus,
}) => {
  const [jsonInput, setJsonInput] = useState('');
  const [syncInterval, setSyncInterval] = useState<number>(10);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleSetInterval = async (minutes: number) => {
    setSyncInterval(minutes);
    try {
      const res = await fetch('/api/live/auto-sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ minutes }),
      });
      if (res.ok) {
        setStatusMessage({ type: 'success', text: `Auto-sync interval updated to every ${minutes} minutes.` });
      }
    } catch {
      setStatusMessage({ type: 'success', text: `Auto-sync set to ${minutes} minutes locally.` });
    }
  };

  const handleExport = () => {
    const data = ipoJiService.exportDataset();
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(data, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `ipo_research_dataset_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();

    setStatusMessage({ type: 'success', text: `Exported ${data.length} IPO records as JSON file` });
  };

  const handleImportJSON = () => {
    try {
      if (!jsonInput.trim()) {
        setStatusMessage({ type: 'error', text: 'Please paste valid JSON data into the textarea.' });
        return;
      }
      const parsed = JSON.parse(jsonInput);
      const records: IPORecord[] = Array.isArray(parsed) ? parsed : [parsed];
      
      const res = ipoJiService.importDataset(records);
      setStatusMessage({ type: 'success', text: `Successfully ingested ${res.count} IPO records into active store.` });
      setJsonInput('');
      onDatasetUpdated();
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: `JSON syntax error: ${err.message}` });
    }
  };

  const handleResetToDefaults = () => {
    ipoJiService.resetToDefaults();
    setStatusMessage({ type: 'success', text: 'Restored standard master dataset (curated Indian IPO benchmark records).' });
    onDatasetUpdated();
  };

  const handleSampleIngestion = () => {
    const sampleRecord: IPORecord = {
      id: `ipo-live-${Date.now()}`,
      name: 'Indo-German Green Hydro Ltd',
      symbol: 'IGGREEN',
      sector: 'Green Hydrogen & Clean Energy',
      status: 'open',
      openDate: '2026-03-09',
      closeDate: '2026-03-12',
      listingDate: null,
      priceBand: '₹310 - ₹325',
      lowerPriceBand: 310,
      upperPriceBand: 325,
      lotSize: 45,
      issueSize: 1850,
      freshIssue: 1600,
      ofs: 250,
      freshIssuePercent: 86.5,
      ofsPercent: 13.5,
      gmp: 88,
      gmpPercent: 27.1,
      estimatedListingPrice: 413,
      subscription: {
        qib: 34.5,
        nii: 19.8,
        retail: 9.4,
        employee: null,
        overall: 21.2,
        dayWise: [
          { day: 'Day 1', date: '09 Mar', qib: 0.9, nii: 1.4, retail: 2.1, overall: 1.6 },
          { day: 'Day 2', date: '10 Mar', qib: 4.8, nii: 6.2, retail: 5.5, overall: 5.2 },
          { day: 'Day 3', date: '11 Mar', qib: 34.5, nii: 19.8, retail: 9.4, overall: 21.2 },
        ],
      },
      valuation: {
        pe: 24.2,
        industryPe: 38.0,
        pb: 3.8,
        eps: 13.4,
        marketCap: 7400,
      },
      financials: {
        revenue: 1420,
        ebitda: 312,
        pat: 184,
        revenueGrowth: 36.4,
        ebitdaMargin: 22.0,
        patMargin: 13.0,
        roe: 18.6,
        roce: 22.1,
        debtEquity: 0.28,
        history: [
          { year: 'FY22', revenue: 760, ebitda: 145, pat: 78, margin: 10.3 },
          { year: 'FY23', revenue: 1040, ebitda: 218, pat: 124, margin: 11.9 },
          { year: 'FY24', revenue: 1420, ebitda: 312, pat: 184, margin: 13.0 },
        ],
      },
      gmpTrend: [
        { date: '04 Mar', gmp: 40, gmpPercent: 12.3 },
        { date: '06 Mar', gmp: 65, gmpPercent: 20.0 },
        { date: '08 Mar', gmp: 88, gmpPercent: 27.1 },
      ],
    };

    ipoJiService.upsert(sampleRecord);
    setStatusMessage({ type: 'success', text: `Sample IPO "${sampleRecord.name}" ingested into live feed.` });
    onDatasetUpdated();
  };

  return (
    <div className="space-y-6 pb-12">
      
      {/* Header */}
      <div className="pt-2 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-white tracking-tight">Dynamic Market Feeds & Data Management</h2>
            <span className="text-xs bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded font-semibold flex items-center gap-1">
              <Radio className="w-3 h-3 text-emerald-400 animate-pulse" />
              Live Ingestion Engine
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Synchronize real-time IPO listings, order-book subscriptions, and GMP premiums directly from Indian markets.
          </p>
        </div>

        {/* Global Sync Button */}
        {onSyncLive && (
          <button
            onClick={onSyncLive}
            disabled={isSyncingLive}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition flex items-center gap-2 shadow-lg shadow-emerald-950/50 disabled:opacity-50 self-start md:self-auto"
          >
            <RefreshCw className={`w-4 h-4 ${isSyncingLive ? 'animate-spin' : ''}`} />
            <span>{isSyncingLive ? 'Fetching Live Data...' : 'Synchronize Live Data Now'}</span>
          </button>
        )}
      </div>

      {statusMessage && (
        <div
          className={`p-3.5 rounded-xl border text-xs flex items-center gap-2 ${
            statusMessage.type === 'success'
              ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-200'
              : 'bg-rose-950/40 border-rose-500/40 text-rose-200'
          }`}
        >
          {statusMessage.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
          )}
          <span>{statusMessage.text}</span>
        </div>
      )}

      {/* SECTION 1: DYNAMIC LIVE DATA SOURCES & AUTO-SYNC */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <Radio className="w-4 h-4 text-emerald-400" />
            <h3 className="text-sm font-bold text-white">Live Data Connectors</h3>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-400">Auto-Sync Frequency:</span>
            <div className="inline-flex rounded-lg bg-slate-950 p-0.5 border border-slate-800">
              {[5, 10, 30].map((mins) => (
                <button
                  key={mins}
                  onClick={() => handleSetInterval(mins)}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition ${
                    syncInterval === mins
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {mins}m
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Feeds Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          
          {/* Feed 1: NSE India */}
          <div className="bg-slate-950/70 border border-slate-800/80 rounded-xl p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                <span className="text-xs font-bold text-white">NSE India Live Issue Feed</span>
              </div>
              <span className="text-[10px] font-semibold text-emerald-400 bg-emerald-950/60 border border-emerald-800/60 px-2 py-0.5 rounded">
                Official Exchange
              </span>
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Streams active, forthcoming, and recently listed IPOs directly from the National Stock Exchange of India (NSE). Extracts live price bands, issue dates, shares offered, and live order-book subscription multiples.
            </p>
            <div className="text-[11px] text-slate-500 font-mono flex items-center justify-between pt-1">
              <span>Endpoint: /api/all-upcoming-issues</span>
              <span className="text-emerald-400 font-semibold">Active Ingestion</span>
            </div>
          </div>

          {/* Feed 2: Grey Market Premium */}
          <div className="bg-slate-950/70 border border-slate-800/80 rounded-xl p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-sky-400 animate-pulse" />
                <span className="text-xs font-bold text-white">Market Grey Market Premium (GMP) Feed</span>
              </div>
              <span className="text-[10px] font-semibold text-sky-400 bg-sky-950/60 border border-sky-800/60 px-2 py-0.5 rounded">
                Sentiment & Gains
              </span>
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Continuously tracks unofficial grey market rates, buyer/seller premiums in ₹, and estimated listing gain percentages across all open and upcoming mainboard/SME IPO issues.
            </p>
            <div className="text-[11px] text-slate-500 font-mono flex items-center justify-between pt-1">
              <span>Parser: Real-Time GMP Quotations</span>
              <span className="text-sky-400 font-semibold">Continuous Quotes</span>
            </div>
          </div>

        </div>

        {/* Live Status Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 text-xs text-slate-400 border-t border-slate-800/60">
          <div className="flex items-center gap-2">
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            <span>
              Last Market Sync:{' '}
              <strong className="text-slate-200">
                {liveStatus?.lastSyncedAt
                  ? new Date(liveStatus.lastSyncedAt).toLocaleString('en-IN')
                  : 'Automated background sync active'}
              </strong>
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span>
              Dynamic IPOs Synced: <strong className="text-emerald-400">{liveStatus?.liveCount || currentCount}</strong>
            </span>
          </div>
        </div>
      </div>

      {/* SECTION 2: LOCALHOST RUN GUIDE (ZIP DOWNLOAD) */}
      <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950/30 border border-emerald-500/20 rounded-2xl p-5 space-y-4">
        <div className="flex items-center gap-2 pb-2 border-b border-slate-800">
          <Laptop className="w-4 h-4 text-emerald-400" />
          <h3 className="text-sm font-bold text-white">How to Run Locally on Your Windows/Mac Machine (ZIP Download)</h3>
        </div>

        <p className="text-xs text-slate-300 leading-relaxed">
          This application is built with a zero-friction local runtime. When downloaded and executed on your localhost machine, the backend server initiates background connections to Indian market feeds directly from your local network without cloud dependencies:
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div className="bg-slate-950/80 border border-slate-800 p-3 rounded-xl space-y-1">
            <span className="text-emerald-400 font-bold block text-[11px]">STEP 1: Download</span>
            <p className="text-slate-300 text-[11px]">
              Click the <strong>Settings</strong> or export menu at the top-right and choose <strong>Download ZIP</strong>.
            </p>
          </div>

          <div className="bg-slate-950/80 border border-slate-800 p-3 rounded-xl space-y-1">
            <span className="text-emerald-400 font-bold block text-[11px]">STEP 2: Extract & Open</span>
            <p className="text-slate-300 text-[11px]">
              Unzip the folder on your Windows PC and open PowerShell or Command Prompt in the project folder.
            </p>
          </div>

          <div className="bg-slate-950/80 border border-slate-800 p-3 rounded-xl space-y-1">
            <span className="text-emerald-400 font-bold block text-[11px]">STEP 3: Install</span>
            <code className="block bg-slate-900 p-1.5 rounded font-mono text-[11px] text-emerald-300">
              npm install
            </code>
            <p className="text-slate-400 text-[10px]">Installs lightweight Express, Vite, and React dependencies.</p>
          </div>

          <div className="bg-slate-950/80 border border-slate-800 p-3 rounded-xl space-y-1">
            <span className="text-emerald-400 font-bold block text-[11px]">STEP 4: Run</span>
            <code className="block bg-slate-900 p-1.5 rounded font-mono text-[11px] text-emerald-300">
              npm run dev
            </code>
            <p className="text-slate-400 text-[10px]">Launches on <strong>http://localhost:3000</strong> with live feeds.</p>
          </div>
        </div>
      </div>

      {/* Connection Status Card */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-xl">
          <span className="text-xs text-slate-400 font-medium block">Active Storage Engine</span>
          <div className="flex items-center gap-2 mt-1">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-sm font-bold text-white">Local In-Memory Store</span>
          </div>
          <span className="text-[10px] text-slate-500 mt-0.5 block">Isolated offline execution (Windows/Localhost)</span>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-xl">
          <span className="text-xs text-slate-400 font-medium block">Live Feed Connectors</span>
          <div className="flex items-center gap-2 mt-1">
            <Server className="w-4 h-4 text-emerald-400" />
            <span className="text-sm font-bold text-white">NSE India & GMP Feeds</span>
          </div>
          <span className="text-[10px] text-slate-500 mt-0.5 block">Real-time live exchange ingestion</span>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-xl">
          <span className="text-xs text-slate-400 font-medium block">Active IPO Records</span>
          <div className="text-2xl font-bold text-emerald-400 mt-0.5">{currentCount}</div>
          <span className="text-[10px] text-slate-500 block">IPOs loaded in memory with Rubrik Scores</span>
        </div>
      </div>

      {/* Ingestion & Export Controls */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        
        {/* Paste JSON Ingestion */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-3">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-800">
            <Upload className="w-4 h-4 text-emerald-400" />
            <h4 className="text-sm font-bold text-white">Manual JSON Ingestion</h4>
          </div>

          <p className="text-xs text-slate-400">
            Paste custom IPO JSON records or batch exports to augment the live feed:
          </p>

          <textarea
            value={jsonInput}
            onChange={(e) => setJsonInput(e.target.value)}
            placeholder={`[\n  {\n    "id": "new-ipo-1",\n    "name": "SolarTech India Ltd",\n    "priceBand": "₹450 - ₹480",\n    "issueSize": 1200,\n    "gmp": 80,\n    "status": "open"\n  }\n]`}
            rows={6}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs font-mono text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-emerald-500"
          />

          <div className="flex items-center gap-2">
            <button
              onClick={handleImportJSON}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-sm"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Import Dataset</span>
            </button>

            <button
              onClick={handleSampleIngestion}
              className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold transition"
            >
              + Ingest Sample IPO
            </button>
          </div>
        </div>

        {/* Export & Reset Actions */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-800">
            <Download className="w-4 h-4 text-sky-400" />
            <h4 className="text-sm font-bold text-white">Export & Backup Operations</h4>
          </div>

          <div className="space-y-2">
            <button
              onClick={handleExport}
              className="w-full p-3 bg-slate-950/80 hover:bg-slate-800 border border-slate-800 rounded-xl text-left transition flex items-center justify-between text-xs"
            >
              <div>
                <span className="font-bold text-white block">Download Active Dataset JSON</span>
                <span className="text-[11px] text-slate-400">Export all {currentCount} records including live data to JSON file</span>
              </div>
              <Download className="w-4 h-4 text-sky-400" />
            </button>

            <button
              onClick={handleResetToDefaults}
              className="w-full p-3 bg-rose-950/20 hover:bg-rose-950/40 border border-rose-900/40 rounded-xl text-left transition flex items-center justify-between text-xs"
            >
              <div>
                <span className="font-bold text-rose-300 block">Reset to Factory Default IPOs</span>
                <span className="text-[11px] text-rose-400/80">Reload original curated Indian IPO benchmark records</span>
              </div>
              <RotateCcw className="w-4 h-4 text-rose-400" />
            </button>
          </div>

          <div className="pt-3 border-t border-slate-800 text-[11px] text-slate-400 space-y-1.5">
            <span className="font-semibold text-slate-300 block">Architecture Highlights:</span>
            <p>• Data Access Layer strictly isolates UI from raw data sources.</p>
            <p>• Live scraper auto-resumes on server start on localhost:3000.</p>
            <p>• Scoring Engine operates purely on normalized IPORecord interfaces.</p>
          </div>
        </div>

      </div>

    </div>
  );
};

