"""
Simulated exchange freeze order service.
Maintains simulated legal restraint records and updates case intelligence status.
DISCLAIMER: All operations are simulated locally; no external exchanges are contacted.
"""

from typing import Dict, Any, List
from sqlalchemy.orm import Session

from app.models import Case, Wallet, ExchangeMatch, FreezeRequest, TimelineEvent, AuditLog
from app.services import get_utc_now, generate_verification_hash
from app.services.case_service import serialize_case


def submit_exchange_freeze(
    db: Session,
    case_id: str,
    wallet_address: str,
    exchange_name: str,
    officer_name: str,
) -> Dict[str, Any]:
    """
    Submits a simulated legal freeze request targeting a suspect CEX deposit sub-account.
    Records the request in FreezeRequest table, updates the exchange match record,
    elevates case status if applicable, and writes to audit logs.
    """
    case = db.query(Case).filter(Case.id == case_id).first()
    if not case:
        raise ValueError(f"Case with ID '{case_id}' not found.")

    wallet = (
        db.query(Wallet)
        .filter(Wallet.case_id == case_id, Wallet.address == wallet_address)
        .first()
    )
    if not wallet:
        raise ValueError(f"Wallet address '{wallet_address}' is not linked to case '{case_id}'.")

    match = (
        db.query(ExchangeMatch)
        .filter(ExchangeMatch.wallet_id == wallet.id, ExchangeMatch.exchange == exchange_name)
        .first()
    )

    now_str = get_utc_now()
    prefix = exchange_name.strip().upper()[:3]
    ref_id = f"{prefix}-FRZ-{case.id.split('-')[-1]}-{abs(hash(now_str + wallet_address)) % 10000:04d}"

    if match:
        match.freeze_status = "Freeze Requested"
        match.freeze_ref = ref_id

    # Elevate case status if not already escalated or frozen
    if case.status not in ("FROZEN", "ESCALATED"):
        case.status = "FREEZE_REQUESTED"

    # Record simulated freeze request
    freeze_record = FreezeRequest(
        case_id=case.id,
        wallet_address=wallet.address,
        exchange_name=exchange_name,
        officer_name=officer_name,
        reference_id=ref_id,
        status="Freeze Requested",
        requested_at=now_str,
        is_simulated=True,
    )
    db.add(freeze_record)

    # Timeline entry
    timeline_entry = TimelineEvent(
        case_id=case.id,
        timestamp=now_str,
        actor=officer_name,
        event=f"Exchange freeze request transmitted to {exchange_name} (Ref: {ref_id}) for wallet {wallet.address}.",
    )
    db.add(timeline_entry)

    # Audit log entry
    log_id = f"LOG-FRZ-{case.id.split('-')[-1]}-{abs(hash(now_str)) % 10000:04d}"
    log_entry = AuditLog(
        id=log_id,
        timestamp=now_str,
        case_id=case.id,
        actor=officer_name,
        action="EXCHANGE_FREEZE_REQUEST",
        badge_type="warning",
        summary=f"Emergency freeze request dispatched to {exchange_name} Compliance (Ref: {ref_id}).",
        details=f"Target Address: {wallet.address} on {wallet.chain}.",
        verification_hash=generate_verification_hash(),
        is_demo=case.is_demo,
    )
    db.add(log_entry)

    db.commit()
    db.refresh(case)

    return {
        "updatedCase": serialize_case(case),
        "refId": ref_id,
        "logEntry": {
            "id": log_entry.id,
            "timestamp": log_entry.timestamp,
            "caseId": log_entry.case_id,
            "actor": log_entry.actor,
            "action": log_entry.action,
            "badgeType": log_entry.badge_type,
            "summary": log_entry.summary,
            "details": log_entry.details,
            "verificationHash": log_entry.verification_hash,
            "isDemo": log_entry.is_demo,
        },
        "isSimulated": True,
        "disclaimer": "SIMULATED DEMO: No real cryptocurrency exchanges were contacted.",
    }


def list_freeze_requests(db: Session, case_id: str = None) -> List[Dict[str, Any]]:
    """Retrieves simulated freeze orders."""
    query = db.query(FreezeRequest)
    if case_id:
        query = query.filter(FreezeRequest.case_id == case_id)
    records = query.order_by(FreezeRequest.created_at.desc()).all()
    return [
        {
            "id": r.id,
            "caseId": r.case_id,
            "walletAddress": r.wallet_address,
            "exchangeName": r.exchange_name,
            "officerName": r.officer_name,
            "referenceId": r.reference_id,
            "status": r.status,
            "requestedAt": r.requested_at,
            "isSimulated": r.is_simulated,
        }
        for r in records
    ]
