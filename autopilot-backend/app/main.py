from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.database import Base, engine
from app.api.v1 import auth, tenant, policies, compliance
import app.models.domain  # noqa: F401 — ensures models are registered with Base

# Auto-create tables (idempotent in development; use Alembic in production)
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="AI Compliance Autopilot API",
    description="Enterprise AI Governance, Risk & Compliance SaaS Backend",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Health Check ───────────────────────────────────────────────────────────────
@app.get("/health", tags=["System"])
def health_check():
    return {"status": "healthy", "service": "AI Compliance Autopilot API", "version": "1.0.0"}


# ── Routers ────────────────────────────────────────────────────────────────────
app.include_router(auth.router, prefix="/api/v1/auth", tags=["Authentication"])
app.include_router(tenant.router, prefix="/api/v1/tenant", tags=["Tenant"])
app.include_router(policies.router, prefix="/api/v1/policies", tags=["Policies"])
app.include_router(compliance.router, prefix="/api/v1/compliance", tags=["Compliance GRC"])
