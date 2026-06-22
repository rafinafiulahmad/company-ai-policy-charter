import uuid as _uuid
import re
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session
from sqlalchemy import text
from app.core.database import SessionLocal
from app.core.security import decode_access_token

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/v1/auth/login")

_UUID_RE = re.compile(
    r"^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$",
    re.IGNORECASE,
)


def _validate_tenant_id(tenant_id: str) -> str:
    """
    Validates that tenant_id is a well-formed UUID string.
    Prevents SQL injection via SET LOCAL by strictly enforcing format
    before the value is interpolated into the session variable command.
    """
    if not tenant_id or not _UUID_RE.match(tenant_id):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Invalid tenant context in JWT.",
        )
    # Normalize to canonical lowercase UUID form
    return str(_uuid.UUID(tenant_id))


def get_current_user_payload(token: str = Depends(oauth2_scheme)) -> dict:
    payload = decode_access_token(token)
    if not payload:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token.",
            headers={"WWW-Authenticate": "Bearer"},
        )
    return payload


def get_tenant_db(payload: dict = Depends(get_current_user_payload)):
    """
    Secure RLS-isolated database session dependency.

    Security guarantees (SOC 2 / ISO 27001):
    ─────────────────────────────────────────
    1. JWT payload is verified and decoded by `decode_access_token` before arriving here.
    2. `tenant_id` is UUID-validated via strict regex before being set in the session,
       preventing SQL injection even if the JWT were somehow forged.
    3. `SET LOCAL app.current_tenant_id` scopes the variable to the current
       PostgreSQL transaction only — it cannot persist beyond the request lifecycle.
    4. All subsequent ORM queries in this session run through PostgreSQL's RLS
       policies automatically — no manual WHERE clauses required at the app layer.
    5. The session is always closed in the `finally` block, returning the
       connection to the pool and clearing the transaction-scoped variable.
    """
    tenant_id = _validate_tenant_id(payload.get("tenant_id", ""))

    db = SessionLocal()
    try:
        # Begin transaction so SET LOCAL has a transaction scope to bind to
        db.begin()
        db.execute(
            text("SET LOCAL app.current_tenant_id = :tid"),
            {"tid": tenant_id},
        )
        yield db
    finally:
        db.close()

