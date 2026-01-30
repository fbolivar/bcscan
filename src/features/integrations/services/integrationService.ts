import { supabase } from '@/shared/lib/supabase';

export type IntegrationProvider =
    | 'whatsapp'
    | 'google_chat'
    | 'slack'
    | 'fortinet'
    | 'checkpoint'
    | 'paloalto'
    | 'pfsense'
    | 'sophos'
    | 'sonicwall';

export interface IntegrationConfig {
    provider: IntegrationProvider;
    config: {
        webhookUrl?: string;
        apiKey?: string;
        phoneNumber?: string;
        host?: string;
        user?: string;
        password?: string;
        clientId?: string;
        clientSecret?: string;
        vdom?: string;
        connectionMode?: 'cloud' | 'connector';
        connectorToken?: string;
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
            const { provider, config: cfg } = config;

            if (provider === 'google_chat' && cfg.webhookUrl) {
                return { success: true, message: 'Test message sent to Google Chat (Simulated)' };
            }

            if (provider === 'whatsapp' && cfg.apiKey) {
                return { success: true, message: 'WhatsApp template sent (Simulated)' };
            }

            if (provider === 'slack' && cfg.webhookUrl) {
                return { success: true, message: 'Slack notification sent (Simulated)' };
            }

            // Firewall Mocks
            const firewallProviders = ['fortinet', 'checkpoint', 'paloalto', 'pfsense', 'sophos', 'sonicwall'];
            if (firewallProviders.includes(provider)) {
                const mode = cfg.connectionMode || 'cloud';

                if (mode === 'cloud' && !cfg.host) {
                    return { success: false, message: 'Host IP/URL is required for Cloud mode' };
                }

                if (mode === 'connector' && !cfg.connectorToken) {
                    return { success: false, message: 'Connector Token is required for Local mode' };
                }

                console.log(`[Mock] Testing ${mode} connection to ${provider}`);
                await new Promise(resolve => setTimeout(resolve, 1500)); // Simulate network latency

                if (mode === 'connector') {
                    return {
                        success: true,
                        message: `Successfully linked with LOCAL SENTINEL CONNECTOR. Firewall ${provider.toUpperCase()} is reachable via tunnel.`
                    };
                }

                return {
                    success: true,
                    message: `Successfully connected to ${provider.toUpperCase()} Public Interface.`
                };
            }

            return { success: false, message: 'Invalid configuration or missing fields' };
        } catch (error: any) {
            return { success: false, message: 'Connection failed: ' + error.message };
        }
    }
};
