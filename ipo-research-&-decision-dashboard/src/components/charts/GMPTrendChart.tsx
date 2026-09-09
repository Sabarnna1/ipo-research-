import React from 'react';
import { GMPTrendPoint } from '../../types/ipo.ts';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { Info, TrendingUp, AlertCircle } from 'lucide-react';

interface GMPTrendChartProps {
  currentGMP: number | null;
  gmpPercent: number | null;
  upperPriceBand: number | null;
  estimatedListingPrice: number | null;
  gmpTrend?: GMPTrendPoint[];
}

export const GMPTrendChart: React.FC<GMPTrendChartProps> = ({
  currentGMP,
  gmpPercent,
  upperPriceBand,
  estimatedListingPrice,
  gmpTrend,
}) => {
  const hasTrend = gmpTrend && gmpTrend.length > 0;
  const isPositive = (gmpPercent ?? 0) > 0;
  const isNegative = (gmpPercent ?? 0) < 0;

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-5">
      
      {/* Title & Core Metrics */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div>
          <div className="flex items-center gap-2">
            <h4 className="text-sm font-bold text-white tracking-tight">Grey Market Premium (GMP)</h4>
            <span className="text-[10px] font-medium px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
              Sentiment Metric
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Observes unofficial forward grey market transactions prior to exchange listing.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800 text-right">
            <span className="text-[10px] text-slate-400 block font-medium">Current GMP</span>
            <div className="flex items-baseline justify-end gap-1.5">
              <span className={`text-lg font-extrabold ${isNegative ? 'text-rose-400' : 'text-emerald-400'}`}>
                {currentGMP !== null ? `₹${currentGMP}` : 'N/A'}
              </span>
              <span className={`text-xs font-semibold ${isNegative ? 'text-rose-400' : 'text-emerald-400'}`}>
                ({gmpPercent !== null ? `${gmpPercent > 0 ? '+' : ''}${gmpPercent.toFixed(1)}%` : '—'})
              </span>
            </div>
          </div>

          <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800 text-right">
            <span className="text-[10px] text-slate-400 block font-medium">Est. Listing Price</span>
            <span className="text-lg font-extrabold text-white">
              ₹{estimatedListingPrice ?? (upperPriceBand && currentGMP ? upperPriceBand + currentGMP : '—')}
            </span>
          </div>
        </div>
      </div>

      {/* Historical Trend Chart */}
      {hasTrend ? (
        <div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={gmpTrend} margin={{ top: 10, right: 15, left: -20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="date" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} unit="₹" />
                <Tooltip
                  formatter={(value: any) => [`₹${value}`, 'GMP Price']}
                  contentStyle={{ backgroundColor: '#020617', borderColor: '#334155', borderRadius: '8px', color: '#fff', fontSize: '12px' }}
                />
                <Line
                  type="monotone"
                  dataKey="gmp"
                  name="GMP"
                  stroke={isNegative ? '#f43f5e' : '#10b981'}
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: '#0f172a', strokeWidth: 2 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      ) : (
        <div className="py-12 text-center text-slate-500 bg-slate-950/40 rounded-lg border border-slate-800/80">
          <p className="text-xs">No historical grey market price observations recorded yet.</p>
        </div>
      )}

      {/* Distinction Disclaimer Banner */}
      <div className="mt-4 p-2.5 bg-slate-950/80 rounded-lg border border-slate-800 flex items-start gap-2 text-[11px] text-slate-400">
        <Info className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
        <div>
          <span className="text-slate-300 font-semibold">Important Distinction:</span>{' '}
          GMP reflects short-term market momentum and liquidity sentiment, not fundamental intrinsic business value. In the Rubrik Score, GMP is capped at 20 points and cannot override weak profitability or extreme valuations.
        </div>
      </div>

    </div>
  );
};
