import { supabase } from '@/shared/lib/supabase';

export interface AuditLog {
    id: string;
    organization_id: string;
    user_id: string;
    action: string;
    details_jsonb: any;
    timestamp: string;
}

export const auditService = {
    async getLogs(organizationId: string) {
        const { data, error } = await supabase
            .from('audit_trails')
            .select('*')
            .eq('organization_id', organizationId)
            .order('timestamp', { ascending: false });

        return { data, error };
    }
};
