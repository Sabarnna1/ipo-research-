import React from 'react';
import { IPOFinancials, IPOValuation } from '../../types/ipo.ts';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Legend } from 'recharts';
import { Scale, CheckCircle2, AlertTriangle, HelpCircle } from 'lucide-react';

interface FinancialsChartProps {
  financials: IPOFinancials;
  valuation: IPOValuation;
}

export const FinancialsChart: React.FC<FinancialsChartProps> = ({ financials, valuation }) => {
  const { history, revenue, pat, ebitda, revenueGrowth, patMargin, roe, roce, debtEquity } = financials;
  const { pe, industryPe, pb, eps } = valuation;

  const hasHistory = history && history.length > 0;

  // Valuation comparison calculation
  const hasPeComparison = pe !== null && industryPe !== null && industryPe > 0;
  const peDiscount = hasPeComparison ? Math.round(((industryPe - pe) / industryPe) * 100) : null;
  const isLossMaking = pe !== null && pe < 0;

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-5">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div>
          <h4 className="text-sm font-bold text-white tracking-tight">Financial Trajectory & Peer Valuation</h4>
          <p className="text-xs text-slate-400">Audited revenue growth, profit margin quality, and relative multiples</p>
        </div>

        {/* Valuation Badge */}
        {hasPeComparison ? (
          <div className="flex items-center gap-2">
            <div className={`px-3 py-1.5 rounded-lg border text-xs font-semibold flex items-center gap-1.5 ${
              peDiscount! > 15
                ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400'
                : peDiscount! >= -10
                ? 'bg-amber-400/15 border-amber-400/30 text-amber-300'
                : 'bg-rose-500/15 border-rose-500/30 text-rose-400'
            }`}>
              <Scale className="w-3.5 h-3.5" />
              <span>
                {peDiscount! > 0 ? `${peDiscount}% Discount vs Industry P/E` : `${Math.abs(peDiscount!)}% Premium over Industry`}
              </span>
            </div>
          </div>
        ) : isLossMaking ? (
          <span className="px-3 py-1 rounded-md text-xs font-semibold bg-rose-500/20 text-rose-400 border border-rose-500/30">
            Loss-Making (Negative P/E)
          </span>
        ) : (
          <span className="text-xs text-slate-400 italic">Peer benchmark comparison</span>
        )}
      </div>

      {/* Grid: Financial History Bars + Key KPI Matrix */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        
        {/* 3-Year Historical Growth Chart */}
        <div className="lg:col-span-7">
          <span className="text-xs font-semibold text-slate-300 block mb-2">3-Year Growth Trend (₹ Cr)</span>
          {hasHistory ? (
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={history} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                  <XAxis dataKey="year" stroke="#94a3b8" fontSize={11} tickLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} unit="₹" />
                  <Tooltip
                    formatter={(value: any, name: any) => [`₹${Number(value).toLocaleString('en-IN')} Cr`, name]}
                    contentStyle={{ backgroundColor: '#020617', borderColor: '#334155', borderRadius: '8px', color: '#fff', fontSize: '12px' }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '4px' }} />
                  <Bar dataKey="revenue" name="Revenue" fill="#38bdf8" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="ebitda" name="EBITDA" fill="#a855f7" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="pat" name="PAT" fill="#10b981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="py-12 text-center text-slate-500 bg-slate-950/40 rounded-lg border border-slate-800">
              <p className="text-xs">Multi-year audited financial history pending in filing disclosures.</p>
            </div>
          )}
        </div>

        {/* Valuation & Return Metrics Matrix */}
        <div className="lg:col-span-5 space-y-2.5">
          <span className="text-xs font-semibold text-slate-300 block mb-2">Valuation Multiples & Balance Sheet</span>
          
          <div className="grid grid-cols-2 gap-2">
            
            {/* P/E Ratio */}
            <div className="bg-slate-950/60 p-2.5 rounded-lg border border-slate-800">
              <span className="text-[10px] text-slate-400 font-medium block">IPO Asking P/E</span>
              <div className="text-sm font-bold text-white mt-0.5">
                {pe !== null ? (pe > 0 ? `${pe.toFixed(1)}x` : 'Negative (Loss)') : 'N/A'}
              </div>
              <span className="text-[10px] text-slate-400 block mt-0.5">
                Industry avg: {industryPe ? `${industryPe.toFixed(1)}x` : 'N/A'}
              </span>
            </div>

            {/* P/B Ratio */}
            <div className="bg-slate-950/60 p-2.5 rounded-lg border border-slate-800">
              <span className="text-[10px] text-slate-400 font-medium block">Price / Book (P/B)</span>
              <div className="text-sm font-bold text-white mt-0.5">
                {pb !== null ? `${pb.toFixed(1)}x` : 'N/A'}
              </div>
              <span className="text-[10px] text-slate-400 block mt-0.5">
                EPS: {eps !== null ? `₹${eps.toFixed(2)}` : 'N/A'}
              </span>
            </div>

            {/* ROE */}
            <div className="bg-slate-950/60 p-2.5 rounded-lg border border-slate-800">
              <span className="text-[10px] text-slate-400 font-medium block">Return on Equity (ROE)</span>
              <div className={`text-sm font-bold mt-0.5 ${
                roe !== null && roe >= 15 ? 'text-emerald-400' : 'text-slate-200'
              }`}>
                {roe !== null ? `${roe.toFixed(1)}%` : 'N/A'}
              </div>
              <span className="text-[10px] text-slate-400 block mt-0.5">
                ROCE: {roce !== null ? `${roce.toFixed(1)}%` : 'N/A'}
              </span>
            </div>

            {/* Debt/Equity */}
            <div className="bg-slate-950/60 p-2.5 rounded-lg border border-slate-800">
              <span className="text-[10px] text-slate-400 font-medium block">Debt to Equity (D/E)</span>
              <div className={`text-sm font-bold mt-0.5 ${
                debtEquity !== null && debtEquity > 1.5
                  ? 'text-rose-400'
                  : debtEquity !== null && debtEquity <= 0.5
                  ? 'text-emerald-400'
                  : 'text-slate-200'
              }`}>
                {debtEquity !== null ? `${debtEquity.toFixed(2)}x` : 'N/A'}
              </div>
              <span className="text-[10px] text-slate-400 block mt-0.5">
                {debtEquity !== null && debtEquity <= 0.3 ? 'Virtually Debt Free' : debtEquity !== null && debtEquity > 1.5 ? 'Heavy Leverage' : 'Moderate Debt'}
              </span>
            </div>

          </div>

          {/* Additional Margin Bar */}
          <div className="bg-slate-950/60 p-3 rounded-lg border border-slate-800 text-xs">
            <div className="flex justify-between items-center text-slate-300">
              <span>PAT Margin:</span>
              <span className="font-bold text-emerald-400">
                {patMargin !== null ? `${patMargin.toFixed(1)}%` : 'N/A'}
              </span>
            </div>
            <div className="flex justify-between items-center text-slate-300 mt-1">
              <span>Latest Audited Revenue:</span>
              <span className="font-bold text-white">
                ₹{revenue ? revenue.toLocaleString('en-IN') : '0'} Cr
              </span>
            </div>
            <div className="flex justify-between items-center text-slate-300 mt-1">
              <span>Revenue Growth YoY:</span>
              <span className="font-bold text-sky-400">
                {revenueGrowth !== null ? `+${revenueGrowth.toFixed(1)}%` : 'N/A'}
              </span>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};
