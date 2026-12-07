"""Educational demo endpoints for CryptoTrace workspace intelligence screens.

These endpoints return seeded demonstration data only. They do not connect to a
live blockchain node, exchange, or machine-learning inference service.
"""
from fastapi import APIRouter
from pydantic import BaseModel, Field

router = APIRouter(prefix="/intelligence", tags=["Intelligence Demo"])

TRANSACTIONS = [
    {"id": "TX-90821", "from": "0x71C...92A1", "to": "0xA91...3F20", "amount": "2.45 ETH", "risk": "High", "time": "2 min ago"},
    {"id": "TX-90820", "from": "0xE42...1B88", "to": "0x71C...92A1", "amount": "0.82 BTC", "risk": "Medium", "time": "18 min ago"},
    {"id": "TX-90819", "from": "0xB11...A8D2", "to": "0xC22...90F1", "amount": "14.20 ETH", "risk": "Low", "time": "41 min ago"},
    {"id": "TX-90818", "from": "0xA91...3F20", "to": "0xE42...1B88", "amount": "5,200 USDT", "risk": "Critical", "time": "1 hr ago"},
]

class AssistantQuestion(BaseModel):
    question: str = Field(min_length=3, max_length=1000)

@router.get("/summary")
def intelligence_summary():
    return {
        "mode": "demo",
        "metrics": {"active_investigations": 24, "wallets_analyzed": 1284, "high_risk_alerts": 18, "evidence_records": 96},
        "risk_distribution": {"critical": 12, "high": 18, "medium": 26, "low": 44},
        "transactions": TRANSACTIONS,
        "disclaimer": "Illustrative seeded data; not live blockchain intelligence.",
    }

@router.get("/transactions")
def list_transactions(q: str | None = None):
    rows = TRANSACTIONS
    if q:
        needle = q.lower()
        rows = [row for row in rows if needle in " ".join(str(v) for v in row.values()).lower()]
    return {"mode": "demo", "count": len(rows), "items": rows}

@router.get("/wallet/{address}")
def wallet_profile(address: str):
    return {
        "mode": "demo", "address": address,
        "risk_score": 72, "risk_level": "Elevated",
        "transaction_count": 145, "connected_wallets": 8,
        "indicators": ["Unusual transfer frequency", "Multiple counterparties"],
        "disclaimer": "Illustrative risk indicators only; not an accusation or proof of wrongdoing.",
    }

@router.post("/assistant")
def assistant_response(payload: AssistantQuestion):
    return {
        "mode": "guided-demo",
        "answer": (
            "Begin by validating the wallet address and documenting its source. Review transaction "
            "history, counterparties, timing and amounts; compare patterns with reliable case context. "
            "Preserve original evidence and record its SHA-256 hash. This endpoint provides generic "
            "educational guidance and does not run an AI model or query a blockchain."
        ),
        "question_received": payload.question,
    }
