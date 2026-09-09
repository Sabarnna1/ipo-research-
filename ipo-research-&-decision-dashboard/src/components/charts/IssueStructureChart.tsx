import React from 'react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend } from 'recharts';

interface IssueStructureChartProps {
  freshIssue: number | null; // in ₹ Cr
  ofs: number | null;        // in ₹ Cr
  issueSize: number;        // in ₹ Cr
  freshPercent: number | null;
  ofsPercent: number | null;
}

export const IssueStructureChart: React.FC<IssueStructureChartProps> = ({
  freshIssue,
  ofs,
  issueSize,
  freshPercent,
  ofsPercent,
}) => {
  const freshVal = freshIssue ?? (freshPercent ? (issueSize * freshPercent) / 100 : 0);
  const ofsVal = ofs ?? (ofsPercent ? (issueSize * ofsPercent) / 100 : 0);

  const data = [
    { name: 'Fresh Issue (Company Growth/Capex)', value: Math.round(freshVal), percent: freshPercent ?? 0, color: '#10b981' },
    { name: 'Offer for Sale (Shareholder Exit)', value: Math.round(ofsVal), percent: ofsPercent ?? 0, color: '#f59e0b' },
  ].filter((d) => d.value > 0);

  const isHighOFS = (ofsPercent ?? 0) >= 75;
  const isPureFresh = (freshPercent ?? 0) >= 99;

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-5">
      <div className="flex items-center justify-between mb-3">
        <div>
          <h4 className="text-sm font-bold text-white tracking-tight">Issue Capital Structure</h4>
          <p className="text-xs text-slate-400">Total Issue Size: ₹{issueSize.toLocaleString('en-IN')} Cr</p>
        </div>
        <span
          className={`text-[11px] font-semibold px-2.5 py-1 rounded-md ${
            isPureFresh
              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
              : isHighOFS
              ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
              : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
          }`}
        >
          {isPureFresh ? '100% Growth Capital' : isHighOFS ? 'Heavy Secondary OFS' : 'Balanced Structure'}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
        
        {/* Pie Chart */}
        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={80}
                paddingAngle={4}
                dataKey="value"
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} stroke="#0f172a" strokeWidth={2} />
                ))}
              </Pie>
              <Tooltip
                formatter={(value: any, name: any) => [
                  `₹${Number(value).toLocaleString('en-IN')} Cr`,
                  name,
                ]}
                contentStyle={{ backgroundColor: '#020617', borderColor: '#334155', borderRadius: '8px', color: '#fff', fontSize: '12px' }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Breakdown details */}
        <div className="space-y-3">
          <div className="p-3 bg-slate-950/60 rounded-lg border border-slate-800">
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-2 text-slate-300 font-medium">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                Fresh Issue (New Capital)
              </span>
              <span className="font-bold text-emerald-400">
                {freshPercent ? `${freshPercent.toFixed(1)}%` : '—'}
              </span>
            </div>
            <div className="text-sm font-bold text-white mt-1">
              ₹{freshVal ? freshVal.toLocaleString('en-IN') : '0'} Cr
            </div>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Enters company treasury to fund debt reduction, manufacturing capex, or working capital.
            </p>
          </div>

          <div className="p-3 bg-slate-950/60 rounded-lg border border-slate-800">
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-2 text-slate-300 font-medium">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                Offer For Sale (OFS)
              </span>
              <span className="font-bold text-amber-400">
                {ofsPercent ? `${ofsPercent.toFixed(1)}%` : '—'}
              </span>
            </div>
            <div className="text-sm font-bold text-white mt-1">
              ₹{ofsVal ? ofsVal.toLocaleString('en-IN') : '0'} Cr
            </div>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Proceeds directly exit to selling shareholders (promoters, private equity, or early investors).
            </p>
          </div>
        </div>

      </div>

    </div>
  );
};
