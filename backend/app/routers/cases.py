"""
Cases router: list, search, filter, paginate, create, detail view, status update, and export.
"""

from typing import Optional, List, Dict, Any
from fastapi import APIRouter, Depends, HTTPException, Query, status
from fastapi.responses import JSONResponse
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas import (
    CaseDetailSchema,
    CaseListResponse,
    CreateCaseRequest,
    StatusUpdateRequest,
    EvidenceSchema,
    WalletSchema,
    ExchangeMatchSchema,
)
from app.services.case_service import (
    list_cases,
    get_case_by_id,
    create_case,
    update_case_status,
    serialize_case,
)
from app.services.evidence_service import list_case_evidence

router = APIRouter(prefix="/cases", tags=["Cases"])


@router.get("", response_model=CaseListResponse)
def get_cases(
    search: Optional[str] = Query(default="", description="Search query across ID, Title, Victim, Wallets"),
    status: Optional[str] = Query(default="ALL", description="Filter by case status"),
    severity: Optional[str] = Query(default="ALL", description="Filter by severity level"),
    category: Optional[str] = Query(default="All Categories", description="Filter by crime category"),
    page: int = Query(default=1, ge=1, description="Page number"),
    limit: int = Query(default=8, ge=1, le=100, description="Items per page"),
    db: Session = Depends(get_db),
):
    """
    Lists investigation cases with multi-criteria search, status/severity/category filtering, and pagination.
    """
    return list_cases(
        db=db,
        search=search,
        status=status,
        severity=severity,
        category=category,
        page=page,
        limit=limit,
    )


@router.post("", response_model=CaseDetailSchema, status_code=status.HTTP_201_CREATED)
def create_new_case(
    payload: CreateCaseRequest,
    db: Session = Depends(get_db),
):
    """
    Registers a new cryptocurrency crime investigation case in the forensic database.
    """
    try:
        new_case = create_case(db=db, req=payload)
        return serialize_case(new_case)
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Failed to register case: {str(exc)}",
        )


@router.get("/{case_id}", response_model=CaseDetailSchema)
def get_case(
    case_id: str,
    db: Session = Depends(get_db),
):
    """
    Retrieves full case dossier by case ID, including suspect wallets, evidence items, and custody timeline.
    """
    case = get_case_by_id(db=db, case_id=case_id)
    if not case:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Case with ID '{case_id}' was not found in the forensic registry.",
        )
    return serialize_case(case)


@router.patch("/{case_id}/status")
def update_status(
    case_id: str,
    payload: StatusUpdateRequest,
    db: Session = Depends(get_db),
):
    """
    Updates case workflow status. Operational notes and authorizing investigator identity are mandatory.
    Automatically generates timeline entry and audit ledger record.
    """
    try:
        result = update_case_status(
            db=db,
            case_id=case_id,
            new_status=payload.status,
            notes=payload.notes,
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
            detail=f"Status update failed: {str(exc)}",
        )


@router.get("/{case_id}/evidence", response_model=List[EvidenceSchema])
def get_case_evidence(
    case_id: str,
    db: Session = Depends(get_db),
):
    """
    Lists all forensic evidence items linked to the designated case.
    """
    case = get_case_by_id(db=db, case_id=case_id)
    if not case:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Case with ID '{case_id}' not found.",
        )
    return list_case_evidence(db=db, case_id=case_id)


@router.get("/{case_id}/wallets", response_model=List[WalletSchema])
def get_case_wallets(
    case_id: str,
    db: Session = Depends(get_db),
):
    """
    Lists flagged suspect wallets and affiliated CEX accounts for a given case.
    """
    case = get_case_by_id(db=db, case_id=case_id)
    if not case:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Case with ID '{case_id}' not found.",
        )
    serialized = serialize_case(case)
    return serialized["wallets"]


@router.get("/{case_id}/exchange-matches", response_model=List[ExchangeMatchSchema])
def get_case_exchange_matches(
    case_id: str,
    db: Session = Depends(get_db),
):
    """
    Lists all centralized exchange (CEX) deposit match records for a case across its wallets.
    """
    case = get_case_by_id(db=db, case_id=case_id)
    if not case:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Case with ID '{case_id}' not found.",
        )
    serialized = serialize_case(case)
    matches = []
    for w in serialized["wallets"]:
        matches.extend(w.get("exchangeMatches", []))
    return matches


@router.get("/{case_id}/export")
def export_case(
    case_id: str,
    db: Session = Depends(get_db),
):
    """
    Exports complete case dossier as a downloadable JSON document.
    """
    case = get_case_by_id(db=db, case_id=case_id)
    if not case:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Case with ID '{case_id}' not found.",
        )
    data = serialize_case(case)
    return JSONResponse(
        content=data,
        headers={
            "Content-Disposition": f'attachment; filename="FORENSIC-DOSSIER-{case_id}.json"',
            "Content-Type": "application/json",
        },
    )
