"""
Database session management, table initialization, and idempotent demo data seeding.
Uses SQLite via SQLAlchemy with thread-safety settings.
"""

import os
import json
from datetime import datetime, timezone
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, Session

from app.models import (
    Base,
    Case,
    Wallet,
    ExchangeMatch,
    Evidence,
    TimelineEvent,
    AuditLog,
    FreezeRequest,
)
from app.seed_data import INITIAL_CASES, INITIAL_AUDIT_LOGS

DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./cryptotrace.db")

engine = create_engine(
    DATABASE_URL,
    connect_args={"check_same_thread": False} if "sqlite" in DATABASE_URL else {},
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


def get_db():
    """
    FastAPI dependency that yields an independent database session per request.
    """
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def seed_demo_data(db: Session) -> bool:
    """
    Seeds initial demo cases, wallets, exchange matches, evidence, and audit logs.
    Idempotent: will not create duplicate entries if cases already exist.
    """
    existing_count = db.query(Case).count()
    if existing_count > 0:
        return False

    now = datetime.now(timezone.utc)

    # 1. Seed Cases
    for c_data in INITIAL_CASES:
        victim = c_data["victim"]
        case = Case(
            id=c_data["id"],
            title=c_data["title"],
            category=c_data["category"],
            severity=c_data["severity"],
            status=c_data["status"],
            assigned_officer=c_data["assignedOfficer"],
            reported_date=c_data["reportedDate"],
            victim_name=victim["name"],
            victim_email=victim["email"],
            victim_country=victim["country"],
            victim_loss_fiat=victim["lossFiat"],
            victim_loss_usd=victim.get("lossUsd", 0.0),
            victim_crypto_loss=victim["cryptoLoss"],
            victim_description=victim["description"],
            is_demo=True,
            created_at=now,
            updated_at=now,
        )
        db.add(case)
        db.flush()

        # Wallets and Exchange Matches
        for w_data in c_data.get("wallets", []):
            wallet = Wallet(
                case_id=case.id,
                address=w_data["address"],
                chain=w_data["chain"],
                risk_score=w_data.get("riskScore", 50),
                risk_level=w_data.get("riskLevel", "MEDIUM"),
                balance=w_data.get("balance", "0"),
                tags=json.dumps(w_data.get("tags", [])),
                is_demo=True,
                created_at=now,
            )
            db.add(wallet)
            db.flush()

            for m_data in w_data.get("exchangeMatches", []):
                match = ExchangeMatch(
                    wallet_id=wallet.id,
                    case_id=case.id,
                    exchange=m_data["exchange"],
                    match_type=m_data["matchType"],
                    kyc_status=m_data["kycStatus"],
                    jurisdiction=m_data["jurisdiction"],
                    freeze_status=m_data.get("freezeStatus", "Not Requested"),
                    freeze_ref=m_data.get("freezeRef"),
                    matched_at=m_data["matchedAt"],
                    is_demo=True,
                    created_at=now,
                )
                db.add(match)

        # Evidence
        for e_data in c_data.get("evidence", []):
            evidence = Evidence(
                id=e_data["id"],
                case_id=case.id,
                type=e_data["type"],
                title=e_data["title"],
                details=e_data["details"],
                explorer_url=e_data.get("explorerUrl"),
                submitted_date=e_data["submittedDate"],
                status=e_data.get("status", "PENDING"),
                reviewer_note=e_data.get("reviewerNote"),
                reviewed_by=e_data.get("reviewedBy"),
                reviewed_at=e_data.get("reviewedAt"),
                is_demo=True,
                created_at=now,
            )
            db.add(evidence)

        # Timeline
        for t_data in c_data.get("timeline", []):
            timeline_ev = TimelineEvent(
                case_id=case.id,
                timestamp=t_data["timestamp"],
                actor=t_data["actor"],
                event=t_data["event"],
                created_at=now,
            )
            db.add(timeline_ev)

    # 2. Seed Audit Logs
    for a_data in INITIAL_AUDIT_LOGS:
        audit_entry = AuditLog(
            id=a_data["id"],
            timestamp=a_data["timestamp"],
            case_id=a_data["caseId"],
            actor=a_data["actor"],
            action=a_data["action"],
            badge_type=a_data.get("badgeType", "info"),
            summary=a_data["summary"],
            details=a_data["details"],
            verification_hash=a_data["verificationHash"],
            is_demo=True,
            created_at=now,
        )
        db.add(audit_entry)

    db.commit()
    return True


def reset_demo_data(db: Session) -> bool:
    """
    Clears all tables and re-seeds the default demo state.
    Used by the frontend 'Reset Demo Data' control.
    """
    db.query(FreezeRequest).delete()
    db.query(AuditLog).delete()
    db.query(TimelineEvent).delete()
    db.query(Evidence).delete()
    db.query(ExchangeMatch).delete()
    db.query(Wallet).delete()
    db.query(Case).delete()
    db.commit()

    seed_demo_data(db)
    return True


def init_db():
    """
    Creates tables if they don't exist and seeds initial demo data.
    """
    Base.metadata.create_all(bind=engine)
    with SessionLocal() as db:
        seed_demo_data(db)
