/**
 * IPO Research & Decision Dashboard
 * Types and Interfaces for Indian IPOs and Rubrik Scoring System
 */

export type IPOStatus = 'upcoming' | 'open' | 'closed' | 'listed';

export type IPOVerdict = 'GOOD BUY' | 'NEUTRAL / WATCH' | 'BAD BUY';

export type ConfidenceLevel = 'High' | 'Medium' | 'Low';

export interface DayWiseSubscription {
  day: string; // e.g., "Day 1", "Day 2", "Day 3", "Final"
  date: string;
  qib: number | null;
  nii: number | null;
  retail: number | null;
  overall: number | null;
}

export interface GMPTrendPoint {
  date: string;
  gmp: number;
  gmpPercent: number;
}

export interface FinancialYearData {
  year: string;
  revenue: number | null; // in ₹ Cr
  ebitda: number | null;  // in ₹ Cr
  pat: number | null;     // in ₹ Cr
  margin: number | null;  // %
}

export interface IPOFinancials {
  revenue: number | null; // latest FY in ₹ Cr
  revenueGrowth: number | null; // % YoY or 3-yr CAGR
  ebitda: number | null; // in ₹ Cr
  ebitdaMargin: number | null; // %
  pat: number | null; // in ₹ Cr
  patMargin: number | null; // %
  roe: number | null; // %
  roce: number | null; // %
  debtEquity: number | null; // ratio
  cashFlowFromOps?: number | null; // in ₹ Cr
  history?: FinancialYearData[];
}

export interface IPOValuation {
  pe: number | null; // P/E ratio
  pb: number | null; // P/B ratio
  eps: number | null; // EPS in ₹
  industryPe: number | null; // Benchmark peer/industry P/E
  marketCap?: number | null; // in ₹ Cr
}

export interface IPOSubscription {
  qib: number | null; // times subscribed
  nii: number | null; // times subscribed
  retail: number | null; // times subscribed
  employee?: number | null;
  overall: number | null; // overall times subscribed
  dayWise?: DayWiseSubscription[];
}

export interface IPORecord {
  id: string;
  name: string;
  symbol?: string;
  sector: string;
  status: IPOStatus;
  
  // Dates
  openDate: string;
  closeDate: string;
  listingDate?: string | null;

  // Pricing & Structure
  priceBand: string; // e.g. "₹475 - ₹500"
  lowerPriceBand: number | null;
  upperPriceBand: number | null;
  issuePrice?: number | null; // Final issue price if fixed/listed
  lotSize: number;
  issueSize: number; // in ₹ Cr
  freshIssue: number | null; // in ₹ Cr
  ofs: number | null; // in ₹ Cr
  freshIssuePercent: number | null; // %
  ofsPercent: number | null; // %

  // Sentiment / GMP
  gmp: number | null; // in ₹ per share
  gmpPercent: number | null; // % of upper price
  estimatedListingPrice?: number | null;
  gmpTrend?: GMPTrendPoint[];

  // Demand
  subscription: IPOSubscription;

  // Valuation
  valuation: IPOValuation;

  // Fundamentals
  financials: IPOFinancials;

  // Listing Performance (for listed IPOs)
  listingPrice?: number | null;
  listingGainPercent?: number | null;
  currentPrice?: number | null;

  // Metadata / Source
  source?: string;
  lastUpdated?: string;
}

export interface ScoreBreakdownItem {
  score: number;
  maxScore: number;
  explanation: string;
  status: 'green' | 'yellow' | 'red';
  details?: Record<string, any>;
}

export interface RiskFlag {
  severity: 'high' | 'medium' | 'low';
  title: string;
  description: string;
  tag: string;
}

export interface ConfidenceAssessment {
  level: ConfidenceLevel;
  percent: number; // 0 - 100%
  reason: string;
  availableFields: string[];
  missingFields: string[];
}

export interface InvestmentInterpretation {
  whyItScoresWell: string[];
  keyRisks: string[];
  whatCouldChangeScore: string[];
}

export interface IPORubrikAnalysis {
  ipoId: string;
  rubrikScore: number; // 0 to 100
  verdict: IPOVerdict;
  verdictColor: 'green' | 'yellow' | 'red';
  confidence: ConfidenceAssessment;
  breakdown: {
    gmpScore: ScoreBreakdownItem;
    subscriptionScore: ScoreBreakdownItem;
    ofsScore: ScoreBreakdownItem;
    valuationScore: ScoreBreakdownItem;
    fundamentalScore: ScoreBreakdownItem;
  };
  riskFlags: RiskFlag[];
  interpretation: InvestmentInterpretation;
  dataCompleteness: {
    percentage: number;
    availableCount: number;
    totalTracked: number;
    checklist: Array<{ field: string; available: boolean; category: string }>;
  };
}

export interface ScoringConfig {
  thresholds: {
    goodBuyMin: number; // Default: 80
    neutralMin: number; // Default: 60
  };
  weights: {
    gmpMax: number;          // 20
    subscriptionMax: number; // 30
    ofsMax: number;           // 15
    valuationMax: number;     // 20
    fundamentalMax: number;   // 15
  };
  subscriptionWeights: {
    qibMax: number;     // 15
    niiMax: number;     // 8
    retailMax: number;  // 5
    overallMax: number; // 2
  };
}
