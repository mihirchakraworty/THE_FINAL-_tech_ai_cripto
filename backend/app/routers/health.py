"""
Health check router.
"""

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import text

from app.database import get_db
from app.schemas import HealthCheckSchema
from app.services import get_utc_now

router = APIRouter(prefix="", tags=["Health"])


@router.get("/health", response_model=HealthCheckSchema)
def health_check(db: Session = Depends(get_db)):
    """
    Returns API health status, database connectivity verification, and system metadata.
    """
    try:
        db.execute(text("SELECT 1"))
        db_status = "connected"
    except Exception as exc:
        db_status = f"unhealthy: {exc}"

    return {
        "status": "ok" if db_status == "connected" else "degraded",
        "service": "CryptoTrace AI Module 6 Investigator / Admin Backend",
        "timestamp": get_utc_now(),
        "database": db_status,
        "environment": "development",
        "version": "1.0.0",
    }
