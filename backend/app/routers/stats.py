"""
Dashboard telemetry and demo lifecycle router.
"""

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db, reset_demo_data
from app.schemas import DashboardStatsSchema
from app.services.stats_service import get_dashboard_metrics

router = APIRouter(tags=["Stats & Demo"])


@router.get("/stats", response_model=DashboardStatsSchema)
def get_stats(db: Session = Depends(get_db)):
    """
    Computes high-level aggregated forensic dashboard metrics for active cases,
    flagged losses, exchange matches, and asset freeze orders.
    """
    return get_dashboard_metrics(db=db)


@router.post("/demo/reset")
def reset_database_demo_state(db: Session = Depends(get_db)):
    """
    Resets the SQLite database back to its clean initial forensic demo state.
    Purges any runtime modifications, reapplies baseline case seed data,
    and reinstates initial audit records.
    """
    reset_demo_data(db=db)
    return {
        "message": "Forensic demo database restored to clean initial state.",
        "status": "reset",
    }
