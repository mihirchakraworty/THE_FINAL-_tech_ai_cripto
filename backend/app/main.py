"""
CryptoTrace AI — Module 6 Investigator / Admin Panel Backend
FastAPI application entry point, CORS middleware configuration, and router registration.
"""

import os
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import init_db
from app.routers import health, cases, evidence, freeze, audit, stats, intelligence, forensics


@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    Application lifespan context manager: initializes database tables
    and seeds initial demo records idempotently on startup.
    """
    init_db()
    yield


app = FastAPI(
    title="CryptoTrace AI — Module 6 Investigator / Admin API",
    description=(
        "Backend forensic intelligence engine supporting cryptocurrency crime case tracking, "
        "evidence admissibility reviews, centralized exchange (CEX) asset freeze coordination, "
        "and immutable audit trail accounting."
    ),
    version="1.0.0",
    lifespan=lifespan,
)

# -------------------------------------------------------------
# CORS Configuration
# -------------------------------------------------------------
cors_origins_env = os.getenv(
    "CORS_ORIGINS",
    "http://localhost:5173,http://127.0.0.1:5173,http://localhost:5174,http://127.0.0.1:5174,http://localhost:4173,http://127.0.0.1:4173",
)
allowed_origins = [orig.strip() for orig in cors_origins_env.split(",") if orig.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PATCH", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["*"],
)

# -------------------------------------------------------------
# Router Inclusions
# -------------------------------------------------------------
# Mount under /api prefix for API consistency
app.include_router(health.router, prefix="/api")
app.include_router(cases.router, prefix="/api")
app.include_router(evidence.router, prefix="/api")
app.include_router(freeze.router, prefix="/api")
app.include_router(audit.router, prefix="/api")
app.include_router(stats.router, prefix="/api")
app.include_router(intelligence.router, prefix="/api")
app.include_router(forensics.router, prefix="/api")

# Also mount health directly at /health
app.include_router(health.router)


@app.get("/")
def root_index():
    """
    Root informational endpoint.
    """
    return {
        "service": "CryptoTrace AI Module 6 Investigator / Admin API",
        "status": "online",
        "documentation": "/docs",
        "health": "/api/health",
        "version": "1.0.0",
    }
