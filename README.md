# CryptoTrace AI — College Minor Project Edition

A unified blockchain-forensics investigation demo with a React/Vite frontend and a FastAPI + SQLite backend. The interface uses a premium **black, merlot and violet** visual system.

## Included modules

1. Login / entry screen (demo UI; not production authentication)
2. Fraud reporting workflow
3. Investigator dashboard with case statistics and case management
4. Wallet tracing with an interactive illustrative network graph
5. Risk analysis and evidence indicators
6. Investigator/admin workflows, evidence records, exchange-match review and audit history

## Technology

- Frontend: React 19, Vite, Lucide icons, custom responsive CSS
- Backend: Python, FastAPI, SQLAlchemy, SQLite, Pydantic
- Tests: Pytest + HTTPX

## Run on Windows

### 1) Frontend

Install Node.js 20.19+ (or 22.12+), then from the project root:

```powershell
npm install
npm run dev
```

Open the Vite URL printed in the terminal (normally `http://localhost:5173`).

### 2) Backend

Open a second terminal:

```powershell
cd backend
py -m venv .venv
.\.venv\Scripts\Activate.ps1
py -m pip install -r requirements.txt
Copy-Item .env.example .env
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

API documentation: `http://127.0.0.1:8000/docs`  
Health check: `http://127.0.0.1:8000/api/health`

### Linux / macOS backend commands

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

## Tests and production build

Frontend build:

```bash
npm run build
```

Backend tests (with the backend virtual environment active):

```bash
cd backend
pytest -q
```

## Important scope and limitations

- This is a **college minor-project demonstration**, not a production forensic or compliance product.
- Seeded cases, sample transaction paths, wallet relationships, risk indicators and exchange matches are illustrative demo records.
- The wallet graph is a sample visualization. No live blockchain node or explorer API is configured by default.
- Risk indicators are heuristic/demo outputs and must not be treated as proof of fraud or criminal conduct.
- Exchange matches and freeze coordination are workflow simulations; the software does not contact exchanges or freeze assets.
- The login screen is a demo interface and is not connected to production-grade authentication. Do not use real passwords or sensitive personal data.
- Evidence records are for demonstration. Deploying this for real investigations would require hardened authentication, authorization, encryption, retention controls and legal review.

## Project structure

```text
src/                 React screens, modules and styles
backend/app/         FastAPI app, routers, models, schemas and services
backend/tests/       Backend API tests
backend/cryptotrace.db  Local SQLite demo database (created/seeded by the app)
```

## CryptoTrace AI – Minor Project UI/UX update

The workspace now includes a dark **Black + Dark Maroon + Violet** interface with responsive sidebar navigation, page entrance transitions, animated dashboard chart bars, hover states, transaction table filtering, an illustrative wallet relationship graph, and a guided investigation assistant screen.

### Workspace pages

- Login / signup entry screen (existing form)
- Overview dashboard
- Wallet investigation (existing wallet tracing module)
- Transaction explorer (filterable sample transactions)
- AI risk analysis (existing risk analysis module)
- Network visualization (illustrative wallet relationship graph)
- Fraud reports (existing fraud reporting module)
- Evidence vault (evidence overview and case-manager link)
- AI assistant (guided educational demo)
- Profile & settings
- Investigator / admin case manager (existing module)

### Added demo API endpoints

The FastAPI backend exposes these additional routes under `/api/intelligence`:

- `GET /api/intelligence/summary`
- `GET /api/intelligence/transactions?q=...`
- `GET /api/intelligence/wallet/{address}`
- `POST /api/intelligence/assistant` with JSON body `{"question":"..."}`

These endpoints intentionally use illustrative seeded responses. They do not connect to live blockchain data, exchange APIs, or an actual AI inference service. Risk indicators are educational signals, not proof of wrongdoing.

### Run locally

Frontend (from the project root):

```bash
npm install
npm run dev
```

Backend (from `backend/`):

```bash
py -m venv .venv
.venv\\Scripts\\activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

API documentation is available at `http://127.0.0.1:8000/docs` after starting the backend.

## Compact professional UI update

The workspace now uses a consistent compact dark dashboard layout across the main modules:

- Black base (`#09090D`), dark maroon sidebar (`#1A1019`), violet primary (`#8B5CF6`), maroon secondary (`#702963`), and dark cards (`#19151F`).
- Shared narrow sidebar, compact top bar, consistent page headers, card padding, table density, and grid gaps.
- Responsive dashboard grids for wallet tracing, transaction explorer, risk analysis, fraud reporting, evidence vault, AI assistant, case management, and settings.
- Reduced-height wallet graph and tighter risk-analysis panels to use screen space efficiently.
- Subtle hover and page-entry transitions, with reduced-motion support.

The UI update does not convert sample blockchain information into live data. Demo records and illustrative intelligence remain labelled as demonstration content.
