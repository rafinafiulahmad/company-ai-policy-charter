-- Enable UUID generation
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ── Tenants Table ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS tenants (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL UNIQUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ── Users Table ───────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_users_tenant ON users(tenant_id);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

-- ── Policy Analysis Results Table ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS policy_analysis_results (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    policy_text TEXT NOT NULL,
    policy_hash CHAR(64) NOT NULL,
    risk_score INT NOT NULL CHECK (risk_score BETWEEN 0 AND 100),
    risk_level VARCHAR(20) NOT NULL,
    detected_gaps JSONB NOT NULL DEFAULT '[]',
    recommendations JSONB NOT NULL DEFAULT '[]',
    ai_result_json JSONB NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_analysis_tenant ON policy_analysis_results(tenant_id);
CREATE INDEX IF NOT EXISTS idx_analysis_created ON policy_analysis_results(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_analysis_risk ON policy_analysis_results(risk_level);

-- ── RLS Helper Functions ──────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION get_current_tenant_id() RETURNS UUID AS $$
    SELECT NULLIF(current_setting('app.current_tenant_id', true), '')::UUID;
$$ LANGUAGE sql STABLE;

CREATE OR REPLACE FUNCTION check_bypass_rls() RETURNS BOOLEAN AS $$
    SELECT COALESCE(current_setting('app.bypass_rls', true) = 'true', false);
$$ LANGUAGE sql STABLE;

-- ── Enable Row Level Security on all tenant-scoped tables ─────────────────────
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE users FORCE ROW LEVEL SECURITY;
ALTER TABLE policy_analysis_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE policy_analysis_results FORCE ROW LEVEL SECURITY;

-- ── RLS Policies ──────────────────────────────────────────────────────────────
CREATE POLICY tenant_users_isolation ON users
    FOR ALL
    USING (check_bypass_rls() OR tenant_id = get_current_tenant_id())
    WITH CHECK (check_bypass_rls() OR tenant_id = get_current_tenant_id());

CREATE POLICY tenant_analysis_isolation ON policy_analysis_results
    FOR ALL
    USING (tenant_id = get_current_tenant_id())
    WITH CHECK (tenant_id = get_current_tenant_id());

-- ── Non-superuser Role for App ────────────────────────────────────────────────
DO $$
BEGIN
    IF NOT EXISTS (SELECT FROM pg_catalog.pg_roles WHERE rolname = 'autopilot_user') THEN
        CREATE ROLE autopilot_user WITH LOGIN PASSWORD 'autopilot_pass123';
    END IF;
END
$$;

GRANT CONNECT ON DATABASE autopilot_db TO autopilot_user;
GRANT USAGE ON SCHEMA public TO autopilot_user;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO autopilot_user;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO autopilot_user;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO autopilot_user;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO autopilot_user;
