/**
 * Pure Rule-Based Rubrik Scoring Engine for Indian IPOs
 * Strictly separated from UI code and external state.
 */

import {
  IPORecord,
  IPORubrikAnalysis,
  ScoringConfig,
  ScoreBreakdownItem,
  RiskFlag,
  ConfidenceAssessment,
  InvestmentInterpretation,
  IPOVerdict
} from '../types/ipo.ts';

export const DEFAULT_SCORING_CONFIG: ScoringConfig = {
  thresholds: {
    goodBuyMin: 80,
    neutralMin: 60,
  },
  weights: {
    gmpMax: 20,
    subscriptionMax: 30,
    ofsMax: 15,
    valuationMax: 20,
    fundamentalMax: 15,
  },
  subscriptionWeights: {
    qibMax: 15,
    niiMax: 8,
    retailMax: 5,
    overallMax: 2,
  },
};

/**
 * A. Calculate GMP / Market Sentiment Score (Max: 20 points)
 * Note: Clearly flagged as market-expectation/sentiment indicator, not intrinsic fundamental value.
 */
export function calculateGMPScore(
  ipo: IPORecord,
  maxScore: number = DEFAULT_SCORING_CONFIG.weights.gmpMax
): ScoreBreakdownItem {
  if (ipo.gmpPercent === null || ipo.gmpPercent === undefined) {
    return {
      score: 0,
      maxScore,
      explanation: 'GMP data is currently unavailable. Sentiment component cannot be evaluated.',
      status: 'yellow',
      details: { gmp: null, gmpPercent: null },
    };
  }

  const gmpPct = ipo.gmpPercent;
  let rawScore = 0;
  let explanation = '';
  let status: 'green' | 'yellow' | 'red' = 'yellow';

  if (gmpPct < 0) {
    rawScore = 0;
    explanation = `Negative GMP (${gmpPct.toFixed(1)}%) indicates discount listing expectation and weak grey market demand.`;
    status = 'red';
  } else if (gmpPct <= 5) {
    rawScore = 5;
    explanation = `Subdued GMP of ${gmpPct.toFixed(1)}% suggests modest listing expectations (0–5% range).`;
    status = 'yellow';
  } else if (gmpPct <= 10) {
    rawScore = 8;
    explanation = `Moderate GMP of ${gmpPct.toFixed(1)}% indicates cautious positive sentiment (5–10% range).`;
    status = 'yellow';
  } else if (gmpPct <= 20) {
    rawScore = 12;
    explanation = `Healthy GMP of ${gmpPct.toFixed(1)}% indicates solid listing demand in grey market (10–20% range).`;
    status = 'green';
  } else if (gmpPct <= 30) {
    rawScore = 16;
    explanation = `Strong GMP of ${gmpPct.toFixed(1)}% signals high market anticipation and premium demand (20–30% range).`;
    status = 'green';
  } else {
    rawScore = 20;
    explanation = `Very high GMP of ${gmpPct.toFixed(1)}% (>30%) signals aggressive grey market euphoria (sentiment indicator only).`;
    status = 'green';
  }

  const normalized = Math.min(maxScore, Math.round((rawScore / 20) * maxScore * 10) / 10);

  return {
    score: normalized,
    maxScore,
    explanation,
    status,
    details: {
      gmp: ipo.gmp,
      gmpPercent: ipo.gmpPercent,
      estimatedListingPrice: ipo.estimatedListingPrice,
    },
  };
}

/**
 * B. Calculate Subscription Strength Score (Max: 30 points)
 * QIB institutional demand carries highest weight (15 pts), followed by NII (8 pts), Retail (5 pts), Overall (2 pts).
 */
export function calculateSubscriptionScore(
  ipo: IPORecord,
  weights = DEFAULT_SCORING_CONFIG.subscriptionWeights,
  totalMax: number = DEFAULT_SCORING_CONFIG.weights.subscriptionMax
): ScoreBreakdownItem {
  const { qib, nii, retail, overall } = ipo.subscription;

  if (qib === null && nii === null && retail === null && overall === null) {
    return {
      score: 0,
      maxScore: totalMax,
      explanation: 'Subscription bidding data is not yet opened or reported.',
      status: 'yellow',
      details: { qib: null, nii: null, retail: null, overall: null },
    };
  }

  // 1. QIB Scoring (Max: weights.qibMax = 15)
  let qibScore = 0;
  if (qib !== null) {
    if (qib >= 25) qibScore = weights.qibMax;
    else if (qib >= 15) qibScore = weights.qibMax * 0.85;
    else if (qib >= 8) qibScore = weights.qibMax * 0.65;
    else if (qib >= 3) qibScore = weights.qibMax * 0.45;
    else if (qib >= 1) qibScore = weights.qibMax * 0.25;
    else if (qib >= 0.5) qibScore = weights.qibMax * 0.1;
    else qibScore = 0;
  }

  // 2. NII/HNI Scoring (Max: weights.niiMax = 8)
  let niiScore = 0;
  if (nii !== null) {
    if (nii >= 20) niiScore = weights.niiMax;
    else if (nii >= 10) niiScore = weights.niiMax * 0.75;
    else if (nii >= 4) niiScore = weights.niiMax * 0.5;
    else if (nii >= 1) niiScore = weights.niiMax * 0.25;
    else niiScore = 0;
  }

  // 3. Retail Scoring (Max: weights.retailMax = 5)
  let retailScore = 0;
  if (retail !== null) {
    if (retail >= 5) retailScore = weights.retailMax;
    else if (retail >= 3) retailScore = weights.retailMax * 0.8;
    else if (retail >= 1.5) retailScore = weights.retailMax * 0.6;
    else if (retail >= 1) retailScore = weights.retailMax * 0.4;
    else retailScore = 0;
  }

  // 4. Overall Subscription (Max: weights.overallMax = 2)
  let overallScore = 0;
  if (overall !== null) {
    if (overall >= 15) overallScore = weights.overallMax;
    else if (overall >= 5) overallScore = weights.overallMax * 0.75;
    else if (overall >= 1) overallScore = weights.overallMax * 0.5;
    else overallScore = 0;
  }

  const rawTotal = qibScore + niiScore + retailScore + overallScore;
  const score = Math.min(totalMax, Math.round(rawTotal * 10) / 10);

  let status: 'green' | 'yellow' | 'red' = 'yellow';
  let explanation = '';

  if (qib !== null && qib >= 10) {
    status = 'green';
    explanation = `Outstanding institutional QIB demand (${qib.toFixed(1)}x) drives strong anchor conviction, accompanied by ${overall?.toFixed(1) ?? 'N/A'}x overall bidding.`;
  } else if (qib !== null && qib >= 1) {
    status = score >= 18 ? 'green' : 'yellow';
    explanation = `Moderate institutional participation with QIB at ${qib.toFixed(1)}x and retail demand at ${retail?.toFixed(1) ?? 'N/A'}x.`;
  } else if (qib !== null && qib < 1) {
    status = 'red';
    explanation = `Weak institutional QIB undersubscription (${qib.toFixed(2)}x) signals major institutional reluctance despite other category bids.`;
  } else {
    explanation = `Overall subscription stands at ${overall?.toFixed(1) ?? 'N/A'}x across categories.`;
    status = score >= 20 ? 'green' : score >= 12 ? 'yellow' : 'red';
  }

  return {
    score,
    maxScore: totalMax,
    explanation,
    status,
    details: {
      qibScore: Math.round(qibScore * 10) / 10,
      niiScore: Math.round(niiScore * 10) / 10,
      retailScore: Math.round(retailScore * 10) / 10,
      overallScore: Math.round(overallScore * 10) / 10,
    },
  };
}

/**
 * C. Calculate OFS vs Fresh Issue Score (Max: 15 points)
 * Fresh funds expand operations/capex; high OFS represents existing shareholder exit.
 */
export function calculateOFSScore(
  ipo: IPORecord,
  maxScore: number = DEFAULT_SCORING_CONFIG.weights.ofsMax
): ScoreBreakdownItem {
  // If percentages aren't explicitly set, calculate from freshIssue and ofs
  let freshPct = ipo.freshIssuePercent;
  let ofsPct = ipo.ofsPercent;

  if (freshPct === null && ipo.issueSize > 0) {
    if (ipo.freshIssue !== null) {
      freshPct = (ipo.freshIssue / ipo.issueSize) * 100;
      ofsPct = 100 - freshPct;
    } else if (ipo.ofs !== null) {
      ofsPct = (ipo.ofs / ipo.issueSize) * 100;
      freshPct = 100 - ofsPct;
    }
  }

  if (freshPct === null || ofsPct === null) {
    return {
      score: Math.round(maxScore * 0.5),
      maxScore,
      explanation: 'Issue composition (Fresh vs OFS breakdown) is currently undisclosed.',
      status: 'yellow',
      details: { freshIssuePercent: null, ofsPercent: null },
    };
  }

  let rawScore = 0;
  let explanation = '';
  let status: 'green' | 'yellow' | 'red' = 'yellow';

  if (freshPct === 0 || ofsPct >= 99.5) {
    rawScore = 0;
    explanation = '100% Offer for Sale (OFS). Zero fresh growth capital enters the company; existing promoters/investors are exiting.';
    status = 'red';
  } else if (freshPct < 25) {
    rawScore = 4;
    explanation = `High OFS dilution (${ofsPct.toFixed(1)}% OFS, only ${freshPct.toFixed(1)}% Fresh). Majority proceeds benefit selling shareholders.`;
    status = 'red';
  } else if (freshPct < 50) {
    rawScore = 8;
    explanation = `Moderate balance (${freshPct.toFixed(1)}% Fresh, ${ofsPct.toFixed(1)}% OFS). Meaningful exit component alongside moderate growth capital.`;
    status = 'yellow';
  } else if (freshPct <= 75) {
    rawScore = 12;
    explanation = `Healthy structure (${freshPct.toFixed(1)}% Fresh Issue). Majority proceeds strengthen balance sheet, working capital, or expansion.`;
    status = 'green';
  } else {
    rawScore = 15;
    explanation = `Dominant Fresh Issue (${freshPct.toFixed(1)}%). Proceeds directly fund company expansion, capex, and debt reduction.`;
    status = 'green';
  }

  const score = Math.min(maxScore, Math.round((rawScore / 15) * maxScore * 10) / 10);

  return {
    score,
    maxScore,
    explanation,
    status,
    details: {
      freshIssuePercent: Math.round(freshPct * 10) / 10,
      ofsPercent: Math.round(ofsPct * 10) / 10,
      freshIssue: ipo.freshIssue,
      ofs: ipo.ofs,
    },
  };
}

/**
 * D. Calculate Price Band / Valuation Score (Max: 20 points)
 * Evaluates reasonable pricing vs industry peers, P/E ratio, P/B, and EPS.
 */
export function calculateValuationScore(
  ipo: IPORecord,
  maxScore: number = DEFAULT_SCORING_CONFIG.weights.valuationMax
): ScoreBreakdownItem {
  const { pe, pb, eps, industryPe } = ipo.valuation;

  // If no valuation figures at all
  if (pe === null && industryPe === null && pb === null) {
    return {
      score: 0,
      maxScore,
      explanation: 'Insufficient valuation data. P/E and peer industry multiples are not disclosed.',
      status: 'yellow',
      details: { pe: null, industryPe: null, pb: null, eps: null, insufficientData: true },
    };
  }

  let peScore = 0; // Max 12
  const maxPeComponent = 12;
  let peComment = '';

  if (pe !== null) {
    if (pe < 0) {
      peScore = 0;
      peComment = 'Company has negative earnings (loss-making), P/E is not applicable.';
    } else if (industryPe !== null && industryPe > 0) {
      const ratio = pe / industryPe;
      if (ratio <= 0.70) {
        peScore = 12;
        peComment = `IPO P/E of ${pe.toFixed(1)}x trades at an attractive >30% discount to industry average of ${industryPe.toFixed(1)}x.`;
      } else if (ratio <= 0.90) {
        peScore = 10;
        peComment = `IPO P/E of ${pe.toFixed(1)}x is fairly priced with a 10–30% discount relative to peer average (${industryPe.toFixed(1)}x).`;
      } else if (ratio <= 1.10) {
        peScore = 7;
        peComment = `IPO P/E of ${pe.toFixed(1)}x is in-line with the industry benchmark (${industryPe.toFixed(1)}x).`;
      } else if (ratio <= 1.35) {
        peScore = 4;
        peComment = `IPO asks for a premium multiple of ${pe.toFixed(1)}x vs industry average of ${industryPe.toFixed(1)}x.`;
      } else {
        peScore = 1;
        peComment = `Rich/expensive valuation: IPO P/E (${pe.toFixed(1)}x) commands heavy premium over sector peers (${industryPe.toFixed(1)}x).`;
      }
    } else {
      // Benchmark industry PE missing, use standalone PE
      if (pe <= 20) {
        peScore = 9;
        peComment = `Reasonable absolute P/E of ${pe.toFixed(1)}x (industry benchmark undisclosed).`;
      } else if (pe <= 35) {
        peScore = 6;
        peComment = `Moderate P/E multiple of ${pe.toFixed(1)}x.`;
      } else if (pe <= 60) {
        peScore = 3;
        peComment = `Elevated P/E multiple of ${pe.toFixed(1)}x.`;
      } else {
        peScore = 1;
        peComment = `High P/E multiple of ${pe.toFixed(1)}x implies ambitious growth expectations.`;
      }
    }
  } else {
    peComment = 'P/E multiple not available.';
  }

  // P/B component (Max 4)
  let pbScore = 0;
  if (pb !== null) {
    if (pb <= 3.0) pbScore = 4;
    else if (pb <= 6.0) pbScore = 3;
    else if (pb <= 12.0) pbScore = 1.5;
    else pbScore = 0.5;
  } else {
    pbScore = 2; // neutral if missing
  }

  // EPS track component (Max 4)
  let epsScore = 0;
  if (eps !== null) {
    if (eps >= 20) epsScore = 4;
    else if (eps >= 8) epsScore = 3;
    else if (eps > 0) epsScore = 2;
    else epsScore = 0;
  } else {
    epsScore = 2;
  }

  const rawTotal = peScore + pbScore + epsScore;
  const score = Math.min(maxScore, Math.round((rawTotal / 20) * maxScore * 10) / 10);

  let status: 'green' | 'yellow' | 'red' = 'yellow';
  if (score >= 14) status = 'green';
  else if (score < 8) status = 'red';

  return {
    score,
    maxScore,
    explanation: peComment,
    status,
    details: {
      pe,
      industryPe,
      pb,
      eps,
      peDiscountVsIndustry: industryPe && pe ? Math.round(((industryPe - pe) / industryPe) * 100) : null,
    },
  };
}

/**
 * E. Calculate IPO Fundamentals Score (Max: 15 points)
 * Evaluates Revenue growth, Margins, Return ratios (ROE/ROCE), and Debt/Equity.
 */
export function calculateFundamentalScore(
  ipo: IPORecord,
  maxScore: number = DEFAULT_SCORING_CONFIG.weights.fundamentalMax
): ScoreBreakdownItem {
  const { revenue, revenueGrowth, patMargin, roe, roce, debtEquity } = ipo.financials;

  const hasAnyFinancial =
    revenue !== null ||
    revenueGrowth !== null ||
    patMargin !== null ||
    roe !== null ||
    debtEquity !== null;

  if (!hasAnyFinancial) {
    return {
      score: 0,
      maxScore,
      explanation: 'Financial disclosures (revenue, margins, leverage) are not currently available.',
      status: 'yellow',
      details: { insufficientData: true },
    };
  }

  // 1. Revenue Growth (Max 4)
  let growthScore = 0;
  if (revenueGrowth !== null) {
    if (revenueGrowth >= 25) growthScore = 4;
    else if (revenueGrowth >= 15) growthScore = 3;
    else if (revenueGrowth >= 5) growthScore = 2;
    else if (revenueGrowth >= 0) growthScore = 1;
    else growthScore = 0;
  } else {
    growthScore = 2;
  }

  // 2. Profitability & PAT Margin (Max 4)
  let marginScore = 0;
  if (patMargin !== null) {
    if (patMargin >= 18) marginScore = 4;
    else if (patMargin >= 10) marginScore = 3;
    else if (patMargin >= 4) marginScore = 2;
    else if (patMargin >= 0) marginScore = 1;
    else marginScore = 0;
  } else {
    marginScore = 2;
  }

  // 3. Return Ratios (ROE / ROCE) (Max 4)
  let returnScore = 0;
  const returnMetric = roe ?? roce;
  if (returnMetric !== null) {
    if (returnMetric >= 20) returnScore = 4;
    else if (returnMetric >= 14) returnScore = 3;
    else if (returnMetric >= 8) returnScore = 2;
    else if (returnMetric > 0) returnScore = 1;
    else returnScore = 0;
  } else {
    returnScore = 2;
  }

  // 4. Debt / Equity Leverage (Max 3)
  let debtScore = 0;
  if (debtEquity !== null) {
    if (debtEquity <= 0.3) debtScore = 3; // Net cash / negligible debt
    else if (debtEquity <= 0.8) debtScore = 2.5; // Conservative leverage
    else if (debtEquity <= 1.5) debtScore = 1.5; // Moderate leverage
    else debtScore = 0; // High debt burden
  } else {
    debtScore = 1.5;
  }

  const rawTotal = growthScore + marginScore + returnScore + debtScore;
  const score = Math.min(maxScore, Math.round((rawTotal / 15) * maxScore * 10) / 10);

  let status: 'green' | 'yellow' | 'red' = 'yellow';
  if (score >= 11) status = 'green';
  else if (score < 6) status = 'red';

  let explanation = '';
  if (patMargin !== null && patMargin < 0) {
    explanation = 'Business is operating at a net loss, hurting balance sheet resilience and risk buffer.';
  } else if (debtEquity !== null && debtEquity > 1.8) {
    explanation = `High balance sheet leverage (D/E ratio ${debtEquity.toFixed(2)}x) introduces solvency and interest sensitivity risks.`;
  } else if (revenueGrowth !== null && revenueGrowth >= 20 && patMargin !== null && patMargin >= 12) {
    explanation = `Strong fundamental profile: ${revenueGrowth.toFixed(1)}% revenue expansion paired with solid ${patMargin.toFixed(1)}% PAT margin.`;
  } else {
    explanation = `Moderate fundamental health with ${revenueGrowth ? `${revenueGrowth.toFixed(1)}% growth` : 'consistent top-line'} and D/E of ${debtEquity?.toFixed(2) ?? 'N/A'}.`;
  }

  return {
    score,
    maxScore,
    explanation,
    status,
    details: {
      revenueGrowth,
      patMargin,
      roe,
      roce,
      debtEquity,
    },
  };
}

/**
 * Data Completeness & Confidence Assessment
 */
export function assessDataCompleteness(ipo: IPORecord): {
  completeness: {
    percentage: number;
    availableCount: number;
    totalTracked: number;
    checklist: Array<{ field: string; available: boolean; category: string }>;
  };
  confidence: ConfidenceAssessment;
} {
  const checklist = [
    { field: 'Price Band / Pricing', available: ipo.upperPriceBand !== null || ipo.issuePrice !== null, category: 'Structure' },
    { field: 'Issue Size & Lot', available: ipo.issueSize > 0 && ipo.lotSize > 0, category: 'Structure' },
    { field: 'Fresh vs OFS Breakdown', available: ipo.freshIssuePercent !== null || ipo.ofsPercent !== null || ipo.freshIssue !== null, category: 'Structure' },
    { field: 'GMP (Grey Market Premium)', available: ipo.gmp !== null && ipo.gmpPercent !== null, category: 'Sentiment' },
    { field: 'QIB Subscription', available: ipo.subscription.qib !== null, category: 'Demand' },
    { field: 'Retail / Overall Subscription', available: ipo.subscription.overall !== null || ipo.subscription.retail !== null, category: 'Demand' },
    { field: 'P/E Valuation', available: ipo.valuation.pe !== null, category: 'Valuation' },
    { field: 'Industry Peer Benchmark P/E', available: ipo.valuation.industryPe !== null, category: 'Valuation' },
    { field: 'Revenue & Growth History', available: ipo.financials.revenue !== null, category: 'Fundamentals' },
    { field: 'Profitability (PAT & Margin)', available: ipo.financials.pat !== null || ipo.financials.patMargin !== null, category: 'Fundamentals' },
    { field: 'Balance Sheet Leverage (D/E)', available: ipo.financials.debtEquity !== null, category: 'Fundamentals' },
    { field: 'Return Ratios (ROE / ROCE)', available: ipo.financials.roe !== null || ipo.financials.roce !== null, category: 'Fundamentals' },
  ];

  const totalTracked = checklist.length;
  const availableCount = checklist.filter((item) => item.available).length;
  const percentage = Math.round((availableCount / totalTracked) * 100);

  const availableFields = checklist.filter((item) => item.available).map((i) => i.field);
  const missingFields = checklist.filter((item) => !item.available).map((i) => i.field);

  let level: 'High' | 'Medium' | 'Low' = 'High';
  if (percentage < 50) level = 'Low';
  else if (percentage < 75) level = 'Medium';

  let reason = '';
  if (level === 'High') {
    reason = 'Comprehensive IPO data across sentiment, institutional bidding, valuation peers, and fundamentals.';
  } else if (level === 'Medium') {
    const missingShort = missingFields.slice(0, 2).join(' and ');
    reason = `Good core metrics available, but ${missingShort} are undisclosed or incomplete.`;
  } else {
    reason = 'Significant IPO data is currently unavailable. Treat score as provisional research guidance only.';
  }

  return {
    completeness: {
      percentage,
      availableCount,
      totalTracked,
      checklist,
    },
    confidence: {
      level,
      percent: percentage,
      reason,
      availableFields,
      missingFields,
    },
  };
}

/**
 * Identify Rule-Based Risk Flags
 */
export function identifyRiskFlags(ipo: IPORecord): RiskFlag[] {
  const risks: RiskFlag[] = [];

  // 1. OFS Risks
  const ofsPct = ipo.ofsPercent ?? (ipo.issueSize > 0 && ipo.ofs !== null ? (ipo.ofs / ipo.issueSize) * 100 : null);
  if (ofsPct !== null) {
    if (ofsPct >= 99.5) {
      risks.push({
        severity: 'high',
        title: '100% Offer for Sale (OFS)',
        description: 'No fresh capital enters the company. Entire proceeds go to existing promoters/private equity investors.',
        tag: 'Structure',
      });
    } else if (ofsPct >= 75) {
      risks.push({
        severity: 'high',
        title: 'Very High OFS (>75%)',
        description: `${ofsPct.toFixed(1)}% of the issue is secondary share sale by existing holders.`,
        tag: 'Structure',
      });
    }
  }

  // 2. Subscription Demand Risks
  if (ipo.subscription.qib !== null && ipo.subscription.qib < 1.0) {
    risks.push({
      severity: 'high',
      title: 'Weak Institutional QIB Demand (<1x)',
      description: `Institutional QIB category is undersubscribed at ${ipo.subscription.qib.toFixed(2)}x, indicating lack of smart-money support.`,
      tag: 'Demand',
    });
  } else if (ipo.subscription.qib !== null && ipo.subscription.qib < 2.5) {
    risks.push({
      severity: 'medium',
      title: 'Subdued QIB Subscription',
      description: `QIB book is only subscribed ${ipo.subscription.qib.toFixed(1)}x, well below typical institutional momentum thresholds.`,
      tag: 'Demand',
    });
  }

  if (ipo.subscription.overall !== null && ipo.subscription.overall < 1.0) {
    risks.push({
      severity: 'high',
      title: 'Overall Issue Undersubscribed',
      description: `Total subscription is below 1x (${ipo.subscription.overall.toFixed(2)}x), posing severe risk of listing discount.`,
      tag: 'Demand',
    });
  }

  // 3. GMP / Sentiment Risks
  if (ipo.gmpPercent !== null) {
    if (ipo.gmpPercent < 0) {
      risks.push({
        severity: 'high',
        title: 'Negative GMP (Discount Listing Anticipated)',
        description: `Grey market indicates a ${ipo.gmpPercent.toFixed(1)}% discount below upper issue price band.`,
        tag: 'Sentiment',
      });
    } else if (ipo.gmpPercent < 5 && ipo.gmpPercent >= 0) {
      risks.push({
        severity: 'medium',
        title: 'Flat Grey Market Demand',
        description: `GMP is minimal (${ipo.gmpPercent.toFixed(1)}%), indicating little to no listing cushion.`,
        tag: 'Sentiment',
      });
    }
  } else {
    risks.push({
      severity: 'low',
      title: 'GMP Data Unavailable',
      description: 'Active grey market trades are unquoted or trading volume is insufficient.',
      tag: 'Sentiment',
    });
  }

  // 4. Valuation Risks
  if (ipo.valuation.pe !== null) {
    if (ipo.valuation.pe < 0) {
      risks.push({
        severity: 'high',
        title: 'Loss-Making Entity (Negative P/E)',
        description: 'Company reported negative net earnings in the most recent audited period.',
        tag: 'Valuation',
      });
    } else if (ipo.valuation.industryPe !== null && ipo.valuation.pe > ipo.valuation.industryPe * 1.35) {
      risks.push({
        severity: 'high',
        title: 'Expensive Valuation vs Industry Benchmark',
        description: `P/E of ${ipo.valuation.pe.toFixed(1)}x commands a steep ${Math.round(((ipo.valuation.pe - ipo.valuation.industryPe) / ipo.valuation.industryPe) * 100)}% premium over industry peers (${ipo.valuation.industryPe.toFixed(1)}x).`,
        tag: 'Valuation',
      });
    }
  }

  // 5. Fundamental Balance Sheet Risks
  if (ipo.financials.debtEquity !== null && ipo.financials.debtEquity > 1.5) {
    risks.push({
      severity: 'high',
      title: 'Elevated Leverage (Debt/Equity > 1.5x)',
      description: `Debt-to-equity ratio of ${ipo.financials.debtEquity.toFixed(2)}x indicates high financial risk and interest outflow obligations.`,
      tag: 'Fundamentals',
    });
  }

  if (ipo.financials.patMargin !== null && ipo.financials.patMargin < 3 && ipo.financials.patMargin >= 0) {
    risks.push({
      severity: 'medium',
      title: 'Thin Profit Margins (<3% PAT Margin)',
      description: `Net margin is narrow at ${ipo.financials.patMargin.toFixed(1)}%, vulnerable to cost fluctuations.`,
      tag: 'Fundamentals',
    });
  }

  if (ipo.financials.revenue === null && ipo.financials.pat === null) {
    risks.push({
      severity: 'medium',
      title: 'Insufficient Financial Information',
      description: 'Audited revenues and profit history are not verified or missing from filing data.',
      tag: 'Fundamentals',
    });
  }

  return risks;
}

/**
 * Generate Structured Investment Interpretation
 */
export function generateInterpretation(
  ipo: IPORecord,
  score: number,
  verdict: IPOVerdict,
  breakdown: Record<string, ScoreBreakdownItem>
): InvestmentInterpretation {
  const whyItScoresWell: string[] = [];
  const keyRisks: string[] = [];
  const whatCouldChangeScore: string[] = [];

  // Positive drivers
  if (breakdown.gmpScore.score >= 12) {
    whyItScoresWell.push(`Grey market premium is robust at ${ipo.gmpPercent?.toFixed(1)}%, signaling favorable short-term listing momentum.`);
  }
  if (breakdown.subscriptionScore.score >= 18) {
    whyItScoresWell.push(`Strong institutional demand with QIB book subscribed ${ipo.subscription.qib?.toFixed(1) ?? 'solidly'}x.`);
  }
  if (breakdown.ofsScore.score >= 10) {
    whyItScoresWell.push(`Favorable issue composition with ${ipo.freshIssuePercent?.toFixed(1) ?? 'major'}% fresh capital entering the balance sheet.`);
  }
  if (breakdown.valuationScore.score >= 12) {
    whyItScoresWell.push(`Valuation is priced attractively with reasonable P/E vs industry competitors.`);
  }
  if (breakdown.fundamentalScore.score >= 10) {
    whyItScoresWell.push('Sound core fundamentals with disciplined leverage and healthy operational margins.');
  }

  if (whyItScoresWell.length === 0) {
    whyItScoresWell.push('No standout positive drivers identified in current observable data.');
  }

  // Key risks
  if (breakdown.valuationScore.score < 8) {
    keyRisks.push(`Valuation appears stretched (${ipo.valuation.pe ? `${ipo.valuation.pe.toFixed(1)}x P/E` : 'high multiple'}), leaving limited safety margin.`);
  }
  if (breakdown.ofsScore.score < 6) {
    keyRisks.push(`OFS ratio is high (${ipo.ofsPercent?.toFixed(1) ?? 'predominant'}%), meaning proceeds exit to selling promoters/investors rather than company capex.`);
  }
  if (breakdown.subscriptionScore.score < 10) {
    keyRisks.push('Demand subscription has been muted, indicating weak institutional anchor support.');
  }
  if (breakdown.gmpScore.score < 6) {
    keyRisks.push('Low or negative GMP suggests minimal grey market enthusiasm and potential listing volatility.');
  }
  if (ipo.financials.debtEquity && ipo.financials.debtEquity > 1.2) {
    keyRisks.push(`Leverage ratio of ${ipo.financials.debtEquity.toFixed(2)}x requires ongoing cash flow generation for debt servicing.`);
  }

  if (keyRisks.length === 0) {
    keyRisks.push('Standard equity market risks, execution risks on planned capex, and macro market volatility.');
  }

  // Sensitivity / What could change score
  whatCouldChangeScore.push('Final day QIB subscription surge could meaningfully elevate subscription score.');
  whatCouldChangeScore.push('Sharp fluctuations in grey market premium (GMP) before listing date.');
  whatCouldChangeScore.push('Macro equity index volatility or sector sentiment shifts prior to allotment.');

  return {
    whyItScoresWell,
    keyRisks,
    whatCouldChangeScore,
  };
}

/**
 * Main Rubrik Scoring Evaluation
 */
export function calculateIPORubrikScore(
  ipo: IPORecord,
  config: ScoringConfig = DEFAULT_SCORING_CONFIG
): IPORubrikAnalysis {
  const gmpScore = calculateGMPScore(ipo, config.weights.gmpMax);
  const subscriptionScore = calculateSubscriptionScore(
    ipo,
    config.subscriptionWeights,
    config.weights.subscriptionMax
  );
  const ofsScore = calculateOFSScore(ipo, config.weights.ofsMax);
  const valuationScore = calculateValuationScore(ipo, config.weights.valuationMax);
  const fundamentalScore = calculateFundamentalScore(ipo, config.weights.fundamentalMax);

  const rawTotal =
    gmpScore.score +
    subscriptionScore.score +
    ofsScore.score +
    valuationScore.score +
    fundamentalScore.score;

  const rubrikScore = Math.min(100, Math.max(0, Math.round(rawTotal * 10) / 10));

  let verdict: IPOVerdict = 'BAD BUY';
  let verdictColor: 'green' | 'yellow' | 'red' = 'red';

  if (rubrikScore >= config.thresholds.goodBuyMin) {
    verdict = 'GOOD BUY';
    verdictColor = 'green';
  } else if (rubrikScore >= config.thresholds.neutralMin) {
    verdict = 'NEUTRAL / WATCH';
    verdictColor = 'yellow';
  } else {
    verdict = 'BAD BUY';
    verdictColor = 'red';
  }

  const { completeness, confidence } = assessDataCompleteness(ipo);
  const riskFlags = identifyRiskFlags(ipo);
  const interpretation = generateInterpretation(ipo, rubrikScore, verdict, {
    gmpScore,
    subscriptionScore,
    ofsScore,
    valuationScore,
    fundamentalScore,
  });

  return {
    ipoId: ipo.id,
    rubrikScore,
    verdict,
    verdictColor,
    confidence,
    breakdown: {
      gmpScore,
      subscriptionScore,
      ofsScore,
      valuationScore,
      fundamentalScore,
    },
    riskFlags,
    interpretation,
    dataCompleteness: completeness,
  };
}
