import 'dotenv/config';
import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { ipoJiService } from './src/data/ipoJiService.ts';
import { liveFeedService } from './src/data/liveFeedService.ts';
import { calculateIPORubrikScore, DEFAULT_SCORING_CONFIG } from './src/scoring/scoringEngine.ts';
import { runScoringEngineTests } from './src/scoring/scoringTestSuite.ts';
import { IPORecord, ScoringConfig } from './src/types/ipo.ts';
import { getDatabaseHealth, loadIPORecords, replaceIPORecords, saveIPORecord } from './src/data/localDatabase.ts';

ipoJiService.enablePersistence(
  { save: saveIPORecord, replace: replaceIPORecords },
  loadIPORecords(),
);

let activeScoringConfig: ScoringConfig = { ...DEFAULT_SCORING_CONFIG };

async function startServer() {
  const app = express();
  const requestedPort = Number(process.env.PORT || 3000);
  const PORT = Number.isInteger(requestedPort) && requestedPort > 0 ? requestedPort : 3000;

  app.use(express.json({ limit: '10mb' }));

  // ==========================================
  // REST API ENDPOINTS
  // ==========================================

  // Health Check
  const healthHandler = (req: express.Request, res: express.Response) => {
    res.json({
      status: 'ok',
      service: 'IPO Research & Decision Dashboard API',
      provider: ipoJiService.getActiveProviderName(),
      timestamp: new Date().toISOString(),
      database: getDatabaseHealth(),
    });
  };
  app.get('/health', healthHandler);
  app.get('/api/health', healthHandler);

  // GET /api/ipos - List IPOs with optional filtering & sorting
  app.get('/api/ipos', (req, res) => {
    try {
      const {
        status,
        sector,
        minScore,
        maxScore,
        search,
        sortBy,
        sortOrder,
      } = req.query;

      const filter = {
        status: status ? String(status) : undefined,
        sector: sector ? String(sector) : undefined,
        minScore: minScore !== undefined ? Number(minScore) : undefined,
        maxScore: maxScore !== undefined ? Number(maxScore) : undefined,
        search: search ? String(search) : undefined,
        sortBy: sortBy as any,
        sortOrder: (sortOrder as 'asc' | 'desc') || 'desc',
      };

      const ipos = ipoJiService.getAll(filter, activeScoringConfig);

      // Return IPOs enriched with computed Rubrik summary
      const enriched = ipos.map((ipo) => {
        const analysis = calculateIPORubrikScore(ipo, activeScoringConfig);
        return {
          ...ipo,
          rubrikScore: analysis.rubrikScore,
          verdict: analysis.verdict,
          verdictColor: analysis.verdictColor,
          confidence: analysis.confidence,
          riskFlagsCount: analysis.riskFlags.length,
          dataCompletenessPct: analysis.dataCompleteness.percentage,
        };
      });

      res.json({
        total: enriched.length,
        sectors: ipoJiService.getSectors(),
        data: enriched,
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Failed to fetch IPOs' });
    }
  });

  // GET /api/ipos/:id - Single IPO details
  app.get('/api/ipos/:id', (req, res) => {
    const ipo = ipoJiService.getById(req.params.id);
    if (!ipo) {
      return res.status(404).json({ error: `IPO with id '${req.params.id}' not found` });
    }
    const analysis = calculateIPORubrikScore(ipo, activeScoringConfig);
    res.json({
      ...ipo,
      rubrikScore: analysis.rubrikScore,
      verdict: analysis.verdict,
      verdictColor: analysis.verdictColor,
    });
  });

  // GET /api/ipos/:id/subscription - Subscription breakdown & day-wise history
  app.get('/api/ipos/:id/subscription', (req, res) => {
    const sub = ipoJiService.getSubscription(req.params.id);
    if (!sub) {
      return res.status(404).json({ error: `Subscription data for IPO '${req.params.id}' not found` });
    }
    res.json(sub);
  });

  // GET /api/ipos/:id/financials - Financial disclosures and metrics
  app.get('/api/ipos/:id/financials', (req, res) => {
    const fin = ipoJiService.getFinancials(req.params.id);
    if (!fin) {
      return res.status(404).json({ error: `Financial data for IPO '${req.params.id}' not found` });
    }
    res.json(fin);
  });

  // GET /api/ipos/:id/score - Calculated 100-pt Rubrik Score & Explainability breakdown
  app.get('/api/ipos/:id/score', (req, res) => {
    const score = ipoJiService.getScore(req.params.id, activeScoringConfig);
    if (!score) {
      return res.status(404).json({ error: `Score analysis for IPO '${req.params.id}' not found` });
    }
    res.json(score);
  });

  // GET /api/ipos/:id/risks - Automated risk flags
  app.get('/api/ipos/:id/risks', (req, res) => {
    const risks = ipoJiService.getRisks(req.params.id);
    if (!risks) {
      return res.status(404).json({ error: `Risk flags for IPO '${req.params.id}' not found` });
    }
    res.json(risks);
  });

  // GET /api/ipos/:id/analysis - Consolidated research dossier
  app.get('/api/ipos/:id/analysis', (req, res) => {
    const analysis = ipoJiService.getAnalysis(req.params.id, activeScoringConfig);
    if (!analysis) {
      return res.status(404).json({ error: `Research dossier for IPO '${req.params.id}' not found` });
    }
    res.json(analysis);
  });

  // GET /api/scoring/config - Retrieve active scoring rules
  app.get('/api/scoring/config', (req, res) => {
    res.json(activeScoringConfig);
  });

  // PUT /api/scoring/config - Update configurable scoring rules & weights
  app.put('/api/scoring/config', (req, res) => {
    try {
      const updated = req.body;
      activeScoringConfig = {
        thresholds: {
          ...activeScoringConfig.thresholds,
          ...(updated.thresholds || {}),
        },
        weights: {
          ...activeScoringConfig.weights,
          ...(updated.weights || {}),
        },
        subscriptionWeights: {
          ...activeScoringConfig.subscriptionWeights,
          ...(updated.subscriptionWeights || {}),
        },
      };
      res.json({ message: 'Scoring configuration updated successfully', config: activeScoringConfig });
    } catch (err: any) {
      res.status(400).json({ error: 'Invalid configuration payload' });
    }
  });

  // POST /api/scoring/reset-config - Reset config to defaults
  app.post('/api/scoring/reset-config', (req, res) => {
    activeScoringConfig = { ...DEFAULT_SCORING_CONFIG };
    res.json({ message: 'Scoring configuration reset to default', config: activeScoringConfig });
  });

  // GET /api/scoring/tests - Run the 5 verification test cases
  app.get('/api/scoring/tests', (req, res) => {
    const testResults = runScoringEngineTests();
    const allPassed = testResults.every((t) => t.passed);
    res.json({
      timestamp: new Date().toISOString(),
      allPassed,
      total: testResults.length,
      passedCount: testResults.filter((t) => t.passed).length,
      tests: testResults,
    });
  });

  // POST /api/data/import - Ingest custom JSON/CSV dataset
  app.post('/api/data/import', (req, res) => {
    try {
      const records = req.body.records as IPORecord[];
      if (!Array.isArray(records) || records.length === 0) {
        return res.status(400).json({ error: 'Expected records array in request body' });
      }
      const result = ipoJiService.importDataset(records);
      res.json({ message: `Successfully imported ${result.count} IPO records`, result });
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Import failed' });
    }
  });

  // GET /api/data/export - Export dataset
  app.get('/api/data/export', (req, res) => {
    const records = ipoJiService.exportDataset();
    res.setHeader('Content-Disposition', 'attachment; filename="ipo_ji_dataset.json"');
    res.setHeader('Content-Type', 'application/json');
    res.json(records);
  });

  // POST /api/data/reset - Reset to default dataset
  app.post('/api/data/reset', (req, res) => {
    ipoJiService.resetToDefaults();
    res.json({ message: 'Dataset reset to default master IPO data' });
  });

  // POST /api/ipos - Add or update a custom IPO record (e.g. for scenario simulation)
  app.post('/api/ipos', (req, res) => {
    try {
      const ipo = req.body as IPORecord;
      if (!ipo.id || !ipo.name) {
        return res.status(400).json({ error: 'IPO id and name are required' });
      }
      ipoJiService.upsert(ipo);
      const analysis = calculateIPORubrikScore(ipo, activeScoringConfig);
      res.json({ message: 'IPO saved successfully', ipo, analysis });
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Failed to save IPO' });
    }
  });

  // ==========================================
  // DYNAMIC LIVE FEED API ENDPOINTS
  // ==========================================

  // GET /api/live/status - Current status of live data feeds (NSE & GMP)
  app.get('/api/live/status', (req, res) => {
    res.json(liveFeedService.getStatus());
  });

  // POST /api/live/sync - Trigger real-time market data sync now
  app.post('/api/live/sync', async (req, res) => {
    try {
      const result = await liveFeedService.syncNow();
      res.json({
        message: `Successfully synchronized ${result.count} dynamic IPOs from live exchanges & GMP feeds`,
        ...result,
        status: liveFeedService.getStatus(),
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Live synchronization failed' });
    }
  });

  // POST /api/live/auto-sync - Adjust periodic sync interval
  app.post('/api/live/auto-sync', (req, res) => {
    const minutes = Number(req.body.minutes ?? 10);
    liveFeedService.setAutoSyncInterval(minutes);
    res.json({ message: `Auto-sync interval set to ${minutes} minutes`, status: liveFeedService.getStatus() });
  });

  // ==========================================
  // VITE MIDDLEWARE SETUP
  // ==========================================
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`IPO Research Terminal server running on port ${PORT}`);
    // Live ingestion is optional; the persisted local dataset is always ready.
    if (process.env.LIVE_SYNC_ON_START !== 'false') {
      liveFeedService.init().catch((err) => {
        console.warn('Initial live feed sync skipped or deferred:', err.message);
      });
    }
  });
}

startServer();
