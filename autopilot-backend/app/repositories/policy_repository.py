import uuid
from datetime import datetime, timezone
from sqlalchemy.orm import Session
from app.models.domain import PolicyAnalysisResult


class PolicyRepository:
    """
    Data access layer for policy analysis results.
    All queries run inside an RLS-scoped session — tenant isolation is automatic.
    """

    def __init__(self, db: Session):
        self.db = db

    def save_analysis(
        self,
        tenant_id: str,
        user_id: str,
        policy_text: str,
        policy_hash: str,
        ai_result: dict,
    ) -> PolicyAnalysisResult:
        record = PolicyAnalysisResult(
            id=uuid.uuid4(),
            tenant_id=uuid.UUID(tenant_id),
            user_id=uuid.UUID(user_id),
            policy_text=policy_text,
            policy_hash=policy_hash,
            risk_score=ai_result["risk_score"],
            risk_level=ai_result["risk_level"],
            detected_gaps=ai_result.get("detected_gaps", []),
            recommendations=ai_result.get("recommendations", []),
            ai_result_json=ai_result,
            created_at=datetime.now(timezone.utc),
        )
        self.db.add(record)
        self.db.commit()
        return record

    def get_by_id(self, analysis_id: str) -> PolicyAnalysisResult | None:
        return (
            self.db.query(PolicyAnalysisResult)
            .filter(PolicyAnalysisResult.id == uuid.UUID(analysis_id))
            .first()
        )

    def list_for_tenant(self, limit: int = 20) -> list[PolicyAnalysisResult]:
        """RLS automatically filters to current tenant — no explicit WHERE needed."""
        return (
            self.db.query(PolicyAnalysisResult)
            .order_by(PolicyAnalysisResult.created_at.desc())
            .limit(limit)
            .all()
        )
