"""
Audit trail logging service for forensic operation accounting.
"""

from typing import List, Dict, Any
from sqlalchemy.orm import Session
from sqlalchemy import or_

from app.models import AuditLog
from app.services import get_utc_now, generate_verification_hash


def serialize_audit_log(log: AuditLog) -> Dict[str, Any]:
    """Formats an AuditLog ORM instance into the expected frontend dictionary."""
    return {
        "id": log.id,
        "timestamp": log.timestamp,
        "caseId": log.case_id,
        "actor": log.actor,
        "action": log.action,
        "badgeType": log.badge_type,
        "summary": log.summary,
        "details": log.details,
        "verificationHash": log.verification_hash,
        "isDemo": log.is_demo,
    }


def list_audit_logs(
    db: Session,
    action_type: str = "ALL",
    search_query: str = "",
    limit: int = 50,
) -> List[Dict[str, Any]]:
    """Retrieves and filters chronological forensic audit ledger entries."""
    query = db.query(AuditLog)

    if action_type and action_type != "ALL":
        query = query.filter(AuditLog.action == action_type)

    if search_query and search_query.strip():
        term = f"%{search_query.strip().lower()}%"
        query = query.filter(
            or_(
                AuditLog.case_id.ilike(term),
                AuditLog.actor.ilike(term),
                AuditLog.summary.ilike(term),
                AuditLog.details.ilike(term),
                AuditLog.id.ilike(term),
            )
        )

    logs = query.order_by(AuditLog.created_at.desc(), AuditLog.id.desc()).limit(limit).all()
    return [serialize_audit_log(l) for l in logs]


def record_audit_log(
    db: Session,
    case_id: str,
    actor: str,
    action: str,
    summary: str,
    details: str,
    badge_type: str = "info",
    is_demo: bool = True,
) -> AuditLog:
    """Helper to append an audit log entry within an existing transaction."""
    now_str = get_utc_now()
    log_id = f"LOG-{abs(hash(now_str + summary)) % 100000:05d}"
    entry = AuditLog(
        id=log_id,
        timestamp=now_str,
        case_id=case_id,
        actor=actor,
        action=action,
        badge_type=badge_type,
        summary=summary,
        details=details,
        verification_hash=generate_verification_hash(),
        is_demo=is_demo,
    )
    db.add(entry)
    db.commit()
    db.refresh(entry)
    return entry
