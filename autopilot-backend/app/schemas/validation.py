from pydantic import BaseModel, EmailStr


# ── Tenant Schemas ─────────────────────────────────────────────────────────────
class TenantCreateRequest(BaseModel):
    name: str


class TenantResponse(BaseModel):
    id: str
    name: str

    class Config:
        from_attributes = True


# ── Auth Schemas ───────────────────────────────────────────────────────────────
class RegisterRequest(BaseModel):
    tenant_name: str          # Creates a new tenant on register
    email: EmailStr
    password: str


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    tenant_id: str
    user_id: str
