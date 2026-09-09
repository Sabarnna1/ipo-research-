# IPO Research & Decision Dashboard

A full-stack local web application and research terminal designed for researching Indian Initial Public Offerings (IPOs) and generating transparent, rule-based **100-point IPO Rubrik Scores** with clear actionable verdicts:

- 🟢 **GOOD BUY** (Score: 80–100)
- 🟡 **NEUTRAL / WATCH** (Score: 60–79)
- 🔴 **BAD BUY** (Score: 0–59)

> **Important Disclosure:** The Rubrik Score is a transparent, rule-based research and decision-support framework built on observable characteristics. It does NOT constitute guaranteed financial advice, price targets, or guaranteed listing returns.

---

## Architecture

The project adheres strictly to separation of concerns:

```
├── /src
│   ├── /components         # Modular React UI components (Terminal, Charts, Metrics, Risk Flags)
│   ├── /data               # Data Service layer & IPO Ji master dataset
│   │   ├── ipoDataset.ts   # Curated Indian IPO records (structure, GMP, subscription, financials)
│   │   └── ipoJiService.ts # Pluggable data layer abstraction
│   ├── /scoring            # Independent, pure rule-based scoring engine
│   │   ├── scoringEngine.ts# 100-point Rubrik algorithm & explainability generator
│   │   └── scoringTestSuite.ts # Test suite covering the 5 benchmark test cases
│   └── /types              # TypeScript interfaces for IPOs, scores, and risks
├── server.ts               # Express REST API backend with Vite development middleware
├── /data/ipo-research.db   # Automatically initialized local SQLite database (gitignored)
└── package.json            # Node.js dependencies and build scripts
```

---

## 100-Point IPO Rubrik Framework

| Component | Max Points | Core Factors Evaluated |
|---|---|---|
| **A. GMP / Market Sentiment** | **20 pts** | Grey Market Premium percentage over upper band. (Sentiment indicator only; not intrinsic value). |
| **B. Subscription Strength** | **30 pts** | Institutional QIB demand (15 pts), NII/HNI (8 pts), Retail (5 pts), Overall (2 pts). |
| **C. OFS vs Fresh Issue** | **15 pts** | Fresh capital entering company balance sheet vs secondary shareholder exit (OFS). 100% OFS receives 0 pts. |
| **D. Valuation / Pricing** | **20 pts** | IPO P/E vs Industry Benchmark peer P/E, P/B multiple, and EPS growth quality. Insufficient data handled safely. |
| **E. Company Fundamentals** | **15 pts** | Revenue growth rate, EBITDA & PAT margin resilience, Return ratios (ROE/ROCE), and Debt/Equity leverage. |

### Confidence & Completeness Scoring
Every IPO features a **Data Completeness %** (out of 12 tracked variables) and an explicit **Confidence Level** (`High`, `Medium`, `Low`). If vital data (like GMP or P/E) is missing, the system reduces confidence and displays the missing variables rather than fabricating numbers.

---

## Dynamic Live Data Ingestion Engine (NSE India & Market GMP)

The dashboard includes a background synchronization engine (`/src/data/liveFeedService.ts`) that transforms the application from static seed data into a real-time market research terminal:

1. **Official Exchange Feed (NSE India)**:
   - Queries `https://www.nseindia.com/api/all-upcoming-issues?category=ipo` and `/api/ipo-current-issue`
   - Dynamically ingests all active, forthcoming, and recently closed IPOs directly from the National Stock Exchange of India
   - Automatically populates company name, symbol, price band, issue size, bidding dates, and live order-book subscription multiples (QIB, NII, Retail, and Overall times)

2. **Market Grey Market Premium (GMP) Feed**:
   - Gathers real-time unofficial market premium quotations (in ₹ and estimated listing gain %)
   - Continuously cross-references issues by name and ticker symbol
   - Calculates estimated listing price: `Upper Band + GMP`

3. **Zero-Config Localhost Operation**:
   - When running on your local machine (`http://localhost:3000`), your local server directly queries these endpoints with custom headers without cloud proxy blocks or API billing requirements.
   - Built-in background auto-sync updates the feed at configurable intervals (every 5m, 10m, or 30m) or via the manual **"Sync Live Data"** button in the header.

---

## Local Installation & Running on Windows (ZIP Download)

You can download this entire application as a self-contained ZIP file and run it directly on your Windows PC:

### Quick Start:
1. **Download ZIP**: In the Google AI Studio menu (top-right Settings / Export), click **Download ZIP** or export repository.
2. **Extract**: Unzip the downloaded file to any folder on your machine (e.g. `C:\Users\YourName\Projects\ipo-dashboard`).
3. **Open Terminal**: Open Command Prompt, PowerShell, or Windows Terminal in that directory:
   ```cmd
   cd C:\Users\YourName\Projects\ipo-dashboard
   ```
4. **Configure local runtime** (optional, defaults are safe for local use):
   ```cmd
   copy .env.example .env
   ```
   `LIVE_SYNC_ON_START=false` keeps startup fully offline and uses the seeded local dataset.
5. **Install Dependencies** (Node.js 22.13+):
   ```cmd
   npm install
   ```
6. **Launch Terminal**:
   ```cmd
   npm run dev
   ```
6. **Access Dashboard**:
   Open **[http://localhost:3000](http://localhost:3000)** in any web browser.

The backend Express server will initialize, mount the Vite frontend, and automatically trigger the initial live synchronization of real-time Indian IPOs from NSE and GMP feeds!

### Local Database

The application uses a local SQLite database at `data/ipo-research.db` by default. It is created automatically at startup and seeded once from the project's existing curated dataset. No manual migrations or database server are required. Imported IPOs and simulator saves persist across restarts; `POST /api/data/reset` explicitly restores the original seed dataset.

---

## REST API Endpoints

- `GET /health` or `GET /api/health`: Application and SQLite connectivity check
- `GET /api/ipos`: List all IPOs (with filtering, searching, and Rubrik sorting)
- `GET /api/ipos/:id`: Single IPO structural profile
- `GET /api/ipos/:id/subscription`: Category subscription numbers and day-by-day bidding progression
- `GET /api/ipos/:id/financials`: Three-year financial statements, revenue, EBITDA, PAT, and leverage
- `GET /api/ipos/:id/score`: Detailed Rubrik Score breakdown with points and component explanations
- `GET /api/ipos/:id/risks`: Automated rule-based risk flags (e.g. 100% OFS, high leverage, discount GMP)
- `GET /api/ipos/:id/analysis`: Consolidated research package (Why it scores well, Key risks, Sensitivity)
- `GET /api/live/status`: Current health, active status, last sync timestamp, and live count of market feeds
- `POST /api/live/sync`: Immediately triggers real-time scrape & normalization from NSE India and GMP boards
- `POST /api/live/auto-sync`: Adjust periodic background sync frequency (e.g. `{ "minutes": 10 }`)
- `GET /api/scoring/config`: Configurable scoring weights and threshold ranges
- `GET /api/scoring/tests`: Live execution of all 5 validation test cases
- `POST /api/data/import`: Ingest custom JSON datasets into the memory store
- `GET /api/data/export`: Export current active IPO records as JSON
