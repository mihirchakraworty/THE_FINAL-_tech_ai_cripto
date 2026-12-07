"""
Audit log router: chronological ledger inspection and forensic accountability trail.
"""

from typing import List, Optional
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas import AuditLogSchema
from app.services.audit_service import list_audit_logs

router = APIRouter(prefix="/audit-logs", tags=["Audit Log"])


@router.get("", response_model=List[AuditLogSchema])
def get_audit_logs(
    action_type: Optional[str] = Query(default="ALL", alias="actionType", description="Filter by action type"),
    search_query: Optional[str] = Query(default="", alias="searchQuery", description="Search across case ID, actor, summary, details"),
    limit: int = Query(default=50, ge=1, le=500, description="Max logs to return"),
    db: Session = Depends(get_db),
):
    """
    Retrieves chronological forensic ledger entries with filtering and search capabilities.
    """
    return list_audit_logs(
        db=db,
        action_type=action_type,
        search_query=search_query,
        limit=limit,
    )
