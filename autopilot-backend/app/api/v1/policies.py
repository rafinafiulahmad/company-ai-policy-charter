import sys
import os
import logging
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.api.dependencies import get_tenant_db, get_current_user_payload
from app.repositories.policy_repository import PolicyRepository
from app.services.ai_scanner import ai_scanner
from app.schemas.policy_schemas import (
    PolicyAnalyzeRequest,
    PolicyAnalyzeResponse,
    PolicyListItem,
    GapItem,
    RecommendationItem,
    FrameworkScores,
    GRCComplianceReport,
    GRCFrameworkBreakdown,
    NISTBreakdown,
    UmeaBreakdown,
)

# Allow importing grc_engine from the workspace root
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "../../../..")))
from grc_engine import GlobalGRCEngine

_grc_engine = GlobalGRCEngine()

router = APIRouter()
logger = logging.getLogger(__name__)


# ── POST /api/v1/policies/analyze ─────────────────────────────────────────────
@router.post(
    "/analyze",
    response_model=PolicyAnalyzeResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Analyze an AI policy document for compliance gaps",
)
async def analyze_policy(
    body: PolicyAnalyzeRequest,
    db: Session = Depends(get_tenant_db),
    payload: dict = Depends(get_current_user_payload),
):
    """
    Submits a policy document for AI analysis.
    - Validates input
    - Sends to GPT-4o with structured compliance prompt
    - Stores result in DB (RLS-isolated to tenant)
    - Returns structured compliance report
    """
    tenant_id = payload["tenant_id"]
    user_id = payload["user_id"]

    # 1. Hash the policy text (integrity proof)
    policy_hash = ai_scanner.hash_policy(body.policy_text)

    # 2. Run AI analysis
    try:
        ai_result = await ai_scanner.analyze(body.policy_text)
    except Exception as e:
        logger.error("AI scanning failed: %s", e)
        # Fallback heuristic analysis as safe fallback response
        ai_result = ai_scanner._fallback_analyze(body.policy_text, f"Unexpected error: {str(e)}")

    # 3. Persist to database (RLS-enforced session)
    repo = PolicyRepository(db)
    try:
        record = repo.save_analysis(
            tenant_id=tenant_id,
            user_id=user_id,
            policy_text=body.policy_text,
            policy_hash=policy_hash,
            ai_result=ai_result,
        )
    except Exception as e:
        logger.error("DB save failed for tenant %s: %s", tenant_id, e)
        raise HTTPException(status_code=500, detail="Failed to persist analysis result.")

    # 4. Run GRC Engine (NIST AI RMF + Umeå dimensions)
    grc_report = None
    try:
        raw_grc = _grc_engine.analyze_policy_text(body.policy_text)
        grc_report = GRCComplianceReport(
            global_compliance_score=raw_grc["global_compliance_score"],
            risk_tier=raw_grc["risk_tier"],
            breakdown=GRCFrameworkBreakdown(
                nist_framework=NISTBreakdown(
                    validity_reliability=raw_grc["breakdown"]["nist_framework"]["validity_reliability"],
                    explainability_transparency=raw_grc["breakdown"]["nist_framework"]["explainability_transparency"],
                ),
                umea_framework=UmeaBreakdown(
                    human_agency_oversight=raw_grc["breakdown"]["umea_framework"]["human_agency_oversight"],
                    wellbeing_inclusivity=raw_grc["breakdown"]["umea_framework"]["wellbeing_inclusivity"],
                ),
            ),
            evidence=raw_grc["evidence"],
        )
    except Exception as grc_err:
        logger.warning("GRC Engine analysis failed: %s", grc_err)

    # 5. Build structured response
    gaps = [GapItem(**g) for g in ai_result.get("detected_gaps", [])]
    recs = [RecommendationItem(**r) for r in ai_result.get("recommendations", [])]
    fw_raw = ai_result.get("framework_scores")
    fw_scores = FrameworkScores(**fw_raw) if fw_raw else None

    return PolicyAnalyzeResponse(
        analysis_id=str(record.id),
        risk_score=record.risk_score,
        risk_level=record.risk_level,
        compliance_summary=ai_result.get("compliance_summary"),
        detected_gaps=gaps,
        recommendations=recs,
        framework_scores=fw_scores,
        grc_report=grc_report,
        policy_hash=record.policy_hash,
        created_at=record.created_at.isoformat(),
        raw_ai_response=ai_result.get("raw_ai_response"),
    )


# ── GET /api/v1/policies/analyses ─────────────────────────────────────────────
@router.get(
    "/analyses",
    response_model=list[PolicyListItem],
    summary="List past policy analyses for current tenant",
)
def list_analyses(
    db: Session = Depends(get_tenant_db),
    payload: dict = Depends(get_current_user_payload),
):
    """
    Returns the 20 most recent analyses for the authenticated tenant.
    RLS automatically prevents cross-tenant data access.
    """
    repo = PolicyRepository(db)
    records = repo.list_for_tenant(limit=20)
    return [
        PolicyListItem(
            analysis_id=str(r.id),
            risk_score=r.risk_score,
            risk_level=r.risk_level,
            policy_hash=r.policy_hash,
            created_at=r.created_at.isoformat(),
        )
        for r in records
    ]


# ── GET /api/v1/policies/analyses/{id} ────────────────────────────────────────
@router.get(
    "/analyses/{analysis_id}",
    response_model=PolicyAnalyzeResponse,
    summary="Fetch a single analysis result by ID",
)
def get_analysis(
    analysis_id: str,
    db: Session = Depends(get_tenant_db),
    payload: dict = Depends(get_current_user_payload),
):
    repo = PolicyRepository(db)
    record = repo.get_by_id(analysis_id)
    if not record:
        raise HTTPException(status_code=404, detail="Analysis not found.")

    ai = record.ai_result_json
    gaps = [GapItem(**g) for g in ai.get("detected_gaps", [])]
    recs = [RecommendationItem(**r) for r in ai.get("recommendations", [])]
    fw_raw = ai.get("framework_scores")
    fw_scores = FrameworkScores(**fw_raw) if fw_raw else None

    return PolicyAnalyzeResponse(
        analysis_id=str(record.id),
        risk_score=record.risk_score,
        risk_level=record.risk_level,
        compliance_summary=ai.get("compliance_summary"),
        detected_gaps=gaps,
        recommendations=recs,
        framework_scores=fw_scores,
        policy_hash=record.policy_hash,
        created_at=record.created_at.isoformat(),
        raw_ai_response=ai.get("raw_ai_response"),
    )
