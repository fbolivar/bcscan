-- PREVENT-AI Sentinel - Core Database Schema
-- Last Updated: 2026-01-29

-- 1. Enable Extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "vector"; -- Extension for AI Embeddings

-- 2. Tables
-- Organizations (Tenants)
CREATE TABLE organizations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    subscription_plan TEXT DEFAULT 'free', -- free, pro, enterprise
    settings_json JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- User Profiles (Linked to Supabase Auth)
CREATE TABLE user_profiles (
    id UUID PRIMARY KEY REFERENCES auth.users ON DELETE CASCADE,
    organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    role TEXT NOT NULL CHECK (role IN ('global_admin', 'tenant_admin', 'security_analyst', 'auditor', 'read_only')),
    full_name TEXT,
    avatar_url TEXT,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Assets (Servers, Endpoints, etc.)
CREATE TABLE assets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    type TEXT NOT NULL CHECK (type IN ('endpoint', 'server', 'cloud_resource', 'iot')),
    hostname TEXT,
    ip_address INET,
    mac_address TEXT,
    os_version TEXT,
    risk_score INTEGER DEFAULT 0 CHECK (risk_score >= 0 AND risk_score <= 100),
    last_seen TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
    metadata_jsonb JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Global Vulnerability Database
CREATE TABLE vulnerabilities (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    cve_id TEXT UNIQUE NOT NULL,
    title TEXT NOT NULL,
    severity TEXT CHECK (severity IN ('low', 'medium', 'high', 'critical')),
    description TEXT,
    remediation_guide TEXT,
    vector_string TEXT, -- Original vector string for CVSS
    embedding VECTOR(1536), -- Vector embedding for AI search
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Asset-specific Vulnerabilities
CREATE TABLE asset_vulnerabilities (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    asset_id UUID NOT NULL REFERENCES assets(id) ON DELETE CASCADE,
    vulnerability_id UUID NOT NULL REFERENCES vulnerabilities(id),
    status TEXT DEFAULT 'detected' CHECK (status IN ('detected', 'patched', 'ignored')),
    detected_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    ai_risk_analysis_text TEXT
);

-- Threat Intelligence
CREATE TABLE threat_intelligence (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    source TEXT,
    indicator TEXT NOT NULL,
    type TEXT, -- IP, Domain, Hash
    confidence_score INTEGER CHECK (confidence_score >= 0 AND confidence_score <= 100),
    received_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Compliance Logs
CREATE TABLE compliance_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    standard TEXT NOT NULL, -- NIST, ISO27001, GDPR
    control_id TEXT NOT NULL,
    status TEXT CHECK (status IN ('compliant', 'non_compliant', 'not_applicable')),
    evidence_jsonb JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Incidents
CREATE TABLE incidents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    severity TEXT CHECK (severity IN ('low', 'medium', 'high', 'critical')),
    ai_summary TEXT,
    assignee_id UUID REFERENCES user_profiles(id),
    status TEXT DEFAULT 'open' CHECK (status IN ('open', 'in_progress', 'resolved', 'closed')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Audit Trails
CREATE TABLE audit_trails (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    user_id UUID REFERENCES user_profiles(id),
    action TEXT NOT NULL,
    details_jsonb JSONB DEFAULT '{}'::jsonb,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. Enable Row Level Security (RLS)
ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE asset_vulnerabilities ENABLE ROW LEVEL SECURITY;
ALTER TABLE threat_intelligence ENABLE ROW LEVEL SECURITY;
ALTER TABLE compliance_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE incidents ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_trails ENABLE ROW LEVEL SECURITY;
-- Note: 'vulnerabilities' is a global table, might need read-only for all users.
ALTER TABLE vulnerabilities ENABLE ROW LEVEL SECURITY;

-- 4. RLS Policies (Tenant Isolation)

-- Helper: Get Organization ID for current user
CREATE OR REPLACE FUNCTION get_user_org_id()
RETURNS UUID AS $$
    SELECT organization_id FROM user_profiles WHERE id = auth.uid();
$$ LANGUAGE sql SECURITY DEFINER;

-- Organization Policies
CREATE POLICY "Users can view their own organization" ON organizations
    FOR SELECT USING (id = get_user_org_id());

-- Profile Policies
CREATE POLICY "Users can view profiles in their organization" ON user_profiles
    FOR SELECT USING (organization_id = get_user_org_id());

-- Assets Policies
CREATE POLICY "Tenant assets isolation" ON assets
    FOR ALL USING (organization_id = get_user_org_id());

-- Asset Vulnerabilities Policies
CREATE POLICY "Tenant asset_vulnerabilities isolation" ON asset_vulnerabilities
    FOR ALL USING (organization_id = get_user_org_id());

-- Threat Intelligence Policies
CREATE POLICY "Tenant threat_intel isolation" ON threat_intelligence
    FOR ALL USING (organization_id = get_user_org_id());

-- Compliance Policies
CREATE POLICY "Tenant compliance isolation" ON compliance_logs
    FOR ALL USING (organization_id = get_user_org_id());

-- Incident Policies
CREATE POLICY "Tenant incidents isolation" ON incidents
    FOR ALL USING (organization_id = get_user_org_id());

-- Audit Policies
CREATE POLICY "Tenant audit isolation" ON audit_trails
    FOR ALL USING (organization_id = get_user_org_id());

-- Vulnerabilities (Read-only for everyone with auth)
CREATE POLICY "Public authenticated read for vulnerabilities" ON vulnerabilities
    FOR SELECT TO authenticated USING (true);
