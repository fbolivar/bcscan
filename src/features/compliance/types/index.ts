export interface ComplianceControl {
    id: string;
    framework_id: string;
    code: string; // e.g., "6.1", "AC-2"
    title: string;
    description: string;
    remediation_guidance?: string;
}

export interface ComplianceFramework {
    id: string;
    name: string; // "PCI-DSS v4.0", "ISO 27001:2013"
    description: string;
    controls: ComplianceControl[];
}

export interface ComplianceStatus {
    framework_id: string;
    score: number; // 0-100
    passing_controls: number;
    failing_controls: number;
    total_controls: number;
    details: ControlStatus[];
}

export interface ControlStatus {
    control_code: string;
    status: 'pass' | 'fail' | 'warning';
    associated_vulnerabilities: {
        id: string;
        title: string;
        severity: string;
    }[];
}
