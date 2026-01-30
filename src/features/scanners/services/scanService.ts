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

        // 2. Trigger Worker (Simulated via API call or just log for now)
        // In real architecture: await fetch('http://worker-api/start', { body: JSON.stringify(job) })
        console.log(`[Orchestrator] Job ${job.id} created for ${scanner}. Dispatching to Celery...`);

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
