"""
Evidence router: evaluate admissibility, record verdicts, and append justifications.
"""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas import EvidenceVerdictRequest
from app.services.evidence_service import update_evidence_verdict

router = APIRouter(tags=["Evidence"])


@router.patch("/evidence/{evidence_id}/verdict")
def evaluate_evidence_verdict(
    evidence_id: str,
    payload: EvidenceVerdictRequest,
    db: Session = Depends(get_db),
):
    """
    Evaluates evidence admissibility (APPROVED or REJECTED) with mandatory forensic justification.
    Updates evidence status and reviewer notes, adds timeline event, and generates audit log entry.
    """
    try:
        result = update_evidence_verdict(
            db=db,
            evidence_id=evidence_id,
            verdict=payload.verdict,
            justification=payload.justification,
            officer=payload.officer or "Inspector K. Vance",
        )
        return result
    except ValueError as val_err:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(val_err),
        )
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Evidence verdict processing failed: {str(exc)}",
        )


@router.patch("/cases/{case_id}/evidence/{evidence_id}/verdict")
def evaluate_case_evidence_verdict(
    case_id: str,
    evidence_id: str,
    payload: EvidenceVerdictRequest,
    db: Session = Depends(get_db),
):
    """
    Nested endpoint alias for evaluating evidence within a specific case context.
    """
    return evaluate_evidence_verdict(evidence_id=evidence_id, payload=payload, db=db)
