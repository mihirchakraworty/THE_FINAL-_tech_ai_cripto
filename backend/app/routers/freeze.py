"""
Freeze requests router: simulated exchange asset restraint notices.
DISCLAIMER: All operations are simulated locally; no external exchanges are contacted.
"""

from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas import FreezeRequestCreate, FreezeRequestResponse
from app.services.freeze_service import submit_exchange_freeze, list_freeze_requests

router = APIRouter(prefix="/freeze-requests", tags=["Exchange Freeze"])


@router.post("", response_model=FreezeRequestResponse, status_code=status.HTTP_201_CREATED)
def create_freeze_request(
    payload: FreezeRequestCreate,
    db: Session = Depends(get_db),
):
    """
    Submits a simulated emergency freeze order to a centralized exchange compliance desk.
    Updates the wallet's exchange match record, sets case status to FREEZE_REQUESTED,
    records a timeline event, and generates an audit log entry.
    """
    try:
        result = submit_exchange_freeze(
            db=db,
            case_id=payload.caseId,
            wallet_address=payload.walletAddress,
            exchange_name=payload.exchangeName,
            officer_name=payload.officerName or "Inspector K. Vance",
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
            detail=f"Freeze order transmission simulation failed: {str(exc)}",
        )


@router.get("")
def get_freeze_requests(
    case_id: Optional[str] = Query(default=None, alias="caseId", description="Filter by case ID"),
    db: Session = Depends(get_db),
):
    """
    Lists all recorded simulated exchange freeze notices.
    """
    return list_freeze_requests(db=db, case_id=case_id)
