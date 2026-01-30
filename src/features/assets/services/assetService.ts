import { supabase } from '@/shared/lib/supabase';
import { PostgrestError } from '@supabase/supabase-js';

export interface AssetMetadata {
    ports?: number[];
    services?: string[];
    shodan_tags?: string[];
    vulns?: string[];
    isp?: string;
    asn?: string;
}

export interface Asset {
    id: string;
    organization_id: string;
    type: 'endpoint' | 'server' | 'cloud_resource' | 'iot';
    hostname: string;
    ip_address: string;
    mac_address: string;
    os_version: string;
    risk_score: number;
    last_seen: string;
    metadata_jsonb: AssetMetadata;
    created_at: string;
}

export const assetService = {
    async getAssets(organizationId: string) {
        const { data, error } = await supabase
            .from('assets')
            .select('*')
            .eq('organization_id', organizationId)
            .order('risk_score', { ascending: false });

        return { data: data as Asset[], error };
    },

    async getAssetById(id: string) {
        const { data, error } = await supabase
            .from('assets')
            .select('*, asset_vulnerabilities(*, vulnerabilities(*))')
            .eq('id', id)
            .single();

        return { data, error };
    },

    async createAsset(asset: Partial<Asset>) {
        const { data, error } = await supabase
            .from('assets')
            .insert([asset])
            .select()
            .single();

        return { data, error };
    },

    async updateAsset(id: string, updates: Partial<Asset>) {
        const { data, error } = await supabase
            .from('assets')
            .update(updates)
            .eq('id', id)
            .select()
            .single();

        return { data, error };
    }
};
