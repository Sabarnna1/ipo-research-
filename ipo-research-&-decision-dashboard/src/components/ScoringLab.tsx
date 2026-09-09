import React, { useState, useEffect } from 'react';
import { ScoringConfig } from '../types/ipo.ts';
import { runScoringEngineTests, TestCaseResult } from '../scoring/scoringTestSuite.ts';
import { DEFAULT_SCORING_CONFIG } from '../scoring/scoringEngine.ts';
import { 
  FlaskConical, 
  CheckCircle2, 
  XCircle, 
  Settings2, 
  RotateCcw, 
  Save, 
  Info,
  ShieldCheck,
  Scale
} from 'lucide-react';

interface ScoringLabProps {
  onConfigChange?: (config: ScoringConfig) => void;
}

export const ScoringLab: React.FC<ScoringLabProps> = ({ onConfigChange }) => {
  const [testResults, setTestResults] = useState<TestCaseResult[]>([]);
  const [config, setConfig] = useState<ScoringConfig>({ ...DEFAULT_SCORING_CONFIG });
  const [isRunningTests, setIsRunningTests] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  useEffect(() => {
    runTests();
  }, []);

  const runTests = () => {
    setIsRunningTests(true);
    setTimeout(() => {
      const results = runScoringEngineTests();
      setTestResults(results);
      setIsRunningTests(false);
    }, 150);
  };

  const handleResetConfig = () => {
    const defaultConfig = { ...DEFAULT_SCORING_CONFIG };
    setConfig(defaultConfig);
    if (onConfigChange) onConfigChange(defaultConfig);
    setSaveMessage('Restored standard 100-point Rubrik defaults');
    setTimeout(() => setSaveMessage(null), 3000);
  };

  const allPassed = testResults.length > 0 && testResults.every((t) => t.passed);

  return (
    <div className="space-y-6 pb-12">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-white tracking-tight">Scoring Engine Lab & Test Suite</h2>
            <span className="text-xs bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded font-semibold">
              Section 19 Verification
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Deterministic verification of scoring edge cases and dynamic threshold configuration.
          </p>
        </div>

        <button
          id="rerun-tests-btn"
          onClick={runTests}
          disabled={isRunningTests}
          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition flex items-center gap-2 shadow-sm disabled:opacity-50"
        >
          <FlaskConical className="w-3.5 h-3.5" />
          <span>{isRunningTests ? 'Executing Test Harness...' : 'Re-Run Verification Suite'}</span>
        </button>
      </div>

      {/* Test Suite Summary Banner */}
      <div className={`p-4 rounded-2xl border flex items-center justify-between ${
        allPassed
          ? 'bg-emerald-950/30 border-emerald-500/40 text-emerald-200'
          : 'bg-rose-950/30 border-rose-500/40 text-rose-200'
      }`}>
        <div className="flex items-center gap-3">
          {allPassed ? (
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
              <CheckCircle2 className="w-6 h-6" />
            </div>
          ) : (
            <div className="w-10 h-10 rounded-xl bg-rose-500/20 border border-rose-500/40 flex items-center justify-center text-rose-400">
              <XCircle className="w-6 h-6" />
            </div>
          )}
          <div>
            <h4 className="text-sm font-bold text-white">
              {allPassed ? 'All 5 Mandatory Test Cases Verified Successfully' : 'Test Suite Failure Detected'}
            </h4>
            <p className="text-xs text-slate-300">
              Validated against Section 19 test mandates: Sentiment vs Fundamentals separation, 100% OFS penalty, and missing data degradation.
            </p>
          </div>
        </div>

        <div className="text-right font-mono text-xs">
          <span className="text-emerald-400 font-bold">{testResults.filter((t) => t.passed).length}</span> / {testResults.length} Passed
        </div>
      </div>

      {/* 5 Test Case Cards */}
      <div className="space-y-3">
        <h3 className="text-sm font-bold text-white tracking-tight">Mandated Test Case Results</h3>
        
        <div className="grid grid-cols-1 gap-3">
          {testResults.map((tc) => (
            <div
              key={tc.id}
              className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 shadow-sm"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-800">
                <div className="flex items-center gap-2">
                  {tc.passed ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  ) : (
                    <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                  )}
                  <span className="text-xs font-bold text-white">{tc.title}</span>
                </div>

                <div className="flex items-center gap-2 text-xs">
                  <span className="text-slate-400 font-medium">Rubrik Score:</span>
                  <span className="font-extrabold text-white">{tc.actualScore}/100</span>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                    tc.verdict === 'GOOD BUY'
                      ? 'bg-emerald-500/20 text-emerald-400'
                      : tc.verdict === 'NEUTRAL / WATCH'
                      ? 'bg-amber-400/20 text-amber-300'
                      : 'bg-rose-500/20 text-rose-400'
                  }`}>
                    {tc.verdict}
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono">Conf: {tc.confidence}</span>
                </div>
              </div>

              <p className="text-xs text-slate-300 mt-2">{tc.description}</p>
              
              <div className="mt-2 bg-slate-950/70 p-2.5 rounded-lg border border-slate-800 text-[11px] space-y-1">
                <div className="text-emerald-400 font-semibold">Requirement Check: {tc.expectedOutcome}</div>
                <div className="text-slate-400">
                  Breakdown: GMP {tc.breakdown.gmp} | Sub {tc.breakdown.sub} | OFS {tc.breakdown.ofs} | Val {tc.breakdown.val} | Fund {tc.breakdown.fund}
                </div>
                {tc.observations.map((obs, idx) => (
                  <div key={idx} className="text-slate-300 font-mono text-[10px]">
                    → {obs}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Threshold & Weight Configuration Panel */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl">
        <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <Settings2 className="w-5 h-5 text-emerald-400" />
            <div>
              <h3 className="text-sm font-bold text-white tracking-tight">Configurable Scoring Thresholds</h3>
              <p className="text-xs text-slate-400">
                Rule thresholds are managed in central configuration (not hardcoded into UI components).
              </p>
            </div>
          </div>

          <button
            onClick={handleResetConfig}
            className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-semibold transition flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Defaults</span>
          </button>
        </div>

        {saveMessage && (
          <div className="mb-4 p-2.5 rounded-lg bg-emerald-950/40 border border-emerald-500/30 text-emerald-300 text-xs">
            {saveMessage}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
          
          {/* Classification Thresholds */}
          <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800 space-y-3">
            <span className="font-bold text-slate-200 block">Classification Verdict Cutoffs</span>
            
            <div>
              <div className="flex justify-between text-slate-300 mb-1">
                <span>🟢 Good Buy Minimum Score:</span>
                <span className="font-bold text-emerald-400">{config.thresholds.goodBuyMin} / 100</span>
              </div>
              <input
                type="range"
                min="70"
                max="90"
                value={config.thresholds.goodBuyMin}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    thresholds: { ...config.thresholds, goodBuyMin: Number(e.target.value) },
                  })
                }
                className="w-full accent-emerald-500"
              />
            </div>

            <div>
              <div className="flex justify-between text-slate-300 mb-1">
                <span>🟡 Neutral / Watch Minimum Score:</span>
                <span className="font-bold text-amber-400">{config.thresholds.neutralMin} / 100</span>
              </div>
              <input
                type="range"
                min="45"
                max="70"
                value={config.thresholds.neutralMin}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    thresholds: { ...config.thresholds, neutralMin: Number(e.target.value) },
                  })
                }
                className="w-full accent-amber-500"
              />
            </div>
            <p className="text-[10px] text-slate-500">
              Any score below {config.thresholds.neutralMin} is automatically classified as 🔴 BAD BUY.
            </p>
          </div>

          {/* Component Weight Allocation */}
          <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800 space-y-2">
            <span className="font-bold text-slate-200 block">Pillar Points Allocation (Total 100)</span>
            
            <div className="flex justify-between text-slate-300 py-1 border-b border-slate-800/60">
              <span>A. GMP / Market Sentiment:</span>
              <span className="font-bold text-emerald-400">{config.weights.gmpMax} Points</span>
            </div>

            <div className="flex justify-between text-slate-300 py-1 border-b border-slate-800/60">
              <span>B. Subscription Strength:</span>
              <span className="font-bold text-sky-400">
                {config.weights.subscriptionMax} Points (QIB: {config.subscriptionWeights.qibMax}, NII: {config.subscriptionWeights.niiMax}, Ret: {config.subscriptionWeights.retailMax})
              </span>
            </div>

            <div className="flex justify-between text-slate-300 py-1 border-b border-slate-800/60">
              <span>C. OFS vs Fresh Issue:</span>
              <span className="font-bold text-amber-400">{config.weights.ofsMax} Points</span>
            </div>

            <div className="flex justify-between text-slate-300 py-1 border-b border-slate-800/60">
              <span>D. Price Band / Valuation:</span>
              <span className="font-bold text-purple-400">{config.weights.valuationMax} Points</span>
            </div>

            <div className="flex justify-between text-slate-300 py-1">
              <span>E. Fundamentals:</span>
              <span className="font-bold text-teal-400">{config.weights.fundamentalMax} Points</span>
            </div>
          </div>

        </div>
      </div>

    </div>
  );
};
