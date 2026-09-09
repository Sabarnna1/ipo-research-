import React from 'react';
import { IPORecord } from '../types/ipo.ts';
import { Radio, CalendarClock, CheckCircle2, TrendingUp, Sparkles } from 'lucide-react';

interface MetricCardsProps {
  ipos: Array<IPORecord & { rubrikScore?: number; verdict?: string }>;
  onFilterStatus?: (status: string) => void;
  activeStatusFilter?: string;
}

export const MetricCards: React.FC<MetricCardsProps> = ({
  ipos,
  onFilterStatus,
  activeStatusFilter,
}) => {
  const total = ipos.length;
  const openCount = ipos.filter((i) => i.status === 'open').length;
  const upcomingCount = ipos.filter((i) => i.status === 'upcoming').length;
  const listedCount = ipos.filter((i) => i.status === 'listed').length;

  const scoredIPOs = ipos.filter((i) => i.rubrikScore !== undefined);
  const avgScore = scoredIPOs.length > 0
    ? Math.round((scoredIPOs.reduce((acc, curr) => acc + (curr.rubrikScore || 0), 0) / scoredIPOs.length) * 10) / 10
    : 0;

  const goodBuyCount = ipos.filter((i) => i.verdict === 'GOOD BUY').length;
  const watchCount = ipos.filter((i) => i.verdict === 'NEUTRAL / WATCH').length;
  const badBuyCount = ipos.filter((i) => i.verdict === 'BAD BUY').length;

  return (
    <div className="grid grid-cols-2 md:grid-cols-5 gap-3 lg:gap-4 my-4">
      
      {/* 1. Currently Open Card */}
      <button
        type="button"
        id="metric-open-card"
        onClick={() => onFilterStatus && onFilterStatus(activeStatusFilter === 'open' ? 'all' : 'open')}
        className={`p-4 rounded-xl text-left border transition cursor-pointer flex flex-col justify-between ${
          activeStatusFilter === 'open'
            ? 'bg-emerald-950/40 border-emerald-500 shadow-md shadow-emerald-900/20'
            : 'bg-slate-900/80 border-slate-800 hover:border-slate-700 hover:bg-slate-850'
        }`}
      >
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-slate-400">Currently Open</span>
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
          </span>
        </div>
        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-2xl font-bold text-white tracking-tight">{openCount}</span>
          <span className="text-[11px] text-emerald-400 font-medium">Bidding Active</span>
        </div>
        <span className="text-[11px] text-slate-400 mt-1">Accepting investor bids</span>
      </button>

      {/* 2. Upcoming Card */}
      <button
        type="button"
        id="metric-upcoming-card"
        onClick={() => onFilterStatus && onFilterStatus(activeStatusFilter === 'upcoming' ? 'all' : 'upcoming')}
        className={`p-4 rounded-xl text-left border transition cursor-pointer flex flex-col justify-between ${
          activeStatusFilter === 'upcoming'
            ? 'bg-blue-950/40 border-blue-500 shadow-md shadow-blue-900/20'
            : 'bg-slate-900/80 border-slate-800 hover:border-slate-700 hover:bg-slate-850'
        }`}
      >
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-slate-400">Upcoming Pipeline</span>
          <CalendarClock className="w-4 h-4 text-blue-400" />
        </div>
        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-2xl font-bold text-white tracking-tight">{upcomingCount}</span>
          <span className="text-[11px] text-blue-400 font-medium">In Pipeline</span>
        </div>
        <span className="text-[11px] text-slate-400 mt-1">Prospectus filed/announced</span>
      </button>

      {/* 3. Recently Listed Card */}
      <button
        type="button"
        id="metric-listed-card"
        onClick={() => onFilterStatus && onFilterStatus(activeStatusFilter === 'listed' ? 'all' : 'listed')}
        className={`p-4 rounded-xl text-left border transition cursor-pointer flex flex-col justify-between ${
          activeStatusFilter === 'listed'
            ? 'bg-purple-950/40 border-purple-500 shadow-md shadow-purple-900/20'
            : 'bg-slate-900/80 border-slate-800 hover:border-slate-700 hover:bg-slate-850'
        }`}
      >
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-slate-400">Recently Listed</span>
          <CheckCircle2 className="w-4 h-4 text-purple-400" />
        </div>
        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-2xl font-bold text-white tracking-tight">{listedCount}</span>
          <span className="text-[11px] text-purple-400 font-medium">Trading on BSE/NSE</span>
        </div>
        <span className="text-[11px] text-slate-400 mt-1">Listing gains verified</span>
      </button>

      {/* 4. Average Rubrik Score Card */}
      <div className="p-4 rounded-xl border bg-slate-900/80 border-slate-800 flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-slate-400">Avg Rubrik Score</span>
          <TrendingUp className="w-4 h-4 text-amber-400" />
        </div>
        <div className="mt-2 flex items-baseline gap-1.5">
          <span className="text-2xl font-bold text-white tracking-tight">{avgScore}</span>
          <span className="text-xs text-slate-400 font-normal">/ 100</span>
        </div>
        <div className="flex items-center gap-1.5 text-[11px] mt-1">
          <span className="text-emerald-400 font-medium">{goodBuyCount} Good</span>
          <span className="text-slate-600">•</span>
          <span className="text-amber-400 font-medium">{watchCount} Watch</span>
          <span className="text-slate-600">•</span>
          <span className="text-rose-400 font-medium">{badBuyCount} Bad</span>
        </div>
      </div>

      {/* 5. Total Tracked & Decision Distribution */}
      <div className="p-4 rounded-xl border bg-slate-900/80 border-slate-800 flex flex-col justify-between col-span-2 md:col-span-1">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-slate-400">Total Tracked</span>
          <Sparkles className="w-4 h-4 text-teal-400" />
        </div>
        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-2xl font-bold text-white tracking-tight">{total}</span>
          <span className="text-[11px] text-slate-400">Indian IPOs</span>
        </div>
        <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden flex mt-2">
          <div 
            className="bg-emerald-500 h-full" 
            style={{ width: `${total ? (goodBuyCount / total) * 100 : 0}%` }}
            title={`Good Buy: ${goodBuyCount}`}
          />
          <div 
            className="bg-amber-400 h-full" 
            style={{ width: `${total ? (watchCount / total) * 100 : 0}%` }}
            title={`Watch: ${watchCount}`}
          />
          <div 
            className="bg-rose-500 h-full" 
            style={{ width: `${total ? (badBuyCount / total) * 100 : 0}%` }}
            title={`Bad Buy: ${badBuyCount}`}
          />
        </div>
      </div>

    </div>
  );
};
