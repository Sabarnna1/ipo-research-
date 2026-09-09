import React, { useState } from 'react';
import { IPOSubscription } from '../../types/ipo.ts';
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  Legend, 
  LineChart, 
  Line, 
  CartesianGrid 
} from 'recharts';

interface SubscriptionChartProps {
  subscription: IPOSubscription;
}

export const SubscriptionChart: React.FC<SubscriptionChartProps> = ({ subscription }) => {
  const [subView, setSubView] = useState<'categories' | 'progression'>('categories');

  const { qib, nii, retail, employee, overall, dayWise } = subscription;

  const categoryData = [
    { name: 'QIB (Institutional)', times: qib ?? 0, weight: 'High Importance (15 pts)', color: '#38bdf8' },
    { name: 'NII / HNI', times: nii ?? 0, weight: 'Medium (8 pts)', color: '#a855f7' },
    { name: 'Retail', times: retail ?? 0, weight: 'Sentiment (5 pts)', color: '#f59e0b' },
    ...(employee ? [{ name: 'Employee', times: employee, weight: 'Optional', color: '#64748b' }] : []),
    { name: 'Overall Total', times: overall ?? 0, weight: 'Total Demand (2 pts)', color: '#10b981' },
  ];

  const hasDayWise = dayWise && dayWise.length > 0;

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-5">
      
      {/* Header & Toggle */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
        <div>
          <h4 className="text-sm font-bold text-white tracking-tight">Demand & Subscription Strength</h4>
          <p className="text-xs text-slate-400">
            Total Over-subscription:{' '}
            <span className="font-bold text-emerald-400">{overall !== null ? `${overall.toFixed(1)}x` : 'Pending'}</span>
          </p>
        </div>

        {hasDayWise && (
          <div className="flex items-center bg-slate-950 p-1 rounded-lg border border-slate-800 text-xs">
            <button
              onClick={() => setSubView('categories')}
              className={`px-3 py-1 rounded-md font-medium transition ${
                subView === 'categories' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              By Investor Category
            </button>
            <button
              onClick={() => setSubView('progression')}
              className={`px-3 py-1 rounded-md font-medium transition ${
                subView === 'progression' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Day-Wise Progression
            </button>
          </div>
        )}
      </div>

      {subView === 'categories' || !hasDayWise ? (
        <div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryData} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis 
                  dataKey="name" 
                  stroke="#94a3b8" 
                  fontSize={11} 
                  tickLine={false}
                  angle={-10}
                  textAnchor="end"
                />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} unit="x" />
                <Tooltip
                  formatter={(value: any) => [`${Number(value).toFixed(2)}x`, 'Subscribed']}
                  contentStyle={{ backgroundColor: '#020617', borderColor: '#334155', borderRadius: '8px', color: '#fff', fontSize: '12px' }}
                />
                <Bar dataKey="times" radius={[6, 6, 0, 0]}>
                  {categoryData.map((entry, index) => (
                    <Bar key={`bar-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-2 pt-3 border-t border-slate-800 text-center">
            <div className="bg-slate-950/40 p-2.5 rounded-lg border border-slate-800/80">
              <span className="text-[10px] text-slate-400 font-medium uppercase tracking-wider block">QIB Demand</span>
              <span className="text-base font-bold text-sky-400">{qib ? `${qib.toFixed(1)}x` : '—'}</span>
            </div>
            <div className="bg-slate-950/40 p-2.5 rounded-lg border border-slate-800/80">
              <span className="text-[10px] text-slate-400 font-medium uppercase tracking-wider block">NII / HNI</span>
              <span className="text-base font-bold text-purple-400">{nii ? `${nii.toFixed(1)}x` : '—'}</span>
            </div>
            <div className="bg-slate-950/40 p-2.5 rounded-lg border border-slate-800/80">
              <span className="text-[10px] text-slate-400 font-medium uppercase tracking-wider block">Retail</span>
              <span className="text-base font-bold text-amber-400">{retail ? `${retail.toFixed(1)}x` : '—'}</span>
            </div>
            <div className="bg-slate-950/40 p-2.5 rounded-lg border border-slate-800/80">
              <span className="text-[10px] text-slate-400 font-medium uppercase tracking-wider block">Total Book</span>
              <span className="text-base font-bold text-emerald-400">{overall ? `${overall.toFixed(1)}x` : '—'}</span>
            </div>
          </div>
        </div>
      ) : (
        <div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={dayWise} margin={{ top: 10, right: 15, left: -20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="day" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} unit="x" />
                <Tooltip
                  contentStyle={{ backgroundColor: '#020617', borderColor: '#334155', borderRadius: '8px', color: '#fff', fontSize: '12px' }}
                />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                <Line type="monotone" dataKey="qib" name="QIB" stroke="#38bdf8" strokeWidth={2.5} dot={{ r: 4 }} />
                <Line type="monotone" dataKey="nii" name="NII" stroke="#a855f7" strokeWidth={2} dot={{ r: 4 }} />
                <Line type="monotone" dataKey="retail" name="Retail" stroke="#f59e0b" strokeWidth={2} dot={{ r: 4 }} />
                <Line type="monotone" dataKey="overall" name="Overall" stroke="#10b981" strokeWidth={3} dot={{ r: 5 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <p className="text-[11px] text-slate-400 mt-2 text-center">
            Notice how institutional QIB bids typically accelerate sharply on Day 3 before market close.
          </p>
        </div>
      )}

    </div>
  );
};
