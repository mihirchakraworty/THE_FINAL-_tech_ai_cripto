# CryptoTrace AI — Module 6 Backend (Investigator / Admin Panel)

This directory contains the Python FastAPI backend for Module 6 of CryptoTrace AI. It provides persistent SQLite storage, forensic case management, evidence admissibility verification, simulated exchange freeze dispatch, and forensic audit logging.

---

## Architecture Overview

```
backend/
├── app/
│   ├── __init__.py
│   ├── main.py          # FastAPI application entry point, CORS, and lifespans
│   ├── database.py      # SQLite connection, session management, and idempotent seeding
│   ├── models.py        # SQLAlchemy ORM models (Case, Wallet, Evidence, etc.)
│   ├── schemas.py       # Pydantic schemas for request validation & response serialization
│   ├── seed_data.py     # Initial demo dataset (6 simulated cryptocurrency crime cases)
│   ├── routers/         # API endpoints grouped by domain
│   │   ├── health.py    # Health check and DB ping
│   │   ├── cases.py     # Case listing, search, filtering, detail, status updates, export
│   │   ├── evidence.py  # Evidence review and verdict evaluation
│   │   ├── freeze.py    # Simulated centralized exchange freeze notices
│   │   ├── audit.py     # Chronological forensic audit trail
│   │   └── stats.py     # High-level forensic dashboard metrics and demo reset
│   └── services/        # Business logic and database operations
│       ├── case_service.py
│       ├── evidence_service.py
│       ├── freeze_service.py
│       ├── audit_service.py
│       └── stats_service.py
├── requirements.txt     # Python dependency specifications
├── .env.example         # Environment variable template
└── README.md            # Backend instructions (this file)
```

---

## Quick Start (Windows PowerShell)

### 1. Prerequisites
- Python 3.10+ (Python 3.14 recommended)
- `pip` package manager

### 2. Create and Activate Virtual Environment
```powershell
cd "D:\minor pro\crypto-login\backend"
python -m venv venv
.\venv\Scripts\Activate.ps1
```

### 3. Install Dependencies
```powershell
pip install -r requirements.txt
```

### 4. Configure Environment
```powershell
Copy-Item .env.example .env
```

### 5. Run the Server
```powershell
uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

The API will be accessible at:
- **API Base URL**: `http://127.0.0.1:8000`
- **Swagger Documentation**: `http://127.0.0.1:8000/docs`
- **ReDoc Documentation**: `http://127.0.0.1:8000/redoc`
- **Health Check**: `http://127.0.0.1:8000/api/health`

---

## API Endpoints Reference

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Service health status and database connectivity |
| `GET` | `/api/cases` | Search, filter, and paginate investigation cases |
| `POST` | `/api/cases` | Register a new forensic investigation case |
| `GET` | `/api/cases/{case_id}` | Fetch complete case dossier (wallets, evidence, timeline) |
| `PATCH` | `/api/cases/{case_id}/status` | Update case status with mandatory notes |
| `GET` | `/api/cases/{case_id}/evidence` | List evidence items linked to a case |
| `PATCH` | `/api/evidence/{evidence_id}/verdict` | Record evidence decision (APPROVED/REJECTED) with mandatory justification |
| `GET` | `/api/cases/{case_id}/wallets` | List suspect wallets and CEX match records |
| `GET` | `/api/cases/{case_id}/exchange-matches` | List exchange deposit matches for a case |
| `POST` | `/api/freeze-requests` | Transmit simulated emergency asset freeze notice |
| `GET` | `/api/freeze-requests` | List simulated freeze notices |
| `GET` | `/api/audit-logs` | Retrieve chronological forensic audit trail |
| `GET` | `/api/stats` | Aggregated dashboard overview metrics |
| `GET` | `/api/cases/{case_id}/export` | Download case dossier as JSON |
| `POST` | `/api/demo/reset` | Restore SQLite database to clean baseline demo state |

---

## Automated Tests

Run backend tests using `pytest`:
```powershell
cd "D:\minor pro\crypto-login\backend"
.\venv\Scripts\pytest
```

---

## Security & Transparency Disclaimers

1. **Simulated Intelligence**: All blockchain traces, wallet addresses, exchange match records, and freeze actions are simulated dummy records created for academic and operational demonstration.
2. **No Real Exchange Contact**: The emergency freeze workflow produces local audit records only and does not submit real-world requests to Binance, OKX, Kraken, or any third party.
3. **Database Audit Ledger**: Audit log records are stored in SQLite and protected with internal application hashes for demonstration; they should not be conflated with mathematical blockchain immutability.

## College minor-project scope

This backend is a local FastAPI + SQLite demonstration API. It supports case registry workflows, dashboard statistics, evidence records, freeze-coordination simulation and audit history. It does not connect to a live blockchain, exchange account or asset-freezing service. Seeded wallet and exchange data is illustrative and should not be represented as verified real-world intelligence.

Start the API from this `backend` directory:

```powershell
py -m venv .venv
.\.venv\Scripts\Activate.ps1
py -m pip install -r requirements.txt
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Interactive API documentation: `http://127.0.0.1:8000/docs`.
