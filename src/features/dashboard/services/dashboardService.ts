import { supabase } from '@/shared/lib/supabase';
import { DashboardStats } from '../types';

export const dashboardService = {
    async getStats(): Promise<DashboardStats> {
        const { data, error } = await supabase.rpc('get_dashboard_stats');
        if (error) throw error;
        return data as DashboardStats;
    }
};
