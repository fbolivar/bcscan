import { supabase } from '@/shared/lib/supabase';
import { FRAMEWORKS } from '../data/frameworks';
import { ComplianceStatus, ControlStatus } from '../types';

export const complianceService = {
    async getComplianceReport(organizationId: string): Promise<ComplianceStatus[]> {
        // 1. Fetch active vulnerabilities
        const { data: vulns, error } = await supabase
            .from('vulnerabilities')
            .select('*')
            .eq('organization_id', organizationId)
            .neq('status', 'fixed'); // Only active risks affect compliance

        if (error) throw error;

        // 2. Map Frameworks
        const report = FRAMEWORKS.map(fw => {
            const controlDetails: ControlStatus[] = fw.controls.map(control => {
                let status: 'pass' | 'fail' | 'warning' = 'pass';
                const associated_vulnerabilities: any[] = [];

                // LOGIC: Map vulnerabilities to controls
                // This is a naive heuristic for MVP. Real engine needs CWE/CVE mapping DB.

                vulns?.forEach(v => {
                    const sev = (v.severity || '').toLowerCase();
                    const title = (v.title || '').toLowerCase();

                    // Rule 1: High/Critical severity affects "Vulnerability Management" controls
                    if ((sev === 'critical' || sev === 'high') &&
                        (control.title.includes('Vulnerability') || control.title.includes('Security'))) {
                        status = 'fail';
                        associated_vulnerabilities.push({
                            id: v.id,
                            title: v.title,
                            severity: v.severity
                        });
                    }

                    // Rule 2: Web attacks affect WAF/Input Validation
                    if ((title.includes('xss') || title.includes('sql') || title.includes('injection')) &&
                        (control.title.includes('WAF') || control.title.includes('Coding'))) {
                        status = 'fail';
                        associated_vulnerabilities.push({
                            id: v.id,
                            title: v.title,
                            severity: v.severity
                        });
                    }

                    // Rule 3: Default passwords
                    if ((title.includes('default') && title.includes('password')) &&
                        (control.title.includes('Password'))) {
                        status = 'fail';
                        associated_vulnerabilities.push({
                            id: v.id,
                            title: v.title,
                            severity: v.severity
                        });
                    }
                });

                return {
                    control_code: control.code,
                    status: associated_vulnerabilities.length > 0 ? 'fail' : 'pass',
                    associated_vulnerabilities
                };
            });

            // Calculate Score
            const total = controlDetails.length;
            const passing = controlDetails.filter(c => c.status === 'pass').length;
            const failing = controlDetails.filter(c => c.status === 'fail').length;
            const score = total === 0 ? 100 : Math.round((passing / total) * 100);

            return {
                framework_id: fw.id,
                score,
                passing_controls: passing,
                failing_controls: failing,
                total_controls: total,
                details: controlDetails
            };
        });

        return report;
    }
};
