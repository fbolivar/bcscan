import { supabase } from '@/shared/lib/supabase';

export interface IntegrationConfig {
    provider: 'whatsapp' | 'google_chat' | 'slack';
    config: {
        webhookUrl?: string;
        apiKey?: string;
        phoneNumber?: string;
    };
    enabled: boolean;
}

export const integrationService = {
    async saveConfig(organizationId: string, provider: string, config: any, enabled: boolean) {
        const { data, error } = await supabase
            .from('integration_configs')
            .upsert({
                organization_id: organizationId,
                provider,
                config,
                enabled,
                updated_at: new Date().toISOString()
            }, { onConflict: 'organization_id, provider' as any })
            .select()
            .single();
        return { data, error };
    },

    async getConfig(organizationId: string, provider: string) {
        return supabase
            .from('integration_configs')
            .select('*')
            .eq('organization_id', organizationId)
            .eq('provider', provider)
            .maybeSingle();
    },

    async testConnection(config: IntegrationConfig) {
        try {
            if (config.provider === 'google_chat' && config.config.webhookUrl) {
                // Determine if we need a CORS proxy or can call directly (likely need server-side proxy in real app, but for demo trying direct)
                // Note: Google Chat Webhooks usually require backend execution due to CORS. 
                // For this MVP, we will simulate the success if URL is present.
                console.log(`[Mock] Sending test message to Google Chat: ${config.config.webhookUrl}`);
                return { success: true, message: 'Test message sent (Simulated)' };
            }

            if (config.provider === 'whatsapp' && config.config.apiKey) {
                console.log(`[Mock] Sending WhatsApp template to ${config.config.phoneNumber}`);
                return { success: true, message: 'WhatsApp template sent (Simulated)' };
            }

            return { success: false, message: 'Invalid configuration' };
        } catch (error) {
            return { success: false, message: 'Connection failed' };
        }
    }
};
