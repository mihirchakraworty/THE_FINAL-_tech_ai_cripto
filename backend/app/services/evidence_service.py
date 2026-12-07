"""
Evidence review service: verdict recording, admissibility evaluation, and forensic audit trail logging.
"""

from typing import Dict, Any, List
from sqlalchemy.orm import Session

from app.models import Case, Evidence, TimelineEvent, AuditLog
from app.services import get_utc_now, generate_verification_hash
from app.services.case_service import serialize_case


def serialize_evidence(ev: Evidence) -> Dict[str, Any]:
    """Serializes an Evidence ORM instance into a frontend-friendly dictionary."""
    return {
        "id": ev.id,
        "type": ev.type,
        "title": ev.title,
        "details": ev.details,
        "explorerUrl": ev.explorer_url,
        "submittedDate": ev.submitted_date,
        "status": ev.status,
        "reviewerNote": ev.reviewer_note or "",
        "reviewedBy": ev.reviewed_by,
        "reviewedAt": ev.reviewed_at,
        "isDemo": ev.is_demo,
    }


def list_case_evidence(db: Session, case_id: str) -> List[Dict[str, Any]]:
    """Retrieves all evidence items for a given case."""
    evidence_items = (
        db.query(Evidence)
        .filter(Evidence.case_id == case_id)
        .order_by(Evidence.id.asc())
        .all()
    )
    return [serialize_evidence(e) for e in evidence_items]


def update_evidence_verdict(
    db: Session,
    evidence_id: str,
    verdict: str,
    justification: str,
    officer: str,
) -> Dict[str, Any]:
    """
    Records an investigator's admissibility decision (APPROVED or REJECTED)
    with mandatory justification notes, adding an entry to case timeline and audit ledger.
    """
    evidence = db.query(Evidence).filter(Evidence.id == evidence_id).first()
    if not evidence:
        raise ValueError(f"Evidence item with ID '{evidence_id}' not found.")

    case = db.query(Case).filter(Case.id == evidence.case_id).first()
    if not case:
        raise ValueError(f"Associated case '{evidence.case_id}' not found.")

    now_str = get_utc_now()
    evidence.status = verdict
    evidence.reviewer_note = justification
    evidence.reviewed_by = officer
    evidence.reviewed_at = now_str

    # Add to case timeline
    timeline_entry = TimelineEvent(
        case_id=case.id,
        timestamp=now_str,
        actor=officer,
        event=f"Evidence #{evidence.id} marked as {verdict}. Note: {justification}",
    )
    db.add(timeline_entry)

    # Add to Audit Log
    badge_type = "success" if verdict == "APPROVED" else "danger"
    log_id = f"LOG-EV-{evidence.id.split('-')[-1]}-{abs(hash(now_str)) % 10000:04d}"

    log_entry = AuditLog(
        id=log_id,
        timestamp=now_str,
        case_id=case.id,
        actor=officer,
        action="EVIDENCE_VERDICT",
        badge_type=badge_type,
        summary=f"Evidence #{evidence.id} ({evidence.title}) marked as {verdict}.",
        details=f"Justification: {justification}",
        verification_hash=generate_verification_hash(),
        is_demo=evidence.is_demo,
    )
    db.add(log_entry)

    db.commit()
    db.refresh(evidence)
    db.refresh(case)

    return {
        "updatedCase": serialize_case(case),
        "updatedEvidence": serialize_evidence(evidence),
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
