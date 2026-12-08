"""
Cryptocurrency Forensics Router:
- Multi-network wallet validation & investigation (Bitcoin, Ethereum, BNB Chain, Polygon)
- Transaction hash investigation
- Victim crypto fraud report intake persisted directly to SQLite cases
- Curated exchange identification
- Downloadable binary PDF forensic report generation
"""

from typing import Any, Dict, List, Optional
from fastapi import APIRouter, Depends, HTTPException, Response, status
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas import (
    CreateCaseRequest,
    CreateEvidenceRequest,
    CreateExchangeMatchRequest,
    CreateWalletRequest,
    VictimSchema,
)
from app.services.case_service import create_case
from app.services.forensics_service import (
    KNOWN_EXCHANGES,
    SUPPORTED_NETWORKS,
    generate_forensic_pdf,
    identify_address,
    investigate_transaction,
    investigate_wallet,
    normalize_network,
    validate_tx_hash,
    validate_wallet_address,
)

router = APIRouter(prefix="/forensics", tags=["Crypto Forensics"])


class WalletInvestigateRequest(BaseModel):
    address: str = Field(..., min_length=1)
    network: str = Field(default="ethereum")


class TxInvestigateRequest(BaseModel):
    txHash: str = Field(..., min_length=1)
    network: str = Field(default="ethereum")


class CryptoFraudReportRequest(BaseModel):
    victimName: str = Field(default="Anonymous Victim", min_length=1)
    victimEmail: str = Field(default="victim@example.com", min_length=3)
    victimCountry: str = Field(default="India")
    walletAddress: str = Field(..., min_length=1)
    transactionHash: Optional[str] = ""
    cryptocurrency: str = Field(default="ETH")
    network: str = Field(default="ethereum")
    fraudAmountCrypto: str = Field(..., min_length=1)
    fraudAmountUsd: str = Field(default="$0.00")
    description: str = Field(..., min_length=5)


class PdfReportRequest(BaseModel):
    address: Optional[str] = None
    subject: Optional[str] = None
    network: Optional[str] = "Ethereum"
    balance: Optional[str] = "N/A"
    riskScore: Optional[int] = 0
    riskLevel: Optional[str] = "Low"
    dataSource: Optional[str] = "SIMULATED_DEMO"
    reasons: List[Dict[str, Any]] = Field(default_factory=list)
    connectedExchanges: List[Dict[str, Any]] = Field(default_factory=list)
    transactions: List[Dict[str, Any]] = Field(default_factory=list)


@router.get("/networks")
def list_supported_networks():
    return {"networks": list(SUPPORTED_NETWORKS.values())}


@router.get("/exchanges")
def list_known_exchanges():
    items = [
        {"address": addr, **meta}
        for addr, meta in KNOWN_EXCHANGES.items()
    ]
    return {"count": len(items), "exchanges": items}


@router.post("/wallet")
def analyze_wallet(payload: WalletInvestigateRequest):
    try:
        return investigate_wallet(payload.address, payload.network)
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        ) from exc


@router.post("/tx")
def analyze_transaction(payload: TxInvestigateRequest):
    try:
        return investigate_transaction(payload.txHash, payload.network)
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        ) from exc


@router.post("/fraud-report", status_code=status.HTTP_201_CREATED)
def submit_crypto_fraud_report(
    payload: CryptoFraudReportRequest,
    db: Session = Depends(get_db),
):
    try:
        net = normalize_network(payload.network)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    valid_addr, addr_msg = validate_wallet_address(payload.walletAddress, net)
    if not valid_addr:
        raise HTTPException(status_code=400, detail=addr_msg)

    tx_hash = (payload.transactionHash or "").strip()
    if tx_hash:
        valid_tx, tx_msg = validate_tx_hash(tx_hash, net)
        if not valid_tx:
            raise HTTPException(status_code=400, detail=tx_msg)

    investigation = investigate_wallet(payload.walletAddress, net)
    risk = investigation["risk"]
    severity_map = {
        "Critical": "CRITICAL",
        "High": "HIGH",
        "Medium": "MEDIUM",
        "Low": "LOW",
    }
    severity = severity_map.get(risk["riskLevel"], "MEDIUM")

    addr_attr = identify_address(payload.walletAddress)
    exchange_matches = []
    if addr_attr["isKnownExchange"]:
        exchange_matches.append(
            CreateExchangeMatchRequest(
                exchange=addr_attr["exchange"],
                matchType="Reported Destination Wallet",
                kycStatus="Verified Corporate Pool",
                jurisdiction="Global",
            )
        )

    evidence_list = []
    if tx_hash:
        evidence_list.append(
            CreateEvidenceRequest(
                type="Blockchain Transaction Hash",
                title=f"{payload.cryptocurrency.upper()} Fraud Transfer",
                details=f"Victim-submitted TX hash {tx_hash} on {SUPPORTED_NETWORKS[net]['name']} for {payload.fraudAmountCrypto}.",
            )
        )

    case_payload = CreateCaseRequest(
        title=f"{payload.cryptocurrency.upper()} Fraud Report ({SUPPORTED_NETWORKS[net]['name']})",
        category="Victim Crypto Fraud Report",
        severity=severity,
        status="UNDER_REVIEW",
        victim=VictimSchema(
            name=payload.victimName.strip(),
            email=payload.victimEmail.strip(),
            country=payload.victimCountry.strip(),
            lossFiat=payload.fraudAmountUsd.strip() or "$0.00",
            cryptoLoss=f"{payload.fraudAmountCrypto.strip()} {payload.cryptocurrency.upper()}",
            description=payload.description.strip(),
        ),
        wallets=[
            CreateWalletRequest(
                address=payload.walletAddress.strip(),
                chain=SUPPORTED_NETWORKS[net]["name"],
                riskScore=risk["riskScore"],
                riskLevel=severity,
                balance=investigation["balance"],
                tags=[
                    "Victim Reported",
                    payload.cryptocurrency.upper(),
                    *(
                        [addr_attr["flaggedTag"]]
                        if addr_attr["flaggedTag"]
                        else []
                    ),
                ],
                exchangeMatches=exchange_matches,
            )
        ],
        evidence=evidence_list,
    )

    created = create_case(db=db, payload=case_payload)
    return {
        "caseId": created["id"],
        "case": created,
        "risk": risk,
        "message": f"Fraud report saved to database under case {created['id']}.",
    }


@router.post("/report/pdf")
def download_forensic_pdf(payload: PdfReportRequest):
    pdf_bytes = generate_forensic_pdf(payload.model_dump())
    filename = "CryptoTrace-Forensic-Report.pdf"
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )
