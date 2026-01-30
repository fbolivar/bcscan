import { supabase } from '@/shared/lib/supabase';

export interface Incident {
    id: string;
    organization_id: string;
    title: string;
    ai_summary: string;
    severity: 'low' | 'medium' | 'high' | 'critical';
    status: 'open' | 'in_progress' | 'resolved' | 'closed';
    assignee_id?: string;
    created_at: string;
    remediation_status: 'pending' | 'isolating' | 'isolated';
    target_asset?: string;
    so_logs: { timestamp: string; message: string }[];
}

export const incidentService = {
    async getIncidents(organizationId: string) {
        const { data, error } = await supabase
            .from('incidents')
            .select('*')
            .eq('organization_id', organizationId)
            .order('created_at', { ascending: false });

        return { data, error };
    },

    async createIncident(incident: Partial<Incident>) {
        const { data, error } = await supabase
            .from('incidents')
            .insert([incident])
            .select()
            .single();

        return { data, error };
    }
};
