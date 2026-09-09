import React, { useState } from 'react';
import { IPORecord, IPORubrikAnalysis } from '../types/ipo.ts';
import { calculateIPORubrikScore } from '../scoring/scoringEngine.ts';
import { 
  SlidersHorizontal, 
  Sparkles, 
  AlertOctagon, 
  CheckCircle2, 
  Save, 
  RotateCcw,
  Layers,
  TrendingUp,
  Scale
} from 'lucide-react';

interface IPOSimulatorProps {
  onSaveToDataset?: (ipo: IPORecord) => void;
}

export const IPOSimulator: React.FC<IPOSimulatorProps> = ({ onSaveToDataset }) => {
  // Simulator state with realistic default draft
  const [simName, setSimName] = useState('Acme Solar & Tech Ltd');
  const [simSector, setSimSector] = useState('Renewable Energy & Tech');
  const [simPrice, setSimPrice] = useState(480);
  const [simIssueSize, setSimIssueSize] = useState(2400); // ₹ Cr
  const [simFreshPct, setSimFreshPct] = useState(70);
  
  // Market Sentiment
  const [simGMP, setSimGMP] = useState(120); // in ₹
  const [simQib, setSimQib] = useState(45); // x
  const [simNii, setSimNii] = useState(25);
  const [simRetail, setSimRetail] = useState(12);

  // Valuation
  const [simPE, setSimPE] = useState(32);
  const [simIndustryPE, setSimIndustryPE] = useState(42);

  // Fundamentals
  const [simRevenueGrowth, setSimRevenueGrowth] = useState(28); // % YoY
  const [simPatMargin, setSimPatMargin] = useState(14); // %
  const [simROE, setSimROE] = useState(19); // %
  const [simDebtEquity, setSimDebtEquity] = useState(0.4);

  const [savedSuccess, setSavedSuccess] = useState(false);

  // Calculate GMP %
  const gmpPercent = simPrice > 0 ? (simGMP / simPrice) * 100 : 0;
  const ofsPct = 100 - simFreshPct;

  // Build synthetic IPORecord
  const syntheticIPO: IPORecord = {
    id: `sim-${Date.now()}`,
    name: simName,
    symbol: 'SIM',
    sector: simSector,
    status: 'upcoming',
    openDate: '2026-03-20',
    closeDate: '2026-03-23',
    listingDate: null,
    priceBand: `₹${simPrice - 20} - ₹${simPrice}`,
    lowerPriceBand: simPrice - 20,
    upperPriceBand: simPrice,
    lotSize: 30,
    issueSize: simIssueSize,
    freshIssue: (simIssueSize * simFreshPct) / 100,
    ofs: (simIssueSize * ofsPct) / 100,
    freshIssuePercent: simFreshPct,
    ofsPercent: ofsPct,
    gmp: simGMP,
    gmpPercent: Math.round(gmpPercent * 10) / 10,
    estimatedListingPrice: simPrice + simGMP,
    subscription: {
      qib: simQib,
      nii: simNii,
      retail: simRetail,
      employee: null,
      overall: Math.round(((simQib * 0.5) + (simNii * 0.15) + (simRetail * 0.35)) * 10) / 10,
    },
    valuation: {
      pe: simPE,
      industryPe: simIndustryPE,
      pb: 4.5,
      eps: 15.0,
      marketCap: simIssueSize * 4,
    },
    financials: {
      revenue: Math.round(simIssueSize * 0.8),
      ebitda: Math.round(simIssueSize * 0.8 * 0.22),
      pat: Math.round(simIssueSize * 0.8 * (simPatMargin / 100)),
      revenueGrowth: simRevenueGrowth,
      ebitdaMargin: 22,
      patMargin: simPatMargin,
      roe: simROE,
      roce: simROE + 2,
      debtEquity: simDebtEquity,
    },
  };

  const analysis: IPORubrikAnalysis = calculateIPORubrikScore(syntheticIPO);

  const handleSave = () => {
    if (onSaveToDataset) {
      onSaveToDataset(syntheticIPO);
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    }
  };

  const isGood = analysis.verdict === 'GOOD BUY';
  const isWatch = analysis.verdict === 'NEUTRAL / WATCH';

  return (
    <div className="space-y-6 pb-12">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-white tracking-tight">IPO What-If Scenario Simulator</h2>
            <span className="text-xs bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded font-semibold">
              Live Interactive
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Tweak market variables (GMP, QIB demand, OFS %, P/E multiples) and observe live Rubrik score reactions.
          </p>
        </div>

        <button
          onClick={handleSave}
          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-sm"
        >
          <Save className="w-3.5 h-3.5" />
          <span>Save to Local Dashboard</span>
        </button>
      </div>

      {savedSuccess && (
        <div className="p-3 bg-emerald-950/50 border border-emerald-500/40 text-emerald-300 text-xs rounded-xl flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>Scenario successfully added to your active IPO dataset!</span>
        </div>
      )}

      {/* Live Result Score Card */}
      <div className="bg-slate-900/95 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
              Simulated Rubrik Score Output
            </span>
            <div className="flex items-baseline gap-3 mt-1">
              <span className={`text-5xl font-black ${
                isGood ? 'text-emerald-400' : isWatch ? 'text-amber-400' : 'text-rose-400'
              }`}>
                {analysis.rubrikScore}
              </span>
              <span className="text-lg text-slate-500">/ 100 Points</span>
              <span className={`px-3 py-1 rounded-lg text-xs font-extrabold uppercase border ${
                isGood
                  ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400'
                  : isWatch
                  ? 'bg-amber-400/15 border-amber-400/30 text-amber-300'
                  : 'bg-rose-500/15 border-rose-500/30 text-rose-400'
              }`}>
                {analysis.verdict}
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-2">
              Confidence: <span className="font-semibold text-emerald-400">{analysis.confidence.level} ({analysis.confidence.percent}%)</span> • {analysis.confidence.reason}
            </p>
          </div>

          {/* Mini Points Bar */}
          <div className="grid grid-cols-5 gap-2 text-center text-[10px]">
            <div className="bg-slate-950/60 p-2 rounded-lg border border-slate-800">
              <span className="text-slate-400 block">GMP</span>
              <span className="font-bold text-emerald-400 text-xs">{analysis.breakdown.gmpScore.score}/20</span>
            </div>
            <div className="bg-slate-950/60 p-2 rounded-lg border border-slate-800">
              <span className="text-slate-400 block">Sub</span>
              <span className="font-bold text-sky-400 text-xs">{analysis.breakdown.subscriptionScore.score}/30</span>
            </div>
            <div className="bg-slate-950/60 p-2 rounded-lg border border-slate-800">
              <span className="text-slate-400 block">OFS</span>
              <span className="font-bold text-amber-400 text-xs">{analysis.breakdown.ofsScore.score}/15</span>
            </div>
            <div className="bg-slate-950/60 p-2 rounded-lg border border-slate-800">
              <span className="text-slate-400 block">Valuation</span>
              <span className="font-bold text-purple-400 text-xs">{analysis.breakdown.valuationScore.score}/20</span>
            </div>
            <div className="bg-slate-950/60 p-2 rounded-lg border border-slate-800">
              <span className="text-slate-400 block">Fund</span>
              <span className="font-bold text-teal-400 text-xs">{analysis.breakdown.fundamentalScore.score}/15</span>
            </div>
          </div>
        </div>

        {/* Observable Risks in Simulation */}
        {analysis.riskFlags.length > 0 && (
          <div className="mt-4 pt-3 border-t border-slate-800 flex items-center flex-wrap gap-2 text-[11px]">
            <span className="text-rose-400 font-semibold flex items-center gap-1">
              <AlertOctagon className="w-3.5 h-3.5" /> Triggered Risks:
            </span>
            {analysis.riskFlags.map((r, i) => (
              <span key={i} className="px-2 py-0.5 rounded bg-rose-950/40 text-rose-300 border border-rose-900/40">
                {r.title}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Simulator Control Matrix */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-xs">
        
        {/* Pillar 1: Issue Structure */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-800">
            <Layers className="w-4 h-4 text-amber-400" />
            <h4 className="font-bold text-white">Structure & Pricing</h4>
          </div>

          <div>
            <label className="text-slate-400 block mb-1">Company / Issue Name</label>
            <input
              type="text"
              value={simName}
              onChange={(e) => setSimName(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-white"
            />
          </div>

          <div>
            <div className="flex justify-between text-slate-300 mb-1">
              <span>Issue Price (Upper Band):</span>
              <span className="font-bold text-white">₹{simPrice}</span>
            </div>
            <input
              type="range"
              min="50"
              max="2000"
              step="10"
              value={simPrice}
              onChange={(e) => setSimPrice(Number(e.target.value))}
              className="w-full accent-emerald-500"
            />
          </div>

          <div>
            <div className="flex justify-between text-slate-300 mb-1">
              <span>Fresh Issue Share:</span>
              <span className="font-bold text-emerald-400">{simFreshPct}% (OFS: {ofsPct}%)</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={simFreshPct}
              onChange={(e) => setSimFreshPct(Number(e.target.value))}
              className="w-full accent-emerald-500"
            />
            <p className="text-[10px] text-slate-500 mt-1">
              Set Fresh Issue to 0% to test the 100% OFS penalty (OFS Score becomes 0).
            </p>
          </div>

          <div>
            <div className="flex justify-between text-slate-300 mb-1">
              <span>Issue Size:</span>
              <span className="font-bold text-white">₹{simIssueSize} Cr</span>
            </div>
            <input
              type="range"
              min="200"
              max="15000"
              step="100"
              value={simIssueSize}
              onChange={(e) => setSimIssueSize(Number(e.target.value))}
              className="w-full accent-emerald-500"
            />
          </div>
        </div>

        {/* Pillar 2: Market Demand & Sentiment */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-800">
            <TrendingUp className="w-4 h-4 text-emerald-400" />
            <h4 className="font-bold text-white">Demand & Sentiment</h4>
          </div>

          <div>
            <div className="flex justify-between text-slate-300 mb-1">
              <span>Grey Market Premium (GMP):</span>
              <span className={`font-bold ${simGMP >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                ₹{simGMP} ({gmpPercent.toFixed(1)}%)
              </span>
            </div>
            <input
              type="range"
              min="-100"
              max="600"
              step="10"
              value={simGMP}
              onChange={(e) => setSimGMP(Number(e.target.value))}
              className="w-full accent-emerald-500"
            />
          </div>

          <div>
            <div className="flex justify-between text-slate-300 mb-1">
              <span>QIB Institutional Subscription:</span>
              <span className="font-bold text-sky-400">{simQib}x</span>
            </div>
            <input
              type="range"
              min="0"
              max="200"
              value={simQib}
              onChange={(e) => setSimQib(Number(e.target.value))}
              className="w-full accent-sky-500"
            />
          </div>

          <div>
            <div className="flex justify-between text-slate-300 mb-1">
              <span>Retail Subscription:</span>
              <span className="font-bold text-amber-400">{simRetail}x</span>
            </div>
            <input
              type="range"
              min="0"
              max="50"
              value={simRetail}
              onChange={(e) => setSimRetail(Number(e.target.value))}
              className="w-full accent-amber-500"
            />
          </div>
        </div>

        {/* Pillar 3: Valuation & Fundamentals */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-800">
            <Scale className="w-4 h-4 text-purple-400" />
            <h4 className="font-bold text-white">Valuation & Health</h4>
          </div>

          <div>
            <div className="flex justify-between text-slate-300 mb-1">
              <span>IPO Asking P/E:</span>
              <span className="font-bold text-purple-400">{simPE}x (Industry: {simIndustryPE}x)</span>
            </div>
            <input
              type="range"
              min="-10"
              max="120"
              value={simPE}
              onChange={(e) => setSimPE(Number(e.target.value))}
              className="w-full accent-purple-500"
            />
            <span className="text-[10px] text-slate-500">
              Set negative to simulate loss-making IPO.
            </span>
          </div>

          <div>
            <div className="flex justify-between text-slate-300 mb-1">
              <span>YoY Revenue Growth:</span>
              <span className="font-bold text-teal-400">+{simRevenueGrowth}%</span>
            </div>
            <input
              type="range"
              min="-10"
              max="80"
              value={simRevenueGrowth}
              onChange={(e) => setSimRevenueGrowth(Number(e.target.value))}
              className="w-full accent-teal-500"
            />
          </div>

          <div>
            <div className="flex justify-between text-slate-300 mb-1">
              <span>PAT Margin:</span>
              <span className="font-bold text-white">{simPatMargin}%</span>
            </div>
            <input
              type="range"
              min="-10"
              max="40"
              value={simPatMargin}
              onChange={(e) => setSimPatMargin(Number(e.target.value))}
              className="w-full accent-emerald-500"
            />
          </div>

          <div>
            <div className="flex justify-between text-slate-300 mb-1">
              <span>Debt to Equity (D/E):</span>
              <span className={`font-bold ${simDebtEquity > 1.5 ? 'text-rose-400' : 'text-white'}`}>
                {simDebtEquity.toFixed(2)}x
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="3"
              step="0.1"
              value={simDebtEquity}
              onChange={(e) => setSimDebtEquity(Number(e.target.value))}
              className="w-full accent-rose-500"
            />
          </div>
        </div>

      </div>

    </div>
  );
};
