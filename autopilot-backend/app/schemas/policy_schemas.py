from typing import Optional, List, Dict, Any
from pydantic import BaseModel, Field


# ── Policy Analysis Schemas ────────────────────────────────────────────────────
class PolicyAnalyzeRequest(BaseModel):
    policy_text: str = Field(..., min_length=50, max_length=15000, description="Raw policy document text to analyze.")
    metadata: Optional[dict] = Field(default=None, description="Optional context (e.g., industry, org size).")


class GapItem(BaseModel):
    gap_id: str
    title: str
    severity: str
    framework: str
    description: str
    article_reference: Optional[str] = None


class RecommendationItem(BaseModel):
    rec_id: str
    title: str
    priority: str
    action: str
    addresses_gap: Optional[str] = None


class FrameworkScores(BaseModel):
    iso_42001: int
    eu_ai_act: int
    nist_ai_rmf: int
    gdpr_ccpa: Optional[int] = None


# ── NIST AI RMF + Umeå GRC Engine Schemas ─────────────────────────────────────
class NISTBreakdown(BaseModel):
    validity_reliability: float
    explainability_transparency: float


class UmeaBreakdown(BaseModel):
    human_agency_oversight: float
    wellbeing_inclusivity: float


class GRCFrameworkBreakdown(BaseModel):
    nist_framework: NISTBreakdown
    umea_framework: UmeaBreakdown


class GRCComplianceReport(BaseModel):
    global_compliance_score: float
    risk_tier: str
    breakdown: GRCFrameworkBreakdown
    evidence: Dict[str, List[str]]


class PolicyAnalyzeResponse(BaseModel):
    analysis_id: str
    risk_score: int                          # 0–100
    risk_level: str                          # LOW / MEDIUM / HIGH / CRITICAL
    compliance_summary: Optional[str]
    detected_gaps: List[GapItem]
    recommendations: List[RecommendationItem]
    framework_scores: Optional[FrameworkScores]
    grc_report: Optional[GRCComplianceReport] = None  # NIST AI RMF + Umeå evaluation
    policy_hash: str
    created_at: str
    raw_ai_response: Optional[str] = None

    class Config:
        from_attributes = True


class PolicyListItem(BaseModel):
    analysis_id: str
    risk_score: int
    risk_level: str
    policy_hash: str
    created_at: str

