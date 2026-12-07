"""
Automated test suite for CryptoTrace AI Module 6 FastAPI backend.
Tests health checks, case queries, filtering, pagination, status updates,
evidence verdicts, simulated exchange freezes, audit logging, export, and persistence.
"""

import os
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

# Use a test database to isolate tests
TEST_DB_URL = "sqlite:///./test_cryptotrace.db"
os.environ["DATABASE_URL"] = TEST_DB_URL

from app.database import Base, get_db, seed_demo_data
from app.main import app
from app.models import Case

test_engine = create_engine(TEST_DB_URL, connect_args={"check_same_thread": False})
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=test_engine)


def override_get_db():
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()


app.dependency_overrides[get_db] = override_get_db


@pytest.fixture(scope="module", autouse=True)
def setup_test_database():
    """Sets up a clean test database with seeded demo data."""
    Base.metadata.drop_all(bind=test_engine)
    Base.metadata.create_all(bind=test_engine)
    with TestingSessionLocal() as db:
        seed_demo_data(db)
    yield
    Base.metadata.drop_all(bind=test_engine)
    if os.path.exists("./test_cryptotrace.db"):
        try:
            os.remove("./test_cryptotrace.db")
        except OSError:
            pass


@pytest.fixture
def client():
    return TestClient(app)


# -------------------------------------------------------------
# 1. Health Check
# -------------------------------------------------------------
def test_health_check(client):
    response = client.get("/api/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "ok"
    assert data["database"] == "connected"
    assert "CryptoTrace AI Module 6" in data["service"]


def test_root_index(client):
    response = client.get("/")
    assert response.status_code == 200
    assert response.json()["status"] == "online"


# -------------------------------------------------------------
# 2. Case Listing, Search, Filters, and Pagination
# -------------------------------------------------------------
def test_list_all_cases(client):
    response = client.get("/api/cases")
    assert response.status_code == 200
    data = response.json()
    assert data["totalCount"] == 6
    assert data["totalPages"] == 1
    assert len(data["cases"]) == 6


def test_search_cases_by_id(client):
    response = client.get("/api/cases?search=CASE-2026-8901")
    assert response.status_code == 200
    data = response.json()
    assert data["totalCount"] == 1
    assert data["cases"][0]["id"] == "CASE-2026-8901"


def test_search_cases_by_victim_name(client):
    response = client.get("/api/cases?search=Arthur")
    assert response.status_code == 200
    data = response.json()
    assert data["totalCount"] >= 1
    assert "Arthur" in data["cases"][0]["victim"]["name"]


def test_search_cases_by_wallet_address(client):
    response = client.get("/api/cases?search=TLa2f6VPqDgRE67v1736s7bJssRe5hsZ12")
    assert response.status_code == 200
    data = response.json()
    assert data["totalCount"] == 1
    assert data["cases"][0]["id"] == "CASE-2026-8901"


def test_filter_cases_by_status(client):
    response = client.get("/api/cases?status=ESCALATED")
    assert response.status_code == 200
    data = response.json()
    assert data["totalCount"] >= 1
    for c in data["cases"]:
        assert c["status"] == "ESCALATED"


def test_filter_cases_by_severity(client):
    response = client.get("/api/cases?severity=CRITICAL")
    assert response.status_code == 200
    data = response.json()
    assert data["totalCount"] >= 1
    for c in data["cases"]:
        assert c["severity"] == "CRITICAL"


def test_filter_cases_by_category(client):
    response = client.get("/api/cases?category=Ransomware%20%26%20Extortion")
    assert response.status_code == 200
    data = response.json()
    assert data["totalCount"] >= 1
    for c in data["cases"]:
        assert c["category"] == "Ransomware & Extortion"


def test_cases_pagination(client):
    # Page 1 with limit 2
    res1 = client.get("/api/cases?page=1&limit=2")
    assert res1.status_code == 200
    d1 = res1.json()
    assert len(d1["cases"]) == 2
    assert d1["totalCount"] == 6
    assert d1["totalPages"] == 3
    assert d1["currentPage"] == 1

    # Page 2 with limit 2
    res2 = client.get("/api/cases?page=2&limit=2")
    assert res2.status_code == 200
    d2 = res2.json()
    assert len(d2["cases"]) == 2
    assert d2["currentPage"] == 2
    assert d1["cases"][0]["id"] != d2["cases"][0]["id"]


# -------------------------------------------------------------
# 3. Individual Case Details
# -------------------------------------------------------------
def test_get_case_detail_success(client):
    response = client.get("/api/cases/CASE-2026-8901")
    assert response.status_code == 200
    c = response.json()
    assert c["id"] == "CASE-2026-8901"
    assert "victim" in c
    assert len(c["wallets"]) >= 1
    assert len(c["evidence"]) >= 1
    assert len(c["timeline"]) >= 1


def test_get_case_detail_not_found(client):
    response = client.get("/api/cases/CASE-NON-EXISTENT")
    assert response.status_code == 404
    assert "not found" in response.json()["detail"].lower()


# -------------------------------------------------------------
# 4. Case Status Updates & Validation
# -------------------------------------------------------------
def test_update_case_status_success(client):
    payload = {
        "status": "FROZEN",
        "notes": "Court order served to exchange custody department. Asset freeze executed.",
        "officer": "Inspector K. Vance",
    }
    response = client.patch("/api/cases/CASE-2026-8901/status", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["updatedCase"]["status"] == "FROZEN"
    assert "logEntry" in data
    assert data["logEntry"]["action"] == "STATUS_UPDATE"

    # Verify status in database
    get_res = client.get("/api/cases/CASE-2026-8901")
    assert get_res.json()["status"] == "FROZEN"


def test_update_case_status_empty_notes_rejected(client):
    payload = {
        "status": "RESOLVED",
        "notes": "   ",
        "officer": "Inspector K. Vance",
    }
    response = client.patch("/api/cases/CASE-2026-8901/status", json=payload)
    assert response.status_code == 422  # Pydantic validation error


def test_update_case_status_invalid_status_rejected(client):
    payload = {
        "status": "NOT_A_VALID_STATUS",
        "notes": "Valid note but invalid status name",
        "officer": "Inspector K. Vance",
    }
    response = client.patch("/api/cases/CASE-2026-8901/status", json=payload)
    assert response.status_code == 422


# -------------------------------------------------------------
# 5. Evidence Review & Mandatory Justification
# -------------------------------------------------------------
def test_update_evidence_verdict_success(client):
    payload = {
        "verdict": "APPROVED",
        "justification": "Telegram handle corroborated via subpoenaed server logs.",
        "officer": "Inspector K. Vance",
    }
    response = client.patch("/api/evidence/EVID-8901-03/verdict", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["updatedEvidence"]["status"] == "APPROVED"
    assert data["updatedEvidence"]["reviewerNote"] == payload["justification"]
    assert data["logEntry"]["action"] == "EVIDENCE_VERDICT"


def test_update_evidence_verdict_empty_justification_rejected(client):
    payload = {
        "verdict": "APPROVED",
        "justification": "   ",
        "officer": "Inspector K. Vance",
    }
    response = client.patch("/api/evidence/EVID-8901-03/verdict", json=payload)
    assert response.status_code == 422


def test_update_evidence_verdict_invalid_verdict_rejected(client):
    payload = {
        "verdict": "MAYBE",
        "justification": "Non-standard verdict string.",
        "officer": "Inspector K. Vance",
    }
    response = client.patch("/api/evidence/EVID-8901-03/verdict", json=payload)
    assert response.status_code == 422


def test_update_evidence_non_existent_id(client):
    payload = {
        "verdict": "REJECTED",
        "justification": "Item does not exist in registry.",
        "officer": "Inspector K. Vance",
    }
    response = client.patch("/api/evidence/EVID-9999-99/verdict", json=payload)
    assert response.status_code == 404


# -------------------------------------------------------------
# 6. Suspect Wallets and Exchange Matches
# -------------------------------------------------------------
def test_get_case_wallets(client):
    response = client.get("/api/cases/CASE-2026-8901/wallets")
    assert response.status_code == 200
    wallets = response.json()
    assert len(wallets) >= 1
    assert "address" in wallets[0]
    assert "riskScore" in wallets[0]


def test_get_case_exchange_matches(client):
    response = client.get("/api/cases/CASE-2026-8901/exchange-matches")
    assert response.status_code == 200
    matches = response.json()
    assert len(matches) >= 1
    assert "exchange" in matches[0]


# -------------------------------------------------------------
# 7. Simulated Exchange Freeze Requests
# -------------------------------------------------------------
def test_submit_simulated_exchange_freeze(client):
    payload = {
        "caseId": "CASE-2026-8901",
        "walletAddress": "0x742d35Cc6634C0532925a3b844Bc454e4438f44e",
        "exchangeName": "OKX",
        "officerName": "Inspector K. Vance",
    }
    response = client.post("/api/freeze-requests", json=payload)
    assert response.status_code == 201
    data = response.json()
    assert data["isSimulated"] is True
    assert "refId" in data
    assert "OKX-FRZ" in data["refId"]
    assert "disclaimer" in data


def test_list_freeze_requests(client):
    response = client.get("/api/freeze-requests")
    assert response.status_code == 200
    records = response.json()
    assert len(records) >= 1
    assert records[0]["isSimulated"] is True


# -------------------------------------------------------------
# 8. Forensic Audit Logs
# -------------------------------------------------------------
def test_get_audit_logs(client):
    response = client.get("/api/audit-logs")
    assert response.status_code == 200
    logs = response.json()
    assert len(logs) >= 7
    assert "verificationHash" in logs[0]


def test_filter_audit_logs_by_action(client):
    response = client.get("/api/audit-logs?actionType=STATUS_UPDATE")
    assert response.status_code == 200
    logs = response.json()
    assert len(logs) >= 1
    for log in logs:
        assert log["action"] == "STATUS_UPDATE"


# -------------------------------------------------------------
# 9. Dashboard Telemetry Stats
# -------------------------------------------------------------
def test_dashboard_stats(client):
    response = client.get("/api/stats")
    assert response.status_code == 200
    stats = response.json()
    assert stats["totalCases"] >= 6
    assert stats["activeInvestigations"] >= 1
    assert "estimatedLossUsd" in stats
    assert "$" in stats["estimatedLossUsd"]


# -------------------------------------------------------------
# 10. Dossier JSON Export
# -------------------------------------------------------------
def test_export_case_json(client):
    response = client.get("/api/cases/CASE-2026-8901/export")
    assert response.status_code == 200
    assert response.headers["content-type"] == "application/json"
    assert "attachment" in response.headers["content-disposition"]
    data = response.json()
    assert data["id"] == "CASE-2026-8901"


# -------------------------------------------------------------
# 11. Database Persistence Across Re-queries
# -------------------------------------------------------------
def test_database_persistence_across_sessions():
    """Verifies that committed database changes persist in SQLite."""
    with TestingSessionLocal() as db:
        case = db.query(Case).filter(Case.id == "CASE-2026-8902").first()
        case.status = "ESCALATED"
        db.commit()

    # Open a completely fresh session and check the persisted value
    with TestingSessionLocal() as fresh_db:
        persisted_case = fresh_db.query(Case).filter(Case.id == "CASE-2026-8902").first()
        assert persisted_case.status == "ESCALATED"


# -------------------------------------------------------------
# 12. Demo Database Reset Endpoint
# -------------------------------------------------------------
def test_reset_demo_database(client):
    response = client.post("/api/demo/reset")
    assert response.status_code == 200
    assert response.json()["status"] == "reset"

    # Verify cases are re-seeded
    cases_res = client.get("/api/cases")
    assert cases_res.json()["totalCount"] == 6
