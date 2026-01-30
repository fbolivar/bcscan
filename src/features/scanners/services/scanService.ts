import { supabase } from '@/shared/lib/supabase';
import { ScanJob, ScannerType } from '../types/rosetta';

export const scanService = {
    async startFullScan(organizationId: string, asset: { id: string, type: string, ip_address?: string }) {
        const scannersToRun: ScannerType[] = ['nuclei']; // Always run Nuclei (Zero-day fast scan)

        // Logic to select specialized scanners
        const type = asset.type?.toLowerCase() || '';
        const ip = asset.ip_address || '';

        // Infrastructure Scans
        if (type.includes('server') || type.includes('endpoint') || /^\d{1,3}\./.test(ip)) {
            scannersToRun.push('openvas');
        }

        // Web/App Scans (Simple heuristic: if host is URL or type is web)
        if (type.includes('web') || ip.startsWith('http')) {
            scannersToRun.push('zap');
        }

        // Cloud Scans
        if (type.includes('cloud') || type.includes('aws') || type.includes('azure')) {
            scannersToRun.push('prowler');
        }

        console.log(`[Orchestrator] Starting FULL AUTO SCAN for ${asset.id}. Selected: ${scannersToRun.join(', ')}`);

        // Launch all selected scanners in parallel
        const jobs = await Promise.all(scannersToRun.map(scanner => this.startScan(organizationId, asset.id, scanner)));

        return jobs;
    },

    async startScan(organizationId: string, assetId: string, scanner: ScannerType) {
        // 1. Create Job
        const { data: job, error } = await supabase
            .from('scan_jobs')
            .insert({
                organization_id: organizationId,
                asset_id: assetId,
                scanner,
                status: 'pending'
            })
            .select()
            .single();

        if (error) throw error;

        console.log(`[Orchestrator] Job ${job.id} created for ${scanner}. Dispatching...`);

        // 2. DIRECT EXECUTION MODE - Call API route
        try {
            const { data: asset } = await supabase
                .from('assets')
                .select('ip_address')
                .eq('id', assetId)
                .single();

            if (asset?.ip_address) {
                // Call the scan API endpoint
                const response = await fetch('/api/scan', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ assetId, organizationId })
                });

                const result = await response.json();

                // Update job status based on result
                await supabase
                    .from('scan_jobs')
                    .update({
                        status: result.success ? 'completed' : 'failed',
                        completed_at: new Date().toISOString(),
                        result_summary: result.success
                            ? `Scan complete. Ports: ${result.data?.ports?.length || 0}, Vulns: ${result.data?.vulns?.length || 0}`
                            : result.error
                    })
                    .eq('id', job.id);

                console.log(`[Orchestrator] Job ${job.id} completed.`);
            }
        } catch (execError) {
            console.error('[Orchestrator] Direct execution failed:', execError);
            await supabase
                .from('scan_jobs')
                .update({ status: 'failed', completed_at: new Date().toISOString() })
                .eq('id', job.id);
        }

        return job;
    },


    async getJobs(organizationId: string) {
        return supabase
            .from('scan_jobs')
            .select('*, assets(hostname, ip_address)')
            .eq('organization_id', organizationId)
            .order('created_at', { ascending: false });
    },

    async stopScan(jobId: string) {
        const { error } = await supabase
            .from('scan_jobs')
            .update({ status: 'failed', completed_at: new Date().toISOString() })
            .eq('id', jobId);

        if (error) throw error;
    }
};
