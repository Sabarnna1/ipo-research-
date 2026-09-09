import React, { useState, useMemo, useEffect, useRef } from 'react';
import { IPORecord } from '../types/ipo.ts';
import { 
  ArrowUpDown, 
  ArrowUp, 
  ArrowDown, 
  Search, 
  Filter, 
  ExternalLink, 
  AlertTriangle, 
  CheckCircle,
  HelpCircle,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  X,
  Sparkles,
  Layers,
  ArrowRight
} from 'lucide-react';

interface IPOTableProps {
  ipos: Array<IPORecord & { 
    rubrikScore?: number; 
    verdict?: string; 
    verdictColor?: 'green' | 'yellow' | 'red';
    confidence?: { level: string; percent: number; reason: string };
    riskFlagsCount?: number;
    dataCompletenessPct?: number;
  }>;
  onSelectIPO: (id: string) => void;
  sectors: string[];
  statusFilter: string;
  setStatusFilter: (status: string) => void;
  sectorFilter: string;
  setSectorFilter: (sector: string) => void;
  verdictFilter: string;
  setVerdictFilter: (verdict: string) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  sortBy: string;
  setSortBy: (sort: any) => void;
  sortOrder: 'asc' | 'desc';
  setSortOrder: (order: 'asc' | 'desc') => void;
}

export const IPOTable: React.FC<IPOTableProps> = ({
  ipos,
  onSelectIPO,
  sectors,
  statusFilter,
  setStatusFilter,
  sectorFilter,
  setSectorFilter,
  verdictFilter,
  setVerdictFilter,
  searchQuery,
  setSearchQuery,
  sortBy,
  setSortBy,
  sortOrder,
  setSortOrder,
}) => {
  const [minGmpFilter, setMinGmpFilter] = useState<number | null>(null);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(20); // Default 20 data items as requested
  const [showSuggestions, setShowSuggestions] = useState<boolean>(false);
  const [highlightedIndex, setHighlightedIndex] = useState<number>(-1);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  // Click outside listener for search suggestions
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Reset to page 1 whenever any filter, search query, or page size changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, statusFilter, sectorFilter, verdictFilter, minGmpFilter, pageSize]);

  const handleSort = (column: string) => {
    if (sortBy === column) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(column);
      setSortOrder('desc');
    }
  };

  const getSortIcon = (column: string) => {
    if (sortBy !== column) return <ArrowUpDown className="w-3.5 h-3.5 text-slate-500 opacity-60" />;
    return sortOrder === 'asc' ? (
      <ArrowUp className="w-3.5 h-3.5 text-emerald-400" />
    ) : (
      <ArrowDown className="w-3.5 h-3.5 text-emerald-400" />
    );
  };

  // Search Suggestions (matching against Name, Symbol, or Sector)
  const searchSuggestions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return ipos
      .filter((ipo) => {
        const nameMatch = ipo.name?.toLowerCase().includes(q);
        const symbolMatch = ipo.symbol?.toLowerCase().includes(q);
        const sectorMatch = ipo.sector?.toLowerCase().includes(q);
        return nameMatch || symbolMatch || sectorMatch;
      })
      .slice(0, 7);
  }, [ipos, searchQuery]);

  // Handle keyboard navigation for suggestions
  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!showSuggestions || searchSuggestions.length === 0) {
      if (e.key === 'Enter') {
        setShowSuggestions(false);
      }
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev < searchSuggestions.length - 1 ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev > 0 ? prev - 1 : searchSuggestions.length - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (highlightedIndex >= 0 && highlightedIndex < searchSuggestions.length) {
        const selected = searchSuggestions[highlightedIndex];
        setSearchQuery(selected.name);
        setShowSuggestions(false);
      } else {
        setShowSuggestions(false);
      }
    } else if (e.key === 'Escape') {
      setShowSuggestions(false);
    }
  };

  // 1. Comprehensive Multi-Attribute Filtering
  const filteredIPOs = useMemo(() => {
    return ipos.filter((ipo) => {
      // 1. Status Filter
      if (statusFilter !== 'all') {
        if (ipo.status?.toLowerCase() !== statusFilter.toLowerCase()) {
          return false;
        }
      }

      // 2. Sector Filter
      if (sectorFilter !== 'all') {
        if (ipo.sector?.toLowerCase() !== sectorFilter.toLowerCase()) {
          return false;
        }
      }

      // 3. Verdict Filter
      if (verdictFilter !== 'all') {
        if (ipo.verdict !== verdictFilter) {
          return false;
        }
      }

      // 4. GMP Filter
      if (minGmpFilter !== null) {
        if (minGmpFilter === -999) {
          // Negative or discount GMP (< 0%)
          if (ipo.gmpPercent === null || ipo.gmpPercent >= 0) return false;
        } else {
          if (ipo.gmpPercent === null || ipo.gmpPercent < minGmpFilter) return false;
        }
      }

      // 5. Search Query Filter (Checks Name, Symbol, and Sector)
      if (searchQuery.trim()) {
        const query = searchQuery.trim().toLowerCase();
        const matchName = ipo.name?.toLowerCase().includes(query);
        const matchSymbol = ipo.symbol?.toLowerCase().includes(query);
        const matchSector = ipo.sector?.toLowerCase().includes(query);
        if (!matchName && !matchSymbol && !matchSector) {
          return false;
        }
      }

      return true;
    });
  }, [ipos, statusFilter, sectorFilter, verdictFilter, minGmpFilter, searchQuery]);

  // 2. Global Column Sorting across ALL filtered records
  const sortedIPOs = useMemo(() => {
    const list = [...filteredIPOs];
    list.sort((a, b) => {
      let comparison = 0;
      switch (sortBy) {
        case 'name':
          comparison = (a.name || '').localeCompare(b.name || '');
          break;
        case 'issueSize':
          comparison = (a.issueSize || 0) - (b.issueSize || 0);
          break;
        case 'gmp':
          comparison = (a.gmpPercent ?? -999) - (b.gmpPercent ?? -999);
          break;
        case 'subscription':
          comparison = (a.subscription?.overall ?? -1) - (b.subscription?.overall ?? -1);
          break;
        case 'rubrikScore':
          comparison = (a.rubrikScore ?? -1) - (b.rubrikScore ?? -1);
          break;
        default:
          comparison = (a.rubrikScore ?? -1) - (b.rubrikScore ?? -1);
      }
      return sortOrder === 'asc' ? comparison : -comparison;
    });
    return list;
  }, [filteredIPOs, sortBy, sortOrder]);

  // 3. Dynamic Pagination Logic (20 records max default)
  const totalItems = sortedIPOs.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(Math.max(1, currentPage), totalPages);
  const startIndex = totalItems > 0 ? (safePage - 1) * pageSize : 0;
  const endIndex = Math.min(startIndex + pageSize, totalItems);
  const paginatedIPOs = sortedIPOs.slice(startIndex, endIndex);

  // Active filters check
  const hasActiveFilters =
    statusFilter !== 'all' ||
    sectorFilter !== 'all' ||
    verdictFilter !== 'all' ||
    minGmpFilter !== null ||
    searchQuery.trim() !== '';

  const handleResetAllFilters = () => {
    setStatusFilter('all');
    setSectorFilter('all');
    setVerdictFilter('all');
    setMinGmpFilter(null);
    setSearchQuery('');
  };

  // Generate pagination buttons window
  const paginationRange = useMemo(() => {
    const delta = 2;
    const range: number[] = [];
    for (let i = Math.max(2, safePage - delta); i <= Math.min(totalPages - 1, safePage + delta); i++) {
      range.push(i);
    }
    return range;
  }, [safePage, totalPages]);

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 lg:p-6 shadow-xl mb-8">
      
      {/* Search & Filter Toolbar */}
      <div className="flex flex-col gap-3 pb-4 border-b border-slate-800">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          
          {/* Search Bar with Autocomplete Suggestions */}
          <div ref={searchContainerRef} className="relative flex-1 min-w-[280px]">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <input
              id="ipo-search-input"
              type="text"
              placeholder="Search by IPO name, ticker symbol, or sector..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setShowSuggestions(true);
                setHighlightedIndex(-1);
              }}
              onFocus={() => {
                if (searchQuery.trim()) setShowSuggestions(true);
              }}
              onKeyDown={handleSearchKeyDown}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-8 py-2.5 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition shadow-inner"
            />
            {searchQuery && (
              <button
                type="button"
                id="clear-search-query-btn"
                onClick={() => {
                  setSearchQuery('');
                  setShowSuggestions(false);
                }}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 transition"
                title="Clear search query"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}

            {/* Interactive Search Suggestions Popover */}
            {showSuggestions && searchQuery.trim() && (
              <div className="absolute left-0 right-0 top-full mt-1.5 bg-slate-950 border border-slate-700/80 rounded-xl shadow-2xl z-50 overflow-hidden backdrop-blur-md animate-fade-in divide-y divide-slate-800/60">
                <div className="p-2 px-3 bg-slate-900/80 flex items-center justify-between text-[11px] text-slate-400">
                  <span className="font-semibold text-slate-300 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                    Matching Suggestions ({searchSuggestions.length})
                  </span>
                  <span className="text-[10px] text-slate-500">Press ↑↓ to navigate, Enter to select</span>
                </div>

                <div className="max-h-72 overflow-y-auto divide-y divide-slate-800/40">
                  {searchSuggestions.length === 0 ? (
                    <div className="p-4 text-center text-xs text-slate-500">
                      No matching IPOs or sectors found for "{searchQuery}".
                    </div>
                  ) : (
                    searchSuggestions.map((item, idx) => {
                      const isHighlighted = idx === highlightedIndex;
                      return (
                        <div
                          key={item.id}
                          onClick={() => {
                            setSearchQuery(item.name);
                            setShowSuggestions(false);
                          }}
                          className={`p-2.5 px-3 flex items-center justify-between gap-3 cursor-pointer transition ${
                            isHighlighted ? 'bg-slate-800 text-white' : 'hover:bg-slate-900/80 text-slate-200'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span
                              className={`w-2 h-2 rounded-full shrink-0 ${
                                item.status === 'open'
                                  ? 'bg-emerald-400 ring-2 ring-emerald-950'
                                  : item.status === 'upcoming'
                                  ? 'bg-blue-400'
                                  : 'bg-purple-400'
                              }`}
                            />
                            <div className="min-w-0">
                              <div className="text-xs font-semibold flex items-center gap-1.5 truncate">
                                <span className="text-white">{item.name}</span>
                                {item.symbol && (
                                  <span className="text-[10px] font-mono text-emerald-300 bg-emerald-950/60 border border-emerald-800/50 px-1.5 py-0.2 rounded">
                                    {item.symbol}
                                  </span>
                                )}
                              </div>
                              <div className="text-[10px] text-slate-400 flex items-center gap-1.5 mt-0.5">
                                <span className="truncate">{item.sector}</span>
                                <span>•</span>
                                <span>{item.priceBand}</span>
                                {item.gmpPercent !== null && (
                                  <>
                                    <span>•</span>
                                    <span className={item.gmpPercent > 0 ? 'text-emerald-400 font-semibold' : 'text-slate-400'}>
                                      GMP ₹{item.gmp ?? 0} ({item.gmpPercent > 0 ? `+${item.gmpPercent}%` : `${item.gmpPercent}%`})
                                    </span>
                                  </>
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            {item.rubrikScore !== undefined && (
                              <span className={`text-[11px] font-bold px-1.5 py-0.5 rounded ${
                                item.rubrikScore >= 80
                                  ? 'bg-emerald-500/20 text-emerald-400'
                                  : item.rubrikScore >= 60
                                  ? 'bg-amber-500/20 text-amber-300'
                                  : 'bg-rose-500/20 text-rose-400'
                              }`}>
                                {item.rubrikScore}/100
                              </span>
                            )}
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setShowSuggestions(false);
                                onSelectIPO(item.id);
                              }}
                              className="px-2 py-1 text-[10px] font-semibold bg-slate-800 hover:bg-emerald-600 hover:text-white rounded border border-slate-700 transition flex items-center gap-1 text-slate-300"
                              title="Open Research Dossier directly"
                            >
                              <span>Dossier</span>
                              <ArrowRight className="w-2.5 h-2.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                <div className="p-2 px-3 bg-slate-900/60 text-right text-[10px] text-slate-400">
                  <span>Filtered table updates automatically</span>
                </div>
              </div>
            )}
          </div>

          {/* Filter Dropdowns Group */}
          <div className="flex items-center flex-wrap gap-2 text-xs">
            
            {/* Status Filter Dropdown */}
            <select
              id="filter-status-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-slate-950 border border-slate-800 text-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-emerald-500 transition cursor-pointer"
            >
              <option value="all">All Statuses</option>
              <option value="open">🟢 Open for Bidding</option>
              <option value="upcoming">🔵 Upcoming Issues</option>
              <option value="listed">🟣 Listed on Exchange</option>
              <option value="closed">⚪ Closed Issues</option>
            </select>

            {/* Sector Filter Dropdown */}
            <select
              id="filter-sector-select"
              value={sectorFilter}
              onChange={(e) => setSectorFilter(e.target.value)}
              className="bg-slate-950 border border-slate-800 text-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-emerald-500 max-w-[170px] truncate transition cursor-pointer"
            >
              <option value="all">All Sectors</option>
              {sectors.map((sec) => (
                <option key={sec} value={sec}>
                  {sec}
                </option>
              ))}
            </select>

            {/* Verdict Filter Dropdown */}
            <select
              id="filter-verdict-select"
              value={verdictFilter}
              onChange={(e) => setVerdictFilter(e.target.value)}
              className="bg-slate-950 border border-slate-800 text-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-emerald-500 transition cursor-pointer"
            >
              <option value="all">All Verdicts</option>
              <option value="GOOD BUY">🟢 Good Buy (80–100)</option>
              <option value="NEUTRAL / WATCH">🟡 Watch (60–79)</option>
              <option value="BAD BUY">🔴 Bad Buy (0–59)</option>
            </select>

            {/* GMP Premium Filter Dropdown */}
            <select
              id="filter-gmp-select"
              value={minGmpFilter ?? 'all'}
              onChange={(e) => setMinGmpFilter(e.target.value === 'all' ? null : Number(e.target.value))}
              className="bg-slate-950 border border-slate-800 text-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-emerald-500 transition cursor-pointer"
            >
              <option value="all">Any GMP</option>
              <option value="30">High GMP (&gt; 30%)</option>
              <option value="20">Strong GMP (&gt; 20%)</option>
              <option value="10">Moderate GMP (&gt; 10%)</option>
              <option value="0">Positive GMP (&gt; 0%)</option>
              <option value="-999">Negative / At Discount</option>
            </select>

            {/* Reset Filters Action Button */}
            {hasActiveFilters && (
              <button
                id="reset-filters-btn"
                onClick={handleResetAllFilters}
                className="px-2.5 py-1.5 text-xs text-rose-400 hover:text-white bg-rose-950/30 hover:bg-rose-900/60 border border-rose-800/40 rounded-xl transition flex items-center gap-1"
                title="Reset all search queries and dropdown filters"
              >
                <X className="w-3.5 h-3.5" />
                <span>Reset Filters</span>
              </button>
            )}

          </div>

        </div>

        {/* Active Filter Badges Bar */}
        {hasActiveFilters && (
          <div className="flex items-center flex-wrap gap-1.5 pt-1 text-[11px]">
            <span className="text-slate-400 mr-1">Active criteria:</span>
            
            {searchQuery.trim() && (
              <span className="inline-flex items-center gap-1 bg-slate-800 text-emerald-300 px-2 py-0.5 rounded-lg border border-slate-700">
                <span>Search: "{searchQuery}"</span>
                <button onClick={() => setSearchQuery('')} className="hover:text-white">✕</button>
              </span>
            )}

            {statusFilter !== 'all' && (
              <span className="inline-flex items-center gap-1 bg-slate-800 text-slate-200 px-2 py-0.5 rounded-lg border border-slate-700">
                <span>Status: <strong className="text-emerald-400 capitalize">{statusFilter}</strong></span>
                <button onClick={() => setStatusFilter('all')} className="hover:text-white">✕</button>
              </span>
            )}

            {sectorFilter !== 'all' && (
              <span className="inline-flex items-center gap-1 bg-slate-800 text-slate-200 px-2 py-0.5 rounded-lg border border-slate-700">
                <span>Sector: <strong className="text-slate-100">{sectorFilter}</strong></span>
                <button onClick={() => setSectorFilter('all')} className="hover:text-white">✕</button>
              </span>
            )}

            {verdictFilter !== 'all' && (
              <span className="inline-flex items-center gap-1 bg-slate-800 text-slate-200 px-2 py-0.5 rounded-lg border border-slate-700">
                <span>Verdict: <strong className="text-amber-300">{verdictFilter}</strong></span>
                <button onClick={() => setVerdictFilter('all')} className="hover:text-white">✕</button>
              </span>
            )}

            {minGmpFilter !== null && (
              <span className="inline-flex items-center gap-1 bg-slate-800 text-slate-200 px-2 py-0.5 rounded-lg border border-slate-700">
                <span>GMP: <strong className="text-emerald-400">{minGmpFilter === -999 ? 'Discount (<0%)' : `>${minGmpFilter}%`}</strong></span>
                <button onClick={() => setMinGmpFilter(null)} className="hover:text-white">✕</button>
              </span>
            )}

            <span className="text-slate-400 ml-auto font-medium">
              Found <strong className="text-white">{totalItems}</strong> matching IPO{totalItems !== 1 ? 's' : ''}
            </span>
          </div>
        )}

      </div>

      {/* Table Container */}
      <div className="overflow-x-auto mt-4 rounded-xl border border-slate-800">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-slate-950/90 text-slate-400 font-semibold border-b border-slate-800 select-none">
              <th className="py-3.5 px-4 cursor-pointer hover:text-white transition" onClick={() => handleSort('name')}>
                <div className="flex items-center gap-1.5">
                  <span>IPO Name & Sector</span>
                  {getSortIcon('name')}
                </div>
              </th>

              <th className="py-3.5 px-3">Status</th>

              <th className="py-3.5 px-3">Price Band</th>

              <th className="py-3.5 px-3 cursor-pointer hover:text-white transition" onClick={() => handleSort('issueSize')}>
                <div className="flex items-center gap-1.5">
                  <span>Issue Size & OFS</span>
                  {getSortIcon('issueSize')}
                </div>
              </th>

              <th className="py-3.5 px-3 cursor-pointer hover:text-white transition" onClick={() => handleSort('gmp')}>
                <div className="flex items-center gap-1.5">
                  <span>GMP & Listing Gain</span>
                  {getSortIcon('gmp')}
                </div>
              </th>

              <th className="py-3.5 px-3 cursor-pointer hover:text-white transition" onClick={() => handleSort('subscription')}>
                <div className="flex items-center gap-1.5">
                  <span>Subscription (QIB / Tot)</span>
                  {getSortIcon('subscription')}
                </div>
              </th>

              <th className="py-3.5 px-3 cursor-pointer hover:text-white transition" onClick={() => handleSort('rubrikScore')}>
                <div className="flex items-center gap-1.5">
                  <span>Rubrik Score</span>
                  {getSortIcon('rubrikScore')}
                </div>
              </th>

              <th className="py-3.5 px-3">Verdict</th>

              <th className="py-3.5 px-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60 font-medium">
            {paginatedIPOs.length === 0 ? (
              <tr>
                <td colSpan={9} className="py-12 text-center text-slate-500">
                  <div className="flex flex-col items-center gap-2">
                    <Filter className="w-7 h-7 text-slate-600" />
                    <span className="text-sm text-slate-300 font-semibold">No IPOs match your filter criteria</span>
                    <span className="text-xs text-slate-500">Try adjusting your search query, status, or sector selections.</span>
                    <button
                      onClick={handleResetAllFilters}
                      className="text-emerald-400 hover:text-emerald-300 font-semibold text-xs mt-2 underline"
                    >
                      Clear all active filters
                    </button>
                  </div>
                </td>
              </tr>
            ) : (
              paginatedIPOs.map((ipo) => {
                const isGood = ipo.verdict === 'GOOD BUY';
                const isWatch = ipo.verdict === 'NEUTRAL / WATCH';
                const isBad = ipo.verdict === 'BAD BUY';

                const gmpVal = ipo.gmpPercent;
                const gmpColor =
                  gmpVal === null
                    ? 'text-slate-400'
                    : gmpVal > 20
                    ? 'text-emerald-400 font-bold'
                    : gmpVal > 5
                    ? 'text-emerald-300'
                    : gmpVal >= 0
                    ? 'text-slate-300'
                    : 'text-rose-400 font-bold';

                const ofsPct = ipo.ofsPercent ?? 0;
                const freshPct = ipo.freshIssuePercent ?? (100 - ofsPct);

                return (
                  <tr
                    key={ipo.id}
                    id={`ipo-row-${ipo.id}`}
                    onClick={() => onSelectIPO(ipo.id)}
                    className="hover:bg-slate-800/40 transition cursor-pointer group"
                  >
                    {/* Name & Sector */}
                    <td className="py-3 px-4">
                      <div className="flex items-start gap-2">
                        <div>
                          <div className="font-semibold text-slate-100 group-hover:text-emerald-400 transition flex items-center gap-1.5">
                            <span>{ipo.name}</span>
                            {ipo.symbol && (
                              <span className="text-[10px] text-emerald-300 bg-slate-800 border border-slate-700/80 px-1.5 py-0.5 rounded font-mono">
                                {ipo.symbol}
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-slate-400">{ipo.sector}</div>
                        </div>
                      </div>
                    </td>

                    {/* Status */}
                    <td className="py-3 px-3">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider ${
                          ipo.status === 'open'
                            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                            : ipo.status === 'upcoming'
                            ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                            : ipo.status === 'listed'
                            ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30'
                            : 'bg-slate-800 text-slate-400 border border-slate-700'
                        }`}
                      >
                        {ipo.status === 'open' ? 'Bidding' : ipo.status}
                      </span>
                      <div className="text-[10px] text-slate-400 mt-0.5">
                        {ipo.status === 'listed' ? `List: ${ipo.listingDate || 'Listed'}` : `Close: ${ipo.closeDate || 'TBA'}`}
                      </div>
                    </td>

                    {/* Price Band */}
                    <td className="py-3 px-3 text-slate-200">
                      <div>{ipo.priceBand}</div>
                      <div className="text-[10px] text-slate-400">Lot: {ipo.lotSize || 25} shares</div>
                    </td>

                    {/* Issue Size & OFS */}
                    <td className="py-3 px-3 text-slate-200">
                      <div>₹{(ipo.issueSize || 0).toLocaleString('en-IN')} Cr</div>
                      <div className="flex items-center gap-1 text-[10px] mt-0.5">
                        <span className={freshPct >= 50 ? 'text-emerald-400' : 'text-slate-400'}>
                          Fresh: {freshPct.toFixed(0)}%
                        </span>
                        <span className="text-slate-600">|</span>
                        <span className={ofsPct >= 75 ? 'text-rose-400 font-semibold' : 'text-slate-400'}>
                          OFS: {ofsPct.toFixed(0)}%
                        </span>
                      </div>
                    </td>

                    {/* GMP */}
                    <td className="py-3 px-3">
                      {ipo.gmpPercent !== null ? (
                        <div>
                          <span className={gmpColor}>
                            {ipo.gmpPercent > 0 ? `+${ipo.gmpPercent.toFixed(1)}%` : `${ipo.gmpPercent.toFixed(1)}%`}
                          </span>
                          <div className="text-[10px] text-slate-400">
                            ₹{ipo.gmp ?? 0} (Est: ₹{ipo.estimatedListingPrice ?? '—'})
                          </div>
                        </div>
                      ) : (
                        <span className="text-[11px] text-slate-400 italic">Not Quoted</span>
                      )}
                    </td>

                    {/* Subscription */}
                    <td className="py-3 px-3 text-slate-200">
                      {ipo.subscription.overall !== null ? (
                        <div>
                          <div className="flex items-baseline gap-1">
                            <span className="font-semibold text-white">{ipo.subscription.overall.toFixed(1)}x</span>
                            <span className="text-[10px] text-slate-400">Total</span>
                          </div>
                          <div className="text-[10px] text-slate-400 flex items-center gap-1">
                            <span>QIB:</span>
                            <span className={ipo.subscription.qib && ipo.subscription.qib >= 10 ? 'text-emerald-400 font-medium' : 'text-slate-300'}>
                              {ipo.subscription.qib ? `${ipo.subscription.qib.toFixed(1)}x` : '—'}
                            </span>
                            <span>• Ret: {ipo.subscription.retail ? `${ipo.subscription.retail.toFixed(1)}x` : '—'}</span>
                          </div>
                        </div>
                      ) : (
                        <span className="text-[11px] text-slate-400 italic">Upcoming</span>
                      )}
                    </td>

                    {/* Rubrik Score Gauge */}
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-2">
                        <div className="flex flex-col">
                          <div className="flex items-baseline gap-1">
                            <span className={`text-base font-extrabold ${
                              isGood ? 'text-emerald-400' : isWatch ? 'text-amber-400' : 'text-rose-400'
                            }`}>
                              {ipo.rubrikScore ?? '—'}
                            </span>
                            <span className="text-[10px] text-slate-400">/100</span>
                          </div>
                          
                          {/* Mini Progress Bar */}
                          <div className="w-16 bg-slate-800 h-1 rounded-full overflow-hidden mt-0.5">
                            <div 
                              className={`h-full ${
                                isGood ? 'bg-emerald-500' : isWatch ? 'bg-amber-400' : 'bg-rose-500'
                              }`}
                              style={{ width: `${ipo.rubrikScore ?? 0}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Verdict Badge */}
                    <td className="py-3 px-3">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-bold tracking-tight ${
                          isGood
                            ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                            : isWatch
                            ? 'bg-amber-400/15 text-amber-300 border border-amber-400/30'
                            : 'bg-rose-500/15 text-rose-400 border border-rose-500/30'
                        }`}
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-current" />
                        <span>{ipo.verdict ?? 'CALCULATING'}</span>
                      </span>

                      {ipo.confidence && (
                        <div className="text-[10px] text-slate-400 mt-1 flex items-center gap-1">
                          <span>Conf: {ipo.confidence.level}</span>
                          <span>({ipo.dataCompletenessPct ?? 80}%)</span>
                        </div>
                      )}
                    </td>

                    {/* Action */}
                    <td className="py-3 px-3 text-right">
                      <button
                        id={`deep-research-btn-${ipo.id}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectIPO(ipo.id);
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold bg-slate-800 hover:bg-emerald-600 hover:text-white text-slate-200 rounded-lg transition border border-slate-700/80 shadow-sm"
                      >
                        <span>Dossier</span>
                        <ExternalLink className="w-3 h-3" />
                      </button>
                    </td>

                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer Controls (Max 20 data view) */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 mt-4 pt-3 border-t border-slate-800 text-xs text-slate-400">
        
        {/* Left: Summary Stats */}
        <div className="flex items-center gap-2">
          <span>
            Showing <strong className="text-white">{totalItems > 0 ? startIndex + 1 : 0}–{endIndex}</strong> of{' '}
            <strong className="text-white">{totalItems}</strong> IPOs
          </span>
          {totalItems < ipos.length && (
            <span className="text-slate-500 text-[11px] hidden sm:inline">
              (filtered from {ipos.length} total)
            </span>
          )}
        </div>

        {/* Center: Pagination Buttons */}
        {totalPages > 1 && (
          <div className="flex items-center gap-1">
            {/* First Page */}
            <button
              id="pagination-first-page-btn"
              onClick={() => setCurrentPage(1)}
              disabled={safePage === 1}
              className="p-1.5 rounded-lg border border-slate-800 bg-slate-950 text-slate-300 hover:text-white hover:bg-slate-800 disabled:opacity-30 disabled:pointer-events-none transition"
              title="First page"
            >
              <ChevronsLeft className="w-4 h-4" />
            </button>

            {/* Previous Page */}
            <button
              id="pagination-prev-page-btn"
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={safePage === 1}
              className="px-2.5 py-1 rounded-lg border border-slate-800 bg-slate-950 text-slate-300 hover:text-white hover:bg-slate-800 disabled:opacity-30 disabled:pointer-events-none transition flex items-center gap-1 font-medium text-xs"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>Prev</span>
            </button>

            {/* Page 1 */}
            <button
              onClick={() => setCurrentPage(1)}
              className={`min-w-[32px] h-8 rounded-lg text-xs font-semibold transition ${
                safePage === 1
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'bg-slate-950 border border-slate-800 text-slate-300 hover:bg-slate-800'
              }`}
            >
              1
            </button>

            {/* Left Ellipsis */}
            {paginationRange.length > 0 && paginationRange[0] > 2 && (
              <span className="px-1 text-slate-600">...</span>
            )}

            {/* Middle Pages */}
            {paginationRange.map((p) => (
              <button
                key={p}
                onClick={() => setCurrentPage(p)}
                className={`min-w-[32px] h-8 rounded-lg text-xs font-semibold transition ${
                  safePage === p
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'bg-slate-950 border border-slate-800 text-slate-300 hover:bg-slate-800'
                }`}
              >
                {p}
              </button>
            ))}

            {/* Right Ellipsis */}
            {paginationRange.length > 0 && paginationRange[paginationRange.length - 1] < totalPages - 1 && (
              <span className="px-1 text-slate-600">...</span>
            )}

            {/* Last Page (if totalPages > 1) */}
            {totalPages > 1 && (
              <button
                onClick={() => setCurrentPage(totalPages)}
                className={`min-w-[32px] h-8 rounded-lg text-xs font-semibold transition ${
                  safePage === totalPages
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'bg-slate-950 border border-slate-800 text-slate-300 hover:bg-slate-800'
                }`}
              >
                {totalPages}
              </button>
            )}

            {/* Next Page */}
            <button
              id="pagination-next-page-btn"
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={safePage === totalPages}
              className="px-2.5 py-1 rounded-lg border border-slate-800 bg-slate-950 text-slate-300 hover:text-white hover:bg-slate-800 disabled:opacity-30 disabled:pointer-events-none transition flex items-center gap-1 font-medium text-xs"
            >
              <span>Next</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>

            {/* Last Page button */}
            <button
              id="pagination-last-page-btn"
              onClick={() => setCurrentPage(totalPages)}
              disabled={safePage === totalPages}
              className="p-1.5 rounded-lg border border-slate-800 bg-slate-950 text-slate-300 hover:text-white hover:bg-slate-800 disabled:opacity-30 disabled:pointer-events-none transition"
              title="Last page"
            >
              <ChevronsRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Right: Page Size Selector (20 default) */}
        <div className="flex items-center gap-2 text-xs">
          <span className="text-slate-400">Rows per page:</span>
          <select
            value={pageSize}
            onChange={(e) => setPageSize(Number(e.target.value))}
            className="bg-slate-950 border border-slate-800 text-slate-300 rounded-lg px-2 py-1 text-xs focus:outline-none focus:border-emerald-500 cursor-pointer"
          >
            <option value="10">10</option>
            <option value="20">20 (Default)</option>
            <option value="50">50</option>
          </select>
        </div>

      </div>

      {/* Legend */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-2 mt-4 text-[11px] text-slate-400 px-1 border-t border-slate-800/40 pt-2">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-emerald-500" /> 80–100: Good Buy
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-amber-400" /> 60–79: Watch / Neutral
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-rose-500" /> 0–59: Bad Buy
          </span>
        </div>
        <div className="text-slate-500">
          Deterministic 100-pt Rubrik evaluation
        </div>
      </div>

    </div>
  );
};

