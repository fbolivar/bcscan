-- 1. Honeypots / Deception Technology
CREATE TABLE IF NOT EXISTS honeypots (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id uuid REFERENCES organizations(id) ON DELETE CASCADE,
    name text NOT NULL,
    type text CHECK (type IN ('file', 'token', 'service')),
    token_hash text NOT NULL UNIQUE, -- Unique identifier/token for the trap
    location text, -- e.g., "HR-Server-01" or "Public Bucket"
    triggered_count integer DEFAULT 0,
    status text DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'compromised')),
    last_triggered_at timestamptz,
    created_at timestamptz DEFAULT now()
);

ALTER TABLE honeypots ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own honeypots" ON honeypots
    FOR ALL USING (organization_id IN (SELECT organization_id FROM user_profiles WHERE id = auth.uid()));

-- 2. Compliance Standards (Knowledge Base)
CREATE TABLE IF NOT EXISTS compliance_standards (
    code text PRIMARY KEY, -- e.g., "ISO-27001-A.9.4.1"
    framework text NOT NULL, -- "ISO 27001", "NIST CSF", "PCI-DSS"
    control_id text NOT NULL, -- "A.9.4.1"
    description text NOT NULL,
    remediation_guide text
);

-- Seed some initial compliance data
INSERT INTO compliance_standards (code, framework, control_id, description, remediation_guide) VALUES
('ISO-A.9.4.1', 'ISO 27001', 'A.9.4.1', 'Information Access Restriction', 'Limit access to information and application system functions in accordance with the access control policy.'),
('NIST-PR.AC-1', 'NIST CSF', 'PR.AC-1', 'Identity Management & Access Control', 'Identities and credentials are managed for authorized devices and users.'),
('PCI-8.3', 'PCI-DSS', '8.3', 'Multi-Factor Authentication', 'Secure all individual non-console administrative access and all remote access to the CDE using MFA.')
ON CONFLICT (code) DO NOTHING;

-- 3. Vulnerability <> Compliance Mapping (Many-to-Many generic mapping)
-- This table maps vulnerability categories (e.g., 'auth_bypass', 'missing_mfa') to compliance codes.
CREATE TABLE IF NOT EXISTS vulnerability_compliance_map (
    vuln_category text NOT NULL, -- Generic tag like 'missing_mfa'
    compliance_code text REFERENCES compliance_standards(code) ON DELETE CASCADE,
    PRIMARY KEY (vuln_category, compliance_code)
);

-- Seed mappings
INSERT INTO vulnerability_compliance_map (vuln_category, compliance_code) VALUES
('missing_mfa', 'ISO-A.9.4.1'),
('missing_mfa', 'NIST-PR.AC-1'),
('missing_mfa', 'PCI-8.3'),
('weak_password', 'ISO-A.9.4.1'),
('weak_password', 'NIST-PR.AC-1')
ON CONFLICT (vuln_category, compliance_code) DO NOTHING;

-- 4. Function to increment honeypot trigger
CREATE OR REPLACE FUNCTION trigger_honeypot(token_val text, source_ip text)
RETURNS jsonb AS $$
DECLARE
    target_hp honeypots%ROWTYPE;
BEGIN
    UPDATE honeypots 
    SET triggered_count = triggered_count + 1, 
        last_triggered_at = now(),
        status = 'compromised'
    WHERE token_hash = token_val
    RETURNING * INTO target_hp;

    IF NOT FOUND THEN
        RETURN jsonb_build_object('success', false, 'error', 'Token not found');
    END IF;

    -- Here we could auto-create an incident, but we'll handle that in the Edge Function calling this.
    RETURN jsonb_build_object('success', true, 'honeypot', row_to_json(target_hp));
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
