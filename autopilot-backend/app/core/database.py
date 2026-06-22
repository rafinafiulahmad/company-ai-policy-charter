from sqlalchemy import create_engine, text
from sqlalchemy.orm import declarative_base, sessionmaker
from app.core.config import settings

engine = create_engine(
    settings.DATABASE_URL,
    pool_size=10,
    max_overflow=20,
    pool_pre_ping=True,  # Reconnect on stale connections
)

SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine,
    expire_on_commit=False,  # Don't expire objects after commit — prevents RLS re-query failures
)
Base = declarative_base()


def get_db():
    """Standard DB session — no tenant context. Used for registration/health."""
    db = SessionLocal()
    try:
        db.execute(text("SET LOCAL app.bypass_rls = 'true'"))
        yield db
    finally:
        db.close()


def get_tenant_db(tenant_id: str):
    """
    RLS-enabled DB session.
    Injects the tenant_id into PostgreSQL session variable so RLS policies
    on the users/policies tables fire automatically per-query.
    """
    db = SessionLocal()
    try:
        db.execute(text(f"SET LOCAL app.current_tenant_id = '{tenant_id}'"))
        yield db
    finally:
        db.close()
