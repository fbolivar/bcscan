import { supabase } from '@/shared/lib/supabase';
import { Asset } from '@/features/assets/services/assetService';

export const scannerService = {
    async runScan(organizationId: string) {
        // Simulate a 3-second network scan
        await new Promise(resolve => setTimeout(resolve, 3000));

        const types: (Asset['type'])[] = ['server', 'endpoint', 'cloud_resource', 'iot'];
        const threats = ['SQL Injection attempt', 'Unusual outbound traffic', 'Unauthorized API access', 'Outdated SSL certificate'];
        const severities: ('low' | 'medium' | 'high' | 'critical')[] = ['low', 'medium', 'high', 'critical'];

        const randomType = types[Math.floor(Math.random() * types.length)];
        const randomSeverity = severities[Math.floor(Math.random() * severities.length)];
        const randomId = Math.floor(Math.random() * 999).toString().padStart(3, '0');

        // 1. Create a dynamic asset
        const newAsset = {
            organization_id: organizationId,
            hostname: `${randomType}-SENTINEL-${randomId}`,
            type: randomType,
            ip_address: `10.0.5.${Math.floor(Math.random() * 255)}`,
            risk_score: Math.floor(Math.random() * 100)
        };

        const { data: asset, error: assetError } = await supabase
            .from('assets')
            .insert(newAsset)
            .select()
            .single();

        if (assetError) throw assetError;

        // 2. Correlation: If risk is high, create an incident
        if (newAsset.risk_score > 70) {
            const { error: incidentError } = await supabase
                .from('incidents')
                .insert({
                    organization_id: organizationId,
                    title: `SCAN_DETECT: ${threats[Math.floor(Math.random() * threats.length)]}`,
                    severity: randomSeverity,
                    status: 'open',
                    ai_summary: `Automated detection during perimeter scan. Risk factor: ${newAsset.risk_score}%`
                });

            if (incidentError) {
                console.error('Failed to create incident:', incidentError.message || incidentError);
            }
        }

        // 3. Log the scan action in Audit
        await supabase.from('audit_trails').insert({
            organization_id: organizationId,
            action: 'PERIMETER_SCAN',
            details_jsonb: {
                hostname: newAsset.hostname,
                risk_score: newAsset.risk_score,
                type: newAsset.type,
                timestamp: new Date().toISOString()
            }
        });

        return asset;
    }
};
