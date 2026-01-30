import { supabase } from '@/shared/lib/supabase';

export interface FairProfile {
    id?: string;
    organization_id: string;
    asset_id: string;
    loss_event_frequency: number; // ARO
    loss_magnitude_min: number;
    loss_magnitude_max: number;
    confidence_level: number;
    calculated_ale?: number;
}

export const fairService = {
    /**
     * Calculates Annualized Loss Expectancy (ALE) using a simplified PERT distribution.
     * ALE = Frequency * (Min + 4*MostLikely + Max) / 6 -> standard PERT
     * Simplified for MVP: Frequency * (Min + Max) / 2
     */
    calculateALE(profile: FairProfile): number {
        // Geometric Mean is better for financial ranges, but arithmetic mean is easier to explain for MVP.
        const averageLoss = (Number(profile.loss_magnitude_min) + Number(profile.loss_magnitude_max)) / 2;
        return profile.loss_event_frequency * averageLoss;
    },

    async getProfile(assetId: string) {
        const { data, error } = await supabase
            .from('fair_risk_profiles')
            .select('*')
            .eq('asset_id', assetId)
            .single();
        return { data, error };
    },

    async saveProfile(profile: FairProfile) {
        const ale = this.calculateALE(profile);

        // Upsert based on asset_id logic would be needed, assuming 1 profile per asset for now
        const { data, error } = await supabase
            .from('fair_risk_profiles')
            .upsert({
                organization_id: profile.organization_id,
                asset_id: profile.asset_id,
                loss_event_frequency: profile.loss_event_frequency,
                loss_magnitude_min: profile.loss_magnitude_min,
                loss_magnitude_max: profile.loss_magnitude_max,
                calculated_ale: ale,
                updated_at: new Date().toISOString()
            }, { onConflict: 'asset_id' as any }) // Note: You might need a unique constraint on asset_id in DB or handle ID specifically
            .select()
            .single();

        return { data, error };
    }
};
