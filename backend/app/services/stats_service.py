"""
Dashboard metrics and intelligence telemetry calculations.
"""

from typing import Dict, Any
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.models import Case, Wallet, ExchangeMatch


def get_dashboard_metrics(db: Session) -> Dict[str, Any]:
    """Calculates live forensic telemetry for the Investigator overview cards."""
    total_cases = db.query(Case).count()
    under_review = db.query(Case).filter(Case.status == "UNDER_REVIEW").count()
    in_progress = db.query(Case).filter(Case.status == "IN_PROGRESS").count()
    escalated = db.query(Case).filter(Case.status == "ESCALATED").count()
    freeze_actions = (
        db.query(Case)
        .filter(Case.status.in_(("FREEZE_REQUESTED", "FROZEN")))
        .count()
    )
    resolved = (
        db.query(Case)
        .filter(Case.status.in_(("RESOLVED", "CLOSED")))
        .count()
    )
    critical_cases = db.query(Case).filter(Case.severity == "CRITICAL").count()

    total_wallets = db.query(Wallet).count()
    total_matches = db.query(ExchangeMatch).count()

    # Sum of estimated losses
    loss_sum = db.query(func.sum(Case.victim_loss_usd)).scalar() or 0.0
    estimated_loss_usd = f"${loss_sum:,.2f}"

    return {
        "totalCases": total_cases,
        "activeInvestigations": under_review + in_progress + escalated,
        "criticalCases": critical_cases,
        "underReview": under_review,
        "freezeActions": freeze_actions,
        "resolved": resolved,
        "totalWalletsFlagged": total_wallets,
        "exchangeMatchesFound": total_matches,
        "estimatedLossUsd": estimated_loss_usd,
    }
