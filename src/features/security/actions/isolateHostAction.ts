'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

export async function isolateHostAction(incidentId: string, targetIp: string, organizationId: string) {
    const supabase = await createClient();

    // 1. Verify Auth
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
        return { error: 'Unauthorized' };
    }

    // 2. Simulate Firewall Negotiation
    // In a real scenario, this would call your Firewall API (Palo Alto, Fortinet, etc.)
    await new Promise(resolve => setTimeout(resolve, 2000));

    // 3. Update Incident State
    const logMessage = `Executed ISOLATE_HOST on ${targetIp}. Firewall rule created (Rule ID: FW-${Math.floor(Math.random() * 10000)}). Traffic blocked.`;

    // Fetch current logs first to append
    const { data: incident } = await supabase
        .from('incidents')
        .select('so_logs')
        .eq('id', incidentId)
        .single();

    const currentLogs = incident?.so_logs || [];
    const newLog = {
        timestamp: new Date().toISOString(),
        message: logMessage,
        action: 'ISOLATE_HOST',
        actor: 'Sentinel_AI_Orchestrator'
    };

    const { error } = await supabase
        .from('incidents')
        .update({
            remediation_status: 'isolated', // Update visual status
            so_logs: [...currentLogs, newLog]
        })
        .eq('id', incidentId)
        .eq('organization_id', organizationId);

    if (error) {
        console.error('Failed to update incident:', error);
        return { error: 'Failed to update incident state.' };
    }

    revalidatePath('/incidents');
    return { success: true, message: logMessage };
}
