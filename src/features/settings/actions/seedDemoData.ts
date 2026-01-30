'use server';

import { createClient } from '@supabase/supabase-js';
import { revalidatePath } from 'next/cache';

export async function seedDemoData(organizationId: string) {
    // USE SERVICE_ROLE_KEY TO BYPASS RLS (Admin Mode)
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseServiceKey) {
        return { success: false, error: 'Misconfigured Server: Missing SUPABASE_SERVICE_ROLE_KEY' };
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey, {
        auth: {
            autoRefreshToken: false,
            persistSession: false
        }
    });

    try {
        // 1. Clean existing data
        await supabase.from('incidents').delete().eq('organization_id', organizationId);
        await supabase.from('asset_vulnerabilities').delete().eq('organization_id', organizationId);
        // Note: We don't delete from 'vulnerabilities' as it is global/shared
        await supabase.from('assets').delete().eq('organization_id', organizationId);

        // 2. Insert Demo Assets (Strict Schema Match: type, hostname, ip_address, mac_address, os_version, risk_score)
        const assetsPayload = [
            {
                hostname: 'ARASAKA-MAINFRAME-01',
                ip_address: '10.0.1.5',
                type: 'server',
                os_version: 'Red Hat Enterprise Linux 8.4',
                risk_score: 15,
                organization_id: organizationId,
                mac_address: '00:1A:2B:3C:4D:5E'
            },
            {
                hostname: 'NIGHT-CITY-GATEWAY',
                ip_address: '192.168.1.1',
                type: 'iot', // 'network_device' not in schema, mapping to 'iot'
                os_version: '15.2(4)E',
                risk_score: 45,
                organization_id: organizationId,
                mac_address: 'AA:BB:CC:DD:EE:FF'
            },
            {
                hostname: 'DEV-WORKSTATION-X',
                ip_address: '192.168.1.150',
                type: 'endpoint', // 'workstation' not in schema, mapping to 'endpoint'
                os_version: 'Windows 11 Pro',
                risk_score: 85,
                organization_id: organizationId,
                mac_address: '11:22:33:44:55:66'
            },
            {
                hostname: 'LEGACY-DB-ORACLE',
                ip_address: '10.0.2.10',
                type: 'server', // 'database' not in schema, mapping to 'server'
                os_version: 'Ubuntu 18.04 LTS',
                risk_score: 92,
                organization_id: organizationId,
                mac_address: '99:88:77:66:55:44'
            }
        ];

        const { data: insertedAssets, error: assetError } = await supabase
            .from('assets')
            .insert(assetsPayload)
            .select();

        if (assetError) throw new Error('Asset Insert Failed: ' + assetError.message);

        // 3. Upsert Global Vulnerabilities
        const vulnDefinitions = [
            {
                cve_id: 'CVE-2023-3456',
                title: 'Remote Code Execution in Legacy Protocol',
                description: 'A buffer overflow vulnerability allows remote attackers to execute arbitrary code via malformed packets.',
                severity: 'critical',
                remediation_guide: 'Update to patch level 4.5.2 immediately.'
            },
            {
                cve_id: 'CVE-2023-1029',
                title: 'Weak Password Policy on RDP',
                description: 'The remote desktop service allows weak passwords.',
                severity: 'high',
                remediation_guide: 'Enforce MFA and complexity requirements.'
            },
            {
                cve_id: 'CVE-2024-001',
                title: 'Information Disclosure in API',
                description: 'Unauthenticated API endpoint reveals internal network topology.',
                severity: 'medium',
                remediation_guide: 'Implement JWT validation on all endpoints.'
            }
        ];

        // We use upsert to avoid conflicts if they already exist
        const { data: insertedVulns, error: vulnError } = await supabase
            .from('vulnerabilities')
            .upsert(vulnDefinitions, { onConflict: 'cve_id' })
            .select();

        if (vulnError) throw new Error('Vuln Upsert Failed: ' + vulnError.message);

        // 4. Link Assets to Vulnerabilities (asset_vulnerabilities)
        if (insertedAssets && insertedVulns) {
            const assetVulnLinks = [
                {
                    organization_id: organizationId,
                    asset_id: insertedAssets.find((a: any) => a.hostname === 'LEGACY-DB-ORACLE')?.id,
                    vulnerability_id: insertedVulns.find((v: any) => v.cve_id === 'CVE-2023-3456')?.id,
                    status: 'detected',
                    ai_risk_analysis_text: 'High probability of exploitation due to public exposure.'
                },
                {
                    organization_id: organizationId,
                    asset_id: insertedAssets.find((a: any) => a.hostname === 'DEV-WORKSTATION-X')?.id,
                    vulnerability_id: insertedVulns.find((v: any) => v.cve_id === 'CVE-2023-1029')?.id,
                    status: 'detected',
                    ai_risk_analysis_text: 'Lateral movement risk.'
                },
                {
                    organization_id: organizationId,
                    asset_id: insertedAssets.find((a: any) => a.hostname === 'NIGHT-CITY-GATEWAY')?.id,
                    vulnerability_id: insertedVulns.find((v: any) => v.cve_id === 'CVE-2024-001')?.id,
                    status: 'patched', // Example of patched vuln
                    ai_risk_analysis_text: 'Remediation verified.'
                }
            ].filter(link => link.asset_id && link.vulnerability_id); // Safety check

            const { error: linkError } = await supabase.from('asset_vulnerabilities').insert(assetVulnLinks);
            if (linkError) throw new Error('Asset-Vuln Link Failed: ' + linkError.message);
        }

        // 5. Insert Demo Incidents (Strict Schema: title, severity, status, ai_summary)
        const incidents = [
            {
                title: 'Unauthorized Netrunner Access',
                severity: 'high',
                status: 'open',
                organization_id: organizationId,
                ai_summary: JSON.stringify({
                    description: 'Detected anomalous traffic pattern consistent with "Icebreaker" daemon signature originating from external IP.',
                    type: 'intrusion',
                    source_ip: '8.8.8.8',
                    target_asset: 'ARASAKA-MAINFRAME-01',
                    recommendation: 'Isolate host immediately.'
                })
            },
            {
                title: 'Crypto-Miner Beacon',
                severity: 'medium',
                status: 'in_progress',
                organization_id: organizationId,
                ai_summary: JSON.stringify({
                    description: 'Outbound connections to known mining pool detected on development workstation.',
                    type: 'malware',
                    source_ip: '192.168.1.150',
                    target_asset: 'DEV-WORKSTATION-X',
                    recommendation: 'Run full anti-malware scan.'
                })
            }
        ];

        const { error: incError } = await supabase.from('incidents').insert(incidents);
        if (incError) throw new Error('Incident Insert Failed: ' + incError.message);

        // Revalidate all paths
        revalidatePath('/dashboard');
        revalidatePath('/inventory');
        revalidatePath('/incidents');
        revalidatePath('/vulnerabilities');

        return { success: true };
    } catch (error: any) {
        console.error('Seed error:', error);
        return { success: false, error: error.message || error };
    }
}
