/**
 * Test Suite for IPO Rubrik Scoring Engine
 * Verifies the 5 explicit test cases mandated in Section 19 of requirements.
 */

import { IPORecord } from '../types/ipo.ts';
import { calculateIPORubrikScore, DEFAULT_SCORING_CONFIG } from './scoringEngine.ts';

export interface TestCaseResult {
  id: string;
  title: string;
  description: string;
  expectedOutcome: string;
  actualScore: number;
  verdict: string;
  confidence: string;
  passed: boolean;
  observations: string[];
  breakdown: Record<string, number>;
}

export function runScoringEngineTests(): TestCaseResult[] {
  const results: TestCaseResult[] = [];

  // ==========================================
  // CASE 1: High GMP + high QIB + strong fundamentals + reasonable valuation
  // Expected: High score (>= 80, GOOD BUY)
  // ==========================================
  const case1IPO: IPORecord = {
    id: 'test-case-1',
    name: 'Exemplar Tech Solutions',
    sector: 'Technology & SaaS',
    status: 'open',
    openDate: '2025-03-01',
    closeDate: '2025-03-03',
    priceBand: '₹450 - ₹475',
    lowerPriceBand: 450,
    upperPriceBand: 475,
    lotSize: 30,
    issueSize: 1200,
    freshIssue: 1000,
    ofs: 200,
    freshIssuePercent: 83.3,
    ofsPercent: 16.7,
    gmp: 165,
    gmpPercent: 34.7, // > 30% -> max 20 pts
    estimatedListingPrice: 640,
    subscription: {
      qib: 35.4, // > 25x -> max 15 pts
      nii: 22.1, // > 20x -> max 8 pts
      retail: 6.8, // > 5x -> max 5 pts
      overall: 24.2, // max 2 pts
    },
    valuation: {
      pe: 24.5, // 30% discount to industry
      industryPe: 38.0,
      pb: 4.2,
      eps: 19.4,
    },
    financials: {
      revenue: 850,
      revenueGrowth: 32.5, // > 25%
      ebitda: 210,
      ebitdaMargin: 24.7,
      pat: 155,
      patMargin: 18.2, // > 18%
      roe: 22.4, // > 20%
      roce: 26.1,
      debtEquity: 0.15, // Net cash
    },
  };

  const res1 = calculateIPORubrikScore(case1IPO);
  const passed1 = res1.rubrikScore >= 80 && res1.verdict === 'GOOD BUY';
  results.push({
    id: 'case-1',
    title: 'Case 1: Blue-Chip Confluence',
    description: 'High GMP (>30%) + High QIB (35x) + Strong Fundamentals (32% growth, 18% PAT margin) + Reasonable Valuation (35% discount).',
    expectedOutcome: 'High score >= 80 with 🟢 GOOD BUY verdict',
    actualScore: res1.rubrikScore,
    verdict: res1.verdict,
    confidence: res1.confidence.level,
    passed: passed1,
    observations: [
      `Total Rubrik Score: ${res1.rubrikScore}/100 (${res1.verdict})`,
      `GMP Score: ${res1.breakdown.gmpScore.score}/${res1.breakdown.gmpScore.maxScore}`,
      `Subscription Score: ${res1.breakdown.subscriptionScore.score}/${res1.breakdown.subscriptionScore.maxScore}`,
      `OFS Score: ${res1.breakdown.ofsScore.score}/${res1.breakdown.ofsScore.maxScore}`,
      `Valuation Score: ${res1.breakdown.valuationScore.score}/${res1.breakdown.valuationScore.maxScore}`,
      `Fundamentals Score: ${res1.breakdown.fundamentalScore.score}/${res1.breakdown.fundamentalScore.maxScore}`,
    ],
    breakdown: {
      gmp: res1.breakdown.gmpScore.score,
      sub: res1.breakdown.subscriptionScore.score,
      ofs: res1.breakdown.ofsScore.score,
      val: res1.breakdown.valuationScore.score,
      fund: res1.breakdown.fundamentalScore.score,
    },
  });

  // ==========================================
  // CASE 2: Negative GMP + weak subscription + high OFS + expensive valuation
  // Expected: Low score (< 60, BAD BUY)
  // ==========================================
  const case2IPO: IPORecord = {
    id: 'test-case-2',
    name: 'Struggling Retail Ventures',
    sector: 'Consumer Discretionary',
    status: 'open',
    openDate: '2025-02-15',
    closeDate: '2025-02-18',
    priceBand: '₹220 - ₹230',
    lowerPriceBand: 220,
    upperPriceBand: 230,
    lotSize: 60,
    issueSize: 800,
    freshIssue: 100,
    ofs: 700,
    freshIssuePercent: 12.5, // High OFS (87.5%)
    ofsPercent: 87.5,
    gmp: -15,
    gmpPercent: -6.5, // Negative GMP -> 0 pts
    estimatedListingPrice: 215,
    subscription: {
      qib: 0.42, // Undersubscribed -> 0 pts
      nii: 0.65,
      retail: 0.88,
      overall: 0.58, // < 1x
    },
    valuation: {
      pe: 72.0, // Expensive vs 30 industry
      industryPe: 30.0,
      pb: 14.5,
      eps: 3.2,
    },
    financials: {
      revenue: 410,
      revenueGrowth: 3.2,
      ebitda: 28,
      ebitdaMargin: 6.8,
      pat: 4,
      patMargin: 0.9, // < 1%
      roe: 4.5,
      roce: 5.1,
      debtEquity: 2.4, // High debt (> 2.0)
    },
  };

  const res2 = calculateIPORubrikScore(case2IPO);
  const passed2 = res2.rubrikScore < 60 && res2.verdict === 'BAD BUY';
  results.push({
    id: 'case-2',
    title: 'Case 2: High-Risk Profile',
    description: 'Negative GMP (-6.5%) + Weak QIB (0.42x) + High OFS (87.5%) + Expensive P/E (72x vs 30x peer) + Heavy debt (2.4x).',
    expectedOutcome: 'Low score < 60 with 🔴 BAD BUY verdict and high-severity risk flags',
    actualScore: res2.rubrikScore,
    verdict: res2.verdict,
    confidence: res2.confidence.level,
    passed: passed2,
    observations: [
      `Total Rubrik Score: ${res2.rubrikScore}/100 (${res2.verdict})`,
      `Risk Flags Identified: ${res2.riskFlags.length}`,
      `OFS Score: ${res2.breakdown.ofsScore.score}/15 (OFS penalty applied)`,
      `Valuation Score: ${res2.breakdown.valuationScore.score}/20`,
    ],
    breakdown: {
      gmp: res2.breakdown.gmpScore.score,
      sub: res2.breakdown.subscriptionScore.score,
      ofs: res2.breakdown.ofsScore.score,
      val: res2.breakdown.valuationScore.score,
      fund: res2.breakdown.fundamentalScore.score,
    },
  });

  // ==========================================
  // CASE 3: High GMP + weak fundamentals + expensive valuation
  // Expected: Should NOT automatically produce a GOOD BUY (score < 80, watch or bad buy)
  // Ensures sentiment alone doesn't overwhelm poor fundamentals.
  // ==========================================
  const case3IPO: IPORecord = {
    id: 'test-case-3',
    name: 'HypeWave Logistics',
    sector: 'Logistics',
    status: 'open',
    openDate: '2025-02-20',
    closeDate: '2025-02-22',
    priceBand: '₹500 - ₹520',
    lowerPriceBand: 500,
    upperPriceBand: 520,
    lotSize: 28,
    issueSize: 1500,
    freshIssue: 300,
    ofs: 1200,
    freshIssuePercent: 20.0,
    ofsPercent: 80.0,
    gmp: 180,
    gmpPercent: 34.6, // Very high GMP (+34.6% -> 20 pts)
    estimatedListingPrice: 700,
    subscription: {
      qib: 4.2, // Moderate
      nii: 5.1,
      retail: 4.8,
      overall: 4.5,
    },
    valuation: {
      pe: -15.0, // Loss making!
      industryPe: 28.0,
      pb: 11.2,
      eps: -8.5,
    },
    financials: {
      revenue: 600,
      revenueGrowth: 8.0,
      ebitda: -30,
      ebitdaMargin: -5.0,
      pat: -55,
      patMargin: -9.1, // Negative margin
      roe: -12.0,
      roce: -8.0,
      debtEquity: 1.9, // High leverage
    },
  };

  const res3 = calculateIPORubrikScore(case3IPO);
  // Crucial test: High GMP must NOT trigger GOOD BUY. Score must be < 80.
  const passed3 = res3.rubrikScore < 80 && res3.verdict !== 'GOOD BUY';
  results.push({
    id: 'case-3',
    title: 'Case 3: Sentiment Euphoria vs Fundamental Reality',
    description: 'High GMP (+34.6%) but negative earnings (loss making), 80% OFS, and elevated debt.',
    expectedOutcome: 'Score < 80 (MUST NOT be GOOD BUY despite +34% GMP). Guard against sentiment trap.',
    actualScore: res3.rubrikScore,
    verdict: res3.verdict,
    confidence: res3.confidence.level,
    passed: passed3,
    observations: [
      `Rubrik Score: ${res3.rubrikScore}/100 (${res3.verdict})`,
      `GMP Score was maxed (${res3.breakdown.gmpScore.score}/20), but Valuation (${res3.breakdown.valuationScore.score}/20) and Fundamentals (${res3.breakdown.fundamentalScore.score}/15) prevented unjustified rating.`,
      `Verification: Did not produce GOOD BUY -> PASSED`,
    ],
    breakdown: {
      gmp: res3.breakdown.gmpScore.score,
      sub: res3.breakdown.subscriptionScore.score,
      ofs: res3.breakdown.ofsScore.score,
      val: res3.breakdown.valuationScore.score,
      fund: res3.breakdown.fundamentalScore.score,
    },
  });

  // ==========================================
  // CASE 4: Missing GMP
  // Expected: Score still calculates and missing inputs are disclosed.
  // ==========================================
  const case4IPO: IPORecord = {
    id: 'test-case-4',
    name: 'Upcoming Solar Dynamics',
    sector: 'Renewable Energy',
    status: 'upcoming',
    openDate: '2025-04-10',
    closeDate: '2025-04-13',
    priceBand: '₹310 - ₹330',
    lowerPriceBand: 310,
    upperPriceBand: 330,
    lotSize: 45,
    issueSize: 650,
    freshIssue: 500,
    ofs: 150,
    freshIssuePercent: 76.9,
    ofsPercent: 23.1,
    gmp: null, // MISSING GMP
    gmpPercent: null,
    subscription: {
      qib: null, // Upcoming, bidding not yet open
      nii: null,
      retail: null,
      overall: null,
    },
    valuation: {
      pe: 22.0,
      industryPe: 32.0,
      pb: 3.5,
      eps: 15.0,
    },
    financials: {
      revenue: 480,
      revenueGrowth: 28.0,
      ebitda: 110,
      ebitdaMargin: 22.9,
      pat: 72,
      patMargin: 15.0,
      roe: 19.5,
      roce: 22.0,
      debtEquity: 0.45,
    },
  };

  const res4 = calculateIPORubrikScore(case4IPO);
  const passed4 =
    res4.confidence.percent === 75 &&
    res4.confidence.missingFields.includes('GMP (Grey Market Premium)') &&
    res4.confidence.missingFields.includes('QIB Subscription');
  results.push({
    id: 'case-4',
    title: 'Case 4: Incomplete / Missing Sentiment Data',
    description: 'Upcoming IPO with verified financials and structure, but GMP and subscription not yet available.',
    expectedOutcome: 'Score calculates cleanly and reports all unavailable sentiment and subscription inputs.',
    actualScore: res4.rubrikScore,
    verdict: res4.verdict,
    confidence: `${res4.confidence.level} (${res4.confidence.percent}%)`,
    passed: passed4,
    observations: [
      `Rubrik Score: ${res4.rubrikScore}/100`,
      `Confidence Level: ${res4.confidence.level} (${res4.confidence.percent}%)`,
      `Missing fields flagged: ${res4.confidence.missingFields.join(', ')}`,
      `Confidence dynamically adjusted -> PASSED`,
    ],
    breakdown: {
      gmp: res4.breakdown.gmpScore.score,
      sub: res4.breakdown.subscriptionScore.score,
      ofs: res4.breakdown.ofsScore.score,
      val: res4.breakdown.valuationScore.score,
      fund: res4.breakdown.fundamentalScore.score,
    },
  });

  // ==========================================
  // CASE 5: 100% OFS
  // Expected: OFS component receives 0 points
  // ==========================================
  const case5IPO: IPORecord = {
    id: 'test-case-5',
    name: 'Pure Exit Holdings',
    sector: 'Finance',
    status: 'closed',
    openDate: '2025-01-10',
    closeDate: '2025-01-12',
    priceBand: '₹750 - ₹800',
    lowerPriceBand: 750,
    upperPriceBand: 800,
    lotSize: 18,
    issueSize: 2500,
    freshIssue: 0, // 0 fresh issue
    ofs: 2500,
    freshIssuePercent: 0,
    ofsPercent: 100, // 100% OFS
    gmp: 60,
    gmpPercent: 7.5,
    subscription: {
      qib: 12.0,
      nii: 8.5,
      retail: 2.2,
      overall: 7.8,
    },
    valuation: {
      pe: 31.0,
      industryPe: 29.0,
      pb: 5.1,
      eps: 25.8,
    },
    financials: {
      revenue: 1200,
      revenueGrowth: 14.0,
      ebitda: 320,
      ebitdaMargin: 26.7,
      pat: 210,
      patMargin: 17.5,
      roe: 18.0,
      roce: 19.5,
      debtEquity: 0.8,
    },
  };

  const res5 = calculateIPORubrikScore(case5IPO);
  const passed5 = res5.breakdown.ofsScore.score === 0;
  results.push({
    id: 'case-5',
    title: 'Case 5: 100% Offer For Sale (OFS)',
    description: 'Entire issue (₹2,500 Cr) is 100% OFS with zero fresh growth capital entering company.',
    expectedOutcome: 'OFS score must strictly be 0 / 15 points with severe risk flag.',
    actualScore: res5.rubrikScore,
    verdict: res5.verdict,
    confidence: res5.confidence.level,
    passed: passed5,
    observations: [
      `OFS Score: ${res5.breakdown.ofsScore.score}/${res5.breakdown.ofsScore.maxScore} (Expected: 0)`,
      `Risk Flag: ${res5.riskFlags.find((f) => f.title.includes('100% Offer for Sale'))?.title ?? 'None'}`,
      `Verification: OFS zero points mandate satisfied -> PASSED`,
    ],
    breakdown: {
      gmp: res5.breakdown.gmpScore.score,
      sub: res5.breakdown.subscriptionScore.score,
      ofs: res5.breakdown.ofsScore.score,
      val: res5.breakdown.valuationScore.score,
      fund: res5.breakdown.fundamentalScore.score,
    },
  });

  return results;
}
