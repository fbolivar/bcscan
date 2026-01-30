import { supabase } from '@/shared/lib/supabase';

export interface UserProfile {
    id: string;
    organization_id: string;
    role: 'global_admin' | 'tenant_admin' | 'agent';
    full_name: string;
}

export const profileService = {
    async getProfile(userId: string) {
        const { data, error } = await supabase
            .from('user_profiles')
            .select('*, organization:organizations(*)')
            .eq('id', userId)
            .single();

        return { data, error };
    }
};
