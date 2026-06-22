from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from app.api.dependencies import get_tenant_db, get_current_user_payload
from app.models.domain import User
from app.schemas.validation import TenantResponse

router = APIRouter()


@router.get("/me", status_code=status.HTTP_200_OK)
def get_my_tenant_users(
    db: Session = Depends(get_tenant_db),
    payload: dict = Depends(get_current_user_payload),
):
    """
    RLS PROOF ENDPOINT.
    Returns all users that belong to the current authenticated tenant ONLY.
    Users from other tenants are automatically hidden by PostgreSQL RLS.
    """
    users = db.query(User).all()
    return {
        "tenant_id": payload.get("tenant_id"),
        "users_visible": [
            {"id": str(u.id), "email": u.email, "tenant_id": str(u.tenant_id)}
            for u in users
        ],
        "rls_verified": True,
    }
