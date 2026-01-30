'use client';

import React from 'react';
import { useAuthStore } from '@/features/auth/store/authStore';
import { supabase } from '@/shared/lib/supabase';
import { GlassCard } from '@/shared/components/cyberpunk/GlassCard';
import { motion } from 'framer-motion';
import { Webhook, Plus, Trash2, Check, X } from 'lucide-react';
import { clsx } from 'clsx';

interface Integration {
    id: string;
    provider: 'slack' | 'teams' | 'github';
    webhook_url: string;
    is_active: boolean;
    created_at: string;
}

export default function IntegrationsPage() {
    const { organizationId } = useAuthStore();
    const [integrations, setIntegrations] = React.useState<Integration[]>([]);
    const [isLoading, setIsLoading] = React.useState(true);
    const [newUrl, setNewUrl] = React.useState('');
    const [provider, setProvider] = React.useState<'slack' | 'teams'>('slack');

    React.useEffect(() => {
        if (organizationId) fetchIntegrations();
    }, [organizationId]);

    const fetchIntegrations = async () => {
        setIsLoading(true);
        const { data } = await supabase
            .from('integrations')
            .select('*')
            .eq('organization_id', organizationId)
            .order('created_at', { ascending: false });

        if (data) setIntegrations(data);
        setIsLoading(false);
    };

    const handleAdd = async () => {
        if (!newUrl || !organizationId) return;

        const { error } = await supabase.from('integrations').insert({
            organization_id: organizationId,
            provider,
            webhook_url: newUrl,
            subscribed_events: ['incident.critical', 'threat.detected']
        });

        if (!error) {
            setNewUrl('');
            fetchIntegrations();
        } else {
            alert('Failed to add integration');
        }
    };

    const handleDelete = async (id: string) => {
        await supabase.from('integrations').delete().eq('id', id);
        fetchIntegrations();
    };

    return (
        <div className="min-h-screen bg-black text-slate-100 p-8 font-sans">
            <h1 className="text-3xl font-bold tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-600 mb-2">
                CHATOPS & INTEGRATIONS
            </h1>
            <p className="text-slate-500 font-mono mb-8">External Communication Gateways</p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Manager */}
                <GlassCard title="CONFIGURE WEBHOOKS" glowColor="cyan">
                    {/* ... existing webhook content ... */}
                    <div className="space-y-4 py-4">
                        <div className="flex gap-4">
                            <select
                                value={provider}
                                onChange={(e) => setProvider(e.target.value as any)}
                                className="bg-slate-900 border border-slate-700 text-slate-300 rounded p-2 focus:border-cyan-500 outline-none"
                            >
                                <option value="slack">Slack</option>
                                <option value="teams">Microsoft Teams</option>
                            </select>
                            <input
                                type="text"
                                placeholder="https://hooks.slack.com/services/..."
                                value={newUrl}
                                onChange={(e) => setNewUrl(e.target.value)}
                                className="flex-1 bg-slate-900 border border-slate-700 text-slate-300 rounded p-2 focus:border-cyan-500 outline-none font-mono text-xs"
                            />
                            <button
                                onClick={handleAdd}
                                className="bg-cyan-500 hover:bg-cyan-400 text-black font-bold px-4 rounded transition-colors"
                            >
                                <Plus className="w-4 h-4" />
                            </button>
                        </div>

                        <div className="mt-8 space-y-2">
                            {isLoading ? <p className="text-mono text-xs text-slate-500">Loading...</p> : integrations.map(int => (
                                <motion.div
                                    key={int.id}
                                    initial={{ opacity: 0, x: -10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    className="flex items-center justify-between p-3 bg-slate-900/50 border border-slate-800 rounded"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className={clsx("p-2 rounded", int.provider === 'slack' ? 'bg-[#4A154B]/20 text-[#E01E5A]' : 'bg-[#5B5FC7]/20 text-[#5B5FC7]')}>
                                            <Webhook className="w-4 h-4" />
                                        </div>
                                        <div>
                                            <div className="text-sm font-bold uppercase">{int.provider}</div>
                                            <div className="text-[10px] font-mono text-slate-500 truncate w-64">{int.webhook_url}</div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <div className="flex items-center gap-1 text-[10px] bg-lime-500/10 text-lime-500 px-2 py-1 rounded">
                                            <Check className="w-3 h-3" /> ACTIVE
                                        </div>
                                        <button
                                            onClick={() => handleDelete(int.id)}
                                            className="text-slate-600 hover:text-red-500 transition-colors"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                </motion.div>
                            ))}
                            {integrations.length === 0 && !isLoading && (
                                <p className="text-center text-xs text-slate-600 py-4">No integrations configured.</p>
                            )}
                        </div>
                    </div>
                </GlassCard>

                {/* Instructions & Demo Config */}
                <div className="space-y-6">
                    {/* Demo Config Card */}
                    <GlassCard title="DEMO MODE / RESET" glowColor="magenta">
                        <div className="p-4 space-y-4">
                            <p className="text-xs text-rose-400 font-mono">
                                <span className="font-bold">WARNING:</span> This action will WIPE all existing data (Assets, Incidents, Vulnerabilities) and seed the database with "Cyberpunk" demo data.
                            </p>
                            <DemoResetButton organizationId={organizationId || ''} />
                        </div>
                    </GlassCard>

                    <div className="bg-slate-900/50 p-6 rounded-xl border border-dashed border-slate-700">
                        <h3 className="font-bold text-slate-300 mb-2">How it works</h3>
                        <ul className="text-sm text-slate-500 space-y-2 list-disc pl-4">
                            <li>Sentinel sends JSON payloads to your configured webhooks.</li>
                            <li>Events include <code>incident.created</code>, <code>vulnerability.critical_detected</code>, and <code>system.alert</code>.</li>
                            <li>Critical alerts include "Panic Button" links to isolate hosts directly from chat.</li>
                        </ul>
                    </div>

                    <div className="bg-slate-900/50 p-6 rounded-xl border border-dashed border-slate-700">
                        <h3 className="font-bold text-slate-300 mb-2">Sample Payload</h3>
                        <pre className="text-[10px] font-mono text-cyan-400 bg-black p-4 rounded overflow-x-auto">
                            {`{
  "event": "incident.created",
  "severity": "critical",
  "payload": {
    "title": "Unusual Data Egress",
    "asset": "DB-PROD-01",
    "risk_score": 98
  },
  "timestamp": "2024-03-20T10:00:00Z"
}`}
                        </pre>
                    </div>
                </div>
            </div>
        </div>
    );
}

function DemoResetButton({ organizationId }: { organizationId: string }) {
    const [loading, setLoading] = React.useState(false);

    const handleReset = async () => {
        if (!confirm('Are you SUPER SURE? This will delete all data.')) return;
        setLoading(true);
        try {
            const { seedDemoData } = await import('../actions/seedDemoData');
            const res = await seedDemoData(organizationId);
            if (res.success) {
                alert('System Reset Complete. Welcome to Night City.');
                window.location.reload();
            } else {
                alert('Reset Failed: ' + JSON.stringify(res.error));
            }
        } catch (e) {
            console.error(e);
            alert('Error invoking reset action');
        } finally {
            setLoading(false);
        }
    };

    return (
        <button
            onClick={handleReset}
            disabled={loading || !organizationId}
            className="w-full bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 border border-rose-500/50 font-bold py-3 px-4 rounded transition-all flex items-center justify-center gap-2"
        >
            {loading ? <span className="animate-spin">⚙️</span> : <Trash2 className="w-4 h-4" />}
            {loading ? 'RESETTING...' : 'RESET & SEED DEMO DATA'}
        </button>
    );
}
