"""
Case management service: querying, filtering, pagination, creation, status transitions, and export.
"""

import json
from typing import Dict, Any, Optional
from sqlalchemy.orm import Session
from sqlalchemy import or_, select

from app.models import Case, Wallet, ExchangeMatch, Evidence, TimelineEvent, AuditLog
from app.schemas import CreateCaseRequest
from app.services import get_utc_now, generate_verification_hash


def serialize_case(case: Case) -> Dict[str, Any]:
    """Serializes a Case ORM instance into the camelCase dictionary expected by the frontend."""
    return {
        "id": case.id,
        "title": case.title,
        "category": case.category,
        "severity": case.severity,
        "status": case.status,
        "assignedOfficer": case.assigned_officer,
        "reportedDate": case.reported_date,
        "victim": {
            "name": case.victim_name,
            "email": case.victim_email,
            "country": case.victim_country,
            "lossFiat": case.victim_loss_fiat,
            "cryptoLoss": case.victim_crypto_loss,
            "description": case.victim_description,
        },
        "wallets": [
            {
                "address": w.address,
                "chain": w.chain,
                "riskScore": w.risk_score,
                "riskLevel": w.risk_level,
                "balance": w.balance,
                "tags": json.loads(w.tags) if w.tags else [],
                "exchangeMatches": [
                    {
                        "id": m.id,
                        "exchange": m.exchange,
                        "matchType": m.match_type,
                        "kycStatus": m.kyc_status,
                        "jurisdiction": m.jurisdiction,
                        "freezeStatus": m.freeze_status,
                        "freezeRef": m.freeze_ref,
                        "matchedAt": m.matched_at,
                        "isDemo": m.is_demo,
                    }
                    for m in w.exchange_matches
                ],
            }
            for w in case.wallets
        ],
        "evidence": [
            {
                "id": e.id,
                "type": e.type,
                "title": e.title,
                "details": e.details,
                "explorerUrl": e.explorer_url,
                "submittedDate": e.submitted_date,
                "status": e.status,
                "reviewerNote": e.reviewer_note or "",
                "reviewedBy": e.reviewed_by,
                "reviewedAt": e.reviewed_at,
                "isDemo": e.is_demo,
            }
            for e in case.evidence
        ],
        "timeline": [
            {
                "timestamp": t.timestamp,
                "actor": t.actor,
                "event": t.event,
            }
            for t in case.timeline
        ],
        "isDemo": case.is_demo,
    }


def list_cases(
    db: Session,
    search: str = "",
    status: str = "ALL",
    severity: str = "ALL",
    category: str = "All Categories",
    page: int = 1,
    limit: int = 10,
) -> Dict[str, Any]:
    """Queries, filters, and paginates cases."""
    query = db.query(Case)

    # Filter by status
    if status and status != "ALL":
        query = query.filter(Case.status == status)

    # Filter by severity
    if severity and severity != "ALL":
        query = query.filter(Case.severity == severity)

    # Filter by category
    if category and category != "All Categories":
        query = query.filter(Case.category == category)

    # Search filter (ID, Title, Victim Name, Victim Email, or associated wallet addresses)
    if search and search.strip():
        term = f"%{search.strip().lower()}%"
        # Find matching case IDs from wallets table first
        wallet_case_ids = select(Wallet.case_id).where(
            or_(
                Wallet.address.ilike(term),
                Wallet.tags.ilike(term),
            )
        )

        query = query.filter(
            or_(
                Case.id.ilike(term),
                Case.title.ilike(term),
                Case.victim_name.ilike(term),
                Case.victim_email.ilike(term),
                Case.id.in_(wallet_case_ids),
            )
        )

    total_count = query.count()
    total_pages = max(1, (total_count + limit - 1) // limit)
    offset = max(0, (page - 1) * limit)

    cases = query.order_by(Case.id.asc()).offset(offset).limit(limit).all()

    return {
        "cases": [serialize_case(c) for c in cases],
        "totalCount": total_count,
        "totalPages": total_pages,
        "currentPage": page,
    }


def get_case_by_id(db: Session, case_id: str) -> Optional[Case]:
    """Retrieves a single case by ID."""
    return db.query(Case).filter(Case.id == case_id).first()


def create_case(db: Session, req: CreateCaseRequest) -> Case:
    """Creates a new investigation case with audit log record."""
    case_id = req.id or f"CASE-2026-{1000 + db.query(Case).count() + 1}"
    now_str = get_utc_now()

    case = Case(
        id=case_id,
        title=req.title,
        category=req.category,
        severity=req.severity,
        status=req.status,
        assigned_officer=req.assignedOfficer or "Inspector K. Vance",
        reported_date=now_str,
        victim_name=req.victim.name,
        victim_email=req.victim.email,
        victim_country=req.victim.country,
        victim_loss_fiat=req.victim.lossFiat,
        victim_loss_usd=0.0,
        victim_crypto_loss=req.victim.cryptoLoss,
        victim_description=req.victim.description,
        is_demo=False,
    )
    db.add(case)
    db.flush()

    # Add initial timeline event
    timeline = TimelineEvent(
        case_id=case.id,
        timestamp=now_str,
        actor=case.assigned_officer,
        event="Case created and logged into active forensic registry.",
    )
    db.add(timeline)

    # Wallets
    for w_req in req.wallets:
        wallet = Wallet(
            case_id=case.id,
            address=w_req.address,
            chain=w_req.chain,
            risk_score=w_req.riskScore or 50,
            risk_level=w_req.riskLevel or "MEDIUM",
            balance=w_req.balance or "0",
            tags=json.dumps(w_req.tags),
            is_demo=False,
        )
        db.add(wallet)
        db.flush()

        for m_req in w_req.exchangeMatches:
            match = ExchangeMatch(
                wallet_id=wallet.id,
                case_id=case.id,
                exchange=m_req.exchange,
                match_type=m_req.matchType,
                kyc_status=m_req.kycStatus,
                jurisdiction=m_req.jurisdiction,
                freeze_status=m_req.freezeStatus,
                freeze_ref=m_req.freezeRef,
                matched_at=m_req.matchedAt or now_str,
                is_demo=False,
            )
            db.add(match)

    # Evidence
    for idx, e_req in enumerate(req.evidence):
        e_id = e_req.id or f"EVID-{case.id.split('-')[-1]}-{idx+1:02d}"
        ev = Evidence(
            id=e_id,
            case_id=case.id,
            type=e_req.type,
            title=e_req.title,
            details=e_req.details,
            explorer_url=e_req.explorerUrl,
            submitted_date=e_req.submittedDate or now_str,
            status="PENDING",
            is_demo=False,
        )
        db.add(ev)

    # Audit log
    audit_entry = AuditLog(
        id=f"LOG-{case.id.split('-')[-1]}-INIT",
        timestamp=now_str,
        case_id=case.id,
        actor=case.assigned_officer,
        action="CASE_CREATED",
        badge_type="info",
        summary=f"New investigation case dossier {case.id} registered.",
        details=f"Title: {case.title} | Category: {case.category} | Severity: {case.severity}",
        verification_hash=generate_verification_hash(),
        is_demo=False,
    )
    db.add(audit_entry)

    db.commit()
    db.refresh(case)
    return case


def update_case_status(
    db: Session,
    case_id: str,
    new_status: str,
    notes: str,
    officer: str,
) -> Dict[str, Any]:
    """Updates case status with mandatory notes, timeline entry, and audit log."""
    case = db.query(Case).filter(Case.id == case_id).first()
    if not case:
        raise ValueError(f"Case with ID '{case_id}' not found.")

    old_status = case.status
    case.status = new_status
    now_str = get_utc_now()

    # Timeline entry
    timeline_entry = TimelineEvent(
        case_id=case.id,
        timestamp=now_str,
        actor=officer,
        event=f"Status changed from {old_status} to {new_status}. Note: {notes}",
    )
    db.add(timeline_entry)

    # Audit Log entry
    badge_type = (
        "danger"
        if new_status == "ESCALATED"
        else "warning"
        if new_status in ("FREEZE_REQUESTED", "UNDER_REVIEW")
        else "success"
        if new_status in ("RESOLVED", "CLOSED")
        else "info"
    )

    log_id = f"LOG-{case.id.split('-')[-1]}-{abs(hash(now_str)) % 10000:04d}"
    log_entry = AuditLog(
        id=log_id,
        timestamp=now_str,
        case_id=case.id,
        actor=officer,
        action="STATUS_UPDATE",
        badge_type=badge_type,
        summary=f"Case status changed from {old_status} to {new_status}.",
        details=f"Justification: {notes}",
        verification_hash=generate_verification_hash(),
        is_demo=case.is_demo,
    )
    db.add(log_entry)

    db.commit()
    db.refresh(case)

    return {
        "updatedCase": serialize_case(case),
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
    }
