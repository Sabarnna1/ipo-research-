import React, { useState } from 'react';
import { IPORecord, IPORubrikAnalysis } from '../types/ipo.ts';
import { calculateIPORubrikScore } from '../scoring/scoringEngine.ts';
import { IssueStructureChart } from './charts/IssueStructureChart.tsx';
import { SubscriptionChart } from './charts/SubscriptionChart.tsx';
import { GMPTrendChart } from './charts/GMPTrendChart.tsx';
import { FinancialsChart } from './charts/FinancialsChart.tsx';
import { 
  ArrowLeft, 
  ShieldAlert, 
  CheckCircle, 
  HelpCircle, 
  TrendingUp, 
  PieChart as PieIcon, 
  Layers, 
  Scale, 
  FileText, 
  AlertOctagon, 
  Sparkles,
  Calendar,
  IndianRupee,
  Share2
} from 'lucide-react';

interface IPODetailViewProps {
  ipo: IPORecord;
  onBack: () => void;
  onSelectIPO?: (id: string) => void;
  allIPOs?: IPORecord[];
}

export const IPODetailView: React.FC<IPODetailViewProps> = ({
  ipo,
  onBack,
  onSelectIPO,
  allIPOs = [],
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'overview' | 'structure' | 'subscription' | 'gmp' | 'financials' | 'completeness'>('overview');

  const analysis: IPORubrikAnalysis = calculateIPORubrikScore(ipo);

  const isGood = analysis.verdict === 'GOOD BUY';
  const isWatch = analysis.verdict === 'NEUTRAL / WATCH';
  const isBad = analysis.verdict === 'BAD BUY';

  const verdictBg = isGood
    ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400'
    : isWatch
    ? 'bg-amber-400/15 border-amber-400/30 text-amber-300'
    : 'bg-rose-500/15 border-rose-500/30 text-rose-400';

  const { breakdown, confidence, riskFlags, interpretation, dataCompleteness } = analysis;

  return (
    <div className="space-y-6 pb-12">
      
      {/* Top Header & Breadcrumb */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
        <div className="flex items-center gap-3">
          <button
            id="back-to-dashboard-btn"
            onClick={onBack}
            className="p-2 bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white rounded-xl border border-slate-800 transition flex items-center gap-1.5 text-xs font-semibold"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Dashboard</span>
          </button>

          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold text-white tracking-tight">{ipo.name}</h2>
              {ipo.symbol && (
                <span className="text-xs bg-slate-800 text-slate-300 px-2 py-0.5 rounded font-mono font-bold">
                  {ipo.symbol}
                </span>
              )}
              <span
                className={`text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded ${
                  ipo.status === 'open'
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                    : ipo.status === 'upcoming'
                    ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                    : 'bg-purple-500/20 text-purple-400 border border-purple-500/30'
                }`}
              >
                {ipo.status}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Sector: <span className="text-slate-300 font-medium">{ipo.sector}</span> • Primary Feed:{' '}
              <span className="text-emerald-400 font-medium">IPO Ji Verified</span>
            </p>
          </div>
        </div>

        {/* Quick Switcher among IPOs */}
        {allIPOs.length > 1 && onSelectIPO && (
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400">Jump to:</span>
            <select
              id="quick-jump-ipo-select"
              value={ipo.id}
              onChange={(e) => onSelectIPO(e.target.value)}
              className="bg-slate-900 border border-slate-800 text-slate-200 rounded-xl px-3 py-1.5 text-xs focus:outline-none focus:border-emerald-500 max-w-[200px] truncate"
            >
              {allIPOs.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Hero Research Dossier Banner */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
        
        {/* Glow accent */}
        <div
          className={`absolute -right-20 -top-20 w-64 h-64 rounded-full blur-3xl opacity-20 pointer-events-none ${
            isGood ? 'bg-emerald-500' : isWatch ? 'bg-amber-400' : 'bg-rose-500'
          }`}
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          
          {/* Main Score Display */}
          <div className="lg:col-span-4 flex flex-col items-center lg:items-start text-center lg:text-left border-b lg:border-b-0 lg:border-r border-slate-800 pb-5 lg:pb-0 lg:pr-6">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 block mb-1">
              IPO Rubrik Score (100 Max)
            </span>
            <div className="flex items-baseline gap-2">
              <span className={`text-6xl font-black tracking-tight ${
                isGood ? 'text-emerald-400' : isWatch ? 'text-amber-400' : 'text-rose-400'
              }`}>
                {analysis.rubrikScore}
              </span>
              <span className="text-xl text-slate-500 font-semibold">/ 100</span>
            </div>

            <div className="mt-3">
              <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-extrabold tracking-wide uppercase border ${verdictBg}`}>
                <span className="w-2 h-2 rounded-full bg-current" />
                <span>{analysis.verdict}</span>
              </span>
            </div>

            {/* Confidence & Completeness */}
            <div className="mt-4 flex items-center gap-2 text-xs">
              <span className="text-slate-400">Confidence:</span>
              <span className={`font-semibold ${
                confidence.level === 'High' ? 'text-emerald-400' : confidence.level === 'Medium' ? 'text-amber-300' : 'text-rose-400'
              }`}>
                {confidence.level} ({confidence.percent}%)
              </span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1 italic leading-relaxed">
              "{confidence.reason}"
            </p>
          </div>

          {/* Quick Factoids & Structural Overview */}
          <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-3">
            
            <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800">
              <span className="text-[10px] text-slate-400 block uppercase font-medium">Price Band</span>
              <span className="text-sm font-bold text-white block mt-0.5">{ipo.priceBand}</span>
              <span className="text-[10px] text-slate-400 mt-0.5 block">Lot Size: {ipo.lotSize} shares</span>
            </div>

            <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800">
              <span className="text-[10px] text-slate-400 block uppercase font-medium">Issue Size</span>
              <span className="text-sm font-bold text-white block mt-0.5">₹{ipo.issueSize.toLocaleString('en-IN')} Cr</span>
              <span className="text-[10px] text-slate-400 mt-0.5 block">
                Fresh: {ipo.freshIssuePercent?.toFixed(0) ?? '—'}% • OFS: {ipo.ofsPercent?.toFixed(0) ?? '—'}%
              </span>
            </div>

            <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800">
              <span className="text-[10px] text-slate-400 block uppercase font-medium">GMP Sentiment</span>
              <span className={`text-sm font-bold block mt-0.5 ${
                (ipo.gmpPercent ?? 0) > 0 ? 'text-emerald-400' : (ipo.gmpPercent ?? 0) < 0 ? 'text-rose-400' : 'text-slate-300'
              }`}>
                {ipo.gmpPercent !== null ? `${ipo.gmpPercent > 0 ? '+' : ''}${ipo.gmpPercent.toFixed(1)}%` : 'Not Quoted'}
              </span>
              <span className="text-[10px] text-slate-400 mt-0.5 block">
                {ipo.gmp ? `₹${ipo.gmp} premium` : 'Grey market flat'}
              </span>
            </div>

            <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800">
              <span className="text-[10px] text-slate-400 block uppercase font-medium">Overall Demand</span>
              <span className="text-sm font-bold text-white block mt-0.5">
                {ipo.subscription.overall !== null ? `${ipo.subscription.overall.toFixed(1)}x` : 'Upcoming'}
              </span>
              <span className="text-[10px] text-slate-400 mt-0.5 block">
                QIB: {ipo.subscription.qib ? `${ipo.subscription.qib.toFixed(1)}x` : '—'}
              </span>
            </div>

            <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800">
              <span className="text-[10px] text-slate-400 block uppercase font-medium">IPO P/E vs Industry</span>
              <span className="text-sm font-bold text-white block mt-0.5">
                {ipo.valuation.pe ? `${ipo.valuation.pe.toFixed(1)}x` : 'N/A'}
              </span>
              <span className="text-[10px] text-slate-400 mt-0.5 block">
                Peer: {ipo.valuation.industryPe ? `${ipo.valuation.industryPe.toFixed(1)}x` : 'N/A'}
              </span>
            </div>

            <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800">
              <span className="text-[10px] text-slate-400 block uppercase font-medium">Return on Equity</span>
              <span className="text-sm font-bold text-emerald-400 block mt-0.5">
                {ipo.financials.roe !== null ? `${ipo.financials.roe.toFixed(1)}%` : 'N/A'}
              </span>
              <span className="text-[10px] text-slate-400 mt-0.5 block">
                ROCE: {ipo.financials.roce !== null ? `${ipo.financials.roce.toFixed(1)}%` : 'N/A'}
              </span>
            </div>

            <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800">
              <span className="text-[10px] text-slate-400 block uppercase font-medium">Bidding Window</span>
              <span className="text-xs font-semibold text-white block mt-0.5">{ipo.openDate}</span>
              <span className="text-[10px] text-slate-400 mt-0.5 block">Closes: {ipo.closeDate}</span>
            </div>

            <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800">
              <span className="text-[10px] text-slate-400 block uppercase font-medium">Listing Status</span>
              <span className="text-xs font-semibold text-white block mt-0.5">
                {ipo.status === 'listed' ? `Listed (${ipo.listingDate})` : 'Awaiting Bidding'}
              </span>
              <span className="text-[10px] text-emerald-400 mt-0.5 block">
                {ipo.listingGainPercent ? `Gain: +${ipo.listingGainPercent.toFixed(1)}%` : '—'}
              </span>
            </div>

          </div>

        </div>

      </div>

      {/* 5-Component Rubrik Breakdown Grid (Explainability Mandate) */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="text-base font-bold text-white tracking-tight">Rubrik Score Explainability Breakdown</h3>
            <p className="text-xs text-slate-400">
              Transparent 100-point composition across 5 core pillars. No black-box scores.
            </p>
          </div>
          <span className="text-xs text-slate-400">Total: {analysis.rubrikScore} / 100 Points</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
          
          {/* A. GMP / Sentiment */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-200">A. GMP Sentiment</span>
                <span className="text-xs font-extrabold text-emerald-400">
                  {breakdown.gmpScore.score} / {breakdown.gmpScore.maxScore}
                </span>
              </div>
              <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden my-2">
                <div
                  className="bg-emerald-500 h-full"
                  style={{ width: `${(breakdown.gmpScore.score / breakdown.gmpScore.maxScore) * 100}%` }}
                />
              </div>
              <p className="text-[11px] text-slate-300 leading-relaxed mt-2">
                {breakdown.gmpScore.explanation}
              </p>
            </div>
            <div className="mt-3 pt-2 border-t border-slate-800 text-[10px] text-slate-400">
              Capped sentiment expectation
            </div>
          </div>

          {/* B. Subscription Demand */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-200">B. Subscription</span>
                <span className="text-xs font-extrabold text-sky-400">
                  {breakdown.subscriptionScore.score} / {breakdown.subscriptionScore.maxScore}
                </span>
              </div>
              <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden my-2">
                <div
                  className="bg-sky-500 h-full"
                  style={{ width: `${(breakdown.subscriptionScore.score / breakdown.subscriptionScore.maxScore) * 100}%` }}
                />
              </div>
              <p className="text-[11px] text-slate-300 leading-relaxed mt-2">
                {breakdown.subscriptionScore.explanation}
              </p>
            </div>
            <div className="mt-3 pt-2 border-t border-slate-800 text-[10px] text-slate-400">
              QIB (15) + NII (8) + Ret (5) + Tot (2)
            </div>
          </div>

          {/* C. OFS vs Fresh Issue */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-200">C. OFS vs Fresh</span>
                <span className="text-xs font-extrabold text-amber-400">
                  {breakdown.ofsScore.score} / {breakdown.ofsScore.maxScore}
                </span>
              </div>
              <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden my-2">
                <div
                  className="bg-amber-500 h-full"
                  style={{ width: `${(breakdown.ofsScore.score / breakdown.ofsScore.maxScore) * 100}%` }}
                />
              </div>
              <p className="text-[11px] text-slate-300 leading-relaxed mt-2">
                {breakdown.ofsScore.explanation}
              </p>
            </div>
            <div className="mt-3 pt-2 border-t border-slate-800 text-[10px] text-slate-400">
              Fresh capital vs secondary exit
            </div>
          </div>

          {/* D. Valuation */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-200">D. Valuation</span>
                <span className="text-xs font-extrabold text-purple-400">
                  {breakdown.valuationScore.score} / {breakdown.valuationScore.maxScore}
                </span>
              </div>
              <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden my-2">
                <div
                  className="bg-purple-500 h-full"
                  style={{ width: `${(breakdown.valuationScore.score / breakdown.valuationScore.maxScore) * 100}%` }}
                />
              </div>
              <p className="text-[11px] text-slate-300 leading-relaxed mt-2">
                {breakdown.valuationScore.explanation}
              </p>
            </div>
            <div className="mt-3 pt-2 border-t border-slate-800 text-[10px] text-slate-400">
              P/E vs peers & P/B multiples
            </div>
          </div>

          {/* E. Fundamentals */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-200">E. Fundamentals</span>
                <span className="text-xs font-extrabold text-teal-400">
                  {breakdown.fundamentalScore.score} / {breakdown.fundamentalScore.maxScore}
                </span>
              </div>
              <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden my-2">
                <div
                  className="bg-teal-500 h-full"
                  style={{ width: `${(breakdown.fundamentalScore.score / breakdown.fundamentalScore.maxScore) * 100}%` }}
                />
              </div>
              <p className="text-[11px] text-slate-300 leading-relaxed mt-2">
                {breakdown.fundamentalScore.explanation}
              </p>
            </div>
            <div className="mt-3 pt-2 border-t border-slate-800 text-[10px] text-slate-400">
              Margins, growth, ROE & leverage
            </div>
          </div>

        </div>
      </div>

      {/* Risk Flags & Opportunities Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        
        {/* Automated Risk Flags */}
        <div className="lg:col-span-6 bg-slate-900/90 border border-slate-800 rounded-xl p-5">
          <div className="flex items-center gap-2 mb-3">
            <AlertOctagon className="w-4 h-4 text-rose-400" />
            <h4 className="text-sm font-bold text-white tracking-tight">Observable Risk Flags</h4>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-800 text-slate-300">
              {riskFlags.length} Flagged
            </span>
          </div>

          {riskFlags.length === 0 ? (
            <div className="p-4 bg-emerald-950/20 rounded-lg border border-emerald-500/20 text-emerald-400 text-xs flex items-center gap-2">
              <CheckCircle className="w-4 h-4" />
              <span>No critical high-severity risk triggers observed in current filed data.</span>
            </div>
          ) : (
            <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
              {riskFlags.map((risk, idx) => (
                <div
                  key={idx}
                  className={`p-3 rounded-lg border text-xs ${
                    risk.severity === 'high'
                      ? 'bg-rose-950/30 border-rose-500/30 text-rose-200'
                      : risk.severity === 'medium'
                      ? 'bg-amber-950/30 border-amber-500/30 text-amber-200'
                      : 'bg-slate-950 border-slate-800 text-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold flex items-center gap-1.5">
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          risk.severity === 'high' ? 'bg-rose-400' : 'bg-amber-400'
                        }`}
                      />
                      {risk.title}
                    </span>
                    <span className="text-[10px] px-1.5 py-0.5 bg-slate-900 rounded font-mono text-slate-400">
                      {risk.tag}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-slate-400 leading-relaxed">{risk.description}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Investment Interpretation / Synthesis */}
        <div className="lg:col-span-6 bg-slate-900/90 border border-slate-800 rounded-xl p-5">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="w-4 h-4 text-emerald-400" />
            <h4 className="text-sm font-bold text-white tracking-tight">Decision Support Interpretation</h4>
          </div>

          <div className="space-y-3 text-xs">
            {/* Why it scores well */}
            <div className="p-3 bg-slate-950/60 rounded-lg border border-slate-800">
              <span className="font-bold text-emerald-400 block mb-1">Why this IPO scores well:</span>
              <ul className="list-disc list-inside space-y-1 text-slate-300 text-[11px]">
                {interpretation.whyItScoresWell.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>

            {/* Key risks */}
            <div className="p-3 bg-slate-950/60 rounded-lg border border-slate-800">
              <span className="font-bold text-amber-400 block mb-1">Key risks to monitor:</span>
              <ul className="list-disc list-inside space-y-1 text-slate-300 text-[11px]">
                {interpretation.keyRisks.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>

            {/* What could change the score */}
            <div className="p-3 bg-slate-950/60 rounded-lg border border-slate-800">
              <span className="font-bold text-sky-400 block mb-1">What could shift this score:</span>
              <ul className="list-disc list-inside space-y-1 text-slate-300 text-[11px]">
                {interpretation.whatCouldChangeScore.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>

      </div>

      {/* Visual Deep-Dive Tabs (Issue Structure, Subscription, GMP Trend, Financials, Data Quality) */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5">
        
        {/* Navigation Tabs */}
        <div className="flex items-center flex-wrap gap-2 pb-4 border-b border-slate-800 text-xs">
          <button
            onClick={() => setActiveSubTab('overview')}
            className={`px-3 py-1.5 rounded-lg font-semibold transition ${
              activeSubTab === 'overview' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-white bg-slate-950'
            }`}
          >
            Structure (Fresh vs OFS)
          </button>

          <button
            onClick={() => setActiveSubTab('subscription')}
            className={`px-3 py-1.5 rounded-lg font-semibold transition ${
              activeSubTab === 'subscription' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-white bg-slate-950'
            }`}
          >
            Subscription Breakdown
          </button>

          <button
            onClick={() => setActiveSubTab('gmp')}
            className={`px-3 py-1.5 rounded-lg font-semibold transition ${
              activeSubTab === 'gmp' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-white bg-slate-950'
            }`}
          >
            GMP Sentiment Trend
          </button>

          <button
            onClick={() => setActiveSubTab('financials')}
            className={`px-3 py-1.5 rounded-lg font-semibold transition ${
              activeSubTab === 'financials' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-white bg-slate-950'
            }`}
          >
            Financials & Valuation
          </button>

          <button
            onClick={() => setActiveSubTab('completeness')}
            className={`px-3 py-1.5 rounded-lg font-semibold transition ${
              activeSubTab === 'completeness' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-white bg-slate-950'
            }`}
          >
            Data Completeness ({dataCompleteness.percentage}%)
          </button>
        </div>

        {/* Tab Content Display */}
        <div className="mt-4">
          {activeSubTab === 'overview' && (
            <IssueStructureChart
              freshIssue={ipo.freshIssue}
              ofs={ipo.ofs}
              issueSize={ipo.issueSize}
              freshPercent={ipo.freshIssuePercent}
              ofsPercent={ipo.ofsPercent}
            />
          )}

          {activeSubTab === 'subscription' && (
            <SubscriptionChart subscription={ipo.subscription} />
          )}

          {activeSubTab === 'gmp' && (
            <GMPTrendChart
              currentGMP={ipo.gmp}
              gmpPercent={ipo.gmpPercent}
              upperPriceBand={ipo.upperPriceBand}
              estimatedListingPrice={ipo.estimatedListingPrice}
              gmpTrend={ipo.gmpTrend}
            />
          )}

          {activeSubTab === 'financials' && (
            <FinancialsChart financials={ipo.financials} valuation={ipo.valuation} />
          )}

          {activeSubTab === 'completeness' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-bold text-white tracking-tight">Data Quality & Completeness Audit</h4>
                  <p className="text-xs text-slate-400">
                    Transparent disclosure of available vs missing variables for {ipo.name}.
                  </p>
                </div>
                <span className="text-xs font-bold text-emerald-400 bg-emerald-950/40 px-3 py-1 rounded-lg border border-emerald-500/30">
                  {dataCompleteness.availableCount} of {dataCompleteness.totalTracked} Available ({dataCompleteness.percentage}%)
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
                {dataCompleteness.checklist.map((item, idx) => (
                  <div
                    key={idx}
                    className={`p-2.5 rounded-lg border text-xs flex items-center justify-between ${
                      item.available
                        ? 'bg-slate-950/60 border-slate-800 text-slate-200'
                        : 'bg-rose-950/20 border-rose-900/30 text-slate-400'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      {item.available ? (
                        <CheckCircle className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      ) : (
                        <span className="w-3.5 h-3.5 rounded-full border border-rose-500/60 text-rose-400 flex items-center justify-center text-[9px] font-bold">
                          ✕
                        </span>
                      )}
                      <span>{item.field}</span>
                    </div>
                    <span className="text-[10px] text-slate-500 font-mono">{item.category}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

      </div>

    </div>
  );
};
