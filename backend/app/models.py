"""
SQLAlchemy ORM models for CryptoTrace AI Module 6 (Investigator / Admin Panel).
All tables support SQLite persistence for cases, wallets, exchange matches,
evidence, custody timelines, audit logs, and simulated freeze requests.
"""

from datetime import datetime, timezone
from sqlalchemy import (
    Column,
    String,
    Integer,
    Float,
    Boolean,
    Text,
    DateTime,
    ForeignKey,
)
from sqlalchemy.orm import declarative_base, relationship

Base = declarative_base()


def utc_now():
    return datetime.now(timezone.utc)


class Case(Base):
    __tablename__ = "cases"

    id = Column(String(64), primary_key=True, index=True)
    title = Column(String(255), nullable=False, index=True)
    category = Column(String(128), nullable=False, index=True)
    severity = Column(String(32), nullable=False, index=True)
    status = Column(String(32), nullable=False, index=True)
    assigned_officer = Column(String(128), nullable=False)
    reported_date = Column(String(64), nullable=False)

    # Victim profile
    victim_name = Column(String(128), nullable=False)
    victim_email = Column(String(128), nullable=False)
    victim_country = Column(String(128), nullable=False)
    victim_loss_fiat = Column(String(64), nullable=False)
    victim_loss_usd = Column(Float, default=0.0)
    victim_crypto_loss = Column(String(128), nullable=False)
    victim_description = Column(Text, nullable=False)

    is_demo = Column(Boolean, default=True)
    created_at = Column(DateTime, default=utc_now)
    updated_at = Column(DateTime, default=utc_now, onupdate=utc_now)

    # Relationships
    wallets = relationship(
        "Wallet",
        back_populates="case",
        cascade="all, delete-orphan",
        order_by="Wallet.id",
    )
    evidence = relationship(
        "Evidence",
        back_populates="case",
        cascade="all, delete-orphan",
        order_by="Evidence.id",
    )
    timeline = relationship(
        "TimelineEvent",
        back_populates="case",
        cascade="all, delete-orphan",
        order_by="TimelineEvent.id",
    )


class Wallet(Base):
    __tablename__ = "wallets"

    id = Column(Integer, primary_key=True, autoincrement=True)
    case_id = Column(
        String(64), ForeignKey("cases.id", ondelete="CASCADE"), nullable=False, index=True
    )
    address = Column(String(128), nullable=False, index=True)
    chain = Column(String(64), nullable=False)
    risk_score = Column(Integer, default=50)
    risk_level = Column(String(32), default="MEDIUM")
    balance = Column(String(64), default="0")
    tags = Column(Text, default="[]")  # JSON encoded list of strings
    is_demo = Column(Boolean, default=True)
    created_at = Column(DateTime, default=utc_now)

    # Relationships
    case = relationship("Case", back_populates="wallets")
    exchange_matches = relationship(
        "ExchangeMatch",
        back_populates="wallet",
        cascade="all, delete-orphan",
        order_by="ExchangeMatch.id",
    )


class ExchangeMatch(Base):
    __tablename__ = "exchange_matches"

    id = Column(Integer, primary_key=True, autoincrement=True)
    wallet_id = Column(
        Integer, ForeignKey("wallets.id", ondelete="CASCADE"), nullable=False, index=True
    )
    case_id = Column(String(64), nullable=False, index=True)
    exchange = Column(String(64), nullable=False, index=True)
    match_type = Column(String(128), nullable=False)
    kyc_status = Column(String(64), nullable=False)
    jurisdiction = Column(String(64), nullable=False)
    freeze_status = Column(String(64), default="Not Requested")
    freeze_ref = Column(String(128), nullable=True)
    matched_at = Column(String(64), nullable=False)
    is_demo = Column(Boolean, default=True)
    created_at = Column(DateTime, default=utc_now)

    # Relationship
    wallet = relationship("Wallet", back_populates="exchange_matches")


class Evidence(Base):
    __tablename__ = "evidence"

    id = Column(String(64), primary_key=True, index=True)
    case_id = Column(
        String(64), ForeignKey("cases.id", ondelete="CASCADE"), nullable=False, index=True
    )
    type = Column(String(64), nullable=False)
    title = Column(String(255), nullable=False)
    details = Column(Text, nullable=False)
    explorer_url = Column(String(512), nullable=True)
    submitted_date = Column(String(64), nullable=False)
    status = Column(String(32), default="PENDING", index=True)  # PENDING, APPROVED, REJECTED
    reviewer_note = Column(Text, nullable=True)
    reviewed_by = Column(String(128), nullable=True)
    reviewed_at = Column(String(64), nullable=True)
    is_demo = Column(Boolean, default=True)
    created_at = Column(DateTime, default=utc_now)

    # Relationship
    case = relationship("Case", back_populates="evidence")


class TimelineEvent(Base):
    __tablename__ = "timeline_events"

    id = Column(Integer, primary_key=True, autoincrement=True)
    case_id = Column(
        String(64), ForeignKey("cases.id", ondelete="CASCADE"), nullable=False, index=True
    )
    timestamp = Column(String(64), nullable=False)
    actor = Column(String(128), nullable=False)
    event = Column(Text, nullable=False)
    created_at = Column(DateTime, default=utc_now)

    # Relationship
    case = relationship("Case", back_populates="timeline")


class AuditLog(Base):
    __tablename__ = "audit_logs"

    id = Column(String(64), primary_key=True, index=True)
    timestamp = Column(String(64), nullable=False)
    case_id = Column(String(64), nullable=False, index=True)
    actor = Column(String(128), nullable=False)
    action = Column(String(64), nullable=False, index=True)
    badge_type = Column(String(32), default="info")
    summary = Column(Text, nullable=False)
    details = Column(Text, nullable=False)
    verification_hash = Column(String(64), nullable=False)
    is_demo = Column(Boolean, default=True)
    created_at = Column(DateTime, default=utc_now)


class FreezeRequest(Base):
    __tablename__ = "freeze_requests"

    id = Column(Integer, primary_key=True, autoincrement=True)
    case_id = Column(String(64), nullable=False, index=True)
    wallet_address = Column(String(128), nullable=False, index=True)
    exchange_name = Column(String(64), nullable=False, index=True)
    officer_name = Column(String(128), nullable=False)
    reference_id = Column(String(128), nullable=False, unique=True)
    status = Column(String(64), default="Freeze Requested")
    requested_at = Column(String(64), nullable=False)
    is_simulated = Column(Boolean, default=True)
    created_at = Column(DateTime, default=utc_now)
