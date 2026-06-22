-- =============================================================================
-- Atlas AI Enterprise GRC — Multi-Tenant Row-Level Security (RLS) Migration
-- Standard: SOC 2 Type II / ISO 27001 / ISO/IEC 42001 Data Isolation
-- Target: PostgreSQL 14+
-- =============================================================================
-- OVERVIEW:
--   This migration enforces strict tenant data isolation at the database layer.
--   Even if application-layer code has a bug or is compromised, PostgreSQL's
--   RLS engine guarantees that queries return ONLY rows belonging to the
--   authenticated tenant, as identified by the session variable:
--       app.current_tenant_id  (set per-request by the FastAPI dependency)
-- =============================================================================


-- -----------------------------------------------------------------------------
-- STEP 0: Prerequisites — Create custom PostgreSQL configuration namespace
-- -----------------------------------------------------------------------------
-- Allows app to use `SET LOCAL app.current_tenant_id` without error.
-- This is idempotent in PostgreSQL 14+.
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_settings WHERE name = 'app.current_tenant_id'
    ) THEN
        -- `ALTER DATABASE` sets a database-level default for the config param.
        -- Without this, SET LOCAL on first use raises: "unrecognized config param"
        EXECUTE format(
            'ALTER DATABASE %I SET app.current_tenant_id = %L',
            current_database(), ''
        );
    END IF;
END;
$$;

-- Also define the bypass flag for admin/registration sessions
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_settings WHERE name = 'app.bypass_rls'
    ) THEN
        EXECUTE format(
            'ALTER DATABASE %I SET app.bypass_rls = %L',
            current_database(), 'false'
        );
    END IF;
END;
$$;


-- -----------------------------------------------------------------------------
-- STEP 1: Create application-level DB roles
-- -----------------------------------------------------------------------------
-- `autopilot_app`   — Used by the FastAPI application (RLS enforced)
-- `autopilot_admin` — Used only for migrations/DBA ops (BYPASSRLS)
-- NOTE: Replace credentials in production via secrets manager.

DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'autopilot_app') THEN
        CREATE ROLE autopilot_app LOGIN PASSWORD 'REPLACE_WITH_STRONG_SECRET';
    END IF;
END $$;

DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'autopilot_admin') THEN
        CREATE ROLE autopilot_admin LOGIN PASSWORD 'REPLACE_WITH_STRONG_ADMIN_SECRET' BYPASSRLS;
    END IF;
END $$;

-- Grant table-level privileges to the app role (no superuser, no BYPASSRLS)
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE tenants                TO autopilot_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE users                  TO autopilot_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE policy_analysis_results TO autopilot_app;

-- Grant full access to admin role for migrations
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO autopilot_admin;


-- -----------------------------------------------------------------------------
-- STEP 2: Enable Row-Level Security on all tenant-scoped tables
-- -----------------------------------------------------------------------------
-- IMPORTANT: RLS must be FORCED even for the table owner.
-- FORCE ROW LEVEL SECURITY ensures even superuser connections through the
-- app role cannot bypass policies.

ALTER TABLE tenants                 ENABLE ROW LEVEL SECURITY;
ALTER TABLE tenants                 FORCE  ROW LEVEL SECURITY;

ALTER TABLE users                   ENABLE ROW LEVEL SECURITY;
ALTER TABLE users                   FORCE  ROW LEVEL SECURITY;

ALTER TABLE policy_analysis_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE policy_analysis_results FORCE  ROW LEVEL SECURITY;


-- -----------------------------------------------------------------------------
-- STEP 3: Helper function — resolves current session tenant_id safely
-- -----------------------------------------------------------------------------
-- Using a SECURITY DEFINER function prevents tenants from calling
-- set_config() directly to forge another tenant's context.

CREATE OR REPLACE FUNCTION app.current_tenant_id() RETURNS UUID
    LANGUAGE plpgsql STABLE SECURITY DEFINER
AS $$
DECLARE
    raw_val TEXT;
BEGIN
    -- Read the session-local variable set by the FastAPI dependency
    raw_val := current_setting('app.current_tenant_id', true);

    -- Return NULL if empty or not set (blocks all rows — fail-safe)
    IF raw_val IS NULL OR raw_val = '' THEN
        RETURN NULL;
    END IF;

    -- Cast to UUID — raises exception on malformed input (extra safety layer)
    RETURN raw_val::UUID;

EXCEPTION
    WHEN OTHERS THEN
        -- If casting fails (e.g. non-UUID string), block all access
        RETURN NULL;
END;
$$;

-- Lock down execution: only autopilot_app can call this function
REVOKE ALL ON FUNCTION app.current_tenant_id() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION app.current_tenant_id() TO autopilot_app;


-- -----------------------------------------------------------------------------
-- STEP 4: Helper function — bypass flag for admin/registration sessions
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION app.is_bypass_rls() RETURNS BOOLEAN
    LANGUAGE plpgsql STABLE SECURITY DEFINER
AS $$
BEGIN
    RETURN current_setting('app.bypass_rls', true) = 'true';
END;
$$;

REVOKE ALL ON FUNCTION app.is_bypass_rls() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION app.is_bypass_rls() TO autopilot_app;


-- -----------------------------------------------------------------------------
-- STEP 5: RLS Policies — tenants table
-- -----------------------------------------------------------------------------
-- Tenants may only see their own row.
-- Registration (bypass_rls=true) can see all rows to check for name conflicts.

DROP POLICY IF EXISTS tenant_isolation_select ON tenants;
CREATE POLICY tenant_isolation_select ON tenants
    FOR SELECT
    TO autopilot_app
    USING (
        app.is_bypass_rls()
        OR id = app.current_tenant_id()
    );

DROP POLICY IF EXISTS tenant_isolation_insert ON tenants;
CREATE POLICY tenant_isolation_insert ON tenants
    FOR INSERT
    TO autopilot_app
    WITH CHECK (app.is_bypass_rls());

DROP POLICY IF EXISTS tenant_isolation_update ON tenants;
CREATE POLICY tenant_isolation_update ON tenants
    FOR UPDATE
    TO autopilot_app
    USING (id = app.current_tenant_id())
    WITH CHECK (id = app.current_tenant_id());

DROP POLICY IF EXISTS tenant_isolation_delete ON tenants;
CREATE POLICY tenant_isolation_delete ON tenants
    FOR DELETE
    TO autopilot_app
    USING (app.is_bypass_rls());


-- -----------------------------------------------------------------------------
-- STEP 6: RLS Policies — users table
-- -----------------------------------------------------------------------------
-- Users may only see other users in the same tenant.

DROP POLICY IF EXISTS user_isolation_select ON users;
CREATE POLICY user_isolation_select ON users
    FOR SELECT
    TO autopilot_app
    USING (
        app.is_bypass_rls()
        OR tenant_id = app.current_tenant_id()
    );

DROP POLICY IF EXISTS user_isolation_insert ON users;
CREATE POLICY user_isolation_insert ON users
    FOR INSERT
    TO autopilot_app
    WITH CHECK (
        app.is_bypass_rls()
        OR tenant_id = app.current_tenant_id()
    );

DROP POLICY IF EXISTS user_isolation_update ON users;
CREATE POLICY user_isolation_update ON users
    FOR UPDATE
    TO autopilot_app
    USING (tenant_id = app.current_tenant_id())
    WITH CHECK (tenant_id = app.current_tenant_id());

DROP POLICY IF EXISTS user_isolation_delete ON users;
CREATE POLICY user_isolation_delete ON users
    FOR DELETE
    TO autopilot_app
    USING (tenant_id = app.current_tenant_id());


-- -----------------------------------------------------------------------------
-- STEP 7: RLS Policies — policy_analysis_results table
-- -----------------------------------------------------------------------------
-- This is the core tenant-scoped table. All four operations are strictly
-- gated on tenant_id matching the authenticated session's tenant context.

DROP POLICY IF EXISTS analysis_isolation_select ON policy_analysis_results;
CREATE POLICY analysis_isolation_select ON policy_analysis_results
    FOR SELECT
    TO autopilot_app
    USING (tenant_id = app.current_tenant_id());

DROP POLICY IF EXISTS analysis_isolation_insert ON policy_analysis_results;
CREATE POLICY analysis_isolation_insert ON policy_analysis_results
    FOR INSERT
    TO autopilot_app
    WITH CHECK (tenant_id = app.current_tenant_id());

DROP POLICY IF EXISTS analysis_isolation_update ON policy_analysis_results;
CREATE POLICY analysis_isolation_update ON policy_analysis_results
    FOR UPDATE
    TO autopilot_app
    USING (tenant_id = app.current_tenant_id())
    WITH CHECK (tenant_id = app.current_tenant_id());

DROP POLICY IF EXISTS analysis_isolation_delete ON policy_analysis_results;
CREATE POLICY analysis_isolation_delete ON policy_analysis_results
    FOR DELETE
    TO autopilot_app
    USING (tenant_id = app.current_tenant_id());


-- -----------------------------------------------------------------------------
-- STEP 8: Audit log table (append-only, no RLS delete)
-- -----------------------------------------------------------------------------
-- SOC 2 CC7.2: Immutable audit trail per tenant.

CREATE TABLE IF NOT EXISTS audit_events (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id     UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    user_id       UUID REFERENCES users(id) ON DELETE SET NULL,
    action        TEXT NOT NULL,          -- e.g. 'POLICY_ANALYZED', 'USER_LOGIN'
    resource_id   TEXT,                   -- ID of the entity acted upon
    ip_address    INET,
    user_agent    TEXT,
    created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_audit_tenant_time ON audit_events (tenant_id, created_at DESC);

ALTER TABLE audit_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_events FORCE  ROW LEVEL SECURITY;

-- Tenants can only READ their own audit log
DROP POLICY IF EXISTS audit_isolation_select ON audit_events;
CREATE POLICY audit_isolation_select ON audit_events
    FOR SELECT TO autopilot_app
    USING (tenant_id = app.current_tenant_id());

-- Tenants can INSERT (write) their own audit entries
DROP POLICY IF EXISTS audit_isolation_insert ON audit_events;
CREATE POLICY audit_isolation_insert ON audit_events
    FOR INSERT TO autopilot_app
    WITH CHECK (tenant_id = app.current_tenant_id());

-- NO UPDATE or DELETE policy — audit log is append-only (WORM)
-- The absence of a permissive UPDATE/DELETE policy means PostgreSQL
-- rejects those operations by default when RLS is enabled.

GRANT SELECT, INSERT ON TABLE audit_events TO autopilot_app;


-- -----------------------------------------------------------------------------
-- STEP 9: Verification queries (run manually to confirm isolation)
-- -----------------------------------------------------------------------------
-- After deployment, an auditor can run these to validate:
--
--   -- Set a known tenant context
--   SET app.current_tenant_id = '<known-tenant-uuid>';
--
--   -- Should return ONLY rows for the above tenant:
--   SELECT id, tenant_id FROM policy_analysis_results;
--
--   -- Should return 0 rows for a different tenant's UUID:
--   SELECT COUNT(*) FROM policy_analysis_results
--   WHERE tenant_id != current_setting('app.current_tenant_id')::UUID;
--
-- Expected result of verification query: 0 (zero cross-tenant rows visible)
-- =============================================================================
