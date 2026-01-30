'use client';

import React, { useState, useEffect } from 'react';
import { GlassCard } from '@/shared/components/cyberpunk/GlassCard';
import { MessageSquare, MessageCircle, Webhook, CheckCircle, XCircle, Save, Loader2 } from 'lucide-react';
import { useAuthStore } from '@/features/auth/store/authStore';
import { integrationService } from '@/features/integrations/services/integrationService';

export function IntegrationsPanel() {
    const { organizationId } = useAuthStore();
    const [loading, setLoading] = useState(true);
    const [configs, setConfigs] = useState<any>({});

    useEffect(() => {
        if (organizationId) loadConfigs();
    }, [organizationId]);

    const loadConfigs = async () => {
        if (!organizationId) return;
        // Load all 3 in parallel
        const providers = ['whatsapp', 'google_chat', 'slack'];
        const results = await Promise.all(providers.map(p => integrationService.getConfig(organizationId, p)));

        const newConfigs: any = {};
        results.forEach((res, index) => {
            if (res.data) newConfigs[providers[index]] = res.data;
        });
        setConfigs(newConfigs);
        setLoading(false);
    };

    const handleSave = async (provider: string, configData: any, enabled: boolean) => {
        if (!organizationId) return;
        await integrationService.saveConfig(organizationId, provider, configData, enabled);
        loadConfigs();
    };

    if (loading) return <div className="text-center p-8 text-slate-500 animate-pulse">Loading integrations...</div>;

    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <IntegrationCard
                name="WhatsApp Business"
                icon={<MessageCircle className="w-8 h-8 text-green-400" />}
                description="Receive critical alerts via Meta Cloud API."
                provider="whatsapp"
                initialConfig={configs.whatsapp || {}}
                onSave={handleSave}
                color="green"
                fields={[
                    { name: 'apiKey', label: 'API Key / Token', type: 'password' },
                    { name: 'phoneNumber', label: 'Phone ID', type: 'text' }
                ]}
            />
            <IntegrationCard
                name="Google Chat"
                icon={<MessageSquare className="w-8 h-8 text-orange-400" />}
                description="Post incidents to Spaces via Webhooks."
                provider="google_chat"
                initialConfig={configs.google_chat || {}}
                onSave={handleSave}
                color="orange"
                fields={[
                    { name: 'webhookUrl', label: 'Webhook URL', type: 'password' }
                ]}
            />
            <IntegrationCard
                name="Slack"
                icon={<Webhook className="w-8 h-8 text-purple-400" />}
                description="ChatOps channel for security team."
                provider="slack"
                initialConfig={configs.slack || {}}
                onSave={handleSave}
                color="purple"
                fields={[
                    { name: 'webhookUrl', label: 'Webhook URL', type: 'password' }
                ]}
            />
        </div>
    );
}

function IntegrationCard({ name, icon, description, provider, initialConfig, onSave, color, fields }: any) {
    const [editing, setEditing] = useState(false);
    const [formState, setFormState] = useState(initialConfig.config || {});
    const [enabled, setEnabled] = useState(initialConfig.enabled || false);
    const [testing, setTesting] = useState(false);

    const handleSaveClick = async () => {
        await onSave(provider, formState, enabled);
        setEditing(false);
    };

    const handleTest = async () => {
        setTesting(true);
        const result = await integrationService.testConnection({ provider, config: formState, enabled });
        if (result.success) alert("Test successful!");
        else alert("Test failed: " + result.message);
        setTesting(false);
    };

    return (
        <GlassCard className="relative overflow-hidden group h-full flex flex-col">
            <div className={`absolute inset-0 bg-${color}-500/5 ${enabled ? 'opacity-100' : 'opacity-0'} transition-opacity pointer-events-none`} />

            <div className="flex flex-col items-center text-center p-4 flex-1">
                <div className="mb-4 p-3 bg-white/5 rounded-full border border-white/10">
                    {icon}
                </div>
                <h3 className="text-lg font-bold text-white mb-2">{name}</h3>
                <p className="text-xs text-slate-400 mb-6">{description}</p>

                {editing ? (
                    <div className="w-full space-y-3 mb-4 text-left animate-in fade-in slide-in-from-bottom-2">
                        {fields.map((f: any) => (
                            <div key={f.name}>
                                <label className="text-[10px] uppercase font-bold text-slate-500 block mb-1">{f.label}</label>
                                <input
                                    type={f.type}
                                    value={formState[f.name] || ''}
                                    onChange={e => setFormState({ ...formState, [f.name]: e.target.value })}
                                    className="w-full bg-slate-900 border border-white/10 rounded px-2 py-1 text-xs text-white focus:border-cyan-500/50 outline-none"
                                />
                            </div>
                        ))}
                        <div className="flex items-center gap-2 mt-2">
                            <input
                                type="checkbox"
                                id={`enable-${provider}`}
                                checked={enabled}
                                onChange={e => setEnabled(e.target.checked)}
                                className="rounded bg-slate-800 border-white/10"
                            />
                            <label htmlFor={`enable-${provider}`} className="text-xs text-white">Enable Integration</label>
                        </div>
                    </div>
                ) : (
                    <div className="mt-auto mb-4">
                        {enabled ? (
                            <div className={`text-xs font-bold text-${color}-400 flex items-center justify-center gap-1`}>
                                <CheckCircle className="w-3 h-3" /> ACTIVE
                            </div>
                        ) : (
                            <div className="text-xs font-bold text-slate-500 flex items-center justify-center gap-1">
                                <XCircle className="w-3 h-3" /> INACTIVE
                            </div>
                        )}
                    </div>
                )}

                <div className="flex gap-2 w-full mt-auto">
                    {editing ? (
                        <>
                            <button
                                onClick={() => setEditing(false)}
                                className="flex-1 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded text-xs font-bold"
                            >
                                CANCEL
                            </button>
                            <button
                                onClick={handleSaveClick}
                                className={`flex-1 py-2 bg-${color}-600 hover:bg-${color}-500 text-white rounded text-xs font-bold flex items-center justify-center gap-1`}
                            >
                                <Save className="w-3 h-3" /> SAVE
                            </button>
                        </>
                    ) : (
                        <>
                            <button
                                onClick={() => setEditing(true)}
                                className="flex-1 py-2 bg-slate-800 hover:bg-slate-700 text-cyan-400 rounded text-xs font-bold border border-cyan-500/20"
                            >
                                CONFIGURE
                            </button>
                            {enabled && (
                                <button
                                    onClick={handleTest}
                                    disabled={testing}
                                    className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded text-xs font-bold border border-white/10"
                                >
                                    {testing ? <Loader2 className="w-3 h-3 animate-spin" /> : "TEST"}
                                </button>
                            )}
                        </>
                    )}
                </div>
            </div>
        </GlassCard>
    );
}
