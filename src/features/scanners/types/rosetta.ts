export type ScannerType = 'openvas' | 'zap' | 'prowler' | 'nuclei' | 'trivy';

export interface RosettaFinding {
    title: string;
    description: string;
    severity: 'Critical' | 'High' | 'Medium' | 'Low' | 'Info';
    cvssBaseScore: number;
    cvssVector?: string;
    scannerSource: ScannerType;
    assetId: string;
    organizationId: string;
    affectedComponent: string; // e.g., URL, File, Package
    remediation?: string;
    rawOutput?: any;
}

export interface ScanJob {
    id: string;
    organization_id: string;
    asset_id?: string;
    scanner: ScannerType;
    status: 'pending' | 'running' | 'completed' | 'failed';
    created_at: string;
}
