"""
Pydantic schemas for request validation and response serialization.
Uses camelCase field aliases or mapping to ensure 100% compatibility
with existing React frontend components and services.
"""

from typing import List, Optional
from pydantic import BaseModel, Field, ConfigDict, field_validator


# -------------------------------------------------------------
# Victim Schemas
# -------------------------------------------------------------
class VictimSchema(BaseModel):
    name: str
    email: str
    country: str
    lossFiat: str
    cryptoLoss: str
    description: str

    model_config = ConfigDict(populate_by_name=True)


# -------------------------------------------------------------
# Exchange Match Schemas
# -------------------------------------------------------------
class ExchangeMatchSchema(BaseModel):
    id: Optional[int] = None
    exchange: str
    matchType: str
    kycStatus: str
    jurisdiction: str
    freezeStatus: str = "Not Requested"
    freezeRef: Optional[str] = None
    matchedAt: str
    isDemo: bool = True

    model_config = ConfigDict(populate_by_name=True)


class CreateExchangeMatchRequest(BaseModel):
    exchange: str
    matchType: str
    kycStatus: str
    jurisdiction: str
    freezeStatus: str = "Not Requested"
    freezeRef: Optional[str] = None
    matchedAt: Optional[str] = None


# -------------------------------------------------------------
# Wallet Schemas
# -------------------------------------------------------------
class WalletSchema(BaseModel):
    address: str
    chain: str
    riskScore: int = 50
    riskLevel: str = "MEDIUM"
    balance: str = "0"
    tags: List[str] = Field(default_factory=list)
    exchangeMatches: List[ExchangeMatchSchema] = Field(default_factory=list)

    model_config = ConfigDict(populate_by_name=True)


class CreateWalletRequest(BaseModel):
    address: str
    chain: str
    riskScore: Optional[int] = 50
    riskLevel: Optional[str] = "MEDIUM"
    balance: Optional[str] = "0"
    tags: List[str] = Field(default_factory=list)
    exchangeMatches: List[CreateExchangeMatchRequest] = Field(default_factory=list)


# -------------------------------------------------------------
# Evidence Schemas
# -------------------------------------------------------------
class EvidenceSchema(BaseModel):
    id: str
    type: str
    title: str
    details: str
    explorerUrl: Optional[str] = None
    submittedDate: str
    status: str = "PENDING"
    reviewerNote: Optional[str] = None
    reviewedBy: Optional[str] = None
    reviewedAt: Optional[str] = None
    isDemo: bool = True

    model_config = ConfigDict(populate_by_name=True)


class CreateEvidenceRequest(BaseModel):
    id: Optional[str] = None
    type: str
    title: str
    details: str
    explorerUrl: Optional[str] = None
    submittedDate: Optional[str] = None


class EvidenceVerdictRequest(BaseModel):
    verdict: str = Field(..., description="Must be APPROVED or REJECTED")
    justification: str = Field(..., min_length=3, description="Mandatory forensic rationale")
    officer: Optional[str] = "Inspector K. Vance"

    @field_validator("verdict")
    @classmethod
    def validate_verdict(cls, v: str) -> str:
        upper = v.upper().strip()
        if upper not in ("APPROVED", "REJECTED"):
            raise ValueError("Verdict must be either APPROVED or REJECTED")
        return upper

    @field_validator("justification")
    @classmethod
    def validate_justification(cls, v: str) -> str:
        trimmed = v.strip()
        if not trimmed:
            raise ValueError("Forensic justification note cannot be empty")
        return trimmed


# -------------------------------------------------------------
# Timeline Schemas
# -------------------------------------------------------------
class TimelineItemSchema(BaseModel):
    timestamp: str
    actor: str
    event: str

    model_config = ConfigDict(populate_by_name=True)


# -------------------------------------------------------------
# Case Schemas
# -------------------------------------------------------------
class CaseDetailSchema(BaseModel):
    id: str
    title: str
    category: str
    severity: str
    status: str
    assignedOfficer: str
    reportedDate: str
    victim: VictimSchema
    wallets: List[WalletSchema] = Field(default_factory=list)
    evidence: List[EvidenceSchema] = Field(default_factory=list)
    timeline: List[TimelineItemSchema] = Field(default_factory=list)
    isDemo: bool = True

    model_config = ConfigDict(populate_by_name=True)


class CaseListResponse(BaseModel):
    cases: List[CaseDetailSchema]
    totalCount: int
    totalPages: int
    currentPage: int


class CreateCaseRequest(BaseModel):
    id: Optional[str] = None
    title: str = Field(..., min_length=3)
    category: str = Field(..., min_length=2)
    severity: str = Field(default="MEDIUM")
    status: str = Field(default="UNDER_REVIEW")
    assignedOfficer: Optional[str] = "Inspector K. Vance (Cyber Crimes Unit)"
    victim: VictimSchema
    wallets: List[CreateWalletRequest] = Field(default_factory=list)
    evidence: List[CreateEvidenceRequest] = Field(default_factory=list)


class StatusUpdateRequest(BaseModel):
    status: str = Field(..., description="Target case status")
    notes: str = Field(..., min_length=3, description="Mandatory operational notes")
    officer: Optional[str] = "Inspector K. Vance"

    @field_validator("status")
    @classmethod
    def validate_status(cls, v: str) -> str:
        valid_statuses = {
            "UNDER_REVIEW",
            "IN_PROGRESS",
            "ESCALATED",
            "FREEZE_REQUESTED",
            "FROZEN",
            "RESOLVED",
            "CLOSED",
        }
        upper = v.upper().strip()
        if upper not in valid_statuses:
            raise ValueError(f"Invalid status: {v}. Must be one of {valid_statuses}")
        return upper

    @field_validator("notes")
    @classmethod
    def validate_notes(cls, v: str) -> str:
        trimmed = v.strip()
        if not trimmed:
            raise ValueError("Operational notes cannot be empty")
        return trimmed


# -------------------------------------------------------------
# Freeze Request Schemas
# -------------------------------------------------------------
class FreezeRequestCreate(BaseModel):
    caseId: str = Field(..., min_length=1)
    walletAddress: str = Field(..., min_length=1)
    exchangeName: str = Field(..., min_length=1)
    officerName: Optional[str] = "Inspector K. Vance"


class FreezeRequestResponse(BaseModel):
    updatedCase: CaseDetailSchema
    refId: str
    logEntry: dict
    isSimulated: bool = True
    disclaimer: str = "SIMULATED DEMO: No real cryptocurrency exchanges were contacted."


# -------------------------------------------------------------
# Audit Log Schemas
# -------------------------------------------------------------
class AuditLogSchema(BaseModel):
    id: str
    timestamp: str
    caseId: str
    actor: str
    action: str
    badgeType: str
    summary: str
    details: str
    verificationHash: str
    isDemo: bool = True

    model_config = ConfigDict(populate_by_name=True)


# -------------------------------------------------------------
# Dashboard Stats Schemas
# -------------------------------------------------------------
class DashboardStatsSchema(BaseModel):
    totalCases: int
    activeInvestigations: int
    criticalCases: int
    underReview: int
    freezeActions: int
    resolved: int
    totalWalletsFlagged: int
    exchangeMatchesFound: int
    estimatedLossUsd: str


# -------------------------------------------------------------
# Health Check Schema
# -------------------------------------------------------------
class HealthCheckSchema(BaseModel):
    status: str
    service: str
    timestamp: str
    database: str
    environment: str
    version: str
